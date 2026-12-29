import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const window={};
vm.runInNewContext(fs.readFileSync(new URL('../js/scene/runtime-interaction-coordinator.js',import.meta.url),'utf8'),{window});
const {InteractionCoordinator}=window.LSJRuntimeInteractionCoordinator;

test('shared coordinator preserves authored object approaches and adds reachable perimeter candidates',()=>{
 const coordinator=new InteractionCoordinator();
 const hit={x:100,y:100,w:40,h:30,approach:[{x:80,y:140}]};
 const candidates=coordinator.objectCandidates(hit);
 assert.deepEqual(candidates[0],{x:80,y:140});
 assert.ok(candidates.some(point=>point.x===76&&point.y===115));
 assert.equal(new Set(candidates.map(point=>Math.round(point.x)+','+Math.round(point.y))).size,candidates.length);
});

test('both character hosts share side-only foot-level approach candidates and facing',()=>{
 const coordinator=new InteractionCoordinator();
 const hit={id:'nigel',x:300,y:250,w:70,h:110};
 const candidates=coordinator.characterCandidates('juans-living-room',hit);
 assert.deepEqual(Array.from(candidates,point=>point.side),['left','right','left','right','left','right','left','right']);
 assert.ok(candidates.every(point=>point.y===360));
 const plan=coordinator.plan({sceneId:'juans-living-room',hit,player:{x:200,y:360},isCharacter:true,findPath:(x,y)=>[{x,y}]});
 assert.equal(plan.facing,'right');
 assert.equal(plan.point.x,196);
});

test('José retains his authored Ferri customer-side approach',()=>{
 const coordinator=new InteractionCoordinator();
 assert.deepEqual(JSON.parse(JSON.stringify(coordinator.characterCandidates('ferri-interior',{id:'jose',x:100,y:100,w:40,h:100}))),[{x:600,y:432,side:'customer-side-of-cash-register'}]);
});

test('route planning chooses the cheapest reachable approach and rejects blocked targets',()=>{
 const coordinator=new InteractionCoordinator();
 const hit={x:100,y:100,w:40,h:40,approach:[{x:80,y:120},{x:180,y:120}]};
 const plan=coordinator.plan({sceneId:'bedroom',hit,player:{x:100,y:120},findPath:(x,y)=>x===80?null:[{x:130,y:120},{x:180,y:120}]});
 assert.equal(plan.point.x,180);
 assert.equal(plan.cost,80);
 const blocked=coordinator.plan({sceneId:'bedroom',hit,player:{x:100,y:120},findPath:()=>null});
 assert.equal(blocked,null);
});

test('an empty route is accepted only inside the shared arrival tolerance',()=>{
 const coordinator=new InteractionCoordinator();
 const hit={x:100,y:100,w:40,h:40,approach:[{x:80,y:120}]};
 assert.ok(coordinator.plan({sceneId:'bedroom',hit,player:{x:60,y:120},findPath:()=>[]}));
 assert.equal(coordinator.plan({sceneId:'bedroom',hit,player:{x:-100,y:120},findPath:()=>[]}),null);
});

test('Production and Scene Lab load and invoke the same interaction coordinator',()=>{
 for(const path of ['index.html','scene-lab.html']){
  const html=fs.readFileSync(new URL('../'+path,import.meta.url),'utf8');
  assert.ok(html.includes('<script src="js/scene/runtime-interaction-coordinator.js"></script>'));
  assert.ok(html.includes('new LSJRuntimeInteractionCoordinator.InteractionCoordinator()'));
  assert.ok(html.includes('interactionCoordinator.plan({sceneId:sceneIds[scene],hit,player:{x,y},isCharacter:!!(hit?.id&&hit?.sprite),findPath:makePath})'));
  assert.ok(!html.includes('function characterApproachCandidates('));
 }
});
