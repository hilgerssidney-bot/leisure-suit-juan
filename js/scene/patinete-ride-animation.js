/* Canonical eight-frame Juan + patinete ride-cycle adapter. Rendering is opt-in via the host runtime. */
(function(root){
  'use strict';
  const DEFAULT_FRAME_DURATION_MS=100;
  const CANONICAL_FRAME_PATHS=Object.freeze(Array.from({length:8},(_,index)=>
    'assets/patinette/juan-patinete-ride-'+String(index+1).padStart(2,'0')+'.png'
  ));
  class RideAnimation{
    constructor({frames=CANONICAL_FRAME_PATHS,frameDurationMs=DEFAULT_FRAME_DURATION_MS,imageFactory=()=>new Image()}={}){
      if(!Array.isArray(frames)||frames.length!==8||frames.some(path=>typeof path!=='string'||!path.trim()))throw new Error('Exactly eight valid ride frame paths are required');
      if(!Number.isFinite(frameDurationMs)||frameDurationMs<=0)throw new Error('frameDurationMs must be a positive number');
      if(typeof imageFactory!=='function')throw new Error('imageFactory must be a function');
      this.images=frames.map(path=>{const image=imageFactory();image.src=path;return image;});
      this.frameDurationMs=frameDurationMs;
      this.elapsedMs=0;
      this.frameIndex=0;
    }
    reset(){this.elapsedMs=0;this.frameIndex=0;return this.frameIndex;}
    update(deltaMs){
      if(!Number.isFinite(deltaMs)||deltaMs<0)throw new Error('deltaMs must be a non-negative number');
      this.elapsedMs+=deltaMs;
      const steps=Math.floor(this.elapsedMs/this.frameDurationMs);
      if(steps>0){this.frameIndex=(this.frameIndex+steps)%this.images.length;this.elapsedMs-=steps*this.frameDurationMs;}
      return this.frameIndex;
    }
    draw(context,{centerX,footY,height}={}){
      if(!context||typeof context.drawImage!=='function')throw new Error('A 2D drawing context is required');
      if(![centerX,footY,height].every(Number.isFinite)||height<=0)throw new Error('centerX, footY and positive height are required');
      const image=this.images[this.frameIndex];
      if(!image||!image.complete||!(image.naturalWidth||image.width)||!(image.naturalHeight||image.height))return false;
      const scaledHeight=height*.9;
      // Keep every ride frame inside the same destination box. Individual PNGs can have
      // slightly different canvas proportions, which otherwise makes Juan pulse in size.
      const maxAspect=this.images.reduce((max,frame)=>{
        const w=frame?.naturalWidth||frame?.width||0;
        const h=frame?.naturalHeight||frame?.height||0;
        return h>0?Math.max(max,w/h):max;
      },0);
      const width=scaledHeight*(maxAspect||((image.naturalWidth||image.width)/(image.naturalHeight||image.height)));
      context.drawImage(image,centerX-width/2,footY-scaledHeight,width,scaledHeight);
      return true;
    }
    getFrameIndex(){return this.frameIndex;}
    getReadyFrameCount(){return this.images.filter(image=>image.complete&&(image.naturalWidth||image.width)>0).length;}
  }
  root.LSJPatineteRideAnimation=Object.freeze({RideAnimation,CANONICAL_FRAME_PATHS,DEFAULT_FRAME_DURATION_MS});
})(window);
