/* Bridges the legacy playable hotspot handlers to canonical Scene Registry geometry. */
(function(root){
  const MAP={
    bedroom:{
      "Bedside table":"bedside-table-hotspot",
      "Bed":"bed",
      "Bedside drawer":"bedside-drawer",
      "Bedroom chair":"bedroom-chair",
      "Bedroom carpet":"bedroom-rug",
      "Balcony shutters":"balcony-shutters",
      "Potted plant":"potted-plant",
      "Bedroom door":"bedroom-door",
      "Window":"window",
      "Dresser":"dresser",
      "Wardrobe":"wardrobe"
    }
  };
  function syncExitBounds(sceneDefinition,hotspots){
    const used=new Set();
    (sceneDefinition.exits||[]).forEach(exit=>{
      const b=exit.bounds;if(!b||![b.x,b.y,b.width,b.height].every(Number.isFinite))return;
      const matches=hotspots.map(hotspot=>{
        const hb={x:hotspot.x,y:hotspot.y,width:hotspot.w,height:hotspot.h};
        const width=Math.max(0,Math.min(b.x+b.width,hb.x+hb.width)-Math.max(b.x,hb.x));
        const height=Math.max(0,Math.min(b.y+b.height,hb.y+hb.height)-Math.max(b.y,hb.y));
        return {hotspot,area:width*height};
      }).filter(match=>{
        const centerX=b.x+b.width/2,centerY=b.y+b.height/2;
        const h=match.hotspot;
        return match.area>0&&!used.has(h.id)&&centerX>=h.x&&centerX<=h.x+h.w&&centerY>=h.y&&centerY<=h.y+h.h;
      }).sort((x,y)=>y.area-x.area);
      const match=matches[0];
      if(!match){
        // An Exit Editor rectangle is independently actionable. Do not require
        // it to overlap a pre-existing decorative/legacy hotspot to be usable.
        const id='authored-'+exit.id;
        if(!hotspots.some(h=>h.id===id))hotspots.push({
          id,name:exit.name||'Exit',x:b.x,y:b.y,w:b.width,h:b.height,
          look:'This way leads to '+(exit.destinationSceneId||'another area')+'.',
          verbs:['LOOK','USE'],
          approach:[{x:b.x+b.width/2,y:b.y+b.height+24}],
          source:'scene-exit',canonicalId:id
        });
        return;
      }
      used.add(match.hotspot.id);
      Object.assign(match.hotspot,{x:b.x,y:b.y,w:b.width,h:b.height});
      delete match.hotspot.regions;
    });
    return hotspots;
  }
  function buildRuntimeHotspots(sceneId,sceneDefinition,legacyHotspots,{syncExitBounds:useExitBounds=false}={}){
    if(!sceneId||!sceneDefinition||sceneDefinition.id!==sceneId)throw new Error("A matching canonical scene definition is required");
    if(legacyHotspots===undefined){
      const result=(sceneDefinition.hotspots||[]).map(source=>{
        const b=source.bounds;
        return {id:source.id,name:source.name,x:b.x,y:b.y,w:b.width,h:b.height,look:source.look,
          verbs:[...(source.verbs||['LOOK'])],
          approach:Array.isArray(source.approach)?source.approach.map(p=>({x:p.x,y:p.y})):undefined,
          regions:Array.isArray(source.regions)?source.regions.map(r=>({x:r.x,y:r.y,w:r.width,h:r.height})):undefined,
          stateKey:source.stateKey,lookState:source.lookState,actions:{...(source.actions||{})},itemActions:{...(source.itemActions||{})},source:'scene-registry',canonicalId:source.id};
      });
      return useExitBounds?syncExitBounds(sceneDefinition,result):result;
    }
    if(!Array.isArray(legacyHotspots))throw new Error("Legacy hotspot descriptors must be an array");
    const canonicalById=new Map((sceneDefinition.hotspots||[]).map(h=>[h.id,h]));
    const mapping=MAP[sceneId]||{};
    const used=new Set();
    const result=legacyHotspots.map(legacy=>{
      const canonicalId=mapping[legacy.name];
      const canonical=canonicalId?canonicalById.get(canonicalId):null;
      if(canonicalId&&!canonical)throw new Error(sceneId+" maps "+legacy.name+" to missing canonical hotspot "+canonicalId);
      if(canonical&&used.has(canonicalId))throw new Error(sceneId+" maps multiple runtime hotspots to "+canonicalId);
      if(canonical)used.add(canonicalId);
      const bounds=canonical?.bounds;
      return {
        ...legacy,
        ...(bounds?{x:bounds.x,y:bounds.y,w:bounds.width,h:bounds.height}:{}),
        ...(canonical?{canonicalId:canonical.id,look:canonical.look,actions:{...(canonical.actions||{})},itemActions:{...(canonical.itemActions||{})},stateKey:canonical.stateKey,lookState:canonical.lookState,approach:Array.isArray(canonical.approach)?canonical.approach.map(p=>({x:p.x,y:p.y})):legacy.approach}:{}),
        source:canonical?"scene-registry":"legacy-runtime"
      };
    });
    return useExitBounds?syncExitBounds(sceneDefinition,result):result;
  }
  function contains(rect,x,y){
    return !!rect&&x>=rect.x&&x<=rect.x+(rect.w??rect.width)&&y>=rect.y&&y<=rect.y+(rect.h??rect.height);
  }
  function hitTest(hotspots,x,y,{excludeIds=[]}={}){
    if(!Array.isArray(hotspots))return null;
    const excluded=new Set(excludeIds);
    return hotspots.filter(hotspot=>{
      if(excluded.has(hotspot.id))return false;
      const regions=Array.isArray(hotspot.regions)&&hotspot.regions.length?hotspot.regions:null;
      return regions?regions.some(region=>contains(region,x,y)):contains({x:hotspot.x,y:hotspot.y,w:hotspot.w,h:hotspot.h},x,y);
    }).sort((a,b)=>{
      const area=hotspot=>Array.isArray(hotspot.regions)&&hotspot.regions.length
        ?hotspot.regions.reduce((sum,region)=>sum+region.w*region.h,0)
        :hotspot.w*hotspot.h;
      return area(a)-area(b);
    })[0]||null;
  }
  function approachPoints(hit){
    if(Array.isArray(hit?.interactionPoints)&&hit.interactionPoints.length)return hit.interactionPoints;
    if(Array.isArray(hit?.approach)&&hit.approach.length)return hit.approach;
    if(!hit||![hit.x,hit.y,hit.w,hit.h].every(Number.isFinite))return [];
    const cx=hit.x+hit.w/2,cy=hit.y+hit.h/2,offset=24;
    return [
      {x:hit.x-offset,y:cy},
      {x:hit.x+hit.w+offset,y:cy},
      {x:cx,y:hit.y-offset},
      {x:cx,y:hit.y+hit.h+offset}
    ];
  }
  root.LSJRuntimeHotspotAdapter={buildRuntimeHotspots,hitTest,approachPoints,syncExitBounds};
})(window);
