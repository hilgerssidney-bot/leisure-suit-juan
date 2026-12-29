/* Executes declarative scene actions without scene-index or object-name branching. */
(function(root){
  'use strict';
  function resolveStateKey(scene,hit,definition){
    const key=definition.stateKey||hit?.stateKey;
    if(!key)return null;
    if(scene.states&&Object.prototype.hasOwnProperty.call(scene.states,key))return key;
    if(key.endsWith('Open')&&scene.states&&Object.prototype.hasOwnProperty.call(scene.states,key.slice(0,-4)))return key.slice(0,-4);
    return null;
  }
  function format(template,name){return String(template||'').replace(/\{name\}/g,name||'object');}
  class RuntimeSceneActionAdapter{
    constructor({sceneRegistry,random=Math.random}={}){
      if(!sceneRegistry)throw new Error('SceneRegistry is required');
      this.sceneRegistry=sceneRegistry;this.random=random;
    }
    isPickupAvailable(sceneId,pickup,{flags={},isOpen}={}){if(!pickup)return false;if(pickup.requiresFlag&&!flags[pickup.requiresFlag])return false;if(pickup.hiddenWhenFlag&&flags[pickup.hiddenWhenFlag])return false;if(pickup.requiresStateKey&&typeof isOpen==='function'&&isOpen(sceneId,pickup.requiresStateKey)!==(pickup.requiresStateValue==='open'))return false;return true;}
    describe(sceneId,hit,{isOpen}={}){if(!hit)return '';let description=hit.look||('Juan takes a closer look at '+(hit.name||'the object')+'.');const state=hit.lookState;if(state&&state.stateKey&&typeof isOpen==='function')description+=' '+(isOpen(sceneId,state.stateKey)?state.open:state.closed||'');return description.trim();}
    execute(sceneId,actionId,{hit,item,flags={},isOpen,setOpen,say,sayStatus=say,transition,hasItem,addItem,addScore,setFlags,runActorSequence,isActorAway}={}){
      const scene=this.sceneRegistry.get(sceneId),definition=scene?.actions?.[actionId];
      if(!definition)return {handled:false,reason:'unknown-action'};
      if(typeof say!=='function')throw new Error('say callback is required');
      if(definition.type==='say'){if(definition.flagsOnSay&&typeof setFlags==='function')setFlags(definition.flagsOnSay);sayStatus(definition.message||'');return {handled:true,type:'say'};}
      if(definition.type==='actor-sequence'){if(definition.blockedByFlag&&flags[definition.blockedByFlag]){sayStatus(definition.blockedMessage||'That is no longer possible.');return {handled:true,blocked:true,blockedByFlag:definition.blockedByFlag};}if(definition.onceFlag&&flags[definition.onceFlag]){sayStatus(definition.alreadyMessage||'That opportunity has passed.');return {handled:true,unchanged:true,onceFlag:definition.onceFlag};}if(typeof runActorSequence!=='function'||!runActorSequence(definition.sequence||{},{onComplete:definition.returnMessage?()=>say(definition.returnMessage,'JOSE'):null}))return {handled:false,reason:'actor-sequence-unavailable'};if(definition.stateKey&&typeof setOpen==='function')setOpen(sceneId,definition.stateKey,definition.value==='open');if(definition.flagsOnStart&&typeof setFlags==='function')setFlags(definition.flagsOnStart);const requests=Array.isArray(definition.randomRequests)?definition.randomRequests:[];const request=requests.length?requests[Math.min(requests.length-1,Math.floor(this.random()*requests.length))]:null;const raw=request?.message||'';const split=raw.match(/Juan: “([\s\S]*?)”\s*(José[^“]*“[\s\S]*?)$/);const requestDialogue=request?{tool:request.tool,juanLine:split?.[1]||raw,joseLine:split?.[2]||'',raw}:null;say(request?request.message:(definition.message||''));return {handled:true,type:'actor-sequence',request:request?.tool||null,requestDialogue};}
      if(definition.type==='pickup'){if(definition.requiresActorAway&&!(typeof isActorAway==='function'&&isActorAway(sceneId,definition.actorId||'jose'))){sayStatus(definition.blockedMessage||'José is here. Juan cannot just help himself to Ferri stock.');return {handled:true,blocked:true,reason:'actor-not-away'};}if(definition.requiresFlag&&!flags[definition.requiresFlag]){sayStatus(definition.blockedMessage||'That is not available yet.');return {handled:true,blocked:true};}if(definition.requiresFlag&&flags.ferriToolAttempted){sayStatus('Juan has already made his one attempt. No second tool.');return {handled:true,blocked:true};}if(definition.requiresStateKey&&typeof isOpen==='function'&&isOpen(sceneId,definition.requiresStateKey)!==(definition.requiresStateValue==='open')){sayStatus(definition.blockedMessage||'There is nothing to pick up yet.');return {handled:true,blocked:true};}if(definition.alreadyFlag&&flags[definition.alreadyFlag]){sayStatus(definition.alreadyMessage||'Nothing left to pick up.');return {handled:true,unchanged:true};}if(definition.item&&typeof hasItem==='function'&&hasItem(definition.item)){sayStatus(definition.alreadyMessage||'Juan already has that.');return {handled:true,unchanged:true};}if(!definition.item){sayStatus(definition.unavailableMessage||'Juan is not carrying the furniture.');return {handled:true,unavailable:true};}if(typeof addItem!=='function')return {handled:false,reason:'missing-inventory-context'};addItem(definition.item);if(typeof addScore==='function'&&Number.isFinite(definition.score))addScore(definition.score);if(definition.flagsOnPickup&&typeof setFlags==='function')setFlags(definition.flagsOnPickup);sayStatus(format(definition.successMessage,hit?.name||definition.item));return {handled:true,pickedUp:true,item:definition.item,score:definition.score||0};}
      if(definition.type==='transition'){
        if(definition.requiresFlag&&!flags[definition.requiresFlag]){
          sayStatus(definition.lockedMessage||'That is locked.');
          return {handled:true,blocked:true};
        }
        if(item!==definition.requiredItem)return {handled:false,reason:'wrong-item'};
        if(typeof transition!=='function'||!transition(definition.destinationSceneId,definition.targetEntryPointId))return {handled:false,reason:'invalid-destination'};
        sayStatus(definition.successMessage||'You move to the next scene.');
        return {handled:true,transitioned:true,destinationSceneId:definition.destinationSceneId,targetEntryPointId:definition.targetEntryPointId};
      }
      if(definition.type==='flag-gated'){
        if(!flags[definition.requiredFlag]){sayStatus(definition.blockedMessage||'That is locked.');return {handled:true,blocked:true};}
        return {handled:false,reason:'flag-satisfied'};
      }
      if(definition.type!=='set-object-state')return {handled:false,reason:'unsupported-action-type'};
      const stateKey=resolveStateKey(scene,hit,definition);
      if(!stateKey||typeof isOpen!=='function'||typeof setOpen!=='function')return {handled:false,reason:'missing-state-context'};
      if(definition.requiresFlag&&!flags[definition.requiresFlag]){
        sayStatus(definition.lockedMessage||'That is locked.');
        return {handled:true,blocked:true,stateKey};
      }
      const shouldOpen=definition.value==='open';
      const currentlyOpen=isOpen(sceneId,stateKey);
      if(currentlyOpen===shouldOpen){
        sayStatus(format(definition.alreadyMessage,hit?.name));
        return {handled:true,unchanged:true,stateKey};
      }
      setOpen(sceneId,stateKey,shouldOpen);
      sayStatus(format(definition.successMessage,hit?.name));
      return {handled:true,changed:true,stateKey,value:definition.value};
    }
  }
  root.LSJRuntimeSceneActionAdapter={RuntimeSceneActionAdapter};
})(window);
