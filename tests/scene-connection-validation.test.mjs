import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const context={window:{}};
vm.runInNewContext(fs.readFileSync(new URL('../js/scene/scene-registry.js',import.meta.url),'utf8'),context);
const {SceneRegistry}=context.window.LSJSceneRegistry;

function scene(id,entryPoints=[{id:'start',x:100,y:500,facing:'right'}],exits=[]){
  return {
    id,
    name:id,
    size:{width:960,height:540},
    background:{src:'placeholder.png'},
    walkable:[{points:[{x:0,y:0},{x:960,y:0},{x:960,y:540},{x:0,y:540}]}],
    entryPoints,
    exits
  };
}
function exit(overrides={}){
  return {
    id:'door-out',
    name:'Door out',
    bounds:{x:900,y:100,width:60,height:300},
    destinationSceneId:'destination',
    targetEntryPointId:'start',
    exitType:'door',
    travelMode:'walk',
    directionality:'one-way',
    availability:'always',
    unavailableFeedback:'The way is blocked.',
    ...overrides
  };
}

test('connection validation accepts an explicitly authored scene and entry-point target',()=>{
  const registry=new SceneRegistry();
  registry.register(scene('source',[{id:'start',x:100,y:500}], [exit()]));
  registry.register(scene('destination'));
  assert.equal(registry.validateConnections().length,0);
});

test('connection validation rejects a destination scene that does not exist',()=>{
  const registry=new SceneRegistry();
  registry.register(scene('source',[{id:'start',x:100,y:500}], [exit({destinationSceneId:'missing'})]));
  assert.match(registry.validateConnections().join('\n'),/unknown destination scene missing/);
});

test('connection validation rejects an entry point that is not authored by the destination',()=>{
  const registry=new SceneRegistry();
  registry.register(scene('source',[{id:'start',x:100,y:500}], [exit({targetEntryPointId:'unassigned'})]));
  registry.register(scene('destination'));
  assert.match(registry.validateConnections().join('\n'),/unknown target entry point unassigned in destination/);
});

test('connection validation never invents a reciprocal exit',()=>{
  const registry=new SceneRegistry();
  registry.register(scene('source',[{id:'start',x:100,y:500}], [exit()]));
  registry.register(scene('destination'));
  assert.equal(registry.get('destination').exits.length,0);
  assert.equal(registry.validateConnections().length,0);
});
