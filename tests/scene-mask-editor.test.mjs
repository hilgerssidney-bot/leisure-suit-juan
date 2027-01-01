import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const lab=fs.readFileSync(new URL('../scene-lab.html',import.meta.url),'utf8');
const editor=fs.readFileSync(new URL('../js/scene/scene-mask-editor.js',import.meta.url),'utf8');
const worker=fs.readFileSync(new URL('../worker.js',import.meta.url),'utf8');
const game=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8');
const scenes=fs.readFileSync(new URL('../data/scenes/scenes.js',import.meta.url),'utf8');

test('Scene Lab loads an interactive polygon mask editor and draws its overlay',()=>{
 assert.match(lab,/scene-mask-editor\.js/);
 assert.match(lab,/new LSJSceneMaskEditor\.SceneMaskEditor/);
 assert.match(lab,/sceneMaskEditor\.draw\(ctx\)/);
 assert.match(lab,/const actorLayerAt=\(actor\)=>/);
 assert.match(lab,/layer:actorLayerAt\(actor\)/);
 assert.match(editor,/pointerdown/);
 assert.match(editor,/pointermove/);
 assert.match(editor,/canvas\.addEventListener\('click',[\s\S]*?if\(!this\.enabled\)return/);
 assert.match(editor,/e\.stopImmediatePropagation\(\)/);
 assert.match(editor,/NEW POLYGON/);
 assert.match(editor,/MOVE UP/);
 assert.match(editor,/MOVE DOWN/);
});

test('mask editor supports foreground masks and actor layer zones',()=>{
 assert.match(editor,/foregroundOcclusion/);
 assert.match(editor,/actorLayerZones/);
 assert.match(editor,/Actor layer zone/);
 assert.match(editor,/Click an edge to insert a vertex/);
 assert.match(editor,/Click a vertex to remove it/);
 assert.match(editor,/id="mask-actor"/);
 assert.match(editor,/id="mask-layer"/);
 assert.match(editor,/BEHIND FOREGROUND/);
 assert.match(editor,/IN FRONT OF FOREGROUND/);
 assert.match(editor,/refreshAssignmentOptions/);
});

test('mask and layer data are saved, loaded and verified through the central scene publish path',()=>{
 assert.match(lab,/foregroundOcclusion:def\.foregroundOcclusion/);
 assert.match(lab,/payload\.foregroundOcclusion/);
 assert.match(lab,/payload\.layering/);
 assert.match(lab,/liveResult\.published\.foregroundOcclusion/);
 assert.match(worker,/merged\.foregroundOcclusion=body\.foregroundOcclusion/);
 assert.match(worker,/merged\.layering=body\.layering/);
 assert.match(worker,/foregroundOcclusion:payload\.foregroundOcclusion/);
 assert.match(worker,/layering:payload\.layering/);
 assert.match(game,/live\.foregroundOcclusion=published\.foregroundOcclusion/);
 assert.match(game,/live\.layering=published\.layering/);
});

test('Cerveceria bar foreground mask stays on the counter footprint',()=>{
 const scene= scenes.slice(scenes.indexOf('id:"cerveceria-101-interior"'),scenes.indexOf('id:"cerveceria-101-interior"')+5000);
 assert.match(scene,/id:"cerveceria-bar-front",points:\[\{x:350,y:250\},\{x:875,y:250\},\{x:875,y:390\},\{x:350,y:390\}\]/);
 assert.doesNotMatch(scene,/id:"cerveceria-bar-front",points:\[\{x:350,y:250\},\{x:875,y:250\},\{x:875,y:540\},\{x:350,y:540\}\]/);
});
