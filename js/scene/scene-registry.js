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
      if(!s.background||!s.background.src) e.push('background.src is required');
      if(!s.size||!Number.isFinite(s.size.width)||!Number.isFinite(s.size.height))e.push('size.width and size.height are required');
      if(!Array.isArray(s.walkable)||!s.walkable.length)e.push('at least one walkable polygon is required');
      (s.walkable||[]).forEach((p,i)=>{if(!Array.isArray(p.points)||p.points.length<3)e.push('walkable['+i+'] needs at least 3 points')});
      (s.obstacles||[]).forEach((o,i)=>{if(!Array.isArray(o.points)||o.points.length<3)e.push('obstacles['+i+'] needs at least 3 points')});
      (s.objects||[]).forEach((o,i)=>{if(!o.id||!o.name)e.push('objects['+i+'] needs id and name');if(!o.anchor)e.push('objects['+i+'] needs an anchor');});
      return e;
    }
    isWalkable(id,point,radius=0){
      const s=this.get(id);if(!s)return false;
      const probes=radius?[[0,0],[radius,0],[-radius,0],[0,radius],[0,-radius]]:[[0,0]];
      return probes.every(([dx,dy])=>s.walkable.some(poly=>pointInPolygon({x:point.x+dx,y:point.y+dy},poly.points))&&!(s.obstacles||[]).some(poly=>pointInPolygon({x:point.x+dx,y:point.y+dy},poly.points)));
    }
  }
  root.LSJSceneRegistry={SceneRegistry,pointInPolygon};
})(window);
