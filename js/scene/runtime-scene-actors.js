/* Runtime actors driven by canonical scene character definitions. */
(function(root){
 'use strict';
 class RuntimeSceneActors{
  constructor({sceneRegistry,assetUrl,ImageCtor,random=Math.random,actorFilter=()=>true}={}){
   if(!sceneRegistry||typeof sceneRegistry.get!=='function')throw new Error('SceneRegistry is required');
   if(typeof assetUrl!=='function')throw new Error('assetUrl is required');
   this.registry=sceneRegistry;this.assetUrl=assetUrl;this.ImageCtor=ImageCtor||Image;this.random=random;this.actorFilter=actorFilter;this.scenes=new Map();
  }
  load(sceneId){
   if(this.scenes.has(sceneId))return this.scenes.get(sceneId);
   const scene=this.registry.get(sceneId);if(!scene)return [];
   const actors=(scene.characters||[]).filter(def=>def.enabled!==false&&def.spawn&&def.sprite&&this.actorFilter(def,sceneId)).map(def=>({
    def,x:def.spawn.x,y:def.spawn.y,facing:def.spawn.facing||'right',path:[],walking:false,nextAt:0,lastFrameAt:0,frame:0,talkUntil:0,nextIdleFrameAt:0,hidden:!!def.hidden,paused:false,walkingOff:false,glamourWalk:null,scriptedSequence:null,nextFacingAt:0,
    idle:this.image(def.sprite.idle),idleFrames:(def.sprite.idleFrames||[]).map(path=>this.image(path)),walk:(def.sprite.walkFrames||[]).map(path=>this.image(path)),talk:(def.sprite.talkFrames||[]).map(path=>this.image(path)),headOverlayImage:def.sprite.headOverlay?.source&&def.sprite.headOverlay.source!=='idle'?this.image(def.sprite.headOverlay.source):null
   }));
   this.scenes.set(sceneId,actors);return actors;
  }
  image(path){if(!path)return null;const image=new this.ImageCtor();image.src=this.assetUrl(path);return image;}
  preload(sceneId){
   const actors=this.load(sceneId);
   const images=actors.flatMap(actor=>[actor.idle,...actor.idleFrames,...actor.walk,...actor.talk].filter(Boolean));
   return Promise.all(images.map(image=>image.complete&&image.naturalWidth>0?Promise.resolve(image):new Promise(resolve=>{
    const done=()=>resolve(image);image.addEventListener?.('load',done,{once:true});image.addEventListener?.('error',done,{once:true});
    if(!image.addEventListener){const priorLoad=image.onload,priorError=image.onerror;image.onload=event=>{priorLoad?.call(image,event);done()};image.onerror=event=>{priorError?.call(image,event);done()};}
   }))).then(()=>actors);
  }
  update(sceneId,now,navigator){
   const scene=this.registry.get(sceneId);if(!scene)return;
   for(const actor of this.load(sceneId)){
    if(actor.hidden&&!actor.scriptedSequence)continue;
    if(actor.paused&&!actor.scriptedSequence)continue;
    const cfg=actor.def.roaming||{};
    // A scripted walk-off intentionally leaves the authored walkable floor. Keep it
    // outside normal NPC collision correction or the actor snaps back at the screen edge.
    if(actor.walkingOff){
     actor.x+=3.2;
     if(now-actor.lastFrameAt>=(actor.def.sprite.frameMs||170)){
      actor.frame=(actor.frame+1)%Math.max(1,actor.walk.length);
      actor.lastFrameAt=now;
     }
     const width=actor.idle&&actor.idle.naturalHeight?((actor.def.scale?.height||100)*actor.idle.naturalWidth/actor.idle.naturalHeight):80;
     if(actor.x-width/2>scene.size.width){
      actor.hidden=true;actor.walkingOff=false;actor.walking=false;actor.path=[];actor.glamourWalk=null;
     }
     continue;
    }
    // Keep every actor's foot anchor on the authored floor, even if a stale spawn or saved scene draft places it on scenery.
    if(!actor.scriptedSequence&&!navigator.isWalkable(scene,{x:actor.x,y:actor.y},Number.isFinite(actor.def.roaming?.collisionRadius)?actor.def.roaming.collisionRadius:navigator.actorRadius)){const safe=navigator.findNearestWalkable(scene,{x:actor.x,y:actor.y},{actorRadius:Number.isFinite(actor.def.roaming?.collisionRadius)?actor.def.roaming.collisionRadius:navigator.actorRadius});if(safe){actor.x=safe.x;actor.y=safe.y;actor.path=[];actor.walking=false;actor.glamourWalk=null;}}
    if(now<actor.talkUntil){if(actor.talk.length&&now-actor.lastFrameAt>=(actor.def.sprite.talkFrameMs||actor.def.sprite.frameMs||180)){actor.frame=(actor.frame+1)%actor.talk.length;actor.lastFrameAt=now;}continue;}
    const facingInterval=Number(actor.def.sprite.idleFacingIntervalMs)||0;
    if(!actor.walking&&!actor.scriptedSequence&&facingInterval>0){if(!actor.nextFacingAt)actor.nextFacingAt=now+facingInterval;else if(now>=actor.nextFacingAt){actor.facing=actor.facing==='left'?'right':'left';actor.nextFacingAt=now+facingInterval;}}
    if(actor.glamourWalk){
     const motion=actor.glamourWalk,progress=Math.min(1,Math.max(0,(now-motion.startedAt)/motion.durationMs));
     actor.x=motion.fromX+(motion.toX-motion.fromX)*progress;actor.y=motion.fromY+(motion.toY-motion.fromY)*progress;
     if(progress>=1){actor.x=motion.toX;actor.y=motion.toY;actor.glamourWalk=null;actor.path=[];actor.walking=false;actor.nextAt=now+(cfg.minPauseMs||1800);}
    }else if(actor.walking&&actor.path.length){
     const point=actor.path[0],dx=point.x-actor.x,dy=point.y-actor.y,distance=Math.hypot(dx,dy);
     if(distance<3.5){actor.x=point.x;actor.y=point.y;actor.path.shift();if(!actor.path.length){actor.walking=false;if(actor.scriptedSequence?.oneWay){const completedSequence=actor.scriptedSequence;actor.scriptedSequence=null;actor.nextFacingAt=now+(Number(actor.def.sprite.idleFacingIntervalMs)||3000);if(typeof completedSequence.onComplete==='function')completedSequence.onComplete(actor);}else if(actor.scriptedSequence){if(actor.scriptedSequence.phase==='outbound'){actor.scriptedSequence.phase='wait';actor.scriptedSequence.waitUntil=now+actor.scriptedSequence.waitMs;if(actor.scriptedSequence.hideDuringWait)actor.hidden=true;actor.facing='left';if(typeof actor.scriptedSequence.onArrive==='function')actor.scriptedSequence.onArrive(actor);}else if(actor.scriptedSequence.phase==='return'){actor.x=actor.scriptedSequence.returnX;actor.y=actor.scriptedSequence.returnY;actor.facing=actor.scriptedSequence.returnFacing;const completedSequence=actor.scriptedSequence;actor.scriptedSequence=null;actor.nextFacingAt=now+(Number(actor.def.sprite.idleFacingIntervalMs)||3000);if(typeof completedSequence.onComplete==='function')completedSequence.onComplete(actor);}}else actor.nextAt=now+(cfg.minPauseMs||1800)+this.random()*((cfg.maxPauseMs||4200)-(cfg.minPauseMs||1800));}}
     else{if(Math.abs(dx)>Math.abs(dy))actor.facing=dx<0?'left':'right';const step=Math.min(actor.scriptedSequence?(actor.def.sprite.scriptedWalkSpeed||2.8):(cfg.speed||1),distance);actor.x+=dx/distance*step;actor.y+=dy/distance*step;}
    }else if(actor.scriptedSequence&&actor.scriptedSequence.phase==='wait'&&now>=actor.scriptedSequence.waitUntil){actor.scriptedSequence.phase='return';actor.hidden=false;actor.path=actor.scriptedSequence.returnPath||[{x:actor.scriptedSequence.returnX,y:actor.scriptedSequence.returnY}];actor.walking=true;actor.frame=0;actor.lastFrameAt=now;actor.facing=actor.scriptedSequence.returnX<actor.x?'left':'right';
    }else if(cfg.enabled&&now>=actor.nextAt){
     let best=null;
     for(let attempt=0;attempt<36&&!best;attempt++){
      const actorRadius=Number.isFinite(cfg.collisionRadius)?cfg.collisionRadius:navigator.actorRadius;
      const polygons=scene.walkable||[];
      if(!polygons.length)break;
      const polygon=polygons[Math.floor(this.random()*polygons.length)];
      const xs=polygon.points.map(point=>point.x),ys=polygon.points.map(point=>point.y);
      const target={x:Math.min(...xs)+this.random()*(Math.max(...xs)-Math.min(...xs)),y:Math.min(...ys)+this.random()*(Math.max(...ys)-Math.min(...ys))};
      if(!navigator.isWalkable(scene,target,actorRadius))continue;
      const path=navigator.findPath(scene,{x:actor.x,y:actor.y},target,{actorRadius});
      const distance=path.reduce((total,point,index)=>total+(index?Math.hypot(point.x-path[index-1].x,point.y-path[index-1].y):Math.hypot(point.x-actor.x,point.y-actor.y)),0);
      if(path.length>1&&distance>=(cfg.minTravel||40))best=path;
     }
     if(best){actor.path=best;actor.walking=true;actor.frame=0;actor.lastFrameAt=now;actor.facing=best[0].x<actor.x?'left':'right';}
     else actor.nextAt=now+(cfg.minPauseMs||1800);
    }
    if(actor.walking&&now-actor.lastFrameAt>=(actor.def.sprite.frameMs||180)){actor.frame++;actor.lastFrameAt=now;}else if(!actor.walking&&actor.idleFrames.length){const sprite=actor.def.sprite||{},min=sprite.idleFrameMinMs||sprite.frameMs||180,max=sprite.idleFrameMaxMs||min,pauseIndex=Number.isInteger(sprite.gardeningPauseFrame)?sprite.gardeningPauseFrame-1:-1,pauseMs=Number.isFinite(sprite.gardeningPauseMs)?sprite.gardeningPauseMs:0;if(!actor.nextIdleFrameAt)actor.nextIdleFrameAt=now+min+this.random()*(max-min);else if(now>=actor.nextIdleFrameAt){actor.frame=(actor.frame+1)%actor.idleFrames.length;actor.lastFrameAt=now;actor.nextIdleFrameAt=now+(actor.frame===pauseIndex&&pauseMs>0?pauseMs:min+this.random()*(max-min));}}
   }
  }
  roundTrip(sceneId,actorId,now=0,destination={x:700,y:425},waitMs=5000,onComplete=null,onArrive=null){const actor=this.load(sceneId).find(item=>item.def.id===actorId);if(!actor||actor.hidden||actor.scriptedSequence||actor.walking)return false;const route=Array.isArray(destination?.waypoints)&&destination.waypoints.length?destination.waypoints:[destination];const outboundPath=route.map(p=>({x:Number(p.x),y:Number(p.y)}));const returnPath=outboundPath.slice(0,-1).reverse().concat([{x:actor.x,y:actor.y}]);actor.scriptedSequence={phase:'outbound',returnX:actor.x,returnY:actor.y,returnFacing:actor.facing,returnPath,waitMs:Math.max(0,waitMs),waitUntil:0,hideDuringWait:destination?.hideDuringWait!==false,onComplete,onArrive};actor.path=outboundPath;actor.walking=true;actor.frame=0;actor.lastFrameAt=now;actor.facing=actor.path[0].x<actor.x?'left':'right';actor.talkUntil=0;actor.nextFacingAt=0;return true;}
  walkTo(sceneId,actorId,now=0,waypoints=[],onComplete=null){const actor=this.load(sceneId).find(item=>item.def.id===actorId);if(!actor||actor.hidden||actor.scriptedSequence||actor.walking||!Array.isArray(waypoints)||!waypoints.length)return false;const path=waypoints.map(point=>({x:Number(point.x),y:Number(point.y)}));if(path.some(point=>!Number.isFinite(point.x)||!Number.isFinite(point.y)))return false;actor.scriptedSequence={phase:'outbound',oneWay:true,onComplete};actor.path=path;actor.walking=true;actor.frame=0;actor.lastFrameAt=now;actor.facing=path[0].x<actor.x?'left':'right';actor.talkUntil=0;actor.nextFacingAt=0;return true;}
  setPosition(sceneId,actorId,position,now=0){const actor=this.load(sceneId).find(item=>item.def.id===actorId);if(!actor||!Number.isFinite(position?.x)||!Number.isFinite(position?.y))return false;actor.x=position.x;actor.y=position.y;actor.facing=position.facing||actor.facing;actor.path=[];actor.walking=false;actor.scriptedSequence=null;actor.glamourWalk=null;actor.walkingOff=false;actor.hidden=false;actor.frame=0;actor.lastFrameAt=now;actor.talkUntil=0;actor.nextFacingAt=now+(Number(actor.def.sprite.idleFacingIntervalMs)||3000);return true;}
  setHidden(sceneId,actorId,hidden=true){const actor=this.load(sceneId).find(item=>item.def.id===actorId);if(!actor)return false;actor.hidden=!!hidden;return true;}
  setPaused(sceneId,actorId,paused=true,now=0){const actor=this.load(sceneId).find(item=>item.def.id===actorId);if(!actor)return false;actor.paused=!!paused;if(actor.paused){actor.path=[];actor.walking=false;actor.glamourWalk=null;}else actor.nextAt=now+(actor.def.roaming?.minPauseMs||1800);return true;}
  walkOff(sceneId,actorId,now=0){const actor=this.load(sceneId).find(item=>item.def.id===actorId);if(!actor||actor.hidden)return false;actor.walkingOff=true;actor.walking=true;actor.path=[];actor.facing='right';actor.frame=0;actor.lastFrameAt=now;actor.talkUntil=0;return true;}
  glamourWalk(sceneId,actorId,now=0,durationMs=760,targetX=null){const actor=this.load(sceneId).find(item=>item.def.id===actorId);if(!actor||actor.hidden)return false;const sprite=actor.def.sprite||{};if(!sprite.glamourWalkFrames?.right?.length||!sprite.glamourIdle)return false;actor.walk={right:sprite.glamourWalkFrames.right.map(path=>this.image(path)),left:(sprite.glamourWalkFrames.left||[]).map(path=>this.image(path))};actor.walkRight=actor.walk.right;actor.walkLeft=actor.walk.left;actor.idle=this.image(sprite.glamourIdle);actor.idleFrames=[];const destination=Number.isFinite(targetX)?targetX:actor.x+(actor.facing==='left'?-180:180);actor.facing=destination<actor.x?'left':'right';actor.glamourWalk={startedAt:now,durationMs:Math.max(1,durationMs),fromX:actor.x,fromY:actor.y,toX:destination,toY:actor.y};actor.path=[];actor.walking=true;actor.walkingOff=false;actor.frame=0;actor.lastFrameAt=now;actor.talkUntil=0;actor.nextAt=now+Math.max(1,durationMs);return true;}
  talk(sceneId,actorId,now=0){const actor=this.load(sceneId).find(item=>item.def.id===actorId);if(!actor)return false;actor.paused=false;actor.talkUntil=now+(actor.def.sprite.talkDurationMs||((actor.def.sprite.talkFrameMs||actor.def.sprite.frameMs||180)*Math.max(1,actor.talk.length)));actor.frame=0;actor.lastFrameAt=now;actor.path=[];actor.walking=false;actor.nextIdleFrameAt=actor.talkUntil;return true;}
  drawActorImage(ctx,actor,image,x,y,width,height){
   const sprite=actor.def.sprite||{},overlay=sprite.headOverlay;
   ctx.drawImage(image,x,y,width,height);
   if(!overlay)return;
   const source=overlay.source==='idle'?actor.idle:overlay.source?actor.headOverlayImage:null;
   const src=overlay.sourceRect,dst=overlay.destRect;
   if(!source||!source.complete||!source.naturalWidth||!source.naturalHeight||!src||!dst)return;
   // Rectangles are expressed in the selected source frame's native pixel coordinates.
   // Destination coordinates are expressed in the currently rendered frame's native pixel coordinates.
   const sx=src.x,sy=src.y,sw=src.width,sh=src.height;
   const dx=x+(dst.x/image.naturalWidth)*width,dy=y+(dst.y/image.naturalHeight)*height;
   const dw=(dst.width/image.naturalWidth)*width,dh=(dst.height/image.naturalHeight)*height;
   ctx.drawImage(source,sx,sy,sw,sh,dx,dy,dw,dh);
  }
  reset(sceneId,actorId=null){
   const actors=this.load(sceneId).filter(actor=>!actorId||actor.def.id===actorId);
   for(const actor of actors){actor.x=actor.def.spawn.x;actor.y=actor.def.spawn.y;actor.facing=actor.def.spawn.facing||'right';actor.path=[];actor.walking=false;actor.nextAt=0;actor.lastFrameAt=0;actor.frame=0;actor.talkUntil=0;actor.nextIdleFrameAt=0;actor.hidden=!!actor.def.hidden;actor.paused=false;actor.walkingOff=false;actor.glamourWalk=null;actor.scriptedSequence=null;actor.nextFacingAt=0;actor.idle=this.image(actor.def.sprite.idle);actor.idleFrames=(actor.def.sprite.idleFrames||[]).map(path=>this.image(path));actor.walk=(actor.def.sprite.walkFrames||[]).map(path=>this.image(path));actor.talk=(actor.def.sprite.talkFrames||[]).map(path=>this.image(path));}
   return actors.length;
  }
  drawActor(ctx,sceneId,actorId,scaleAt=()=>1,now=0){
   const scene=this.registry.get(sceneId),actor=this.load(sceneId).find(item=>item.def.id===actorId);
   if(!scene||!actor||actor.hidden)return false;
   const talking=now<actor.talkUntil&&actor.talk.length,walkFrames=Array.isArray(actor.walk)?actor.walk:actor.facing==='left'?(actor.walkLeft||[]):(actor.walkRight||[]),images=talking?actor.talk.filter(image=>image.complete&&image.naturalWidth>0&&image.naturalHeight>0):actor.walking?walkFrames.filter(image=>image.complete&&image.naturalWidth>0&&image.naturalHeight>0):[],idleFrames=actor.idleFrames.filter(image=>image.complete&&image.naturalWidth>0&&image.naturalHeight>0),image=images.length?images[actor.frame%images.length]:idleFrames.length?idleFrames[actor.frame%idleFrames.length]:actor.idle;
   if(!image||!image.complete||!image.naturalWidth||!image.naturalHeight)return false;
   const sceneNpcMultiplier=actor.def.scale?.useSceneNpcScale===false?1:((scene.depth?.npcScaleMultiplier)||1),height=(actor.def.scale?.height||100)*(actor.def.scale?.multiplier||1)*scaleAt(actor.y)*sceneNpcMultiplier,width=height*image.naturalWidth/image.naturalHeight,drawY=actor.y+(actor.walkingOff?20:0)-(actor.def.id==='reyes'&&!actor.walkingOff?10:0);
   ctx.save();const clip=actor.scriptedSequence?(actor.def.scriptedClip||actor.def.clip):actor.def.clip;if(clip){ctx.beginPath();ctx.rect(clip.x,clip.y,clip.width,clip.height);ctx.clip();}if(actor.facing==='left'){ctx.translate(actor.x,actor.y);ctx.scale(-1,1);this.drawActorImage(ctx,actor,image,-width/2,drawY-actor.y-height,width,height);}else this.drawActorImage(ctx,actor,image,actor.x-width/2,drawY-height,width,height);ctx.restore();return true;
  }
  draw(ctx,sceneId,scaleAt=()=>1,now=0){
   const scene=this.registry.get(sceneId);if(!scene)return;
   const actors=this.load(sceneId).filter(actor=>!actor.hidden).slice().sort((a,b)=>a.y-b.y);
   actors.forEach(actor=>{
    const talking=now<actor.talkUntil&&actor.talk.length,walkFrames=Array.isArray(actor.walk)?actor.walk:actor.facing==='left'?(actor.walkLeft||[]):(actor.walkRight||[]),images=talking?actor.talk.filter(image=>image.complete&&image.naturalWidth>0&&image.naturalHeight>0):actor.walking?walkFrames.filter(image=>image.complete&&image.naturalWidth>0&&image.naturalHeight>0):[];
    const idleFrames=actor.idleFrames.filter(image=>image.complete&&image.naturalWidth>0&&image.naturalHeight>0),image=images.length?images[actor.frame%images.length]:idleFrames.length?idleFrames[actor.frame%idleFrames.length]:actor.idle;
    if(!image||!image.complete||!image.naturalWidth||!image.naturalHeight)return;
    const height=(actor.def.scale&&actor.def.scale.height||100)*(actor.def.scale&&actor.def.scale.multiplier||1)*scaleAt(actor.y)*(actor.def.scale?.useSceneNpcScale===false?1:((scene.depth&&scene.depth.npcScaleMultiplier)||1));
    const width=height*image.naturalWidth/image.naturalHeight;
    ctx.save();const activeClip=actor.scriptedSequence?(actor.def.scriptedClip||actor.def.clip):actor.def.clip;if(activeClip){const clip=activeClip;ctx.beginPath();ctx.rect(clip.x,clip.y,clip.width,clip.height);ctx.clip();}if(actor.facing==='left'){ctx.translate(actor.x,actor.y);ctx.scale(-1,1);this.drawActorImage(ctx,actor,image,-width/2,-height,width,height);}else this.drawActorImage(ctx,actor,image,actor.x-width/2,actor.y-height,width,height);ctx.restore();
   });
  }
  drawDepthSorted(ctx,sceneId,scaleAt,now,player,drawPlayer,drawProp,options={}){
   const scene=this.registry.get(sceneId);if(!scene)return;
   const layerId=options.layerId||null,layering=scene.layering||{},inside=(p,poly)=>{if(!poly||!Array.isArray(poly.points))return false;let hit=false;for(let i=0,j=poly.points.length-1;i<poly.points.length;j=i++){const a=poly.points[i],b=poly.points[j];if(((a.y>p.y)!==(b.y>p.y))&&(p.x<(b.x-a.x)*(p.y-a.y)/(b.y-a.y)+a.x))hit=!hit;}return hit;},actorLayer=actor=>{const zones=layering.actorLayerZones||[];for(const zone of zones)if(zone.actorId===actor.def.id&&inside({x:actor.x,y:actor.y},zone))return zone.layerId;return actor.def.renderLayer||layering.defaultActorLayer||"world";};
   const actorIds=Array.isArray(options.actorIds)?new Set(options.actorIds):null;
   const items=this.load(sceneId).filter(actor=>!actor.hidden&&(!actorIds||actorIds.has(actor.def.id))&&(!layerId||actorLayer(actor)===layerId)).map(actor=>({kind:'npc',footY:actor.y,actor}));
   if(player&&typeof drawPlayer==='function'&&(!layerId||(layering.playerLayer||"world")===layerId))items.push({kind:'player',footY:player.footY});
   if(scene.scooter&&scene.scooter.present&&scene.scooter.asset&&typeof drawProp==='function'&&(!layerId||(layering.propLayer||"world")===layerId))items.push({kind:'prop',footY:scene.scooter.position.y});
   items.sort((a,b)=>a.footY-b.footY);
   items.forEach(item=>{
    if(item.kind==='player'){drawPlayer();return;}
    if(item.kind==='prop'){drawProp();return;}
    const actor=item.actor,talking=now<actor.talkUntil&&actor.talk.length,walkFrames=Array.isArray(actor.walk)?actor.walk:actor.facing==='left'?(actor.walkLeft||[]):(actor.walkRight||[]),images=talking?actor.talk.filter(image=>image.complete&&image.naturalWidth>0&&image.naturalHeight>0):actor.walking?walkFrames.filter(image=>image.complete&&image.naturalWidth>0&&image.naturalHeight>0):[],idleFrames=actor.idleFrames.filter(image=>image.complete&&image.naturalWidth>0&&image.naturalHeight>0),image=images.length?images[actor.frame%images.length]:idleFrames.length?idleFrames[actor.frame%idleFrames.length]:actor.idle;
    if(!image||!image.complete||!image.naturalWidth||!image.naturalHeight)return;
    const height=(actor.def.scale&&actor.def.scale.height||100)*(actor.def.scale&&actor.def.scale.multiplier||1)*scaleAt(actor.y)*(actor.def.scale?.useSceneNpcScale===false?1:((scene.depth&&scene.depth.npcScaleMultiplier)||1)),width=height*image.naturalWidth/image.naturalHeight;
    ctx.save();if(actor.def.clip){const clip=actor.def.clip;ctx.beginPath();ctx.rect(clip.x,clip.y,clip.width,clip.height);ctx.clip();}if(actor.facing==='left'){ctx.translate(actor.x,actor.y);ctx.scale(-1,1);this.drawActorImage(ctx,actor,image,-width/2,-height,width,height);}else this.drawActorImage(ctx,actor,image,actor.x-width/2,actor.y-height,width,height);ctx.restore();
   });
  }
  hitTest(sceneId,mx,my,scaleAt=()=>1){
   const scene=this.registry.get(sceneId);if(!scene)return null;
   const actors=this.load(sceneId).filter(actor=>!actor.hidden).slice().reverse();
   for(const actor of actors){const height=(actor.def.scale&&actor.def.scale.height||100)*(actor.def.scale&&actor.def.scale.multiplier||1)*scaleAt(actor.y)*(actor.def.scale?.useSceneNpcScale===false?1:((scene.depth&&scene.depth.npcScaleMultiplier)||1)),image=actor.idle,width=image&&image.naturalHeight?height*image.naturalWidth/image.naturalHeight:height*.8,left=actor.x-width/2,top=actor.y-height;if(mx>=left&&mx<=left+width&&my>=top&&my<=actor.y){const clip=actor.scriptedSequence?(actor.def.scriptedClip||actor.def.clip):actor.def.clip;if(clip&&(mx<clip.x||mx>clip.x+clip.width||my<clip.y||my>clip.y+clip.height))continue;return {...actor.def,x:left,y:top,w:width,h:height,interactionPoints:[{x:actor.x-90,y:actor.y},{x:actor.x+90,y:actor.y}]};}}
   return null;
  }
 }
 root.LSJRuntimeSceneActors={RuntimeSceneActors};
})(window);
