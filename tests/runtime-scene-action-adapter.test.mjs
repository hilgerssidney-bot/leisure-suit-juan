import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
const root=process.cwd();
const window={};
const context={window};
for(const file of ['js/scene/scene-registry.js','data/scenes/scenes.js','js/scene/runtime-scene-action-adapter.js']){
 vm.runInNewContext(fs.readFileSync(path.join(root,file),'utf8'),context);
}
const registry=new window.LSJSceneRegistry.SceneRegistry();
window.LSJSceneData.forEach(scene=>registry.register(scene));
const Adapter=window.LSJRuntimeSceneActionAdapter.RuntimeSceneActionAdapter;
test('canonical OPEN and CLOSE actions update the declared bedroom object state',()=>{
 const adapter=new Adapter({sceneRegistry:registry}),messages=[];
 const states={drawer:'closed',dresser:'closed',window:'open',shutters:'open',wardrobe:'closed',bedroomDoor:'closed'};
 const isOpen=(scene,key)=>states[key]==='open';
 const setOpen=(scene,key,value)=>{states[key]=value?'open':'closed';return states[key]==='open';};
 const execute=(id,hit,flags={})=>adapter.execute('bedroom',id,{hit,flags,isOpen,setOpen,say:m=>messages.push(m)});
 assert.equal(execute('open-bedside-drawer',{name:'Bedside drawer',stateKey:'drawer'}).changed,true);
 assert.equal(states.drawer,'open');
 assert.match(messages.at(-1),/NOT THE MINIBAR/);
 assert.equal(execute('open-bedside-drawer',{name:'Bedside drawer',stateKey:'drawer'}).unchanged,true);
 assert.equal(execute('close-scene-object',{name:'Window',stateKey:'window'}).changed,true);
 assert.equal(states.window,'closed');
 assert.equal(execute('open-scene-object',{name:'Dresser',stateKey:'dresser'}).changed,true);
 assert.equal(states.dresser,'open');
});
test('locked bedroom door action blocks without mutating state and opens with the required flag',()=>{
 const adapter=new Adapter({sceneRegistry:registry}),messages=[],states={bedroomDoor:'closed'};
 const isOpen=(scene,key)=>states[key]==='open';
 const setOpen=(scene,key,value)=>{states[key]=value?'open':'closed';};
 const run=flags=>adapter.execute('bedroom','open-bedroom-door',{hit:{name:'Bedroom door',stateKey:'bedroomDoor'},flags,isOpen,setOpen,say:m=>messages.push(m)});
 assert.equal(run({}).blocked,true);
 assert.equal(states.bedroomDoor,'closed');
 assert.match(messages.at(-1),/needs a key/);
 assert.equal(run({roomkey:true}).changed,true);
 assert.equal(states.bedroomDoor,'open');
});
test('state aliases ending in Open resolve to the underlying canonical state definition',()=>{
 const adapter=new Adapter({sceneRegistry:registry}),messages=[],states={bookcaseCabinet:'closed'};
 const result=adapter.execute('living-room','open-scene-object',{hit:{name:'Bookcase cupboard',stateKey:'bookcaseCabinetOpen'},isOpen:(s,k)=>states[k]==='open',setOpen:(s,k,v)=>{states[k]=v?'open':'closed';},say:m=>messages.push(m)});
 assert.equal(result.changed,true);
 assert.equal(states.bookcaseCabinet,'open');
});
test('canonical item action transitions to the authored destination and entry point',()=>{
 const adapter=new Adapter({sceneRegistry:registry}),messages=[],transitions=[];
 const result=adapter.execute('bedroom','bedroom-door-transition',{item:'Brass key',flags:{roomkey:true},say:m=>messages.push(m),transition:(sceneId,entryId)=>{transitions.push([sceneId,entryId]);return true;}});
 assert.equal(result.handled,true);
 assert.deepEqual(transitions,[['living-room','start']]);
 assert.match(messages[0],/swings open/);
});
test('canonical item action rejects the wrong item and preserves the locked response',()=>{
 const adapter=new Adapter({sceneRegistry:registry}),messages=[];
 const wrong=adapter.execute('bedroom','bedroom-door-transition',{item:'Orange',flags:{roomkey:true},say:m=>messages.push(m),transition:()=>true});
 assert.equal(wrong.handled,false);
 const locked=adapter.execute('bedroom','bedroom-door-transition',{item:'Brass key',flags:{},say:m=>messages.push(m),transition:()=>true});
 assert.equal(locked.blocked,true);
 assert.match(messages.at(-1),/unlock/);
});
test('unknown actions are safely left unhandled',()=>{
 const adapter=new Adapter({sceneRegistry:registry});
 assert.equal(adapter.execute('bedroom','missing-action',{say:()=>{}}).handled,false);
});

