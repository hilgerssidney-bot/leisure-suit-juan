import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const window={};
vm.runInNewContext(fs.readFileSync(new URL('../js/scene/runtime-scene-visuals.js',import.meta.url),'utf8'),{window});
const {RuntimeSceneVisuals}=window.LSJRuntimeSceneVisuals;
class FakeImage{constructor(){this.complete=true;this.naturalWidth=960;this.src='';}}
const makeScene=()=>({id:'room',size:{width:960,height:540},maps:{bump:'bump.png'},states:{cabinet:{initial:'closed',closedAsset:'closed.png',openAsset:'open.png'}}});
const registry={get:id=>id==='room'?makeScene():null};
test('runtime scene visuals resolve state overlays and bump maps from canonical scene data',()=>{
 const visuals=new RuntimeSceneVisuals({sceneRegistry:registry,assetUrl:path=>'/assets/'+path,ImageCtor:FakeImage});
 const calls=[],ctx={drawImage:(...args)=>calls.push(args),save(){},restore(){},set globalAlpha(v){},set globalCompositeOperation(v){}};
 visuals.draw(ctx,'room',{get:()=> 'closed'});
 assert.deepEqual(calls.map(call=>call[0].src),['/assets/closed.png','/assets/bump.png']);
 calls.length=0;visuals.draw(ctx,'room',{get:()=> 'open'});
 assert.deepEqual(calls.map(call=>call[0].src),['/assets/open.png','/assets/bump.png']);
});
test('runtime scene visuals skip scenes without definitions and missing assets',()=>{
 const visuals=new RuntimeSceneVisuals({sceneRegistry:{get:()=>null},assetUrl:path=>path,ImageCtor:FakeImage});
 assert.doesNotThrow(()=>visuals.draw({drawImage(){}},'missing',{get(){}}));
});
