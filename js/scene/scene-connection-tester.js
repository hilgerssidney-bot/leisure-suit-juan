/* Scene Lab-only exit validation and visual transition simulator. */
(function(root){
  'use strict';
  function findDoorArrival(registry,sceneId,bounds){
    const scene=registry.get(sceneId);
    if(!scene||!bounds)return null;
    const cx=bounds.x+bounds.width/2,cy=bounds.y+bounds.height/2;
    const left=Math.max(0,Math.floor(bounds.x-180)),right=Math.min(scene.size.width,Math.ceil(bounds.x+bounds.width+180));
    const top=Math.max(0,Math.floor(bounds.y-180)),bottom=Math.min(scene.size.height,Math.ceil(bounds.y+bounds.height+180));
    let best=null,bestDistance=Infinity;
    for(let y=top;y<=bottom;y+=3)for(let x=left;x<=right;x+=3){
      const inside=x>=bounds.x&&x<=bounds.x+bounds.width&&y>=bounds.y&&y<=bounds.y+bounds.height;
      if(inside||!registry.isWalkable(sceneId,{x,y}))continue;
      const dx=x<bounds.x?bounds.x-x:x>bounds.x+bounds.width?x-(bounds.x+bounds.width):0;
      const dy=y<bounds.y?bounds.y-y:y>bounds.y+bounds.height?y-(bounds.y+bounds.height):0;
      const distance=dx*dx+dy*dy;
      if(distance<bestDistance){bestDistance=distance;best={x,y};}
    }
    if(!best)return null;
    const dx=cx-best.x,dy=cy-best.y;
    best.facing=Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):(dy>0?'down':'up');
    return best;
  }
  function planTransition(registry,history,source,exit){
    const destination=registry.get(exit.destinationSceneId);
    if(!destination)return {error:'Destination scene does not exist.'};
    const stack=history.slice(),previous=stack[stack.length-1];
    if(previous&&previous.sourceSceneId===destination.id){
      const arrival=findDoorArrival(registry,destination.id,previous.exitBounds);
      if(arrival){stack.pop();return {arrival,history:stack,kind:'return',doorId:previous.exitId};}
    }
    const reverse=(destination.exits||[]).filter(candidate=>candidate.destinationSceneId===source.id);
    if(reverse.length===1){
      const arrival=findDoorArrival(registry,destination.id,reverse[0].bounds);
      if(arrival){
        stack.push({sourceSceneId:source.id,exitId:exit.id,exitBounds:{...exit.bounds}});
        return {arrival,history:stack,kind:'paired-door',doorId:reverse[0].id};
      }
    }
    const entry=(destination.entryPoints||[]).find(point=>point.id===exit.targetEntryPointId);
    if(!entry)return {error:'No matching return door or valid target entry point exists.'};
    stack.push({sourceSceneId:source.id,exitId:exit.id,exitBounds:{...exit.bounds}});
    return {arrival:{x:entry.x,y:entry.y,facing:entry.facing||'right'},history:stack,kind:reverse.length>1?'ambiguous-fallback':'entry-point'};
  }
  class SceneConnectionTester{
    constructor({scenes,registry,onStatus=()=>{},onNavigate=()=>false}={}){
      if(!Array.isArray(scenes)||!registry)throw new Error('scenes and registry are required');
      this.scenes=scenes;this.registry=registry;this.onStatus=onStatus;this.onNavigate=onNavigate;this.history=[];
      this.panel=root.document.createElement('section');this.panel.id='scene-connection-tester';
      this.panel.innerHTML='<div class="travel-head"><strong>SCENE CONNECTION TESTER</strong><span>LAB ONLY</span></div><p class="travel-note">Load the source scene, then travel through the selected authored exit. Scene Lab remembers the door Juan came through, so returning places him beside that same door. This is temporary test state only.</p><div class="travel-fields"><label>SOURCE SCENE<select id="connection-source"></select></label><label>AUTHORED EXIT<select id="connection-exit"></select></label></div><div class="travel-actions"><button type="button" id="connection-load">LOAD SOURCE SCENE</button><button type="button" id="connection-test">CHECK CONNECTION</button><button type="button" id="connection-travel">TRAVEL THROUGH EXIT</button><button type="button" id="connection-all">VALIDATE ALL</button></div><div id="connection-result" role="status">Choose a source scene and load it to begin.</div>';
      const anchor=root.document.querySelector('#scene-travel-editor')||root.document.querySelector('#exit-editor')||root.document.querySelector('#game');
      anchor.insertAdjacentElement('afterend',this.panel);
      this.$=id=>this.panel.querySelector('#'+id);
      this.scenes.forEach(scene=>{const option=root.document.createElement('option');option.value=scene.id;option.textContent=scene.name+' · '+scene.id;this.$('connection-source').append(option)});
      this.$('connection-source').addEventListener('change',()=>{this.history=[];this.renderExits();});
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
      const reverse=(result.destination.exits||[]).filter(candidate=>candidate.destinationSceneId===result.source.id);
      box.className='ready';
      box.textContent='PASS · '+result.source.name+' → '+result.destination.name+' | '+(reverse.length===1?'Matching return door: '+reverse[0].name+'. Juan will arrive beside that door.':'No unique matching return door; the authored target entry point will be used.')+' | Fallback entry: '+result.entry.id+'.';
      this.onStatus('Connection check passed: '+result.source.id+' → '+result.destination.id);
      return true;
    }
    loadSource(){
      const source=this.source(),box=this.$('connection-result');this.history=[];
      if(!source){box.textContent='FAILED · Source scene not found.';box.className='incomplete';return}
      if(this.onNavigate(source.id,null)){box.className='ready';box.textContent='SOURCE LOADED · '+source.name+'. Travel history cleared. Now choose an exit.';this.onStatus('Loaded source scene: '+source.id);}
      else{box.className='incomplete';box.textContent='FAILED · Source scene is not available in Scene Lab.';}
    }
    travelSelected(){
      const result=this.resolveSelected(),box=this.$('connection-result');
      if(result.error){box.textContent='FAILED · '+result.error;box.className='incomplete';return}
      const plan=planTransition(this.registry,this.history,result.source,result.exit);
      if(plan.error){box.textContent='FAILED · '+plan.error;box.className='incomplete';return}
      if(this.onNavigate(result.destination.id,plan.arrival)){
        this.history=plan.history;this.$('connection-source').value=result.destination.id;this.renderExits();const returnExits=(result.destination.exits||[]).filter(candidate=>candidate.destinationSceneId===result.source.id);if(returnExits.length===1)this.$('connection-exit').value=returnExits[0].id;box.className='ready';
        const detail=plan.kind==='return'?'Returned to the exact door Juan originally left.':plan.kind==='paired-door'?'Matched the destination-side return door.':plan.kind==='ambiguous-fallback'?'Several return doors match; used the authored fallback entry point.':'No unique return door; used the authored fallback entry point.';
        box.textContent='TRANSITION COMPLETE · '+result.source.name+' → '+result.destination.name+' | '+detail+' Juan arrives at x='+plan.arrival.x+', y='+plan.arrival.y+', facing='+plan.arrival.facing+'. Scene Lab test only.';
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
  root.LSJSceneConnectionTester={SceneConnectionTester,findDoorArrival,planTransition};
})(window);
