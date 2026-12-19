import test from "node:test";
import assert from "node:assert/strict";
import { readFile, writeFile, unlink } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { handleDropbox } from "../dropbox-integration.js";
import path from "node:path";

const here = path.dirname(fileURLToPath(import.meta.url));
const workerSource = await readFile(path.join(here,"..","worker.js"),"utf8");
const htmlSource = await readFile(path.join(here,"..","update-manager.html"),"utf8");
const tempWorker = path.join(here,"..",".worker-upload-tests.mjs");
await writeFile(tempWorker,workerSource);
const {default: worker} = await import(tempWorker+"?test="+Date.now());
await unlink(tempWorker);

const png = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/lS8AAAAASUVORK5CYII=","base64");
const PASSWORD="test-secret";
function makeEnv({failOnPut=0}={}) {
  const values=new Map();let writes=0;
  const kv={
    async get(key,options={}) {
      const item=values.get(key);if(!item)return null;
      return options.type==="arrayBuffer"?item.value.slice().buffer:item.value.slice();
    },
    async getWithMetadata(key,options={}) {
      const item=values.get(key);if(!item)return {value:null,metadata:null};
      return {value:options.type==="arrayBuffer"?item.value.slice().buffer:item.value.slice(),metadata:item.metadata};
    },
    async put(key,value,options={}) {
      writes++;if(failOnPut&&writes===failOnPut)throw new Error("simulated KV failure");
      const bytes=value instanceof ArrayBuffer?new Uint8Array(value):new Uint8Array(value);
      values.set(key,{value:bytes.slice(),metadata:options.metadata||null});
    },
    async delete(key){values.delete(key)},
    async list({prefix=""}={}) {
      return {keys:[...values.entries()].filter(([k])=>k.startsWith(prefix)).map(([name,item])=>({name,metadata:item.metadata})),list_complete:true};
    }
  };
  return {ASSET_STORE:kv,ASSET_ADMIN_PASSWORD:PASSWORD,ASSETS:{async fetch(request){return new Response("static:"+new URL(request.url).pathname,{status:200})}},values};
}
function request(path,{method="GET",body,auth=true,origin="https://game.example"}={}) {
  const headers=new Headers();if(auth)headers.set("x-asset-admin-password",PASSWORD);if(origin)headers.set("origin",origin);
  return new Request("https://game.example"+path,{method,headers,body});
}

test("Upload Manager route serves the manager page",async()=>{
 const env=makeEnv();const response=await worker.fetch(request("/__updates"),env);
 assert.equal(response.status,200);assert.match(await response.text(),/static:\/update-manager\.html/);
});
test("API rejects unauthenticated access",async()=>{
 const env=makeEnv();const response=await worker.fetch(request("/__updates/api/list",{auth:false}),env);
 assert.equal(response.status,401);
});
test("single batch replaces an asset and leaves omitted assets untouched",async()=>{
 const env=makeEnv();
 env.values.set("asset:keep.png",{value:new Uint8Array([1,2,3]),metadata:{bytes:3}});
 env.values.set("asset:nested/new.png",{value:new Uint8Array([4,5,6]),metadata:{bytes:3,contentType:"image/png"}});
 const form=new FormData();form.append("assets/nested/new.png",new Blob([png],{type:"image/png"}),"new.png");
 const response=await worker.fetch(request("/__updates/api/batch",{method:"POST",body:form}),env);
 assert.equal(response.status,200);const result=await response.json();assert.equal(result.count,1);
 assert.ok(env.values.has("asset:keep.png"));assert.ok(env.values.has("asset:nested/new.png"));
 const served=await worker.fetch(request("/assets/nested/new.png"),env);
 assert.equal(served.headers.get("content-type"),"image/png");assert.deepEqual(new Uint8Array(await served.arrayBuffer()),new Uint8Array(png));
});
test("batch rejects unsafe paths and unsupported types",async()=>{
 for(const field of ["assets/../escape.png","index.html","assets/run.js","assets/.hidden.png"]){
  const env=makeEnv(),form=new FormData();form.append(field,new Blob([png]),"file");
  const response=await worker.fetch(request("/__updates/api/batch",{method:"POST",body:form}),env);
  assert.equal(response.status,400,field);
 }
});
test("batch rejects mismatched file signatures",async()=>{
 const env=makeEnv(),form=new FormData();form.append("assets/not-really.png",new Blob(["not a png"]),"not-really.png");
 const response=await worker.fetch(request("/__updates/api/batch",{method:"POST",body:form}),env);
 assert.equal(response.status,400);
});
test("batch rejects cross-origin writes",async()=>{
 const env=makeEnv(),form=new FormData();form.append("assets/ok.png",new Blob([png]),"ok.png");
 const response=await worker.fetch(request("/__updates/api/batch",{method:"POST",body:form,origin:"https://attacker.example"}),env);
 assert.equal(response.status,403);
});
test("manager inline script parses and includes both upload modes",()=>{
 const scripts=[...htmlSource.matchAll(/<script>([\s\S]*?)<\/script>/g)];
 assert.equal(scripts.length,1);assert.doesNotThrow(()=>new Function(scripts[0][1]));
 assert.match(htmlSource,/multiple/);assert.match(htmlSource,/ZIP of losse bestanden/);
});

