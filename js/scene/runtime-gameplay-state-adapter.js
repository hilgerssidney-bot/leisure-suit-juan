/* Bridges legacy runtime fields to the shared player GameplayState snapshot. */
(function(root){
 'use strict';
 class RuntimeGameplayStateAdapter{
  constructor({gameplayState}={}){
   if(!gameplayState||gameplayState.mode!=='player'||typeof gameplayState.snapshot!=='function')throw new Error('A player GameplayState is required');
   this.state=gameplayState;
  }
  record(path){
   const state=this.state;
   return new Proxy({}, {
    get(_target,key){if(typeof key==='symbol')return undefined;return state.get(String(path)+'.'+String(key));},
    set(_target,key,value){state.set(String(path)+'.'+String(key),value);return true;},
    deleteProperty(_target,key){return state.delete(String(path)+'.'+String(key));},
    ownKeys(){return Object.keys(state.get(path)||{});},
    getOwnPropertyDescriptor(_target,key){const value=state.get(String(path)+'.'+String(key));return value===undefined?undefined:{enumerable:true,configurable:true,writable:true,value};}
   });
  }
  capture({inventory=[],flags={},objectStates={}}={}){
   if(!Array.isArray(inventory)||!flags||typeof flags!=='object'||Array.isArray(flags)||!objectStates||typeof objectStates!=='object'||Array.isArray(objectStates))throw new Error('Invalid runtime gameplay fields');
   this.state.set('inventory',inventory);
   this.state.set('flags',flags);
   this.state.set('objectStates',objectStates);
   return this.state.snapshot();
  }
  restore(snapshot,legacy={}){
   if(snapshot)this.state.restore(snapshot);
   else this.capture({inventory:legacy.items||[],flags:legacy.flags||{},objectStates:legacy.objectStates||{}});
   return {inventory:this.state.get('inventory')||[],flags:this.state.get('flags')||{},objectStates:this.state.get('objectStates')||{}};
  }
 }
 root.LSJRuntimeGameplayStateAdapter=Object.freeze({RuntimeGameplayStateAdapter});
})(window);
