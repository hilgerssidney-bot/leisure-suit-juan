/* Canonical inventory and quest-state transactions shared by Production and Scene Lab. */
(function(root){
 'use strict';
 function apply({sceneId,item,targetId,inventory,flags}={}){
  if(!Array.isArray(inventory)||!flags)return {handled:false};
  if(sceneId==='juans-garden'&&targetId==='maricarmen'&&item==='Ring'){
   if(flags.mariCarmenRingGiven)return {handled:true,type:'ring-already-given'};
   const index=inventory.indexOf('Ring');
   if(index<0)return {handled:true,type:'ring-missing'};
   inventory.splice(index,1);flags.mariCarmenRingGiven=true;
   return {handled:true,type:'ring-given',consumed:'Ring'};
  }
  if(targetId==='sergio'){
   if(flags.sergioCardIssued)return {handled:true,type:'sergio-card-already-issued'};
   if(item!=='Orange')return {handled:true,type:'sergio-needs-orange'};
   const index=inventory.indexOf('Orange');
   if(index<0)return {handled:true,type:'orange-missing'};
   inventory.splice(index,1);flags.sergioCardIssued=true;flags.sergioDeparted=true;flags.patineteCredits=25;flags.sergioAskedCard=!!flags.sergioAskedCard;
   if(!inventory.includes('Patinete card'))inventory.push('Patinete card');
   return {handled:true,type:'orange-traded',consumed:'Orange',reward:'Patinete card'};
  }
  return {handled:false};
 }
 root.LSJProgressionTransactions=Object.freeze({apply});
})(typeof window!=='undefined'?window:globalThis);
