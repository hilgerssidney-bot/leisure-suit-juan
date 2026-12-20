import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
const root=process.cwd();
const window={};
const context={window};
vm.runInNewContext(fs.readFileSync(path.join(root,'js/scene/scene-registry.js'),'utf8'),context);
vm.runInNewContext(fs.readFileSync(path.join(root,'data/scenes/scenes.js'),'utf8'),context);
vm.runInNewContext(fs.readFileSync(path.join(root,'js/scene/runtime-scene-object-state.js'),'utf8'),context);
const registry=new window.LSJSceneRegistry.SceneRegistry();
window.LSJSceneData.forEach(scene=>registry.register(scene));
const RuntimeSceneObjectState=window.LSJRuntimeSceneObjectState.RuntimeSceneObjectState;
test('canonical object states start from each scene definition and transition explicitly',()=>{
 const state=new RuntimeSceneObjectState({sceneRegistry:registry});
 assert.equal(state.get('bedroom','drawer'),'closed');
 assert.equal(state.isOpen('bedroom','drawer'),false);
 assert.equal(state.set('bedroom','drawer','open'),'open');
 assert.equal(state.isOpen('bedroom','drawer'),true);
 assert.equal(state.set('bedroom','drawer','closed'),'closed');
});
test('object states serialize and restore without mutating scene definitions',()=>{
 const state=new RuntimeSceneObjectState({sceneRegistry:registry});
 state.set('bedroom','drawer','open');
 const saved=state.serialize();
 const restored=new RuntimeSceneObjectState({sceneRegistry:registry});
 restored.restore(saved);
 assert.equal(restored.get('bedroom','drawer'),'open');
 assert.equal(registry.get('bedroom').states.drawer.initial,'closed');
});
test('legacy saves migrate flags.drawer to the canonical drawer state',()=>{
 const closed=new RuntimeSceneObjectState({sceneRegistry:registry});
 closed.restore(undefined,{drawer:false});
 assert.equal(closed.get('bedroom','drawer'),'closed');
 const open=new RuntimeSceneObjectState({sceneRegistry:registry});
 open.restore(undefined,{drawer:true});
 assert.equal(open.get('bedroom','drawer'),'open');
});
test('canonical object state wins over conflicting legacy drawer flag',()=>{
 const state=new RuntimeSceneObjectState({sceneRegistry:registry});
 state.restore({bedroom:{drawer:'closed'}},{drawer:true});
 assert.equal(state.get('bedroom','drawer'),'closed');
});
test('unknown keys and unsupported state values are rejected',()=>{
 const state=new RuntimeSceneObjectState({sceneRegistry:registry});
 assert.throws(()=>state.get('bedroom','missing'),/Unknown/);
 assert.throws(()=>state.set('bedroom','drawer','ajar'),/Unsupported/);
});
