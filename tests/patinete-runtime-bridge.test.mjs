import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const context={window:{}};
for(const file of ['scene-registry.js','world-registry.js','patinete-travel.js','travel-manager.js','patinete-navigation.js','patinete-runtime-bridge.js']){
 vm.runInNewContext(fs.readFileSync(new URL('../js/scene/'+file,import.meta.url),'utf8'),context);
}
const {SceneRegistry}=context.window.LSJSceneRegistry;
const {WorldRegistry}=context.window.LSJWorldRegistry;
const {TravelManager}=context.window.LSJTravelManager;
const {PatineteRuntimeBridge}=context.window.LSJPatineteRuntime;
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
 const rideCard={valid:true,credits:3};
 const navigation={opened:null,closed:0,open(data){this.opened=data;},close(){this.closed++;this.opened=null;}};
 const events=[];
 const bridge=new PatineteRuntimeBridge({travelManager:new TravelManager({worldRegistry:world,sceneRegistry:scenes}),navigation,
  onApproach:done=>events.push(['approach',done]),onMount:()=>events.push(['mounted']),
  onDeparture:payload=>events.push(['departure',payload]),onTransitScene:payload=>events.push(['transit',payload]),onSceneTransition:payload=>events.push(['transition',payload]),
  onArrival:payload=>events.push(['arrival',payload]),onDismount:payload=>events.push(['dismount',payload]),onComplete:result=>events.push(['complete',result]),onError:error=>events.push(['error',error.message])});
 return {bridge,navigation,events,rideCard};
}

function completeTransit(events){
 const first=events.filter(x=>x[0]==='transit')[0];
 assert.ok(first,'first transit scene should start');
 first[1].complete();
 const second=events.filter(x=>x[0]==='transit')[1];
 assert.ok(second,'second transit scene should start after first completes');
 assert.notEqual(first[1].stage.id,second[1].stage.id,'the two selected transit scenes must be distinct');
 second[1].complete();
}

test('bridge sequences injected approach, mount, selection, ride-out, scene transition, arrival and dismount',()=>{
 const {bridge,navigation,events,rideCard}=setup();
 bridge.start({sourceLocationId:'source',rideCard,discoveredLocationIds:['destination','return'],returnLocationId:'return'});
 assert.equal(bridge.travel.snapshot().phase,'approaching-scooter');
 events[0][1]();
 assert.equal(bridge.travel.snapshot().phase,'selecting-destination');
 assert.equal(navigation.opened.destinations.map(x=>x.id).join(','),'destination,return');
 bridge.confirm('destination');
 assert.equal(bridge.travel.snapshot().phase,'departing');
 assert.equal(navigation.closed,1);
 events.find(x=>x[0]==='departure')[1].complete();
 assert.equal(bridge.travel.snapshot().phase,'in-transit');
 completeTransit(events);
 events.find(x=>x[0]==='transition')[1].complete();
 assert.equal(bridge.travel.snapshot().phase,'dismounting');
 events.find(x=>x[0]==='arrival')[1].complete();
 assert.equal(bridge.travel.snapshot().phase,'dismounting');
 assert.equal(rideCard.credits,3);
 events.find(x=>x[0]==='dismount')[1].complete();
 assert.equal(bridge.travel.snapshot().phase,'idle');
 assert.equal(rideCard.credits,2);
 assert.equal(events.at(-2)[0],'dismount');
 assert.equal(events.at(-1)[0],'complete');
});
test('cancelling mounted destination selection closes navigation and consumes no credit',()=>{
 const {bridge,navigation,events,rideCard}=setup();
 bridge.start({sourceLocationId:'source',rideCard,discoveredLocationIds:['destination','return'],returnLocationId:'return'});
 events[0][1]();
 assert.equal(bridge.cancel(),true);
 assert.equal(navigation.closed,1);
 assert.equal(rideCard.credits,3);
 assert.equal(bridge.busy,false);
});
test('bridge rejects out-of-order callbacks and does not commit credits before dismount',()=>{
 const {bridge,events,rideCard}=setup();
 bridge.start({sourceLocationId:'source',rideCard,discoveredLocationIds:['destination','return'],returnLocationId:'return'});
 assert.throws(()=>bridge.departed(),/expected departing/);
 events[0][1]();
 bridge.confirm('destination');
 events.find(x=>x[0]==='departure')[1].complete();
 completeTransit(events);
 events.find(x=>x[0]==='transition')[1].complete();
 events.find(x=>x[0]==='arrival')[1].complete();
 assert.equal(rideCard.credits,3);
 assert.equal(events.at(-1)[0],'dismount');
});


