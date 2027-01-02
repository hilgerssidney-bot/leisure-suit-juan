import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const source=fs.readFileSync(new URL('../js/scene/patinete-game-runtime.js',import.meta.url),'utf8');
const html=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8');
const sceneData=fs.readFileSync(new URL('../data/scenes/scenes.js',import.meta.url),'utf8');
test('production runtime loads the canonical patinete host and world index',()=>{
 const window={};
 assert.doesNotThrow(()=>vm.runInNewContext(source,{window}));
 assert.equal(typeof window.LSJPatineteGameRuntime.PatineteGameRuntime,'function');
 assert.match(html,/<script src="js\/scene\/scene-world-index\.js"><\/script>/);
 assert.match(html,/<script src="js\/scene\/patinete-game-runtime\.js(?:\?[^"]*)?"><\/script>/);
 assert.match(html,/patinete-game-runtime\.js\?v=20261231-cerveceria-boarding-fix/,'boarding runtime must use a fresh cache key after the route fix');
});
test('USE on the authored rental patinete starts the real card-backed journey',()=>{
 assert.match(html,/verb==='USE'&&hit\?\.id==='rental-patinete'/,'the scooter action is accepted through USE');
 assert.match(html,/patineteGameRuntime\.start\(\)/);
 assert.match(source,/createTravelCard\(\)/);
 assert.match(source,/commitCompletedRide\(this\.travelCard\)/);
 assert.match(source,/discoveredLocationIds:\[location\.id\]/);
 assert.match(source,/returnLocationId/);
});
test('production journey retains transit stages and uses the universal 85 percent ride scale',()=>{
 assert.match(source,/LSJPatineteTravel\.TRANSIT_STAGES/);
 assert.match(source,/getRideScale=\(\)=>0\.85/);
 assert.match(source,/this\.sceneRideScale=this\.readSceneRideScale\(scene\)/);
 assert.match(html,/getRideScale:\(\)=>0\.85/);
 assert.match(html,/patineteRideAnimation\.setScale\(0\.85\)/);
 assert.match(source,/this\.ride\.setScale\(rideScale\)/);
 assert.match(source,/if\(this\.phase==='approach'\|\|this\.phase==='dismounted'\)\{/);
 assert.doesNotMatch(source,/this\.phase==='approach'\|\|this\.phase==='mounted'\|\|this\.phase==='dismounted'/);
 assert.match(source,/waitForImage\(image\)/);
 assert.match(source,/Promise\.all\(\[\.\.\.this\.backgrounds,this\.parked,\.\.\.\(this\.preservedNpc\?\[this\.preservedNpc\.image\]:\[\]\),\.\.\.this\.walkFrames,\.\.\.this\.ride\.images\]/);
 assert.match(source,/onTransitScene:p=>this\.transit\(p\)/);
 assert.match(source,/onArrival:p=>this\.arrival\(p\)/);
 assert.match(source,/querySelectorAll\?\.\('\.patinete-game-layer'\)/);
 assert.match(source,/this\.ride=null;this\.parked=null/);
 assert.match(source,/finalPosition=this\.dismountPosition/);
});

test('production ride renderer anchors the approved v05 frames to their shared wheel baseline',()=>{
 assert.match(source,/\(\(434-425\)\*\(h\/434\)\)/);
 assert.doesNotMatch(source,/\(\(724-596\)\*\(h\/724\)\)/);
});

test('production scooter ride transitions from the final transit scene into the real destination background',()=>{
 assert.match(source,/onSceneTransition:p=>this\.transitionToDestination\(p\)/);
 assert.match(source,/async transitionToDestination\(p\)/);
 assert.match(source,/this\.backgrounds\.push\(destinationBackground\)/);
 assert.match(source,/await this\.waitForImage\(destinationBackground\)/);
 assert.match(source,/onDismount:p=>\{this\.phase='dismounted';const destinationScene=this\.scenes\.get\(p\.destination\.sceneId\)/);
 assert.doesNotMatch(source,/\.\.\.LSJPatineteTravel\.TRANSIT_STAGES\.map\(s=>this\.load\(s\.background\)\),this\.load\(scene\.background\.src\)/);
});
test('Ferri automatic arrival derives its walking target from the authored entrance exit bounds',()=>{
 assert.match(html,/destinationScene\.exits\?\.find\(exit=>exit\.id==='exit-ferri-interior'\)/);
 assert.match(html,/x:bounds\.x\+bounds\.width\/2,y:bounds\.y\+bounds\.height\+22/);
 assert.doesNotMatch(html,/const entrance=\{x:245,y:430\}/);
});
test('completed scooter journey activates destination scene and uses its authored parking position',()=>{
 const completion=html.slice(html.indexOf('const patineteGameRuntime='),html.indexOf('const runtimeSceneVisuals='));
 assert.match(completion,/patineteWorldBuild\.world\.get\(result\.destinationLocationId\)/);
 assert.match(completion,/transitionToScene\(destinationScene\.id,entryPoint\.id,finishArrival\)/);
 assert.match(completion,/destinationScene\.scooter\.approach\.x-55/);
 assert.match(completion,/destinationScene\.scooter\.approach\.y/);
});


test('patinete overlay snapshots Reyes live actor coordinates after assets load and keeps the shared render offset',()=>{
 assert.match(source,/getSceneActorPosition=\(\)=>null/);
 assert.match(source,/if\(this\.preservedNpc\)\{const livePosition=this\.getSceneActorPosition\(sceneId,'reyes'\)/);
 assert.ok(source.indexOf('await Promise.all([...this.backgrounds')<source.indexOf("if(this.preservedNpc){const livePosition=this.getSceneActorPosition(sceneId,'reyes')"));
 assert.match(source,/anchorY=npc\.y\?\?npc\.def\.spawn\.y/);
 assert.match(source,/renderOffsetY\?\?0/);
 assert.match(html,/getSceneActorPosition:\(sceneId,actorId\)=>/);
 assert.match(html,/renderOffsetY:actor\.walkingOff\?20:0/);
 assert.match(html,/let runtimeSceneActors=null/);
});
test('source Reyes is hidden during transit and destination scene NPC remains separate',()=>{
 assert.match(source,/this\.preservedNpc&&\['approach','mounted','departure'\]\.includes\(this\.phase\)/);
 assert.doesNotMatch(source,/this\.preservedNpc&&\['approach','mounted','departure','transit'\]/);
});

test('destination Reyes respects the live scene actor hidden state during scooter arrival',()=>{
 assert.match(html,/hidden:actor\.hidden/);
 assert.match(source,/const destinationReyesState=destinationReyes\?this\.getSceneActorPosition\(destinationScene\.id,'reyes'\):null/);
 assert.match(source,/destinationReyes&&!destinationReyesState\?\.hidden\?/);
});


test('Cervecería scooter USE bypasses generic hotspot approach planning and runtime walks via SceneNavigator paths',()=>{
 assert.match(html,/if\(\(verb==='USE'\|\|verb==='OPEN'\|\|verb==='CLOSE'\)&&hit\?\.id==='rental-patinete'\)\{verb='USE'/,'scooter click normalizes the action to USE before runtime dispatch');
 assert.match(html,/if\(\(verb==='USE'\|\|verb==='OPEN'\|\|verb==='CLOSE'\)&&hit\?\.id==='rental-patinete'\)\{/,'scooter runtime accepts the hotspot interaction');
 assert.match(html,/height:calc\(53% - 10px\)/,'inventory tray is shortened by 10px');
 assert.match(html,/if\(verb==='USE'&&hit\?\.id==='rental-patinete'\)\{/,'the action dispatcher routes USE into the patinete runtime');
 assert.match(html,/canonicalScooterId=def\.scooter\?\.id/,'published scooter IDs are reset to the canonical GitHub scene identity');
 assert.match(html,/live\.scooter=\{\.\.\.live\.scooter,id:canonicalScooterId\}/);
 assert.match(html,/hotspot\.id==='cerveceria-patinete'\|\|hotspot\.id===published\.scooter\?\.id\|\|\/patinete\/i\.test\(hotspot\.name\|\|'\'\)/,'stale published scooter hotspot identities are normalized');
 assert.match(html,/function canonicalPatineteHit\(hit\)/,'the click dispatcher canonicalizes the Cervecería scooter hit before action routing');
 assert.match(html,/hit=canonicalPatineteHit\(hit\);/);
 assert.match(html,/getWalkPath:\(sourceScene,from,to\)=>navigator\.findPath\(sourceScene,from,to,\{actorRadius:12\}\)/);
 assert.match(source,/onApproach:done=>this\.animateAlongPath\(scooter\.approach\.x,scooter\.approach\.y,done\)/);
 assert.match(source,/this\.animateAlongPath\(mountX,mountY/);
 assert.match(source,/No walkable route to the patinette/);
});


test('walking exits move Juan to a nearby walkable point before changing scenes',()=>{
 assert.match(html,/function walkCloserToExit\(exit,complete\)/);
 assert.match(html,/const cx=b\.x\+b\.width\/2,cy=b\.y\+b\.height\/2,offset=18/);
 assert.match(html,/navigator\.findNearestWalkable\(sceneRegistry\.get\(sceneIds\[scene\]\),candidate,\{actorRadius:12,maxRadius:60\}\)/);
 assert.match(html,/walkCloserToExit\(exit,\(\)=>\{if\(!transitionToScene\(exit\.destinationSceneId,exit\.targetEntryPointId/);
 assert.match(html,/Juan walks closer to the exit/);
});

test('Scene Lab launches the playable game at the selected scene with isolated scooter test access',()=>{
 const lab=fs.readFileSync(new URL('../scene-lab.html',import.meta.url),'utf8');
 assert.match(lab,/<button id="lab-game-launch"[^>]*>PLAY THIS SCENE<\/button>/);
 assert.match(lab,/new URL\('index\.html',window\.location\.href\)/);
 assert.match(lab,/url\.searchParams\.set\('sceneLabTest','1'\)/);
 assert.match(lab,/url\.searchParams\.set\('scene',sceneId\)/);
 assert.match(lab,/window\.open\(url\.toString\(\),'_blank','noopener'\)/);
 assert.match(html,/sceneLabTestParams\.get\('sceneLabTest'\)==='1'/);
 assert.ok(html.indexOf('const sceneIds=LSJSceneData.map(def=>def.id);')<html.indexOf('const sceneLabTestParams=new URLSearchParams(window.location.search);'),'launcher reads sceneIds only after initialization');
 assert.match(html,/const requestedSceneIndex=sceneIds\.indexOf\(requestedSceneId\)/);
 assert.match(html,/requestedScene\?\.entryPoints\?\.find\(point=>point\.id==='patinete-arrival'\)/);
 assert.match(html,/flags\.sergioCardIssued=true/);
 assert.match(html,/flags\.patineteCredits=25/);
 assert.match(html,/const sceneLabTestInventory=\['Lottery Ticket Coupon','Brass key','Orange','Ring','Crowbar','Rope','Scissors','Carving tool','Patinete card','Ingredient note','Adjustable Wrench','Pliers','Screwdriver','Red Paint','Metal Bucket','Utility Rope','Orange-blossom essence','Aged wine vinegar','Coarse sea salt','Honey'\]/);
 assert.match(html,/for\(const item of sceneLabTestInventory\)if\(!items\.includes\(item\)\)items\.push\(item\)/);
 assert.match(html,/flags\.sergioCardIssued=true/);
 assert.match(html,/flags\.patineteCredits=25/);
});

test('Cervecería patinete uses authored sprite-sized hotspot instead of hardcoded parking-bay hit testing',()=>{
 assert.doesNotMatch(html,/function hitAt\\(mx,my\\)\\{if\\(sceneIds\\[scene\\]==='cerveceria-101-exterior'\\)/);
 assert.ok(sceneData.includes("rect(\"rental-patinete\",\"Juan's patinete\",585,350,305,185"));
 assert.match(sceneData,/regions:\[\{x:720,y:435,width:190,height:100\},\{x:785,y:350,width:65,height:100\}\]/);
 assert.doesNotMatch(sceneData,/Patinete parking bay/);
});

test('patinete walk path recovers from a blocked exact start and resolves a safe target',()=>{
 assert.match(html,/getWalkPath:\(sourceScene,from,to\)=>\{const start=navigator\.isWalkable\(sourceScene,from,12\)\?from:navigator\.findNearestWalkable\(sourceScene,from,\{actorRadius:12,maxRadius:96\}\)/);
 assert.match(html,/const target=navigator\.findNearestWalkable\(sourceScene,to,\{actorRadius:12,maxRadius:96\}\)/);
 assert.match(html,/return route\.length\?route:/);
});

test('Scene Lab Parked Patinette hotspot name is canonicalized to scooter runtime ID',()=>{
 assert.match(html,/\/patinet\{1,2\}e\/i\.test\(hit\.name\|\|''\)/);
});

test('destination scene assets preload during transit and are reused at scene transition',()=>{
 const bridge=fs.readFileSync(new URL('../js/scene/patinete-runtime-bridge.js',import.meta.url),'utf8');
 assert.match(bridge,/onTransitScene\(\{stage,index,total:stages\.length,plan,destination,complete:/);
 assert.match(source,/if\(p\.destination\)this\.preloadDestination\(p\.destination\)\.catch\(error=>this\.fail\(error\)\)/);
 assert.match(source,/preloadDestination\(destination\)/);
 assert.match(source,/const preloaded=await this\.preloadDestination\(p\.destination\)/);
 assert.match(source,/this\.backgrounds\.push\(preloaded\.background\)/);
 assert.doesNotMatch(source,/async transitionToDestination\(p\)\{[\s\S]{0,800}const destinationBackground=this\.load/);
});
