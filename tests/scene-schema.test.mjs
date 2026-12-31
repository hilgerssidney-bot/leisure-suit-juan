import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const context={window:{}};
vm.runInNewContext(fs.readFileSync(new URL('../js/scene/scene-registry.js',import.meta.url),'utf8'),context);
vm.runInNewContext(fs.readFileSync(new URL('../data/scenes/scenes.js',import.meta.url),'utf8'),context);
vm.runInNewContext(fs.readFileSync(new URL('../js/scene/navigation.js',import.meta.url),'utf8'),context);
const {SceneRegistry}=context.window.LSJSceneRegistry;
const scenes=context.window.LSJSceneData;

test('canonical scene data registers and validates',()=>{
  const registry=new SceneRegistry();
  assert.equal(scenes.length,8,'four active Villena scenes, two Ferri scenes and two Cervecería 101 drafts');
  assert.equal(scenes.some(scene=>scene.id==='el-pirata'),false,'El Pirata is fully removed from the canonical scene registry');
  for(const scene of scenes)assert.equal(registry.register(scene).id,scene.id);
});

test('Bedroom hotspot definitions include current authored objects and responses',()=>{
  const bedroom=scenes.find(scene=>scene.id==='bedroom');
  assert.equal(bedroom.hotspots.length,13);
  assert.ok(bedroom.hotspots.every(h=>h.bounds&&h.look&&h.verbs.includes('LOOK')));
  assert.ok(bedroom.hotspots.some(h=>h.id==='bedside-drawer'&&h.actions.OPEN==='open-bedside-drawer'));
});

test("Juan's Living Room includes its scene maps, two roaming NPCs, and both door hotspots",()=>{
  const room=scenes.find(scene=>scene.id==='living-room');
  assert.ok(room);
  assert.equal(room.size.width,960);
  assert.equal(room.size.height,540);
  assert.equal(room.depth.actorScaleMultiplier,.90,'Juan is 90% scale in the Living Room');
  assert.equal(room.foregroundOcclusion,undefined,'Living Room must not redraw a broad background rectangle over Juan and scene objects');
  assert.equal(room.depth.npcScaleMultiplier??1,1,'Living Room NPC scale defaults to 100%');
  assert.ok(room.maps.bump.endsWith('SC02_Bump_Normal_Map.png'));
  assert.ok(room.maps.walkable.endsWith('SC02_Walkable_Mask.png'));
  assert.ok(room.maps.depth.endsWith('SC02_Depth_Map.png'));
  assert.ok(room.maps.hotspotIds.endsWith('SC02_Hotspot_ID_Map.png'));
  assert.ok(room.characters.some(ch=>ch.id==='bobi'&&ch.enabled&&ch.roaming.enabled));
  assert.ok(room.characters.some(ch=>ch.id==='nigel'&&ch.enabled&&ch.roaming.enabled));
  const navigator=new context.window.LSJNavigation.SceneNavigator({cellSize:12,actorRadius:12});
  assert.ok(room.entryPoints.length>0,'Living Room must define Juan entry point');
  assert.ok(navigator.isWalkable(room,room.entryPoints[0]),'Juan entry point must be walkable');
  assert.equal(room.entryPoints[0].x,690);
  assert.equal(room.entryPoints[0].y,500);
  for(const actor of room.characters)assert.ok(navigator.isWalkable(room,actor.spawn),actor.name+' spawn must be walkable');
  assert.ok(navigator.findPath(room,room.entryPoints[0],{x:780,y:385}).length>0,'Juan should be able to route toward the garden doors');
  assert.ok(navigator.findPath(room,room.entryPoints[0],{x:350,y:380}).length>0,'Juan should be able to pass behind the sofa toward the bedroom door');
  assert.ok(room.hotspots.some(h=>h.id==='bedroom-door'));
  assert.ok(room.hotspots.some(h=>h.id==='garden-doors'));
  assert.ok(room.hotspots.some(h=>h.id==='orange-bowl'&&h.verbs.includes('PICK UP')));
  assert.ok(room.hotspots.some(h=>h.id==='lockbox'&&h.verbs.includes('OPEN')));
  assert.ok(!room.hotspots.some(h=>h.id==='coffee-table'||h.id==='armchair'||h.id==='sideboard'));
  assert.ok(!room.obstacles.some(o=>o.id==='coffee-table'||o.id==='armchair'||o.id==='sideboard'));
  assert.equal(room.states.bookcaseCabinet.initial,'closed','Living Room cupboard must start closed');
  assert.ok(room.states.bookcaseCabinet.closedAsset.endsWith('SC02_Bookcase_Cabinet_Closed_Overlay.png'));
  const cupboard=room.hotspots.find(h=>h.id==='bookcase-cabinet');
  assert.ok(cupboard.verbs.includes('OPEN')&&cupboard.verbs.includes('CLOSE'));
  assert.equal(cupboard.stateKey,'bookcaseCabinetOpen');
  assert.ok(room.hotspots.every(h=>h.bounds&&h.look&&h.verbs.includes('LOOK')));
});

