import { handleDropbox } from "./dropbox-integration.js";

const ALLOWED = new Set(["juan-idle-front.png", "juan-walk.gif", "juan-walk.png"]);
const MAX_FILE_BYTES = 25 * 1024 * 1024;
const MAX_BATCH_BYTES = 100 * 1024 * 1024;
const MAX_FILES = 100;
const TYPES = {
  png: "image/png", gif: "image/gif", jpg: "image/jpeg", jpeg: "image/jpeg", webp: "image/webp",
  mp3: "audio/mpeg", wav: "audio/wav", ogg: "audio/ogg",
  mp4: "video/mp4", webm: "video/webm",
  woff: "font/woff", woff2: "font/woff2", ttf: "font/ttf", otf: "font/otf",
  pdf: "application/pdf"
};

function json(data, status=200) {
  return new Response(JSON.stringify(data), {status, headers: {"content-type":"application/json; charset=utf-8","cache-control":"no-store","x-content-type-options":"nosniff"}});
}
function safeName(value) {
  const name = (value || "").split("/").pop();
  return ALLOWED.has(name) ? name : null;
}
function safeAssetPath(pathname) {
  const raw = (pathname || "").startsWith("/assets/") ? pathname.slice(8) : "";
  if (!raw || raw.startsWith("/") || raw.includes("\\") || raw.split("/").some(part => !part || part === "." || part === "..")) return null;
  const ext = raw.split(".").pop().toLowerCase();
  return TYPES[ext] ? raw : null;
}
function safeUpdatePath(value) {
  if (typeof value !== "string" || !value.startsWith("assets/")) return null;
  const raw = value.slice(7);
  if (!raw || raw.startsWith("/") || raw.includes("\\") || raw.split("/").some(part => !part || part === "." || part === "..")) return null;
  if (!/^[A-Za-z0-9._/-]+$/.test(raw)) return null;
  if (raw.split("/").some(part => part.startsWith("."))) return null;
  const ext = raw.split(".").pop().toLowerCase();
  return TYPES[ext] ? raw : null;
}
function imageType(name) {
  const ext = name.split(".").pop().toLowerCase();
  return TYPES[ext] || "application/octet-stream";
}
function hasBytes(bytes, values, offset=0) {
  return bytes.length >= offset + values.length && values.every((v,i)=>bytes[offset+i]===v);
}
function ascii(bytes, start, end) {
  return String.fromCharCode(...bytes.slice(start,end));
}
function signatureMatches(type, b) {
  switch (type) {
    case "image/png": return hasBytes(b,[137,80,78,71,13,10,26,10]);
    case "image/gif": return b.length>=6 && ascii(b,0,3)==="GIF" && (ascii(b,3,6)==="87a" || ascii(b,3,6)==="89a");
    case "image/jpeg": return hasBytes(b,[255,216,255]);
    case "image/webp": return b.length>=12 && ascii(b,0,4)==="RIFF" && ascii(b,8,12)==="WEBP";
    case "audio/mpeg": return (b.length>=3 && ascii(b,0,3)==="ID3") || (b.length>=2 && b[0]===255 && (b[1]&224)===224);
    case "audio/wav": return b.length>=12 && ascii(b,0,4)==="RIFF" && ascii(b,8,12)==="WAVE";
    case "audio/ogg": return ascii(b,0,4)==="OggS";
    case "video/mp4": return b.length>=12 && ascii(b,4,8)==="ftyp";
    case "video/webm": return hasBytes(b,[26,69,223,163]);
    case "font/woff": return ascii(b,0,4)==="wOFF";
    case "font/woff2": return ascii(b,0,4)==="wOF2";
    case "font/ttf": return hasBytes(b,[0,1,0,0]);
    case "font/otf": return ascii(b,0,4)==="OTTO";
    case "application/pdf": return ascii(b,0,5)==="%PDF-";
    default: return false;
  }
}
async function authorized(request, env) {
  const expected = env.ASSET_ADMIN_PASSWORD;
  if (!expected) return false;
  const supplied = request.headers.get("x-asset-admin-password") || "";
  if (supplied.length !== expected.length) return false;
  let diff = 0;
  for (let i=0;i<expected.length;i++) diff |= expected.charCodeAt(i) ^ supplied.charCodeAt(i);
  return diff === 0;
}
function sameOriginWrite(request, url) {
  const origin = request.headers.get("origin");
  return !origin || origin === url.origin;
}
async function listUpdates(env) {
  const items = [];
  let cursor;
  do {
    const page = await env.ASSET_STORE.list({prefix:"asset:", cursor, limit:1000});
    for (const key of page.keys) {
      const raw = key.name.slice(6);
      if (!safeUpdatePath("assets/"+raw)) continue;
      items.push({path:"assets/"+raw,bytes:key.metadata?.bytes||null,updated:key.metadata?.updated||null,contentType:key.metadata?.contentType||imageType(raw)});
    }
    cursor = page.list_complete ? undefined : page.cursor;
  } while (cursor);
  items.sort((a,b)=>a.path.localeCompare(b.path));
  return items;
}
async function applyBatch(request, env) {
  let form;
  try { form = await request.formData(); } catch { return json({error:"Could not read the uploaded files."},400); }
  const files=[], seen=new Set();
  let total=0;
  for (const [field,value] of form.entries()) {
    if (!(value instanceof File)) return json({error:"Invalid upload entry."},400);
    const path=safeUpdatePath(field);
    if (!path) return json({error:"Unsupported or unsafe project path: "+field},400);
    const folded=path.toLowerCase();
    if (seen.has(folded)) return json({error:"Duplicate path: assets/"+path},400);
    if (!value.size || value.size>MAX_FILE_BYTES) return json({error:path+" must be between 1 byte and 25 MiB."},413);
    total+=value.size;
    if (total>MAX_BATCH_BYTES) return json({error:"Total upload exceeds 100 MiB."},413);
    if (files.length>=MAX_FILES) return json({error:"Maximum 100 files per update."},413);
    const bytes=await value.arrayBuffer();
    const type=imageType(path);
    if (!signatureMatches(type,new Uint8Array(bytes.slice(0,16)))) return json({error:"File signature does not match the extension: assets/"+path},400);
    files.push({path,type,bytes}); seen.add(folded);
  }
  if (!files.length) return json({error:"No supported files were supplied."},400);
  const backups=[];
  try {
    for (const f of files) {
      const old=await env.ASSET_STORE.getWithMetadata("asset:"+f.path,{type:"arrayBuffer"});
      backups.push({key:"asset:"+f.path,value:old.value,metadata:old.metadata});
    }
  } catch (error) {
    return json({error:"Could not prepare safe replacement: "+String(error)},503);
  }
  try {
    for (const f of files) {
      await env.ASSET_STORE.put("asset:"+f.path,f.bytes,{metadata:{contentType:f.type,bytes:f.bytes.byteLength,updated:new Date().toISOString()}});
    }
  } catch (error) {
    let rollbackErrors=0;
    for (const old of backups.reverse()) {
      try {
        if (old.value===null) await env.ASSET_STORE.delete(old.key);
        else await env.ASSET_STORE.put(old.key,old.value,{metadata:old.metadata||{}});
      } catch { rollbackErrors++; }
    }
    return json({error:"Update failed. Rollback was attempted.",rollbackErrors,detail:String(error)},500);
  }
  return json({ok:true,count:files.length,totalBytes:total,files:files.map(f=>({path:"assets/"+f.path,bytes:f.bytes.byteLength,contentType:f.type}))});
}
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/__updates" || url.pathname === "/__updates/") {
      return env.ASSETS.fetch(new Request(new URL("/update-manager.html", url.origin), request));
    }
    if (url.pathname === "/__updates/api/dropbox/callback") return handleDropbox(request, env, url);
    if (url.pathname.startsWith("/__updates/api/")) {
      if (!await authorized(request, env)) return json({error:"Unauthorized"},401);
      if (!env.ASSET_STORE) return json({error:"Asset storage is not connected. Bind the KV namespace as ASSET_STORE."},503);
      if (request.method==="POST" && !sameOriginWrite(request,url)) return json({error:"Cross-origin requests are not allowed."},403);
      if (url.pathname.startsWith("/__updates/api/dropbox/")) return handleDropbox(request, env, url);
      if (url.pathname === "/__updates/api/list" && request.method === "GET") {
        try { return json({items:await listUpdates(env)}); }
        catch (error) { return json({error:"Could not list uploaded files: "+String(error)},503); }
      }
      if (url.pathname === "/__updates/api/batch" && request.method === "POST") return applyBatch(request,env);
      return json({error:"Not found"},404);
    }
    if (url.pathname === "/__admin") {
      return env.ASSETS.fetch(new Request(new URL("/admin.html", url.origin), request));
    }
    if (url.pathname.startsWith("/__admin/api/")) {
      if (!await authorized(request, env)) return json({error:"Unauthorized"}, 401);
      if (!env.ASSET_STORE) return json({error:"Asset storage is not connected yet. Bind the KV namespace as ASSET_STORE."}, 503);
      if (url.pathname === "/__admin/api/list" && request.method === "GET") {
        const items = [];
        for (const name of ALLOWED) {
          const value = await env.ASSET_STORE.get("asset:"+name, {type:"arrayBuffer"});
          const meta = await env.ASSET_STORE.getWithMetadata("asset:"+name, {type:"text"});
          items.push({name, stored: value !== null, bytes: meta.metadata?.bytes || null, updated: meta.metadata?.updated || null, contentType: meta.metadata?.contentType || null});
        }
        return json({items});
      }
      if (url.pathname === "/__admin/api/upload" && request.method === "POST") {
        const name = safeName(url.searchParams.get("name"));
        if (!name) return json({error:"That filename is not allowed."}, 400);
        const type = request.headers.get("content-type") || "application/octet-stream";
        if (!["image/png","image/gif"].includes(type)) return json({error:"Only PNG and GIF files are accepted."}, 415);
        const bytes = await request.arrayBuffer();
        if (!bytes.byteLength || bytes.byteLength > MAX_FILE_BYTES) return json({error:"File must be between 1 byte and 25 MiB."}, 413);
        if (!signatureMatches(type,new Uint8Array(bytes.slice(0,16)))) return json({error:"File content does not match its image type."}, 400);
        await env.ASSET_STORE.put("asset:"+name, bytes, {metadata:{contentType:type,bytes:bytes.byteLength,updated:new Date().toISOString()}});
        return json({ok:true,name,bytes:bytes.byteLength});
      }
      if (url.pathname === "/__admin/api/delete" && request.method === "POST") {
        const name = safeName(url.searchParams.get("name"));
        if (!name) return json({error:"That filename is not allowed."}, 400);
        await env.ASSET_STORE.delete("asset:"+name);
        return json({ok:true,name});
      }
      return json({error:"Not found"},404);
    }

    if (url.pathname.startsWith("/assets/") && env.ASSET_STORE) {
      const name = safeAssetPath(url.pathname);
      if (name) {
        const object = await env.ASSET_STORE.get("asset:"+name, {type:"arrayBuffer"});
        if (object !== null) {
          const meta = await env.ASSET_STORE.getWithMetadata("asset:"+name, {type:"text"});
          return new Response(object,{headers:{"content-type":meta.metadata?.contentType || imageType(name),"cache-control":"no-store","x-content-type-options":"nosniff"}});
        }
      }
    }
    return env.ASSETS.fetch(request);
  }
};