test('same-scene development loop skips scene reload but still rides in, dismounts and commits once',()=>{
 const scenes=new SceneRegistry();
 const sameScene={id:'outside-juans-garden',name:'Outside Juan’s Garden',size:{width:960,height:540},
  background:{src:'placeholder.png'},
  walkable:[{points:[{x:0,y:0},{x:960,y:0},{x:960,y:540},{x:0,y:540}]}],
  entryPoints:[{id:'from-juans-garden',x:505,y:500,facing:'down'}],exits:[]};
 scenes.register(sameScene);
 const world=new WorldRegistry(scenes);
 world.registerLocation({id:'outside-juans-garden',sceneId:'outside-juans-garden',
  name:'Outside Juan’s Garden',environment:'outdoor',scooterAccess:true,
  connections:[{to:'outside-juans-garden',entryPointId:'from-juans-garden',travelMode:'scooter'}]});
 const navigation={opened:null,closed:0,open(data){this.opened=data;},close(){this.closed++;this.opened=null;}};
 const events=[];
 const rideCard={valid:true,credits:3};
 const bridge=new PatineteRuntimeBridge({travelManager:new TravelManager({worldRegistry:world,sceneRegistry:scenes}),navigation,
  onApproach:done=>events.push(['approach',done]),
  onDeparture:payload=>events.push(['departure',payload]),
  onTransitScene:payload=>events.push(['transit',payload]),
  onSceneTransition:payload=>events.push(['transition',payload]),
  onArrival:payload=>events.push(['arrival',payload]),
  onDismount:payload=>events.push(['dismount',payload]),
  onComplete:result=>events.push(['complete',result]),
  onError:error=>events.push(['error',error.message])});
 bridge.start({sourceLocationId:'outside-juans-garden',rideCard,discoveredLocationIds:['outside-juans-garden']});
 events.find(x=>x[0]==='approach')[1]();
 assert.equal(navigation.opened.destinations[0].id,'outside-juans-garden');
 bridge.confirm('outside-juans-garden');
 const plan=events.find(x=>x[0]==='departure')[1].plan;
 assert.equal(plan.sameScene,true);
 assert.equal(plan.requiresSceneReload,false);
 events.find(x=>x[0]==='departure')[1].complete();
 completeTransit(events);
 assert.equal(events.some(x=>x[0]==='transition'),false,'same-scene loop must not reload the scene');
 assert.equal(events.at(-1)[0],'arrival','ride-in/braking still runs after departure');
 assert.equal(rideCard.credits,3,'credit is not committed before dismount');
 events.find(x=>x[0]==='arrival')[1].complete();
 events.find(x=>x[0]==='dismount')[1].complete();
 assert.equal(rideCard.credits,2);
 assert.equal(events.at(-1)[0],'complete');
});

test('destination selection waits until the injected mount animation completes',()=>{
 const scenes=new SceneRegistry();
 const makeScene=id=>({id,name:id,size:{width:960,height:540},background:{src:'placeholder.png'},walkable:[{points:[{x:0,y:0},{x:960,y:0},{x:960,y:540},{x:0,y:540}]}],entryPoints:[{id:'arrival',x:180,y:492,facing:'right'}],exits:[]});
 scenes.register(makeScene('source'));scenes.register(makeScene('destination'));
 const world=new WorldRegistry(scenes);
 world.registerLocation({id:'source',sceneId:'source',name:'Source',environment:'outdoor',scooterAccess:true,connections:[{to:'destination',entryPointId:'arrival',travelMode:'scooter'}]});
 world.registerLocation({id:'destination',sceneId:'destination',name:'Destination',environment:'outdoor',scooterAccess:false});
 const navigation={opened:null,closed:0,open(data){this.opened=data;},close(){this.closed++;this.opened=null;}};
 let finishMount=null;
 const bridge=new PatineteRuntimeBridge({travelManager:new TravelManager({worldRegistry:world,sceneRegistry:scenes}),navigation,
  onApproach:done=>done(),onMountAnimation:({complete})=>{finishMount=complete;}});
 bridge.start({sourceLocationId:'source',rideCard:{valid:true,credits:2},discoveredLocationIds:['destination']});
 assert.equal(bridge.travel.snapshot().phase,'approaching-scooter');
 assert.equal(navigation.opened,null,'destination menu must not appear while Juan is mounting');
 assert.equal(typeof finishMount,'function');
 finishMount();
 assert.equal(bridge.travel.snapshot().phase,'selecting-destination');
 assert.ok(navigation.opened,'destination menu appears after mount animation completes');
});
