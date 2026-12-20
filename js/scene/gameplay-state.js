/* Shared gameplay-state boundary. Scene definitions are never mutated here. */
(function(root){
 'use strict';
 function clone(value){return value===undefined?undefined:JSON.parse(JSON.stringify(value));}
 function plain(value){return value!==null&&typeof value==='object'&&!Array.isArray(value);}
 class GameplayState{
  constructor({mode='player',initial={}}={}){
   if(!['player','scene-lab'].includes(mode))throw new Error('Unsupported gameplay state mode: '+mode);
   if(!plain(initial))throw new Error('Initial gameplay state must be an object');
   this.mode=mode;this.data=clone(initial);this.revision=0;
  }
  get(path){
   const parts=Array.isArray(path)?path:String(path).split('.');
   if(!parts.length||parts.some(p=>typeof p!=='string'||!p||['__proto__','prototype','constructor'].includes(p)))throw new Error('Invalid gameplay state path');
   let value=this.data;for(const part of parts){if(!plain(value)&&!Array.isArray(value))return undefined;value=value[part];}
   return clone(value);
  }
  set(path,value){
   const parts=Array.isArray(path)?path:String(path).split('.');
   if(!parts.length||parts.some(p=>typeof p!=='string'||!p||['__proto__','prototype','constructor'].includes(p)))throw new Error('Invalid gameplay state path');
   const safe=clone(value);let target=this.data;
   for(const part of parts.slice(0,-1)){if(!plain(target[part]))target[part]={};target=target[part];}
   target[parts.at(-1)]=safe;this.revision++;return clone(safe);
  }
  delete(path){
   const parts=Array.isArray(path)?path:String(path).split('.');
   if(!parts.length||parts.some(p=>typeof p!=='string'||!p||['__proto__','prototype','constructor'].includes(p)))throw new Error('Invalid gameplay state path');
   let target=this.data;for(const part of parts.slice(0,-1)){if(!plain(target[part]))return false;target=target[part];}
   const key=parts.at(-1),removed=Object.prototype.hasOwnProperty.call(target,key);if(removed){delete target[key];this.revision++;}return removed;
  }
  snapshot(){return {mode:this.mode,revision:this.revision,data:clone(this.data)};}
  createSceneLabFixture(overrides={}){
   if(!plain(overrides))throw new Error('Scene Lab fixture overrides must be an object');
   return new GameplayState({mode:'scene-lab',initial:overrides});
  }
  restore(snapshot){
   if(!snapshot||snapshot.mode!==this.mode||!plain(snapshot.data))throw new Error('Gameplay state snapshot mode or data is invalid');
   this.data=clone(snapshot.data);this.revision=Number.isInteger(snapshot.revision)&&snapshot.revision>=0?snapshot.revision:0;return this.snapshot();
  }
 }
 root.LSJGameplayState=Object.freeze({GameplayState});
})(window);
