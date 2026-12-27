/* Grid A* navigation over scene-authored walkable polygons and obstacle polygons. */
(function(root){
  'use strict';
  const {pointInPolygon}=root.LSJSceneRegistry;
  class SceneNavigator {
    constructor({cellSize=12,actorRadius=10,maxExpanded=12000,walkableThreshold=128}={}){this.cellSize=cellSize;this.actorRadius=actorRadius;this.maxExpanded=maxExpanded;this.walkableThreshold=walkableThreshold;this.masks=new Map();}
    setWalkabilityMask(sceneId,{width,height,data,threshold=this.walkableThreshold}={}){if(!sceneId||!Number.isInteger(width)||!Number.isInteger(height)||!data||data.length<width*height*4)throw new Error('Invalid walkability mask data');this.masks.set(sceneId,{width,height,data,threshold});return true;}
    clearWalkabilityMask(sceneId){this.masks.delete(sceneId);}
    loadWalkabilityMask(sceneId,url,{assetUrl=value=>value,ImageCtor=Image,canvasFactory=()=>document.createElement('canvas')}={}){return new Promise((resolve,reject)=>{const image=new ImageCtor();image.crossOrigin='anonymous';image.onload=()=>{try{const canvas=canvasFactory();canvas.width=image.naturalWidth;canvas.height=image.naturalHeight;const context=canvas.getContext('2d',{willReadFrequently:true});context.drawImage(image,0,0);const pixels=context.getImageData(0,0,canvas.width,canvas.height);this.setWalkabilityMask(sceneId,{width:canvas.width,height:canvas.height,data:pixels.data});resolve({sceneId,width:canvas.width,height:canvas.height});}catch(error){reject(error);}};image.onerror=()=>reject(new Error('Could not load walkability mask for '+sceneId));image.src=assetUrl(url);});}
    maskAllows(scene,p){const mask=this.masks.get(scene.id);if(!mask)return null;if(p.x<0||p.y<0||p.x>=scene.size.width||p.y>=scene.size.height)return false;const mx=Math.min(mask.width-1,Math.floor(p.x/scene.size.width*mask.width)),my=Math.min(mask.height-1,Math.floor(p.y/scene.size.height*mask.height)),i=(my*mask.width+mx)*4,r=mask.data[i],g=mask.data[i+1],b=mask.data[i+2],a=mask.data[i+3];if(a<16)return false;return (r+g+b)/3>=mask.threshold;}
    isWalkable(scene,p,radius=this.actorRadius){
      const r=radius;
      const samples=[[0,0],[r,0],[-r,0],[0,r],[0,-r],[r*.7,r*.7],[-r*.7,r*.7],[r*.7,-r*.7],[-r*.7,-r*.7]];
      return samples.every(([dx,dy])=>{
        const q={x:p.x+dx,y:p.y+dy};
        const polygonAllows=scene.walkable.some(poly=>pointInPolygon(q,poly.points))&&!(scene.obstacles||[]).some(poly=>pointInPolygon(q,poly.points));const mask=this.maskAllows(scene,q);return polygonAllows&&(mask===null||mask);
      });
    }
    findNearestWalkable(scene,point,{actorRadius=this.actorRadius,maxRadius=48}={}){if(!scene||!point)return null;if(this.isWalkable(scene,point,actorRadius))return {x:point.x,y:point.y};const cell=this.cellSize,origin={x:Math.max(0,Math.min(Math.ceil(scene.size.width/cell)-1,Math.floor(point.x/cell))),y:Math.max(0,Math.min(Math.ceil(scene.size.height/cell)-1,Math.floor(point.y/cell)))},w=Math.ceil(scene.size.width/cell),h=Math.ceil(scene.size.height/cell);let best=null,bestDistance=Infinity;for(let radius=1;radius<=maxRadius;radius++){for(let y=Math.max(0,origin.y-radius);y<=Math.min(h-1,origin.y+radius);y++)for(let x=Math.max(0,origin.x-radius);x<=Math.min(w-1,origin.x+radius);x++){if(Math.max(Math.abs(x-origin.x),Math.abs(y-origin.y))!==radius)continue;const candidate={x:x*cell+cell/2,y:y*cell+cell/2};if(!this.isWalkable(scene,candidate,actorRadius))continue;const distance=(candidate.x-point.x)**2+(candidate.y-point.y)**2;if(distance<bestDistance){best=candidate;bestDistance=distance;}}if(best)return best;}return null;}
    findPath(scene,start,destination,{actorRadius=this.actorRadius}={}){
      if(!scene||!this.isWalkable(scene,start,actorRadius))return [];
      const cell=this.cellSize,w=Math.ceil(scene.size.width/cell),h=Math.ceil(scene.size.height/cell);
      const toCell=p=>({x:Math.max(0,Math.min(w-1,Math.floor(p.x/cell))),y:Math.max(0,Math.min(h-1,Math.floor(p.y/cell)))});
      const center=n=>({x:n.x*cell+cell/2,y:n.y*cell+cell/2});
      const a=toCell(start),raw=toCell(destination),valid=(n)=>this.isWalkable(scene,center(n),actorRadius);
      let goal=raw;
      const destinationIsWalkable=this.isWalkable(scene,destination,actorRadius);
      if(!destinationIsWalkable){
        let nearest=null,dist=Infinity;
        for(let radius=1;radius<Math.max(w,h)&&!nearest;radius++)for(let y=Math.max(0,raw.y-radius);y<=Math.min(h-1,raw.y+radius);y++)for(let x=Math.max(0,raw.x-radius);x<=Math.min(w-1,raw.x+radius);x++){
          if(Math.max(Math.abs(x-raw.x),Math.abs(y-raw.y))!==radius)continue;
          const n={x,y};if(!valid(n))continue;const d=(x-raw.x)**2+(y-raw.y)**2;if(d<dist){dist=d;nearest=n;}
        }
        if(!nearest)return [];goal=nearest;
      }
      const key=n=>n.y*w+n.x,startKey=key(a),goalKey=key(goal);
      if(!valid(a))return [];
      const open=[{...a,g:0,f:0,parent:null}],nodes=new Map([[startKey,open[0]]]),scores=new Map([[startKey,0]]),closed=new Set();
      let expanded=0;
      while(open.length&&expanded++<this.maxExpanded){
        open.sort((u,v)=>u.f-v.f);const n=open.shift(),k=key(n);if(closed.has(k))continue;closed.add(k);
        if(k===goalKey){const out=[];let cur=n;while(cur.parent!==null){out.push(center(cur));cur=nodes.get(cur.parent);}out.reverse();if(out.length&&destinationIsWalkable){const last=out[out.length-1];if(this.isWalkable(scene,destination,actorRadius)){out[out.length-1]={x:destination.x,y:destination.y};}else{out[out.length-1]=last;}}return out;}
        for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
          if(!dx&&!dy)continue;const q={x:n.x+dx,y:n.y+dy};if(q.x<0||q.y<0||q.x>=w||q.y>=h||!valid(q))continue;
          if(dx&&dy&&(!valid({x:n.x+dx,y:n.y})||!valid({x:n.x,y:n.y+dy})))continue;
          // Reject any transition whose actor footprint intersects an obstacle, including diagonal corner cuts.
          const fromPoint=center(n),toPoint=center(q),transitionSteps=Math.max(2,Math.ceil(Math.hypot(toPoint.x-fromPoint.x,toPoint.y-fromPoint.y)/(Math.max(2,actorRadius*.5))));let transitionClear=true;for(let step=1;step<transitionSteps;step++){const t=step/transitionSteps;if(!this.isWalkable(scene,{x:fromPoint.x+(toPoint.x-fromPoint.x)*t,y:fromPoint.y+(toPoint.y-fromPoint.y)*t},actorRadius)){transitionClear=false;break;}}if(!transitionClear)continue;
          // Check the whole transition, not only its endpoint cells, so the actor's
          // collision radius cannot clip a furniture corner between grid centres.
          const from=center(n),to=center(q),steps=Math.max(2,Math.ceil(Math.hypot(to.x-from.x,to.y-from.y)/(cell/3)));
          let clear=true;for(let i=1;i<steps;i++){const t=i/steps;if(!this.isWalkable(scene,{x:from.x+(to.x-from.x)*t,y:from.y+(to.y-from.y)*t},actorRadius)){clear=false;break;}}
          if(!clear)continue;
          const qk=key(q),g=n.g+(dx&&dy?Math.SQRT2:1);if(closed.has(qk)||g>=(scores.get(qk)??Infinity))continue;
          const hCost=Math.hypot(goal.x-q.x,goal.y-q.y),node={...q,g,f:g+hCost,parent:k};scores.set(qk,g);nodes.set(qk,node);open.push(node);
        }
      }
      return [];
    }
  }
  root.LSJNavigation={SceneNavigator};
})(window);
