import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const context={window:{}};
vm.runInNewContext(fs.readFileSync(new URL('../js/scene/patinete-travel.js',import.meta.url),'utf8'),context);
const {SCREEN_DIRECTION,createTravelPlan}=context.window.LSJPatineteTravel;
const scene=(id)=>({id,size:{width:960,height:540}});

test('patinete always departs through the left edge, travelling left',()=>{
  assert.equal(SCREEN_DIRECTION.departure.edge,'left');
  assert.equal(SCREEN_DIRECTION.departure.direction,'left');
});

test('patinete always arrives through the left edge, travelling right',()=>{
  assert.equal(SCREEN_DIRECTION.arrival.edge,'left');
  assert.equal(SCREEN_DIRECTION.arrival.direction,'right');
});

test('travel plan applies the universal direction and preserves the authored local arrival anchor',()=>{
  const anchor={x:180,y:492};
  const plan=createTravelPlan({sourceScene:scene('el-pirata'),destinationScene:scene('outside-juans-garden'),arrivalPoint:anchor});
  assert.equal(plan.sourceSceneId,'el-pirata');
  assert.equal(plan.destinationSceneId,'outside-juans-garden');
  assert.deepEqual(JSON.parse(JSON.stringify(plan.departure)),{edge:'left',direction:'left'});
  assert.deepEqual(JSON.parse(JSON.stringify(plan.arrival)),{edge:'left',direction:'right',anchor:{x:180,y:492}});
  anchor.x=400;
  assert.equal(plan.arrival.anchor.x,180,'plan must not retain a mutable reference to authoring data');
});

test('travel plan rejects missing scenes and arrival anchors outside the destination frame',()=>{
  assert.throws(()=>createTravelPlan({sourceScene:scene('a'),destinationScene:scene('b')}),/arrivalPoint/);
  assert.throws(()=>createTravelPlan({sourceScene:scene('a'),destinationScene:scene('b'),arrivalPoint:{x:-1,y:100}}),/inside destination scene bounds/);
  assert.throws(()=>createTravelPlan({sourceScene:scene('a'),destinationScene:scene('b'),arrivalPoint:{x:961,y:100}}),/inside destination scene bounds/);
});


test('same-scene development loop is explicit and does not require a scene reload',()=>{
  const plan=createTravelPlan({
    sourceScene:scene('outside-juans-garden'),
    destinationScene:scene('outside-juans-garden'),
    arrivalPoint:{x:505,y:500}
  });
  assert.equal(plan.sameScene,true);
  assert.equal(plan.requiresSceneReload,false);
  assert.deepEqual(JSON.parse(JSON.stringify(plan.arrival)),{
    edge:'left',direction:'right',anchor:{x:505,y:500}
  });
});

test('travel plan includes two ordered Villena transit scenes with opposing directions',()=>{
 const plan=createTravelPlan({sourceScene:scene('source'),destinationScene:scene('destination'),arrivalPoint:{x:180,y:492}});
 assert.equal(plan.transitStages.length,2);
 assert.deepEqual(JSON.parse(JSON.stringify(plan.transitStages.map(({id,direction,entryEdge,exitEdge})=>({id,direction,entryEdge,exitEdge})))),[
  {id:'villena-street',direction:'left',entryEdge:'right',exitEdge:'left'},
  {id:'villena-plaza',direction:'right',entryEdge:'left',exitEdge:'right'}
 ]);
 assert.match(plan.transitStages[0].background,/LSJ_Patinette_Transit_01_Villena_Street\.png$/);
 assert.match(plan.transitStages[1].background,/LSJ_Patinette_Transit_02_Villena_Plaza\.png$/);
});
