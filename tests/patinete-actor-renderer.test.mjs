import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const context={window:{}};
vm.runInNewContext(fs.readFileSync(new URL('../js/scene/patinete-actor-renderer.js',import.meta.url),'utf8'),context);
const {PatineteActorRenderer}=context.window.LSJPatineteActorRenderer;
function makeRenderer(){
 const calls=[];
 const animation={update:delta=>calls.push(['update',delta]),draw:(ctx,coords)=>{calls.push(['ride',ctx,coords]);return true;}};
 return {renderer:new PatineteActorRenderer({rideAnimation:animation}),calls};
}
test('walking mode delegates unchanged to the existing walk renderer',()=>{
 const {renderer,calls}=makeRenderer();let walked=0;const ctx={};
 assert.equal(renderer.draw({mode:'walking',context:ctx,walk:()=>walked++,ride:{},deltaMs:16}),true);
 assert.equal(walked,1);assert.equal(calls.length,0);
});
test('riding mode advances and draws the ride cycle without invoking walking',()=>{
 const {renderer,calls}=makeRenderer();const ctx={},ride={centerX:400,footY:500,height:180};
 assert.equal(renderer.draw({mode:'riding',context:ctx,walk:()=>assert.fail('walk must not run'),ride,deltaMs:32}),true);
 assert.deepEqual(calls.map(x=>x[0]),['update','ride']);
 assert.equal(calls[0][1],32);assert.equal(calls[1][1],ctx);assert.equal(calls[1][2],ride);
});
test('unsupported modes and missing render inputs are rejected',()=>{
 const {renderer}=makeRenderer();
 assert.throws(()=>renderer.draw({mode:'mounted',context:{}}),/Unsupported actor render mode/);
 assert.throws(()=>renderer.draw({mode:'riding',context:{}}),/Ride drawing coordinates/);
 assert.throws(()=>renderer.draw({mode:'walking',context:{}}),/walking renderer callback/);
});