test("existing Asset Manager route remains available",async()=>{
 const env=makeEnv();const response=await worker.fetch(request("/__admin"),env);
 assert.equal(response.status,200);assert.match(await response.text(),/static:\/admin\.html/);
});
test("failed batch attempts to restore previous values",async()=>{
 const env=makeEnv({failOnPut:2});
 env.values.set("asset:first.png",{value:new Uint8Array([9,8,7]),metadata:{bytes:3,contentType:"image/png"}});
 const form=new FormData();
 form.append("assets/first.png",new Blob([png]),"first.png");
 form.append("assets/second.png",new Blob([png]),"second.png");
 const response=await worker.fetch(request("/__updates/api/batch",{method:"POST",body:form}),env);
 assert.equal(response.status,500);
 assert.deepEqual([...env.values.get("asset:first.png").value],[9,8,7]);
 assert.equal(env.values.has("asset:second.png"),false);
});

test("static asset fallback is retained when no override exists",async()=>{
 const env=makeEnv();
 const response=await worker.fetch(request("/assets/original.png"),env);
 assert.equal(response.status,200);assert.equal(await response.text(),"static:/assets/original.png");
});

test("Dropbox integration reports missing credentials without breaking the manager",async()=>{
 const env=makeEnv();
 const response=await worker.fetch(request("/__updates/api/dropbox/connect",{method:"POST"}),env);
 assert.equal(response.status,503);
 assert.match((await response.json()).error,/DROPBOX_APP_KEY/);
});
test("Dropbox status reports configuration and connection state without exposing tokens",async()=>{
 const env=makeEnv();
 const response=await worker.fetch(request("/__updates/api/dropbox/status"),env);
 assert.equal(response.status,200);
 const result=await response.json();
 assert.equal(result.configured,false);assert.equal(result.connected,false);
 assert.equal(result.folder,"/Leisure Suit Juan/Deliverables/");
});
test("Dropbox encryption key resolves from Cloudflare Secrets Store",async()=>{
 const env=makeEnv();
 env.DROPBOX_APP_KEY="app-key";
 env.DROPBOX_APP_SECRET="app-secret";
 env.DROPBOX_TOKEN_ENCRYPTION_KEY="YWJj";
 env.DROPBOX_ENCRYPTION_KEY_STORE={async get(){return Buffer.alloc(32,7).toString("base64");}};
 const response=await worker.fetch(request("/__updates/api/dropbox/status"),env);
 const result=await response.json();
 assert.equal(result.configured,true);
 assert.equal(result.encryptionKeyValid,true);
 assert.equal(result.encryptionKeyDecodedBytes,32);
 assert.equal(result.encryptionKeySource,"secrets-store");
});

test("Dropbox OAuth requests only the required read-only scopes",async()=>{
 const env=makeEnv();
 env.DROPBOX_APP_KEY="test-app-key";
 env.DROPBOX_APP_SECRET="test-app-secret";
 env.DROPBOX_ENCRYPTION_KEY_STORE={async get(){return Buffer.alloc(32,7).toString("base64")}};
 const response=await handleDropbox(request("/__updates/api/dropbox/connect",{method:"POST"}),env,new URL("https://game.example/__updates/api/dropbox/connect"));
 assert.equal(response.status,200);
 const result=await response.json();
 const authorization=new URL(result.authorizationUrl);
 assert.equal(authorization.searchParams.get("scope"),"files.metadata.read files.content.read");
 assert.equal(authorization.searchParams.get("token_access_type"),"offline");
});

test("Dropbox routes are wired into the authenticated Upload Manager",()=>{
 assert.match(workerSource,/handleDropbox/);
 assert.match(htmlSource,/dropbox-connect/);
 assert.match(htmlSource,/dropbox-refresh/);
});
