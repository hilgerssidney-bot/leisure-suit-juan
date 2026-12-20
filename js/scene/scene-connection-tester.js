/* Isolated Scene Lab connection tester. Does not change the active game scene or player runtime. */
(function(root){
  'use strict';
  class SceneConnectionTester{
    constructor({scenes,registry,onStatus=()=>{}}={}){
      if(!Array.isArray(scenes)||!registry)throw new Error('scenes and registry are required');
      this.scenes=scenes;this.registry=registry;this.onStatus=onStatus;
      this.panel=root.document.createElement('section');this.panel.id='scene-connection-tester';
      this.panel.innerHTML='<div class="travel-head"><strong>SCENE CONNECTION TESTER</strong><span>LAB ONLY</span></div><p class="travel-note">Inspect an authored exit and simulate its arrival anchor. This does not switch the live scene or alter player state.</p><div class="travel-fields"><label>SOURCE SCENE<select id="connection-source"></select></label><label>AUTHORED EXIT<select id="connection-exit"></select></label></div><div class="travel-actions"><button type="button" id="connection-test">TEST CONNECTION</button><button type="button" id="connection-all">VALIDATE ALL CONNECTIONS</button></div><div id="connection-result" role="status">Choose an exit to inspect.</div>';
      const anchor=root.document.querySelector('#scene-travel-editor')||root.document.querySelector('#exit-editor')||root.document.querySelector('#game');
      anchor.insertAdjacentElement('afterend',this.panel);
      this.$=id=>this.panel.querySelector('#'+id);
      this.scenes.forEach(scene=>{const option=root.document.createElement('option');option.value=scene.id;option.textContent=scene.name+' · '+scene.id;this.$('connection-source').append(option)});
      this.$('connection-source').addEventListener('change',()=>this.renderExits());
      this.$('connection-test').addEventListener('click',()=>this.testSelected());
      this.$('connection-all').addEventListener('click',()=>this.validateAll());
      this.renderExits();
    }
    source(){return this.registry.get(this.$('connection-source').value)}
    renderExits(){
      const select=this.$('connection-exit');select.replaceChildren();
      (this.source()?.exits||[]).forEach(exit=>{const o=root.document.createElement('option');o.value=exit.id;o.textContent=exit.name+' → '+exit.destinationSceneId;select.append(o)});
      if(!select.options.length){const o=root.document.createElement('option');o.value='';o.textContent='No authored exits';select.append(o)}
      this.$('connection-result').textContent='Select an authored exit and run the test.';
    }
    testSelected(){
      const source=this.source(),exit=(source?.exits||[]).find(x=>x.id===this.$('connection-exit').value),box=this.$('connection-result');
      if(!exit){box.textContent='No exit is authored for this source scene.';box.className='incomplete';return}
      const destination=this.registry.get(exit.destinationSceneId);
      const entry=(destination?.entryPoints||[]).find(p=>p.id===exit.targetEntryPointId);
      const errors=[];
      if(!destination)errors.push('Destination scene does not exist.');
      if(destination&&!entry)errors.push('Target entry point does not exist.');
      if(!exit.bounds||![exit.bounds.x,exit.bounds.y,exit.bounds.width,exit.bounds.height].every(Number.isFinite))errors.push('Exit rectangle is invalid.');
      if(errors.length){box.textContent='FAILED · '+errors.join(' ');box.className='incomplete';return}
      box.className='ready';
      box.textContent='PASS · '+source.name+' → '+destination.name+' | Arrival: x='+entry.x+', y='+entry.y+', facing='+entry.facing+' | '+exit.travelMode+' / '+exit.directionality+'. Preview only; no scene changed.';
      this.onStatus('Connection test passed: '+source.id+' → '+destination.id);
    }
    validateAll(){
      const errors=this.registry.validateConnections(),box=this.$('connection-result');
      box.className=errors.length?'incomplete':'ready';
      box.textContent=errors.length?'FAILED · '+errors.join(' | '):'PASS · All canonical exit destinations and entry points are valid.';
      this.onStatus(errors.length?'Connection validation found '+errors.length+' issue(s).':'All canonical scene connections passed.');
    }
  }
  root.LSJSceneConnectionTester={SceneConnectionTester};
})(window);
