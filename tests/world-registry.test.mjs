import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const context={window:{}};
for(const file of ['scene-registry.js','world-registry.js']){
  vm.runInNewContext(fs.readFileSync(new URL('../js/scene/'+file,import.meta.url),'utf8'),context);
}
const {SceneRegistry}=context.window.LSJSceneRegistry;
const {WorldRegistry}=context.window.LSJWorldRegistry;
function scene(id){
  return {id,name:id,size:{width:960,height:540},background:{src:'placeholder.png'},
    walkable:[{points:[{x:0,y:0},{x:960,y:0},{x:960,y:540},{x:0,y:540}]}],
    entryPoints:[{id:'start',x:120,y:500,facing:'right'}],exits:[]};
}
function setup(){
  const scenes=new SceneRegistry();
  ['home','square','harbour','new-place','interior'].forEach(id=>scenes.register(scene(id)));
  return new WorldRegistry(scenes);
}
function location(id,sceneId,environment='outdoor',scooterAccess=false,connections=[]){
  return {id,sceneId,name:id,environment,scooterAccess,connections};
}
test('world locations are registered dynamically without a hard-coded destination list',()=>{
  const world=setup();
  world.registerLocation(location('home','home','indoor'));
  world.registerLocation(location('square','square'));
  world.registerLocation(location('new-place','new-place'));
  assert.equal(world.list().map(x=>x.id).join(','),'home,square,new-place');
});
test('world connection validation requires real locations and authored target entry points',()=>{
  const world=setup();
  world.registerLocation(location('a','home','outdoor',true,[{to:'b',entryPointId:'start',travelMode:'scooter'}]));
  world.registerLocation(location('b','square'));
  assert.equal(world.validateConnections().length,0);
  const invalid=setup();
  invalid.registerLocation(location('a','home','outdoor',true,[{to:'missing',entryPointId:'ghost',travelMode:'scooter'}]));
  assert.match(invalid.validateConnections().join('\n'),/unknown world location missing/);
});
test('scooter links require an explicitly outdoor source with scooter access',()=>{
  const world=setup();
  world.registerLocation(location('indoor','home','indoor',false,[{to:'outside',entryPointId:'start',travelMode:'scooter'}]));
  world.registerLocation(location('outside','square'));
  assert.match(world.validateConnections().join('\n'),/outdoor source|explicitly authored scooter access/);
});
test('available destinations are filtered by discovery, story flags and the reserved final return ride',()=>{
  const world=setup();
  world.registerLocation(location('source','home','outdoor',true,[
    {to:'square',entryPointId:'start',travelMode:'scooter'},
    {to:'harbour',entryPointId:'start',travelMode:'scooter',requiresFlags:['harbour-unlocked']},
    {to:'sergio-return','entryPointId':'start',travelMode:'scooter'}
  ]));
  world.registerLocation(location('square','square'));
  world.registerLocation(location('harbour','harbour'));
  world.registerLocation(location('sergio-return','new-place'));
  const allDiscovered=['square','harbour','sergio-return'];
  assert.deepEqual(world.getAvailableDestinations('source',{discoveredLocationIds:allDiscovered,storyFlags:{},ridesRemaining:3,returnLocationId:'sergio-return'}).map(x=>x.id).join(','),'square,sergio-return');
  assert.deepEqual(world.getAvailableDestinations('source',{discoveredLocationIds:allDiscovered,storyFlags:{'harbour-unlocked':true},ridesRemaining:3,returnLocationId:'sergio-return'}).map(x=>x.id).join(','),'square,harbour,sergio-return');
  assert.deepEqual(world.getAvailableDestinations('source',{discoveredLocationIds:allDiscovered,storyFlags:{'harbour-unlocked':true},ridesRemaining:1,returnLocationId:'sergio-return'}).map(x=>x.id).join(','),'sergio-return');
  assert.equal(world.getAvailableDestinations('source',{discoveredLocationIds:allDiscovered,ridesRemaining:0,returnLocationId:'sergio-return'}).length,0);
});


test('patinete destination list excludes explicitly authored walking connections',()=>{
  const world=setup();
  world.registerLocation(location('source','home','outdoor',true,[
    {to:'square',entryPointId:'start',travelMode:'walk'},
    {to:'harbour',entryPointId:'start',travelMode:'scooter'}
  ]));
  world.registerLocation(location('square','square'));
  world.registerLocation(location('harbour','harbour'));
  const destinations=world.getAvailableDestinations('source',{
    discoveredLocationIds:['square','harbour'],ridesRemaining:3
  });
  assert.deepEqual(destinations.map(item=>item.id).join(','),'harbour');
});

test('available scooter destinations never include the current world location',()=>{
 const world=setup();
 world.registerLocation(location('garden','home','outdoor',true,[
  {to:'garden',entryPointId:'start',travelMode:'scooter',requiresDiscovery:false},
  {to:'ferri',entryPointId:'start',travelMode:'scooter',requiresDiscovery:false}
 ]));
 world.registerLocation(location('ferri','square','outdoor',true));
 const destinations=world.getAvailableDestinations('garden',{ridesRemaining:3});
 assert.deepEqual(destinations.map(item=>item.id),['ferri']);
});
