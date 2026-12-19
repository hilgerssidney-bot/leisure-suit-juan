const SOURCE_FOLDER = "/Leisure Suit Juan/Deliverables/";
const MAX_ZIP_BYTES = 100 * 1024 * 1024;
const STATE_TTL_SECONDS = 600;
const TOKEN_KEY = "dropbox:refresh-token:v1";

function responseJson(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", "x-content-type-options": "nosniff" }
  });
}
async function resolveEncryptionKey(env) {
  const binding = env.DROPBOX_ENCRYPTION_KEY_STORE;
  if (binding && typeof binding.get === "function") {
    const value = await binding.get();
    if (typeof value === "string" && value.trim()) return { value, source: "secrets-store" };
    throw new Error("Dropbox encryption key is unavailable from Secrets Store.");
  }
  const value = env.DROPBOX_TOKEN_ENCRYPTION_KEY;
  if (typeof value === "string" && value.trim()) return { value, source: "worker-secret" };
  return { value: null, source: "missing" };
}
async function configurationStatus(env) {
  const missing = ["DROPBOX_APP_KEY", "DROPBOX_APP_SECRET"]
    .filter(name => typeof env[name] !== "string" || !env[name].trim());
  let encryptionKeyValid = false;
  let encryptionKeyDecodedBytes = null;
  let encryptionKeySource = "missing";
  try {
    const resolved = await resolveEncryptionKey(env);
    encryptionKeySource = resolved.source;
    if (resolved.value) {
      encryptionKeyDecodedBytes = base64ToBytes(resolved.value).byteLength;
      encryptionKeyValid = encryptionKeyDecodedBytes === 32;
    } else {
      missing.push("DROPBOX_ENCRYPTION_KEY_STORE");
    }
  } catch {
    encryptionKeySource = "secrets-store-error";
    missing.push("DROPBOX_ENCRYPTION_KEY_STORE");
  }
  return { configured: missing.length === 0 && encryptionKeyValid, missing, encryptionKeyValid, encryptionKeyDecodedBytes, encryptionKeySource };
}
function base64ToBytes(value) {
  const normalized = value.trim().replace(/\s+/g, "").replace(/-/g, "+").replace(/_/g, "/");
  const padded = normalized + "=".repeat((4 - normalized.length % 4) % 4);
  const raw = atob(padded);
  return Uint8Array.from(raw, c => c.charCodeAt(0));
}
function bytesToBase64(value) {
  let raw = "";
  for (const byte of new Uint8Array(value)) raw += String.fromCharCode(byte);
  return btoa(raw);
}
async function cryptoKey(env) {
  const resolved = await resolveEncryptionKey(env);
  const raw = base64ToBytes(resolved.value);
  if (raw.byteLength !== 32) throw new Error("DROPBOX_TOKEN_ENCRYPTION_KEY must decode to exactly 32 bytes.");
  return crypto.subtle.importKey("raw", raw, "AES-GCM", false, ["encrypt", "decrypt"]);
}
async function encryptToken(token, env) {
  const key = await cryptoKey(env), iv = crypto.getRandomValues(new Uint8Array(12));
  const encrypted = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, new TextEncoder().encode(token));
  return JSON.stringify({ iv: bytesToBase64(iv), data: bytesToBase64(encrypted) });
}
async function decryptToken(value, env) {
  const record = JSON.parse(value), key = await cryptoKey(env);
  const plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv: base64ToBytes(record.iv) }, key, base64ToBytes(record.data));
  return new TextDecoder().decode(plain);
}
const DROPBOX_CALLBACK_PATH = "/__updates/api/dropbox/callback";
function redirectUri(url) {
  // Always send Dropbox to the Worker callback, never the Upload Manager page.
  return new URL(DROPBOX_CALLBACK_PATH, url.origin).toString();
}
function isZip(entry) {
  return entry && entry[".tag"] === "file" && /\.zip$/i.test(entry.name) && Number(entry.size) <= MAX_ZIP_BYTES;
}
async function dropboxFailure(response, operation) {
  let detail = "";
  try {
    const data = await response.clone().json();
    if (typeof data.error_summary === "string") detail = data.error_summary;
    else if (typeof data.error?.[".tag"] === "string") detail = data.error[".tag"];
    else if (typeof data.error_description === "string") detail = data.error_description;
  } catch {}
  detail = detail.replace(/[^A-Za-z0-9_./:-]/g, "").slice(0, 160);
  const requestId = (response.headers.get("X-Dropbox-Request-Id") || "").replace(/[^A-Za-z0-9_-]/g, "").slice(0, 100);
  return new Error(operation + " failed (" + response.status + ")" +
    (detail ? ": " + detail : "") +
    (requestId ? " · request ID " + requestId : "") + ".");
}
async function accessToken(env) {
  const encrypted = await env.ASSET_STORE.get(TOKEN_KEY);
  if (!encrypted) return null;
  const refresh = await decryptToken(encrypted, env);
  const body = new URLSearchParams({ grant_type: "refresh_token", refresh_token: refresh, client_id: env.DROPBOX_APP_KEY, client_secret: env.DROPBOX_APP_SECRET });
  const result = await fetch("https://api.dropbox.com/oauth2/token", { method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" }, body });
  if (!result.ok) throw await dropboxFailure(result, "Dropbox token refresh");
  const data = await result.json();
  if (!data.access_token) throw new Error("Dropbox did not return an access token.");
  return data.access_token;
}
async function dropboxApi(token, endpoint, body) {
  const result = await fetch("https://api.dropboxapi.com/2/" + endpoint, {
    method: "POST",
    headers: { authorization: "Bearer " + token, "content-type": "application/json" },
    body: JSON.stringify(body)
  });
  if (!result.ok) throw await dropboxFailure(result, "Dropbox API " + endpoint);
  return result.json();
}
export async function handleDropbox(request, env, url) {
  if (!env.ASSET_STORE) return responseJson({ error: "Asset storage is not connected." }, 503);
  const config = await configurationStatus(env);
  if (url.pathname === "/__updates/api/dropbox/connect" && request.method === "POST") {
    if (!config.configured) return responseJson({
      error: config.missing.length
        ? "Dropbox Productieconfiguratie ontbreekt: " + config.missing.join(", ") + "."
        : "DROPBOX_TOKEN_ENCRYPTION_KEY is aanwezig maar decodeert niet naar exact 32 bytes.",
      configuration: config
    }, 503);
    const state = bytesToBase64(crypto.getRandomValues(new Uint8Array(32))).replace(/=+$/g, "");
    await env.ASSET_STORE.put("dropbox:oauth-state:" + state, "pending", { expirationTtl: STATE_TTL_SECONDS });
    const auth = new URL("https://www.dropbox.com/oauth2/authorize");
    auth.search = new URLSearchParams({ client_id: env.DROPBOX_APP_KEY, response_type: "code", token_access_type: "offline", scope: "files.metadata.read files.content.read", redirect_uri: redirectUri(url), state }).toString();
    return responseJson({ authorizationUrl: auth.toString() });
  }
  if (url.pathname === "/__updates/api/dropbox/callback" && request.method === "GET") {
    if (!config.configured) return responseJson({ error: "Dropbox Productieconfiguratie is onvolledig.", configuration: config }, 503);
    const state = url.searchParams.get("state") || "", code = url.searchParams.get("code");
    if (!state || !code) return responseJson({ error: "Dropbox-authorisatie is niet voltooid." }, 400);
    const stateKey = "dropbox:oauth-state:" + state;
    const valid = await env.ASSET_STORE.get(stateKey);
    if (!valid) return responseJson({ error: "Dropbox OAuth-state is ongeldig of verlopen. Start opnieuw." }, 400);
    await env.ASSET_STORE.delete(stateKey);
    const body = new URLSearchParams({ code, grant_type: "authorization_code", client_id: env.DROPBOX_APP_KEY, client_secret: env.DROPBOX_APP_SECRET, redirect_uri: redirectUri(url) });
    const tokenResponse = await fetch("https://api.dropbox.com/oauth2/token", { method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" }, body });
    if (!tokenResponse.ok) return responseJson({ error: "Dropbox-tokenuitwisseling mislukt (" + tokenResponse.status + ")." }, 502);
    const tokenData = await tokenResponse.json();
    if (!tokenData.refresh_token) return responseJson({ error: "Dropbox gaf geen refresh token terug. Controleer offline access en app-permissions." }, 502);
    await env.ASSET_STORE.put(TOKEN_KEY, await encryptToken(tokenData.refresh_token, env));
    return Response.redirect(url.origin + "/__updates?dropbox=connected", 302);
  }
  if (url.pathname === "/__updates/api/dropbox/status" && request.method === "GET") {
    return responseJson({ ...config, connected: Boolean(await env.ASSET_STORE.get(TOKEN_KEY)), folder: SOURCE_FOLDER });
  }
  if (url.pathname === "/__updates/api/dropbox/list" && request.method === "GET") {
    try {
      const token = await accessToken(env);
      if (!token) return responseJson({ error: "Dropbox is nog niet verbonden." }, 409);
      const data = await dropboxApi(token, "files/list_folder", { path: SOURCE_FOLDER.replace(/\/$/, ""), recursive: false, include_deleted: false, limit: 200 });
      const files = (data.entries || []).filter(isZip).map(f => ({ id: f.id, name: f.name, size: f.size, modified: f.server_modified || f.client_modified || null }));
      return responseJson({ folder: SOURCE_FOLDER, files });
    } catch (error) { return responseJson({ error: String(error.message || error) }, 502); }
  }
  if (url.pathname === "/__updates/api/dropbox/download" && request.method === "GET") {
    const id = url.searchParams.get("id") || "";
    if (!/^id:[A-Za-z0-9_-]+$/.test(id)) return responseJson({ error: "Ongeldige Dropbox-bestandsreferentie." }, 400);
    try {
      const token = await accessToken(env);
      if (!token) return responseJson({ error: "Dropbox is nog niet verbonden." }, 409);
      const metadata = await dropboxApi(token, "files/get_metadata", { path: id });
      if (!isZip(metadata) || !String(metadata.path_lower || "").startsWith(SOURCE_FOLDER.toLowerCase())) return responseJson({ error: "Alleen ZIP-bestanden uit de vaste Deliverables-map zijn toegestaan." }, 400);
      const result = await fetch("https://content.dropboxapi.com/2/files/download", { method: "POST", headers: { authorization: "Bearer " + token, "Dropbox-API-Arg": JSON.stringify({ path: id }) } });
      if (!result.ok) return responseJson({ error: "Dropbox-download mislukt (" + result.status + ")." }, 502);
      const bytes = await result.arrayBuffer();
      if (!bytes.byteLength || bytes.byteLength > MAX_ZIP_BYTES) return responseJson({ error: "ZIP is leeg of groter dan 100 MiB." }, 413);
      return new Response(bytes, { headers: { "content-type": "application/zip", "content-length": String(bytes.byteLength), "cache-control": "no-store", "x-content-type-options": "nosniff", "content-disposition": 'attachment; filename="dropbox-import.zip"' } });
    } catch (error) { return responseJson({ error: String(error.message || error) }, 502); }
  }
  return responseJson({ error: "Not found" }, 404);
}
