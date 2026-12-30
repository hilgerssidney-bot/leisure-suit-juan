/* Shared LOOK/TALK resolution and ambient dialogue rotation for both game hosts. */
(function(root){
 'use strict';
 class CharacterInteractionRuntime{
  constructor(){this.counters=new Map();}
  nextLine(sceneId,hit,verb,lines){
   if(!Array.isArray(lines)||!lines.length)return null;
   const key=sceneId+':'+verb+':'+hit.id;
   const index=(this.counters.get(key)||0)%lines.length;
   this.counters.set(key,index+1);
   return lines[index];
  }
  look({sceneId,hit,ambient={},describe,show,onBefore=()=>{},handleSpecial=()=>false}={}){
   if(!hit)return {handled:false,reason:'missing-target'};
   onBefore(hit);
   if(handleSpecial(hit)===true)return {handled:true,kind:'special'};
   const character=!!(hit.id&&hit.sprite),speaker=character?({jose:'JOSE',bobi:'BOBI',nigel:'NIGEL',maricarmen:'MARICARMEN',sergio:'SERGIO',reyes:'REYES'}[hit.id]||hit.name||hit.id):'JUAN';
   const portrait=character?(hit.sprite.portraits?.look||hit.sprite.portrait):null;
   const line=this.nextLine(sceneId,hit,'look',ambient[hit.id]?.look);
   const text=line??(typeof describe==='function'?describe(hit):'');
   show(text,speaker,portrait);
   return {handled:true,kind:line===null?'description':'ambient',speaker,text,portrait};
  }
  talk({sceneId,hit,ambient={},handleSpecial=()=>false,actorTalk=()=>{},show=()=>{},showStatus=()=>{},setSpeaker=()=>{}}={}){
   if(!hit)return {handled:false,reason:'missing-target'};
   if(handleSpecial(hit)===true)return {handled:true,kind:'special'};
   const character=!!(hit.id&&hit.sprite),speaker=character?({jose:'JOSE',bobi:'BOBI',nigel:'NIGEL',maricarmen:'MARICARMEN',sergio:'SERGIO',reyes:'REYES'}[hit.id]||hit.name||hit.id):'JUAN';
   const portrait=character?(hit.sprite.portraits?.talk||hit.sprite.portrait):null;
   if(character)actorTalk(hit);
   const line=this.nextLine(sceneId,hit,'talk',ambient[hit.id]?.talk);
   if(line!==null){show(line,speaker,portrait);return {handled:true,kind:'ambient',speaker,text:line,portrait};}
   const dialogue=hit.interaction?.talk??(typeof hit.talk==='string'||typeof hit.talk==='function'?hit.talk:null);
   if(typeof dialogue==='function'){setSpeaker(speaker,portrait);dialogue();return {handled:true,kind:'callback',speaker};}
   if(typeof dialogue==='string'&&dialogue){show(dialogue,speaker,portrait);return {handled:true,kind:'authored',speaker,text:dialogue,portrait};}
   if(character){const text=hit.name+': “Good to see you, Juan.”';show(text,speaker,portrait);return {handled:true,kind:'fallback-character',speaker,text,portrait};}
   const text='Juan makes conversation. '+hit.name+' has little to add.';
   showStatus(text,'JUAN');
   return {handled:true,kind:'fallback-object',text};
  }
 }
 root.LSJCharacterInteractionRuntime={CharacterInteractionRuntime};
})(window);
