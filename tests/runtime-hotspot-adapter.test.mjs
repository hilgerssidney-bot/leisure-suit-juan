import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
const root=process.cwd();
const window={};
vm.runInNewContext(fs.readFileSync(path.join(root,'js/scene/runtime-hotspot-adapter.js'),'utf8'),{window});
vm.runInNewContext(fs.readFileSync(path.join(root,'data/scenes/scenes.js'),'utf8'),{window});
const scenes=window.LSJSceneData;
const adapter=window.LSJRuntimeHotspotAdapter;
test('canonical hotspot geometry replaces mapped legacy geometry without losing handlers',()=>{
 const bedroom=scenes.find(s=>s.id==='bedroom');
 const handler=()=> 'kept';
 const legacy=[{name:'Bedroom door',x:0,y:40,w:55,h:350,look:'old',use:handler},{name:'Bed',x:620,y:285,w:250,h:145,look:'legacy bed'}];
 const result=adapter.buildRuntimeHotspots('bedroom',bedroom,legacy);
 assert.deepEqual([result[0].x,result[0].y,result[0].w,result[0].h],[845,35,115,335]);
 assert.equal(result[0].canonicalId,'bedroom-door');
 assert.equal(result[0].look,bedroom.hotspots.find(h=>h.id==='bedroom-door').look);
 assert.equal(result[0].use,handler);
 assert.equal(result[0].source,'scene-registry');
 assert.equal(result[0].actions.USE,'bedroom-door-transition');
 assert.deepEqual([result[1].x,result[1].y,result[1].w,result[1].h],[0,175,420,285]);
 assert.equal(result[1].canonicalId,'bed');
 assert.equal(result[1].source,'scene-registry');
});
test('all mapped Bedroom and El Pirata runtime targets resolve explicitly',()=>{
 for(const [sceneId,names] of [['bedroom',['Bedside table','Bedroom door','Window','Dresser','Wardrobe','Bed','Bedside drawer','Bedroom chair','Bedroom carpet','Balcony shutters','Potted plant']],['el-pirata',['Barman','Bar door','Menu board','Counter','Bar stools','Wall mirror','Framed photograph','Tapas poster','Cafe table','Cafe chairs','Floor tiles','Terrace plants']]]){
  const scene=scenes.find(s=>s.id===sceneId);
  const legacy=names.map(name=>({name,x:1,y:2,w:3,h:4,look:'legacy'}));
  const result=adapter.buildRuntimeHotspots(sceneId,scene,legacy);
  assert.equal(result.length,names.length);
  assert.ok(result.every(h=>h.source==='scene-registry'&&h.canonicalId));
 }
});
test('rejects mismatched scene definitions and stale canonical mappings',()=>{
 const bedroom=scenes.find(s=>s.id==='bedroom');
 assert.throws(()=>adapter.buildRuntimeHotspots('el-pirata',bedroom,[]),/matching canonical/);
 const broken={...bedroom,hotspots:bedroom.hotspots.filter(h=>h.id!=='bedroom-door')};
 assert.throws(()=>adapter.buildRuntimeHotspots('bedroom',broken,[{name:'Bedroom door'}]),/missing canonical hotspot/);
});

test('canonical action IDs survive runtime hotspot adaptation',()=>{
 const bedroom=scenes.find(s=>s.id==='bedroom');
 const pirata=scenes.find(s=>s.id==='el-pirata');
 const door=adapter.buildRuntimeHotspots('bedroom',bedroom,[{name:'Bedroom door'}])[0];
 const drawer=adapter.buildRuntimeHotspots('bedroom',bedroom,[{name:'Bedside drawer'}])[0];
 const barman=adapter.buildRuntimeHotspots('el-pirata',pirata,[{name:'Barman'}])[0];
 const barDoor=adapter.buildRuntimeHotspots('el-pirata',pirata,[{name:'Bar door'}])[0];
 assert.equal(door.actions.USE,'bedroom-door-transition');
 assert.equal(drawer.actions.OPEN,'open-bedside-drawer');
 assert.equal(drawer.actions.PULL,'open-bedside-drawer');
 assert.equal(barman.actions.TALK,'barman-dialogue');
 assert.equal(barDoor.actions.USE,'bar-door-transition');
});
