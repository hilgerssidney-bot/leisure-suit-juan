/* Shared, scene-independent screen-direction contract for patinete travel. */
(function(root){
  'use strict';
  const SCREEN_DIRECTION=Object.freeze({
    departure:Object.freeze({edge:'left',direction:'left'}),
    arrival:Object.freeze({edge:'left',direction:'right'})
  });
  function createTravelPlan({sourceScene,destinationScene,arrivalPoint}={}){
    if(!sourceScene||!sourceScene.id||!sourceScene.size)throw new Error('sourceScene with id and size is required');
    if(!destinationScene||!destinationScene.id||!destinationScene.size)throw new Error('destinationScene with id and size is required');
    if(!arrivalPoint||!Number.isFinite(arrivalPoint.x)||!Number.isFinite(arrivalPoint.y))throw new Error('arrivalPoint with finite x and y is required');
    if(arrivalPoint.x<0||arrivalPoint.y<0||arrivalPoint.x>destinationScene.size.width||arrivalPoint.y>destinationScene.size.height)throw new Error('arrivalPoint must be inside destination scene bounds');
    return Object.freeze({
      sourceSceneId:sourceScene.id,
      destinationSceneId:destinationScene.id,
      sameScene:sourceScene.id===destinationScene.id,
      requiresSceneReload:sourceScene.id!==destinationScene.id,
      departure:Object.freeze({...SCREEN_DIRECTION.departure}),
      arrival:Object.freeze({...SCREEN_DIRECTION.arrival,anchor:Object.freeze({x:arrivalPoint.x,y:arrivalPoint.y})})
    });
  }
  root.LSJPatineteTravel=Object.freeze({SCREEN_DIRECTION,createTravelPlan});
})(window);
