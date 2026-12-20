import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const context={window:{}};
vm.runInNewContext(fs.readFileSync(new URL('../js/scene/gameplay-state.js',import.meta.url),'utf8'),context);
const {GameplayState}=context.window.LSJGameplayState;
test('nested values are copied on read and write',()=>{
 const state=new GameplayState({initial:{inventory:['key'],flags:{door:false}}});
 const inventory=state.get('inventory');inventory.push('coin');
 assert.equal(JSON.stringify(state.get('inventory')),JSON.stringify(['key']));
 state.set('flags.door',true);assert.equal(state.get('flags.door'),true);assert.equal(state.revision,1);
});
test('Scene Lab fixtures are isolated from player state and each other',()=>{
 const player=new GameplayState({initial:{inventory:['key'],flags:{door:false}}});
 const fixture=player.createSceneLabFixture({inventory:['coin'],flags:{door:true}});
 fixture.set('flags.door',false);
 assert.equal(player.get('flags.door'),false);assert.equal(JSON.stringify(player.get('inventory')),JSON.stringify(['key']));
 assert.equal(JSON.stringify(fixture.get('inventory')),JSON.stringify(['coin']));assert.equal(fixture.mode,'scene-lab');
});
test('snapshots restore only into the same state mode',()=>{
 const player=new GameplayState({initial:{credits:4}}),saved=player.snapshot();
 player.set('credits',3);player.restore(saved);assert.equal(player.get('credits'),4);
 assert.throws(()=>player.createSceneLabFixture().restore(saved),/mode or data/);
});
test('invalid paths and unsupported modes are rejected',()=>{
 const state=new GameplayState();
 assert.throws(()=>state.set('__proto__.polluted',true),/Invalid/);
 assert.throws(()=>new GameplayState({mode:'scene-lab-production'}),/Unsupported/);
});
