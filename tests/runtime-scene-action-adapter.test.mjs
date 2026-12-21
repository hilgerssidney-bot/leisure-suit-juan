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
