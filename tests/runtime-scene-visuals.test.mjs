import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const window={};
vm.runInNewContext(fs.readFileSync(new URL('../js/scene/runtime-scene-visuals.js',import.meta.url),'utf8'),{window});
const {RuntimeSceneVisuals}=window.LSJRuntimeSceneVisuals;
class FakeImage{constructor(){this.complete=true;this.naturalWidth=960;this.naturalHeight=960;this.src='';}}
const makeScene=()=>({id:'room',size:{width:960,height:540},background:{src:'background.png'},maps:{bump:'bump.png'},states:{cabinet:{initial:'closed',closedAsset:'closed.png',openAsset:'open.png'}}});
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

test('runtime draws enabled NPC idle sprites at canonical scene spawn points',()=>{
 const scene={...makeScene(),characters:[{id:'sergio',enabled:true,spawn:{x:675,y:470,facing:'left'},sprite:{idle:'sergio.png'},scale:{height:190}}],depth:{npcScaleMultiplier:1.8}};
 const visuals=new RuntimeSceneVisuals({sceneRegistry:{get:id=>id==='room'?scene:null},assetUrl:path=>'/assets/'+path,ImageCtor:FakeImage});
 const calls=[],ctx={drawImage:(...args)=>calls.push(args),save(){},restore(){},translate(){},scale(){}};
 visuals.drawCharacters(ctx,'room',()=>.5);
 assert.equal(calls.length,1);assert.equal(calls[0][0].src,'/assets/sergio.png');
 assert.equal(calls[0][1],-(190*.5*1.8)/2);assert.equal(calls[0][2],-(190*.5*1.8));
});

test('runtime draws a parked scooter from canonical scene prop data',()=>{
 const scene={...makeScene(),scooter:{present:true,asset:'patinete.png',position:{x:875,y:500}}};
 const visuals=new RuntimeSceneVisuals({sceneRegistry:{get:id=>id==='room'?scene:null},assetUrl:path=>'/assets/'+path,ImageCtor:FakeImage});
 const calls=[],ctx={drawImage:(...args)=>calls.push(args)};
 visuals.drawProps(ctx,'room',()=>1);
 assert.equal(calls.length,1);assert.equal(calls[0][0].src,'/assets/patinete.png');
 assert.equal(calls[0][1],765);assert.equal(calls[0][2],280);
});

test('foreground occlusion polygons are read from canonical scene definitions',()=>{
 const scene={...makeScene(),foregroundOcclusion:[{points:[{x:10,y:20},{x:90,y:20},{x:90,y:50},{x:10,y:50}]}]};
 const visuals=new RuntimeSceneVisuals({sceneRegistry:{get:id=>id==='room'?scene:null},assetUrl:path=>'/assets/'+path,ImageCtor:FakeImage});
 const calls=[],ctx={save(){},restore(){},beginPath(){},moveTo(){},lineTo(){},closePath(){},clip(){},drawImage:(...args)=>calls.push(args)};
 visuals.drawForeground(ctx,'room');assert.equal(calls.length,1);assert.equal(calls[0][0].src,'/assets/background.png');
});

test('base-art-is-open scene states share the authored crossfade timing',()=>{
 const scene={...makeScene(),states:{cabinet:{initial:'closed',closedAsset:'closed.png',animation:{type:'crossfade',durationMs:220},visual:'base-art-is-open'}}};
 const visuals=new RuntimeSceneVisuals({sceneRegistry:{get:id=>id==='room'?scene:null},assetUrl:path=>'/assets/'+path,ImageCtor:FakeImage});
 const alphas=[],ctx={drawImage(){},save(){},restore(){},set globalAlpha(v){alphas.push(v)},set globalCompositeOperation(v){}};
 visuals.draw(ctx,'room',{get:()=> 'closed'},1000);
 assert.ok(alphas.includes(1));
 alphas.length=0;
 visuals.draw(ctx,'room',{get:()=> 'open'},1100);
 assert.ok(alphas.some(alpha=>alpha<1&&alpha>0));
 alphas.length=0;
 visuals.draw(ctx,'room',{get:()=> 'open'},1400);
 assert.ok(alphas.some(alpha=>alpha<1&&alpha>0));
});
