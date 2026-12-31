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
test('rejects mismatched scene definitions and stale canonical mappings',()=>{
 const bedroom=scenes.find(s=>s.id==='bedroom');
 const broken={...bedroom,hotspots:bedroom.hotspots.filter(h=>h.id!=='bedroom-door')};
 assert.throws(()=>adapter.buildRuntimeHotspots('bedroom',broken,[{name:'Bedroom door'}]),/missing canonical hotspot/);
});

test('canonical action IDs survive runtime hotspot adaptation',()=>{
 const bedroom=scenes.find(s=>s.id==='bedroom');
 const door=adapter.buildRuntimeHotspots('bedroom',bedroom,[{name:'Bedroom door'}])[0];
 const drawer=adapter.buildRuntimeHotspots('bedroom',bedroom,[{name:'Bedside drawer'}])[0];
 assert.equal(door.actions.USE,'bedroom-door-transition');
 assert.equal(door.itemActions['Brass key'],'bedroom-door-transition');
 assert.equal(drawer.actions.OPEN,'open-bedside-drawer');
 assert.equal(drawer.actions.PULL,'open-bedside-drawer');
});

test('runtime consumes canonical hotspots for every registered scene',()=>{
 for(const scene of scenes){
  const result=adapter.buildRuntimeHotspots(scene.id,scene);
  assert.equal(result.length,scene.hotspots.length+(scene.scooter?.present&&!scene.hotspots.some(h=>h.id===scene.scooter.id||/patinet{1,2}e/i.test(h.name||''))?1:0),scene.id);
  result.forEach((hotspot,index)=>{
   const source=scene.hotspots[index];
   assert.equal(hotspot.canonicalId,source.id);
   assert.deepEqual([hotspot.x,hotspot.y,hotspot.w,hotspot.h],[source.bounds.x,source.bounds.y,source.bounds.width,source.bounds.height]);
   assert.equal(hotspot.look,source.look);
   assert.equal(JSON.stringify(hotspot.verbs),JSON.stringify(source.verbs));
  });
 }
});


test('runtime hit testing respects canonical sub-regions and smallest-target priority',()=>{
 const bedroom=scenes.find(s=>s.id==='bedroom');
 const hotspots=adapter.buildRuntimeHotspots('bedroom',bedroom);
 const shutters=hotspots.find(h=>h.id==='balcony-shutters');
 assert.deepEqual(JSON.parse(JSON.stringify(shutters.regions)),[{x:185,y:18,w:52,h:230},{x:415,y:18,w:55,h:230}]);
 assert.equal(adapter.hitTest(hotspots,210,100).id,'balcony-shutters','left shutter region should be interactive');
 assert.equal(adapter.hitTest(hotspots,440,100).id,'balcony-shutters','right shutter region should be interactive');
 assert.equal(adapter.hitTest(hotspots,300,100).id,'window','the empty centre of the shutter bounding box must not intercept the window');
 assert.equal(adapter.hitTest(hotspots,970,530),null,'points outside all authored hotspot geometry must miss');
});

test('runtime hit testing prefers the smallest overlapping canonical hotspot',()=>{
 const hotspots=[
  {id:'parent',x:0,y:0,w:100,h:100},
  {id:'child',x:20,y:20,w:20,h:20}
 ];
 assert.equal(adapter.hitTest(hotspots,25,25).id,'child');
 assert.equal(adapter.hitTest(hotspots,5,5).id,'parent');
});


test('runtime approach resolution prefers Scene Lab-authored points and uses geometry only as a generic fallback',()=>{
 const bedroom=scenes.find(s=>s.id==='bedroom');
 const hotspots=adapter.buildRuntimeHotspots('bedroom',bedroom);
 const door=hotspots.find(h=>h.id==='bedroom-door');
 assert.deepEqual(JSON.parse(JSON.stringify(adapter.approachPoints(door))),[{x:780,y:470},{x:780,y:510}]);
 const key=bedroom.pickups.find(item=>item.id==='brass-key');
 assert.deepEqual(JSON.parse(JSON.stringify(adapter.approachPoints({x:key.position.x,y:key.position.y,w:key.size.width,h:key.size.height,approach:key.approach}))),[{x:185,y:470},{x:190,y:505}]);
 const generic=adapter.approachPoints({x:10,y:20,w:30,h:40});
 assert.deepEqual(JSON.parse(JSON.stringify(generic)),[{x:-14,y:40},{x:64,y:40},{x:25,y:-4},{x:25,y:84}]);
 assert.equal(adapter.approachPoints({name:'Actor without authored bounds'}).length,0);
});

test('departed character hotspots can be excluded while other scene hotspots remain active',()=>{
 const garden=scenes.find(s=>s.id==='outside-juans-garden');
 const hotspots=adapter.buildRuntimeHotspots('outside-juans-garden',garden);
 const sergio=hotspots.find(h=>h.id==='sergio');
 assert.ok(sergio,'Garden must retain Sergio hotspot in canonical scene data');
 assert.equal(adapter.hitTest(hotspots,675,400).id,'sergio');
 assert.equal(adapter.hitTest(hotspots,675,400,{excludeIds:['sergio']}),null,'departed Sergio must no longer intercept clicks');
 const other=hotspots.find(h=>h.id!=='sergio'&&h.x<=675&&h.x+h.w>=675&&h.y<=400&&h.y+h.h>=400);
 if(other)assert.equal(adapter.hitTest(hotspots,675,400,{excludeIds:['sergio']})?.id,other.id);
});

