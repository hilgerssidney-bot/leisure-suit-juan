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
        (h.regions||[]).forEach((region,j)=>{if(!validRect(region))e.push(at+' region '+j+' needs positive bounds')});
        (h.approach||[]).forEach((p,j)=>{if(!p||!Number.isFinite(p.x)||!Number.isFinite(p.y))e.push(at+' approach '+j+' needs finite x and y')});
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
