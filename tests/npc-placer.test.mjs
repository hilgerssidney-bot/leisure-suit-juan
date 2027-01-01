import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const read=path=>fs.readFileSync(new URL('../'+path,import.meta.url),'utf8');

test('Scene Lab NPC placer edits foot anchors and supports drag, facing and visibility',()=>{
 const lab=read('scene-lab.html');
 assert.match(lab,/id='npc-placer'/);
 assert.match(lab,/NPC PLACER/);
 assert.ok(lab.includes('npc-placer-x'));
 assert.ok(lab.includes('npc-placer-y'));
 assert.ok(lab.includes('npc-placer-facing'));
 assert.ok(lab.includes('npc-placer-enabled'));
 assert.match(lab,/runtimeSceneActors\.hitTest\(def\.id,p\.x,p\.y,characterScale\)/);
 assert.match(lab,/actor\.def\.spawn=\{\.\.\.actor\.def\.spawn,x:actor\.x,y:actor\.y,facing:actor\.facing\}/);
});

test('NPC placements are included in draft save, read-back and publish verification',()=>{
 const lab=read('scene-lab.html');
 assert.match(lab,/characters:npcPlacementsForScene\(def\)/);
 assert.match(lab,/verified\.draft\?\.characters/);
 assert.match(lab,/liveResult\.published\.characters/);
});

test('Worker validates stable NPC IDs and bounded foot anchors before storing placements',()=>{
 const worker=read('worker.js');
 assert.match(worker,/value\.characters!==undefined/);
 assert.match(worker,/spawn\.x<0\|\|spawn\.x>960\|\|spawn\.y<0\|\|spawn\.y>540/);
 assert.match(worker,/merged\.characters=body\.characters/);
 assert.match(worker,/characters:payload\.characters\?\?draft\.characters\?\?null/);
});

test('Production applies published NPC placement to canonical scene actors by ID',()=>{
 const game=read('index.html');
 assert.match(game,/published\.characters/);
 assert.match(game,/placements\.get\(actor\.id\)/);
 assert.match(game,/actor\.spawn=\{\.\.\.actor\.spawn,\.\.\.placement\.spawn\}/);
});

