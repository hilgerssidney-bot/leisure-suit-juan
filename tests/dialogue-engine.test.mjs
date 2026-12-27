import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const source=fs.readFileSync(new URL('../js/scene/dialogue-engine.js',import.meta.url),'utf8');
function harness(){
 const listeners=new WeakMap();
 const doc={createElement(tag){return {tag,children:[],className:'',hidden:false,attrs:{},setAttribute(k,v){this.attrs[k]=v},append(...nodes){this.children.push(...nodes)},replaceChildren(...nodes){this.children=[...nodes]},addEventListener(k,fn){listeners.set(this,fn)},click(){listeners.get(this)?.()}}}};
 const host={children:[],append(node){this.children.push(node)}};
 const window={};vm.runInNewContext(source,{window});
 const speakers=[],engine=new window.LSJDialogueEngine.DialogueEngine({host,document:doc,onSpeaker:(...a)=>speakers.push(a)});
 return {engine,host,speakers};
}
test('dialogue starts with NPC line and only then exposes its contextual choices',()=>{
 const {engine,host,speakers}=harness();
 engine.start({speaker:'Sergio',start:'hello',nodes:{hello:{text:'I am a businessman!',choices:[{label:'Since when?',text:'Since when?',next:'business'}]},business:{text:'Electric scooters.',choices:[]}}});
 assert.equal(host.children[0].children[1].textContent,'I am a businessman!');
 assert.equal(host.children[0].children[2].children.length,2);
 assert.equal(speakers[0][0],'Sergio');
});
test('selecting a response immediately advances to the next NPC statement without confirmation',()=>{
 const {engine,host,speakers}=harness();
 engine.start({speaker:'Sergio',start:'a',nodes:{a:{text:'Hello',choices:[{label:'Ask',text:'What business?',next:'b'}]},b:{text:'Scooters!',choices:[]}}});
 host.children[0].children[2].children[0].click();
 assert.equal(host.children[0].children[1].textContent,'Scooters!');
 assert.equal(speakers.at(-1)[0],'Sergio');
 assert.equal(host.children[0].children[2].children[0].textContent,'End conversation');
});
test('conditions are evaluated against live game flags and conversation can always end',()=>{
 const {engine,host}=harness(),flags={card:false};
 engine.start({start:'a',nodes:{a:{text:'Hi',choices:[{label:'Hidden',text:'x',next:'b',when:f=>f.card},{label:'End',end:true}]}}},{flags});
 assert.equal(host.children[0].children[2].children.length,2);
 host.children[0].children[2].children[1].click();
 assert.equal(engine.active,false);
 assert.equal(host.children[0].hidden,true);
});

test('single-line NPC speech uses the separate dialogue overlay and can be dismissed',()=>{
 const host={append(node){this.child=node}};
 const elements=[];
 const doc={createElement(tag){const node={tag,children:[],style:{},setAttribute(){},append(...items){this.children.push(...items)},replaceChildren(...items){this.children=items},addEventListener(name,fn){this[name]=fn},textContent:'',hidden:true};elements.push(node);return node;}};
 const speakers=[];
 const engine=new DialogueEngine({host,document:doc,onSpeaker:name=>speakers.push(name)});
 engine.showLine('MariCarmen','Hola, Juan!');
 assert.equal(host.child.id,'dialogue-overlay');
 assert.equal(host.child.children[0].textContent,'MARICARMEN');
 assert.equal(host.child.children[1].textContent,'Hola, Juan!');
 assert.equal(host.child.hidden,false);
 const continueButton=host.child.children[2].children[0];
 continueButton.click();
 assert.equal(engine.active,false);
 assert.equal(host.child.hidden,true);
});
