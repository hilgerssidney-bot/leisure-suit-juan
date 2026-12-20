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
  onDeparture:payload=>events.push(['departure',payload]),onSceneTransition:payload=>events.push(['transition',payload]),
  onArrival:payload=>events.push(['arrival',payload]),onDismount:payload=>events.push(['dismount',payload]),onComplete:result=>events.push(['complete',result]),onError:error=>events.push(['error',error.message])});
 return {bridge,navigation,events,rideCard};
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
 events.find(x=>x[0]==='transition')[1].complete();
 events.find(x=>x[0]==='arrival')[1].complete();
 assert.equal(rideCard.credits,3);
 assert.equal(events.at(-1)[0],'dismount');
});
