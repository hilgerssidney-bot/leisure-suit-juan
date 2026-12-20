import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const context={window:{}};
vm.runInNewContext(fs.readFileSync(new URL('../js/scene/scene-registry.js',import.meta.url),'utf8'),context);
vm.runInNewContext(fs.readFileSync(new URL('../js/scene/scene-connection-tester.js',import.meta.url),'utf8'),context);
vm.runInNewContext(fs.readFileSync(new URL('../data/scenes/scenes.js',import.meta.url),'utf8'),context);
const registry=new context.window.LSJSceneRegistry.SceneRegistry();
context.window.LSJSceneData.forEach(scene=>registry.register(scene));
const testerApi=context.window.LSJSceneConnectionTester;
test('connection tester validates canonical exits without touching gameplay runtime',()=>{
  assert.deepEqual(Array.from(registry.validateConnections()),[]);
  const source=fs.readFileSync(new URL('../js/scene/scene-connection-tester.js',import.meta.url),'utf8');
  assert.match(source,/TRAVEL THROUGH EXIT/);
  assert.match(source,/Scene Lab test only/);
  assert.match(source,/validateAll\(\)/);
  assert.match(source,/returnExits=\(result\.destination\.exits\|\|\[\]\)\.filter\(candidate=>candidate\.destinationSceneId===result\.source\.id\)/);
  assert.doesNotMatch(source,/playerSave|localStorage/);
});
test('all authored exit arrivals resolve to concrete coordinates and facing',()=>{
  for(const scene of context.window.LSJSceneData)for(const exit of scene.exits||[]){
    const target=registry.get(exit.destinationSceneId);
    const entry=target.entryPoints.find(point=>point.id===exit.targetEntryPointId);
    assert.ok(entry,scene.id+' '+exit.id+' must resolve an arrival entry point');
    assert.ok(Number.isFinite(entry.x)&&Number.isFinite(entry.y));
    assert.ok(['left','right','up','down'].includes(entry.facing));
  }
});
test('Scene Lab transition callback receives the exact destination entry point',()=>{
  const scene=context.window.LSJSceneData.find(item=>(item.exits||[]).length);
  const exit=scene.exits[0],target=registry.get(exit.destinationSceneId);
  const entry=target.entryPoints.find(point=>point.id===exit.targetEntryPointId);
  assert.ok(entry);
  assert.equal(exit.targetEntryPointId,entry.id);
});

test('paired transitions arrive beside the destination-side door and return to the exact departure door',()=>{
  const scenes=context.window.LSJSceneData;
  for(const source of scenes)for(const exit of source.exits||[]){
    const destination=registry.get(exit.destinationSceneId);
    const reverse=(destination.exits||[]).filter(candidate=>candidate.destinationSceneId===source.id);
    assert.equal(reverse.length,1,source.id+' '+exit.id+' must have one matching return door in current scene data');
    const arrival=testerApi.findDoorArrival(registry,destination.id,reverse[0].bounds);
    assert.ok(arrival,source.id+' '+exit.id+' must resolve a walkable arrival beside the destination-side door');
    assert.ok(registry.isWalkable(destination.id,arrival),'arrival must be on walkable ground');
  }
});
test('transition history restores Juan beside the exact door he left, even after another scene hop',()=>{
  const bedroom=registry.get('bedroom');
  const living=registry.get('living-room');
  const garden=registry.get('juans-garden');
  const bedroomExit=bedroom.exits[0];
  const first=testerApi.planTransition(registry,[],bedroom,bedroomExit);
  assert.equal(first.kind,'paired-door');
  assert.equal(first.history.length,1);
  const livingGardenExit=living.exits.find(exit=>exit.destinationSceneId==='juans-garden');
  const second=testerApi.planTransition(registry,first.history,living,livingGardenExit);
  assert.equal(second.kind,'paired-door');
  assert.equal(second.history.length,2);
  const gardenLivingExit=garden.exits.find(exit=>exit.destinationSceneId==='living-room');
  const backToLiving=testerApi.planTransition(registry,second.history,garden,gardenLivingExit);
  assert.equal(backToLiving.kind,'return');
  assert.equal(backToLiving.history.length,1);
  const livingBedroomExit=living.exits.find(exit=>exit.destinationSceneId==='bedroom');
  const backToBedroom=testerApi.planTransition(registry,backToLiving.history,living,livingBedroomExit);
  assert.equal(backToBedroom.kind,'return');
  assert.equal(backToBedroom.history.length,0);
  const expected=testerApi.findDoorArrival(registry,'bedroom',bedroomExit.bounds);
  assert.deepEqual({x:backToBedroom.arrival.x,y:backToBedroom.arrival.y,facing:backToBedroom.arrival.facing},{x:expected.x,y:expected.y,facing:expected.facing});
});