test('canonical item action rejects missing transition targets and scene definitions reject undeclared item actions',()=>{
 const adapter=new Adapter({sceneRegistry:registry});
 const result=adapter.execute('bedroom','bedroom-door-transition',{item:'Brass key',flags:{roomkey:true},say:()=>{},transition:()=>false});
 assert.equal(result.handled,false);
 const broken=JSON.parse(JSON.stringify(window.LSJSceneData.find(scene=>scene.id==='bedroom')));
 broken.hotspots.find(h=>h.id==='bedroom-door').itemActions['Brass key']='missing-item-action';
 assert.match(window.LSJSceneRegistry.SceneRegistry.validate(broken).join(' '),/references undeclared action missing-item-action/);
});

test('canonical pickup action adds inventory, score and puzzle flags exactly once',()=>{
 const adapter=new Adapter({sceneRegistry:registry}),messages=[],inventory=[],flags={};
 const pickup=adapter.execute('bedroom','pick-up-brass-key',{hit:{name:'Brass key'},flags,isOpen:()=>true,hasItem:item=>inventory.includes(item),addItem:item=>inventory.push(item),addScore:value=>{flags.score=(flags.score||0)+value;},setFlags:values=>Object.assign(flags,values),say:m=>messages.push(m)});
 assert.equal(pickup.pickedUp,true);assert.deepEqual(inventory,['Brass key']);assert.equal(flags.score,10);assert.equal(flags.roomkey,true);assert.equal(flags.keyTaken,true);
 const repeated=adapter.execute('bedroom','pick-up-brass-key',{hit:{name:'Brass key'},flags,isOpen:()=>true,hasItem:item=>inventory.includes(item),addItem:item=>inventory.push(item),say:m=>messages.push(m)});
 assert.equal(repeated.unchanged,true);assert.equal(inventory.length,1);
});
test('canonical pickup availability and state-aware LOOK descriptions use authored state metadata',()=>{
 const adapter=new Adapter({sceneRegistry:registry}),pickup=registry.get('bedroom').pickups[0];
 assert.equal(adapter.isPickupAvailable('bedroom',pickup,{flags:{},isOpen:()=>false}),false);assert.equal(adapter.isPickupAvailable('bedroom',pickup,{flags:{},isOpen:()=>true}),true);
 const drawer=registry.get('bedroom').hotspots.find(hit=>hit.id==='bedside-drawer');
 assert.match(adapter.describe('bedroom',drawer,{isOpen:()=>true}),/drawer is open/);assert.match(adapter.describe('bedroom',drawer,{isOpen:()=>false}),/drawer is closed/);
});


test('Ferri hardware-store pickups enter inventory once and stockroom door toggles state',()=>{
 const adapter=new Adapter({sceneRegistry:registry}),messages=[],inventory=[],flags={ferriJoseDistractionUsed:true};
 const isOpen=(scene,key)=>flags[key]==='open';
 const setOpen=(scene,key,value)=>{flags[key]=value?'open':'closed';return value;};
 const pick=adapter.execute('ferri-interior','pickup-ferri-wrench',{hit:{name:'Adjustable wrench'},flags,isOpen,setOpen,isActorAway:()=>true,hasItem:item=>inventory.includes(item),addItem:item=>inventory.push(item),addScore:()=>{},setFlags:values=>Object.assign(flags,values),say:m=>messages.push(m)});
 assert.equal(pick.pickedUp,true);
 assert.deepEqual(inventory,['Adjustable Wrench']);
 assert.equal(flags.ferriWrenchTaken,true);
 const repeated=adapter.execute('ferri-interior','pickup-ferri-wrench',{hit:{name:'Adjustable wrench'},flags,isOpen,setOpen,hasItem:item=>inventory.includes(item),addItem:item=>inventory.push(item),say:m=>messages.push(m)});
 assert.equal(repeated.blocked,true);
 assert.equal(inventory.length,1);
 const opened=adapter.execute('ferri-interior','open-stockroom-door',{hit:{name:'Stockroom door',stateKey:'stockroomDoor'},flags,isOpen,setOpen,say:m=>messages.push(m)});
 assert.equal(opened.changed,true);assert.equal(flags.stockroomDoor,'open');
 const closed=adapter.execute('ferri-interior','close-stockroom-door',{hit:{name:'Stockroom door',stateKey:'stockroomDoor'},flags,isOpen,setOpen,say:m=>messages.push(m)});
 assert.equal(closed.changed,true);assert.equal(flags.stockroomDoor,'closed');
});


