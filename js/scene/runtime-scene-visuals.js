/* Generic renderer for scene-authored visual states and material maps. */
(function(root){
 'use strict';
 class RuntimeSceneVisuals{
  constructor({sceneRegistry,assetUrl,ImageCtor}={}){
   if(!sceneRegistry||typeof sceneRegistry.get!=='function')throw new Error('SceneRegistry is required');
   if(typeof assetUrl!=='function')throw new Error('assetUrl is required');
   this.registry=sceneRegistry;this.assetUrl=assetUrl;this.ImageCtor=ImageCtor||Image;this.cache=new Map();this.transitions=new Map();
  }
  image(path){
   if(!path)return null;
   if(!this.cache.has(path)){const image=new this.ImageCtor();image.src=this.assetUrl(path);this.cache.set(path,image);}
   return this.cache.get(path);
  }
  drawProps(ctx,sceneId,scaleAt=()=>1){
   const scene=this.registry.get(sceneId);if(!scene||!scene.scooter||!scene.scooter.present||!scene.scooter.asset)return;
   const scooter=scene.scooter,image=this.image(scooter.asset);if(!image||!image.complete||!image.naturalWidth||!image.naturalHeight)return;
   const footY=scooter.position.y,height=220*scaleAt(footY),width=height*image.naturalWidth/image.naturalHeight;
   ctx.drawImage(image,scooter.position.x-width/2,footY-height,width,height);
  }
  drawPlacedSprites(ctx,sceneId){
   const scene=this.registry.get(sceneId);if(!scene)return;
   (scene.props||[]).filter(prop=>prop.visible!==false).forEach(prop=>{
    const image=this.image(prop.asset);if(!image||!image.complete||!image.naturalWidth||!image.naturalHeight)return;
    const x=prop.position.x,y=prop.position.y,w=prop.width,h=prop.height;
    ctx.save();ctx.translate(x+w/2,y+h/2);if(prop.rotation)ctx.rotate(prop.rotation*Math.PI/180);if(prop.flipX)ctx.scale(-1,1);ctx.drawImage(image,-w/2,-h/2,w,h);ctx.restore();
   });
  }
  drawForeground(ctx,sceneId,regionId=null){
   const scene=this.registry.get(sceneId);if(!scene)return;
   const background=this.image(scene.background&&scene.background.src);if(!background||!background.complete||!background.naturalWidth)return;
   (scene.foregroundOcclusion||[]).filter(region=>!regionId||region.id===regionId).forEach(region=>{if(!Array.isArray(region.points)||region.points.length<3)return;ctx.save();ctx.beginPath();region.points.forEach((point,index)=>index?ctx.lineTo(point.x,point.y):ctx.moveTo(point.x,point.y));ctx.closePath();ctx.clip();ctx.drawImage(background,0,0,scene.size.width,scene.size.height);ctx.restore();});
  }
  drawMaskOrderedActors(ctx,sceneId,drawActor){
   const scene=this.registry.get(sceneId);if(!scene)return;
   const actors=(scene.characters||[]).filter(actor=>actor.enabled!==false&&actor.spawn);
   const masks=(scene.foregroundOcclusion||[]).filter(mask=>Array.isArray(mask.points)&&mask.points.length>=3);
   const nodes=[...actors.map(actor=>({type:'actor',id:actor.id})),...masks.map(mask=>({type:'mask',id:mask.id}))];
   const edges=new Map(nodes.map(node=>[node.id+'|'+node.type,[]])),indegree=new Map(nodes.map(node=>[node.id+'|'+node.type,0]));
   const link=(from,to)=>{const a=from.id+'|'+from.type,b=to.id+'|'+to.type;if(!edges.has(a)||!indegree.has(b))return;edges.get(a).push(b);indegree.set(b,indegree.get(b)+1);};
   masks.forEach(mask=>actors.forEach(actor=>{const side=mask.actorOrder?.[actor.id];link(side==='front'?{type:'mask',id:mask.id}:{type:'actor',id:actor.id},side==='front'?{type:'actor',id:actor.id}:{type:'mask',id:mask.id});}));
   const queue=nodes.filter(node=>indegree.get(node.id+'|'+node.type)===0),ordered=[];
   while(queue.length){const node=queue.shift(),key=node.id+'|'+node.type;ordered.push(node);for(const next of edges.get(key)||[]){indegree.set(next,indegree.get(next)-1);if(indegree.get(next)===0){const split=next.lastIndexOf('|');queue.push({id:next.slice(0,split),type:next.slice(split+1)});}}}
   if(ordered.length!==nodes.length){console.warn('Conflicting per-mask NPC ordering in '+sceneId+'; using actors behind all masks.');actors.forEach(actor=>drawActor(actor.id));masks.forEach(mask=>this.drawForeground(ctx,sceneId,mask.id));return;}
   ordered.forEach(node=>{if(node.type==='actor')drawActor(node.id);else this.drawForeground(ctx,sceneId,node.id);});
  }
  drawCharacters(ctx,sceneId,scaleAt=()=>1){
   const scene=this.registry.get(sceneId);if(!scene)return;
   (scene.characters||[]).filter(character=>character.enabled!==false&&character.spawn&&character.sprite&&character.sprite.idle).forEach(character=>{
    const image=this.image(character.sprite.idle);if(!image||!image.complete||!image.naturalWidth||!image.naturalHeight)return;
    const footY=character.spawn.y;
    const height=(character.scale&&character.scale.height||100)*(character.scale&&character.scale.multiplier||1)*scaleAt(footY)*((scene.depth&&scene.depth.npcScaleMultiplier)||1);
    const width=height*image.naturalWidth/image.naturalHeight;
    ctx.save();if(character.spawn.facing==='left'){ctx.translate(character.spawn.x,footY);ctx.scale(-1,1);ctx.drawImage(image,-width/2,-height,width,height);}else ctx.drawImage(image,character.spawn.x-width/2,footY-height,width,height);ctx.restore();
   });
  }
  draw(ctx,sceneId,objectState,now=0){
   const scene=this.registry.get(sceneId);if(!scene)return;
   Object.entries(scene.states||{}).forEach(([key,definition])=>{
    const value=objectState.get(sceneId,key);
    if(definition.animation&&definition.animation.type==='crossfade'&&definition.visual==='base-art-is-open'){
     const target=value==='closed'?1:0,id=sceneId+':'+key;
     let alpha=this.transitions.get(id);
     if(!alpha){alpha={value:target,last:now};this.transitions.set(id,alpha);}
     const elapsed=alpha.last?Math.max(0,Math.min(50,now-alpha.last)):16;
     alpha.value+=(target-alpha.value)*Math.min(1,elapsed/(definition.animation.durationMs||220));
     alpha.last=now;
     const image=this.image(definition.closedAsset);
     if(image&&image.complete&&image.naturalWidth>0&&alpha.value>0.001){ctx.save();ctx.globalAlpha=alpha.value;ctx.drawImage(image,0,0,scene.size.width,scene.size.height);ctx.restore();}
     return;
    }
    const path=value==='open'?definition.openAsset:definition.closedAsset,image=this.image(path);
    if(image&&image.complete&&image.naturalWidth>0)ctx.drawImage(image,0,0,scene.size.width,scene.size.height);
   });
   const bump=this.image(scene.maps&&scene.maps.bump);
   if(bump&&bump.complete&&bump.naturalWidth>0){ctx.save();ctx.globalAlpha=.10;ctx.globalCompositeOperation='soft-light';ctx.drawImage(bump,0,0,scene.size.width,scene.size.height);ctx.restore();}
  }
 }
 root.LSJRuntimeSceneVisuals={RuntimeSceneVisuals};
})(window);
