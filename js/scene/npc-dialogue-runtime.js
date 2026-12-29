/* Shared NPC dialogue gates and published dialogue loading for Production and Scene Lab. */
(function(root){
 'use strict';
 const PUBLISHED_DIALOGUE_URL='https://leisure-suit-juan.hilgerssidney.workers.dev/api/dialogues/published';
 async function loadPublishedDialogueData({fetcher=root.fetch?.bind(root),url=PUBLISHED_DIALOGUE_URL,data=root.LSJDialogueData}={}){
  if(typeof fetcher!=='function'||!data)return false;
  try{
   const response=await fetcher(url,{cache:'no-store'});
   if(!response?.ok)return false;
   const result=await response.json();
   const published=result?.data?.data?.dialogues;
   if(!published||!published.sergio||!published.mariCarmen||!published.ambient)return false;
   data.sergio=published.sergio;
   data.mariCarmen=published.mariCarmen;
   data.ambient=published.ambient;
   return true;
  }catch(_error){return false;}
 }
 class NpcDialogueRuntime{
  constructor({engine,flags,dialogueData=root.LSJDialogueData,onSergioStart=()=>{},onMariCarmenStart=()=>{}}={}){
   if(!engine||!flags||!dialogueData)throw new Error('NpcDialogueRuntime requires engine, flags and canonical dialogue data');
   this.engine=engine;this.flags=flags;this.dialogueData=dialogueData;
   this.onSergioStart=onSergioStart;this.onMariCarmenStart=onMariCarmenStart;
  }
  startSergio(){
   if(this.flags.sergioCardIssued){this.engine.showLine('SYSTEM','Sergio has already given Juan the card.');return false;}
   this.onSergioStart();
   this.engine.start(this.dialogueData.sergio,{flags:this.flags});
   return true;
  }
  startMariCarmen({skipActorStart=false}={}){
   if(!skipActorStart)this.onMariCarmenStart();
   if(!this.flags.mariCarmenRingGiven){
    this.engine.showLine('MARICARMEN','Juan, I am not interested in another casual promise. If you are serious about me, show me that you mean it.');
    return false;
   }
   this.engine.start(this.dialogueData.mariCarmen,{flags:this.flags});
   return true;
  }
 }
 root.LSJNpcDialogueRuntime=Object.freeze({NpcDialogueRuntime,loadPublishedDialogueData,PUBLISHED_DIALOGUE_URL});
})(typeof window!=='undefined'?window:globalThis);
