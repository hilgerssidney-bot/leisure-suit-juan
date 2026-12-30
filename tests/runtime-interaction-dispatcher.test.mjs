import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const window={};
vm.runInNewContext(fs.readFileSync(new URL('../js/scene/runtime-interaction-dispatcher.js',import.meta.url),'utf8'),{window});
const dispatcher=new window.LSJRuntimeInteractionDispatcher.InteractionDispatcher();

test('dispatch resolves the selected verb against canonical hotspot actions',()=>{
 const hit={actions:{OPEN:'open-door',PUSH:'push-cabinet'}};
 assert.equal(dispatcher.resolve({verb:'OPEN',hit}).actionId,'open-door');
 assert.equal(dispatcher.resolve({verb:'PUSH',hit}).actionId,'push-cabinet');
});
test('pickup dispatch prefers explicit pickupActionId then canonical PICK UP action',()=>{
 assert.equal(dispatcher.resolve({verb:'PICK UP',hit:{pickupActionId:'pickup-1',actions:{'PICK UP':'pickup-2'}}}).actionId,'pickup-1');
 assert.equal(dispatcher.resolve({verb:'PICK UP',hit:{actions:{'PICK UP':'pickup-2'}}}).actionId,'pickup-2');
});
test('inventory item dispatch resolves item-specific action',()=>{
 assert.equal(dispatcher.resolve({verb:'USE',item:'Brass key',hit:{itemActions:{'Brass key':'unlock-door'}}}).actionId,'unlock-door');
});
test('explicit action IDs remain available for scripted special cases',()=>{
 assert.equal(dispatcher.resolve({verb:'USE',hit:{actions:{USE:'generic'}},actionId:'fake-request-jose'}).actionId,'fake-request-jose');
});
test('dispatch invokes the same adapter contract and passes hit, item and host context',()=>{
 const calls=[],adapter={execute:(sceneId,actionId,context)=>{calls.push({sceneId,actionId,context});return {handled:true,type:'test'};}};
 const result=dispatcher.dispatch({adapter,sceneId:'bedroom',verb:'USE',hit:{id:'door',itemActions:{'Brass key':'unlock-door'}},item:'Brass key',context:{flags:{key:true}}});
 assert.equal(result.handled,true);
 assert.equal(result.actionId,'unlock-door');
 assert.equal(result.kind,'item');
 assert.equal(calls[0].sceneId,'bedroom');
 assert.equal(calls[0].context.item,'Brass key');
 assert.equal(calls[0].context.flags.key,true);
});
test('missing action and missing adapter remain explicitly unhandled',()=>{
 assert.equal(dispatcher.dispatch({adapter:{execute(){throw Error('must not run');}},verb:'OPEN',hit:{}}).reason,'no-action');
 assert.equal(dispatcher.dispatch({verb:'OPEN',hit:{actions:{OPEN:'open'}}}).reason,'missing-adapter');
});
test('both hosts load and use the same dispatcher for pickup, object and item actions',()=>{
 for(const path of ['index.html','scene-lab.html']){
  const html=fs.readFileSync(new URL('../'+path,import.meta.url),'utf8');
  assert.match(html,/<script src="js\/scene\/runtime-interaction-dispatcher\.js(?:\?[^"]*)?"><\/script>/);
  assert.match(html,/interactionDispatcher\.dispatch\(/);
 }
});
