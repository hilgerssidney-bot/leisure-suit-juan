/* Data-driven scene definitions and validation for Leisure Suit Juan. */
(function(root){
  'use strict';
  const pointInPolygon=(p,poly)=>{
    let inside=false;
    for(let i=0,j=poly.length-1;i<poly.length;j=i++){
      const a=poly[i],b=poly[j];
      if(((a.y>p.y)!==(b.y>p.y))&&(p.x<(b.x-a.x)*(p.y-a.y)/(b.y-a.y)+a.x))inside=!inside;
    }
    return inside;
  };
  const validRect=r=>!!r&&[r.x,r.y,r.width,r.height].every(Number.isFinite)&&r.width>0&&r.height>0;
  class SceneRegistry {
    constructor(){this.scenes=new Map();}
    register(scene){
      const errors=SceneRegistry.validate(scene);
      if(errors.length)throw new Error('Invalid scene '+(scene&&scene.id||'(unknown)')+': '+errors.join('; '));
      this.scenes.set(scene.id,JSON.parse(JSON.stringify(scene)));
      return this.scenes.get(scene.id);
    }
    get(id){return this.scenes.get(id)||null;}
    list(){return [...this.scenes.values()];}
    validateConnections(){
      const errors=[];
      this.scenes.forEach(source=>{
        (source.exits||[]).forEach((exit,index)=>{
          const at=source.id+'.exits['+index+']';
          const target=this.scenes.get(exit.destinationSceneId);
          if(!target){
            errors.push(at+' references unknown destination scene '+exit.destinationSceneId);
            return;
          }
          if(!(target.entryPoints||[]).some(point=>point.id===exit.targetEntryPointId)){
            errors.push(at+' references unknown target entry point '+exit.targetEntryPointId+' in '+target.id);
          }
        });
      });
      return errors;
    }
    static validate(s){
      const e=[];
      if(!s||typeof s!=='object')return ['scene must be an object'];
      if(!s.id||typeof s.id!=='string')e.push('id is required');
      if(!s.background||!s.background.src)e.push('background.src is required');
      if(!s.size||!Number.isFinite(s.size.width)||!Number.isFinite(s.size.height))e.push('size.width and size.height are required');
      if(!Array.isArray(s.walkable)||!s.walkable.length)e.push('at least one walkable polygon is required');
      (s.walkable||[]).forEach((p,i)=>{if(!Array.isArray(p.points)||p.points.length<3)e.push('walkable['+i+'] needs at least 3 points')});
      (s.obstacles||[]).forEach((o,i)=>{if(!Array.isArray(o.points)||o.points.length<3)e.push('obstacles['+i+'] needs at least 3 points')});
      (s.objects||[]).forEach((o,i)=>{if(!o.id||!o.name)e.push('objects['+i+'] needs id and name');if(!o.anchor)e.push('objects['+i+'] needs an anchor');});
      const pickupIds=new Set();(s.pickups||[]).forEach((pickup,i)=>{const at='pickups['+i+']';if(!pickup.id||!pickup.name)e.push(at+' needs id and name');if(pickup.id&&pickupIds.has(pickup.id))e.push(at+' duplicates pickup id '+pickup.id);if(pickup.id)pickupIds.add(pickup.id);if(!validRect(pickup.position&&{x:pickup.position.x,y:pickup.position.y,width:pickup.size?.width,height:pickup.size?.height}))e.push(at+' needs positive position and size');if(!pickup.actionId||!Object.prototype.hasOwnProperty.call(s.actions||{},pickup.actionId))e.push(at+' references undeclared action '+(pickup.actionId||''));if(pickup.requiresStateKey&&!Object.prototype.hasOwnProperty.call(s.states||{},pickup.requiresStateKey))e.push(at+' references unknown state '+pickup.requiresStateKey);});
      const propIds=new Set();
      (s.props||[]).forEach((prop,i)=>{
        const at='props['+i+']';
        if(!prop||typeof prop!=='object'){e.push(at+' must be an object');return;}
        if(!prop.id||typeof prop.id!=='string')e.push(at+' needs an id');
        if(prop.id&&propIds.has(prop.id))e.push(at+' duplicates prop id '+prop.id);
        if(prop.id)propIds.add(prop.id);
        if(typeof prop.asset!=='string'||!/^assets\/[a-z0-9_./-]+\.(png|webp)$/i.test(prop.asset)||prop.asset.split('/').includes('..'))e.push(at+' needs a safe project asset path');
        if(!prop.position||!validRect({x:prop.position.x,y:prop.position.y,width:prop.width,height:prop.height}))e.push(at+' needs positive position and size');
        else if(s.size&&(prop.position.x<0||prop.position.y<0||prop.position.x+prop.width>s.size.width||prop.position.y+prop.height>s.size.height))e.push(at+' must stay inside the scene');
        if(prop.visible!==undefined&&typeof prop.visible!=='boolean')e.push(at+' visible must be boolean');
        if(prop.flipX!==undefined&&typeof prop.flipX!=='boolean')e.push(at+' flipX must be boolean');
        if(prop.rotation!==undefined&&!Number.isFinite(prop.rotation))e.push(at+' rotation must be finite');
      });
      const hotspotIds=new Set();
      const allowedVerbs=new Set(['LOOK','TALK','USE','OPEN','CLOSE','PICK UP','PUSH','PULL','GIVE']);
      (s.hotspots||[]).forEach((h,i)=>{
        const at='hotspots['+i+']';
        if(!h.id||!h.name)e.push(at+' needs id and name');
        if(h.id&&hotspotIds.has(h.id))e.push(at+' duplicates hotspot id '+h.id);
        if(h.id)hotspotIds.add(h.id);
        if(!validRect(h.bounds))e.push(at+' needs positive bounds {x,y,width,height}');
        if(typeof h.look!=='string'||!h.look.trim())e.push(at+' needs a non-empty LOOK response');
        if(!Array.isArray(h.verbs)||!h.verbs.includes('LOOK'))e.push(at+' must include LOOK in verbs');
        (h.verbs||[]).forEach(v=>{if(!allowedVerbs.has(v))e.push(at+' has unsupported verb '+v)});
        Object.entries(h.actions||{}).forEach(([verb,actionId])=>{
          if(!(h.verbs||[]).includes(verb))e.push(at+' action '+verb+' must be an allowed hotspot verb');
          if(typeof actionId!=='string'||!actionId.trim())e.push(at+' action '+verb+' needs a non-empty action ID');
          else if(s.actions&&!Object.prototype.hasOwnProperty.call(s.actions,actionId))e.push(at+' action '+verb+' references undeclared action '+actionId);
        });
        Object.entries(h.itemActions||{}).forEach(([item,actionId])=>{
          if(!item.trim())e.push(at+' item action needs a non-empty item name');
          if(typeof actionId!=='string'||!actionId.trim())e.push(at+' item action '+item+' needs a non-empty action ID');
          else if(s.actions&&!Object.prototype.hasOwnProperty.call(s.actions,actionId))e.push(at+' item action '+item+' references undeclared action '+actionId);
        });
        if(h.stateKey&&!(s.states&&Object.prototype.hasOwnProperty.call(s.states,h.stateKey))&&!(h.stateKey.endsWith('Open')&&s.states&&Object.prototype.hasOwnProperty.call(s.states,h.stateKey.slice(0,-4))))e.push(at+' references unknown stateKey '+h.stateKey);
        if(h.lookState&&(!h.lookState.stateKey||!Object.prototype.hasOwnProperty.call(s.states||{},h.lookState.stateKey)||typeof h.lookState.open!=='string'||typeof h.lookState.closed!=='string'))e.push(at+' has invalid lookState metadata');
        (h.regions||[]).forEach((region,j)=>{if(!validRect(region))e.push(at+' region '+j+' needs positive bounds')});
        (h.approach||[]).forEach((p,j)=>{if(!p||!Number.isFinite(p.x)||!Number.isFinite(p.y))e.push(at+' approach '+j+' needs finite x and y')});
      });
      const exitIds=new Set();
      (s.exits||[]).forEach((x,i)=>{
        const at='exits['+i+']';
        if(!x.id||!x.name)e.push(at+' needs id and name');
        if(x.id&&exitIds.has(x.id))e.push(at+' duplicates exit id '+x.id);
        if(x.id)exitIds.add(x.id);
        if(!validRect(x.bounds))e.push(at+' needs positive bounds {x,y,width,height}');
        else if(s.size&&(x.bounds.x<0||x.bounds.y<0||x.bounds.x+x.bounds.width>s.size.width||x.bounds.y+x.bounds.height>s.size.height))e.push(at+' bounds must stay inside the scene');
        else if(s.size&&(x.bounds.x<0||x.bounds.y<0||x.bounds.x+x.bounds.width>s.size.width||x.bounds.y+x.bounds.height>s.size.height))e.push(at+' bounds must stay inside the scene');
        if(!x.destinationSceneId||typeof x.destinationSceneId!=='string')e.push(at+' needs an explicit destinationSceneId');
        if(!x.targetEntryPointId||typeof x.targetEntryPointId!=='string')e.push(at+' needs an explicit targetEntryPointId');
        if(!['door','gate','stairs','window','passage','scene-edge','scooter'].includes(x.exitType))e.push(at+' has unsupported or missing exitType');
        if(!['walk','scooter'].includes(x.travelMode))e.push(at+' has unsupported or missing travelMode');
        if(!['one-way','two-way-explicit'].includes(x.directionality))e.push(at+' needs explicit directionality');
        if(typeof x.availability!=='string')e.push(at+' needs availability text');
        if(typeof x.unavailableFeedback!=='string'||!x.unavailableFeedback.trim())e.push(at+' needs unavailableFeedback');
      });
      const sceneIdsForExits=new Set();
      (s.entryPoints||[]).forEach((p,i)=>{if(!p||!p.id)e.push('entryPoints['+i+'] needs an id')});
      (s.exits||[]).forEach((x,i)=>{
        const at='exits['+i+']';
        if(!x.id||typeof x.id!=='string')e.push(at+' needs an id');
        if(x.id&&sceneIdsForExits.has(x.id))e.push(at+' duplicates exit id '+x.id);
        if(x.id)sceneIdsForExits.add(x.id);
        if(!x.name||typeof x.name!=='string')e.push(at+' needs a name');
        if(!validRect(x.bounds))e.push(at+' needs positive bounds {x,y,width,height}');
        if(!x.destinationSceneId||typeof x.destinationSceneId!=='string')e.push(at+' needs destinationSceneId');
        if(!x.targetEntryPointId||typeof x.targetEntryPointId!=='string')e.push(at+' needs targetEntryPointId');
        if(!['walk','scooter'].includes(x.travelMode))e.push(at+' needs travelMode walk or scooter');
        if(!['one-way','two-way-explicit'].includes(x.directionality))e.push(at+' needs explicit directionality');
        if(!x.exitType||typeof x.exitType!=='string')e.push(at+' needs exitType');
        if(typeof x.availability!=='string')e.push(at+' needs availability conditions');
        if(!x.unavailableFeedback||typeof x.unavailableFeedback!=='string')e.push(at+' needs unavailableFeedback');
      });
      Object.entries(s.actions||{}).forEach(([id,action])=>{
        const at='actions.'+id;
        if(!id.trim())e.push('scene action needs a non-empty ID');
        if(!action||!['say','flag-gated','set-object-state','transition','pickup','actor-sequence'].includes(action.type))e.push(at+' has unsupported action type');
        else if(action.type==='say'&&(typeof action.message!=='string'||!action.message.trim()))e.push(at+' needs a message');
        else if(action.type==='flag-gated'&&(typeof action.requiredFlag!=='string'||!action.requiredFlag.trim()))e.push(at+' needs a requiredFlag');
        else if(action.type==='set-object-state'&&!['open','closed'].includes(action.value))e.push(at+' needs value open or closed');
        else if(action.type==='transition'&&(!action.requiredItem||!action.destinationSceneId||!action.targetEntryPointId))e.push(at+' needs requiredItem, destinationSceneId and targetEntryPointId');
        else if(action.type==='pickup'&&action.item!==undefined&&typeof action.item!=='string')e.push(at+' item must be a string');
        else if(action.type==='pickup'&&action.requiresStateKey&&!Object.prototype.hasOwnProperty.call(s.states||{},action.requiresStateKey))e.push(at+' references unknown pickup state '+action.requiresStateKey);
        if(action&&action.stateKey&&!Object.prototype.hasOwnProperty.call(s.states||{},action.stateKey)&&!(action.stateKey.endsWith('Open')&&Object.prototype.hasOwnProperty.call(s.states||{},action.stateKey.slice(0,-4))))e.push(at+' references unknown stateKey '+action.stateKey);
      });
      Object.entries(s.states||{}).forEach(([key,state])=>{
        if(!state||!['open','closed'].includes(state.initial))e.push('states.'+key+' needs initial open or closed state');
        ['openAsset','closedAsset'].forEach(field=>{if(state&&state[field]!==undefined&&state[field]!==null&&typeof state[field]!=='string')e.push('states.'+key+'.'+field+' must be a path or null')});
      });
      return e;
    }
    isWalkable(id,point,radius=0){
      const s=this.get(id);if(!s)return false;
      const probes=radius?[[0,0],[radius,0],[-radius,0],[0,radius],[0,-radius]]:[[0,0]];
      return probes.every(([dx,dy])=>s.walkable.some(poly=>pointInPolygon({x:point.x+dx,y:point.y+dy},poly.points))&&!(s.obstacles||[]).some(poly=>pointInPolygon({x:point.x+dx,y:point.y+dy},poly.points)));
    }
  }
  root.LSJSceneRegistry={SceneRegistry,pointInPolygon,validRect};
})(window);
