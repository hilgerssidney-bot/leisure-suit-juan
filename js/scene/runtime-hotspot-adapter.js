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
  function buildRuntimeHotspots(sceneId,sceneDefinition,legacyHotspots){
    if(!sceneId||!sceneDefinition||sceneDefinition.id!==sceneId)throw new Error("A matching canonical scene definition is required");
    if(legacyHotspots===undefined){
      return (sceneDefinition.hotspots||[]).map(source=>{
        const b=source.bounds;
        return {id:source.id,name:source.name,x:b.x,y:b.y,w:b.width,h:b.height,look:source.look,
          verbs:[...(source.verbs||['LOOK'])],
          approach:Array.isArray(source.approach)?source.approach.map(p=>({x:p.x,y:p.y})):undefined,
          regions:Array.isArray(source.regions)?source.regions.map(r=>({x:r.x,y:r.y,w:r.width,h:r.height})):undefined,
          stateKey:source.stateKey,lookState:source.lookState,actions:{...(source.actions||{})},itemActions:{...(source.itemActions||{})},source:'scene-registry',canonicalId:source.id};
      });
    }
    if(!Array.isArray(legacyHotspots))throw new Error("Legacy hotspot descriptors must be an array");
    const canonicalById=new Map((sceneDefinition.hotspots||[]).map(h=>[h.id,h]));
    const mapping=MAP[sceneId]||{};
    const used=new Set();
    return legacyHotspots.map(legacy=>{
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
  root.LSJRuntimeHotspotAdapter={buildRuntimeHotspots,hitTest,approachPoints};
})(window);
