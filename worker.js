// Unified scene publish snapshots include exits, collision polygons and character depth scaling.
// NPC placement snapshots are validated by stable character ID and 960x540 foot-anchor bounds.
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
const SCENE_LAB_ORIGINS = new Set(["https://hilgerssidney-bot.github.io","https://leisure-suit-juan.hilgerssidney.workers.dev"]);
function sameOriginWrite(request, url) {
  const origin = request.headers.get("origin");
  return !origin || origin === url.origin;
}
function sceneLabWrite(request) {
  const origin=request.headers.get("origin");
  return Boolean(origin&&SCENE_LAB_ORIGINS.has(origin));
}
function sceneCors(request) {
  const origin=request.headers.get("origin")||"";
  if(!SCENE_LAB_ORIGINS.has(origin))return {};
  return {"access-control-allow-origin":origin,"access-control-allow-methods":"GET, PUT, POST, OPTIONS","access-control-allow-headers":"content-type, x-asset-admin-password","access-control-max-age":"600","vary":"Origin"};
}
function sceneResponse(data,status,request){return new Response(JSON.stringify(data),{status,headers:{"content-type":"application/json; charset=utf-8","cache-control":"no-store","x-content-type-options":"nosniff",...sceneCors(request)}})}
async function getSceneBible(env,url){
  try{
    const response=await env.ASSETS.fetch(new Request(new URL("/data/scenes/scene-bible.json",url)));
    if(!response.ok)return null;
    const bible=await response.json();
    if(!bible||!Array.isArray(bible.scenes))return null;
    const entries=new Map();
    for(const scene of bible.scenes){
      if(!scene||!["planned","draft","active","archived"].includes(scene.status)||typeof scene.id!=="string"||!/^[a-z0-9-]{1,64}$/.test(scene.id))continue;
      if(entries.has(scene.id))return null;
      entries.set(scene.id,scene.status);
    }
    return entries;
  }catch{return null;}
}
function validSceneTravelMetadata(value){
  if(value.worldLocation!==undefined&&value.worldLocation!==null){
    const meta=value.worldLocation;
    if(!meta||typeof meta!=="object"||Array.isArray(meta))return "World location must be an object or null.";
    if(typeof meta.id!=="string"||! /^[a-z0-9-]{1,64}$/.test(meta.id))return "World location needs a valid ID.";
    if(typeof meta.name!=="string"||!meta.name.trim()||meta.name.length>120)return "World location needs a short name.";
    if(!["indoor","outdoor"].includes(meta.environment))return "World location environment must be indoor or outdoor.";
    if(meta.scooterAccess!==undefined&&typeof meta.scooterAccess!=="boolean")return "Scooter access must be true or false.";
    if(meta.map!==undefined&&meta.map!==null&&(!meta.map||!Number.isFinite(meta.map.x)||!Number.isFinite(meta.map.y)||meta.map.x<0||meta.map.x>100||meta.map.y<0||meta.map.y>100))return "Map coordinates must be between 0 and 100.";
  }
  if(value.scooter!==undefined&&value.scooter!==null){
    const scooter=value.scooter;
    if(!scooter||typeof scooter!=="object"||Array.isArray(scooter))return "Scooter metadata must be an object or null.";
    if(scooter.present!==true||typeof scooter.id!=="string"||! /^[a-z0-9-]{1,64}$/.test(scooter.id))return "A present scooter needs a valid stable ID.";
    for(const key of ["position","approach"]){const point=scooter[key];if(!point||!Number.isFinite(point.x)||!Number.isFinite(point.y)||point.x<0||point.x>960||point.y<0||point.y>540)return "Scooter "+key+" point must be inside the 960×540 scene.";}
  }
  if(value.worldLocation?.scooterAccess===true&&(value.worldLocation.environment!=="outdoor"||value.scooter?.present!==true))return "Scooter access requires an outdoor scene with a physically present scooter.";
  return null;
}
function sanitizePlacedSprites(props){
 if(!Array.isArray(props))return props;
 const verbs=["LOOK","USE","PICK UP","OPEN","CLOSE","PUSH","PULL","GIVE"];
 return props.map(prop=>{
  if(!prop||typeof prop!=="object"||Array.isArray(prop))return prop;
  const raw=prop.interaction&&typeof prop.interaction==="object"&&!Array.isArray(prop.interaction)?prop.interaction:{};
  const responses=raw.responses&&typeof raw.responses==="object"&&!Array.isArray(raw.responses)?raw.responses:{};
  const interaction={
   sceneName:typeof raw.sceneName==="string"?raw.sceneName.slice(0,80):"Scene object",
   verbs:Array.isArray(raw.verbs)?raw.verbs.filter((v,i,a)=>verbs.includes(v)&&a.indexOf(v)===i):["LOOK","USE"],
   look:typeof raw.look==="string"?raw.look.slice(0,1000):"",
   use:typeof raw.use==="string"?raw.use.slice(0,1000):"",
   responses:Object.fromEntries(["OPEN","CLOSE","PUSH","PULL","GIVE"].filter(k=>typeof responses[k]==="string").map(k=>[k,responses[k].slice(0,1000)])),
   inventoryItem:typeof raw.inventoryItem==="string"?raw.inventoryItem.slice(0,80):"",
   inventoryAsset:typeof raw.inventoryAsset==="string"?raw.inventoryAsset:"",
   removeOnPickup:raw.removeOnPickup!==false
  };
  return {id:prop.id,asset:prop.asset,position:prop.position,width:prop.width,height:prop.height,visible:prop.visible,flipX:prop.flipX,rotation:prop.rotation,layer:prop.layer,interaction};
 });
}
async function validSceneDraft(sceneId,value,sceneIds){
  if(!sceneIds)return "Scene catalog unavailable.";
  if(!sceneIds.has(sceneId)||!["draft","active"].includes(sceneIds.get(sceneId)))return "Scene is not available for authoring.";
  if(!value||typeof value!=="object"||Array.isArray(value))return "Expected a scene draft object.";
  if(!Array.isArray(value.exits)&&!Array.isArray(value.obstacles)&&!Array.isArray(value.hotspots)&&!Array.isArray(value.characters)&&value.worldLocation===undefined&&value.scooter===undefined&&value.foregroundOcclusion===undefined&&value.layering===undefined&&value.scriptedRoutes===undefined&&value.props===undefined)return "Expected scene geometry, NPC placements, visual masks, scripted routes or travel metadata.";
  if(value.exits!==undefined){
    if(!Array.isArray(value.exits))return "Expected an exits array.";
    if(value.exits.length>100)return "Maximum 100 exits per scene.";
    const ids=new Set();
    for(const exit of value.exits){
      if(!exit||typeof exit!=="object"||typeof exit.id!=="string"||!/^[-a-z0-9]{1,64}$/i.test(exit.id))return "Every exit needs a valid ID.";
      if(ids.has(exit.id))return "Exit IDs must be unique within a scene.";ids.add(exit.id);
      if(typeof exit.name!=="string"||exit.name.length>120)return "Every exit needs a short name.";
      const b=exit.bounds;
      if(!b||![b.x,b.y,b.width,b.height].every(Number.isFinite)||b.x<0||b.y<0||b.width<2||b.height<2||b.x+b.width>960||b.y+b.height>540)return "Exit rectangle is outside the 960×540 scene.";
      for(const key of ["destinationSceneId","targetEntryPointId","exitType","travelMode","directionality","availability","unavailableFeedback"]){if(typeof exit[key]!=="string"||exit[key].length>500)return "Invalid exit field: "+key;}
      if(exit.destinationSceneId&&sceneIds.get(exit.destinationSceneId)!=="active")return "Destination scene must be active.";
      if(exit.exitType&&!['door','gate','stairs','window','passage','scene-edge','scooter'].includes(exit.exitType))return "Unknown exit type.";
      if(exit.travelMode&&!['walk','scooter'].includes(exit.travelMode))return "Unknown travel mode.";
      if(exit.directionality&&!['one-way','two-way-explicit'].includes(exit.directionality))return "Unknown directionality.";
    }
  }
  if(value.hotspots!==undefined){
    if(!Array.isArray(value.hotspots)||value.hotspots.length>300)return "Expected at most 300 hotspots.";
    const ids=new Set();
    for(const hotspot of value.hotspots){
      const b=hotspot?.bounds;
      if(!hotspot||typeof hotspot!=="object"||Array.isArray(hotspot)||typeof hotspot.id!=="string"||!/^[a-z0-9-]{1,64}$/i.test(hotspot.id)||ids.has(hotspot.id))return "Every hotspot needs a unique valid ID.";
      ids.add(hotspot.id);
      if(typeof hotspot.name!=="string"||hotspot.name.length>120||!b||![b.x,b.y,b.width,b.height].every(Number.isFinite)||b.x<0||b.y<0||b.width<1||b.height<1||b.x+b.width>960||b.y+b.height>540)return "Invalid hotspot name or bounds for "+hotspot.id+".";
      if(!Array.isArray(hotspot.verbs)||hotspot.verbs.length>12||!hotspot.verbs.every(v=>typeof v==="string"&&v.length<=24))return "Invalid hotspot verbs for "+hotspot.id+".";
      if(hotspot.look!==undefined&&typeof hotspot.look!=="string")return "Invalid LOOK text for "+hotspot.id+".";
      if(JSON.stringify(hotspot).length>12000)return "Hotspot definition too large: "+hotspot.id+".";
    }
  }
  if(value.characters!==undefined){if(!Array.isArray(value.characters)||value.characters.length>100)return "Expected at most 100 NPC placements.";const ids=new Set();for(const character of value.characters){if(!character||typeof character!=="object"||typeof character.id!=="string"||!/^[a-z0-9-]{1,64}$/.test(character.id)||ids.has(character.id))return "NPC placements need unique valid character IDs.";ids.add(character.id);const spawn=character.spawn;if(!spawn||!Number.isFinite(spawn.x)||!Number.isFinite(spawn.y)||spawn.x<0||spawn.x>960||spawn.y<0||spawn.y>540)return "NPC foot anchors must stay inside the 960×540 scene.";if(spawn.facing!==undefined&&!["left","right","up","down"].includes(spawn.facing))return "NPC facing must be left, right, up or down.";if(character.hidden!==undefined&&typeof character.hidden!=="boolean")return "NPC preview visibility must be true or false.";if(character.scale!==undefined){const scale=character.scale;if(!scale||typeof scale!=="object"||Array.isArray(scale))return "NPC scale must be an object.";if(Object.keys(scale).some(key=>!["height","multiplier","useSceneNpcScale"].includes(key)))return "NPC scale contains an unsupported field.";if(scale.height!==undefined&&(!Number.isFinite(scale.height)||scale.height<40||scale.height>600))return "NPC height must be between 40 and 600 pixels.";if(scale.multiplier!==undefined&&(!Number.isFinite(scale.multiplier)||scale.multiplier<0.1||scale.multiplier>3))return "NPC scale multiplier must be between 0.1 and 3.";if(scale.useSceneNpcScale!==undefined&&typeof scale.useSceneNpcScale!=="boolean")return "NPC scene-scale inheritance must be true or false.";}if(Object.keys(character).some(key=>!["id","spawn","hidden","scale"].includes(key)))return "NPC placements may only update ID, spawn position, visibility and scale.";}}
  if(value.obstacles!==undefined){
    if(!Array.isArray(value.obstacles)||value.obstacles.length>200)return "Expected at most 200 collision areas.";
    const ids=new Set();
    for(const obstacle of value.obstacles){
      if(!obstacle||typeof obstacle!=="object"||Array.isArray(obstacle)||typeof obstacle.id!=="string"||!/^[a-z0-9-]{1,64}$/.test(obstacle.id)||ids.has(obstacle.id))return "Each collision area needs a unique valid ID.";
      ids.add(obstacle.id);
      if(!Array.isArray(obstacle.points)||obstacle.points.length<3||obstacle.points.length>64)return "Collision areas need 3 to 64 polygon points.";
      for(const point of obstacle.points)if(!point||!Number.isFinite(point.x)||!Number.isFinite(point.y)||point.x<0||point.x>960||point.y<0||point.y>540)return "Collision points must stay inside the 960×540 scene.";
    }
  }
  const validatePolygons=(polygons,label)=>{if(!Array.isArray(polygons)||polygons.length>100)return "Expected at most 100 "+label+" polygons.";const ids=new Set();for(const polygon of polygons){const polygonId=polygon?.id||(label==="Actor layer zone"?String(polygon?.actorId||"")+"-"+String(polygon?.layerId||""):polygon?.actorId);if(!polygon||typeof polygon!=="object"||typeof polygonId!=="string"||!/^[a-z0-9-]{1,64}$/.test(polygonId)||ids.has(polygonId))return label+" polygons need unique valid IDs.";ids.add(polygonId);if(!Array.isArray(polygon.points)||polygon.points.length<3||polygon.points.length>64)return label+" polygons need 3 to 64 vertices.";for(const point of polygon.points)if(!point||!Number.isFinite(point.x)||!Number.isFinite(point.y)||point.x<0||point.x>960||point.y<0||point.y>540)return label+" vertices must stay inside the 960×540 scene.";if(JSON.stringify(polygon).length>12000)return label+" polygon is too large."; }return null;};
  if(value.props!==undefined){if(!Array.isArray(value.props)||value.props.length>100)return "Expected at most 100 placed sprites.";const ids=new Set();for(const prop of value.props){if(!prop||typeof prop!=="object"||typeof prop.id!=="string"||!/^[a-z0-9-]{1,64}$/.test(prop.id)||ids.has(prop.id))return "Placed sprites need unique valid IDs.";ids.add(prop.id);if(typeof prop.asset!=="string"||!/^assets\/[a-z0-9_./-]+\.(png|webp)$/i.test(prop.asset)||prop.asset.split("/").includes(".."))return "Placed sprite asset must be a safe project asset path.";if(!prop.position||![prop.position.x,prop.position.y,prop.width,prop.height].every(Number.isFinite)||prop.position.x<0||prop.position.x>960||prop.position.y<0||prop.position.y>540||prop.width<1||prop.width>960||prop.height<1||prop.height>540)return "Placed sprite geometry must fit the 960×540 scene.";if(prop.visible!==undefined&&typeof prop.visible!=="boolean")return "Placed sprite visibility must be boolean.";if(prop.flipX!==undefined&&typeof prop.flipX!=="boolean")return "Placed sprite flipX must be boolean.";if(prop.rotation!==undefined&&(!Number.isFinite(prop.rotation)||Math.abs(prop.rotation)>360))return "Placed sprite rotation must be between -360 and 360 degrees.";if(prop.layer!==undefined&&(typeof prop.layer!=="string"||prop.layer.length>64))return "Placed sprite layer must be a short string.";if(prop.interaction!==undefined){const interaction=prop.interaction;if(!interaction||typeof interaction!=="object"||Array.isArray(interaction))return "Placed sprite interaction must be an object.";const allowedVerbs=["LOOK","USE","PICK UP","OPEN","CLOSE","PUSH","PULL","GIVE"];if(interaction.sceneName!==undefined&&(typeof interaction.sceneName!=="string"||interaction.sceneName.length>80))return "Placed sprite Scene Name must be 80 characters or fewer.";if(interaction.verbs!==undefined&&(!Array.isArray(interaction.verbs)||interaction.verbs.length>allowedVerbs.length||!interaction.verbs.every(verb=>allowedVerbs.includes(verb))||new Set(interaction.verbs).size!==interaction.verbs.length))return "Placed sprite clickable verbs are invalid.";for(const key of ["look","use","inventoryItem"]){if(interaction[key]!==undefined&&(typeof interaction[key]!=="string"||interaction[key].length>1000))return "Placed sprite "+key+" text is invalid or too long.";}if(interaction.inventoryAsset!==undefined&&(typeof interaction.inventoryAsset!=="string"||(interaction.inventoryAsset!==""&&(!interaction.inventoryAsset.startsWith("assets/")||!/\.(png|webp)$/i.test(interaction.inventoryAsset)||interaction.inventoryAsset.split("/").some(part=>!part||part==="..")||!/^[a-z0-9_./-]+$/i.test(interaction.inventoryAsset)))))return "Placed sprite inventory image must be a safe project asset path.";if(interaction.removeOnPickup!==undefined&&typeof interaction.removeOnPickup!=="boolean")return "Placed sprite removeOnPickup must be boolean.";if(interaction.responses!==undefined){const responses=interaction.responses;if(!responses||typeof responses!=="object"||Array.isArray(responses)||Object.keys(responses).some(key=>!["OPEN","CLOSE","PUSH","PULL","GIVE"].includes(key))||Object.values(responses).some(value=>typeof value!=="string"||value.length>1000))return "Placed sprite verb responses are invalid."; }const unsupportedInteractionFields=Object.keys(interaction).filter(key=>!["sceneName","verbs","look","use","responses","inventoryItem","inventoryAsset","removeOnPickup"].includes(key));if(unsupportedInteractionFields.length)return "Placed sprite interaction contains unsupported field(s): "+unsupportedInteractionFields.join(", ")+". Supported fields: sceneName, verbs, look, use, responses, inventoryItem, inventoryAsset, removeOnPickup.";if(JSON.stringify(interaction).length>12000)return "Placed sprite interaction is too large.";}const unsupportedPropFields=Object.keys(prop).filter(key=>!["id","asset","position","width","height","visible","flipX","rotation","layer","interaction"].includes(key));if(unsupportedPropFields.length)return "Placed sprite contains unsupported field(s): "+unsupportedPropFields.join(", ")+". Supported fields: id, asset, position, width, height, visible, flipX, rotation, layer, interaction.";}}if(value.scriptedRoutes!==undefined){
    if(!Array.isArray(value.scriptedRoutes)||value.scriptedRoutes.length>100)return "Expected at most 100 scripted routes.";
    const routeIds=new Set();
    for(const route of value.scriptedRoutes){
      if(!route||typeof route!=="object"||typeof route.id!=="string"||!/^[a-z0-9-]{1,64}$/.test(route.id)||routeIds.has(route.id))return "Scripted routes need unique valid IDs.";
      routeIds.add(route.id);
      if(typeof route.actorId!=="string"||!/^[a-z0-9-]{1,64}$/.test(route.actorId)||typeof route.trigger!=="string"||route.trigger.length>64)return "Scripted route actor or trigger is invalid.";
      if(!Array.isArray(route.waypoints)||route.waypoints.length<1||route.waypoints.length>100)return "Each scripted route needs 1 to 100 waypoints.";
      for(const point of route.waypoints)if(!point||!Number.isFinite(point.x)||!Number.isFinite(point.y)||point.x<0||point.x>960||point.y<0||point.y>540)return "Scripted route waypoints must be inside the 960×540 scene.";
      if(route.purpose!==undefined&&(typeof route.purpose!=="string"||route.purpose.length>500))return "Scripted route purpose must be a short description.";
      if(Object.keys(route).some(key=>!["id","actorId","trigger","waypoints","purpose"].includes(key)))return "Scripted route contains unsupported fields.";
    }
  }
  if(value.foregroundOcclusion!==undefined){const problem=validatePolygons(value.foregroundOcclusion,"Foreground occlusion");if(problem)return problem;}
  if(value.layering!==undefined){const layering=value.layering;if(!layering||typeof layering!=="object"||Array.isArray(layering))return "Invalid scene layering definition.";if(layering.actorLayerZones!==undefined){const problem=validatePolygons(layering.actorLayerZones,"Actor layer zone");if(problem)return problem;for(const zone of layering.actorLayerZones)if(typeof zone.actorId!=="string"||typeof zone.layerId!=="string"||!/^[a-z0-9-]{1,64}$/.test(zone.actorId)||!/^[a-z0-9-]{1,64}$/.test(zone.layerId))return "Actor layer zones need valid actor and layer IDs.";}if(layering.passes!==undefined&&(!Array.isArray(layering.passes)||layering.passes.length>30||!layering.passes.every(pass=>pass&&typeof pass.id==="string"&&["actors","foreground"].includes(pass.type))))return "Invalid render pass order.";}
  return validSceneTravelMetadata(value);
}
async function sceneDraft(request,env,url,sceneId){
  const key="scene-exit-draft:v1:"+sceneId;
  if(request.method==="OPTIONS")return new Response(null,{status:204,headers:sceneCors(request)});
  if(!["GET","PUT"].includes(request.method))return sceneResponse({error:"Method not allowed."},405,request);
  const sceneIds=await getSceneBible(env,url);
  if(!sceneIds||!sceneIds.has(sceneId)||!["draft","active"].includes(sceneIds.get(sceneId)))return sceneResponse({error:sceneIds?"Scene is not available for authoring.":"Scene catalog unavailable."},sceneIds?404:503,request);
  if(request.method==="PUT"){
    if(!sceneLabWrite(request))return sceneResponse({error:"Cross-origin request blocked."},403,request);
    const length=Number(request.headers.get("content-length")||0);if(length>65536)return sceneResponse({error:"Draft is too large."},413,request);
    let body;try{const raw=await request.text();if(raw.length>65536)return sceneResponse({error:"Draft is too large."},413,request);body=JSON.parse(raw)}catch{return sceneResponse({error:"Invalid JSON."},400,request)}
    if(body.props!==undefined)body.props=sanitizePlacedSprites(body.props);
    const problem=await validSceneDraft(sceneId,body,sceneIds);if(problem)return sceneResponse({error:problem},400,request);
    try{
      const previousRaw=await env.ASSET_STORE.get(key);
      let previous={};if(previousRaw){try{previous=JSON.parse(previousRaw)||{}}catch{return sceneResponse({error:"Stored scene draft is invalid JSON; export and repair it before saving."},503,request)}}
      const merged={sceneId,...previous};
      if(body.exits!==undefined)merged.exits=body.exits;
      if(body.obstacles!==undefined)merged.obstacles=body.obstacles;
      if(body.hotspots!==undefined)merged.hotspots=body.hotspots;
      if(body.worldLocation!==undefined)merged.worldLocation=body.worldLocation;
      if(body.scooter!==undefined)merged.scooter=body.scooter;
      if(body.foregroundOcclusion!==undefined)merged.foregroundOcclusion=body.foregroundOcclusion;
      if(body.layering!==undefined)merged.layering=body.layering;
      if(body.characters!==undefined)merged.characters=body.characters;
      if(body.scriptedRoutes!==undefined)merged.scriptedRoutes=body.scriptedRoutes;
      if(body.props!==undefined)merged.props=body.props;
      merged.updatedAt=new Date().toISOString();merged.format="lsj-scene-draft-v2";
      const serialized=JSON.stringify(merged);
      if(serialized.length>65536)return sceneResponse({error:"Draft is too large."},413,request);
      await env.ASSET_STORE.put(key,serialized);
      return sceneResponse({ok:true,sceneId,updatedAt:merged.updatedAt,format:merged.format,workerBuild:"sprite-save-diagnostic-20270102-01"},200,request);
    }catch{return sceneResponse({error:"Could not save scene draft."},503,request)}
  }
  try{const saved=await env.ASSET_STORE.get(key);return sceneResponse({sceneId,exists:Boolean(saved),draft:saved?JSON.parse(saved):null},200,request)}catch{return sceneResponse({error:"Could not load scene draft."},503,request)}
}
async function publishSceneGameplay(request,env,url,sceneId){
 const key="scene-gameplay:v1:"+sceneId;
 if(request.method==="OPTIONS")return new Response(null,{status:204,headers:sceneCors(request)});
 if(request.method==="GET"){
  const sceneIds=await getSceneBible(env,url);
  if(!sceneIds||!sceneIds.has(sceneId)||!["draft","active"].includes(sceneIds.get(sceneId)))return sceneResponse({error:"Scene is not available."},404,request);
  try{const saved=await env.ASSET_STORE.get(key);return sceneResponse({sceneId,exists:Boolean(saved),published:saved?JSON.parse(saved):null},200,request)}catch{return sceneResponse({error:"Could not read published gameplay scene."},503,request)}
 }
 if(request.method!=="POST")return sceneResponse({error:"Method not allowed."},405,request);
 if(!sceneLabWrite(request))return sceneResponse({error:"Cross-origin request blocked."},403,request);
 const sceneIds=await getSceneBible(env,url);
 if(!sceneIds||!sceneIds.has(sceneId)||!["draft","active"].includes(sceneIds.get(sceneId)))return sceneResponse({error:"Scene is not available for publishing."},404,request);
 let payload;try{payload=await request.json()}catch{return sceneResponse({error:"Invalid publish request."},400,request)}
 if(payload.scriptedRoutes!==undefined){const problem=await validSceneDraft(sceneId,{scriptedRoutes:payload.scriptedRoutes},sceneIds);if(problem)return sceneResponse({error:problem},400,request)}
 const draftRaw=await env.ASSET_STORE.get("scene-exit-draft:v1:"+sceneId);
 const scaleRaw=await env.ASSET_STORE.get("scene-scale-draft:v1:"+sceneId);
 let draft={},scale={};try{draft=draftRaw?JSON.parse(draftRaw):{};scale=scaleRaw?JSON.parse(scaleRaw):{}}catch{return sceneResponse({error:"A saved scene draft is invalid."},503,request)}
 if(payload.hotspots!==undefined){
  if(!Array.isArray(payload.hotspots)||payload.hotspots.length>300)return sceneResponse({error:"Expected at most 300 hotspots."},400,request);
  const ids=new Set();
  for(const hotspot of payload.hotspots){
   const b=hotspot?.bounds;
   if(!hotspot||typeof hotspot!=="object"||typeof hotspot.id!=="string"||!/^[a-z0-9-]{1,64}$/i.test(hotspot.id)||ids.has(hotspot.id))return sceneResponse({error:"Every hotspot needs a unique valid ID."},400,request);
   ids.add(hotspot.id);
   if(typeof hotspot.name!=="string"||hotspot.name.length>120||!b||![b.x,b.y,b.width,b.height].every(Number.isFinite)||b.x<0||b.y<0||b.width<1||b.height<1||b.x+b.width>960||b.y+b.height>540)return sceneResponse({error:"Invalid hotspot name or bounds for "+hotspot.id+"."},400,request);
   if(!Array.isArray(hotspot.verbs)||hotspot.verbs.length>12||!hotspot.verbs.every(v=>typeof v==="string"&&v.length<=24))return sceneResponse({error:"Invalid hotspot verbs for "+hotspot.id+"."},400,request);
   if(hotspot.look!==undefined&&typeof hotspot.look!=="string")return sceneResponse({error:"Invalid LOOK text for "+hotspot.id+"."},400,request);
   if(JSON.stringify(hotspot).length>12000)return sceneResponse({error:"Hotspot definition too large: "+hotspot.id+"."},400,request);
  }
  draft.hotspots=payload.hotspots;
 }
 // The editor sends its just-saved collision geometry in the publish request. Prefer that payload
 // over a separate KV read so Save to Gameplay cannot publish a stale obstacle draft.
 if(payload.obstacles!==undefined){const problem=await validSceneDraft(sceneId,{obstacles:payload.obstacles},sceneIds);if(problem)return sceneResponse({error:problem},400,request);draft.obstacles=payload.obstacles;}
 if(payload.exits!==undefined){const problem=await validSceneDraft(sceneId,{exits:payload.exits},sceneIds);if(problem)return sceneResponse({error:problem},400,request);draft.exits=payload.exits;}
 if(payload.foregroundOcclusion!==undefined){const problem=await validSceneDraft(sceneId,{foregroundOcclusion:payload.foregroundOcclusion},sceneIds);if(problem)return sceneResponse({error:problem},400,request);draft.foregroundOcclusion=payload.foregroundOcclusion;}
 if(payload.props!==undefined){payload.props=sanitizePlacedSprites(payload.props);const problem=await validSceneDraft(sceneId,{props:payload.props},sceneIds);if(problem)return sceneResponse({error:problem},400,request);draft.props=payload.props;}
 if(payload.layering!==undefined){const problem=await validSceneDraft(sceneId,{layering:payload.layering},sceneIds);if(problem)return sceneResponse({error:problem},400,request);draft.layering=payload.layering;}
 if(payload.characters!==undefined){const problem=await validSceneDraft(sceneId,{characters:payload.characters},sceneIds);if(problem)return sceneResponse({error:problem},400,request);draft.characters=payload.characters;}
 if(payload.depth!==undefined){const depth=payload.depth;if(!depth||typeof depth!=="object"||Array.isArray(depth)||!Number.isFinite(depth.actorScaleMultiplier)||!Number.isFinite(depth.npcScaleMultiplier)||depth.actorScaleMultiplier<0.5||depth.actorScaleMultiplier>1.8||depth.npcScaleMultiplier<0.5||depth.npcScaleMultiplier>1.8)return sceneResponse({error:"Both character scale multipliers must be between 0.5 and 1.8."},400,request);scale.depth={actorScaleMultiplier:depth.actorScaleMultiplier,npcScaleMultiplier:depth.npcScaleMultiplier};}
 const published={format:"lsj-gameplay-scene-v1",sceneId,exits:payload.exits??draft.exits??null,obstacles:payload.obstacles??draft.obstacles??null,depth:payload.depth??scale.depth??null,worldLocation:payload.worldLocation??draft.worldLocation??null,scooter:payload.scooter??draft.scooter??null,hotspots:payload.hotspots??draft.hotspots??null,foregroundOcclusion:payload.foregroundOcclusion??draft.foregroundOcclusion??null,layering:payload.layering??draft.layering??null,characters:payload.characters??draft.characters??null,scriptedRoutes:payload.scriptedRoutes??draft.scriptedRoutes??null,props:payload.props??draft.props??null,publishedAt:new Date().toISOString()};
 const serialized=JSON.stringify(published);if(serialized.length>65536)return sceneResponse({error:"Gameplay scene data is too large."},413,request);
 try{
  // Persist the same validated snapshot as the latest cloud drafts before exposing it to runtime.
  const exitDraft={sceneId,...draft,exits:published.exits??undefined,obstacles:published.obstacles??undefined,worldLocation:published.worldLocation??undefined,scooter:published.scooter??undefined,hotspots:published.hotspots??undefined,foregroundOcclusion:published.foregroundOcclusion??undefined,layering:published.layering??undefined,characters:published.characters??undefined,scriptedRoutes:published.scriptedRoutes??undefined,props:published.props??undefined,updatedAt:published.publishedAt};
  const scaleDraft={sceneId,depth:published.depth??undefined,updatedAt:published.publishedAt,format:"lsj-scene-scale-draft-v1"};
  await env.ASSET_STORE.put("scene-exit-draft:v1:"+sceneId,JSON.stringify(exitDraft));
  if(published.depth)await env.ASSET_STORE.put("scene-scale-draft:v1:"+sceneId,JSON.stringify(scaleDraft));
  await env.ASSET_STORE.put(key,serialized);
  return sceneResponse({ok:true,sceneId,publishedAt:published.publishedAt,format:published.format,fields:Object.keys(published).filter(k=>published[k]!==null),obstacleCount:Array.isArray(published.obstacles)?published.obstacles.length:0,exitCount:Array.isArray(published.exits)?published.exits.length:0,scalePublished:Boolean(published.depth),hotspotCount:Array.isArray(published.hotspots)?published.hotspots.length:0},200,request)
 }catch{return sceneResponse({error:"Could not publish gameplay scene."},503,request)}
}
async function scaleDraft(request,env,url,sceneId){
  const key="scene-scale-draft:v1:"+sceneId;
  if(request.method==="OPTIONS")return new Response(null,{status:204,headers:sceneCors(request)});
  if(!["GET","PUT"].includes(request.method))return sceneResponse({error:"Method not allowed."},405,request);
  const sceneIds=await getSceneBible(env,url);
  if(!sceneIds||!sceneIds.has(sceneId)||!["draft","active"].includes(sceneIds.get(sceneId)))return sceneResponse({error:sceneIds?"Scene is not available for authoring.":"Scene catalog unavailable."},sceneIds?404:503,request);
  if(request.method==="PUT"){
    if(!sceneLabWrite(request))return sceneResponse({error:"Cross-origin request blocked."},403,request);
    const length=Number(request.headers.get("content-length")||0);if(length>4096)return sceneResponse({error:"Scale draft is too large."},413,request);
    let body;try{const raw=await request.text();if(raw.length>4096)return sceneResponse({error:"Scale draft is too large."},413,request);body=JSON.parse(raw)}catch{return sceneResponse({error:"Invalid JSON."},400,request)}
    const depth=body?.depth;
    if(!depth||typeof depth!=="object"||Array.isArray(depth)||!Number.isFinite(depth.actorScaleMultiplier)||!Number.isFinite(depth.npcScaleMultiplier)||depth.actorScaleMultiplier<0.5||depth.actorScaleMultiplier>1.8||depth.npcScaleMultiplier<0.5||depth.npcScaleMultiplier>1.8)return sceneResponse({error:"Both scale multipliers must be between 0.5 and 1.8."},400,request);
    const serialized=JSON.stringify({sceneId,depth:{actorScaleMultiplier:depth.actorScaleMultiplier,npcScaleMultiplier:depth.npcScaleMultiplier},updatedAt:new Date().toISOString(),format:"lsj-scene-scale-draft-v1"});
    try{await env.ASSET_STORE.put(key,serialized);return sceneResponse({ok:true,sceneId,updatedAt:JSON.parse(serialized).updatedAt},200,request)}catch{return sceneResponse({error:"Could not save scene scale."},503,request)}
  }
  try{const saved=await env.ASSET_STORE.get(key);return sceneResponse({sceneId,exists:Boolean(saved),draft:saved?JSON.parse(saved):null},200,request)}catch{return sceneResponse({error:"Could not load scene scale."},503,request)}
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

function validateDialoguePayload(value){
 if(!value||typeof value!=="object"||value.format!=="lsj-dialogue-data-v1"||!value.dialogues)return "Invalid dialogue payload.";
 const data=value.dialogues;
 for(const id of ["sergio","mariCarmen"]){
  const tree=data[id];if(!tree||typeof tree.start!=="string"||!tree.nodes||typeof tree.nodes!=="object"||!tree.nodes[tree.start])return "Invalid "+id+" dialogue tree.";
  const ids=new Set(Object.keys(tree.nodes));if(ids.size>500)return "Too many dialogue nodes.";
  for(const [nodeId,node] of Object.entries(tree.nodes)){
   if(!node||typeof node.text!=="string"||node.text.length>4000||!Array.isArray(node.choices)||node.choices.length>30)return "Invalid node "+nodeId+".";
   for(const choice of node.choices){if(!choice||typeof choice.label!=="string"||choice.label.length>500)return "Invalid response in "+nodeId+".";if(choice.next&&!ids.has(choice.next))return "Unknown next node "+choice.next+".";if(choice.end!==undefined&&typeof choice.end!=="boolean")return "Invalid end marker in "+nodeId+".";}
  }
 }
 for(const id of ["nigel","bobi"]){const pool=data.ambient?.[id];if(!pool)return "Missing ambient dialogue for "+id+".";for(const kind of ["look","talk"]){if(!Array.isArray(pool[kind])||pool[kind].length>100||!pool[kind].every(line=>typeof line==="string"&&line.trim()&&line.length<=1000))return "Invalid "+kind+" lines for "+id+".";}}
 if(JSON.stringify(value).length>200000)return "Dialogue data exceeds 200 KB.";
 return null;
}
async function dialogueApi(request,env,url){
 const keyDraft="dialogue-data:draft:v1",keyPublished="dialogue-data:published:v1";
 if(request.method==="OPTIONS")return new Response(null,{status:204,headers:sceneCors(request)});
 if(!env.ASSET_STORE)return sceneResponse({error:"Dialogue storage is unavailable."},503,request);
 if(request.method==="GET"&&url.pathname==="/api/dialogues/published"){
  try{const raw=await env.ASSET_STORE.get(keyPublished);return sceneResponse({published:Boolean(raw),data:raw?JSON.parse(raw):null},200,request)}catch{return sceneResponse({error:"Published dialogue data is unavailable."},503,request)}
 }
 if(!await authorized(request,env))return sceneResponse({error:"Unauthorized"},401,request);
 if(!sceneLabWrite(request))return sceneResponse({error:"Scene Lab origin required."},403,request);
 if(request.method==="GET"){
  try{const raw=await env.ASSET_STORE.get(keyDraft);return sceneResponse({exists:Boolean(raw),draft:raw?JSON.parse(raw):null},200,request)}catch{return sceneResponse({error:"Could not load dialogue draft."},503,request)}
 }
 if(!["PUT","POST"].includes(request.method))return sceneResponse({error:"Method not allowed."},405,request);
 let body;try{const raw=await request.text();if(raw.length>220000)return sceneResponse({error:"Dialogue data is too large."},413,request);body=JSON.parse(raw)}catch{return sceneResponse({error:"Invalid JSON."},400,request)}
 const problem=validateDialoguePayload(body.data||body);if(problem)return sceneResponse({error:problem},400,request);
 const data=body.data||body,updatedAt=new Date().toISOString(),record={format:"lsj-dialogue-record-v1",updatedAt,data};
 try{
  if(url.pathname==="/__updates/api/dialogues/draft"&&request.method==="PUT"){
   await env.ASSET_STORE.put(keyDraft,JSON.stringify(record));return sceneResponse({ok:true,status:"draft-saved",updatedAt},200,request);
  }
  if(url.pathname==="/__updates/api/dialogues/publish"&&request.method==="POST"){
   await env.ASSET_STORE.put(keyPublished,JSON.stringify(record));await env.ASSET_STORE.delete(keyDraft);return sceneResponse({ok:true,status:"published",updatedAt},200,request);
  }
  return sceneResponse({error:"Not found."},404,request);
 }catch{return sceneResponse({error:"Could not save dialogue data."},503,request)}
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    // Keep the established Scene Lab entry point. Serve the canonical
    // scene-lab.html asset directly, without version redirects or URL rewriting.
    if (url.pathname === "/scene-lab.html") {
      const response = await env.ASSETS.fetch(request);
      const headers = new Headers(response.headers);
      headers.set("cache-control", "no-store, max-age=0");
      headers.set("x-lsj-scene-lab-route", "canonical-scene-lab-html");
      return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
    }
    if (url.pathname === "/__diagnostics/scene-lab-build" && request.method === "GET") {
      const assetUrl = new URL("/scene-lab-live-20270102j.html", url.origin);
      const response = await env.ASSETS.fetch(new Request(assetUrl, { method: "GET" }));
      const html = await response.text();
      return new Response(JSON.stringify({
        assetPath: assetUrl.pathname,
        hasSpriteLoaderEntryMarker: html.includes("SPRITE LOADER ENTERED"),
        hasSpriteDraftResponseMarker: html.includes("SPRITE DRAFT RESPONSE"),
        hasSpriteTraceMarker: html.includes("SPRITE TRACE · loader build 20270102d"),
        hasActiveBuildLogMarker: html.includes("SCENE LAB BUILD ACTIVE · 20270102f"),
        hasSceneSelectorFallback: html.includes("SCENE BIBLE FALLBACK"),
        hasSceneChangeErrorLogging: html.includes("SCENE CHANGE FAILED"),
        resetLabSceneDefinitionCount: (html.match(/window\\.resetLabScene=/g)||[]).length,
        assetStatus: response.status,
        bytes: new TextEncoder().encode(html).length,
        hasSpriteLoadDiagnostics: html.includes("SPRITE LOAD DIAGNOSTIC"),
        hasEmptyDraftRecovery: html.includes("!draftHasSprites&&hasPublishedSprites"),
        hasBuildMarker: html.includes("LSJ Scene Lab asset refresh: sprite-load-diagnostics bdba72d"), duplicateLoaderCount: html.split("async function loadSceneHotspotDraft(sceneId)").length-1
      }), { status: response.ok ? 200 : 502, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store, max-age=0" } });
    }
    if (url.pathname === "/__updates" || url.pathname === "/__updates/") {
      return env.ASSETS.fetch(new Request(new URL("/update-manager.html", url.origin), request));
    }
    if (url.pathname === "/__updates/api/dropbox/callback") return handleDropbox(request, env, url);
    if (url.pathname === "/__updates/api/dialogues/draft" || url.pathname === "/__updates/api/dialogues/publish" || url.pathname === "/api/dialogues/published") return dialogueApi(request,env,url);

    if (url.pathname.startsWith("/__updates/api/scenes/") && url.pathname.endsWith("/publish")) {
      const sceneId=decodeURIComponent(url.pathname.slice("/__updates/api/scenes/".length,-"/publish".length));
      if(request.method==="OPTIONS")return publishSceneGameplay(request,env,url,sceneId);
      if(request.method!=="GET"&&!await authorized(request,env))return sceneResponse({error:"Unauthorized"},401,request);
      if(!env.ASSET_STORE)return sceneResponse({error:"Scene storage is unavailable."},503,request);
      return publishSceneGameplay(request,env,url,sceneId);
    }
    if (url.pathname.startsWith("/__updates/api/scales/")) {
      const sceneId=decodeURIComponent(url.pathname.slice("/__updates/api/scales/".length));
      if(request.method==="OPTIONS")return scaleDraft(request,env,url,sceneId);
      if(!await authorized(request,env))return sceneResponse({error:"Unauthorized"},401,request);
      if(!env.ASSET_STORE)return sceneResponse({error:"Scene storage is unavailable."},503,request);
      return scaleDraft(request,env,url,sceneId);
    }
    if (url.pathname.startsWith("/__updates/api/scenes/")) {
      const sceneId=decodeURIComponent(url.pathname.slice("/__updates/api/scenes/".length));
      const sceneIds=await getSceneBible(env,url);if(!sceneIds)return sceneResponse({error:"Scene catalog unavailable."},503,request);if(!sceneIds.has(sceneId)||!["draft","active"].includes(sceneIds.get(sceneId)))return sceneResponse({error:"Scene is not available for authoring."},404,request);
      if(request.method==="OPTIONS")return sceneDraft(request,env,url,sceneId);
      // Scene draft reads are public and read-only so a refreshed Scene Lab can hydrate
      // saved hotspot geometry without retaining the Upload Manager password. Writes stay protected.
      if(request.method!=="GET"&&!await authorized(request,env))return sceneResponse({error:"Unauthorized"},401,request);
      if(!env.ASSET_STORE)return sceneResponse({error:"Scene storage is unavailable."},503,request);
      return sceneDraft(request,env,url,sceneId);
    }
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
          return new Response(object,{headers:{"content-type":meta.metadata?.contentType || imageType(name),"cache-control":"no-store","x-content-type-options":"nosniff",...sceneCors(request)}});
        }
      }
    }
    return env.ASSETS.fetch(request);
  }
};
