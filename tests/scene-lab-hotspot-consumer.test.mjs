import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const html=fs.readFileSync(new URL('../scene-lab.html',import.meta.url),'utf8');
const sceneData=fs.readFileSync(new URL('../data/scenes/scenes.js',import.meta.url),'utf8');
const scriptStart=html.lastIndexOf('<script>');
const scriptEnd=html.indexOf('</script>',scriptStart);
const inlineScript=html.slice(scriptStart+'<script>'.length,scriptEnd);

test('Scene Lab inline JavaScript parses',()=>{
  assert.ok(scriptStart>=0&&scriptEnd>scriptStart,'inline Scene Lab script exists');
  assert.doesNotThrow(()=>new vm.Script(inlineScript));
});

test('Scene Lab authoring tools are grouped into collapsed accessible accordions',()=>{
  assert.match(html,/function wrapLabTool\(id,title\)/);
  for(const id of ['exit-editor','character-scale-editor','scene-travel-editor','scene-connection-tester']){
    assert.ok(html.includes("wrapLabTool('"+id+"'"),id+' has an accordion wrapper');
  }
  assert.match(html,/details\.className='lab-accordion'/);
  assert.match(html,/summary\.textContent=title/);
  assert.match(html,/content\.append\(panel\)/);
  assert.match(html,/\.lab-accordion>summary:focus-visible/);
  assert.match(html,/\.lab-accordion\[open\]>summary:before/);
});
 
