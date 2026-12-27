/* Scene Lab exit authoring. Scene data remains canonical; exports are explicit JSON patches. */
(function(root){
  'use strict';
  const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
  const DRAFT_KEY='lsj-scene-exit-drafts-v1';
  function readDrafts(){try{const value=JSON.parse(root.localStorage.getItem(DRAFT_KEY)||'{}');return value&&typeof value==='object'&&!Array.isArray(value)?value:{}}catch{return {}}}
  function cloneExits(exits){return JSON.parse(JSON.stringify(Array.isArray(exits)?exits:[]))}
  function rectFromPoints(a,b){
    const x=Math.min(a.x,b.x),y=Math.min(a.y,b.y);
    return {x:Math.round(x),y:Math.round(y),width:Math.round(Math.abs(b.x-a.x)),height:Math.round(Math.abs(b.y-a.y))};
  }
  function validExit(exit,sceneIds){
    const errors=[];
    if(!exit.id||!/^[-a-z0-9]+$/i.test(exit.id))errors.push('Exit ID is required (letters, numbers and hyphens).');
    if(!exit.name||!exit.name.trim())errors.push('Name is required.');
    const b=exit.bounds;
    if(!b||![b.x,b.y,b.width,b.height].every(Number.isFinite)||b.width<2||b.height<2)errors.push('Draw a rectangle at least 2 × 2 pixels.');
    if(!exit.destinationSceneId||!sceneIds.includes(exit.destinationSceneId))errors.push('Choose a destination scene.');
    if(!exit.targetEntryPointId)errors.push('Choose a destination entry point.');
    if(!['walk','scooter'].includes(exit.travelMode))errors.push('Choose a travel mode.');
    if(!['one-way','two-way-explicit'].includes(exit.directionality))errors.push('Choose directionality.');
    if(!exit.exitType)errors.push('Choose an exit type.');
    if(typeof exit.availability!=='string')errors.push('Availability conditions must be text (use “always” when unconditional).');
    if(!exit.unavailableFeedback||!exit.unavailableFeedback.trim())errors.push('Unavailable feedback is required.');
    return errors;
  }
  class SceneExitEditor{
    constructor({canvas,view,scenes,onStatus}){
      this.canvas=canvas;this.view=view;this.scenes=scenes;this.onStatus=onStatus||(()=>{});
      // Touch browsers otherwise interpret a drag on the scene as page scrolling.
      this.canvas.style.touchAction='none';this.canvas.style.webkitUserSelect='none';this.canvas.style.userSelect='none';
      this.scene=null;this.selectedId=null;this.drawing=false;this.editing=false;this.editMode=null;this.editOrigin=null;this.editOriginalBounds=null;this.dragStart=null;this.dragEnd=null;this.suppressNextClick=false;this.enabled=false;this.drafts=readDrafts();this.cloudPassword='';this.cloudTimer=null;this.cloudReady=false;
      this.overlay=document.createElement('canvas');this.overlay.width=960;this.overlay.height=540;
      this.overlay.style.cssText='position:absolute;inset:0;width:100%;height:auto;pointer-events:none;z-index:3;';
      view.append(this.overlay);this.octx=this.overlay.getContext('2d');
      this.panel=document.createElement('section');this.panel.id='exit-editor';this.panel.innerHTML=
        '<div class="exit-head"><strong>EXIT EDITOR</strong><span id="exit-count">0 exits</span></div>'+
        '<div class="exit-actions"><button type="button" id="exit-draw">＋ DRAW EXIT</button><button type="button" id="exit-delete" disabled>DELETE SELECTED</button><button type="button" id="exit-copy">COPY PROJECT PATCH</button><button type="button" id="exit-export">DOWNLOAD BACKUP</button></div>'+
        '<div class="exit-cloud"><label for="exit-cloud-password">CLOUD DRAFT SYNC · Upload Manager password</label><input id="exit-cloud-password" type="password" autocomplete="current-password" placeholder="Connect to cloud drafts"><button type="button" id="exit-cloud-connect">CONNECT CLOUD SAVE</button><button type="button" id="exit-publish-game">SAVE TO GAMEPLAY</button><span id="exit-cloud-status">Browser autosave active · cloud not connected</span></div>'+
        '<p class="exit-help">Draw a rectangle over a physical exit. Tap an existing rectangle to select it; drag inside to move it, or drag an edge/corner handle to resize it. Changes autosave separately per scene. Unassigned exits remain incomplete.</p>'+
        '<div class="exit-fields">'+
        '<label>EXIT ID<input id="exit-id" autocomplete="off"></label><label>NAME<input id="exit-name" autocomplete="off"></label>'+
        '<label>DESTINATION SCENE<select id="exit-destination"><option value="">Choose scene…</option></select></label>'+
        '<label>TARGET ENTRY POINT<select id="exit-entry"><option value="">Choose entry point…</option></select></label>'+
        '<label>EXIT TYPE<select id="exit-type"><option value="">Choose type…</option><option value="door">Door</option><option value="gate">Gate</option><option value="stairs">Stairs</option><option value="window">Window</option><option value="passage">Passage</option><option value="scene-edge">Scene edge</option><option value="scooter">Scooter</option></select></label>'+
        '<label>TRAVEL MODE<select id="exit-travel"><option value="">Choose mode…</option><option value="walk">Walk</option><option value="scooter">Scooter</option></select></label>'+
        '<label>DIRECTIONALITY<select id="exit-direction"><option value="">Choose…</option><option value="one-way">One-way</option><option value="two-way-explicit">Two-way (both ends authored)</option></select></label>'+
        '<label class="wide">AVAILABILITY CONDITIONS<input id="exit-availability" placeholder="e.g. always, or a story flag condition"></label><label class="wide">REQUIRES DISCOVERY<select id="exit-discovery"><option value="true">Yes · destination must be discovered</option><option value="false">No · always visible when otherwise valid</option></select></label><label class="wide">REQUIRED STORY FLAGS<input id="exit-flags" placeholder="Comma-separated flag IDs, e.g. harbour-unlocked"></label>'+
        '<label class="wide">UNAVAILABLE FEEDBACK<input id="exit-feedback" placeholder="What Juan says when this exit is unavailable"></label></div>'+
        '<div id="exit-validation" role="status">Select DRAW EXIT to begin.</div>';
      view.insertAdjacentElement('afterend',this.panel);
      this.$=id=>this.panel.querySelector('#'+id);
      this.scenes.forEach(s=>{const o=document.createElement('option');o.value=s.id;o.textContent=s.name;this.$('exit-destination').append(o)});
      this.$('exit-draw').addEventListener('click',()=>{this.enabled=!this.enabled;this.$('exit-draw').classList.toggle('active',this.enabled);this.$('exit-draw').textContent=this.enabled?'CANCEL DRAW':'＋ DRAW EXIT';this.onStatus(this.enabled?'Exit drawing enabled. Drag over an exit on the scene.':'Exit drawing cancelled.');});
      this.$('exit-delete').addEventListener('click',()=>this.removeSelected());
      this.$('exit-copy').addEventListener('click',()=>this.copyProjectPatch());
      this.$('exit-cloud-connect').addEventListener('click',()=>this.connectCloud());this.$('exit-publish-game').addEventListener('click',()=>this.publishGameplay());
      this.$('exit-export').addEventListener('click',()=>this.exportData());
      ['id','name','destination','entry','type','travel','direction','availability','feedback','discovery','flags'].forEach(k=>this.$('exit-'+k).addEventListener('change',()=>this.updateFromFields()));
      this.$('exit-destination').addEventListener('change',()=>{this.populateEntries();this.updateFromFields()});
      this.canvas.addEventListener('pointerdown',e=>this.pointerDown(e),true);
      this.canvas.addEventListener('pointermove',e=>this.pointerMove(e),true);
      this.canvas.addEventListener('pointerup',e=>this.pointerUp(e),true);
      this.canvas.addEventListener('pointercancel',e=>this.pointerCancel(e),true);
      this.canvas.addEventListener('click',e=>{if(this.enabled||this.suppressNextClick){this.suppressNextClick=false;e.preventDefault();e.stopImmediatePropagation()}},true);
      this.setScene(scenes[0].id);
    }
    persist(){
      if(!this.scene)return false;
      this.drafts[this.scene.id]=cloneExits(this.scene.exits);
      try{root.localStorage.setItem(DRAFT_KEY,JSON.stringify(this.drafts));this.onStatus('Saved in this browser · '+this.scene.name);if(this.cloudReady)this.queueCloudSave();return true}
      catch(error){this.onStatus('SAVE ERROR · Browser storage is unavailable or full. Export the exit data before leaving this scene.');return false}
    }
    async connectCloud(){
      const password=this.$('exit-cloud-password').value;
      if(!password){this.cloudStatus('Enter your Upload Manager password first.');return}
      this.cloudPassword=password;this.$('exit-cloud-password').value='';
      try{const response=await this.cloudRequest('GET');if(!response.ok)throw new Error(response.error||'Cloud connection failed.');this.cloudReady=true;
        if(response.exists&&response.draft&&Array.isArray(response.draft.exits)&&!Object.prototype.hasOwnProperty.call(this.drafts,this.scene.id)){this.drafts[this.scene.id]=cloneExits(response.draft.exits);this.scene.exits=cloneExits(response.draft.exits);this.persistLocalOnly();this.render();this.cloudStatus('Connected · '+this.scene.name+' cloud draft restored.');}
        else{this.$('exit-cloud-password').value='';this.queueCloudSave();this.cloudStatus('Connected · local draft kept and backed up to cloud.');}
      }catch(error){this.cloudReady=false;this.cloudPassword='';this.cloudStatus('Cloud connection failed · '+error.message);}
    }
    cloudStatus(message){this.$('exit-cloud-status').textContent=message;}
    async publishGameplay(){
      if(!this.cloudPassword){this.cloudStatus('Connect to Cloud first, then Save to Gameplay.');return}
      this.cloudStatus('Saving exits and publishing this scene to gameplay…');
      try{const saved=await this.cloudRequest('PUT');if(!saved.ok)throw new Error(saved.error);const response=await root.fetch('https://leisure-suit-juan.hilgerssidney.workers.dev/__updates/api/scenes/'+encodeURIComponent(this.scene.id)+'/publish',{method:'POST',headers:{'x-asset-admin-password':this.cloudPassword,'content-type':'application/json'},body:JSON.stringify({})});const data=await response.json();if(!response.ok)throw new Error(data.error||'Publish failed');this.cloudStatus('Saved to Gameplay · '+this.scene.name+' · '+data.publishedAt);}catch(error){this.cloudStatus('Gameplay save failed · '+error.message);}
    }

    async cloudRequest(method){
      const response=await root.fetch('https://leisure-suit-juan.hilgerssidney.workers.dev/__updates/api/scenes/'+encodeURIComponent(this.scene.id),{method,headers:{'x-asset-admin-password':this.cloudPassword,...(method==='PUT'?{'content-type':'application/json'}:{})},body:method==='PUT'?JSON.stringify({exits:cloneExits(this.scene.exits)}):undefined});
      let data={};try{data=await response.json()}catch{};return response.ok?{ok:true,...data}:{ok:false,error:data.error||('HTTP '+response.status)};
    }
    persistLocalOnly(){try{root.localStorage.setItem(DRAFT_KEY,JSON.stringify(this.drafts));return true}catch{return false}}
    queueCloudSave(){if(!this.cloudReady)return;clearTimeout(this.cloudTimer);this.cloudStatus('Saving '+this.scene.name+' to cloud…');const sceneId=this.scene.id;this.cloudTimer=setTimeout(async()=>{if(!this.scene||this.scene.id!==sceneId)return;try{const result=await this.cloudRequest('PUT');if(!result.ok)throw new Error(result.error);this.cloudStatus('Cloud saved · '+sceneId);}catch(error){this.cloudStatus('Cloud save failed · '+error.message);}},500);}
    setScene(id){
      this.scene=this.scenes.find(s=>s.id===id)||this.scenes[0];
      if(!Array.isArray(this.scene.exits))this.scene.exits=[];
      if(Object.prototype.hasOwnProperty.call(this.drafts,this.scene.id))this.scene.exits=cloneExits(this.drafts[this.scene.id]);
      this.selectedId=null;this.enabled=false;this.dragStart=this.dragEnd=null;
      this.$('exit-draw').classList.remove('active');this.$('exit-draw').textContent='＋ DRAW EXIT';
      this.render();if(this.cloudReady){this.cloudStatus('Cloud connected · '+this.scene.name);this.restoreCloudScene();}
    }
    async restoreCloudScene(){const sceneId=this.scene.id;try{const result=await this.cloudRequest('GET');if(!result.ok)throw new Error(result.error);if(this.scene.id!==sceneId)return;if(result.exists&&result.draft&&Array.isArray(result.draft.exits)){if(Object.prototype.hasOwnProperty.call(this.drafts,sceneId)){this.queueCloudSave();this.cloudStatus('Local draft kept · '+sceneId+' (cloud copy will be updated).');}else{this.scene.exits=cloneExits(result.draft.exits);this.drafts[sceneId]=cloneExits(result.draft.exits);this.persistLocalOnly();this.render();this.cloudStatus('Cloud draft restored · '+sceneId);}}else this.queueCloudSave();}catch(error){this.cloudStatus('Cloud restore failed · '+error.message);}}
    point(e){
      const r=this.canvas.getBoundingClientRect();
      return {x:clamp((e.clientX-r.left)*960/r.width,0,959),y:clamp((e.clientY-r.top)*540/r.height,0,539)};
    }
    pointerDown(e){
      if(e.pointerType==='mouse'&&e.button!==0)return;
      if(!this.enabled){
        const point=this.point(e),hit=this.hitExit(point);
        if(!hit){if(this.selectedId){this.selectedId=null;this.render()}return;}
        e.preventDefault();e.stopImmediatePropagation();this.suppressNextClick=true;this.selectedId=hit.exit.id;
        this.editing=true;this.editMode=hit.handle||'move';this.editOrigin=point;this.editOriginalBounds={...hit.exit.bounds};
        try{this.canvas.setPointerCapture?.(e.pointerId)}catch{}
        this.render();return;
      }
      e.preventDefault();e.stopImmediatePropagation();this.drawing=true;this.dragStart=this.point(e);this.dragEnd=this.dragStart;
      try{this.canvas.setPointerCapture?.(e.pointerId)}catch{}
      this.paint();
    }
    pointerMove(e){
      if(this.editing){e.preventDefault();e.stopImmediatePropagation();this.updateEdit(this.point(e));return;}
      if(!this.drawing){if(!this.enabled){const hit=this.hitExit(this.point(e));this.canvas.style.cursor=hit?(hit.handle?'nwse-resize':'move'):'default';}return;}
      e.preventDefault();e.stopImmediatePropagation();this.dragEnd=this.point(e);this.paint()
    }
    pointerUp(e){
      if(this.editing){e.preventDefault();e.stopImmediatePropagation();this.updateEdit(this.point(e));this.editing=false;this.editMode=null;this.editOrigin=null;this.editOriginalBounds=null;this.persist();this.render();this.onStatus('Selected exit updated and saved.');return;}
      if(!this.drawing)return;e.preventDefault();e.stopImmediatePropagation();this.dragEnd=this.point(e);this.drawing=false;
      const bounds=rectFromPoints(this.dragStart,this.dragEnd);
      if(bounds.width>=2&&bounds.height>=2){
        let n=1,id='';do{id='exit-'+String(n++).padStart(2,'0')}while(this.scene.exits.some(exit=>exit.id===id));
        this.scene.exits.push({id,name:'New exit',bounds,destinationSceneId:'',targetEntryPointId:'',exitType:'',travelMode:'',directionality:'',availability:'',unavailableFeedback:''});
        this.selectedId=id;this.enabled=false;this.$('exit-draw').classList.remove('active');this.$('exit-draw').textContent='＋ DRAW EXIT';
        this.persist();this.render();this.onStatus('Exit rectangle created. Complete its destination and arrival-point fields.');
      }else this.onStatus('Rectangle too small. Drag a larger area.');
      this.dragStart=this.dragEnd=null;this.paint();
    }
    pointerCancel(e){
      if(this.editing){e.preventDefault();e.stopImmediatePropagation();const x=this.selected();if(x&&this.editOriginalBounds)x.bounds={...this.editOriginalBounds};this.editing=false;this.editMode=null;this.editOrigin=null;this.editOriginalBounds=null;this.render();this.onStatus('Exit edit cancelled.');return;}
      if(!this.drawing)return;
      e.preventDefault();e.stopImmediatePropagation();this.drawing=false;this.dragStart=this.dragEnd=null;this.paint();
      this.onStatus('Drawing cancelled by the browser. Try again without scrolling the page.');
    }
    handleAt(point,b){
      const size=10,midX=b.x+b.width/2,midY=b.y+b.height/2;
      const handles=[['nw',b.x,b.y],['n',midX,b.y],['ne',b.x+b.width,b.y],['e',b.x+b.width,midY],['se',b.x+b.width,b.y+b.height],['s',midX,b.y+b.height],['sw',b.x,b.y+b.height],['w',b.x,midY]];
      for(const [name,x,y] of handles)if(Math.abs(point.x-x)<=size&&Math.abs(point.y-y)<=size)return name;
      return null;
    }
    hitExit(point){
      for(let i=this.scene.exits.length-1;i>=0;i--){
        const exit=this.scene.exits[i],b=exit.bounds;
        if(point.x>=b.x-8&&point.x<=b.x+b.width+8&&point.y>=b.y-8&&point.y<=b.y+b.height+8){
          const handle=this.handleAt(point,b);
          if(handle||(point.x>=b.x&&point.x<=b.x+b.width&&point.y>=b.y&&point.y<=b.y+b.height))return {exit,handle};
        }
      }
      return null;
    }
    updateEdit(point){
      const exit=this.selected(),origin=this.editOrigin,base=this.editOriginalBounds;
      if(!exit||!origin||!base)return;
      const dx=point.x-origin.x,dy=point.y-origin.y;
      if(this.editMode==='move'){
        exit.bounds={x:clamp(Math.round(base.x+dx),0,960-base.width),y:clamp(Math.round(base.y+dy),0,540-base.height),width:base.width,height:base.height};
      }else{
        let left=base.x,right=base.x+base.width,top=base.y,bottom=base.y+base.height;
        if(this.editMode.includes('w'))left=clamp(base.x+dx,0,right-2);
        if(this.editMode.includes('e'))right=clamp(base.x+base.width+dx,left+2,960);
        if(this.editMode.includes('n'))top=clamp(base.y+dy,0,bottom-2);
        if(this.editMode.includes('s'))bottom=clamp(base.y+base.height+dy,top+2,540);
        exit.bounds={x:Math.round(left),y:Math.round(top),width:Math.round(right-left),height:Math.round(bottom-top)};
      }
      this.paint();
    }
    selected(){return this.scene.exits.find(x=>x.id===this.selectedId)||null}
    select(id){this.selectedId=id;this.render()}
    updateFromFields(){
      const x=this.selected();if(!x)return;
      const previousId=x.id;x.id=this.$('exit-id').value.trim();if(previousId!==x.id)this.selectedId=x.id;x.name=this.$('exit-name').value.trim();
      x.destinationSceneId=this.$('exit-destination').value;x.targetEntryPointId=this.$('exit-entry').value;
      x.exitType=this.$('exit-type').value;x.travelMode=this.$('exit-travel').value;x.directionality=this.$('exit-direction').value;
      x.availability=this.$('exit-availability').value;x.unavailableFeedback=this.$('exit-feedback').value;x.requiresDiscovery=this.$('exit-discovery').value==='true';x.requiresFlags=this.$('exit-flags').value.split(',').map(flag=>flag.trim()).filter(Boolean);
      this.persist();this.renderStatus();this.paint();
    }
    populateEntries(){
      const select=this.$('exit-entry'),dest=this.scenes.find(s=>s.id===this.$('exit-destination').value);
      select.replaceChildren(new Option('Choose entry point…',''));
      (dest?.entryPoints||[]).forEach(p=>{const o=new Option(p.id+' ('+p.x+', '+p.y+')',p.id);select.append(o)});
    }
    render(){
      const x=this.selected(),fields=['id','name','destination','entry','type','travel','direction','availability','feedback','discovery','flags'];
      const values=x?{id:x.id,name:x.name,destination:x.destinationSceneId,entry:x.targetEntryPointId,type:x.exitType,travel:x.travelMode,direction:x.directionality,availability:x.availability,feedback:x.unavailableFeedback,discovery:String(x.requiresDiscovery!==false),flags:(x.requiresFlags||[]).join(', ')}:{};
      fields.forEach(k=>{const el=this.$('exit-'+k);el.value=values[k]??'';el.disabled=!x});
      this.$('exit-delete').disabled=!x;
      this.$('exit-discovery').value=values.discovery??'true';
      this.$('exit-count').textContent=this.scene.exits.length+' exits';
      this.populateEntries();if(x)this.$('exit-entry').value=x.targetEntryPointId||'';
      const list=this.scene.exits.map(exit=>{const b=document.createElement('button');b.type='button';b.className='exit-chip'+(exit.id===this.selectedId?' active':'');b.textContent=exit.name||exit.id;b.addEventListener('click',()=>this.select(exit.id));return b});
      this.panel.querySelectorAll('.exit-chip').forEach(n=>n.remove());list.forEach(n=>this.panel.querySelector('.exit-head').after(n));
      this.renderStatus();this.paint();
    }
    renderStatus(){
      const x=this.selected();const errors=x?validExit(x,this.scenes.map(s=>s.id)):[];
      this.$('exit-validation').textContent=!x?'Draw or select an exit.':errors.length?'INCOMPLETE · '+errors.join(' '):'READY · Exit is fully assigned. Export to preserve this authored data.';
      this.$('exit-validation').className=x&&!errors.length?'ready':'incomplete';
    }
    removeSelected(){
      if(!this.selected())return;
      this.scene.exits=this.scene.exits.filter(x=>x.id!==this.selectedId);this.selectedId=null;this.persist();this.render();this.onStatus('Selected exit removed from the current editor session.');
    }
    paint(){
      const c=this.octx;if(!c)return;c.clearRect(0,0,960,540);
      this.scene.exits.forEach(x=>{const b=x.bounds,selected=x.id===this.selectedId;c.save();c.strokeStyle=selected?'#ffe36e':'#55e6c1';c.lineWidth=selected?3:2;c.setLineDash(selected?[]:[7,4]);c.fillStyle=selected?'#ffe36e22':'#55e6c122';c.fillRect(b.x,b.y,b.width,b.height);c.strokeRect(b.x,b.y,b.width,b.height);c.fillStyle=selected?'#ffe36e':'#55e6c1';c.font='bold 14px Georgia';c.fillText(x.name||x.id,b.x+3,Math.max(14,b.y-5));if(selected){const handles=[[b.x,b.y],[b.x+b.width/2,b.y],[b.x+b.width,b.y],[b.x+b.width,b.y+b.height/2],[b.x+b.width,b.y+b.height],[b.x+b.width/2,b.y+b.height],[b.x,b.y+b.height],[b.x,b.y+b.height/2]];c.fillStyle='#fff';handles.forEach(([hx,hy])=>{c.fillRect(hx-4,hy-4,8,8)});}c.restore()});
      if(this.drawing&&this.dragStart&&this.dragEnd){const b=rectFromPoints(this.dragStart,this.dragEnd);c.save();c.strokeStyle='#fff';c.lineWidth=2;c.setLineDash([5,3]);c.strokeRect(b.x,b.y,b.width,b.height);c.restore()}
    }
    projectPatch(){return {sceneId:this.scene.id,exits:cloneExits(this.scene.exits),format:'lsj-scene-exit-patch-v1'};}
    async copyProjectPatch(){
      const payload=JSON.stringify(this.projectPatch(),null,2);
      try{
        if(!root.navigator?.clipboard?.writeText)throw new Error('Clipboard access is unavailable. Use DOWNLOAD BACKUP instead.');
        await root.navigator.clipboard.writeText(payload);
        this.onStatus('Project patch copied. Paste it into the Leisure Suit Juan project chat and I can apply it to canonical GitHub scene data.');
      }catch(error){this.onStatus('COPY FAILED · '+error.message+' Use DOWNLOAD BACKUP instead.');}
    }
    exportData(){
      const payload=this.projectPatch();
      const blob=new Blob([JSON.stringify(payload,null,2)+'\n'],{type:'application/json'});
      const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=this.scene.id+'-exits.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
      this.onStatus('Project patch exported. Browser autosave remains active; GitHub canonical scene data is unchanged until this patch is reviewed and committed.');
    }
  }
  root.LSJExitEditor={SceneExitEditor,validExit,rectFromPoints};
})(window);