test("Juan's Garden draft has walkable routes, find hotspot and independent roaming actors",()=>{
  const garden=scenes.find(scene=>scene.id==='juans-garden');
  assert.ok(garden);
  assert.equal(garden.size.width,960);
  assert.equal(garden.size.height,540);
  assert.equal(garden.background.src,'assets/scenes/scene-03-juans-garden/SC03_Juans_Garden_Base.png');
  assert.equal(garden.characters.filter(ch=>ch.enabled&&ch.roaming.enabled).length,2,'Both approved pets should roam in the Garden');
  assert.ok(garden.characters.some(ch=>ch.id==='bobi'&&ch.enabled&&ch.roaming.enabled),'Bóbi roams in the Garden');
  assert.ok(garden.characters.some(ch=>ch.id==='nigel'&&ch.enabled&&ch.roaming.enabled),'Nigel also roams in the Garden');
  const navigator=new context.window.LSJNavigation.SceneNavigator({cellSize:12,actorRadius:12});
  assert.ok(navigator.isWalkable(garden,garden.entryPoints[0]),'Garden entry point must be walkable');
  for(const actor of garden.characters)assert.ok(navigator.isWalkable(garden,actor.spawn),actor.name+' spawn must be walkable');
  for(const point of [{x:210,y:420},{x:810,y:420},{x:575,y:420}]) {
    assert.ok(navigator.findPath(garden,garden.entryPoints[0],point).length>0,'Juan should reach garden interaction point '+point.x+','+point.y);
  }
  assert.ok(garden.hotspots.some(h=>h.id==='maricarmen-gardening'&&h.verbs.includes('TALK')));
  assert.ok(garden.hotspots.some(h=>h.id==='terracotta-pot'&&h.verbs.includes('PICK UP')&&h.verbs.includes('USE')));
  assert.equal(garden.exits.length,2,'Cloudflare garden draft contains its house and road-gate exits');
  assert.ok(garden.exits.some(exit=>exit.destinationSceneId==='living-room'));
  assert.ok(garden.exits.some(exit=>exit.destinationSceneId==='outside-juans-garden'));
  assert.ok(garden.hotspots.every(h=>h.bounds&&h.look&&h.verbs.includes('LOOK')));
});

