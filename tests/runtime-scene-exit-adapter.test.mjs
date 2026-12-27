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


test('Bedroom exit stays locked until the Brass-key quest flag is set',()=>{
  const bedroom={exits:[{id:'bedroom-door',name:'Bedroom door',bounds:{x:842,y:111,width:103,height:251},destinationSceneId:'living-room',targetEntryPointId:'start',travelMode:'walk',requiresFlag:'roomkey',lockedFeedback:'The bedroom door is locked.'}]};
  const lockedRegistry={get:id=>id==='bedroom'?bedroom:null};
  const lockedAdapter=new RuntimeSceneExitAdapter({sceneRegistry:lockedRegistry});
  const exit=lockedAdapter.findForHotspot('bedroom',{x:845,y:35,w:115,h:335});
  assert.equal(exit.id,'bedroom-door');
  assert.equal(lockedAdapter.isAvailable(exit,{}),false);
  assert.equal(lockedAdapter.isAvailable(exit,{roomkey:false}),false);
  assert.equal(lockedAdapter.isAvailable(exit,{roomkey:true}),true);
});

test('Scene exits support multiple required flags without weakening single-flag gates',()=>{
  const exit={requiresFlags:['roomkey','gardenGateOpen']};
  assert.equal(adapter.isAvailable(exit,{roomkey:true}),false);
  assert.equal(adapter.isAvailable(exit,{roomkey:true,gardenGateOpen:true}),true);
  assert.equal(adapter.isAvailable({requiresFlag:'roomkey'},{}),false);
  assert.equal(adapter.isAvailable({requiresFlag:'roomkey'},{roomkey:true}),true);
});
