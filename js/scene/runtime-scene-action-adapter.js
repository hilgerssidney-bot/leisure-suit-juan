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
    constructor({sceneRegistry}={}){
      if(!sceneRegistry)throw new Error('SceneRegistry is required');
      this.sceneRegistry=sceneRegistry;
    }
    execute(sceneId,actionId,{hit,item,flags={},isOpen,setOpen,say,transition}={}){
      const scene=this.sceneRegistry.get(sceneId),definition=scene?.actions?.[actionId];
      if(!definition)return {handled:false,reason:'unknown-action'};
      if(typeof say!=='function')throw new Error('say callback is required');
      if(definition.type==='say'){say(definition.message||'');return {handled:true,type:'say'};}
      if(definition.type==='transition'){
        if(item!==definition.requiredItem)return {handled:false,reason:'wrong-item'};
        if(definition.requiresFlag&&!flags[definition.requiresFlag]){
          say(definition.lockedMessage||'That is locked.');
          return {handled:true,blocked:true};
        }
        if(typeof transition!=='function'||!transition(definition.destinationSceneId,definition.targetEntryPointId))return {handled:false,reason:'invalid-destination'};
        say(definition.successMessage||'You move to the next scene.');
        return {handled:true,transitioned:true,destinationSceneId:definition.destinationSceneId,targetEntryPointId:definition.targetEntryPointId};
      }
      if(definition.type==='flag-gated'){
        if(!flags[definition.requiredFlag]){say(definition.blockedMessage||'That is locked.');return {handled:true,blocked:true};}
        return {handled:false,reason:'flag-satisfied'};
      }
      if(definition.type!=='set-object-state')return {handled:false,reason:'unsupported-action-type'};
      const stateKey=resolveStateKey(scene,hit,definition);
      if(!stateKey||typeof isOpen!=='function'||typeof setOpen!=='function')return {handled:false,reason:'missing-state-context'};
      if(definition.requiresFlag&&!flags[definition.requiresFlag]){
        say(definition.lockedMessage||'That is locked.');
        return {handled:true,blocked:true,stateKey};
      }
      const shouldOpen=definition.value==='open';
      const currentlyOpen=isOpen(sceneId,stateKey);
      if(currentlyOpen===shouldOpen){
        say(format(definition.alreadyMessage,hit?.name));
        return {handled:true,unchanged:true,stateKey};
      }
      setOpen(sceneId,stateKey,shouldOpen);
      say(format(definition.successMessage,hit?.name));
      return {handled:true,changed:true,stateKey,value:definition.value};
    }
  }
  root.LSJRuntimeSceneActionAdapter={RuntimeSceneActionAdapter};
})(window);
