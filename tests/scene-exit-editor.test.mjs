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

test('canonical scenes register and preserve reviewed Cloudflare exits and scale drafts',()=>{
  const registry=new SceneRegistry();
  for(const scene of scenes)assert.equal(registry.register(scene).id,scene.id);
  assert.deepEqual(Array.from(registry.validateConnections()),[]);
  const byId=id=>registry.get(id);
  const exits=scene=>JSON.parse(JSON.stringify(byId(scene).exits));
  assert.deepEqual(exits('bedroom'),[{
    id:'exit-01',name:'Bedroom door',bounds:{x:842,y:111,width:103,height:251},
    destinationSceneId:'living-room',targetEntryPointId:'start',exitType:'door',
    travelMode:'walk',directionality:'one-way',availability:'Requires the bedroom key',
    requiresFlag:'roomkey',lockedFeedback:'The bedroom door is locked. Juan needs the brass key.',
    unavailableFeedback:'No go amigo'
  }]);
  assert.deepEqual(exits('living-room'),[
    {id:'exit-01',name:'Tuin',bounds:{x:682,y:110,width:130,height:207},destinationSceneId:'juans-garden',targetEntryPointId:'start',exitType:'door',travelMode:'walk',directionality:'one-way',availability:'',unavailableFeedback:'No go amigo'},
    {id:'exit-02',name:'Bedroom',bounds:{x:200,y:97,width:75,height:237},destinationSceneId:'bedroom',targetEntryPointId:'start',exitType:'door',travelMode:'walk',directionality:'one-way',availability:'',unavailableFeedback:'No go amigo'}
  ]);
  assert.deepEqual(exits('juans-garden'),[
    {id:'exit-01',name:'Huiskamer',bounds:{x:99,y:115,width:95,height:211},destinationSceneId:'living-room',targetEntryPointId:'start',exitType:'door',travelMode:'walk',directionality:'one-way',availability:'',unavailableFeedback:'No go amigo'},
    {id:'exit-02',name:'Oprit',bounds:{x:802,y:141,width:110,height:185},destinationSceneId:'outside-juans-garden',targetEntryPointId:'from-juans-garden',exitType:'gate',travelMode:'walk',directionality:'one-way',availability:'',unavailableFeedback:'No go amigo'}
  ]);
  assert.deepEqual(exits('outside-juans-garden'),[{
    id:'exit-01',name:'Poort',bounds:{x:339,y:185,width:130,height:181},
    destinationSceneId:'juans-garden',targetEntryPointId:'start',exitType:'gate',
    travelMode:'walk',directionality:'one-way',availability:'',
    unavailableFeedback:'No go amigo'
  }]);
  assert.equal(registry.get('el-pirata'),null,'El Pirata is not registered');
  assert.deepEqual(
    ['bedroom','juans-garden','outside-juans-garden'].map(id=>({
      id,actor:byId(id).depth.actorScaleMultiplier,npc:byId(id).depth.npcScaleMultiplier
    })),
    [{id:'bedroom',actor:1,npc:1},{id:'juans-garden',actor:1,npc:1.1},{id:'outside-juans-garden',actor:.95,npc:1.8}]
  );
  assert.equal(byId('living-room').depth.actorScaleMultiplier,.90);
  assert.equal(byId('living-room').depth.npcScaleMultiplier,undefined);
});
test('drag rectangle normalizes reverse-direction pointer movement',()=>{
  assert.deepEqual(JSON.parse(JSON.stringify(rectFromPoints({x:90,y:80},{x:20,y:10}))),{x:20,y:10,width:70,height:70});
});

test('exit is incomplete until destination, arrival and travel rules are explicit',()=>{
  const draft={id:'exit-01',name:'Bedroom door',bounds:{x:845,y:35,width:100,height:300},destinationSceneId:'',targetEntryPointId:'',exitType:'door',travelMode:'walk',directionality:'one-way',availability:'always',unavailableFeedback:'The door is locked.'};
  assert.ok(validExit(draft,scenes.map(s=>s.id)).some(x=>x.includes('destination')));
  draft.destinationSceneId='living-room';draft.targetEntryPointId='start';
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
  scene.exits=[{id:'bad-exit',name:'Bad exit',bounds:{x:950,y:10,width:40,height:40},destinationSceneId:'living-room',targetEntryPointId:'start',exitType:'door',travelMode:'walk',directionality:'one-way',availability:'always',unavailableFeedback:'Locked.'}];
  assert.match(SceneRegistry.validate(scene).join(' '),/bounds must stay inside the scene/);
});


