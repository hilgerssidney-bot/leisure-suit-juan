/* Reusable, data-driven mounted patinete destination selector. */
(function(root){
  'use strict';
  function buildNavigationModel({sourceLocation,destinations=[],ridesRemaining=null}={}){
    const source=sourceLocation||null;
    const valid=(Array.isArray(destinations)?destinations:[]).filter(item=>item&&typeof item.id==='string'&&typeof item.name==='string');
    return Object.freeze({
      source:source?Object.freeze({id:source.id,name:source.name,map:source.map||null}):null,
      ridesRemaining:Number.isInteger(ridesRemaining)?ridesRemaining:null,
      destinations:Object.freeze(valid.map(item=>Object.freeze({
        id:item.id,name:item.name,map:item.map&&Number.isFinite(item.map.x)&&Number.isFinite(item.map.y)?Object.freeze({x:item.map.x,y:item.map.y}):null
      })))
    });
  }
  class MountedNavigation{
    constructor({document:doc=root.document,onConfirm=()=>{},onCancel=()=>{}}={}){
      if(!doc)throw new Error('A document is required');
      this.document=doc;this.onConfirm=onConfirm;this.onCancel=onCancel;
      this.element=null;this.model=null;this.selectedId=null;this.keyHandler=e=>{if(e.key==='Escape'){e.preventDefault();this.cancel();}};
    }
    open(data={}){
      this.closeElement();
      this.model=buildNavigationModel(data);this.selectedId=null;
      const d=this.document,overlay=d.createElement('section');
      overlay.className='patinete-nav';overlay.setAttribute('role','dialog');overlay.setAttribute('aria-modal','true');overlay.setAttribute('aria-label','Patinete destination selector');
      const frame=d.createElement('div');frame.className='patinete-nav__frame';
      const header=d.createElement('header');header.className='patinete-nav__header';
      const title=d.createElement('h2');title.textContent='CITY RIDES';header.append(title);
      const subtitle=d.createElement('p');subtitle.textContent=this.model.source?'CURRENT LOCATION · '+this.model.source.name:'CHOOSE YOUR DESTINATION';header.append(subtitle);
      if(this.model.ridesRemaining!==null){const credits=d.createElement('span');credits.className='patinete-nav__credits';credits.textContent=this.model.ridesRemaining+' RIDES LEFT';header.append(credits);}
      const body=d.createElement('div');body.className='patinete-nav__body';
      const map=d.createElement('div');map.className='patinete-nav__map';map.setAttribute('aria-label','Illustrated destination map. Only authored map positions are shown.');
      const compass=d.createElement('span');compass.className='patinete-nav__compass';compass.textContent='N';map.append(compass);
      const mapCaption=d.createElement('span');mapCaption.className='patinete-nav__map-caption';mapCaption.textContent='ROUTES AWAIT';map.append(mapCaption);
      const list=d.createElement('div');list.className='patinete-nav__list';
      const listTitle=d.createElement('h3');listTitle.textContent='AVAILABLE DESTINATIONS';list.append(listTitle);
      const positioned=this.model.destinations.filter(item=>item.map&&item.map.x>=0&&item.map.x<=100&&item.map.y>=0&&item.map.y<=100);
      positioned.forEach(item=>{
        const marker=d.createElement('button');marker.type='button';marker.className='patinete-nav__marker';marker.style.left=item.map.x+'%';marker.style.top=item.map.y+'%';marker.textContent='✦';marker.title=item.name;marker.setAttribute('aria-label',item.name);marker.dataset.destinationId=item.id;
        marker.addEventListener('click',()=>this.select(item.id));map.append(marker);
      });
      const unpositioned=this.model.destinations.filter(item=>!positioned.includes(item));
      const ordered=[...positioned,...unpositioned];
      if(!ordered.length){const empty=d.createElement('p');empty.className='patinete-nav__empty';empty.textContent='No destinations are currently available.';list.append(empty);}
      ordered.forEach(item=>{
        const choice=d.createElement('button');choice.type='button';choice.className='patinete-nav__choice';choice.dataset.destinationId=item.id;choice.textContent=item.name;
        choice.addEventListener('click',()=>this.select(item.id));list.append(choice);
      });
      body.append(map,list);
      const footer=d.createElement('footer');footer.className='patinete-nav__footer';
      const hint=d.createElement('p');hint.textContent='Select a destination, then confirm your ride.';footer.append(hint);
      const cancel=d.createElement('button');cancel.type='button';cancel.className='patinete-nav__cancel';cancel.textContent='CANCEL';cancel.addEventListener('click',()=>this.cancel());
      const confirm=d.createElement('button');confirm.type='button';confirm.className='patinete-nav__confirm';confirm.textContent='RIDE THERE';confirm.disabled=true;confirm.addEventListener('click',()=>this.confirm());
      footer.append(cancel,confirm);frame.append(header,body,footer);overlay.append(frame);
      const host=d.querySelector('#view')||d.body;host.append(overlay);
      this.element=overlay;this.confirmButton=confirm;
      d.addEventListener('keydown',this.keyHandler);
      return overlay;
    }
    select(id){
      if(!this.model||!this.model.destinations.some(item=>item.id===id))return false;
      this.selectedId=id;
      this.element.querySelectorAll('[data-destination-id]').forEach(node=>{
        const active=node.dataset.destinationId===id;
        node.classList.toggle('is-selected',active);
        if(node.tagName==='BUTTON')node.setAttribute('aria-pressed',String(active));
      });
      this.confirmButton.disabled=false;return true;
    }
    confirm(){
      if(!this.model||!this.selectedId)return false;
      const chosen=this.model.destinations.find(item=>item.id===this.selectedId);
      this.closeElement();this.onConfirm(chosen.id);return true;
    }
    cancel(){
      if(!this.element)return false;
      this.closeElement();this.onCancel();return true;
    }
    closeElement(){
      if(this.element&&this.element.parentNode)this.element.parentNode.removeChild(this.element);
      this.document.removeEventListener('keydown',this.keyHandler);
      this.element=null;this.confirmButton=null;this.selectedId=null;
    }
    close(){this.closeElement();}
  }
  root.LSJPatineteNavigation=Object.freeze({MountedNavigation,buildNavigationModel});
})(window);