test('canonical world-location metadata classifies all scenes and registers only the authored garden scooter',()=>{
  const expected={bedroom:['villena-bedroom','indoor'], 'living-room':['juans-living-room','indoor'], 'juans-garden':['juans-garden','outdoor'], 'outside-juans-garden':['outside-juans-garden','outdoor']};
  for(const [sceneId,[locationId,environment]] of Object.entries(expected)){
    const scene=scenes.find(item=>item.id===sceneId);
    assert.equal(scene.worldLocation.id,locationId);
    assert.equal(scene.worldLocation.environment,environment);
  }
  const outside=scenes.find(item=>item.id==='outside-juans-garden');
  assert.ok(outside.entryPoints.some(point=>point.id==='from-juans-garden'&&point.x===505&&point.y===500&&point.facing==='down'),'Sergio return must reuse the exact existing Outside Juan’s Garden arrival anchor');
  assert.ok(outside.entryPoints.some(point=>point.id==='patinete-arrival'&&point.x===800&&point.y===500&&point.facing==='right'),'Patinete arrival must use the authored scooter approach anchor, not the garden-gate entry');
  assert.deepEqual(JSON.parse(JSON.stringify(outside.worldLocation.connections)),[{to:'outside-juans-garden',entryPointId:'patinete-arrival',travelMode:'scooter',requiresDiscovery:false},{to:'ferri',entryPointId:'patinete-arrival',travelMode:'scooter',requiresDiscovery:false},{to:'cerveceria-101',entryPointId:'patinete-arrival',travelMode:'scooter',requiresDiscovery:false}]);
  assert.equal(outside.worldLocation.scooterAccess,true);
  assert.equal(outside.scooter.id,'rental-patinete');
  assert.equal(outside.scooter.present,true);
  assert.equal(outside.scooter.position.x,875);
  assert.equal(outside.scooter.position.y,500);
  assert.equal(outside.scooter.approach.x,800);
  assert.equal(outside.scooter.approach.y,500);
  for(const id of ['bedroom','living-room','juans-garden']) assert.equal(scenes.find(item=>item.id===id).worldLocation.scooterAccess,false);
  const ferri=scenes.find(item=>item.id==='ferri-exterior');
  const ferriInterior=scenes.find(item=>item.id==='ferri-interior');
  assert.equal(ferri.worldLocation.id,'ferri');
  assert.equal(ferri.worldLocation.scooterAccess,true);
  assert.ok(ferri.entryPoints.some(point=>point.id==='patinete-arrival'&&point.x>700));
  assert.deepEqual(JSON.parse(JSON.stringify(ferri.worldLocation.connections)),[{to:'outside-juans-garden',entryPointId:'patinete-arrival',travelMode:'scooter',requiresDiscovery:false},{to:'cerveceria-101',entryPointId:'patinete-arrival',travelMode:'scooter',requiresDiscovery:false}]);
  assert.equal(ferri.scooter.position.x,850);
  assert.ok(ferri.exits.some(exit=>exit.destinationSceneId==='ferri-interior'));
  assert.ok(ferriInterior.exits.some(exit=>exit.destinationSceneId==='ferri-exterior'));
  assert.equal(ferriInterior.worldLocation.scooterAccess,false);

});

