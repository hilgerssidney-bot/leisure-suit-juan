/* Data-driven, turn-based dialogue UI for Leisure Suit Juan. */
(function(root){
 'use strict';
 class DialogueEngine{
  constructor({host,document:doc,onSpeaker=()=>{},onEnd=()=>{},portraitForSpeaker=()=>null}={}){
   if(!host||!doc)throw new Error('DialogueEngine requires a host and document');
   this.host=host;this.document=doc;this.onSpeaker=onSpeaker;this.onEnd=onEnd;this.portraitForSpeaker=portraitForSpeaker;this.active=false;this.dialogue=null;this.nodeId=null;this.stage='npc';this.panel=null;this.flags={};
  }
  start(dialogue,{flags={}}={}){
   if(!dialogue||!dialogue.start||!dialogue.nodes?.[dialogue.start])throw new Error('Dialogue requires a valid start node');
   this.flags=flags;this.dialogue=dialogue;this.active=true;this.nodeId=dialogue.start;this.stage='npc';this.renderNode();return true;
  }
  available(choice){return typeof choice.when!=='function'||!!choice.when(this.flags);}
  renderNode(){
   const node=this.dialogue.nodes[this.nodeId];if(!node)throw new Error('Unknown dialogue node: '+this.nodeId);
   this.stage='npc';this.onSpeaker(node.speaker||this.dialogue.speaker||'NPC',node.portrait||this.dialogue.portrait||null);
   this.render(node.speaker||this.dialogue.speaker||'NPC',node.text,(node.choices||[]).filter(c=>this.available(c)),node.portrait||this.dialogue.portrait||this.portraitForSpeaker(node.speaker||this.dialogue.speaker||'NPC'));
  }
  choose(index){
   if(!this.active||this.stage!=='npc')return false;
   const node=this.dialogue.nodes[this.nodeId],choices=(node.choices||[]).filter(c=>this.available(c)),choice=choices[index];
   if(!choice)return false;
   if(choice.setFlags)Object.assign(this.flags,choice.setFlags);
   if(choice.end){this.end();return true;}
   if(!choice.next||!this.dialogue.nodes[choice.next]){this.end();return true;}
   this.nodeId=choice.next;this.renderNode();
   return true;
  }
  render(speaker,text,choices,portraitPath=null){
   if(!this.panel){this.panel=this.document.createElement('section');this.panel.id='dialogue-overlay';this.panel.className='dialogue-overlay';this.panel.setAttribute('role','dialog');this.panel.setAttribute('aria-live','polite');this.host.append(this.panel);}
   this.panel.replaceChildren();
   const heading=this.document.createElement('div');heading.className='dialogue-speaker';const portrait=portraitPath?this.document.createElement('img'):null;if(portrait){portrait.className='dialogue-speaker-portrait';portrait.alt=String(speaker)+' portrait';portrait.src=portraitPath;heading.append(portrait);}const speakerName=this.document.createElement('span');speakerName.textContent=String(speaker).toUpperCase();heading.append(speakerName);
   const line=this.document.createElement('p');line.className='dialogue-line';line.textContent=text;
   const actions=this.document.createElement('div');actions.className='dialogue-choices';
   choices.forEach((choice,index)=>{
    const button=this.makeButton(choice.label,()=>this.choose(index),'dialogue-choice');
    const juanPortrait=this.portraitForSpeaker('JUAN');
    if(juanPortrait){
     const image=this.document.createElement('img');image.className='dialogue-choice-portrait';image.alt='Juan';image.src=juanPortrait;
     const label=this.document.createElement('span');label.className='dialogue-choice-label';label.textContent=choice.label;
     button.replaceChildren(image,label);
    }
    actions.append(button);
   });
   actions.append(this.makeButton('End conversation',()=>this.end(),'dialogue-end'));
   this.panel.append(heading,line,actions);this.panel.hidden=false;
  }
  showLine(speaker,text,{portrait=null}={}){this.active=true;this.dialogue=null;this.nodeId=null;this.stage='line';this.onSpeaker(speaker||'NPC',portrait);if(!this.panel){this.panel=this.document.createElement('section');this.panel.id='dialogue-overlay';this.panel.className='dialogue-overlay';this.panel.setAttribute('role','dialog');this.panel.setAttribute('aria-live','polite');this.host.append(this.panel);}this.panel.replaceChildren();const heading=this.document.createElement('div');heading.className='dialogue-speaker';const portraitPath=portrait||this.portraitForSpeaker(speaker||'NPC');const portraitImage=portraitPath?this.document.createElement('img'):null;if(portraitImage){portraitImage.className='dialogue-speaker-portrait';portraitImage.alt=String(speaker||'NPC')+' portrait';portraitImage.src=portraitPath;heading.append(portraitImage);}const speakerName=this.document.createElement('span');speakerName.textContent=String(speaker||'NPC').toUpperCase();heading.append(speakerName);const line=this.document.createElement('p');line.className='dialogue-line';line.textContent=text;const actions=this.document.createElement('div');actions.className='dialogue-choices';actions.append(this.makeButton('Continue',()=>this.end(),'dialogue-end'));this.panel.append(heading,line,actions);this.panel.hidden=false;return true;}
  makeButton(label,action,className){const button=this.document.createElement('button');button.type='button';button.className=className;button.textContent=label;button.addEventListener('click',action);return button;}
  end(){if(!this.active)return;this.active=false;if(this.panel){this.panel.hidden=true;this.panel.replaceChildren();}this.onSpeaker('JUAN',null);this.onEnd();}
 }
 root.LSJDialogueEngine=Object.freeze({DialogueEngine});
})(typeof window!=='undefined'?window:globalThis);