test('Ferri distraction randomly selects one of ten fake tools and persists the one-shot flag',()=>{
 const scene=registry.get('ferri-interior'),action=scene.actions['fake-request-jose'];
 assert.equal(action.randomRequests.length,10);
 const chosen=[];
 for(let index=0;index<10;index++){
  const adapter=new Adapter({sceneRegistry:registry,random:()=>index/10}),messages=[],flags={};
  const result=adapter.execute('ferri-interior','fake-request-jose',{flags,setFlags:values=>Object.assign(flags,values),setOpen:()=>{},runActorSequence:sequence=>{chosen.push(sequence.waitMs);return true;},say:message=>messages.push(message)});
  assert.equal(result.handled,true);
  assert.equal(flags.ferriJoseDistractionUsed,true);
  assert.equal(flags.ferriStockroomDoorOpen,true);
  assert.match(messages[0],/Juan:/);
  assert.ok(result.request);
 }
 assert.deepEqual(chosen,Array(10).fill(5000));
 assert.equal(new Set(action.randomRequests.map(request=>request.tool)).size,10);
});


test('Ferri fake-request distraction cannot be triggered twice after its persistent flag is set',()=>{
 const adapter=new Adapter({sceneRegistry:registry,random:()=>0}),messages=[];
 const flags={ferriToolAttempted:true};
 let started=0;
 const result=adapter.execute('ferri-interior','fake-request-jose',{flags,runActorSequence:()=>{started++;return true;},say:m=>messages.push(m)});
 assert.equal(result.blocked,true);
 assert.equal(result.blockedByFlag,'ferriToolAttempted');
 assert.equal(started,0);
 assert.match(messages[0],/No time for another trip to the stockroom/);
});


test('José refuses another stockroom request once Juan has taken Ferri merchandise',()=>{
 const adapter=new Adapter({sceneRegistry:registry,random:()=>0}),messages=[];
 const flags={ferriToolAttempted:true};
 let started=0;
 const result=adapter.execute('ferri-interior','fake-request-jose',{flags,runActorSequence:()=>{started++;return true;},say:m=>messages.push(m)});
 assert.equal(result.blocked,true);
 assert.equal(result.blockedByFlag,'ferriToolAttempted');
 assert.equal(started,0);
 assert.match(messages[0],/No time for another trip to the stockroom/);
});

test('Ferri merchandise cannot be stolen after José returns, even though the distraction flag remains set',()=>{
 const adapter=new Adapter({sceneRegistry:registry}),messages=[],inventory=[],flags={ferriJoseDistractionUsed:true};
 const result=adapter.execute('ferri-interior','pickup-ferri-wrench',{hit:{name:'Adjustable wrench'},flags,isActorAway:()=>false,hasItem:item=>inventory.includes(item),addItem:item=>inventory.push(item),setFlags:values=>Object.assign(flags,values),say:m=>messages.push(m)});
 assert.equal(result.blocked,true);assert.equal(result.reason,'actor-not-away');assert.deepEqual(inventory,[]);assert.equal(flags.ferriWrenchTaken,undefined);
});
test('Ferri merchandise can only be stolen during José hidden stockroom wait',()=>{
 const adapter=new Adapter({sceneRegistry:registry}),messages=[],inventory=[],flags={ferriJoseDistractionUsed:true};
 const result=adapter.execute('ferri-interior','pickup-ferri-wrench',{hit:{name:'Adjustable wrench'},flags,isActorAway:()=>true,hasItem:item=>inventory.includes(item),addItem:item=>inventory.push(item),setFlags:values=>Object.assign(flags,values),say:m=>messages.push(m)});
 assert.equal(result.pickedUp,true);assert.deepEqual(inventory,['Adjustable Wrench']);
});

test('José can make another stockroom search if Juan has not stolen merchandise',()=>{
 const adapter=new Adapter({sceneRegistry:registry,random:()=>0}),flags={ferriJoseDistractionUsed:true},messages=[];let trips=0;
 const result=adapter.execute('ferri-interior','fake-request-jose',{flags,setFlags:values=>Object.assign(flags,values),runActorSequence:()=>{trips++;return true;},say:m=>messages.push(m)});
 assert.equal(result.type,'actor-sequence');assert.equal(trips,1);assert.equal(result.request,'Left-handed Phillips screwdriver');
});
