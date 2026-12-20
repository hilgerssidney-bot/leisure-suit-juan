/* Generic renderer for scene-authored visual states and material maps. */
(function(root){
 'use strict';
 class RuntimeSceneVisuals{
  constructor({sceneRegistry,assetUrl,ImageCtor}={}){
   if(!sceneRegistry||typeof sceneRegistry.get!=='function')throw new Error('SceneRegistry is required');
   if(typeof assetUrl!=='function')throw new Error('assetUrl is required');
   this.registry=sceneRegistry;this.assetUrl=assetUrl;this.ImageCtor=ImageCtor||Image;this.cache=new Map();
  }
  image(path){
   if(!path)return null;
   if(!this.cache.has(path)){const image=new this.ImageCtor();image.src=this.assetUrl(path);this.cache.set(path,image);}
   return this.cache.get(path);
  }
  draw(ctx,sceneId,objectState){
   const scene=this.registry.get(sceneId);if(!scene)return;
   Object.entries(scene.states||{}).forEach(([key,definition])=>{
    const value=objectState.get(sceneId,key);
    const path=value==='open'?definition.openAsset:definition.closedAsset;
    const image=this.image(path);
    if(image&&image.complete&&image.naturalWidth>0)ctx.drawImage(image,0,0,scene.size.width,scene.size.height);
   });
   const bump=this.image(scene.maps&&scene.maps.bump);
   if(bump&&bump.complete&&bump.naturalWidth>0){
    ctx.save();ctx.globalAlpha=.10;ctx.globalCompositeOperation='soft-light';
    ctx.drawImage(bump,0,0,scene.size.width,scene.size.height);ctx.restore();
   }
  }
 }
 root.LSJRuntimeSceneVisuals={RuntimeSceneVisuals};
})(window);
