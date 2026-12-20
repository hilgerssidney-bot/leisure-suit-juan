import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const context={window:{}};
for(const file of ['gameplay-state.js','runtime-gameplay-state-adapter.js'])vm.runInNewContext(fs.readFileSync(new URL('../js/scene/'+file,import.meta.url),'utf8'),context);
const {GameplayState}=context.window.LSJGameplayState;
const {RuntimeGameplayStateAdapter}=context.window.LSJRuntimeGameplayStateAdapter;
const make=()=>new RuntimeGameplayStateAdapter({gameplayState:new GameplayState({initial:{inventory:[],flags:{},objectStates:{}}})});
test('runtime adapter exposes live state-backed records for legacy flag consumers',()=>{
 const adapter=make(),flags=adapter.record('flags');
 flags.drawer=true;assert.equal(adapter.state.get('flags.drawer'),true);
 assert.deepEqual(Object.keys(flags),['drawer']);
 delete flags.drawer;assert.equal(adapter.state.get('flags.drawer'),undefined);
});
test('runtime adapter captures inventory, flags and canonical object states in shared player state',()=>{
 const adapter=make(),snapshot=adapter.capture({inventory:['Brass key'],flags:{keyTaken:true},objectStates:{bedroom:{drawer:'open'}}});
 assert.equal(JSON.stringify(snapshot.data.inventory),JSON.stringify(['Brass key']));
 assert.equal(snapshot.data.flags.keyTaken,true);
 assert.equal(snapshot.data.objectStates.bedroom.drawer,'open');
});
test('runtime adapter restores a snapshot as detached legacy-compatible values',()=>{
 const adapter=make(),snapshot=adapter.capture({inventory:['Brass key'],flags:{roomkey:true},objectStates:{bedroom:{drawer:'open'}}});
 const restored=make().restore(snapshot);
 assert.equal(JSON.stringify(restored.inventory),JSON.stringify(['Brass key']));
 assert.equal(restored.flags.roomkey,true);
 assert.equal(restored.objectStates.bedroom.drawer,'open');
 restored.inventory.push('tamper');
 assert.equal(JSON.stringify(adapter.restore(snapshot).inventory),JSON.stringify(['Brass key']));
});
test('runtime adapter imports legacy save fields when no shared snapshot exists',()=>{
 const restored=make().restore(null,{items:['Brass key'],flags:{drawer:true},objectStates:{bedroom:{drawer:'open'}}});
 assert.equal(JSON.stringify(restored.inventory),JSON.stringify(['Brass key']));
 assert.equal(restored.flags.drawer,true);
 assert.equal(restored.objectStates.bedroom.drawer,'open');
});
test('runtime adapter refuses Scene Lab state as its player state',()=>{
 assert.throws(()=>new RuntimeGameplayStateAdapter({gameplayState:new GameplayState({mode:'scene-lab'})}),/player GameplayState/);
});