test('published Exit Editor rectangles become the exact clickable hotspot geometry',()=>{
 const interior=scenes.find(s=>s.id==='ferri-interior');
 const published=JSON.parse(JSON.stringify(interior));
 published.exits.find(exit=>exit.id==='exit-ferri-exterior').bounds={x:20,y:105,width:118,height:286};
 const hotspots=adapter.buildRuntimeHotspots('ferri-interior',published,undefined,{syncExitBounds:true});
 const doorway=hotspots.find(h=>h.id==='ferri-interior-exit');
 assert.deepEqual([doorway.x,doorway.y,doorway.w,doorway.h],[20,105,118,286]);
 assert.equal(adapter.hitTest(hotspots,80,200).id,'ferri-interior-exit');
});

test('canonical fallback does not override hotspot geometry with unpublished exit drafts',()=>{
 const interior=scenes.find(s=>s.id==='ferri-interior');
 const unpublished=JSON.parse(JSON.stringify(interior));
 unpublished.exits.find(exit=>exit.id==='exit-ferri-exterior').bounds={x:145,y:105,width:118,height:286};
 const hotspots=adapter.buildRuntimeHotspots('ferri-interior',unpublished);
 const doorway=hotspots.find(h=>h.id==='ferri-interior-exit');
 assert.deepEqual([doorway.x,doorway.y,doorway.w,doorway.h],[0,95,158,320]);
});


test('published exit remains clickable when its authored rectangle no longer overlaps a legacy hotspot',()=>{
 const interior=scenes.find(s=>s.id==='ferri-interior');
 const published=JSON.parse(JSON.stringify(interior));
 published.exits.find(exit=>exit.id==='exit-ferri-exterior').bounds={x:330,y:90,width:95,height:230};
 const hotspots=adapter.buildRuntimeHotspots('ferri-interior',published,undefined,{syncExitBounds:true});
 const exitHotspot=hotspots.find(h=>h.id==='authored-exit-ferri-exterior');
 assert.ok(exitHotspot,'an independent actionable hotspot must be generated from the exit rectangle');
 assert.deepEqual([exitHotspot.x,exitHotspot.y,exitHotspot.w,exitHotspot.h],[330,90,95,230]);
 assert.deepEqual(JSON.parse(JSON.stringify(exitHotspot.verbs)),['LOOK','USE']);
 assert.equal(adapter.hitTest(hotspots,410,100).id,'authored-exit-ferri-exterior');
 assert.equal(adapter.hitTest(hotspots,70,180).id,'ferri-interior-exit','the canonical doorway remains a separate target');
});

test('bedroom door hotspot retains explicit key-use and OPEN action metadata',()=>{
 const bedroom=scenes.find(s=>s.id==='bedroom');
 const door=adapter.buildRuntimeHotspots('bedroom',bedroom).find(h=>h.id==='bedroom-door');
 assert.equal(door.actions.OPEN,'open-bedroom-door');
 assert.equal(door.itemActions['Brass key'],'bedroom-door-transition');
 assert.deepEqual(JSON.parse(JSON.stringify(door.approach)),[{x:780,y:470},{x:780,y:510}]);
});

test('a physically present scooter automatically creates a canonical clickable hotspot without a manual hotspot',()=>{
 const cerveceria=scenes.find(s=>s.id==='cerveceria-101-exterior');
 const noManualHotspot={...cerveceria,hotspots:cerveceria.hotspots.filter(h=>h.id!==cerveceria.scooter.id)};
 const hotspots=adapter.buildRuntimeHotspots('cerveceria-101-exterior',noManualHotspot);
 const scooter=hotspots.find(h=>h.id==='rental-patinete');
 assert.ok(scooter,'scooter hotspot is generated from scooter data');
 assert.equal(scooter.source,'scene-scooter');
 assert.equal(scooter.canonicalId,'rental-patinete');
 assert.deepEqual([scooter.x,scooter.y,scooter.w,scooter.h],[685,350,300,170]);
 assert.deepEqual(JSON.parse(JSON.stringify(scooter.approach)),[{x:790,y:470},{x:890,y:475}]);
 assert.deepEqual(JSON.parse(JSON.stringify(scooter.verbs)),['LOOK','USE']);
 assert.equal(adapter.hitTest(hotspots,835,465).id,'rental-patinete');
});
test('a scene without a physically present scooter does not get a generated scooter hotspot',()=>{
 const cerveceria=scenes.find(s=>s.id==='cerveceria-101-exterior');
 const noScooter={...cerveceria,scooter:{...cerveceria.scooter,present:false},hotspots:cerveceria.hotspots.filter(h=>h.id!==cerveceria.scooter.id)};
 const hotspots=adapter.buildRuntimeHotspots('cerveceria-101-exterior',noScooter);
 assert.equal(hotspots.some(h=>h.id==='rental-patinete'),false);
});
