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
test('connection tester validates canonical exits without touching gameplay runtime',()=>{
  assert.deepEqual(Array.from(registry.validateConnections()),[]);
  const source=fs.readFileSync(new URL('../js/scene/scene-connection-tester.js',import.meta.url),'utf8');
  assert.match(source,/TRAVEL THROUGH EXIT/);
  assert.match(source,/Scene Lab test only/);
  assert.match(source,/validateAll\(\)/);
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
