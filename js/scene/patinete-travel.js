/* Shared, scene-independent screen-direction contract for patinete travel. */
(function(root){
  'use strict';
  const TRANSIT_STAGES=Object.freeze([
    Object.freeze({id:'villena-street',background:'assets/scenes/patinette-transit/LSJ_Patinette_Transit_01_Villena_Street.png',direction:'left',entryEdge:'right',exitEdge:'left'}),
    Object.freeze({id:'villena-plaza',background:'assets/scenes/patinette-transit/LSJ_Patinette_Transit_02_Villena_Plaza.png',direction:'right',entryEdge:'left',exitEdge:'right'}),
    Object.freeze({id:'avenida-constitucion',background:'assets/scenes/patinette-transit/LSJ_Patinette_Transit_03_Avenida_Constitucion.png',direction:'left',entryEdge:'right',exitEdge:'left'}),
    Object.freeze({id:'campo',background:'assets/scenes/patinette-transit/LSJ_Patinette_Transit_04_Campo.png',direction:'right',entryEdge:'left',exitEdge:'right'}),
    Object.freeze({id:'estadio-la-solana',background:'assets/scenes/patinette-transit/LSJ_Patinette_Transit_05_Estadio_La_Solana.png',direction:'left',entryEdge:'right',exitEdge:'left'})
  ]);
  const SCREEN_DIRECTION=Object.freeze({
    departure:Object.freeze({edge:'left',direction:'left'}),
    arrival:Object.freeze({edge:'left',direction:'right'})
  });
  let previousPairKey=null;
  function selectTransitStages({random=Math.random,previousPairKey:previous=null}={}){
    if(typeof random!=='function')throw new Error('random must be a function');
    const indices=TRANSIT_STAGES.map((_,i)=>i);
    for(let i=indices.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[indices[i],indices[j]]=[indices[j],indices[i]];}
    let selected=indices.slice(0,2).sort((a,b)=>a-b);
    const key=selected.join(',');
    if(key===(previous??previousPairKey)){
      const alternatives=[];
      for(let a=0;a<TRANSIT_STAGES.length;a++)for(let b=a+1;b<TRANSIT_STAGES.length;b++)if(a!==selected[0]||b!==selected[1])alternatives.push([a,b]);
      selected=alternatives[Math.min(alternatives.length-1,Math.floor(random()*alternatives.length))];
    }
    previousPairKey=selected.join(',');
    return Object.freeze(selected.map(index=>TRANSIT_STAGES[index]));
  }
  function createTravelPlan({sourceScene,destinationScene,arrivalPoint,random,previousPairKey:previous}={}){
    if(!sourceScene||!sourceScene.id||!sourceScene.size)throw new Error('sourceScene with id and size is required');
    if(!destinationScene||!destinationScene.id||!destinationScene.size)throw new Error('destinationScene with id and size is required');
    if(!arrivalPoint||!Number.isFinite(arrivalPoint.x)||!Number.isFinite(arrivalPoint.y))throw new Error('arrivalPoint with finite x and y is required');
    if(arrivalPoint.x<0||arrivalPoint.y<0||arrivalPoint.x>destinationScene.size.width||arrivalPoint.y>destinationScene.size.height)throw new Error('arrivalPoint must be inside destination scene bounds');
    return Object.freeze({
      sourceSceneId:sourceScene.id,
      destinationSceneId:destinationScene.id,
      sameScene:sourceScene.id===destinationScene.id,
      transitStages:selectTransitStages({random,previousPairKey:previous}),
      requiresSceneReload:sourceScene.id!==destinationScene.id,
      departure:Object.freeze({...SCREEN_DIRECTION.departure}),
      arrival:Object.freeze({...SCREEN_DIRECTION.arrival,anchor:Object.freeze({x:arrivalPoint.x,y:arrivalPoint.y})})
    });
  }
  root.LSJPatineteTravel=Object.freeze({SCREEN_DIRECTION,TRANSIT_STAGES,selectTransitStages,createTravelPlan});
})(window);
