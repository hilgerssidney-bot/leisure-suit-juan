import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const store=new Map();
const context={window:{document:{createElement:()=>({})},localStorage:{getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,v)}}};
vm.runInNewContext(fs.readFileSync(new URL('../js/scene/scene-travel-editor.js',import.meta.url),'utf8'),context);
const validate=context.window.LSJSceneTravelEditor.validate;
test('world location metadata validates indoor/outdoor identity and optional map coordinates',()=>{
 assert.equal(validate({worldLocation:{id:'bar',name:'Bar',environment:'outdoor',scooterAccess:false}}).length,0);
 assert.match(validate({worldLocation:{id:'',name:'',environment:'outside',map:{x:120,y:-1}}}).join(' '),/ID is required/);
});
test('scooter departure access requires an outdoor scene and an authored physical scooter',()=>{
 const scene={worldLocation:{id:'bar',name:'Bar',environment:'indoor',scooterAccess:true},scooter:null};
 assert.match(validate(scene).join(' '),/outdoor scene with a physically present scooter/);
});
test('present scooter requires stable ID, placement and approach coordinates',()=>{
 const scene={worldLocation:{id:'bar',name:'Bar',environment:'outdoor',scooterAccess:false},scooter:{present:true,id:'',position:{x:2},approach:null}};
 const errors=validate(scene).join(' ');
 assert.match(errors,/stable object ID/);assert.match(errors,/position point/);assert.match(errors,/approach point/);
});
test('scooter-enabled outdoor location with authored placement validates',()=>{
 const scene={worldLocation:{id:'bar',name:'Bar',environment:'outdoor',scooterAccess:true,map:{x:25,y:60}},scooter:{id:'bar-patinete',present:true,position:{x:500,y:420},approach:{x:450,y:430}}};
 assert.equal(validate(scene).length,0);
});
