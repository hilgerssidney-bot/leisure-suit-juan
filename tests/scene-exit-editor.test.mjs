import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const context={window:{}};
vm.runInNewContext(fs.readFileSync(new URL('../js/scene/scene-registry.js',import.meta.url),'utf8'),context);
vm.runInNewContext(fs.readFileSync(new URL('../js/scene/exit-editor.js',import.meta.url),'utf8'),context);
vm.runInNewContext(fs.readFileSync(new URL('../data/scenes/scenes.js',import.meta.url),'utf8'),context);
const {SceneRegistry}=context.window.LSJSceneRegistry;
const {validExit,rectFromPoints}=context.window.LSJExitEditor;
const scenes=context.window.LSJSceneData;

test('canonical scenes register and preserve the authored Bedroom-to-Living-Room exit',()=>{
  const registry=new SceneRegistry();
  for(const scene of scenes)assert.equal(registry.register(scene).id,scene.id);
  const bedroom=registry.get('bedroom');
  assert.equal(bedroom.exits.length,1);
  assert.deepEqual(JSON.parse(JSON.stringify(bedroom.exits[0])),{
    id:'exit-01',name:'New exit',bounds:{x:842,y:108,width:103,height:251},
    destinationSceneId:'living-room',targetEntryPointId:'start',exitType:'door',
    travelMode:'walk',directionality:'two-way-explicit',availability:'Always',
    unavailableFeedback:'No go amigo'
  });
  for(const scene of scenes.filter(item=>item.id!=='bedroom'))assert.deepEqual(Array.from(scene.exits),[]);
});

test('drag rectangle normalizes reverse-direction pointer movement',()=>{
  assert.deepEqual(JSON.parse(JSON.stringify(rectFromPoints({x:90,y:80},{x:20,y:10}))),{x:20,y:10,width:70,height:70});
});

test('exit is incomplete until destination, arrival and travel rules are explicit',()=>{
  const draft={id:'exit-01',name:'Bedroom door',bounds:{x:845,y:35,width:100,height:300},destinationSceneId:'',targetEntryPointId:'',exitType:'door',travelMode:'walk',directionality:'one-way',availability:'always',unavailableFeedback:'The door is locked.'};
  assert.ok(validExit(draft,scenes.map(s=>s.id)).some(x=>x.includes('destination')));
  draft.destinationSceneId='el-pirata';draft.targetEntryPointId='from-bedroom';
  assert.deepEqual(Array.from(validExit(draft,scenes.map(s=>s.id))),[]);
});

test('scene registry rejects exits without an explicit destination and entry point',()=>{
  const scene=JSON.parse(JSON.stringify(scenes[0]));
  scene.exits=[{id:'door-out',name:'Door',bounds:{x:845,y:35,width:100,height:300},exitType:'door',travelMode:'walk',directionality:'one-way',availability:'always',unavailableFeedback:'Locked.'}];
  assert.match(SceneRegistry.validate(scene).join(' '),/destinationSceneId/);
  assert.match(SceneRegistry.validate(scene).join(' '),/targetEntryPointId/);
});

test('scene registry rejects exit rectangles outside the authored scene',()=>{
  const scene=JSON.parse(JSON.stringify(scenes[0]));
  scene.exits=[{id:'bad-exit',name:'Bad exit',bounds:{x:950,y:10,width:40,height:40},destinationSceneId:'el-pirata',targetEntryPointId:'from-bedroom',exitType:'door',travelMode:'walk',directionality:'one-way',availability:'always',unavailableFeedback:'Locked.'}];
  assert.match(SceneRegistry.validate(scene).join(' '),/bounds must stay inside the scene/);
});