test('Scene Lab toolbar is moved directly below the scene view before the tool accordions',()=>{
  assert.match(html,/const labToolbar=document\.getElementById\('lab-tools'\);\s*if\(labToolbar&&view\) view\.insertAdjacentElement\('afterend',labToolbar\);/);
  assert.ok(html.indexOf("wrapLabTool('scene-connection-tester'")<html.indexOf("view.insertAdjacentElement('afterend',labToolbar)"));
});
test('Game verbs and inventory sit directly below the scene, with lab accordions after them',()=>{
  assert.match(html,/if\(gameControls&&view\)view\.insertAdjacentElement\('afterend',gameControls\);/);
  assert.match(html,/if\(statusPanel&&gameControls\)gameControls\.insertAdjacentElement\('afterend',statusPanel\);/);
  assert.match(html,/if\(accordion\)statusPanel\.insertAdjacentElement\('afterend',accordion\);/);
  assert.ok(html.includes("document.getElementById('controls')"));
  assert.ok(html.includes("document.getElementById('status-wrap')"));
});
test('Scene Lab loads and routes canonical scene actions and inventory mappings',()=>{
 const html=fs.readFileSync(new URL('../scene-lab.html',import.meta.url),'utf8');
 assert.ok(html.includes('js/scene/runtime-scene-action-adapter.js'));
 assert.ok(html.includes('itemActions:source.itemActions'));
 assert.ok(html.includes('interactionDispatcher.dispatch({adapter:runtimeSceneActions,sceneId:sceneIds[scene],verb'));
 assert.ok(html.includes('hit?.itemActions?.[item]'));
 assert.ok(!html.includes("'Brass key|Bedroom door'"));
});
test('Scene Lab builds hotspots from canonical scene data',()=>{
  assert.ok(html.includes('const hotspots=LSJSceneData.map(createSceneLabHotspots)'));
  assert.ok(html.includes('const sceneRegistry=new LSJSceneRegistry.SceneRegistry()'));
  assert.ok(!html.includes('const hotspots=['));
  assert.ok(html.includes('look:source.look'));
  assert.ok(html.includes('verbs:[...(source.verbs'));
  assert.ok(html.includes('approach:Array.isArray(source.approach)'));
  assert.ok(html.includes('regions:Array.isArray(source.regions)'));
  assert.ok(html.includes('sceneVisuals.draw(ctx,sceneId,{get(id,key)'));
  assert.ok(html.includes("bookcaseCabinet:flags.bookcaseCabinetOpen?'open':'closed'"));
  assert.ok(!html.includes('bookcaseCabinetAlpha'));
  assert.ok(!html.includes('bedroomStateLayers'));
  assert.ok(sceneData.includes('SC02_Bookcase_Cabinet_Closed_Overlay.png'));
  assert.ok(sceneData.includes('animation:{type:"crossfade",durationMs:220}'));
  assert.ok(html.includes('const startPoint=arrival&&Number.isFinite(arrival.x)&&Number.isFinite(arrival.y)?arrival:(currentSceneDefinition()?.entryPoints||[]).find(point=>point.id===arrival)||currentSceneDefinition()?.entryPoints?.[0]'));
  assert.ok(html.includes('x=startPoint.x;y=startPoint.y;'));
  assert.ok(html.includes('CHARACTER SCALE'));
  assert.ok(html.includes("id=\"juan-scale\" type=\"range\""));
  assert.ok(html.includes("id=\"npc-scale\" type=\"range\""));
  assert.ok(html.includes('function sceneScale(kind)'));
  assert.ok(html.includes('id="juan-scale" type="range" min="50" max="180"'));
  assert.ok(html.includes('id="npc-scale" type="range" min="50" max="180"'));
  assert.ok(html.includes('id="scale-cloud-password"'));
  assert.ok(html.includes('id="scale-cloud-load"'));
  assert.ok(html.includes('id="scale-cloud-save"'));
  assert.ok(html.includes("scaleCloudRequest('PUT')"));
  assert.ok(html.includes("sceneScale('npc')"));
  assert.ok(html.includes("const bg=new Map(LSJSceneData.map(def=>"));
  assert.ok(html.includes('const maricarmenSprite=maricarmenDef?.sprite||{}'));
  assert.ok(html.includes('new LSJRuntimeSceneActors.RuntimeSceneActors({sceneRegistry,assetUrl})'));
  assert.ok(sceneData.includes('glamourWalkFrames:{right:Array.from'));
  assert.ok(sceneData.includes('bikiniWalkFrames:{right:Array.from'));
  assert.ok(html.includes("function pauseMaricarmen(mode)"));
  assert.ok(html.includes("function resumeMaricarmen()"));
  assert.ok(html.includes("function updateMaricarmen(now)"));
  assert.ok(html.includes("phase==='bikini-to-door'"));
  assert.ok(html.includes("p.phase='hidden-wait';p.waitUntil=now+4000"));
  assert.ok(html.includes("phase==='glamour-to-juan'"));
  assert.ok(html.includes("loadMariFrames(maricarmenSprite.glamourWalkFrames?.right"));
  assert.ok(html.includes("loadMariFrames(maricarmenSprite.bikiniWalkFrames?.left"));
  assert.ok(html.includes("phase:'bikini-to-door'"));
  
  assert.ok(html.includes("maricarmenWalkTest.addEventListener('click'"));
  assert.ok(html.includes('async function openMariCarmenConversation({skipActorStart=false}={}){await dialogueDataReady;npcDialogueRuntime.startMariCarmen({skipActorStart});}'));
  assert.ok(html.includes("async function openSergioConversation(){const actor=runtimeSceneActors.load('outside-juans-garden').find(item=>item.def.id==='sergio');if(!actor||actor.hidden)return;await dialogueDataReady;npcDialogueRuntime.startSergio();}"));
  assert.ok(!html.includes('TEST: Sergio walk-off'));
  
  assert.ok(html.includes("pauseMaricarmen('LOOK')"));
  assert.ok(html.includes('if(maricarmen.interaction)resumeMaricarmen()'));
  
  assert.ok(!html.includes('function updateBobi('));
  assert.ok(!html.includes('function updateNigel('));
  assert.ok(!html.includes('bobiHitTest('));
  assert.ok(!html.includes('nigelHitTest('));
  assert.ok(html.includes("runtimeSceneActors.setPaused(actorSceneId,actor.def.id,actor.def.id===hit?.id,now)"));
  assert.ok(html.includes("runtimeSceneActors.talk(sceneIds[scene],target.id,performance.now())"));
  
  assert.ok(html.includes('<script src="js/scene/runtime-interaction-coordinator.js"></script>'));
  assert.ok(html.includes('interactionCoordinator.plan({sceneId:sceneIds[scene],hit,player:{x,y},isCharacter:!!(hit?.id&&hit?.sprite),findPath:makePath})'));
  assert.ok(html.includes('runtimeSceneActors.drawActor(ctx,sceneId,actor.def.id'));
  assert.ok(html.includes('runtimeSceneActors.hitTest(sceneIds[scene],mx,my,characterScale)'));
  assert.ok(!html.replaceAll('assets/characters/sergio/sergio-patinete-card.png','').includes('assets/characters/'),'Scene Lab must not hardcode NPC/player sprite paths; the dedicated inventory card icon is allowed');
  assert.ok(sceneData.includes('gardeningPauseFrame:5'));
  assert.ok(sceneData.includes('gardeningPauseMs:5000'));
  assert.ok(html.includes("let activeSpeaker='JUAN';Object.values(maricarmenPortraits).forEach(image=>image.addEventListener('load'"));
  assert.ok(html.includes("activeSpeaker=name;const isBobi="));
  assert.ok(sceneData.includes('MariCarmen is tending the flowers. She pauses, glances over at Juan, then returns to her work shortly.'));

  assert.ok(html.includes("updateMaricarmen(now)"));
  assert.ok(html.includes("function labStateFlagKey(stateKey){return stateKey==='drawer'?'drawer':stateKey+'Open'}"));
  assert.ok(html.includes('interactionDispatcher.dispatch({adapter:runtimeSceneActions,sceneId:sceneIds[scene],verb'));
  assert.ok(html.includes('(hit.verbs||[\'LOOK\'])'));
  assert.ok(sceneData.includes('id:"bedroom"'));
  assert.ok(!sceneData.includes('id:"el-pirata"'),'El Pirata must not be registered in Scene Lab');
  
  assert.ok(sceneData.includes('interactionPoints:[{x:540,y:470},{x:560,y:490}]'));
});

