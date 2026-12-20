/* Builds the travel index from explicitly authored canonical scene metadata. */
(function(root){
  'use strict';
  function buildWorldRegistry(sceneRegistry,{WorldRegistry=root.LSJWorldRegistry?.WorldRegistry}={}){
    if(!sceneRegistry||typeof sceneRegistry.list!=='function')throw new Error('sceneRegistry.list() is required');
    if(typeof WorldRegistry!=='function')throw new Error('WorldRegistry is required');
    const scenes=sceneRegistry.list();
    const bySceneId=new Map(scenes.map(scene=>[scene.id,scene]));
    const world=new WorldRegistry(sceneRegistry);
    const errors=[];
    scenes.forEach(scene=>{
      const meta=scene.worldLocation;
      if(!meta)return;
      if(!meta.id||!meta.name||!['indoor','outdoor'].includes(meta.environment)){
        errors.push(scene.id+': worldLocation requires id, name and indoor/outdoor environment');
        return;
      }
      const connections=[];
      (scene.exits||[]).forEach((exit,index)=>{
        const targetScene=bySceneId.get(exit.destinationSceneId);
        if(!targetScene)return;
        const targetMeta=targetScene.worldLocation;
        if(!targetMeta)return;
        if(!exit.travelMode||!exit.targetEntryPointId)return;
        connections.push({
          to:targetMeta.id,
          entryPointId:exit.targetEntryPointId,
          travelMode:exit.travelMode,
          ...(exit.requiresDiscovery!==undefined?{requiresDiscovery:exit.requiresDiscovery}:{}),
          ...(Array.isArray(exit.requiresFlags)?{requiresFlags:[...exit.requiresFlags]}:{})
        });
      });
      try{
        world.registerLocation({
          id:meta.id,
          sceneId:scene.id,
          name:meta.name,
          environment:meta.environment,
          scooterAccess:meta.scooterAccess===true,
          ...(meta.map?{map:{x:meta.map.x,y:meta.map.y}}:{}),
          connections
        });
      }catch(error){errors.push(scene.id+': '+error.message);}
    });
    errors.push(...world.validateConnections());
    return {world,errors};
  }
  root.LSJSceneWorldIndex=Object.freeze({buildWorldRegistry});
})(window);
