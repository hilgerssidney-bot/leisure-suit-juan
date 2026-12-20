/* Selects the legacy walk renderer or the opt-in patinete ride cycle. */
(function(root){
  'use strict';
  class PatineteActorRenderer{
    constructor({rideAnimation}={}){
      if(!rideAnimation||typeof rideAnimation.update!=='function'||typeof rideAnimation.draw!=='function')throw new Error('rideAnimation with update() and draw() is required');
      this.rideAnimation=rideAnimation;
    }
    draw({mode='walking',context,walk,ride,deltaMs=0}={}){
      if(!context)throw new Error('A 2D drawing context is required');
      if(mode==='riding'){
        if(!ride||typeof ride!=='object')throw new Error('Ride drawing coordinates are required');
        this.rideAnimation.update(deltaMs);
        return this.rideAnimation.draw(context,ride);
      }
      if(mode!=='walking')throw new Error('Unsupported actor render mode: '+mode);
      if(typeof walk!=='function')throw new Error('A walking renderer callback is required');
      walk();
      return true;
    }
  }
  root.LSJPatineteActorRenderer=Object.freeze({PatineteActorRenderer});
})(window);
