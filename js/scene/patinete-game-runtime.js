/* Production host for the canonical patinete demo flow. Uses real player state and authored world data. */
(function(root){
 'use strict';
 class PatineteGameRuntime{
  constructor({host,assetUrl,sceneRegistry,worldRegistry,rideCardState,getSceneId,getPlayer,getSceneActorPosition=()=>null,getRideScale=()=>0.85,getSafeDismountPosition=()=>null,getWalkPath=()=>[],setPlayer=()=>{},onLock=()=>{},onUnlock=()=>{},onStatus=()=>{},onComplete=()=>{},onError=()=>{},document:doc=root.document}={}){
   if(!host||!assetUrl||!sceneRegistry||!worldRegistry||!rideCardState||!getSceneId||!getPlayer)throw new Error('Patinete game runtime dependencies are required');
   this.host=host;this.assetUrl=assetUrl;this.scenes=sceneRegistry;this.world=worldRegistry;this.card=rideCardState;this.getSceneId=getSceneId;this.getPlayer=getPlayer;this.getSceneActorPosition=getSceneActorPosition;this.getRideScale=getRideScale;this.getSafeDismountPosition=getSafeDismountPosition;this.getWalkPath=getWalkPath;this.setPlayer=setPlayer;this.onLock=onLock;this.onUnlock=onUnlock;this.onStatus=onStatus;this.onComplete=onComplete;this.onError=onError;this.document=doc;this.active=false;this.starting=false;this.raf=0;this.timer=0;this.last=0;this.phase='idle';this.backgroundIndex=0;this.stage=null;this.x=0;this.y=0;this.baseY=500;this.walkFrames=[];this.images=[];this.ride=null;this.layer=null;this.ctx=null;this.bridge=null;this.navigation=null;
  }
  readSceneRideScale(scene){const value=scene?.scooter?.riderScale;return Number.isFinite(value)&&value>0&&value<=2?value:0.9;}
  load(path){const image=new Image();image.src=this.assetUrl(path);return image;}
  waitForImage(image){
   if(image.complete)return image.naturalWidth?Promise.resolve(image):Promise.reject(new Error('Patinete image failed to load: '+image.src));
   return new Promise((resolve,reject)=>{image.addEventListener('load',()=>resolve(image),{once:true});image.addEventListener('error',()=>reject(new Error('Patinete image failed to load: '+image.src)),{once:true});});
  }
  async start(){
   if(this.active||this.starting)throw new Error('Patinete journey is already active');
   const sceneId=this.getSceneId(),scene=this.scenes.get(sceneId),location=this.world.locations?.get?.(scene?.worldLocation?.id);
   if(!scene?.scooter?.present||!location||!location.scooterAccess)throw new Error('There is no authored patinete at this location');
   const card=this.card.createTravelCard();
   const scooter=scene.scooter,player=this.getPlayer();
   this.starting=true;
   this.sceneId=sceneId;this.scene=scene;this.location=location;this.scooter=scooter;this.sceneRideScale=this.readSceneRideScale(scene);this.savedPlayer={...player};this.travelCard=card;
   try{
    this.backgrounds=[this.load(scene.background.src),...LSJPatineteTravel.TRANSIT_STAGES.map(s=>this.load(s.background))];
    this.parked=this.load(scooter.asset);
    this.preservedNpcs=[];this.destinationNpcs=[];
    const sourceActors=(scene.characters||[]).filter(character=>character.enabled!==false&&character.sprite?.idle);
    this.preservedNpcs=sourceActors.map(def=>({def,image:this.load(def.sprite.idle)}));
    this.walkFrames=LSJPlayerVisuals.walkFrames.map(path=>this.load(path));
    const rideScale=this.sceneRideScale;
    this.ride=new LSJPatineteRideAnimation.RideAnimation({frames:LSJPatineteRideAnimation.CANONICAL_FRAME_PATHS.map(path=>this.assetUrl(path)),scale:rideScale});
    this.ride.setScale(rideScale);
    await Promise.all([...this.backgrounds,this.parked,...this.preservedNpcs.map(actor=>actor.image),...this.walkFrames,...this.ride.images].map(image=>this.waitForImage(image)));
    // Snapshot every currently visible authored NPC after loading, so roaming actors
    // retain their live positions and hidden/departed actors stay absent during the ride.
    this.preservedNpcs=this.preservedNpcs.flatMap(actor=>{const live=this.getSceneActorPosition(sceneId,actor.def.id);if(live?.hidden)return [];actor.x=Number.isFinite(live?.x)?live.x:actor.def.spawn.x;actor.y=Number.isFinite(live?.y)?live.y:actor.def.spawn.y;actor.renderOffsetY=Number.isFinite(live?.renderOffsetY)?live.renderOffsetY:(live?.walkingOff?20:0);actor.facing=live?.facing||actor.def.spawn.facing||'right';return [actor];});
   }catch(error){this.starting=false;this.onError(error);this.onStatus(error.message||String(error));throw error;}
   this.starting=false;this.active=true;this.onLock();
   this.host.querySelectorAll?.('.patinete-game-layer').forEach(layer=>layer.remove());
   this.mountLayer();
   this.x=player.x;this.y=player.y;this.baseY=scooter.position.y;this.backgroundIndex=0;this.phase='approach';
   this.navigation=new LSJPatineteNavigation.MountedNavigation({document:this.document,onConfirm:id=>this.bridge.confirm(id),onCancel:()=>this.cancel()});
   this.bridge=new LSJPatineteRuntime.PatineteRuntimeBridge({travelManager:new LSJTravelManager.TravelManager({worldRegistry:this.world,sceneRegistry:this.scenes}),navigation:this.navigation,
    onApproach:done=>this.animateAlongPath(scooter.approach.x,scooter.approach.y,done),
    onMountAnimation:({complete})=>{const mountX=scooter.position.x,mountY=scooter.position.y;this.animateAlongPath(mountX,mountY,()=>{if(!this.active)return;this.phase='mounted';this.draw();this.timer=root.setTimeout(()=>{this.timer=0;complete();},2000);});},
    onMount:()=>{this.phase='mounted';this.draw();},
    onDeparture:p=>{this.backgroundIndex=0;this.animateTo(-180,this.y,p.complete);this.phase='departure';},
    onTransitScene:p=>this.transit(p),
    onSceneTransition:p=>this.transitionToDestination(p),
    onArrival:p=>this.arrival(p),
    onDismount:p=>{this.phase='dismounted';const destinationScene=this.scenes.get(p.destination.sceneId);this.scooter=destinationScene?.scooter||this.scooter;this.ride.setScale((this.destinationRideScale??this.readSceneRideScale(destinationScene)??0.9));const preferred={x:this.scooter.approach.x-55,y:this.scooter.approach.y};this.dismountPosition=this.getSafeDismountPosition(destinationScene,preferred)||this.getSafeDismountPosition(destinationScene,p.plan?.arrival?.anchor)||preferred;this.x=this.dismountPosition.x;this.y=this.dismountPosition.y;this.draw();p.complete();},
    onComplete:r=>{try{this.card.commitCompletedRide(this.travelCard);const finalPosition=this.dismountPosition||{x:r.plan.arrival.anchor.x-55,y:r.plan.arrival.anchor.y};this.setPlayer({x:finalPosition.x,y:finalPosition.y,facing:'left'});this.finish();this.onComplete(r);}catch(e){this.fail(e);}},
    onError:e=>this.fail(e)
   });
   try{
    const returnLocationId=location.id;
    this.bridge.start({sourceLocationId:location.id,rideCard:card,discoveredLocationIds:[location.id],storyFlags:this.card.getFlags(),returnLocationId});
   }catch(e){this.fail(e);throw e;}
   this.draw();this.onStatus('Juan walks to the patinette.');
   return true;
  }
  mountLayer(){
   const canvas=this.document.createElement('canvas');canvas.width=960;canvas.height=540;canvas.className='patinete-game-layer';canvas.setAttribute('aria-label','Patinete journey animation');
   this.host.append(canvas);this.layer=canvas;this.ctx=canvas.getContext('2d');this.ctx.imageSmoothingEnabled=false;this.layer.style.cssText='position:absolute;inset:0;width:100%;height:100%;z-index:10;pointer-events:auto;image-rendering:pixelated;';
  }
  animateAlongPath(targetX,targetY,complete){
   const route=this.getWalkPath(this.scene,{x:this.x,y:this.y},{x:targetX,y:targetY});
   if(!Array.isArray(route))throw new Error('Could not calculate a walkable route to the patinette');
   const points=route.length?[...route]:[{x:targetX,y:targetY}];
   if(!route.length&&Math.hypot(targetX-this.x,targetY-this.y)>12)throw new Error('No walkable route to the patinette');
   let index=0;this.phase='approach';this.last=0;this.ride?.reset();
   const tick=now=>{
    if(!this.active)return;
    const dt=this.last?Math.min(50,now-this.last):0;this.last=now;
    let remaining=.374*dt;
    while(remaining>0&&index<points.length){
     const point=points[index],dx=point.x-this.x,dy=point.y-this.y,d=Math.hypot(dx,dy);
     if(d<=remaining||d<1){this.x=point.x;this.y=point.y;remaining-=d;index++;continue;}
     this.x+=dx/d*remaining;this.y+=dy/d*remaining;remaining=0;
    }
    this.draw();
    if(index>=points.length){this.x=targetX;this.y=targetY;this.last=0;this.draw();complete();return;}
    this.raf=root.requestAnimationFrame(tick);
   };
   if(!points.length){complete();return;}
   this.raf=root.requestAnimationFrame(tick);
  }
  animateTo(targetX,targetY,complete){
   this.phase=this.phase==='departure'?'departure':'approach';this.last=0;this.ride?.reset();
   const tick=now=>{if(!this.active)return;const dt=this.last?Math.min(50,now-this.last):0;this.last=now;if(this.phase==='departure')this.ride.update(dt);const dx=targetX-this.x,dy=targetY-this.y,d=Math.hypot(dx,dy),step=.374*dt;if(d<=Math.max(3,step)){this.x=targetX;this.y=targetY;this.draw();this.last=0;complete();return;}this.x+=dx/d*step;this.y+=dy/d*step;this.draw();this.raf=root.requestAnimationFrame(tick);};
   this.raf=root.requestAnimationFrame(tick);
  }
  preloadDestination(destination){
   if(this.destinationPreload&&this.destinationPreloadId===destination?.id)return this.destinationPreload;
   const destinationScene=this.scenes.get(destination?.sceneId);
   if(!destinationScene?.background?.src)return Promise.reject(new Error('Patinete destination scene has no background: '+(destination?.sceneId||'unknown')));
   this.destinationPreloadId=destination.id;
   this.destinationPreload=(async()=>{
    const background=this.load(destinationScene.background.src);
    const npcs=(destinationScene.characters||[]).filter(def=>def.enabled!==false&&def.sprite?.idle).flatMap(def=>{const state=this.getSceneActorPosition(destinationScene.id,def.id);return state?.hidden?[]:[{def,image:this.load(def.sprite.idle),...(state||{}),x:Number.isFinite(state?.x)?state.x:def.spawn.x,y:Number.isFinite(state?.y)?state.y:def.spawn.y,facing:state?.facing||def.spawn.facing||'right'}];});
    await Promise.all([this.waitForImage(background),...npcs.map(npc=>this.waitForImage(npc.image))]);
    return {scene:destinationScene,background,npcs,rideScale:this.readSceneRideScale(destinationScene)};
   })();
   return this.destinationPreload;
  }
  transit(p){
   if(p.destination)this.preloadDestination(p.destination).catch(error=>this.fail(error));
   this.phase='transit';this.ride.setScale(0.9);this.stage=p.stage;this.backgroundIndex=1+LSJPatineteTravel.TRANSIT_STAGES.findIndex(s=>s.id===p.stage.id);this.x=p.stage.entryEdge==='right'?1120:-160;this.y=510;this.last=0;this.ride.reset();
   const direction=p.stage.direction==='left'?-1:1;
   const tick=now=>{if(!this.active)return;const dt=this.last?Math.min(50,now-this.last):0;this.last=now;this.ride.update(dt);this.x+=direction*.374*dt;this.draw();if((direction<0&&this.x<-180)||(direction>0&&this.x>1140)){this.last=0;p.complete();return;}this.raf=root.requestAnimationFrame(tick);};
   this.raf=root.requestAnimationFrame(tick);
  }
  async transitionToDestination(p){
   this.phase='scene-transition';
   try{
    const preloaded=await this.preloadDestination(p.destination);
    if(!this.active)return;
    this.destinationScene=preloaded.scene;this.destinationRideScale=preloaded.rideScale;
    this.destinationNpcs=preloaded.npcs;
    this.backgrounds.push(preloaded.background);
    this.backgroundIndex=this.backgrounds.length-1;
    this.draw();
    p.complete();
   }catch(error){this.fail(error);}
  }
  arrival(p){
   this.phase='arrival';this.ride.setScale(this.destinationRideScale??0.9);this.stage=null;this.backgroundIndex=this.backgrounds.length-1;this.x=-160;this.y=p.plan.arrival.anchor.y;this.last=0;this.ride.reset();
   const preferred={x:this.destinationScene?.scooter?.approach?.x-55??p.plan.arrival.anchor.x,y:this.destinationScene?.scooter?.approach?.y??p.plan.arrival.anchor.y};const safe=this.getSafeDismountPosition(this.destinationScene,preferred)||this.getSafeDismountPosition(this.destinationScene,p.plan.arrival.anchor)||preferred;this.dismountPosition=safe;const target=safe.x;this.y=safe.y;
   const tick=now=>{if(!this.active)return;const dt=this.last?Math.min(50,now-this.last):0;this.last=now;this.ride.update(dt);this.x+=.374*dt;this.draw();if(this.x>=target){this.x=target;this.last=0;this.draw();p.complete();return;}this.raf=root.requestAnimationFrame(tick);};
   this.raf=root.requestAnimationFrame(tick);
  }
  draw(){
   if(!this.ctx)return;const c=this.ctx,bg=this.backgrounds[this.backgroundIndex];c.clearRect(0,0,960,540);
   if(bg?.complete&&bg.naturalWidth)c.drawImage(bg,0,0,960,540);
   if(this.phase==='approach'||this.phase==='dismounted'){
    if(this.parked?.complete&&this.parked.naturalWidth){const h=220*.98,w=h*this.parked.naturalWidth/this.parked.naturalHeight;c.drawImage(this.parked,this.scooter.position.x-w/2,this.scooter.position.y-h,w,h);}
   }
   const visibleNpcs=['scene-transition','arrival'].includes(this.phase)?(this.destinationNpcs||[]).map(npc=>({...npc,scene:this.destinationScene})):(this.preservedNpcs||[]).filter(npc=>['approach','mounted','departure'].includes(this.phase)).map(npc=>({...npc,scene:this.scene}));for(const npc of visibleNpcs){const anchorY=npc.y??npc.def.spawn.y,spawn={...npc.def.spawn,x:npc.x??npc.def.spawn.x,y:anchorY+(npc.renderOffsetY??0),facing:npc.facing||npc.def.spawn.facing||'right'},points=npc.scene.depth?.scaleByFootY||[];let depthScale=.85;if(points.length){if(anchorY<=points[0].y)depthScale=points[0].scale;else{depthScale=points[points.length-1].scale;for(let i=1;i<points.length;i++){const a=points[i-1],b=points[i];if(anchorY<=b.y){const t=(anchorY-a.y)/(b.y-a.y);depthScale=a.scale+(b.scale-a.scale)*t;break;}}}}const authoredHeight=npc.def.scale?.height||100,sceneNpcScale=npc.scene.depth?.npcScaleMultiplier||1,h=authoredHeight*(npc.def.scale?.multiplier||1)*depthScale*sceneNpcScale,w=h*npc.image.naturalWidth/npc.image.naturalHeight;c.save();if(spawn.facing==='left'){c.translate(spawn.x,spawn.y);c.scale(-1,1);c.drawImage(npc.image,-w/2,-h,w,h);}else c.drawImage(npc.image,spawn.x-w/2,spawn.y-h,w,h);c.restore();}
   if(this.phase==='approach'||this.phase==='dismounted'){
    const sprite=this.walkFrames.length?this.walkFrames[Math.floor((root.performance?.now?.()||0)/140)%this.walkFrames.length]:null;
    if(sprite?.complete&&sprite.naturalWidth){const h=300*this.ride.getScale(),w=h*sprite.naturalWidth/sprite.naturalHeight;c.drawImage(sprite,this.x-w/2,this.y-h,w,h);}
   }else if(['mounted','departure','transit','arrival'].includes(this.phase)){
    const h=300;
    if(this.phase==='departure'||(this.phase==='transit'&&this.stage?.direction==='left')){c.save();c.translate(this.x*2,0);c.scale(-1,1);this.ride.draw(c,{centerX:this.x,footY:this.y+((434-425)*(h/434)),height:h});c.restore();}
    else this.ride.draw(c,{centerX:this.x,footY:this.y+((434-425)*(h/434)),height:h});
   }
  }
  cancel(){
   if(!this.active)return;const cancelled=this.bridge?.cancel();if(cancelled){this.x=this.savedPlayer.x;this.y=this.savedPlayer.y;this.finish();this.onStatus('Ride cancelled. No credit used.');}
  }
  finish(){
   if(!this.active)return;root.cancelAnimationFrame(this.raf);root.clearTimeout(this.timer);this.timer=0;this.navigation?.close();this.navigation=null;this.layer?.remove();this.layer=null;this.ctx=null;this.ride=null;this.parked=null;this.preservedNpcs=[];this.destinationNpcs=[];this.walkFrames=[];this.backgrounds=[];this.bridge=null;this.active=false;this.starting=false;this.phase='idle';this.stage=null;this.destinationScene=null;this.raf=0;this.last=0;this.onUnlock();
  }
  fail(error){this.finish();this.onError(error);this.onStatus(error.message||String(error));}
 }
 root.LSJPatineteGameRuntime=Object.freeze({PatineteGameRuntime});
})(window);
