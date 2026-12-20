import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
const context={window:{}};
vm.runInNewContext(fs.readFileSync(new URL('../js/scene/patinete-boarding-animation.js',import.meta.url),'utf8'),context);
const {getFrameOrder}=context.window.LSJPatineteBoardingAnimation;
test('mount plays one authored sequence from first to last frame',()=>{
 assert.deepEqual(Array.from(getFrameOrder(6,'forward')),[0,1,2,3,4,5]);
});
test('dismount plays the exact same authored sequence in reverse',()=>{
 assert.deepEqual(Array.from(getFrameOrder(6,'reverse')),[5,4,3,2,1,0]);
});
test('invalid frame counts and directions are rejected',()=>{
 assert.throws(()=>getFrameOrder(0),/positive integer/);
 assert.throws(()=>getFrameOrder(4,'sideways'),/forward or reverse/);
});
