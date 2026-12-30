/* Shared action selection and declarative dispatch for Production and Scene Lab. */
(function(root){
 'use strict';
 class InteractionDispatcher{
  resolve({verb,hit,item=null,actionId=null}={}){
   if(actionId)return {actionId,kind:'explicit'};
   if(!hit)return {actionId:null,kind:'none'};
   if(item)return {actionId:hit.itemActions?.[item]||null,kind:'item'};
   if(verb==='PICK UP')return {actionId:hit.pickupActionId||hit.actions?.[verb]||null,kind:'pickup'};
   return {actionId:hit.actions?.[verb]||null,kind:'verb'};
  }
  dispatch({adapter,sceneId,verb,hit,item=null,actionId=null,context={}}={}){
   const resolved=this.resolve({verb,hit,item,actionId});
   if(!resolved.actionId)return {handled:false,reason:'no-action',...resolved};
   if(!adapter||typeof adapter.execute!=='function')return {handled:false,reason:'missing-adapter',...resolved};
   return {...adapter.execute(sceneId,resolved.actionId,{...context,hit,item}),actionId:resolved.actionId,kind:resolved.kind};
  }
 }
 root.LSJRuntimeInteractionDispatcher={InteractionDispatcher};
})(window);