test('Scene Lab routes uploaded asset paths through the Cloudflare Worker KV endpoint',()=>{
  const html=fs.readFileSync(new URL('../scene-lab.html',import.meta.url),'utf8');
  assert.ok(html.includes("const ASSET_BASE='https://leisure-suit-juan.hilgerssidney.workers.dev'"));
  assert.ok(html.includes("const assetUrl=path=>ASSET_BASE+'/'"));
  assert.ok(html.includes('const bg=new Map(LSJSceneData.map(def=>'));
  const sceneData=fs.readFileSync(new URL('../data/scenes/scenes.js',import.meta.url),'utf8');
  assert.match(sceneData,/SC01_Bedroom_Base\.png/);
  assert.match(sceneData,/SC01_Window_Closed_Overlay\.png/);
  assert.match(html,/sceneVisuals\.draw\(ctx,sceneId/);
});


test('Exit Editor supports touch dragging without browser page-scroll gestures',()=>{
  const source=fs.readFileSync(new URL('../js/scene/exit-editor.js',import.meta.url),'utf8');
  assert.match(source,/touchAction='none'/);
  assert.match(source,/pointercancel/);
  assert.match(source,/e\.pointerType==='mouse'&&e\.button!==0/);
});


test('Bedroom door transition uses canonical scene and entry-point IDs in Scene Lab',()=>{
  const html=fs.readFileSync(new URL('../scene-lab.html',import.meta.url),'utf8');
  const scenes=fs.readFileSync(new URL('../data/scenes/scenes.js',import.meta.url),'utf8');
  assert.match(html,/function transitionToScene\(destinationSceneId,targetEntryPointId\)/);
  assert.match(html,/interactionDispatcher\.dispatch\(\{adapter:runtimeSceneActions,sceneId:sceneIds\[scene\],verb/);
  assert.match(html,/hit\?\.itemActions\?\.\[item\]/);
  assert.match(scenes,/"bedroom-door-transition":\{type:"transition",requiredItem:"Brass key"/);
  assert.match(scenes,/destinationSceneId:"living-room",targetEntryPointId:"start"/);
  assert.doesNotMatch(html,/if\(source\.id==='bedroom-door'\)hit\.use/);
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


test('Worker merges travel metadata into the existing per-scene draft without replacing exits',()=>{
  const worker=fs.readFileSync(new URL('../worker.js',import.meta.url),'utf8');
  assert.match(worker,/const merged=\{sceneId,\.\.\.previous\}/);
  assert.match(worker,/if\(body\.exits!==undefined\)merged\.exits=body\.exits/);
  assert.match(worker,/if\(body\.worldLocation!==undefined\)merged\.worldLocation=body\.worldLocation/);
  assert.match(worker,/if\(body\.scooter!==undefined\)merged\.scooter=body\.scooter/);
  assert.match(worker,/lsj-scene-draft-v2/);
  assert.match(worker,/validSceneTravelMetadata/);
  assert.match(worker,/Scooter access requires an outdoor scene with a physically present scooter/);
});

test('Scene Travel Editor authenticates, restores and saves only its travel fields',()=>{
  const source=fs.readFileSync(new URL('../js/scene/scene-travel-editor.js',import.meta.url),'utf8');
  assert.match(source,/travel-cloud-password/);
  assert.match(source,/x-asset-admin-password/);
  assert.match(source,/restoreCloudScene/);
  assert.match(source,/JSON\.stringify\(\{worldLocation:clone\(this\.scene\.worldLocation\|\|null\),scooter:clone\(this\.scene\.scooter\|\|null\)\}\)/);
  assert.match(source,/saveCloudScene/);
});

test('Scene Lab has a visual avoid editor that loads, draws, edits, deletes and saves obstacle polygons',()=>{
 const source=fs.readFileSync(new URL('../js/scene/avoid-editor.js',import.meta.url),'utf8');
 const html=fs.readFileSync(new URL('../scene-lab.html',import.meta.url),'utf8');
 assert.match(source,/AVOID \/ COLLISION EDITOR/);
 assert.match(source,/DRAW POLYGON/);
 assert.match(source,/pendingPoints\.push/);
 assert.match(source,/finishPolygon/);
 assert.match(source,/cancelPolygon/);
 assert.match(source,/DRAW RECTANGLE/);
 assert.match(source,/boundsOf/);
 assert.match(source,/update\(p\)/);
 assert.match(source,/removeSelected/);
 assert.match(source,/lsj-scene-avoid-drafts-v1/);
 assert.match(source,/__updates\/api\/scenes\//);
 assert.match(html,/js\/scene\/avoid-editor\.js/);
 assert.match(html,/new LSJSceneAvoidEditor\.SceneAvoidEditor/);
 assert.match(html,/avoidEditor\.setScene/);
});
test('Worker validates and merges collision polygons into scene drafts',()=>{
 const worker=fs.readFileSync(new URL('../worker.js',import.meta.url),'utf8');
 assert.match(worker,/value\.obstacles!==undefined/);
 assert.match(worker,/Collision points must stay inside the 960×540 scene/);
 assert.match(worker,/if\(body\.obstacles!==undefined\)merged\.obstacles=body\.obstacles/);
});

test('Scene Lab uses one central publisher instead of per-editor gameplay publish buttons',()=>{
 const exit=fs.readFileSync(new URL('../js/scene/exit-editor.js',import.meta.url),'utf8');
 const avoid=fs.readFileSync(new URL('../js/scene/avoid-editor.js',import.meta.url),'utf8');
 const lab=fs.readFileSync(new URL('../scene-lab.html',import.meta.url),'utf8');
 const worker=fs.readFileSync(new URL('../worker.js',import.meta.url),'utf8');
 assert.doesNotMatch(exit,/exit-publish-game/);
 assert.doesNotMatch(avoid,/avoid-publish-game/);
 assert.doesNotMatch(lab,/scale-publish-game|publishScaleGameplay/);
 assert.match(lab,/PUBLISH ALL SCENE CHANGES/);
 assert.match(lab,/scene-publish-now/);
 assert.match(worker,/publishSceneGameplay/);
 assert.match(worker,/scene-gameplay:v1:/);
 });
test('published scene gameplay is loaded by runtime and save notices are system-labelled',()=>{
 const game=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8');
 const worker=fs.readFileSync(new URL('../worker.js',import.meta.url),'utf8');
 assert.match(worker,/if\(request\.method==="GET"\)[\s\S]*published:saved\?JSON\.parse\(saved\):null/);
 assert.match(game,/\/__updates\/api\/scenes\/\x27\+encodeURIComponent\(def\.id\)\+\x27\/publish/);
 assert.match(game,/live\.obstacles=published\.obstacles/);
 assert.match(game,/live\.exits=published\.exits/);
 assert.match(game,/live\.depth=\{\.\.\.\(live\.depth\|\|\{\}\),\.\.\.published\.depth\}/);
 assert.match(game,/sayLook\('Saved game loaded\.',\x27SYSTEM\x27\)/);
 assert.match(game,/speakerName\.textContent=isSystem\?'GAME SYSTEM'/);
});

test('Scene Lab has one unified scene publisher for exits, avoid polygons and scale with cloud draft autosave',()=>{
 const html=fs.readFileSync(new URL('../scene-lab.html',import.meta.url),'utf8');
 const worker=fs.readFileSync(new URL('../worker.js',import.meta.url),'utf8');
 assert.match(html,/PUBLISH ALL SCENE CHANGES/);
 assert.match(html,/JSON\.stringify\(exitEditor\.scene\?\.exits\|\|\[\]\)/);
 assert.match(html,/JSON\.stringify\(avoidEditor\.items\(\)\)/);
 assert.match(html,/actorScaleMultiplier:sceneScale\('juan'\),npcScaleMultiplier:sceneScale\('npc'\)/);
 assert.match(html,/function scheduleSceneDraftAutosave\(\)/);
 assert.match(html,/__updates\/api\/scales\//);
 assert.doesNotMatch(html,/id="(?:exit|avoid|scale)-publish-game"/);
 assert.match(worker,/payload\.depth!==undefined/);
 assert.match(worker,/scene-scale-draft:v1:/);
 assert.match(worker,/obstacleCount:Array\.isArray\(published\.obstacles\)/);
});

test('Scene Lab initializes sceneIds before any editor can call resetLabScene',()=>{
 const html=fs.readFileSync(new URL('../scene-lab.html',import.meta.url),'utf8');
 const declaration=html.indexOf('let sceneIds=LSJSceneData.map(def=>def.id);');
 const firstEditor=html.indexOf('new LSJExitEditor.SceneExitEditor');
 assert.ok(declaration>=0&&firstEditor>declaration,'sceneIds must exist before editor construction');
 assert.match(html,/^let sceneIds=LSJSceneData\.map\(def=>def\.id\);/m);
});

test('unified scene publisher does not bind removed per-editor scale publish button',()=>{
 const html=fs.readFileSync(new URL('../scene-lab.html',import.meta.url),'utf8');
 assert.doesNotMatch(html,/querySelector\(['"]#scale-publish-game['"]\)\.addEventListener/);
 assert.match(html,/scene-publish-now/);
});

test('Ferri interior has a high-detail walkable shop floor and an explicit visible entrance exit hotspot',()=>{
 const scenes=fs.readFileSync(new URL('../data/scenes/scenes.js',import.meta.url),'utf8');
 const interior=scenes.slice(scenes.indexOf('id:"ferri-interior"'));
 assert.match(interior,/ferri-interior-shop-floor/);
 assert.match(interior,/\{x:0,y:405\}/);
 assert.match(interior,/ferri-interior-exit/);
 assert.match(interior,/Open shop entrance/);
 assert.match(interior,/approach:\[\{x:228,y:444\}\]/);
 assert.match(interior,/name:"Exit through Ferri entrance"/);
 assert.match(interior,/destinationSceneId:"ferri-exterior"/);
 assert.match(interior,/targetEntryPointId:"from-interior"/);
});
test('Ferri scooter arrival automatically walks Juan to the entrance and enters the shop',()=>{
 const game=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8');
 assert.match(game,/destinationScene\.id==='ferri-exterior'/);
 assert.match(game,/path=makePath\(entrance\.x,entrance\.y\)/);
 assert.match(game,/interactionSession\.schedule\(\(\)=>transitionToScene\('ferri-interior','from-exterior'\)\)/);
});
test('player movement uses the same walkability masks and collision checks as pathfinding',()=>{
 const game=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8');
 assert.match(game,/navigator\.findNearestWalkable\(def,\{x:tx,y:ty\},\{actorRadius:12,maxRadius:120\}\)/);
 assert.match(game,/navigator\.isWalkable\(sceneRegistry\.get\(sceneId\),\{x:nextX,y:nextY\},12\)/);
 assert.match(game,/navigator\.findNearestWalkable\(destination,\{x:entry\.x,y:entry\.y\},\{actorRadius:12\}\)/);
 assert.doesNotMatch(game,/sceneRegistry\.isWalkable\(sceneId,\{x:nextX,y:nextY\},12\)/);
});


test('Scene Lab overlay selector includes exits and toggles the exit geometry overlay',()=>{
  const lab=fs.readFileSync(new URL('../scene-lab.html',import.meta.url),'utf8');
  const editor=fs.readFileSync(new URL('../js/scene/exit-editor.js',import.meta.url),'utf8');
  assert.match(lab,/<option value="exits">EXITS<\/option>/);
  assert.match(lab,/exitEditor\.setOverlayVisible\(mode==='exits'\)/);
  assert.match(lab,/exits:'Showing authored scene exits only\.'/);
  assert.match(editor,/setOverlayVisible\(visible\)\{this\.overlay\.style\.display=visible\?'block':'none';\}/);
});
