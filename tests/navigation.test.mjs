import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const context={window:{}};
vm.runInNewContext(fs.readFileSync(new URL('../js/scene/scene-registry.js',import.meta.url),'utf8'),context);
vm.runInNewContext(fs.readFileSync(new URL('../js/scene/navigation.js',import.meta.url),'utf8'),context);
const {SceneNavigator}=context.window.LSJNavigation;
const pointInPolygonForTest=(p,points)=>{let inside=false;for(let i=0,j=points.length-1;i<points.length;j=i++){const a=points[i],b=points[j];if(((a.y>p.y)!==(b.y>p.y))&&(p.x<(b.x-a.x)*(p.y-a.y)/(b.y-a.y)+a.x))inside=!inside;}return inside;};
const scene={size:{width:200,height:200},walkable:[{points:[{x:0,y:0},{x:200,y:0},{x:200,y:200},{x:0,y:200}]}],obstacles:[{points:[{x:90,y:50},{x:110,y:50},{x:110,y:150},{x:90,y:150}]}]};

test('walkability uses the supplied actor-specific collision radius',()=>{
 const navigator=new SceneNavigator({cellSize:10,actorRadius:5});
 assert.equal(navigator.isWalkable(scene,{x:80,y:100},5),true);
 assert.equal(navigator.isWalkable(scene,{x:80,y:100},15),false);
});

test('A-star keeps the larger actor radius clear of obstacle edges',()=>{
 const navigator=new SceneNavigator({cellSize:10,actorRadius:5});
 const path=navigator.findPath(scene,{x:50,y:100},{x:150,y:100},{actorRadius:15});
 assert.ok(path.length>0);
 assert.ok(path.every(point=>navigator.isWalkable(scene,point,15)));
});

test('walkability mask takes precedence over broad fallback polygons',()=>{
 const navigator=new SceneNavigator({cellSize:10,actorRadius:0,walkableThreshold:128});
 const pixels=new Uint8ClampedArray(4*4*4);
 for(let i=0;i<16;i++){pixels[i*4]=255;pixels[i*4+1]=255;pixels[i*4+2]=255;pixels[i*4+3]=255;}
 // The right half is blocked (black), while the polygon fallback claims the whole scene.
 for(let y=0;y<4;y++)for(let x=2;x<4;x++){const i=(y*4+x)*4;pixels[i]=pixels[i+1]=pixels[i+2]=0;}
 navigator.setWalkabilityMask('mask-scene',{width:4,height:4,data:pixels});
 const masked={id:'mask-scene',size:{width:40,height:40},walkable:[{points:[{x:0,y:0},{x:40,y:0},{x:40,y:40},{x:0,y:40}]}],obstacles:[]};
 assert.equal(navigator.isWalkable(masked,{x:10,y:20},0),true);
 assert.equal(navigator.isWalkable(masked,{x:30,y:20},0),false);
 // Even a bright mask pixel cannot turn a wall outside the authored floor polygon into a walking surface.
 assert.equal(navigator.isWalkable({...masked,walkable:[{points:[{x:0,y:30},{x:40,y:30},{x:40,y:40},{x:0,y:40}]}]},{x:10,y:10},0),false);
 const nearest=navigator.findNearestWalkable({...masked,walkable:[{points:[{x:0,y:30},{x:40,y:30},{x:40,y:40},{x:0,y:40}]}]},{x:10,y:10},{actorRadius:0});
 assert.ok(nearest&&nearest.y>=30);
});
test('transparent mask pixels are blocked and scenes without masks retain polygon fallback',()=>{
 const navigator=new SceneNavigator({actorRadius:0});
 const pixels=new Uint8ClampedArray(4*4*4).fill(255);pixels[(1*4+1)*4+3]=0;
 navigator.setWalkabilityMask('alpha-scene',{width:4,height:4,data:pixels});
 const scene={id:'alpha-scene',size:{width:40,height:40},walkable:[{points:[{x:0,y:0},{x:40,y:0},{x:40,y:40},{x:0,y:40}]}],obstacles:[]};
 assert.equal(navigator.isWalkable(scene,{x:15,y:15},0),false);
 assert.equal(navigator.isWalkable({...scene,id:'fallback-scene'},{x:15,y:15},0),true);
});