test('Cervecería 101 exterior and interior drafts have reciprocal walkable door routes and authored assets',()=>{
  const exterior=scenes.find(scene=>scene.id==='cerveceria-101-exterior');
  const interior=scenes.find(scene=>scene.id==='cerveceria-101-interior');
  assert.ok(exterior&&interior);
  assert.equal(SceneRegistry.validate(exterior).length,0);
  assert.equal(SceneRegistry.validate(interior).length,0);
  assert.equal(exterior.background.src,'assets/scenes/scene-07-cerveceria-101/SC07_Cerveceria_101_Exterior_Day.png');
  assert.equal(exterior.performanceBackground.src,'assets/scenes/scene-07-cerveceria-101/SC07_Cerveceria_101_Exterior_Performance_Night.png');
  assert.equal(exterior.performanceBackground.activation,'future-meeting-milestone-tbd');
  assert.equal(interior.background.src,'assets/scenes/scene-08-cerveceria-101-interior/SC08_Cerveceria_101_Interior_Base.png');
  assert.ok(exterior.entryPoints.some(point=>point.id==='patinete-arrival'&&point.x===120),'arrival remains on the left but clears the left planter');
  assert.ok(exterior.scooter.position.x>750,'the patinete parking position remains on the right');
  assert.equal(exterior.worldLocation.id,'cerveceria-101');
  assert.equal(exterior.worldLocation.scooterAccess,true);
  assert.equal(exterior.scooter.id,'rental-patinete','Cervecería uses the single canonical world patinete, not a second local scooter identity');
  assert.ok(exterior.hotspots.some(hit=>hit.id===exterior.scooter.id&&hit.verbs.includes('USE')),'Cervecería visible scooter hotspot must use the canonical runtime interaction ID');
  assert.ok(exterior.objects.some(object=>object.id===exterior.scooter.id),'Cervecería scooter scene object must share the canonical interaction ID');
  for(const scene of scenes.filter(item=>item.scooter?.present)) assert.equal(scene.scooter.id,'rental-patinete',scene.id+' references the one canonical rental patinete');
  assert.deepEqual(JSON.parse(JSON.stringify(exterior.worldLocation.connections)),[{to:'outside-juans-garden',entryPointId:'patinete-arrival',travelMode:'scooter',requiresDiscovery:false},{to:'ferri',entryPointId:'patinete-arrival',travelMode:'scooter',requiresDiscovery:false}]);
  assert.equal(interior.worldLocation.scooterAccess,false,'the indoor bar remains outside the scooter network');
  assert.ok(exterior.exits.some(exit=>exit.destinationSceneId===interior.id&&exit.targetEntryPointId==='from-exterior'));
  assert.ok(interior.exits.some(exit=>exit.destinationSceneId===exterior.id&&exit.targetEntryPointId==='from-interior'));
  assert.equal(interior.entryPoints.find(point=>point.id==='from-exterior').x,200,'interior spawn clears the left barrel obstacle');
  assert.ok(interior.hotspots.some(hit=>hit.id==='cerveceria-bar-counter'&&hit.approach.length>=2));
  assert.ok(interior.hotspots.some(hit=>hit.id==='cerveceria-bar-stools'));
  const navigator=new context.window.LSJNavigation.SceneNavigator({cellSize:12,actorRadius:12});
  for(const scene of [exterior,interior])assert.ok(navigator.isWalkable(scene,scene.entryPoints[0]),scene.id+' entry point is walkable');
  assert.ok(navigator.findPath(interior,interior.entryPoints[0],{x:425,y:430}).length>0,'Juan can reach the left bar approach');
  assert.ok(navigator.findPath(interior,interior.entryPoints[0],{x:620,y:430}).length>0,'Juan can reach the central bar approach');
  assert.ok(navigator.findPath(interior,interior.entryPoints[0],{x:760,y:430}).length>0,'Juan can reach the right bar approach');
  assert.ok(navigator.findPath(exterior,exterior.entryPoints[0],{x:470,y:455}).length>0,'Juan can reach the terrace entrance');
  assert.ok(navigator.findPath(exterior,exterior.entryPoints[0],{x:285,y:455}).length>0,'Juan can reach the meeting table');
  assert.ok(navigator.findPath(exterior,exterior.entryPoints[0],exterior.scooter.approach).length>0,'Juan can reach the parked scooter');
  const preferredDismount={x:exterior.scooter.approach.x-55,y:exterior.scooter.approach.y};
  assert.ok(!exterior.obstacles.some(obstacle=>obstacle.id.includes('bollard')),'removed scooter bollards must not remain as invisible collision geometry');
  assert.ok(navigator.isWalkable(exterior,preferredDismount,12),'the preferred dismount position beside the scooter must be walkable');
  const safeDismount=navigator.findNearestWalkable(exterior,preferredDismount,{actorRadius:12,maxRadius:72});
  assert.ok(safeDismount,'Cervecería arrival must resolve a safe dismount point near the scooter');
  assert.ok(navigator.isWalkable(exterior,safeDismount,12),'the final scooter arrival position must be walkable for Juan');
});

test('registry rejects duplicate hotspot IDs and invalid bounds',()=>{
  const scene=JSON.parse(JSON.stringify(scenes[0]));
  scene.hotspots.push({...scene.hotspots[0],name:'Duplicate'});
  assert.match(SceneRegistry.validate(scene).join(' '),/duplicates hotspot id/);
  scene.hotspots.pop();
  scene.hotspots[0].bounds.width=0;
  assert.match(SceneRegistry.validate(scene).join(' '),/needs positive bounds/);
});

test('canonical hotspot action IDs must map to declared verbs and non-empty IDs',()=>{
  const bedroom=scenes.find(scene=>scene.id==='bedroom');
  const door=bedroom.hotspots.find(h=>h.id==='bedroom-door');
  assert.equal(door.actions.USE,'bedroom-door-transition');
  const invalidVerb=JSON.parse(JSON.stringify(bedroom));
  invalidVerb.hotspots.find(h=>h.id==='bedroom-door').actions.FLY='fly-away';
  assert.match(SceneRegistry.validate(invalidVerb).join(' '),/action FLY must be an allowed hotspot verb/);
  const invalidId=JSON.parse(JSON.stringify(bedroom));
  invalidId.hotspots.find(h=>h.id==='bedroom-door').actions.USE=' ';
  assert.match(SceneRegistry.validate(invalidId).join(' '),/needs a non-empty action ID/);
});