test('Scene Lab routes uploaded asset paths through the Cloudflare Worker KV endpoint',()=>{
  const html=fs.readFileSync(new URL('../scene-lab.html',import.meta.url),'utf8');
  assert.ok(html.includes("const ASSET_BASE='https://leisure-suit-juan.hilgerssidney.workers.dev'"));
  assert.ok(html.includes("const assetUrl=path=>ASSET_BASE+'/'"));
  assert.ok(html.includes('const bg=LSJSceneData.map(def=>'));
  const sceneData=fs.readFileSync(new URL('../data/scenes/scenes.js',import.meta.url),'utf8');
  assert.match(sceneData,/SC01_Bedroom_Base\.png/);
  assert.match(html,/SC01_Window_Closed_Overlay\.png/);
});


test('Exit Editor supports touch dragging without browser page-scroll gestures',()=>{
  const source=fs.readFileSync(new URL('../js/scene/exit-editor.js',import.meta.url),'utf8');
  assert.match(source,/touchAction='none'/);
  assert.match(source,/pointercancel/);
  assert.match(source,/e\.pointerType==='mouse'&&e\.button!==0/);
});


test('Exit Editor switches its authored exit list with gameplay scene transitions',()=>{
  const html=fs.readFileSync(new URL('../scene-lab.html',import.meta.url),'utf8');
  assert.match(html,/if\(flags\.roomkey\)\{scene=1;exitEditor\.setScene\(sceneIds\[scene\]\)/);
  assert.match(html,/if\(source\.id==='bar-door'\)hit\.use=\(\)=>\{scene=0;exitEditor\.setScene\(sceneIds\[scene\]\)/);
  assert.match(html,/scene=1;exitEditor\.setScene\(sceneIds\[scene\]\);x=120;y=510/);
});


test('Exit Editor autosaves drafts independently per scene and restores them on revisit',()=>{
  const source=fs.readFileSync(new URL('../js/scene/exit-editor.js',import.meta.url),'utf8');
  assert.match(source,/lsj-scene-exit-drafts-v1/);
  assert.match(source,/this\.drafts=readDrafts\(\)/);
  assert.match(source,/this\.drafts\[this\.scene\.id\]=cloneExits\(this\.scene\.exits\)/);
  assert.match(source,/hasOwnProperty\.call\(this\.drafts,this\.scene\.id\)/);
  assert.match(source,/this\.persist\(\);this\.render\(\)/);
  assert.match(source,/this\.persist\(\);this\.renderStatus\(\);this\.paint\(\)/);
  assert.match(source,/COPY PROJECT PATCH/);
  assert.match(source,/DOWNLOAD BACKUP/);
  assert.match(source,/projectPatch\(\)/);
  assert.match(source,/clipboard\.writeText/);
  assert.match(source,/format:'lsj-scene-exit-patch-v1'/);
});

test('Worker provides authenticated per-scene draft GET and PUT with strict scene validation',()=>{
  const worker=fs.readFileSync(new URL('../worker.js',import.meta.url),'utf8');
  assert.match(worker,/scene-exit-draft:v1:/);
  assert.match(worker,/SCENE_LAB_ORIGINS/);
  assert.match(worker,/validSceneDraft/);
  assert.match(worker,/x-asset-admin-password/);
  assert.match(worker,/Scene is not available for authoring/);
  assert.match(worker,/getSceneBible/);
  assert.match(worker,/sceneIds\.has\(sceneId\)/);
  assert.match(worker,/sceneIds\.get\(exit\.destinationSceneId\)!==\"active\"/);
  assert.doesNotMatch(worker,/\['bedroom','el-pirata','living-room'\]/);
  assert.doesNotMatch(worker,/\[\"bedroom\",\"el-pirata\",\"living-room\"\]/);
});

test('Exit Editor treats successful cloud GET responses as connected',()=>{
  const source=fs.readFileSync(new URL('../js/scene/exit-editor.js',import.meta.url),'utf8');
  assert.match(source,/response\.ok\?\{ok:true,\.\.\.data\}/);
});

test('Exit Editor exposes explicit cloud connection and saves scene drafts remotely',()=>{
  const source=fs.readFileSync(new URL('../js/scene/exit-editor.js',import.meta.url),'utf8');
  assert.match(source,/CONNECT CLOUD SAVE/);
  assert.match(source,/cloudRequest\('PUT'\)/);
  assert.match(source,/restoreCloudScene/);
  assert.match(source,/cloudTimer/);
});

test('Exit Editor allocates a free exit ID after deletions and tracks edited IDs',()=>{
  const source=fs.readFileSync(new URL('../js/scene/exit-editor.js',import.meta.url),'utf8');
  assert.match(source,/while\(this\.scene\.exits\.some\(exit=>exit\.id===id\)\)/);
  assert.match(source,/if\(previousId!==x\.id\)this\.selectedId=x\.id/);
});

test('Exit Editor lets authors select, move and resize existing rectangles on the scene',()=>{
  const source=fs.readFileSync(new URL('../js/scene/exit-editor.js',import.meta.url),'utf8');
  assert.match(source,/hitExit\(point\)/);
  assert.match(source,/handleAt\(point,b\)/);
  assert.match(source,/this\.editMode=hit\.handle\|\|'move'/);
  assert.match(source,/updateEdit\(point\)/);
  assert.match(source,/Selected exit updated and saved/);
  assert.match(source,/Exit edit cancelled/);
  assert.match(source,/handles\.forEach/);
  assert.match(source,/suppressNextClick/);
});


test('Worker distinguishes planned, draft and active Scene Bible entries',()=>{
  const worker=fs.readFileSync(new URL('../worker.js',import.meta.url),'utf8');
  assert.match(worker, /\["draft","active"\]\.includes\(sceneIds\.get\(sceneId\)\)/);
  assert.match(worker, /sceneIds\.get\(exit\.destinationSceneId\)!=="active"/);
  assert.match(worker, /Destination scene must be active/);
});

test('Scene Lab exposes only draft and active catalog scenes with authored definitions',()=>{
  const html=fs.readFileSync(new URL('../scene-lab.html',import.meta.url),'utf8');
  assert.match(html, /\['draft','active'\]\.includes\(entry\.status\)/);
  assert.match(html, /LSJSceneData\.filter\(def=>listed\.has\(def\.id\)/);
});

test('Draft scene placeholder artwork exists for scenes without final art',()=>{
  const svg=fs.readFileSync(new URL('../assets/scenes/scene-draft-placeholder.svg',import.meta.url),'utf8');
  assert.match(svg, /SCENE IN DEVELOPMENT/);
  assert.match(svg, /ARTWORK NOT YET ASSIGNED/);
});

test('Worker provides authenticated per-scene scale draft GET and PUT with bounded multipliers',()=>{
  const worker=fs.readFileSync(new URL('../worker.js',import.meta.url),'utf8');
  assert.match(worker,/scene-scale-draft:v1:/);
  assert.match(worker,/lsj-scene-scale-draft-v1/);
  assert.match(worker,/actorScaleMultiplier<0\.5/);
  assert.match(worker,/actorScaleMultiplier>1\.8/);
  assert.match(worker,/npcScaleMultiplier<0\.5/);
  assert.match(worker,/npcScaleMultiplier>1\.8/);
  assert.match(worker,/__updates\/api\/scales\//);
});

test('Scene Lab scale editor loads and saves protected per-scene Cloudflare drafts without clipboard dependency',()=>{
  const html=fs.readFileSync(new URL('../scene-lab.html',import.meta.url),'utf8');
  assert.match(html,/scale-cloud-password/);
  assert.match(html,/scale-cloud-load/);
  assert.match(html,/scale-cloud-save/);
  assert.match(html,/__updates\/api\/scales\//);
  assert.match(html,/scaleCloudRequest\('PUT'\)/);
  assert.match(html,/scaleCloudRequest\('GET'\)/);
  assert.doesNotMatch(html,/scale-patch-output/);
});
