import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const context={window:{}};
for(const file of ['scene-registry.js','world-registry.js','scene-world-index.js']){
  vm.runInNewContext(fs.readFileSync(new URL('../js/scene/'+file,import.meta.url),'utf8'),context);
}
const {SceneRegistry}=context.window.LSJSceneRegistry;
const {buildWorldRegistry}=context.window.LSJSceneWorldIndex;
function scene(id,overrides={}){
  return {id,name:id,size:{width:960,height:540},background:{src:'placeholder.png'},
    walkable:[{points:[{x:0,y:0},{x:960,y:0},{x:960,y:540},{x:0,y:540}]}],
    entryPoints:[{id:'start',x:120,y:500,facing:'right'}],exits:[],...overrides};
}
function register(items){const registry=new SceneRegistry();items.forEach(item=>registry.register(item));return registry;}
test('world index includes only scenes with explicit world-location metadata',()=>{
  const scenes=register([scene('draft'),scene('bar',{worldLocation:{id:'el-pirata',name:'El Pirata',environment:'outdoor',scooterAccess:true}})]);
  const {world,errors}=buildWorldRegistry(scenes);
  assert.equal(errors.length,0);
  assert.equal(world.list().length,1);
  assert.equal(world.get('el-pirata').scooterAccess,true);
});
test('world index derives only explicitly authored exits and never creates reverse links',()=>{
  const scenes=register([
    scene('a',{worldLocation:{id:'a-place',name:'A',environment:'outdoor',scooterAccess:true},exits:[{
      id:'ride',name:'Ride',bounds:{x:900,y:10,width:60,height:300},destinationSceneId:'b',
      targetEntryPointId:'start',exitType:'scooter',travelMode:'scooter',directionality:'one-way',
      availability:'always',unavailableFeedback:'No ride'
    }]}),
    scene('b',{worldLocation:{id:'b-place',name:'B',environment:'outdoor',scooterAccess:false}})
  ]);
  const {world,errors}=buildWorldRegistry(scenes);
  assert.equal(errors.length,0);
  assert.equal(world.get('a-place').connections.length,1);
  assert.equal(world.get('a-place').connections[0].to,'b-place');
  assert.equal(world.get('b-place').connections.length,0);
});
test('world index omits unresolved targets instead of inventing destinations',()=>{
  const scenes=register([scene('a',{worldLocation:{id:'a',name:'A',environment:'outdoor',scooterAccess:true},exits:[{
    id:'unknown',name:'Unknown',bounds:{x:900,y:10,width:60,height:300},destinationSceneId:'missing',
    targetEntryPointId:'start',exitType:'scooter',travelMode:'scooter',directionality:'one-way',
    availability:'always',unavailableFeedback:'No route'
  }]})]);
  const {world,errors}=buildWorldRegistry(scenes);
  assert.equal(errors.length,0);
  assert.equal(world.list()[0].connections.length,0);
});
test('world index reports malformed authored location metadata',()=>{
  const scenes=register([scene('bad',{worldLocation:{id:'bad',name:'Bad',environment:'indoors',scooterAccess:true}})]);
  const {world,errors}=buildWorldRegistry(scenes);
  assert.equal(world.list().length,0);
  assert.match(errors.join('\n'),/indoor\/outdoor environment/);
});


test('world index includes an explicitly authored same-scene scooter test loop',()=>{
  const scenes=register([scene('outside',{worldLocation:{id:'outside',name:'Outside',environment:'outdoor',scooterAccess:true,connections:[{to:'outside',entryPointId:'street-arrival',travelMode:'scooter',requiresDiscovery:false}]},entryPoints:[{id:'street-arrival',x:505,y:500,facing:'down'}]})]);
  const {world,errors}=buildWorldRegistry(scenes);
  assert.equal(errors.length,0);
  const location=world.get('outside');
  assert.equal(location.connections.length,1);
  assert.equal(location.connections[0].to,'outside');
  assert.equal(location.connections[0].entryPointId,'street-arrival');
  assert.equal(location.connections[0].travelMode,'scooter');
  const available=world.getAvailableDestinations('outside',{ridesRemaining:2});
  assert.equal(available.length,1);
  assert.equal(available[0].id,'outside');
});
