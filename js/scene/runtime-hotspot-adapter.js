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
          stateKey:source.stateKey,actions:{...(source.actions||{})},source:'scene-registry',canonicalId:source.id};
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
        ...(canonical?{canonicalId:canonical.id,look:canonical.look,actions:{...(canonical.actions||{})},stateKey:canonical.stateKey,approach:Array.isArray(canonical.approach)?canonical.approach.map(p=>({x:p.x,y:p.y})):legacy.approach}:{}),
        source:canonical?"scene-registry":"legacy-runtime"
      };
    });
  }
  root.LSJRuntimeHotspotAdapter={buildRuntimeHotspots};
})(window);
