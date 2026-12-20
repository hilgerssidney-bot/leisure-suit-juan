import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const context={window:{}};
vm.runInNewContext(fs.readFileSync(new URL('../js/scene/patinete-travel.js',import.meta.url),'utf8'),context);
const {SCREEN_DIRECTION,TRANSIT_STAGES,selectTransitStages,createTravelPlan}=context.window.LSJPatineteTravel;
const scene=id=>({id,size:{width:960,height:540}});
test('patinete always departs left and arrives from left while travelling right',()=>{
 assert.deepEqual(JSON.parse(JSON.stringify(SCREEN_DIRECTION.departure)),{edge:'left',direction:'left'});
 assert.deepEqual(JSON.parse(JSON.stringify(SCREEN_DIRECTION.arrival)),{edge:'left',direction:'right'});
});
test('travel plan preserves the arrival anchor and selects two distinct catalog scenes',()=>{
 const anchor={x:180,y:492};
 const plan=createTravelPlan({sourceScene:scene('a'),destinationScene:scene('b'),arrivalPoint:anchor,random:()=>0.1});
 assert.equal(plan.transitStages.length,2);
 assert.notEqual(plan.transitStages[0].id,plan.transitStages[1].id);
 assert.deepEqual(JSON.parse(JSON.stringify(plan.arrival)),{edge:'left',direction:'right',anchor:{x:180,y:492}});
 anchor.x=400;assert.equal(plan.arrival.anchor.x,180);
});
test('random selection only returns two unique members of the five-scene catalog',()=>{
 for(let n=0;n<40;n++){const pair=selectTransitStages({random:()=>((n*17)%39)/39});assert.equal(pair.length,2);assert.equal(new Set(pair.map(s=>s.id)).size,2);for(const s of pair)assert.ok(TRANSIT_STAGES.some(c=>c.id===s.id));}
});
test('the same unordered pair is never selected on consecutive journeys',()=>{
 const first=selectTransitStages({random:()=>0.01});
 const key=first.map(s=>s.id).sort().join(',');
 const second=selectTransitStages({random:()=>0.01,previousPairKey:key});
 assert.notEqual(second.map(s=>s.id).sort().join(','),key);
});
test('travel plan rejects invalid arrival anchors',()=>{
 assert.throws(()=>createTravelPlan({sourceScene:scene('a'),destinationScene:scene('b')}),/arrivalPoint/);
 assert.throws(()=>createTravelPlan({sourceScene:scene('a'),destinationScene:scene('b'),arrivalPoint:{x:961,y:100}}),/inside destination scene bounds/);
});