test('Bedroom bedside table is a hard navigation obstacle',async()=>{
 const fs=await import('node:fs');
 const vm=await import('node:vm');
 const sceneContext={window:{}};
 vm.runInNewContext(fs.readFileSync(new URL('../js/scene/scene-registry.js',import.meta.url),'utf8'),sceneContext);
 const dataContext={window:sceneContext.window};
 vm.runInNewContext(fs.readFileSync(new URL('../data/scenes/scenes.js',import.meta.url),'utf8'),dataContext);
 const bedroom=dataContext.window.LSJSceneData.find(item=>item.id==='bedroom');
 assert.ok(bedroom.obstacles.some(item=>item.id==='bedside-table-footprint'));
 const navigator=new SceneNavigator({cellSize:10,actorRadius:12});
 assert.equal(navigator.isWalkable(bedroom,{x:62,y:450},12),false);
 assert.equal(navigator.isWalkable(bedroom,{x:62,y:510},12),false);
 const path=navigator.findPath(bedroom,{x:500,y:500},{x:62,y:450});
 assert.ok(path.length>0);
 assert.ok(path.every(point=>navigator.isWalkable(bedroom,point,12)));
});

test('Outside Garden high clicks resolve to street floor, never the wall',async()=>{
 const fs=await import('node:fs');
 const vm=await import('node:vm');
 const registryContext={window:{}};
 vm.runInNewContext(fs.readFileSync(new URL('../js/scene/scene-registry.js',import.meta.url),'utf8'),registryContext);
 const dataContext={window:registryContext.window};
 vm.runInNewContext(fs.readFileSync(new URL('../data/scenes/scenes.js',import.meta.url),'utf8'),dataContext);
 const outside=dataContext.window.LSJSceneData.find(item=>item.id==='outside-juans-garden');
 const navigator=new SceneNavigator({cellSize:12,actorRadius:12});
 assert.equal(navigator.isWalkable(outside,{x:480,y:350},12),false);
 assert.equal(navigator.isWalkable(outside,{x:480,y:385},12),false);
 const safe=navigator.findNearestWalkable(outside,{x:480,y:120},{actorRadius:12});
 assert.ok(safe&&safe.y>=397);
 const path=navigator.findPath(outside,{x:505,y:500},{x:480,y:120},{actorRadius:12});
 assert.ok(path.length>0);
 assert.ok(path.every(point=>navigator.isWalkable(outside,point,12)));
});

