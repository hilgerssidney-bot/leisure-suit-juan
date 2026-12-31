/* Dynamic, data-driven world location and connection registry. */
(function(root){
  'use strict';
  class WorldRegistry {
    constructor(sceneRegistry){
      if(!sceneRegistry||typeof sceneRegistry.get!=='function')throw new Error('sceneRegistry is required');
      this.sceneRegistry=sceneRegistry;
      this.locations=new Map();
    }
    registerLocation(location){
      const errors=WorldRegistry.validateLocation(location);
      if(errors.length)throw new Error('Invalid world location '+(location&&location.id||'(unknown)')+': '+errors.join('; '));
      if(!this.sceneRegistry.get(location.sceneId))throw new Error('Unknown scene '+location.sceneId+' for world location '+location.id);
      if(this.locations.has(location.id))throw new Error('Duplicate world location id '+location.id);
      const copy=JSON.parse(JSON.stringify(location));
      this.locations.set(copy.id,copy);
      return copy;
    }
    get(id){return this.locations.get(id)||null;}
    list(){return [...this.locations.values()];}
    validateConnections(){
      const errors=[];
      this.locations.forEach(source=>{
        (source.connections||[]).forEach((connection,index)=>{
          const at=source.id+'.connections['+index+']';
          const target=this.locations.get(connection.to);
          if(!target){errors.push(at+' references unknown world location '+connection.to);return;}
          const targetScene=this.sceneRegistry.get(target.sceneId);
          if(!targetScene){errors.push(at+' target references unknown scene '+target.sceneId);return;}
          if(!(targetScene.entryPoints||[]).some(point=>point.id===connection.entryPointId)){
            errors.push(at+' references unknown entry point '+connection.entryPointId+' in '+target.sceneId);
          }
          if(connection.travelMode==='scooter'&&source.environment!=='outdoor'){
            errors.push(at+' scooter departure requires an outdoor source location');
          }
          if(connection.travelMode==='scooter'&&!source.scooterAccess){
            errors.push(at+' scooter departure requires explicitly authored scooter access');
          }
          if(connection.travelMode==='scooter'&&target.environment!=='outdoor'){
            errors.push(at+' scooter destination must be outdoor');
          }
        });
      });
      return errors;
    }
    getAvailableDestinations(fromId,{discoveredLocationIds=[],storyFlags={},ridesRemaining=0,returnLocationId=null}={}){
      const source=this.get(fromId);
      if(!source||!Number.isFinite(ridesRemaining)||ridesRemaining<=0)return [];
      const discovered=new Set(discoveredLocationIds);
      return (source.connections||[]).filter(connection=>{
        if(connection.travelMode!=='scooter')return false;
        const target=this.get(connection.to);
        if(!target||target.id===source.id)return false;
        if(connection.requiresDiscovery!==false&&!discovered.has(target.id))return false;
        if((connection.requiresFlags||[]).some(flag=>storyFlags[flag]!==true))return false;
        if(connection.travelMode==='scooter'&&(!source.scooterAccess||source.environment!=='outdoor'||target.environment!=='outdoor'))return false;
        if(ridesRemaining===1&&target.id!==returnLocationId)return false;
        return true;
      }).map(connection=>this.get(connection.to));
    }
    static validateLocation(location){
      const errors=[];
      if(!location||typeof location!=='object')return ['location must be an object'];
      if(!location.id||typeof location.id!=='string')errors.push('id is required');
      if(!location.sceneId||typeof location.sceneId!=='string')errors.push('sceneId is required');
      if(!location.name||typeof location.name!=='string')errors.push('name is required');
      if(!['indoor','outdoor'].includes(location.environment))errors.push('environment must be indoor or outdoor');
      if(typeof location.scooterAccess!=='boolean')errors.push('scooterAccess must be explicitly true or false');
      if(location.scooterAccess===true&&location.environment!=='outdoor')errors.push('scooterAccess requires an outdoor location');
      if(location.map!==undefined&&(!location.map||!Number.isFinite(location.map.x)||!Number.isFinite(location.map.y)))errors.push('map coordinates must be finite numbers');
      if(location.connections!==undefined&&!Array.isArray(location.connections))errors.push('connections must be an array');
      (location.connections||[]).forEach((connection,index)=>{
        const at='connections['+index+']';
        if(!connection||!connection.to)errors.push(at+' needs a destination location id');
        if(!connection||!connection.entryPointId)errors.push(at+' needs an explicit target entryPointId');
        if(!connection||!['walk','scooter'].includes(connection.travelMode))errors.push(at+' needs travelMode walk or scooter');
        if(connection&&connection.requiresFlags!==undefined&&(!Array.isArray(connection.requiresFlags)||connection.requiresFlags.some(flag=>typeof flag!=='string')))errors.push(at+' requiresFlags must be an array of flag IDs');
        if(connection&&connection.requiresDiscovery!==undefined&&typeof connection.requiresDiscovery!=='boolean')errors.push(at+' requiresDiscovery must be boolean');
      });
      return errors;
    }
  }
  root.LSJWorldRegistry={WorldRegistry};
})(window);
