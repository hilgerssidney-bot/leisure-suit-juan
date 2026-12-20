/* Canonical per-scene logical object states with legacy-save migration. */
(function(root){
  'use strict';
  class RuntimeSceneObjectState {
    constructor({sceneRegistry}={}){
      if(!sceneRegistry)throw new Error('SceneRegistry is required');
      this.sceneRegistry=sceneRegistry;
      this.states=new Map();
      sceneRegistry.list().forEach(scene=>{
        const values={};
        Object.entries(scene.states||{}).forEach(([key,definition])=>{
          values[key]=definition.initial;
        });
        this.states.set(scene.id,values);
      });
    }
    get(sceneId,key){
      const scene=this.states.get(sceneId);
      if(!scene||!Object.prototype.hasOwnProperty.call(scene,key))throw new Error('Unknown scene object state '+sceneId+'.'+key);
      return scene[key];
    }
    set(sceneId,key,value){
      const scene=this.states.get(sceneId);
      if(!scene||!Object.prototype.hasOwnProperty.call(scene,key))throw new Error('Unknown scene object state '+sceneId+'.'+key);
      if(!['open','closed'].includes(value))throw new Error('Unsupported object state '+value);
      scene[key]=value;
      return value;
    }
    isOpen(sceneId,key){return this.get(sceneId,key)==='open';}
    serialize(){
      const result={};
      this.states.forEach((values,id)=>{result[id]={...values};});
      return result;
    }
    restore(saved={},legacyFlags={}){
      this.states.forEach((values,id)=>{
        const incoming=saved&&saved[id]&&typeof saved[id]==='object'?saved[id]:null;
        Object.keys(values).forEach(key=>{
          const value=incoming&&incoming[key];
          if(value==='open'||value==='closed')values[key]=value;
        });
      });
      // Older saves stored the bedroom drawer only as flags.drawer.
      if(!(saved&&saved.bedroom&&['open','closed'].includes(saved.bedroom.drawer))&&typeof legacyFlags.drawer==='boolean'){
        if(this.states.has('bedroom')&&Object.prototype.hasOwnProperty.call(this.states.get('bedroom'),'drawer')){
          this.states.get('bedroom').drawer=legacyFlags.drawer?'open':'closed';
        }
      }
      return this.serialize();
    }
  }
  root.LSJRuntimeSceneObjectState={RuntimeSceneObjectState};
})(window);
