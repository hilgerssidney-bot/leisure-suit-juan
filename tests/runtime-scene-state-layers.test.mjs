import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
const window={};
vm.runInNewContext(fs.readFileSync(path.join(process.cwd(),'js/scene/runtime-scene-state-layers.js'),'utf8'),{window});
const getActive=window.LSJRuntimeSceneStateLayers.getActiveBedroomLayers;
test('canonical Bedroom states select the same overlay layer names as Scene Lab',()=>{
 const values={dresser:'closed',wardrobe:'closed',window:'open',bedroomDoor:'closed'};
 const state={isOpen:(scene,key)=>values[key]==='open'};
 assert.deepEqual(Array.from(getActive(state)),['windowOpen']);
 values.dresser='open';values.wardrobe='open';values.window='closed';values.bedroomDoor='open';
 assert.deepEqual(Array.from(getActive(state)),['dresserOpen','wardrobeOpen','windowClosed','bedroomDoorOpen']);
});
test('layer resolver rejects missing state manager',()=>{
 assert.throws(()=>getActive(null),/state manager/);
});
