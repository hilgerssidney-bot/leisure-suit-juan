const ALLOWED = new Set(["juan-idle-front.png", "juan-walk.gif", "juan-walk.png"]);
const MAX_BYTES = 25 * 1024 * 1024;

function json(data, status=200) {
  return new Response(JSON.stringify(data), {status, headers: {"content-type":"application/json; charset=utf-8","cache-control":"no-store"}});
}
function safeName(value) {
  const name = (value || "").split("/").pop();
  return ALLOWED.has(name) ? name : null;
}
function safeAssetPath(pathname) {
  const raw = (pathname || "").startsWith("/assets/") ? pathname.slice(8) : "";
  if (!raw || raw.startsWith("/") || raw.split("/").some(part => !part || part === "." || part === "..")) return null;
  const lower = raw.toLowerCase();
  if (![".png", ".gif", ".jpg", ".jpeg", ".webp"].some(ext => lower.endsWith(ext))) return null;
  return raw;
}
function imageType(name) {
  const ext = name.split(".").pop().toLowerCase();
  return ({png:"image/png",gif:"image/gif",jpg:"image/jpeg",jpeg:"image/jpeg",webp:"image/webp"})[ext] || "application/octet-stream";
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
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/__updates") {
      return env.ASSETS.fetch(new Request(new URL("/update-manager.html", url.origin), request));
    }
    if (url.pathname.startsWith("/__updates/api/")) {
      if (!await authorized(request, env)) return json({error:"Unauthorized"}, 401);
      if (!env.ASSET_STORE) return json({error:"Asset storage is not connected yet. Bind the KV namespace as ASSET_STORE."}, 503);
      if (url.pathname === "/__updates/api/list" && request.method === "GET") {
        const items = [];
        let cursor;
        do {
          const page = await env.ASSET_STORE.list({prefix:"asset:", cursor, limit:1000});
          for (const key of page.keys) items.push({name:key.name.slice(6),bytes:key.metadata?.bytes||null,updated:key.metadata?.updated||null,contentType:key.metadata?.contentType||null});
          cursor = page.list_complete ? undefined : page.cursor;
        } while (cursor);
        return json({items});
      }
      if (url.pathname === "/__updates/api/batch" && request.method === "POST") {
        let form;
        try { form = await request.formData(); } catch { return json({error:"Could not read the ZIP package."},400); }
        const types={png:"image/png",gif:"image/gif",jpg:"image/jpeg",jpeg:"image/jpeg",webp:"image/webp"};
        const files=[],seen=new Set(); let total=0;
        for (const [name,value] of form.entries()) {
          if (!(value instanceof File)) return json({error:"Invalid package entry."},400);
          const path=String(name).replaceAll("\\\\","/");
          if (!path.startsWith("assets/") || !/^assets\\/[A-Za-z0-9._/-]+$/.test(path) || path.split("/").some(p=>!p||p==="."||p==="..")) return json({error:"Unsupported asset path: "+name},400);
          const ext=path.split(".").pop().toLowerCase(),type=types[ext];
          if (!type) return json({error:"Unsupported image type: "+path},415);
          if (seen.has(path)) return json({error:"Duplicate asset: "+path},400);
          if (!value.size || value.size>25*1024*1024) return json({error:path+" must be between 1 byte and 25 MiB."},413);
          const bytes=await value.arrayBuffer(),b=new Uint8Array(bytes.slice(0,12));
          const valid=type==="image/png" ? b.length>=8&&[137,80,78,71,13,10,26,10].every((v,i)=>b[i]===v)
            : type==="image/gif" ? b.length>=6&&b[0]===71&&b[1]===73&&b[2]===70&&b[3]===56&&(b[4]===55||b[4]===57)&&b[5]===97
            : type==="image/jpeg" ? b.length>=3&&b[0]===255&&b[1]===216&&b[2]===255
            : b.length>=12&&String.fromCharCode(...b.slice(0,4))==="RIFF"&&String.fromCharCode(...b.slice(8,12))==="WEBP";
          if (!valid) return json({error:"File signature does not match: "+path},400);
          total+=bytes.byteLength;
          if (total>100*1024*1024) return json({error:"Expanded ZIP package exceeds 100 MiB."},413);
          files.push({path,type,bytes}); seen.add(path);
          if (files.length>100) return json({error:"Maximum 100 files per package."},413);
        }
        if (!files.length) return json({error:"No supported images found."},400);
        const backups=[];
        try {
          for (const f of files) { const old=await env.ASSET_STORE.getWithMetadata("asset:"+f.path,{type:"arrayBuffer"}); backups.push({key:"asset:"+f.path,value:old.value,metadata:old.metadata}); }
          for (const f of files) await env.ASSET_STORE.put("asset:"+f.path,f.bytes,{metadata:{contentType:f.type,bytes:f.bytes.byteLength,updated:new Date().toISOString()}});
        } catch (error) {
          let rollbackErrors=0;
          for (const old of backups.reverse()) { try { if(old.value===null) await env.ASSET_STORE.delete(old.key); else await env.ASSET_STORE.put(old.key,old.value,{metadata:old.metadata||{}}); } catch { rollbackErrors++; } }
          return json({error:"Update failed. Rollback attempted.",rollbackErrors,detail:String(error)},500);
        }
        return json({ok:true,count:files.length,totalBytes:total,files:files.map(f=>({name:f.path,bytes:f.bytes.byteLength}))});
      }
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
        if (!bytes.byteLength || bytes.byteLength > MAX_BYTES) return json({error:"File must be between 1 byte and 25 MiB."}, 413);
        const signature = new Uint8Array(bytes.slice(0, 8));
        const png = signature.length >= 8 && [137,80,78,71,13,10,26,10].every((v,i)=>signature[i]===v);
        const gif = signature[0]===71 && signature[1]===73 && signature[2]===70;
        if ((type==="image/png" && !png) || (type==="image/gif" && !gif)) return json({error:"File content does not match its image type."}, 400);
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
    // A ZIP-managed KV override takes precedence only when that exact asset exists.
    if (url.pathname.startsWith("/assets/") && env.ASSET_STORE) {
      const name = safeAssetPath(url.pathname);
      if (name) {
        const object = await env.ASSET_STORE.get("asset:"+name, {type:"arrayBuffer"});
        if (object !== null) {
          const meta = await env.ASSET_STORE.getWithMetadata("asset:"+name, {type:"text"});
          return new Response(object,{headers:{"content-type":meta.metadata?.contentType || imageType(name),"cache-control":"public, max-age=60","x-content-type-options":"nosniff"}});
        }
      }
    }
    return env.ASSETS.fetch(request);
  }
};
