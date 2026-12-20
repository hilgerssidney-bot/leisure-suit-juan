/* Stable scene identity adapter for the legacy canvas runtime. */
(function(root){
 'use strict';
 class RuntimeSceneState{
  constructor({sceneRegistry,sceneIds}={}){
   if(!sceneRegistry||typeof sceneRegistry.get!=='function')throw new Error('sceneRegistry is required');
   if(!Array.isArray(sceneIds)||!sceneIds.length)throw new Error('sceneIds must be a non-empty array');
   this.registry=sceneRegistry;this.ids=[...sceneIds];
   const unique=new Set(this.ids);
   if(unique.size!==this.ids.length)throw new Error('sceneIds must be unique');
   this.ids.forEach(id=>{if(!this.registry.get(id))throw new Error('Runtime scene is not registered: '+id);});
  }
  getId(index){if(!Number.isInteger(index)||!this.ids[index])throw new Error('Unknown runtime scene index '+index);return this.ids[index];}
  resolveIndex(save){
   if(save&&typeof save.sceneId==='string'){
    const index=this.ids.indexOf(save.sceneId);
    if(index<0)throw new Error('Saved scene is not supported by this runtime: '+save.sceneId);
    return index;
   }
   if(save&&Number.isInteger(save.scene)&&this.ids[save.scene])return save.scene;
   throw new Error('Save does not contain a valid runtime scene');
  }
  createSaveFields(index){return {scene:index,sceneId:this.getId(index)};}
 }
 root.LSJRuntimeSceneState=Object.freeze({RuntimeSceneState});
})(window);