test('Ferri entrance approach stops at the authored doorway threshold',async()=>{
 const fs=await import('node:fs');const vm=await import('node:vm');
 const registryContext={window:{}};
 vm.runInNewContext(fs.readFileSync(new URL('../js/scene/scene-registry.js',import.meta.url),'utf8'),registryContext);
 const dataContext={window:registryContext.window};
 vm.runInNewContext(fs.readFileSync(new URL('../data/scenes/scenes.js',import.meta.url),'utf8'),dataContext);
 const ferri=dataContext.window.LSJSceneData.find(item=>item.id==='ferri-exterior');
 const door=ferri.exits.find(exit=>exit.id==='exit-ferri-interior');
 const threshold={x:door.bounds.x+door.bounds.width/2,y:door.bounds.y+door.bounds.height+22};
 assert.deepEqual(threshold,{x:685,y:447});
 assert.deepEqual([door.bounds.x,door.bounds.y,door.bounds.width,door.bounds.height],[480,135,410,290]);
 const entry=ferri.entryPoints.find(point=>point.id==='from-interior');
 assert.deepEqual([entry.x,entry.y,entry.facing],[690,455,'up']);
 assert.ok(entry.x>=door.bounds.x&&entry.x<=door.bounds.x+door.bounds.width,'return entry is horizontally in front of the double doors');
 const navigator=new SceneNavigator({cellSize:12,actorRadius:12});
 const approach=navigator.findNearestWalkable(ferri,threshold,{actorRadius:12});
 assert.ok(Math.abs(approach.x-entry.x)<=18&&Math.abs(approach.y-entry.y)<=18,'walkable doorway approach is close to the authored return entry');
 const objectApproach=ferri.objects.find(item=>item.id==='ferri-entrance').interactionPoints[0];
 const hotspotApproach=ferri.hotspots.find(item=>item.id==='ferri-entrance').approach[0];
 assert.deepEqual([objectApproach.x,objectApproach.y],[650,455]);
 assert.deepEqual([hotspotApproach.x,hotspotApproach.y],[650,455]);
 assert.equal(navigator.isWalkable(ferri,approach,12),true);
 assert.equal(navigator.isWalkable(ferri,{x:480,y:390},12),false,'storefront display is not a walking surface');
 assert.equal(navigator.isWalkable(ferri,entry,12),true,'Juan returns on the pavement directly in front of Ferri doors');
 const highClick=navigator.findNearestWalkable(ferri,{x:480,y:120},{actorRadius:12});
 assert.ok(highClick&&highClick.y>=442,'a high wall click must resolve only to the actual forecourt');
 const highClickPath=navigator.findPath(ferri,{x:505,y:500},{x:480,y:120},{actorRadius:12});
 assert.ok(highClickPath.length>0);
 assert.ok(highClickPath.every(point=>navigator.isWalkable(ferri,point,12)));
 const path=navigator.findPath(ferri,{x:ferri.scooter.approach.x-55,y:ferri.scooter.approach.y},approach,{actorRadius:12});
 assert.ok(path.length>0);
 assert.equal(path[path.length-1].x,approach.x);assert.equal(path[path.length-1].y,approach.y);
 assert.ok(path.every(point=>navigator.isWalkable(ferri,point,12)));
});
test('Garden path keeps the full actor footprint outside flowerbed and walls',async()=>{
 const fs=await import('node:fs');const vm=await import('node:vm');
 const registryContext={window:{}};
 vm.runInNewContext(fs.readFileSync(new URL('../js/scene/scene-registry.js',import.meta.url),'utf8'),registryContext);
 const dataContext={window:registryContext.window};
 vm.runInNewContext(fs.readFileSync(new URL('../data/scenes/scenes.js',import.meta.url),'utf8'),dataContext);
 const garden=dataContext.window.LSJSceneData.find(item=>item.id==='juans-garden');
 const navigator=new SceneNavigator({cellSize:12,actorRadius:12});
 const path=navigator.findPath(garden,{x:480,y:500},{x:480,y:200},{actorRadius:12});
 assert.ok(path.length>0);
 assert.ok(path.every(point=>navigator.isWalkable(garden,point,12)));
 assert.equal(navigator.isWalkable(garden,{x:480,y:350},12),false);
 assert.equal(navigator.isWalkable(garden,{x:35,y:250},12),false);
});



test('Ferri Interior entrance and stockroom approaches are reachable without crossing fixtures',async()=>{
 const fs=await import('node:fs');const vm=await import('node:vm');
 const registryContext={window:{}};
 vm.runInNewContext(fs.readFileSync(new URL('../js/scene/scene-registry.js',import.meta.url),'utf8'),registryContext);
 const dataContext={window:registryContext.window};
 vm.runInNewContext(fs.readFileSync(new URL('../data/scenes/scenes.js',import.meta.url),'utf8'),dataContext);
 const ferri=dataContext.window.LSJSceneData.find(item=>item.id==='ferri-interior');
 const navigator=new SceneNavigator({cellSize:12,actorRadius:12});
 const entry=ferri.entryPoints[0];
 for(const target of [{x:228,y:444},{x:696,y:420},{x:480,y:432},{x:756,y:432}]){
  const path=navigator.findPath(ferri,entry,target,{actorRadius:12});
  assert.ok(path.length>0,'Juan can reach '+target.x+','+target.y);
  assert.ok(path.every(point=>navigator.isWalkable(ferri,point,12)),'route stays on the shop floor');
 }
 assert.equal(navigator.isWalkable(ferri,{x:430,y:350},12),false,'counter front remains solid');
 assert.equal(navigator.isWalkable(ferri,{x:850,y:350},12),false,'right shelving remains solid');
});
