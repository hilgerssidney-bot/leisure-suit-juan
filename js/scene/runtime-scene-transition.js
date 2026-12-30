/* Shared canonical exit lookup and eligibility resolution for Production and Scene Lab. */
(function(root){
 'use strict';
 class SceneTransitionRuntime{
  resolveExit({adapter,sceneId,hit,flags={}}={}){
   if(!adapter||!sceneId||!hit)return {status:'missing',exit:null};
   const exit=adapter.findForHotspot(sceneId,hit);
   if(!exit)return {status:'missing',exit:null};
   if(!adapter.isAvailable(exit,flags))return {status:'locked',exit};
   if(exit.travelMode!=='walk')return {status:'unsupported-mode',exit};
   return {status:'ready',exit};
  }
 }
 root.LSJSceneTransitionRuntime={SceneTransitionRuntime};
})(window);
