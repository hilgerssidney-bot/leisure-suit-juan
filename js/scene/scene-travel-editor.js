/* Scene Lab authoring for explicit world-location and scooter metadata. */
(function(root){
  'use strict';
  const KEY='lsj-scene-travel-drafts-v1';
  const clone=value=>JSON.parse(JSON.stringify(value));
  function readDrafts(){try{const value=JSON.parse(root.localStorage.getItem(KEY)||'{}');return value&&typeof value==='object'&&!Array.isArray(value)?value:{}}catch{return {}}}
  function validate(scene){
    const errors=[],meta=scene?.worldLocation,scooter=scene?.scooter;
    if(!meta)return errors;
    if(!meta.id||typeof meta.id!=='string')errors.push('World location ID is required.');
    if(!meta.name||typeof meta.name!=='string')errors.push('World location name is required.');
    if(!['indoor','outdoor'].includes(meta.environment))errors.push('Choose indoor or outdoor.');
    if(meta.map&&(!Number.isFinite(meta.map.x)||!Number.isFinite(meta.map.y)||meta.map.x<0||meta.map.x>100||meta.map.y<0||meta.map.y>100))errors.push('Map coordinates must be between 0 and 100.');
    if(meta.scooterAccess===true&&(meta.environment!=='outdoor'||!scooter?.present))errors.push('Scooter access requires an outdoor scene with a physically present scooter.');
    if(scooter?.present){
      if(!scooter.id)errors.push('A present scooter needs a stable object ID.');
      ['position','approach'].forEach(key=>{const p=scooter[key];if(!p||!Number.isFinite(p.x)||!Number.isFinite(p.y))errors.push('Scooter '+key+' point needs finite x and y coordinates.');});
    }
    return errors;
  }
  class SceneTravelEditor{
    constructor({scenes,onStatus=()=>{}}={}){
      if(!Array.isArray(scenes)||!scenes.length)throw new Error('Scene definitions are required');
      this.scenes=scenes;this.onStatus=onStatus;this.drafts=readDrafts();this.scene=null;this.cloudPassword='';this.cloudReady=false;
      this.panel=root.document.createElement('section');this.panel.id='scene-travel-editor';
      this.panel.innerHTML=
        '<div class="travel-head"><strong>WORLD LOCATION & PATINETE</strong><span id="travel-scene"></span></div>'+
        '<p class="travel-note">Author scene-local travel data. This browser draft is separate from canonical game data and player saves.</p>'+
        '<div class="travel-fields">'+
        '<label>WORLD LOCATION ID<input id="travel-id" placeholder="e.g. el-pirata"></label>'+
        '<label>DISPLAY NAME<input id="travel-name" placeholder="Authored location name"></label>'+
        '<label>ENVIRONMENT<select id="travel-environment"><option value="">Not classified</option><option value="indoor">Indoor</option><option value="outdoor">Outdoor</option></select></label>'+
        '<label>MAP X · 0–100<input id="travel-map-x" type="number" min="0" max="100" step="0.1"></label>'+
        '<label>MAP Y · 0–100<input id="travel-map-y" type="number" min="0" max="100" step="0.1"></label>'+
        '<label class="travel-check"><input id="travel-scooter-present" type="checkbox"> Scooter physically present in this scene</label>'+
        '<label class="travel-check"><input id="travel-scooter-access" type="checkbox"> Scooter may be used for departures here</label>'+
        '<label>SCOOTER OBJECT ID<input id="travel-scooter-id" placeholder="e.g. el-pirata-patinete"></label>'+
        '<label>SCOOTER POSITION X<input id="travel-scooter-x" type="number" min="0" max="960"></label>'+
        '<label>SCOOTER POSITION Y<input id="travel-scooter-y" type="number" min="0" max="540"></label>'+
        '<label>APPROACH POINT X<input id="travel-approach-x" type="number" min="0" max="960"></label>'+
        '<label>APPROACH POINT Y<input id="travel-approach-y" type="number" min="0" max="540"></label></div>'+
        '<div class="travel-cloud"><label for="travel-cloud-password">CLOUD DRAFT SYNC · Upload Manager password</label><input id="travel-cloud-password" type="password" autocomplete="current-password" placeholder="Connect to cloud drafts"><button type="button" id="travel-cloud-connect">CONNECT CLOUD SAVE</button><span id="travel-cloud-status">Browser draft active · cloud not connected</span></div>'+
        '<div class="travel-actions"><button type="button" id="travel-save">SAVE DRAFT</button><button type="button" id="travel-copy">COPY PROJECT PATCH</button><button type="button" id="travel-export">DOWNLOAD BACKUP</button><button type="button" id="travel-clear">CLEAR METADATA</button></div>'+
        '<div id="travel-validation" role="status">No world-location metadata authored.</div>';
      const exitPanel=root.document.querySelector('#exit-editor');
      (exitPanel||root.document.querySelector('#game')).insertAdjacentElement('afterend',this.panel);
      this.$=id=>this.panel.querySelector('#'+id);
      this.panel.querySelectorAll('input,select').forEach(el=>el.addEventListener('change',()=>this.update()));
      this.$('travel-save').addEventListener('click',()=>this.save());
      this.$('travel-cloud-connect').addEventListener('click',()=>this.connectCloud());
      this.$('travel-copy').addEventListener('click',()=>this.copy());
      this.$('travel-export').addEventListener('click',()=>this.export());
      this.$('travel-clear').addEventListener('click',()=>this.clear());
      this.setScene(scenes[0].id);
    }
    setScene(id){
      this.scene=this.scenes.find(item=>item.id===id)||this.scenes[0];
      const saved=this.drafts[this.scene.id];
      if(saved){if(saved.worldLocation)this.scene.worldLocation=clone(saved.worldLocation);else delete this.scene.worldLocation;if(saved.scooter)this.scene.scooter=clone(saved.scooter);else delete this.scene.scooter;}
      this.render();
      if(this.cloudReady)this.restoreCloudScene();
    }
    update(){
      if(!this.scene)return;
      const val=id=>this.$('travel-'+id).value;
      const num=id=>val(id)===''?null:Number(val(id));
      const present=this.$('travel-scooter-present').checked;
      const meta={id:val('id').trim(),name:val('name').trim(),environment:val('environment'),scooterAccess:this.$('travel-scooter-access').checked};
      const mx=num('map-x'),my=num('map-y');if(mx!==null&&my!==null)meta.map={x:mx,y:my};
      this.scene.worldLocation=meta;
      if(present){
        const position={x:num('scooter-x'),y:num('scooter-y')},approach={x:num('approach-x'),y:num('approach-y')};
        this.scene.scooter={id:val('scooter-id').trim(),present:true,position,approach};
      }else delete this.scene.scooter;
      this.renderValidation();
    }
    render(){
      const meta=this.scene.worldLocation||{},scooter=this.scene.scooter||{};
      const put=(id,value)=>{this.$('travel-'+id).value=value??''};
      put('id',meta.id);put('name',meta.name);put('environment',meta.environment);
      put('map-x',meta.map?.x);put('map-y',meta.map?.y);
      this.$('travel-scooter-present').checked=scooter.present===true;
      this.$('travel-scooter-access').checked=meta.scooterAccess===true;
      put('scooter-id',scooter.id);put('scooter-x',scooter.position?.x);put('scooter-y',scooter.position?.y);
      put('approach-x',scooter.approach?.x);put('approach-y',scooter.approach?.y);
      this.$('travel-scene').textContent=this.scene.id.toUpperCase();
      this.renderValidation();
    }
    renderValidation(){
      const errors=validate(this.scene),box=this.$('travel-validation');
      box.textContent=errors.length?'INCOMPLETE · '+errors.join(' '):this.scene.worldLocation?'READY · Metadata is valid. Save or export the draft.':'No world-location metadata authored.';
      box.className=errors.length?'incomplete':this.scene.worldLocation?'ready':'';
    }
    payload(){return {format:'lsj-scene-travel-patch-v1',sceneId:this.scene.id,worldLocation:clone(this.scene.worldLocation||null),scooter:clone(this.scene.scooter||null)};}
    save(){
      const errors=validate(this.scene);if(errors.length){this.onStatus('Travel draft not saved · '+errors.join(' '));return false;}
      this.drafts[this.scene.id]={worldLocation:this.scene.worldLocation?clone(this.scene.worldLocation):null,scooter:this.scene.scooter?clone(this.scene.scooter):null};
      try{root.localStorage.setItem(KEY,JSON.stringify(this.drafts));this.onStatus('World-location and scooter draft saved in this browser.');if(this.cloudReady)this.saveCloudScene();return true;}
      catch(error){this.onStatus('Travel draft save failed · '+error.message);return false;}
    }
    cloudStatus(message){this.$('travel-cloud-status').textContent=message;}
    async cloudRequest(method){
      const response=await root.fetch('https://leisure-suit-juan.hilgerssidney.workers.dev/__updates/api/scenes/'+encodeURIComponent(this.scene.id),{method,headers:{'x-asset-admin-password':this.cloudPassword,...(method==='PUT'?{'content-type':'application/json'}:{})},body:method==='PUT'?JSON.stringify({worldLocation:clone(this.scene.worldLocation||null),scooter:clone(this.scene.scooter||null)}):undefined});
      let data={};try{data=await response.json()}catch{};return response.ok?{ok:true,...data}:{ok:false,error:data.error||('HTTP '+response.status)};
    }
    async connectCloud(){
      const password=this.$('travel-cloud-password').value;
      if(!password){this.cloudStatus('Enter your Upload Manager password first.');return;}
      this.cloudPassword=password;this.$('travel-cloud-password').value='';
      try{const result=await this.cloudRequest('GET');if(!result.ok)throw new Error(result.error);this.cloudReady=true;await this.restoreCloudScene();this.cloudStatus('Connected · '+this.scene.id);}
      catch(error){this.cloudReady=false;this.cloudPassword='';this.cloudStatus('Cloud connection failed · '+error.message);}
    }
    async restoreCloudScene(){
      const sceneId=this.scene.id;
      try{
        const result=await this.cloudRequest('GET');if(!result.ok)throw new Error(result.error);
        if(this.scene.id!==sceneId)return;
        const cloud=result.draft||{};
        const hasLocal=Object.prototype.hasOwnProperty.call(this.drafts,sceneId);
        if(hasLocal){this.saveCloudScene();this.cloudStatus('Local travel draft kept · '+sceneId);}
        else if(cloud.worldLocation!==undefined||cloud.scooter!==undefined){
          if(cloud.worldLocation)this.scene.worldLocation=clone(cloud.worldLocation);else delete this.scene.worldLocation;
          if(cloud.scooter)this.scene.scooter=clone(cloud.scooter);else delete this.scene.scooter;
          this.render();this.drafts[sceneId]={worldLocation:this.scene.worldLocation?clone(this.scene.worldLocation):null,scooter:this.scene.scooter?clone(this.scene.scooter):null};
          try{root.localStorage.setItem(KEY,JSON.stringify(this.drafts));}catch{}
          this.cloudStatus('Cloud travel draft restored · '+sceneId);
        }else this.cloudStatus('Connected · no cloud travel draft for '+sceneId);
      }catch(error){this.cloudStatus('Cloud restore failed · '+error.message);}
    }
    async saveCloudScene(){
      if(!this.cloudReady)return;
      const sceneId=this.scene.id;
      try{const result=await this.cloudRequest('PUT');if(!result.ok)throw new Error(result.error);if(this.scene.id===sceneId)this.cloudStatus('Cloud saved · '+sceneId);}
      catch(error){this.cloudStatus('Cloud save failed · '+error.message);}
    }
    async copy(){
      const payload=JSON.stringify(this.payload(),null,2);
      try{if(!root.navigator?.clipboard?.writeText)throw new Error('Clipboard unavailable');await root.navigator.clipboard.writeText(payload);this.onStatus('Travel project patch copied. Canonical GitHub data is unchanged.');}
      catch(error){this.onStatus('Copy failed · '+error.message+' Use Download Backup.');}
    }
    export(){
      const blob=new Blob([JSON.stringify(this.payload(),null,2)+'\n'],{type:'application/json'}),url=URL.createObjectURL(blob),a=root.document.createElement('a');
      a.href=url;a.download=this.scene.id+'-travel.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
      this.onStatus('Travel patch exported. Review it before applying to canonical scene data.');
    }
    clear(){
      delete this.scene.worldLocation;delete this.scene.scooter;delete this.drafts[this.scene.id];
      try{root.localStorage.setItem(KEY,JSON.stringify(this.drafts));}catch{}
      this.render();this.onStatus('World-location metadata cleared from this editor draft only.');
    }
  }
  root.LSJSceneTravelEditor={SceneTravelEditor,validate};
})(window);