test('NPC Placer rebuilds its choices from the active scene only',()=>{
 const lab=read('scene-lab.html');
 assert.match(lab,/function refreshNpcPlacer\(preferredId=null,sceneId=sceneIds\[scene\]\)\{const def=LSJSceneData\.find\(item=>item\.id===sceneId\)/);
 assert.match(lab,/renderScaleEditor\(\);refreshNpcPlacer\(null,sceneIds\[scene\]\)/);
 assert.match(lab,/filter\(item=>item\.enabled!==false&&item\.spawn\)/);
 assert.match(lab,/runtimeSceneActors\.load\(sceneId\)/);
 assert.match(lab,/refreshNpcPlacer\(null,destinationSceneId\)/);
 assert.doesNotMatch(lab,/placeBobiForScene\(\)|placeNigelForScene\(\)/);
});

test('NPC Placer refreshes after asynchronous scene draft hydration',()=>{
 const lab=read('scene-lab.html');
 assert.match(lab,/finally\{if\(sceneIds\[scene\]===sceneId\)refreshNpcPlacer\(null,sceneId\);\}/);
 assert.match(lab,/const loadHotspotDraftForCurrentScene=async\(\)=>\{const sceneId=sceneIds\[scene\]/);
 assert.match(lab,/await loadSceneHotspotDraft\(sceneId\);if\(sceneIds\[scene\]===sceneId\)refreshNpcPlacer\(null,sceneId\)/);
});

test('Scene selector resets active scene before starting NPC draft hydration',()=>{
 const lab=read('scene-lab.html');
 assert.doesNotMatch(lab,/labSceneSelect\.addEventListener\('change',loadHotspotDraftForCurrentScene\)/);
 assert.match(lab,/labSceneSelect\.addEventListener\('change',\(\)=>\{const requestedScene=Number\(labSceneSelect\.value\);resetLabScene\(requestedScene\);sceneMaskEditor\.refresh\(\);\}\)/);
 assert.match(lab,/finally\{if\(sceneIds\[scene\]===sceneId\)refreshNpcPlacer\(null,sceneId\);\}/);
});

test('Scene Lab scene selection resolves a stable scene ID before refreshing NPCs',()=>{
 const lab=read('scene-lab.html');
 assert.match(lab,/option\.dataset\.sceneId=id/);
 assert.match(lab,/requestedId=typeof nextScene==='string'&&!\/\^\\d\+\$\//);
 assert.match(lab,/requestedScene=selectedOption\?\.dataset\?\.sceneId\|\|labSceneSelect\.value/);
});

test('Scene Lab selector uses stable scene IDs as option values and reset keeps it synchronized',()=>{
 const lab=read('scene-lab.html');
 assert.match(lab,/option\.value=id;option\.dataset\.sceneId=id/);
 assert.match(lab,/labSceneSelect\.value=sceneIds\[scene\]/);
 assert.match(lab,/const requestedSceneId=labSceneSelect\.value;const requestedIndex=sceneIds\.indexOf\(requestedSceneId\);if\(requestedIndex<0\)/);
 assert.match(lab,/resetLabScene\(requestedIndex\);sceneMaskEditor\.refresh\(\)/);
});

test('NPC Placer reads the active registered scene and refreshes from the selected stable scene ID',()=>{
 const lab=read('scene-lab.html');
 assert.match(lab,/function currentNpcActor\(\)\{const def=currentSceneDefinition\(\)/);
 assert.match(lab,/function refreshNpcPlacer\(preferredId=null,sceneId=sceneIds\[scene\]\)\{const def=sceneRegistry\.get\(sceneId\)/);
 assert.match(lab,/resetLabScene\(requestedSceneId\);sceneMaskEditor\.refresh\(\);refreshNpcPlacer\(null,requestedSceneId\)/);
});

test('Scene Lab selector keeps numeric indexes for scene reset and game launch',()=>{
 const lab=read('scene-lab.html');
 assert.match(lab,/option\.value=String\(index\)/);
 assert.match(lab,/labSceneSelect\.value=String\(scene\)/);
 assert.match(lab,/const requestedIndex=Number\(labSceneSelect\.value\)/);
 assert.match(lab,/resetLabScene\(requestedIndex\)/);
 assert.match(lab,/sceneIds\[Number\(labSceneSelect\.value\)\]/);
});

test('Scene Lab uses scene-aware lazy loading instead of preloading every scene',()=>{
 const lab=read('scene-lab.html');
 assert.match(lab,/const bg=new Map\(\)/);
 assert.doesNotMatch(lab,/new Map\(LSJSceneData\.map\(def=>\{const image=new Image\(\);image\.src=assetUrl\(def\.background\.src\)/);
 assert.doesNotMatch(lab,/Promise\.allSettled\(LSJSceneData\.filter\(def=>def\.maps\?\.walkable\)/);
 assert.match(lab,/async function ensureLabSceneReady\(sceneId\)/);
 assert.match(lab,/if\(labSceneReady\.has\(sceneId\)\)return/);
 assert.match(lab,/navigator\.loadWalkabilityMask\(sceneId,def\.maps\.walkable/);
 assert.match(lab,/runtimeSceneActors\.preload\(sceneId\)/);
 assert.match(lab,/ensureLabSceneReady\(activeSceneId\)/);
});

test('NPC drag autosaves against the scene being dragged and reports saved coordinates',()=>{
 const lab=read('scene-lab.html');
 assert.match(lab,/async function autosaveSceneDrafts\(sceneId=sceneIds\[scene\]\)/);
 assert.match(lab,/const def=sceneRegistry\.get\(sceneId\)/);
 assert.match(lab,/scheduleSceneDraftAutosave\(drag\.sceneId\)/);
 assert.match(lab,/NPC placement NOT SAVED · enter the Upload Manager password/);
 assert.match(lab,/savedPlacement\.spawn\.x/);
});

test('Scene Lab logs and verifies exact NPC coordinates in saved draft and live gameplay',()=>{
 const lab=read('scene-lab.html');
 assert.match(lab,/const npcPlacementDigest=list=>\(list\|\|\[\]\)\.map\(item=>\(\{id:item\.id,x:item\.spawn\?\.x,y:item\.spawn\?\.y,facing:item\.spawn\?\.facing,hidden:!!item\.hidden\}\)\)/);
 assert.match(lab,/SAVED NPC DRAFT VERIFIED/);
 assert.match(lab,/LIVE NPC PLACEMENTS VERIFIED/);
 assert.match(lab,/LIVE NPC PLACEMENT MISMATCH/);
 assert.match(lab,/expectedNpcPlacements/);
});

test('NPC Placer drag hit area does not depend on runtime actor hitTest or loaded image dimensions',()=>{
 const lab=read('scene-lab.html');
 assert.match(lab,/const sceneScale=characterScale\(actor\.y\),height=\(selected\.scale\?\.height\|\|100\)/);
 assert.match(lab,/image\?\.naturalWidth&&image\?\.naturalHeight/);
 assert.doesNotMatch(lab,/const p=sceneCanvasPoint\(e\),hit=runtimeSceneActors\.hitTest/);
});

test('NPC draft saves are serialized per scene and success reports Cloudflare-read-back coordinates',()=>{
 const lab=read('scene-lab.html');
 assert.match(lab,/let sceneDraftTimer=null,sceneDraftQueues=new Map\(\)/);
 assert.match(lab,/async function saveSceneDraftNow\(sceneId\)/);
 assert.match(lab,/const previous=sceneDraftQueues\.get\(sceneId\)\|\|Promise\.resolve\(\)/);
 assert.match(lab,/NPC PLACEMENT SAVED & READ BACK/);
 assert.match(lab,/coordinates were not persisted/);
 assert.doesNotMatch(lab,/sceneDraftBusy|sceneDraftQueued/);
});

test('NPC placement save fires directly with captured scene ID on pointer-up',()=>{
 const lab=read('scene-lab.html');
 assert.match(lab,/autosaveSceneDrafts\(drag\.sceneId\)/);
 assert.doesNotMatch(lab,/c\.addEventListener\('pointerup',scheduleSceneDraftAutosave\)/);
 assert.doesNotMatch(lab,/c\.addEventListener\('pointercancel',scheduleSceneDraftAutosave\)/);
});

test('Production refreshes cached NPC actors after asynchronous published scene placements load',()=>{
 const game=read('index.html');
 assert.match(game,/if\(Array\.isArray\(published\.characters\)\)/);
 assert.match(game,/runtimeSceneActors\.reset\(id\);console\.info\('Published gameplay scene data loaded and NPC actor caches refreshed:'/);
});

test('Scene Lab refresh hydrates NPC placement from the newest draft or published snapshot',()=>{
 const lab=read('scene-lab.html');
 assert.match(lab,/let savedNpcSource='draft';let savedNpcPlacements=Array\.isArray\(result\.draft\?\.characters\)/);
 assert.match(lab,/publishedNpcTime>=draftNpcTime/);
 assert.match(lab,/savedNpcPlacements=publishedResult\.published\.characters/);
 assert.match(lab,/Loaded '\+savedNpcSource\+' NPC placements/);
});

test('Begoña walks horizontally behind the bar before turning down to the terrace exit in both hosts',()=>{
 const game=read('index.html'),lab=read('scene-lab.html');
 const route="runtimeSceneActors.walkTo(source,'begona',performance.now(),[{x:305,y:actor.y},{x:305,y:415},{x:170,y:455}],()=>{";
 assert.ok(game.includes(route));
 assert.ok(lab.includes(route));
});

test('Begoña interior authored NPC position is moved 10px left without changing the walk route',()=>{
 const scenes=read('data/scenes/scenes.js'),game=read('index.html'),lab=read('scene-lab.html');
 assert.match(scenes,/id:"begona",name:"Begoña",enabled:true,spawn:\{x:735,y:395,facing:"left"\}/);
 const route="runtimeSceneActors.walkTo(source,'begona',performance.now(),[{x:305,y:actor.y},{x:305,y:415},{x:170,y:455}],()=>{";
 assert.ok(game.includes(route));assert.ok(lab.includes(route));
});

test('Publishing NPC placements also persists the same characters into the Scene Lab draft',()=>{
 const worker=read('worker.js');
 assert.match(worker,/const exitDraft=\{sceneId,\.\.\.draft,[\s\S]*?characters:published\.characters\?\?undefined,updatedAt:published\.publishedAt\}/);
});

test('Production gameplay reports whether canvas movement is blocked by locks or pathfinding',()=>{
 const game=read('index.html');
 assert.match(game,/MOVEMENT DIAGNOSTIC · input blocked:/);
 assert.match(game,/MOVEMENT DIAGNOSTIC · gameplay scene data is not ready yet/);
 assert.match(game,/MOVEMENT DIAGNOSTIC · no route from/);
});
test('Player movement supports exact click targets within the same navigation grid cell',()=>{
 const game=read('index.html');
 const makePath=game.match(/function makePath\(tx,ty\)\{[\s\S]*?\n\}/);
 assert.ok(makePath,'player path helper exists');
 assert.match(makePath[0],/A\* returns an empty route when start and destination occupy the same grid/);
 assert.match(makePath[0],/clearSegment\(start,destination\)\?\[destination\]:\[\]/);
 assert.match(makePath[0],/clearSegment\(safeStart,destination\)\?\[safeStart,destination\]:\[\]/);
});
test('Scene activation always releases Juan input locks, including already-prepared scenes',()=>{
 const game=read('index.html');
 const activate=game.match(/const activate=\(\)=>\{[\s\S]*?onReady\(\);\n \};/);
 assert.ok(activate,'scene activation callback exists');
 assert.match(activate[0],/sceneTransitionLocked=false;patineteInputLocked=false;/);
});
test('Scene exits retry active transition locks and search safe arrivals with smaller actor footprints',()=>{
 const game=read('index.html');
 assert.match(game,/\[12,10,8,6\]\.map\(actorRadius=>navigator\.findNearestWalkable\(destination,\{x:entry\.x,y:entry\.y\},\{actorRadius,maxRadius:180\}\)\)\.find\(Boolean\)/);
 assert.match(game,/if\(sceneTransitionLocked\)\{setTimeout\(completeExit,150\);return\}/);
 assert.match(game,/Exit transition refused/);
});
test('Cervecería 101 exterior has one clear interior entry point on the terrace floor',()=>{
 const scenes=read('data/scenes/scenes.js');
 const game=read('index.html');
 const start=scenes.indexOf('id:"cerveceria-101-exterior"');
 const end=scenes.indexOf('id:"cerveceria-101-interior"',start);
 const exterior=scenes.slice(start,end);
 const entries=[...exterior.matchAll(/entryPoints:\[/g)];
 assert.equal(entries.length,1,'exterior entry points must be declared once');
 assert.match(exterior,/\\{id:"from-interior",x:600,y:500,facing:"down"\\}/);
 assert.match(game,/findNearestWalkable\(destination,\{x:entry\.x,y:entry\.y\},\{actorRadius:12,maxRadius:120\}\)/);
});
test('Begoña terrace transition retries a newly acquired lock and reports precise refusal reasons',()=>{
 const game=read('index.html');
 assert.match(game,/else if\(sceneTransitionLocked\)\{[\s\S]*?setTimeout\(enterTerrace,150\)/);
 assert.match(game,/const reason=!destinationDef\?'destination scene missing':!entry\?'from-interior entry point missing':!safeEntry\?'from-interior entry point is not walkable'/);
 assert.match(game,/Begoña terrace transition refused:/);
});
test('Begoña terrace assets preload and show progress while she walks to the exit',()=>{
 const game=read('index.html');
 const preload=game.indexOf('const terraceAssetsReady=ensureSceneAssetsReady(destination,progress=>showSceneLoadProgress(progress));');
 const walk=game.indexOf("runtimeSceneActors.walkTo(source,'begona'",preload);
 const wait=game.indexOf('terraceAssetsReady.then(()=>enterTerrace())',walk);
 assert.ok(preload>=0&&walk>preload&&wait>walk);
 assert.match(game,/if\(entered\)hideSceneLoadProgress\(\)/);
});

test('Begoña waits for an active scene load instead of returning behind the bar',()=>{
 const game=read('index.html');
 assert.match(game,/if\(sceneTransitionLocked\)\{setTimeout\(enterTerrace,150\);return\}/);
 assert.match(game,/const enterTerrace=\(\)=>/);
 assert.doesNotMatch(game,/attempt<80/);
});

test('Begoña reaches the interior doorway and starts the exterior walk beside the door in both hosts',()=>{
 const game=read('index.html'),lab=read('scene-lab.html');
 const interior="[{x:305,y:actor.y},{x:305,y:415},{x:170,y:455}]";
 const exterior="runtimeSceneActors.setPosition(destination,'begona',{x:510,y:455,facing:'left'},performance.now());";
 for(const host of [game,lab]){assert.ok(host.includes(interior));assert.ok(host.includes(exterior));}
});

test('NPC draft and live publish verification compare and report height as well as foot position',()=>{
 const lab=read('scene-lab.html');
 assert.match(lab,/height:item\\.scale\\?\\.height\\?\\?100/);
 assert.equal((lab.match(/height:item\\.scale\\?\\.height\\?\\?100/g)||[]).length,3);
});

test('Juan standing up at the terrace sends Begoña back inside to her bar spawn',()=>{
 const game=read('index.html'),scenes=read('data/scenes/scenes.js');
 const start=game.indexOf("if(sceneIds[scene]==='cerveceria-101-exterior'&&hit?.id==='cerveceria-meeting-table'");
 const end=game.indexOf("if(sceneIds[scene]==='cerveceria-101-interior'&&hit?.id==='cerveceria-bar-stools'",start);
 const handler=game.slice(start,end);
 assert.match(scenes,/id:"begona-terrace-return",actorId:"begona",trigger:"juan-stands-up",waypoints:/);
 assert.match(handler,/route=>route\.id==='begona-terrace-return'/);
 assert.match(handler,/runtimeSceneActors\.walkTo\(exteriorId,'begona',[\s\S]*?finishReturn\)/);
 assert.match(handler,/runtimeSceneActors\.setHidden\(exteriorId,'begona',true\)/);
 assert.match(handler,/runtimeSceneActors\.setPosition\(interiorId,'begona',\{x:interiorBegona\.def\.spawn\.x,y:interiorBegona\.def\.spawn\.y/);
 assert.match(handler,/runtimeSceneActors\.setHidden\(interiorId,'begona',false\)/);
});
test('Leaving Juan terrace seat sends Begoña back to the interior bar using the authored return route',()=>{
 const game=read('index.html');
 assert.match(game,/const returnBegonaToBar=\(\)=>/);
 assert.match(game,/find\(item=>item\.id==='begona-terrace-return'\)/);
 assert.match(game,/runtimeSceneActors\.walkTo\(exteriorId,'begona',[\s\S]*?finish\)/);
 assert.match(game,/if\(wasTerrace\)\{juanSeatedAtTerrace=false;runtimeSceneActors\.setHidden\(sceneId,'juan-terrace-seat',true\);returnBegonaToBar\(\);\}/);
});
test('LOOK at Begoña opens her dream-look animation in both Cervecería 101 scenes',()=>{
 const game=read('index.html');
 assert.match(game,/\['cerveceria-101-interior','cerveceria-101-exterior'\]\.includes\(sceneIds\[scene\]\)&&hit\?\.id==='begona'\)\{showBegonaDreamLook\(\);return\}/);
});
test('Scripted Route waypoint handles have a forgiving grab radius and visible touch targets',()=>{
 const lab=read('scene-lab.html');
 assert.match(lab,/let nearest=-1,distance=34/);
 assert.match(lab,/ctx\.arc\(point\.x,point\.y,20,0,Math\.PI\*2\)/);
 assert.match(lab,/c\.addEventListener\('pointercancel',finishScriptRouteDrag\)/);
 assert.match(lab,/c\.addEventListener\('lostpointercapture',finishScriptRouteDrag\)/);
});
test('Scripted Routes editor draws ordered paths and supports direct waypoint dragging and route management',()=>{
 const lab=read('scene-lab.html'),game=read('index.html');
 assert.match(lab,/scriptRouteDrag=\{pointerId:event\.pointerId,routeId:route\.id,index:nearest\}/);
 assert.match(lab,/activeRoute\.waypoints\.forEach/);
 assert.match(lab,/ctx\.lineTo\(point\.x,point\.y\)/);
 assert.match(lab,/script-route-new/);
 assert.match(lab,/script-route-remove/);
 assert.match(lab,/refreshScriptRouteEditor\(\);\}\);/);
 assert.match(game,/if\(Array\.isArray\(published\.scriptedRoutes\)\)live\.scriptedRoutes=published\.scriptedRoutes/);
});
test('Cervecería 101 exterior has the from-interior entry required by Begoña transition',()=>{
 const scenes=read('data/scenes/scenes.js');
 const start=scenes.indexOf('id:"cerveceria-101-exterior"');
 const end=scenes.indexOf('id:"cerveceria-101-interior"',start);
 const exterior=scenes.slice(start,end);
 assert.match(exterior,/entryPoints:\[\{id:"from-interior",x:510,y:455,facing:"left"\}\]/);
});
test('Begoña retries terrace entry while another scene transition holds the loading lock',()=>{
 const game=read('index.html');
 assert.match(game,/const enterTerrace=\(attempt=0\)=>\{/);
 assert.match(game,/if\(!entered\)\{\s*if\(attempt<80\)\{setTimeout\(\(\)=>enterTerrace\(attempt\+1\),150\)/);
 assert.match(game,/The terrace entrance is still unavailable\. Begoña returns to her place behind the bar\./);
});
test('Begoña terrace choreography consumes canonical editable scripted routes',()=>{
 const game=read('index.html'),scenes=read('data/scenes/scenes.js'),lab=read('scene-lab.html'),worker=read('worker.js');
 assert.match(scenes,/id:"begona-terrace-exit",actorId:"begona",trigger:"talk",waypoints:/);
 assert.match(scenes,/id:"begona-terrace-service",actorId:"begona",trigger:"talk",waypoints:/);
 assert.match(game,/interiorRoute\?\.waypoints\|\|\[/);
 assert.match(game,/exteriorRoute\?\.waypoints\|\|\[/);
 assert.match(lab,/SCRIPTED ROUTES/);
 assert.match(lab,/scriptAddByCanvas/);
 assert.match(lab,/scriptedRoutes:JSON\.parse\(JSON\.stringify\(def\.scriptedRoutes\|\|\[\]\)\)/);
 assert.match(worker,/Expected at most 100 scripted routes/);
 assert.match(worker,/merged\.scriptedRoutes=body\.scriptedRoutes/);
});
test('Begoña terrace service reveals her outside, walks to the order side, and Juan follows to the authored chair',()=>{
 const game=read('index.html');
 const start=game.indexOf("if(sceneIds[scene]==='cerveceria-101-interior'&&target.id==='begona')");
 const end=game.indexOf("if(sceneIds[scene]==='ferri-interior'&&target.id==='jose')",start);
 const handler=game.slice(start,end);
 assert.match(handler,/setHidden\(destination,'begona',false\)/);
 assert.match(handler,/walkTo\(destination,'begona',[\s\S]*?\[\{x:300,y:465\}\]/);
 assert.match(handler,/const seat=runtimeSceneActors\.load\(destination\)\.find\(item=>item\.def\.id==='juan-terrace-seat'\)/);
 assert.match(handler,/const target=\{x:seat\.def\.spawn\.x,y:seat\.def\.spawn\.y\}/);
 assert.match(handler,/interactionSession\.schedule\(sitDown\)/);
 assert.match(handler,/setHidden\(destination,'juan-terrace-seat',false\)/);
});
test('Terrace seating uses the Scene Lab-authored Juan chair spawn instead of hardcoded coordinates',()=>{
 const game=read('index.html');
 const start=game.indexOf("if(sceneIds[scene]==='cerveceria-101-exterior'&&hit?.id==='cerveceria-meeting-table'");
 const end=game.indexOf("if(sceneIds[scene]==='cerveceria-101-interior'&&hit?.id==='cerveceria-bar-stools'",start);
 const handler=game.slice(start,end);
 assert.match(handler,/const target=\{x:seated\.def\.spawn\.x,y:seated\.def\.spawn\.y\}/);
 assert.match(handler,/facing=seated\.def\.spawn\.facing\|\|'left'/);
 assert.doesNotMatch(handler,/x:395,y:465/);
});
test('Scene Lab allows the selected hidden NPC to be revealed and dragged on the canvas',()=>{
 const lab=read('scene-lab.html');
 assert.match(lab,/filter\(item=>!item\.hidden\|\|item\.def\.id===selectedId\)/);
 assert.match(lab,/if\(target\.hidden\)\{target\.hidden=false;target\.def\.hidden=false;npcVisible\.checked=true;\}/);
});
test('Cerveceria 101 exterior registers Juan terrace seat as a canonical Scene Lab actor',()=>{
 const scenes=read('data/scenes/scenes.js');
 const start=scenes.indexOf('id:"cerveceria-101-exterior"');
 const end=scenes.indexOf('background:{src:"assets/scenes/scene-07-cerveceria-101/SC07_Cerveceria_101_Exterior_Day.png"}',start);
 const exterior=scenes.slice(start,end);
 assert.match(exterior,/characters:\\[\\{id:"begona"[\\s\\S]*?\\},\\{id:"juan-terrace-seat"/);
 assert.match(exterior,/id:"juan-terrace-seat",name:"Juan \\(seated at terrace table\\)",enabled:true,hidden:true/);
 assert.ok(exterior.includes('sprite:{idle:"assets/characters/juan/cerveceria-101/juan-101-seated-right-stool-v03.png"}'));
});

test('Scene Lab reloads the newest NPC snapshot so a newer draft height is not overwritten by stale published data',()=>{
 const lab=read('scene-lab.html');
 assert.match(lab,/draftNpcTime=Date\\.parse\\(result\\.draft\\?\\.updatedAt\\|\\|''\\)\\|\\|0/);
 assert.match(lab,/publishedNpcTime>=draftNpcTime/);
 assert.match(lab,/savedNpcPlacements=publishedResult\\.published\\.characters/);
 assert.match(lab,/scale:\\{height:actor\\.scale\\?\\.height\\|\\|100/);
 assert.match(lab,/verifiedSelected\\.scale\\?\\.height/);
});
test('Scene Lab applies asynchronously loaded published NPC placements to the requested scene, not whichever scene is currently selected',()=>{
 const lab=read('scene-lab.html');
 assert.match(lab,/const def=sceneRegistry\.get\(sceneId\);if\(!def\)return/);
 assert.match(lab,/if\(currentSceneDefinition\(\)\?\.id===sceneId\)\{refreshNpcPlacer/);
});

test('Every Scene Lab draft loader copy hydrates the published NPC snapshot and resets actor coordinates',()=>{
 const lab=read('scene-lab.html');
 const loaders=[...lab.matchAll(/async function loadSceneHotspotDraft\(sceneId\)\{[\s\S]*?\n\}/g)].map(match=>match[0]);
 assert.ok(loaders.length>=1);
 for(const loader of loaders){
  assert.match(loader,/savedNpcSource='live gameplay';savedNpcPlacements=publishedResult\.published\.characters/);
  assert.match(loader,/runtimeSceneActors\.reset\(sceneId\)/);
  assert.match(loader,/if\(placement\?\.scale\)actor\.scale=\{\.\.\.\(actor\.scale\|\|\{\}\),\.\.\.placement\.scale\}/);
  assert.match(loader,/refreshNpcPlacer\(null,sceneId\)/);
 }
});

test('NPC canvas dragging uses the actual rendered idle frame bounds with a small forgiving hit margin',()=>{
 const lab=read('scene-lab.html');
 assert.match(lab,/image=\[\.\.\.\(actor\.idleFrames\|\|\[\]\),actor\.idle\]\.find\(frame=>frame\?\.complete&&frame\.naturalWidth>0&&frame\.naturalHeight>0\)/);
 assert.match(lab,/hitPadding=Math\.max\(12,height\*\.12\)/);
 assert.match(lab,/hitLeft=left-hitPadding,hitRight=left\+width\+hitPadding/);
});

test('NPC dragging does not depend on image loading or authored render clip bounds',()=>{
 const lab=read('scene-lab.html');
 assert.match(lab,/hitWidth=Math\.max\(width,height\*\.8\),hitPadding=Math\.max\(24,height\*\.2\)/);
 assert.match(lab,/hitTop=actor\.y-height-hitPadding,hitBottom=actor\.y\+hitPadding/);
 assert.doesNotMatch(lab,/clip=selected\.clip;if\(p\.x<hitLeft/);
});

test('NPC Placer can select and drag any visible NPC by clicking its canvas sprite, not only the dropdown selection',()=>{
 const lab=read('scene-lab.html');
 assert.match(lab,/actors=runtimeSceneActors\.load\(def\.id\)\.filter\(item=>!item\.hidden\)/);
 assert.match(lab,/if\(npcSelect\.value!==target\.def\.id\)\{npcSelect\.value=target\.def\.id/);
 assert.match(lab,/actorId:target\.def\.id/);
});

test('NPC placer selection zone accommodates tall or differently framed NPC artwork such as Reyes',()=>{
 const lab=read('scene-lab.html');
 assert.match(lab,/hitWidth=Math\.max\(width,150\),hitLeft=actor\.x-hitWidth\/2-35,hitRight=actor\.x\+hitWidth\/2\+35,hitTop=actor\.y-Math\.max\(height,360\)-35,hitBottom=actor\.y\+35/);
 assert.match(lab,/\.sort\(\(a,b\)=>\(a\.actor\.def\.id===selectedId\?-100000:0\)\+a\.distance-/);
});


test('Juan can sit at and stand from the right-hand Cerveceria 101 exterior terrace chair',()=>{
 const game=read('index.html'),scenes=read('data/scenes/scenes.js');
 assert.match(scenes,/id:"juan-terrace-seat",name:"Juan \(seated at terrace table\)",enabled:true,hidden:true,spawn:\{x:395,y:465,facing:"left"\}/);
 assert.match(scenes,/assets\/characters\/juan\/cerveceria-101\/juan-101-seated-right-stool-v03\.png/);
 assert.match(game,/sceneIds\[scene\]==='cerveceria-101-exterior'&&hit\?\.id==='cerveceria-meeting-table'&&verb==='USE'/);
 assert.match(game,/juanSeatedAtTerrace=true/);
 assert.match(game,/setHidden\(sceneIds\[scene\],'juan-terrace-seat',false\)/);
 assert.match(game,/if\(juanSeatedAtBar\|\|juanSeatedAtTerrace\)return/);
 assert.match(game,/juanSeatedAtTerrace=false/);
});