test('canonical hotspot action IDs must resolve to declared scene action definitions',()=>{
 const bedroom=scenes.find(scene=>scene.id==='bedroom');
 const livingRoom=scenes.find(scene=>scene.id==='living-room');
 assert.ok(bedroom.actions['open-bedside-drawer']);
 assert.ok(bedroom.actions['bedroom-door-transition']);
 assert.ok(livingRoom.actions['open-scene-object']);
 assert.equal(SceneRegistry.validate(bedroom).length,0);
 assert.equal(SceneRegistry.validate(livingRoom).length,0);
 const invalid=JSON.parse(JSON.stringify(bedroom));
 invalid.hotspots.find(h=>h.id==='bedroom-door').actions.OPEN='missing-action';
 assert.match(SceneRegistry.validate(invalid).join(' '),/references undeclared action missing-action/);
});
test('canonical hotspot state keys must reference declared scene states',()=>{
  const bedroom=scenes.find(scene=>scene.id==='bedroom');
  assert.equal(bedroom.hotspots.find(h=>h.id==='bedside-drawer').stateKey,'drawer');
  const livingRoom=scenes.find(scene=>scene.id==='living-room');
  assert.equal(livingRoom.hotspots.find(h=>h.id==='bookcase-cabinet').stateKey,'bookcaseCabinetOpen');
  assert.equal(SceneRegistry.validate(livingRoom).length,0,'Existing Open-suffix state key convention remains valid');
  const invalid=JSON.parse(JSON.stringify(bedroom));
  invalid.hotspots.find(h=>h.id==='bedside-drawer').stateKey='missing-state';
  assert.match(SceneRegistry.validate(invalid).join(' '),/references unknown stateKey missing-state/);
});


test('Outside Juan’s Garden declares the canonical parked patinete and Scene Lab renders it as a depth-sorted actor',()=>{
  const outside=scenes.find(scene=>scene.id==='outside-juans-garden');
  assert.equal(outside.scooter.present,true);
  assert.deepEqual(JSON.parse(JSON.stringify(outside.scooter.position)),{x:875,y:500});
  assert.deepEqual(JSON.parse(JSON.stringify(outside.scooter.approach)),{x:800,y:500});
  const lab=fs.readFileSync(new URL('../scene-lab.html',import.meta.url),'utf8');
  assert.ok(lab.includes("assets/patinette/juan-patinette-parked.png"));
  assert.ok(lab.includes("actors.push({footY,draw(){ctx.drawImage(parkedPatinete"));
});

test('MariCarmen animation assets and timing variants are canonical scene data',()=>{
 const mari=scenes.find(scene=>scene.id==='juans-garden').characters.find(ch=>ch.id==='maricarmen');
 assert.equal(mari.sprite.idleFrames.length,10);
 assert.equal(mari.sprite.glamourWalkFrames.right.length,8);
 assert.equal(mari.sprite.glamourWalkFrames.left.length,8);
 assert.equal(mari.sprite.bikiniWalkFrames.right.length,8);
 assert.equal(mari.sprite.bikiniWalkFrames.left.length,8);
 assert.ok(mari.sprite.glamourIdle.endsWith('maricarmen-glamour-idle-front.png'));
 assert.equal(mari.sprite.gardeningPauseFrame,5);
 assert.equal(mari.sprite.gardeningPauseMs,5000);
 assert.equal(mari.sprite.portraits.look,'assets/characters/maricarmen/portraits/maricarmen-look.png');
 assert.equal(mari.sprite.portraits.talk,'assets/characters/maricarmen/portraits/maricarmen-talk.png');
});

test('bedroom brass key pickup uses canonical scene coordinates and dimensions',()=>{
  const bedroom=scenes.find(scene=>scene.id==='bedroom');
  assert.deepEqual(JSON.parse(JSON.stringify(bedroom.pickups.find(item=>item.id==='brass-key'))),{id:'brass-key',name:'Brass key',position:{x:38,y:382},size:{width:54,height:36},approach:[{x:185,y:470},{x:190,y:505}],actionId:'pick-up-brass-key',look:'A small brass key tucked inside the bedside drawer.',requiresStateKey:'drawer',requiresStateValue:'open',hiddenWhenFlag:'keyTaken'});
});

test('canonical pickup records and LOOK state descriptions reference declared scene actions and states',()=>{
 const bedroom=scenes.find(scene=>scene.id==='bedroom');
 assert.equal(bedroom.pickups[0].actionId,'pick-up-brass-key');assert.equal(bedroom.hotspots.find(h=>h.id==='bedside-drawer').actions['PICK UP'],'pick-up-bedside-furniture');assert.equal(bedroom.hotspots.find(h=>h.id==='bedside-drawer').lookState.stateKey,'drawer');
 const living=scenes.find(scene=>scene.id==='living-room');assert.equal(living.hotspots.find(h=>h.id==='orange-bowl').actions['PICK UP'],'pick-up-orange');
 const invalid=JSON.parse(JSON.stringify(bedroom));invalid.pickups[0].actionId='missing-pickup-action';assert.match(SceneRegistry.validate(invalid).join(' '),/references undeclared action/);
});


