import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const html=fs.readFileSync(new URL('../scene-lab.html',import.meta.url),'utf8');
const sceneData=fs.readFileSync(new URL('../data/scenes/scenes.js',import.meta.url),'utf8');
const scriptBlocks=[...html.matchAll(/<script>([\\s\\S]*?)<\\/script>/g)];
const inlineScript=scriptBlocks.at(-1)?.[1]||'';

test('Scene Lab inline JavaScript parses',()=>{
  assert.ok(inlineScript.length>0,'inline Scene Lab script exists');
  assert.doesNotThrow(()=>new vm.Script(inlineScript));
});

test('Scene Lab builds hotspots from canonical scene data',()=>{
  assert.match(html,/const hotspots=LSJSceneData\\.map\\(createSceneLabHotspots\\)/);
  assert.match(html,/const sceneRegistry=new LSJSceneRegistry\\.SceneRegistry\\(\\)/);
  assert.doesNotMatch(html,/const hotspots=\\[/);
  assert.match(html,/look:source\\.look/);
  assert.match(html,/verbs:\\[\\.\\.\\.\\(source\\.verbs/);
  assert.match(html,/approach:Array\\.isArray\\(source\\.approach\\)/);
  assert.match(html,/regions:Array\\.isArray\\(source\\.regions\\)/);
  assert.match(html,/hit\\.verbs\\|\\|\\['LOOK'\\]/);
  assert.match(sceneData,/id:"bedroom"/);
  assert.match(sceneData,/id:"el-pirata"/);
});

test('Scene Lab does not read or write player save storage',()=>{
  assert.doesNotMatch(html,/localStorage|sessionStorage/);
});
