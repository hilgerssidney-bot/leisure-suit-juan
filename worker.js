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
    // GitHub/Workers Builds static assets are the source of truth.
    // Only fall back to legacy KV overrides when the repository has no such asset.
    const staticResponse = await env.ASSETS.fetch(request);
    if (staticResponse.status !== 404) return staticResponse;

    if (url.pathname.startsWith("/assets/") && env.ASSET_STORE) {
      const name = safeAssetPath(url.pathname);
      if (name) {
        const object = await env.ASSET_STORE.get("asset:"+name, {type:"arrayBuffer"});
        if (object) {
          const meta = await env.ASSET_STORE.getWithMetadata("asset:"+name, {type:"text"});
          return new Response(object,{headers:{"content-type":meta.metadata?.contentType || imageType(name),"cache-control":"public, max-age=60","x-content-type-options":"nosniff"}});
        }
      }
    }
    return staticResponse;
  }
};