test('Ferri Interior hotspots follow the visible shop layout and expose a proper hardware-store inventory',()=>{
 const ferri=scenes.find(scene=>scene.id==='ferri-interior');
 assert.equal(SceneRegistry.validate(ferri).length,0);
 const byId=id=>ferri.hotspots.find(h=>h.id===id);
 const entrance=ferri.hotspots.find(h=>h.name==='Open shop entrance');
 assert.ok(entrance,'the front entrance is a canonical hotspot');
 assert.deepEqual([entrance.bounds.x,entrance.bounds.y,entrance.bounds.width,entrance.bounds.height],[0,95,158,320]);
 assert.deepEqual([byId('ferri-stockroom-door').bounds.x,byId('ferri-stockroom-door').bounds.y,byId('ferri-stockroom-door').bounds.width,byId('ferri-stockroom-door').bounds.height],[650,105,105,300]);
 for(const id of ['ferri-adjustable-wrench','ferri-pliers','ferri-screwdrivers','ferri-paint-tin','ferri-rope']){
  const hit=byId(id);assert.ok(hit, id+' hotspot exists');assert.ok(hit.verbs.includes('PICK UP'),id+' can be picked up');assert.ok(hit.actions['PICK UP'],id+' has a pickup action');
 }
 assert.equal(byId('ferri-bucket').name,'Waste bin');
 assert.equal(byId('ferri-bucket').verbs.join(','),'LOOK');
 assert.ok(byId('ferri-lottery-coupon').actions['PICK UP']);
 assert.deepEqual(Object.keys(ferri.actions).filter(id=>id.startsWith('pickup-ferri-')).length,6);
 assert.equal(ferri.states.stockroomDoor.initial,'closed');
 assert.ok(byId('ferri-stockroom-door').actions.OPEN&&byId('ferri-stockroom-door').actions.CLOSE);
});


test('scooter arrival animates to the safe dismount point and preserves that position after the overlay closes',()=>{
  const runtime=fs.readFileSync(new URL('../js/scene/patinete-game-runtime.js',import.meta.url),'utf8');
  const index=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8');
  assert.match(runtime,/getSafeDismountPosition=\(\)=>null/,'runtime accepts the shared collision-aware dismount resolver');
  assert.match(runtime,/const target=safe\.x;this\.y=safe\.y/,'arrival animation travels to the resolved dismount position instead of stopping at the left entry anchor');
  assert.match(runtime,/this\.dismountPosition=this\.getSafeDismountPosition/,'dismount uses the same resolved walkable position');
  assert.match(runtime,/finalPosition=this\.dismountPosition/,'normal gameplay player inherits the animated dismount position');
  assert.match(index,/getSafeDismountPosition:\(destinationScene,preferred\)=>navigator\.findNearestWalkable/,'the runtime uses the scene navigator collision check');
});


test('Cervecería scooter approach and mounting positions are connected by walkable navigation',()=>{
  const exterior=scenes.find(scene=>scene.id==='cerveceria-101-exterior');
  const navigator=new context.window.LSJNavigation.SceneNavigator({cellSize:12,actorRadius:12});
  const start=exterior.entryPoints.find(point=>point.id==='patinete-arrival');
  const approach=exterior.scooter.approach;
  const parked=exterior.scooter.position;
  const approachRoute=navigator.findPath(exterior,{x:start.x,y:start.y},approach,{actorRadius:12});
  const mountRoute=navigator.findPath(exterior,approach,parked,{actorRadius:12});
  assert.ok(approachRoute.length>0,'Juan must have a walkable route from the arrival side to the scooter approach');
  assert.ok(mountRoute.length>0,'Juan must have a walkable route from the scooter approach to the parked scooter');
  assert.ok(approachRoute.every(point=>navigator.isWalkable(exterior,point,12)));
  assert.ok(mountRoute.every(point=>navigator.isWalkable(exterior,point,12)));
});
