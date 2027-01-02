import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const source=fs.readFileSync(new URL('../data/dialogue/dialogues.js',import.meta.url),'utf8');
const game=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8');
const lab=fs.readFileSync(new URL('../scene-lab.html',import.meta.url),'utf8');
function load(){const window={};vm.runInNewContext(source,{window});return window.LSJDialogueData;}
function validTree(tree){assert.ok(tree.start&&tree.nodes[tree.start]);for(const [id,node] of Object.entries(tree.nodes)){assert.equal(typeof node.text,'string',id);assert.ok(Array.isArray(node.choices),id);for(const choice of node.choices){assert.equal(typeof choice.label,'string',id);if(choice.next)assert.ok(tree.nodes[choice.next],id+' -> '+choice.next);}}}
test('canonical branching dialogue graphs retain valid start and node references',()=>{const data=load();validTree(data.sergio);validTree(data.mariCarmen);validTree(data.leoTerraceRequest);validTree(data.leoTerraceAftermath);});
test('Leo terrace request and departure dialogues are wired into both Production and Scene Lab',()=>{const data=load();validTree(data.leoTerraceRequest);validTree(data.leoTerraceAftermath);assert.ok(game.includes("target.id==='leo-terrace-seat'"));assert.ok(lab.includes("target.id==='leo-terrace-seat'"));assert.ok(game.includes('LSJDialogueData.leoTerraceAftermath'));assert.ok(lab.includes('LSJDialogueData.leoTerraceAftermath'));});
test('Nigel and Bóbi have editable LOOK and TALK line pools',()=>{const data=load();for(const id of ['nigel','bobi'])for(const kind of ['look','talk']){assert.ok(data.ambient[id][kind].length>=2);assert.ok(data.ambient[id][kind].every(line=>typeof line==='string'&&line.trim()));}});
test('Game Runtime and Scene Lab both load the same canonical dialogue source',()=>{assert.ok(game.includes('data/dialogue/dialogues.js'));assert.ok(lab.includes('data/dialogue/dialogues.js'));assert.ok(game.includes('new LSJNpcDialogueRuntime.NpcDialogueRuntime'));assert.ok(lab.includes('new LSJNpcDialogueRuntime.NpcDialogueRuntime'));assert.ok(game.includes('LSJDialogueData'));assert.ok(lab.includes('LSJDialogueData'));});
