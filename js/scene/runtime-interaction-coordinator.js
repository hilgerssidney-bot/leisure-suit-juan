/* Shared interaction approach planner used by Production and Scene Lab. */
(function(root){
 'use strict';
 class InteractionCoordinator{
  constructor({objectGaps=[24,36,48,60,72,90],characterGaps=[104,116,128,140],arrivalTolerance=22}={}){
   this.objectGaps=objectGaps.slice();this.characterGaps=characterGaps.slice();this.arrivalTolerance=arrivalTolerance;
  }
  objectCandidates(hit){
   const authored=Array.isArray(hit?.interactionPoints)&&hit.interactionPoints.length?hit.interactionPoints:Array.isArray(hit?.approach)&&hit.approach.length?hit.approach:[];
   if(!hit||![hit.x,hit.y,hit.w,hit.h].every(Number.isFinite))return authored.slice();
   const cx=hit.x+hit.w/2,cy=hit.y+hit.h/2,generated=[];
   for(const distance of this.objectGaps)generated.push(
    {x:hit.x-distance,y:cy},{x:hit.x+hit.w+distance,y:cy},
    {x:cx,y:hit.y-distance},{x:cx,y:hit.y+hit.h+distance},
    {x:hit.x-distance,y:hit.y-distance},{x:hit.x+hit.w+distance,y:hit.y-distance},
    {x:hit.x-distance,y:hit.y+hit.h+distance},{x:hit.x+hit.w+distance,y:hit.y+hit.h+distance}
   );
   const seen=new Set();
   return [...authored,...generated].filter(point=>{
    if(!Number.isFinite(point?.x)||!Number.isFinite(point?.y))return false;
    const key=Math.round(point.x)+','+Math.round(point.y);
    if(seen.has(key))return false;seen.add(key);return true;
   });
  }
  characterCandidates(sceneId,hit){
   if(sceneId==='ferri-interior'&&hit?.id==='jose')return [{x:600,y:432,side:'customer-side-of-cash-register'}];
   if(!hit||![hit.x,hit.y,hit.w,hit.h].every(Number.isFinite))return this.objectCandidates(hit);
   const left=hit.x,right=hit.x+hit.w,footY=hit.y+hit.h;
   return this.characterGaps.flatMap(distance=>[{x:left-distance,y:footY,side:'left'},{x:right+distance,y:footY,side:'right'}]);
  }
  plan({sceneId,hit,player,findPath,isCharacter=false}={}){
   if(!hit||!player||!Number.isFinite(player.x)||!Number.isFinite(player.y)||typeof findPath!=='function')return null;
   const candidates=isCharacter?this.characterCandidates(sceneId,hit):this.objectCandidates(hit);
   let best=null;
   for(const point of candidates){
    const route=findPath(point.x,point.y);
    if(!Array.isArray(route))continue;
    if(!route.length&&Math.hypot(point.x-player.x,point.y-player.y)>this.arrivalTolerance)continue;
    const cost=route.reduce((total,next,index)=>total+(index?Math.hypot(next.x-route[index-1].x,next.y-route[index-1].y):Math.hypot(next.x-player.x,next.y-player.y)),0);
    if(!best||cost<best.cost)best={route,cost,point,facing:point.x<(hit.x+hit.w/2)?'right':'left'};
   }
   return best;
  }
 }
 class InteractionSession{
  constructor(){this.pending=null;this.generation=0;}
  schedule(callback){
   if(typeof callback!=='function')throw new TypeError('Interaction callback must be a function');
   this.pending=callback;this.generation++;return this.generation;
  }
  cancel(){const hadPending=typeof this.pending==='function';this.pending=null;this.generation++;return hadPending;}
  hasPending(){return typeof this.pending==='function';}
  complete(){
   const callback=this.pending;
   this.pending=null;
   if(typeof callback!=='function')return false;
   callback();return true;
  }
 }
 root.LSJRuntimeInteractionCoordinator={InteractionCoordinator,InteractionSession};
})(window);
