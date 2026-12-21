import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const context={window:{}};
vm.runInNewContext(fs.readFileSync(new URL('../js/scene/runtime-scene-exit-adapter.js',import.meta.url),'utf8'),context);
const {RuntimeSceneExitAdapter}=context.window.LSJRuntimeSceneExitAdapter;

const scenes={
  'living-room':{exits:[{id:'garden-exit',name:'Garden',bounds:{x:682,y:110,width:130,height:207},destinationSceneId:'juans-garden',targetEntryPointId:'start',travelMode:'walk'}]},
  'juans-garden':{exits:[{id:'house-exit',name:'Living Room',bounds:{x:99,y:115,width:95,height:211},destinationSceneId:'living-room',targetEntryPointId:'start',travelMode:'walk'}]}
};
const registry={get:id=>scenes[id]||null};
const adapter=new RuntimeSceneExitAdapter({sceneRegistry:registry});

test('Living Room garden-door hotspot resolves to the authored Garden exit',()=>{
  const exit=adapter.findForHotspot('living-room',{x:600,y:90,w:225,h:260});
  assert.equal(exit.id,'garden-exit');
  assert.equal(exit.destinationSceneId,'juans-garden');
  assert.equal(exit.targetEntryPointId,'start');
});

test('Garden house-door hotspot resolves to the authored Living Room exit',()=>{
  const exit=adapter.findForHotspot('juans-garden',{x:75,y:110,w:155,h:230});
  assert.equal(exit.id,'house-exit');
  assert.equal(exit.destinationSceneId,'living-room');
});

test('unrelated hotspots do not activate scene exits',()=>{
  assert.equal(adapter.findForHotspot('living-room',{x:10,y:10,w:100,h:100}),null);
  assert.equal(adapter.findForHotspot('missing-scene',{x:600,y:90,w:225,h:260}),null);
});
