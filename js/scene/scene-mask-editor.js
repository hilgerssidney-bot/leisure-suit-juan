(function(root){
 'use strict';
 class SceneMaskEditor{
  constructor({canvas,view,sceneProvider,onChange=()=>{}}={}){
   if(!canvas||!view||typeof sceneProvider!=='function')throw new Error('SceneMaskEditor requires canvas, view and sceneProvider');
   this.canvas=canvas;this.view=view;this.sceneProvider=sceneProvider;this.onChange=onChange;
   this.enabled=false;this.kind='occlusion';this.selected=-1;this.dragVertex=-1;this.snap=1;this.mode='select';this.showZones=false;
   this.panel=document.createElement('section');this.panel.id='scene-mask-editor';this.panel.style.cssText='margin-top:8px;padding:0;background:linear-gradient(145deg,#392843,#21152d 60%,#1b1125);border:1px solid #d8b46b;color:#f3e4c4;box-shadow:inset 0 0 0 2px #17101e';
   this.panel.innerHTML='<details id="mask-panel-details"><summary style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:11px 12px;cursor:pointer;list-style:none;color:#e8c879;font:bold 12px Georgia;letter-spacing:2px"><span>MASK & OCCLUSION EDITOR <span style="font:10px Georgia;color:#cbb6d3;letter-spacing:1px">· CLICK TO EXPAND</span></span><span id="mask-scene"></span></summary><div style="padding:0 12px 12px"><p style="font:11px/1.45 Georgia;color:#cbb6d3;margin:8px 0">Edit scene polygons directly over the artwork. Select a vertex and drag it. New polygons start as editable triangles; add vertices by clicking the selected edge midpoint.</p><div style="display:flex;flex-wrap:wrap;gap:7px;align-items:center"><label style="font:10px Georgia;color:#e8c879">TYPE <select id="mask-kind" style="background:#160f20;color:#f3e4c4;padding:6px;border:1px solid #80613d"><option value="occlusion">Foreground mask</option></select></label><label style="font:10px Georgia;color:#e8c879">POLYGON <select id="mask-select" style="min-width:190px;background:#160f20;color:#f3e4c4;padding:6px;border:1px solid #80613d"></select></label><label style="font:10px Georgia;color:#e8c879">SNAP <select id="mask-snap" style="background:#160f20;color:#f3e4c4;padding:6px;border:1px solid #80613d"><option value="1">1 px</option><option value="2">2 px</option><option value="5">5 px</option><option value="10">10 px</option></select></label></div><div style="display:flex;flex-wrap:wrap;gap:7px;margin-top:8px"><button type="button" id="mask-toggle">ENABLE EDITING</button><button type="button" id="mask-new">NEW POLYGON</button><button type="button" id="mask-add-point">ADD EDGE POINT</button><button type="button" id="mask-delete-point">REMOVE POINT</button><button type="button" id="mask-delete">DELETE POLYGON</button><button type="button" id="mask-duplicate">DUPLICATE</button><button type="button" id="mask-up">MOVE UP</button><button type="button" id="mask-down">MOVE DOWN</button><button type="button" id="mask-zoom-in">ZOOM +</button><button type="button" id="mask-zoom-out">ZOOM −</button><button type="button" id="mask-zoom-reset">RESET VIEW</button></div><div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px;margin-top:9px"><label style="font:10px Georgia;color:#e8c879">NAME / ID<input id="mask-name" value="new-occlusion" style="display:block;width:100%;margin-top:4px;padding:7px;background:#160f20;color:#f3e4c4;border:1px solid #80613d"></label><div id="mask-actor-order-wrap" style="grid-column:1/-1"><strong style="font:10px Georgia;color:#e8c879">NPC ORDER FOR THIS MASK</strong><div id="mask-actor-order" style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;margin-top:5px"></div></div></div><div id="mask-feedback" role="status" style="font:11px/1.4 Georgia;color:#f1d58e;margin-top:8px">Editing disabled. Enable editing to select and drag polygon vertices.</div></div></details>';
   const anchor=document.querySelector('#lab-tools');anchor.insertAdjacentElement('afterend',this.panel);
   this.$=id=>this.panel.querySelector('#'+id);\n   this.$('mask-panel-details').addEventListener('toggle',()=>{const hint=this.$('mask-panel-details').querySelector('summary span span');if(hint)hint.textContent=this.$('mask-panel-details').open?'· CLICK TO COLLAPSE':'· CLICK TO EXPAND';});
   this.$('mask-kind').addEventListener('change',()=>{this.kind=this.$('mask-kind').value;this.selected=-1;this.refresh();});
   this.$('mask-select').addEventListener('change',()=>{this.selected=Number(this.$('mask-select').value);this.loadFields();this.redraw();});
   this.$('mask-snap').addEventListener('change',()=>this.snap=Number(this.$('mask-snap').value));
   this.$('mask-toggle').addEventListener('click',()=>{this.enabled=!this.enabled;this.$('mask-toggle').textContent=this.enabled?'DISABLE EDITING':'ENABLE EDITING';this.canvas.style.cursor=this.enabled?'crosshair':'default';this.redraw();});
   this.$('mask-new').addEventListener('click',()=>this.create());
   this.$('mask-add-point').addEventListener('click',()=>{this.mode='add';this.feedback('Click an edge to insert a vertex.');});
   this.$('mask-delete-point').addEventListener('click',()=>{this.mode='remove';this.feedback('Click a vertex to remove it.');});
   this.$('mask-delete').addEventListener('click',()=>this.remove());
   this.$('mask-duplicate').addEventListener('click',()=>this.duplicate());
   this.$('mask-up').addEventListener('click',()=>this.reorder(-1));this.$('mask-down').addEventListener('click',()=>this.reorder(1));
   this.zoom=1;this.$('mask-zoom-in').addEventListener('click',()=>this.setZoom(Math.min(3,this.zoom+.25)));this.$('mask-zoom-out').addEventListener('click',()=>this.setZoom(Math.max(1,this.zoom-.25)));this.$('mask-zoom-reset').addEventListener('click',()=>this.setZoom(1));
   this.$('mask-name').addEventListener('change',()=>this.rename());
   
   this.canvas.addEventListener('pointerdown',e=>this.pointerDown(e),true);
   this.canvas.addEventListener('pointermove',e=>this.pointerMove(e),true);
   this.canvas.addEventListener('pointerup',e=>this.pointerUp(e),true);
   this.canvas.addEventListener('pointercancel',e=>this.pointerUp(e),true);
   // While editing polygons, canvas clicks belong exclusively to the mask editor, never Juan's walk handler.
   this.canvas.addEventListener('click',e=>{if(!this.enabled)return;e.preventDefault();e.stopImmediatePropagation();},true);
   this.refresh();
  }
  setZoom(value){this.zoom=value;this.view.style.overflow=value>1?'auto':'hidden';this.canvas.style.transformOrigin='top left';this.canvas.style.transform=value>1?'scale('+value+')':'';this.feedback('Canvas zoom '+Math.round(value*100)+'%. Use the Scene Lab scrollbars to pan.');}
  scene(){return this.sceneProvider()}
  collection(){const s=this.scene();if(!s)return[];if(!Array.isArray(s.foregroundOcclusion))s.foregroundOcclusion=[];return s.foregroundOcclusion;}
  polygon(item){return item?.points||[]}
  refresh(){const s=this.scene();this.$('mask-scene').textContent=s?.name||'';this.refreshActorOrder(s);const list=this.collection(),select=this.$('mask-select');select.innerHTML='';list.forEach((item,i)=>{const o=document.createElement('option');o.value=i;o.textContent=(item.id||item.actorId||'polygon-'+i)+' · '+(item.points?.length||0)+' pts';select.append(o)});if(this.selected>=list.length)this.selected=list.length-1;if(list.length&&this.selected<0)this.selected=0;select.value=String(this.selected);this.$('mask-actor-order-wrap').style.display=list.length?'block':'none';this.loadFields();this.redraw();}
  refreshActorOrder(scene){
   const wrap=this.$('mask-actor-order'),item=this.collection()[this.selected],assignments=item?.actorOrder||{};
   wrap.innerHTML='';
   (scene?.characters||[]).filter(def=>def.enabled!==false).forEach(def=>{
    const row=document.createElement('label');row.style.cssText='display:flex;align-items:center;justify-content:space-between;gap:6px;padding:5px 7px;background:#160f20;border:1px solid #80613d;color:#f3e4c4;font:11px Georgia';
    const name=document.createElement('span');name.textContent=def.name||def.id;
    const select=document.createElement('select');select.style.cssText='max-width:145px;background:#160f20;color:#f3e4c4;padding:5px;border:1px solid #80613d';
    [['behind','BEHIND'],['front','IN FRONT']].forEach(([value,label])=>{const option=document.createElement('option');option.value=value;option.textContent=label;select.append(option);});
    select.value=assignments[def.id]==='front'?'front':'behind';
    select.addEventListener('change',()=>{const current=this.collection()[this.selected];if(!current)return;current.actorOrder=current.actorOrder||{};current.actorOrder[def.id]=select.value;this.onChange(this.scene());this.feedback((def.name||def.id)+' is '+(select.value==='front'?'in front of ':'behind ')+(current.id||'this mask')+'.');});
    row.append(name,select);wrap.append(row);
   });
  }
  loadFields(){const item=this.collection()[this.selected];this.$('mask-name').value=item?.id||'';this.refreshActorOrder(this.scene());}
  feedback(message){this.$('mask-feedback').textContent=message;}
  changed(message){this.refresh();this.onChange(this.scene());this.feedback(message);}
  point(e){const rect=this.canvas.getBoundingClientRect();return{x:(e.clientX-rect.left)*960/rect.width,y:(e.clientY-rect.top)*540/rect.height};}
  snapPoint(p){return{x:Math.max(0,Math.min(960,Math.round(p.x/this.snap)*this.snap)),y:Math.max(0,Math.min(540,Math.round(p.y/this.snap)*this.snap))};}
  nearest(p){const points=this.polygon(this.collection()[this.selected]);let best=-1,dist=18;points.forEach((v,i)=>{const d=Math.hypot(v.x-p.x,v.y-p.y);if(d<dist){dist=d;best=i}});return best;}
  pointerDown(e){if(!this.enabled||e.button!==0)return;const p=this.point(e),item=this.collection()[this.selected];if(!item)return;const i=this.nearest(p);if(this.mode==='remove'&&i>=0){if(item.points.length<=3){this.feedback('A polygon must keep at least three vertices.');}else{item.points.splice(i,1);this.onChange(this.scene());this.feedback('Vertex removed.');this.redraw();}this.mode='select';e.preventDefault();e.stopImmediatePropagation();return;}if(this.mode==='add'){let best=20,index=-1,insert=null;item.points.forEach((a,j)=>{const b=item.points[(j+1)%item.points.length],dx=b.x-a.x,dy=b.y-a.y,len=dx*dx+dy*dy,t=len?Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.y-a.y)*dy)/len)):0,q={x:a.x+t*dx,y:a.y+t*dy},d=Math.hypot(q.x-p.x,q.y-p.y);if(d<best){best=d;index=j;insert=q;}});if(index>=0){item.points.splice(index+1,0,this.snapPoint(insert));this.onChange(this.scene());this.feedback('Vertex inserted on selected edge.');this.redraw();}else this.feedback('Click closer to a polygon edge.');this.mode='select';e.preventDefault();e.stopImmediatePropagation();return;}if(i>=0){this.dragVertex=i;this.canvas.setPointerCapture(e.pointerId);e.preventDefault();e.stopImmediatePropagation();return;}e.preventDefault();e.stopImmediatePropagation();}
  pointerMove(e){if(!this.enabled||this.dragVertex<0)return;const item=this.collection()[this.selected];if(!item)return;item.points[this.dragVertex]=this.snapPoint(this.point(e));this.redraw();e.preventDefault();e.stopImmediatePropagation();}
  pointerUp(e){if(!this.enabled||this.dragVertex<0)return;this.dragVertex=-1;this.onChange(this.scene());this.feedback('Vertex updated. Publish all scene changes to save it.');e.preventDefault();e.stopImmediatePropagation();}
  create(){const list=this.collection(),id=(this.kind==='zone'?'actor-zone':'occlusion-mask')+'-'+(list.length+1);const item={id,points:[{x:400,y:220},{x:520,y:220},{x:460,y:330}]};if(this.kind==='zone'){item.actorId=this.$('mask-actor').value.trim()||'begona';item.layerId=this.$('mask-layer').value.trim()||'behind-counter';}list.push(item);this.selected=list.length-1;this.changed('New polygon created. Drag its vertices into position.');}
  addPoint(){const item=this.collection()[this.selected];if(!item||item.points.length>=64)return;let best=Infinity,index=0,mid=null;item.points.forEach((p,i)=>{const q=item.points[(i+1)%item.points.length],d=Math.hypot(q.x-p.x,q.y-p.y);if(d<best){best=d;index=i;mid={x:(p.x+q.x)/2,y:(p.y+q.y)/2}}});item.points.splice(index+1,0,this.snapPoint(mid));this.changed('Added a vertex at the midpoint of the shortest edge.');}
  removePoint(){this.mode='remove';this.feedback('Click the vertex you want to remove.');}
  remove(){const list=this.collection();if(this.selected<0)return;list.splice(this.selected,1);this.selected=Math.min(this.selected,list.length-1);this.changed('Polygon deleted.');}
  duplicate(){const list=this.collection(),item=list[this.selected];if(!item)return;const copy=JSON.parse(JSON.stringify(item));copy.id=(copy.id||'mask')+'-copy';copy.points=copy.points.map(p=>({x:Math.min(960,p.x+12),y:Math.min(540,p.y+12)}));list.push(copy);this.selected=list.length-1;this.changed('Polygon duplicated.');}
  reorder(direction){const list=this.collection(),next=this.selected+direction;if(this.selected<0||next<0||next>=list.length)return;[list[this.selected],list[next]]=[list[next],list[this.selected]];this.selected=next;this.changed('Polygon draw order updated.');}
  rename(){const item=this.collection()[this.selected];if(!item)return;const id=this.$('mask-name').value.trim().toLowerCase().replace(/[^a-z0-9-]+/g,'-').replace(/^-|-$/g,'').slice(0,64);if(!id){this.feedback('Enter a valid polygon ID.');return;}if(this.collection().some((x,i)=>i!==this.selected&&x.id===id)){this.feedback('Polygon IDs must be unique.');return;}item.id=id;this.changed('Polygon renamed.');}
  setVisible(value){this.enabled=!!value;this.$('mask-toggle').textContent=this.enabled?'DISABLE EDITING':'ENABLE EDITING';this.canvas.style.cursor=this.enabled?'crosshair':'default';this.redraw();}
  draw(ctx){if(!this.enabled)return;const list=this.collection();ctx.save();list.forEach((item,i)=>{const pts=item.points||[];if(pts.length<2)return;ctx.beginPath();pts.forEach((p,j)=>j?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));if(pts.length>=3)ctx.closePath();ctx.fillStyle=i===this.selected?'rgba(246,205,105,.18)':'rgba(94,177,214,.10)';ctx.strokeStyle=i===this.selected?'#ffe08a':'#6db9d8';ctx.lineWidth=i===this.selected?2:1;ctx.fill();ctx.stroke();pts.forEach((p,j)=>{ctx.beginPath();ctx.arc(p.x,p.y,i===this.selected?6:3,0,Math.PI*2);ctx.fillStyle=i===this.selected?'#ffe08a':'#6db9d8';ctx.fill();ctx.strokeStyle='#24172a';ctx.stroke();});});ctx.restore();}
  redraw(){this.canvas.dispatchEvent(new CustomEvent('scene-mask-redraw'));}
 }
 root.LSJSceneMaskEditor={SceneMaskEditor};
})(window);
