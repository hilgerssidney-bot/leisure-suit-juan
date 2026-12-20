import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const context={window:{}};
for(const file of ['scene-registry.js','world-registry.js','patinete-travel.js','travel-manager.js']){
 vm.runInNewContext(fs.readFileSync(new URL('../js/scene/'+file,import.meta.url),'utf8'),context);
}
const {SceneRegistry}=context.window.LSJSceneRegistry;
const {WorldRegistry}=context.window.LSJWorldRegistry;
const {TravelManager}=context.window.LSJTravelManager;
function setup(){
 const scenes=new SceneRegistry();
 const makeScene=id=>({id,name:id,size:{width:960,height:540},background:{src:'placeholder.png'},walkable:[{points:[{x:0,y:0},{x:960,y:0},{x:960,y:540},{x:0,y:540}]}],entryPoints:[{id:'arrival',x:180,y:492,facing:'right'}],exits:[]});
 ['source','destination','return'].forEach(id=>scenes.register(makeScene(id)));
 const world=new WorldRegistry(scenes);
 world.registerLocation({id:'source',sceneId:'source',name:'Source',environment:'outdoor',scooterAccess:true,connections:[
  {to:'destination',entryPointId:'arrival',travelMode:'scooter'},
  {to:'return',entryPointId:'arrival',travelMode:'scooter'}
 ]});
 world.registerLocation({id:'destination',sceneId:'destination',name:'Destination',environment:'outdoor',scooterAccess:false});
 world.registerLocation({id:'return',sceneId:'return',name:'Return',environment:'outdoor',scooterAccess:false});
 return {scenes,world,manager:new TravelManager({worldRegistry:world,sceneRegistry:scenes})};
}
const card=()=>({valid:true,credits:3});
test('travel follows the mount, select, depart, arrive and dismount lifecycle; credit commits once on completion',()=>{
 const {manager}=setup(),rideCard=card();
 manager.start({sourceLocationId:'source',rideCard,discoveredLocationIds:['destination','return'],returnLocationId:'return'});
 assert.equal(manager.snapshot().phase,'approaching-scooter');
 manager.mounted();
 assert.equal(manager.destinations().map(x=>x.id).join(','),'destination,return');
 manager.confirmDestination('destination');
 assert.equal(manager.snapshot().phase,'confirmed');
 manager.beginDeparture();manager.departed();manager.arrived();
 const result=manager.complete();
 assert.equal(result.ridesRemaining,2);
 assert.equal(rideCard.credits,2);
 assert.equal(manager.snapshot().phase,'idle');
 assert.throws(()=>manager.complete(),/Invalid travel phase/);
});
test('cancelling destination selection consumes no credit',()=>{
 const {manager}=setup(),rideCard=card();
 manager.start({sourceLocationId:'source',rideCard,discoveredLocationIds:['destination','return'],returnLocationId:'return'});
 manager.mounted();manager.cancel();
 assert.equal(rideCard.credits,3);
 assert.equal(manager.snapshot().phase,'idle');
});
test('last credit exposes only the designated return location',()=>{
 const {manager}=setup(),rideCard={valid:true,credits:1};
 manager.start({sourceLocationId:'source',rideCard,discoveredLocationIds:['destination','return'],returnLocationId:'return'});
 manager.mounted();
 assert.equal(manager.destinations().map(x=>x.id).join(','),'return');
 assert.throws(()=>manager.confirmDestination('destination'),/not currently available/);
});
test('invalid cards, inaccessible sources and out-of-order transitions are rejected',()=>{
 const {manager}=setup();
 assert.throws(()=>manager.start({sourceLocationId:'source',rideCard:{valid:true,credits:0}}),/valid ride card/);
 assert.throws(()=>manager.mounted(),/Invalid travel phase/);
 assert.throws(()=>manager.start({sourceLocationId:'destination',rideCard:card()}),/No authored scooter access/);
});
test('destination confirmation requires a real authored target entry point',()=>{
 const {manager,world}=setup();
 const source=world.get('source');
 source.connections[0].entryPointId='missing';
 manager.start({sourceLocationId:'source',rideCard:card(),discoveredLocationIds:['destination','return'],returnLocationId:'return'});
 manager.mounted();
 assert.throws(()=>manager.confirmDestination('destination'),/entry point is missing/);
});


test('last-credit return location must have an authored scooter connection',()=>{
 const {manager}=setup();
 const source=manager.world.get('source');
 source.connections=source.connections.map(connection=>connection.to==='return'?{...connection,travelMode:'walk'}:connection);
 assert.throws(()=>manager.start({sourceLocationId:'source',rideCard:{valid:true,credits:1},discoveredLocationIds:['return'],returnLocationId:'return'}),/reserved return destination is not connected/);
});
