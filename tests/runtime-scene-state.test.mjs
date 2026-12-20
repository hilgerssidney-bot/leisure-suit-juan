import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const context={window:{}};
vm.runInNewContext(fs.readFileSync(new URL('../js/scene/runtime-scene-state.js',import.meta.url),'utf8'),context);
const {RuntimeSceneState}=context.window.LSJRuntimeSceneState;
const registry={get:id=>['bedroom','living-room'].includes(id)?{id}:null};
test('runtime scene state uses stable canonical IDs while retaining numeric index compatibility',()=>{
 const state=new RuntimeSceneState({sceneRegistry:registry,sceneIds:['bedroom']});
 assert.equal(state.getId(0),'bedroom');
 const saved=state.createSaveFields(0); assert.equal(saved.scene,0); assert.equal(saved.sceneId,'bedroom');
 assert.equal(state.resolveIndex({sceneId:'bedroom',scene:0}),0);
 assert.equal(state.resolveIndex({scene:0}),0);
});
test('runtime scene state rejects unsupported IDs and invalid indices instead of silently loading another scene',()=>{
 const state=new RuntimeSceneState({sceneRegistry:registry,sceneIds:['bedroom','el-pirata']});
 assert.throws(()=>state.resolveIndex({sceneId:'el-pirata',scene:0}),/not supported/);
 assert.throws(()=>state.resolveIndex({sceneId:'juans-garden',scene:0}),/not supported/);
 assert.throws(()=>state.resolveIndex({scene:9}),/valid runtime scene/);
 assert.throws(()=>state.getId(9),/Unknown runtime scene/);
});
test('runtime scene state validates registered unique scene IDs',()=>{
 assert.throws(()=>new RuntimeSceneState({sceneRegistry:registry,sceneIds:['bedroom','bedroom']}),/unique/);
 assert.throws(()=>new RuntimeSceneState({sceneRegistry:registry,sceneIds:['missing']}),/not registered/);
});
