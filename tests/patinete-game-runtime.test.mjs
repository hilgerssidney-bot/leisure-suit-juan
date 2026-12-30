import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const source=fs.readFileSync(new URL('../js/scene/patinete-game-runtime.js',import.meta.url),'utf8');
const html=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8');
test('production runtime loads the canonical patinete host and world index',()=>{
 const window={};
 assert.doesNotThrow(()=>vm.runInNewContext(source,{window}));
 assert.equal(typeof window.LSJPatineteGameRuntime.PatineteGameRuntime,'function');
 assert.match(html,/<script src="js\/scene\/scene-world-index\.js"><\/script>/);
 assert.match(html,/<script src="js\/scene\/patinete-game-runtime\.js\?v=20261229-scale-fix2"><\/script>/);
});
test('USE on the authored rental patinete starts the real card-backed journey',()=>{
 assert.match(html,/verb==='USE'&&hit\?\.id==='rental-patinete'/);
 assert.match(html,/patineteGameRuntime\.start\(\)/);
 assert.match(source,/createTravelCard\(\)/);
 assert.match(source,/commitCompletedRide\(this\.travelCard\)/);
 assert.match(source,/discoveredLocationIds:\[location\.id\]/);
 assert.match(source,/returnLocationId/);
});
test('production journey retains transit stages, 85 percent ride scale and 110 percent speed',()=>{
 assert.match(source,/LSJPatineteTravel\.TRANSIT_STAGES/);
 assert.match(source,/const h=300;/);
 assert.match(source,/\.374\*dt/);
 assert.match(source,/if\(this\.phase==='approach'\|\|this\.phase==='dismounted'\)\{/);
 assert.doesNotMatch(source,/this\.phase==='approach'\|\|this\.phase==='mounted'\|\|this\.phase==='dismounted'/);
 assert.match(source,/waitForImage\(image\)/);
 assert.match(source,/Promise\.all\(\[\.\.\.this\.backgrounds,this\.parked,\.\.\.\(this\.preservedNpc\?\[this\.preservedNpc\.image\]:\[\]\),\.\.\.this\.walkFrames,\.\.\.this\.ride\.images\]/);
 assert.match(source,/onTransitScene:p=>this\.transit\(p\)/);
 assert.match(source,/onArrival:p=>this\.arrival\(p\)/);
 assert.match(source,/querySelectorAll\?\.\('\.patinete-game-layer'\)/);
 assert.match(source,/this\.ride=null;this\.parked=null/);
 assert.match(source,/setPlayer\(\{x:r\.plan\.arrival\.anchor\.x-55,y:r\.plan\.arrival\.anchor\.y,facing:'right'\}\)/);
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
 assert.match(completion,/transitionToScene\(destinationScene\.id,entryPoint\.id\)/);
 assert.match(completion,/destinationScene\.scooter\.approach\.x-55/);
 assert.match(completion,/destinationScene\.scooter\.approach\.y/);
});

test('patinete overlay snapshots Reyes live actor coordinates and never repositions him during mount',()=>{
 assert.match(source,/getSceneActorPosition=\(\)=>null/);
 assert.match(source,/if\(this\.preservedNpc\)\{const livePosition=this\.getSceneActorPosition\(sceneId,'reyes'\)/);
 assert.ok(source.indexOf('await Promise.all([...this.backgrounds')<source.indexOf("if(this.preservedNpc){const livePosition=this.getSceneActorPosition(sceneId,'reyes')"),'Reyes anchor must be captured after overlay assets finish loading');
 assert.match(source,/x:Number\.isFinite\(livePosition\?\.x\)\?livePosition\.x:reyesDef\.spawn\.x/);
 assert.match(source,/y:Number\.isFinite\(livePosition\?\.y\)\?livePosition\.y:reyesDef\.spawn\.y/);
 assert.match(source,/renderOffsetY=Number\.isFinite\(livePosition\?\.renderOffsetY\)\?livePosition\.renderOffsetY:\(livePosition\?\.walkingOff\?20:-10\)/);\n assert.match(source,/anchorY=npc\.y\?\?npc\.def\.spawn\.y,spawn=\{\.\.\.npc\.def\.spawn,x:npc\.x\?\?npc\.def\.spawn\.x,y:anchorY\+\(npc\.renderOffsetY\?\?\(npc\.def\.id==='reyes'\?-10:0\)\)\}/);
 assert.match(html,/getSceneActorPosition:\(sceneId,actorId\)=>\{const actor=runtimeSceneActors\?\.load\(sceneId\)\.find\(item=>item\.def\.id===actorId\);return actor\?\{x:actor\.x,y:actor\.y,walkingOff:actor\.walkingOff,renderOffsetY:actor\.walkingOff\?20:\(actorId==='reyes'\?-10:0\)\}:null/);
 assert.match(html,/let runtimeSceneActors=null/);
});

test('source-scene Reyes is hidden during transit and destination scenes use only their own NPC',()=>{
 assert.match(source,/this\.preservedNpc&&\['approach','mounted','departure'\]\.includes\(this\.phase\)/);
 assert.doesNotMatch(source,/this\.preservedNpc&&\['approach','mounted','departure','transit'\]/);
 assert.match(source,/\['scene-transition','arrival'\]\.includes\(this\.phase\)\?\(this\.destinationNpc/);
});
