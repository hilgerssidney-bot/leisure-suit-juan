/* Resolve canonical Bedroom object states to the existing Scene Lab artwork layers. */
(function(root){
  'use strict';
  const LAYERS={
    dresser:{open:'dresserOpen'},
    wardrobe:{open:'wardrobeOpen'},
    window:{open:'windowOpen',closed:'windowClosed'},
    bedroomDoor:{open:'bedroomDoorOpen'}
  };
  function getActiveBedroomLayers(state){
    if(!state||typeof state.isOpen!=='function')throw new Error('A runtime object-state manager is required');
    const active=[];
    Object.entries(LAYERS).forEach(([key,variants])=>{
      const value=state.isOpen('bedroom',key)?'open':'closed';
      const layer=variants[value];
      if(layer)active.push(layer);
    });
    return active;
  }
  root.LSJRuntimeSceneStateLayers={getActiveBedroomLayers};
})(window);
