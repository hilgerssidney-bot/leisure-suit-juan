/* Scene Lab-only exit validation and visual transition simulator. */
(function(root){
  'use strict';
  class SceneConnectionTester{
    constructor({scenes,registry,onStatus=()=>{},onNavigate=()=>false}={}){
      if(!Array.isArray(scenes)||!registry)throw new Error('scenes and registry are required');
      this.scenes=scenes;this.registry=registry;this.onStatus=onStatus;this.onNavigate=onNavigate;
      this.panel=root.document.createElement('section');this.panel.id='scene-connection-tester';
      this.panel.innerHTML='<div class="travel-head"><strong>SCENE CONNECTION TESTER</strong><span>LAB ONLY</span></div><p class="travel-note">Load the source scene, then travel through the selected authored exit. This resets only the temporary Scene Lab test state, never player saves or the playable game.</p><div class="travel-fields"><label>SOURCE SCENE<select id="connection-source"></select></label><label>AUTHORED EXIT<select id="connection-exit"></select></label></div><div class="travel-actions"><button type="button" id="connection-load">LOAD SOURCE SCENE</button><button type="button" id="connection-test">CHECK CONNECTION</button><button type="button" id="connection-travel">TRAVEL THROUGH EXIT</button><button type="button" id="connection-all">VALIDATE ALL</button></div><div id="connection-result" role="status">Choose a source scene and load it to begin.</div>';
      const anchor=root.document.querySelector('#scene-travel-editor')||root.document.querySelector('#exit-editor')||root.document.querySelector('#game');
      anchor.insertAdjacentElement('afterend',this.panel);
      this.$=id=>this.panel.querySelector('#'+id);
      this.scenes.forEach(scene=>{const option=root.document.createElement('option');option.value=scene.id;option.textContent=scene.name+' · '+scene.id;this.$('connection-source').append(option)});
      this.$('connection-source').addEventListener('change',()=>this.renderExits());
      this.$('connection-load').addEventListener('click',()=>this.loadSource());
      this.$('connection-test').addEventListener('click',()=>this.testSelected());
      this.$('connection-travel').addEventListener('click',()=>this.travelSelected());
      this.$('connection-all').addEventListener('click',()=>this.validateAll());
      this.renderExits();
    }
    source(){return this.registry.get(this.$('connection-source').value)}
    renderExits(){
      const select=this.$('connection-exit');select.replaceChildren();
      (this.source()?.exits||[]).forEach(exit=>{const o=root.document.createElement('option');o.value=exit.id;o.textContent=exit.name+' → '+exit.destinationSceneId;select.append(o)});
      if(!select.options.length){const o=root.document.createElement('option');o.value='';o.textContent='No authored exits';select.append(o)}
      this.$('connection-result').textContent='Load the source scene, choose an exit and check the connection.';
    }
    resolveSelected(){
      const source=this.source(),exit=(source?.exits||[]).find(x=>x.id===this.$('connection-exit').value);
      if(!exit)return {error:'No authored exit is selected for this source scene.'};
      const destination=this.registry.get(exit.destinationSceneId);
      const entry=(destination?.entryPoints||[]).find(p=>p.id===exit.targetEntryPointId);
      const errors=[];
      if(!destination)errors.push('Destination scene does not exist.');
      if(destination&&!entry)errors.push('Target entry point does not exist.');
      if(!exit.bounds||![exit.bounds.x,exit.bounds.y,exit.bounds.width,exit.bounds.height].every(Number.isFinite)||exit.bounds.width<=0||exit.bounds.height<=0)errors.push('Exit rectangle is invalid.');
      if(errors.length)return {error:errors.join(' ')};
      return {source,exit,destination,entry};
    }
    testSelected(){
      const result=this.resolveSelected(),box=this.$('connection-result');
      if(result.error){box.textContent='FAILED · '+result.error;box.className='incomplete';return false}
      box.className='ready';
      box.textContent='PASS · '+result.source.name+' → '+result.destination.name+' | Arrival: x='+result.entry.x+', y='+result.entry.y+', facing='+result.entry.facing+'. Ready to travel.';
      this.onStatus('Connection check passed: '+result.source.id+' → '+result.destination.id);
      return true;
    }
    loadSource(){
      const source=this.source(),box=this.$('connection-result');
      if(!source){box.textContent='FAILED · Source scene not found.';box.className='incomplete';return}
      if(this.onNavigate(source.id)){box.className='ready';box.textContent='SOURCE LOADED · '+source.name+'. Now choose TRAVEL THROUGH EXIT.';this.onStatus('Loaded source scene: '+source.id);}
      else{box.className='incomplete';box.textContent='FAILED · Source scene is not available in Scene Lab.';}
    }
    travelSelected(){
      const result=this.resolveSelected(),box=this.$('connection-result');
      if(result.error){box.textContent='FAILED · '+result.error;box.className='incomplete';return}
      if(this.onNavigate(result.destination.id,result.entry.id)){
        box.className='ready';
        box.textContent='TRANSITION COMPLETE · '+result.source.name+' → '+result.destination.name+' | Arrived at '+result.entry.id+' (x='+result.entry.x+', y='+result.entry.y+', facing='+result.entry.facing+'). Scene Lab test only.';
        this.onStatus('Scene Lab transition tested: '+result.source.id+' → '+result.destination.id);
      }else{box.className='incomplete';box.textContent='FAILED · Destination scene is not available in Scene Lab.';}
    }
    validateAll(){
      const errors=Array.from(this.registry.validateConnections()),box=this.$('connection-result');
      box.className=errors.length?'incomplete':'ready';
      box.textContent=errors.length?'FAILED · '+errors.join(' | '):'PASS · All canonical exit destinations and entry points are valid.';
      this.onStatus(errors.length?'Connection validation found '+errors.length+' issue(s).':'All canonical scene connections passed.');
    }
  }
  root.LSJSceneConnectionTester={SceneConnectionTester};
})(window);