test('Cerveceria 101 parked patinete can be dragged and its parking and approach coordinates persist',()=>{
 assert.match(html,/function parkedScooterBounds\(def\)/);
 assert.match(html,/c\.addEventListener\('pointerdown',e=>\{const def=currentSceneDefinition\(\);if\(!def\?\.scooter\?\.present\|\|sceneIds\[scene\]!=='cerveceria-101-exterior'\)return/);
 assert.match(html,/def\.scooter\.position\.x=Math\.max/);
 assert.match(html,/def\.scooter\.approach\.x=Math\.max/);
 assert.match(html,/Patinete moved · saving parking and approach position/);
 assert.match(html,/worldLocation:def\.worldLocation\?\?null,scooter:def\.scooter\?\?null/);
 assert.match(html,/JSON\.stringify\(verified\.draft\?\.scooter\)!==JSON\.stringify\(def\.scooter\)/);
 assert.match(html,/if\(result\.draft\?\.scooter&&def\.scooter\)def\.scooter=JSON\.parse\(JSON\.stringify\(result\.draft\.scooter\)\)/);
 assert.match(html,/scooter:payload\.scooter/);
});

test('parked scooter drag is enabled on every scene that defines a scooter',()=>{
 assert.match(html,/if\(!def\?\.scooter\?\.present\)return;const p=sceneCanvasPoint\(e\),b=parkedScooterBounds\(def\)/);
 assert.doesNotMatch(html,/sceneIds\[scene\]!=='cerveceria-101-exterior'/);
 assert.match(html,/def\.scooter\.position\.x=Math\.max/);
 assert.match(html,/def\.scooter\.approach\.x=Math\.max/);
});

test('scooter drag target includes a forgiving touch margin for every scooter scene',()=>{
 assert.match(html,/padX=Math\.max\(24,sw\*\.22\),padY=Math\.max\(20,sh\*\.16\)/);
 assert.match(html,/#view canvas\{touch-action:none\}/);
 assert.match(html,/if\(!def\?\.scooter\?\.present\)return/);
});

test('Scene Lab does not read or write player save storage',()=>{
  assert.ok(!html.includes('localStorage'));
  assert.ok(!html.includes('sessionStorage'));
});

test('Scene Lab uses shared canonical LOOK descriptions and pickup actions instead of object-name outcomes',()=>{
 assert.ok(html.includes('runtimeSceneActions.describe(sceneIds[scene],target'));assert.ok(html.includes('runtimeSceneActions.isPickupAvailable'));assert.ok(html.includes("interactionDispatcher.dispatch({adapter:runtimeSceneActions,sceneId:sceneIds[scene],verb:'PICK UP'"));
 assert.ok(!html.includes("hit.name==='Bowl of oranges'"));assert.ok(!html.includes("'Bookcase cupboard':flags.bookcaseCabinetOpen"));assert.ok(!html.includes("hit.name==='Bedside table'&&!flags.drawer"));
});

test('Scene Lab actor and approach routing use canonical IDs and shared authored approach points',()=>{
 assert.ok(html.includes('LSJRuntimeHotspotAdapter.approachPoints(hit)'));
 assert.ok(html.includes("hit.id==='bobi'||hit.id==='nigel'"));
 assert.ok(!html.includes("hit.name==='Bóbi'||hit.name==='Nigel'"));
});

test('Scene Lab character hotspot LOOK text is sourced from canonical character interaction data',()=>{
 assert.ok(html.includes("const character=(def.characters||[]).find(actor=>actor.id===source.id)"));
 assert.ok(html.includes("if(character?.interaction?.look)hit.look=character.interaction.look"));
});

test('Ferri José is exposed as a canonical LOOK/TALK hotspot in Scene Lab',()=>{
 const source=fs.readFileSync(new URL('../data/scenes/scenes.js',import.meta.url),'utf8');
 assert.match(source,/rect\("jose","José",370,175,120,150,[\s\S]*?\["LOOK","TALK"\]/);
});


test('MariCarmen and Sergio use the same shared actor runtime and rendering path as Production',()=>{
 assert.ok(html.includes('new LSJRuntimeSceneActors.RuntimeSceneActors({sceneRegistry,assetUrl})'));
 assert.ok(html.includes("runtimeSceneActors.talk('outside-juans-garden','sergio',performance.now())"));
 assert.ok(html.includes("runtimeSceneActors.talk('juans-garden','maricarmen',performance.now())"));
 assert.ok(html.includes("runtimeSceneActors.glamourWalk('juans-garden','maricarmen',performance.now(),760)"));
 assert.ok(html.includes('maricarmen.walkPreview'),'the editor-only preview remains separate from gameplay choreography');
 assert.ok(html.includes('runtimeSceneActors.drawActor(ctx,sceneId,actor.def.id'));
 assert.ok(html.includes('runtimeSceneActors.hitTest(sceneIds[scene],mx,my'));
 assert.ok(!html.includes('sergio.mode'));
 assert.ok(!html.includes('sergioWalkFrames'));
 assert.ok(!html.includes('maricarmenFrames'));
});


test('Scene Lab and Production share Ring and Orange progression transactions',()=>{
 assert.ok(html.includes('<script src="js/scene/progression-transactions.js"></script>'));
 assert.ok(html.includes('LSJProgressionTransactions.apply({sceneId:sceneIds[scene],item,targetId:hit?.id,inventory:items,flags})'));
 assert.ok(html.includes("runtimeSceneActors.glamourWalk('juans-garden','maricarmen',performance.now(),760)"));
 assert.ok(html.includes("runtimeSceneActors.walkOff('outside-juans-garden','sergio',performance.now())"));
 const production=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8');
 assert.ok(production.includes('LSJProgressionTransactions.apply({sceneId:sceneIds[scene],item,targetId:hit?.id,inventory:items,flags})'));
});


test('scripted route waypoint drag takes capture priority over competing scene canvas editors',()=>{
  const lab=fs.readFileSync(new URL('../scene-lab.html',import.meta.url),'utf8');
  assert.match(lab,/window\.addEventListener\('pointerdown',beginScriptRouteDrag,\{capture:true\}\)/);
  assert.match(lab,/window\.addEventListener\('pointermove',moveScriptRouteDrag,\{capture:true\}\)/);
  assert.match(lab,/window\.addEventListener\('pointerup',finishScriptRouteDrag,\{capture:true\}\)/);
  assert.match(lab,/event\.stopImmediatePropagation\(\)/);
  assert.match(lab,/if\(event\.target!==c\)return/);
});
test('Gameplay rejects published obstacle snapshots that block authored scene entrances',()=>{
 const game=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8');
 assert.match(game,/const publishedCollision=\{\.\.\.live,obstacles:published\.obstacles\}/);
 assert.match(game,/entries\.every\(entry=>navigator\.isWalkable\(publishedCollision,\{x:entry\.x,y:entry\.y\},12\)\)/);
 assert.match(game,/Published obstacle draft rejected for '\+def\.id\+': it blocks an authored scene entry point/);
});

test('Scene Lab restores placed sprites from the saved draft before refreshing Sprite Placer',()=>{
  const loader=html.slice(html.indexOf('async function loadSceneHotspotDraft'),html.indexOf('async function loadPublishedSceneScale'));
  assert.match(loader,/if\(Array\.isArray\(result\.draft\?\.props\)&&result\.draft\.props\.length>0\)def\.props=JSON\.parse\(JSON\.stringify\(result\.draft\.props\)\)/);
  assert.match(loader,/Loaded draft placed sprites/);
  assert.match(loader,/refreshSpritePlacer\(\)/);
  assert.match(loader,/cache:'no-store'/);
  assert.match(html,/const usePublishedSprites=publishedResult\.exists&&Array\.isArray\(publishedProps\)&&publishedProps\.length>0&&draftProps\.length===0/);
  assert.doesNotMatch(html,/loadSceneHotspotDraft\(activeSceneId\)/);
});

test('Scene Lab has one authoritative scene draft loader with placed sprite hydration diagnostics',()=>{
  assert.equal((html.match(/async function loadSceneHotspotDraft/g)||[]).length,1);
  assert.match(html,/SPRITE LOAD RESPONSE/);
  assert.match(html,/if\(Array\.isArray\(result\.draft\?\.props\)\)def\.props=JSON\.parse\(JSON\.stringify\(result\.draft\.props\)\)/);
});

test('Juan Living Room retains canonical Polaroid when Cloudflare draft props is empty',()=>{
 const source=fs.readFileSync(new URL('../data/scenes/scenes.js',import.meta.url),'utf8');
 const living=source.slice(source.indexOf('id:"living-room"'),source.indexOf('id:"cerveceria-101-exterior"'));
 assert.match(living,/id:"placed-polaroid-camera"/);
 assert.match(living,/asset:"assets\/scene-sprites\/polaroid-camera\.png"/);
 assert.match(living,/position:\{x:480,y:270\}/);
 assert.match(living,/inventoryAsset:"assets\/inventory\/polaroid-camera\.png"/);
 assert.match(living,/removeOnPickup:true/);
 assert.match(html,/result\.draft\?\.props&&result\.draft\.props\.length>0/);
});

test('sprite hydration merges canonical interaction settings into saved placement geometry',()=>{
 assert.match(html,/canonicalById\.get\(saved\.id\)/);
 assert.match(html,/interaction:\{\.\.\.\(canonical\.interaction\|\|\{\}\),\.\.\.\(saved\.interaction\|\|\{\}\)\}/);
});

test('sprite hydration supplies every interaction control value before editing',()=>{
 assert.match(html,/sceneName:savedInteraction\.sceneName\?\?baseInteraction\.sceneName\?\?''/);
 assert.match(html,/verbs:Array\.isArray\(savedInteraction\.verbs\)\?savedInteraction\.verbs/);
 assert.match(html,/responses:\{\.\.\.\(baseInteraction\.responses\|\|\{\}\),\.\.\.\(savedInteraction\.responses\|\|\{\}\)\}/);
 assert.match(html,/inventoryAsset:savedInteraction\.inventoryAsset\?\?baseInteraction\.inventoryAsset\?\?''/);
 assert.match(html,/spriteName\.value=prop\.interaction\?\.sceneName\|\|''/);
 assert.match(html,/spriteInventoryAsset\.value=prop\.interaction\?\.inventoryAsset\|\|''/);
});

test('scene draft load selects restored sprite and hydrates controls immediately',()=>{
 assert.match(html,/const selectedSprite=restoredProps\.find\(item=>item\.id===spriteSelect\.value\)\|\|restoredProps\[0\]\|\|null/);
 assert.match(html,/spriteSelect\.value=selectedSprite\.id;refreshSpritePlacer\(selectedSprite\.id\)/);
 assert.match(html,/SPRITE CONTROLS HYDRATED/);
});

test('every Scene Lab scene switch reloads its Cloudflare draft before final sprite control hydration',()=>{
 const reset=html.slice(html.indexOf('function resetLabScene'),html.indexOf('// Scene Lab consumes canonical hotspot definitions'));
 assert.match(reset,/loadSceneHotspotDraft\(activeSceneId\)\.then\(/);
 assert.match(reset,/refreshSpritePlacer\(selected\.id\)/);
 assert.match(reset,/SCENE SWITCH SPRITE CONTROLS READY/);
});

test('scene switch rehydrates selected sprite controls after the render frame',()=>{
 const reset=html.slice(html.indexOf('function resetLabScene'),html.indexOf('// Scene Lab consumes canonical hotspot definitions'));
 assert.match(reset,/requestAnimationFrame\(hydrateSelected\)/);
 assert.match(reset,/setTimeout\(hydrateSelected,0\)/);
 assert.match(reset,/refreshSpritePlacer\(selectedId\)/);
});

test('Scene Lab defines exactly one authoritative resetLabScene implementation',()=>{
 assert.equal((html.match(/function resetLabScene\(/g)||[]).length,1);
 const reset=html.slice(html.indexOf('function resetLabScene'),html.indexOf('// Scene Lab consumes canonical hotspot definitions'));
 assert.match(reset,/loadSceneHotspotDraft\(activeSceneId\)\.then\(/);
 assert.match(reset,/requestAnimationFrame\(hydrateSelected\)/);
});

test('Scene Lab reset handler is declared inside the Scene Lab script scope',()=>{
 const scriptStart=html.lastIndexOf('<script>',html.indexOf('function resetLabScene'));
 const scriptEnd=html.indexOf('</script>',scriptStart);
 assert.ok(scriptStart>=0&&scriptEnd>scriptStart);
 const block=html.slice(scriptStart,scriptEnd);
 assert.match(block,/function resetLabScene\(/);
 assert.match(block,/loadSceneHotspotDraft\(activeSceneId\)\.then\(/);
 assert.match(block,/requestAnimationFrame\(hydrateSelected\)/);
});

test('resetLabScene is declared in the same inline IIFE as the Scene Lab selector',()=>{
 const resetAt=html.indexOf('function resetLabScene(');
 const selectorAt=html.indexOf("labSceneSelect.addEventListener('change'");
 assert.ok(resetAt>=0&&selectorAt>resetAt);
 const resetScript=html.lastIndexOf('<script>',resetAt);
 const selectorScript=html.lastIndexOf('<script>',selectorAt);
 assert.equal(resetScript,selectorScript);
 assert.ok(resetScript>html.lastIndexOf('</script>',resetAt));
});
