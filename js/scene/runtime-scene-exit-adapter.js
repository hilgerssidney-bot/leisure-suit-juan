/* Resolves canonical scene exits from the hotspot the player interacts with. */
(function(root){
  'use strict';
  function overlapArea(a,b){
    if(!a||!b)return 0;
    const ax=a.x,ay=a.y,aw=a.width??a.w,ah=a.height??a.h;
    const bx=b.x,by=b.y,bw=b.width??b.w,bh=b.height??b.h;
    if(![ax,ay,aw,ah,bx,by,bw,bh].every(Number.isFinite))return 0;
    return Math.max(0,Math.min(ax+aw,bx+bw)-Math.max(ax,bx))*
      Math.max(0,Math.min(ay+ah,by+bh)-Math.max(ay,by));
  }
  class RuntimeSceneExitAdapter{
    constructor({sceneRegistry}={}){
      if(!sceneRegistry)throw new Error('SceneRegistry is required');
      this.sceneRegistry=sceneRegistry;
    }
    isAvailable(exit,flags={}){
      if(!exit)return false;
      if(exit.requiresFlag&&!flags[exit.requiresFlag])return false;
      if(Array.isArray(exit.requiresFlags)&&!exit.requiresFlags.every(flag=>!!flags[flag]))return false;
      return true;
    }
    findForHotspot(sceneId,hit){
      const scene=this.sceneRegistry.get(sceneId);
      if(!scene||!hit)return null;
      const bounds={x:hit.x,y:hit.y,width:hit.w,height:hit.h};
      return (scene.exits||[])
        .map(exit=>({exit,area:overlapArea(exit.bounds,bounds)}))
        .filter(match=>match.area>0)
        .sort((a,b)=>b.area-a.area)[0]?.exit||null;
    }
  }
  root.LSJRuntimeSceneExitAdapter={RuntimeSceneExitAdapter,overlapArea};
})(window);
