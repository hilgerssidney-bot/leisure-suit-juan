import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const context={window:{}};
vm.runInNewContext(fs.readFileSync(new URL('../js/scene/runtime-scene-actors.js',import.meta.url),'utf8'),context);
const {RuntimeSceneActors}=context.window.LSJRuntimeSceneActors;

test('scene-authored render layers filter actors and player without breaking foot-depth order',()=>{
 const scene={layering:{defaultActorLayer:'front',playerLayer:'front'},depth:{npcScaleMultiplier:1}};
 const renderer=Object.create(RuntimeSceneActors.prototype);
 renderer.registry={get:()=>scene};
 const image={complete:true,naturalWidth:10,naturalHeight:10};
 renderer.load=()=>[
  {def:{id:'behind',renderLayer:'behind',scale:{height:20}},x:20,y:200,facing:'right',idle:image,idleFrames:[],walk:[],talk:[],frame:0,talkUntil:0},
  {def:{id:'front-near',scale:{height:20}},x:30,y:300,facing:'right',idle:image,idleFrames:[],walk:[],talk:[],frame:0,talkUntil:0}
 ];
 const calls=[];
 renderer.drawActorImage=(ctx,actor)=>calls.push(actor.def.id);
 const ctx={save(){},restore(){},translate(){},scale(){}};
 renderer.drawDepthSorted(ctx,'bar',()=>1,0,{footY:250},()=>calls.push('player'),null,{layerId:'behind'});
 assert.deepEqual(calls,['behind']);
 calls.length=0;
 renderer.drawDepthSorted(ctx,'bar',()=>1,0,{footY:250},()=>calls.push('player'),null,{layerId:'front'});
 assert.deepEqual(calls,['player','front-near']);
});

test('Cerveceria assigns Begoña relative to each foreground mask',()=>{
 const scenes=fs.readFileSync(new URL('../data/scenes/scenes.js',import.meta.url),'utf8');
 const start=scenes.indexOf('id:"cerveceria-101-interior"');
 const end=scenes.indexOf('id:"cerveceria-101-exterior"',start);
 const source=scenes.slice(start,end);
 assert.match(source,/id:"cerveceria-beer-draft",actorOrder:\{begona:"behind"\}/);
 assert.match(source,/id:"cerveceria-bar-front",actorOrder:\{begona:"behind"\}/);
 assert.doesNotMatch(source,/actorLayerZones/);
});

test('Begoña scene definition uses the uploaded dedicated speaker portrait',()=>{
 const scenes=fs.readFileSync(new URL('../data/scenes/scenes.js',import.meta.url),'utf8');
 const start=scenes.indexOf('id:"cerveceria-101-interior"');
 const end=scenes.indexOf('id:"cerveceria-101-exterior"',start);
 const source=scenes.slice(start,end);
 assert.match(source,/portrait:"assets\/characters\/begona\/portraits\/begona-speaker-portrait\.png"/);
});
