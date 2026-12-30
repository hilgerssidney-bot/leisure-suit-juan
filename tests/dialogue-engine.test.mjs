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
 const speakers=[],engine=new window.LSJDialogueEngine.DialogueEngine({host,document:doc,onSpeaker:(...a)=>speakers.push(a),portraitForSpeaker:name=>name==='JOSE'?'/jose.png':null});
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
 const {engine,host,speakers}=harness();
 engine.showLine('MariCarmen','Hola, Juan!');
 const panel=host.children[0];
 assert.equal(panel.id,'dialogue-overlay');
 assert.equal(panel.children[0].children.at(-1).textContent,'MARICARMEN');
 assert.equal(panel.children[1].textContent,'Hola, Juan!');
 assert.equal(panel.hidden,false);
 assert.equal(speakers[0][0],'MariCarmen');
 panel.children[2].children[0].click();
 assert.equal(engine.active,false);
 assert.equal(panel.hidden,true);
 assert.equal(speakers.at(-1)[0],'JUAN');
});

test('runtime routes every named NPC fallback through NPC speaker identity',async()=>{
 const fs=await import('node:fs');
 const runtime=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8');
 assert.match(runtime,/function say\(s,speaker='JUAN',portraitPath=null\).*dialogueEngine\.showLine/s);
 assert.match(runtime,/function say\(s,speaker='JUAN',portraitPath=null\).*status\.textContent='';.*dialogueEngine\.showLine/s);
 assert.match(runtime,/actor\.id==='sergio'\?'SERGIO':\(actor\.name\|\|actor\.id\|\|'NPC'\)/);
 assert.match(runtime,/characterInteractionRuntime\.talk\(/);
});

test('Juan speaker portrait crops to the face while NPC portrait framing stays centred',async()=>{
 const fs=await import('node:fs');const source=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8');
 assert.ok(source.includes('object-fit:cover')&&source.includes('object-position:50% 8%'));
 assert.match(source,/portrait\.style\.objectFit='cover'/);
});


test('José LOOK and TALK use his portrait and TALK is routed to the floating dialogue panel',async()=>{
 const fs=await import('node:fs');const source=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8');
   const coordinator=fs.readFileSync(new URL('../js/scene/runtime-interaction-coordinator.js',import.meta.url),'utf8');
  assert.match(coordinator,/sceneId==='ferri-interior'&&hit\?\.id==='jose'\)return \[\{x:600,y:432,side:'customer-side-of-cash-register'\}\]/);
 assert.match(source,/portrait\.style\.objectFit='cover'/);
 assert.match(source,/target\.id==='jose'\)\{runtimeSceneActors\.talk\(sceneIds\[scene\],target\.id,performance\.now\(\)\);startJoseConversation\(\);return true;\}/);
 assert.match(fs.readFileSync(new URL('../js/scene/runtime-character-interaction.js',import.meta.url),'utf8'),/hit\.sprite\.portraits\?\.look\|\|hit\.sprite\.portrait/);
 assert.match(fs.readFileSync(new URL('../js/scene/runtime-character-interaction.js',import.meta.url),'utf8'),/hit\.sprite\.portraits\?\.talk\|\|hit\.sprite\.portrait/);
});

test('dialogue overlay includes the active speaker portrait beside the speaker name',()=>{
 const {engine,host}=harness();
 engine.start({speaker:'JOSE',start:'hello',nodes:{hello:{speaker:'JOSE',text:'Buenas!',choices:[]}}});
 const heading=host.children[0].children[0];
 assert.equal(heading.className,'dialogue-speaker');
 assert.equal(heading.children[0].className,'dialogue-speaker-portrait');
 assert.equal(heading.children[0].src,'/jose.png');
 assert.equal(heading.children[1].textContent,'JOSE');
});
test('production loads speaker portraits for canonical José dialogue',async()=>{
 const fs=await import('node:fs');const source=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8');
 assert.match(source,/portraitForSpeaker:name=>/);
 assert.match(source,/speaker==='JOSE'\?'assets\/characters\/jose\/jose-speaker-portrait\.png'/);
 assert.match(source,/\.dialogue-speaker-portrait/);
});

test('José only offers the four cryptic ingredients after the exit bust and Juan explains Clara',async()=>{
 const fs=await import('node:fs');const source=fs.readFileSync(new URL('../js/scene/jose-bust-dialogue.js',import.meta.url),'utf8');
 const production=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8');
 assert.match(production,/confiscateUnpaid\(items,flags\)/);
 assert.match(production,/dialogueEngine\.start\(bustDialogue,\{flags\}\)/);
 assert.ok(source.indexOf("caught:{")<source.indexOf("'juan-explains':"));
 assert.ok(source.indexOf("'juan-explains':")<source.indexOf("'jose-offer':"));
 assert.ok(source.indexOf("'jose-offer':")<source.indexOf("'ingredient-note':"));
 for(const clue of ['Tears of a bitter sun','The blood of a grape that has grown old','The bones of the sleeping sea','The golden sweat of a thousand workers']) assert.ok(source.includes(clue));
 assert.match(source,/joseIngredientNoteReceived:true/);
 assert.doesNotMatch(source,/Rosewater/);
});

test('the ingredient note is granted to inventory after the final José note response and has an icon',async()=>{
 const fs=await import('node:fs');const source=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8');
 const dialogue=fs.readFileSync(new URL('../js/scene/jose-bust-dialogue.js',import.meta.url),'utf8');
 assert.match(dialogue,/setFlags:\{joseIngredientNoteReceived:true\}/);
 assert.match(source,/flags\.joseIngredientNoteReceived&&!items\.includes\('Ingredient note'\)/);
 assert.match(source,/'Ingredient note':'assets\/inventory\/ingredient-note\.png'/);
 for(const item of ['Adjustable Wrench','Pliers','Screwdriver','Red Paint','Metal Bucket','Utility Rope','Orange-blossom essence','Aged wine vinegar','Coarse sea salt','Honey']) assert.ok(source.includes("'"+item+"':'assets/inventory/"));
});

test('production and Scene Lab crop speaker portraits to head-and-shoulders framing',async()=>{
 const fs=await import('node:fs');const production=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8');
 const lab=fs.readFileSync(new URL('../scene-lab.html',import.meta.url),'utf8');
 assert.match(production,/#speaker-portrait\{[^}]*object-fit:cover;object-position:50% 8%/);
 assert.match(production,/\.dialogue-speaker-portrait\{[^}]*object-fit:cover;object-position:50% 8%/);
 assert.match(lab,/portrait\.style\.objectPosition=isMari\?'50% 50%':isBobi\?'50% 100%':isNigel\?'50% 50%':isJose\?'50% 0%':'50% 10%'/);
});
test('reward tool icons are registered without creating ingredient pickups',async()=>{
 const fs=await import('node:fs');const source=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8');
 for(const [item,file] of [['Rope','rope.png'],['Scissors','scissors.png'],['Carving tool','carving-tool.png']]) assert.ok(source.includes("'"+item+"':'assets/inventory/"+file+"'"));
});

test('production speaker portrait runtime uses cropped framing for Juan and Jose',async()=>{
 const fs=await import('node:fs');const source=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8');
 assert.match(source,/const isJose=String\(name\)\.toUpperCase\(\)==='JOSE'/);
 assert.match(source,/portrait\.style\.objectFit='cover'/);
 assert.ok(source.includes('object-fit:cover')&&source.includes('object-position:50% 8%'));
});

test('José speaker portrait is cropped from the top edge',async()=>{
 const fs=await import('node:fs');const source=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8');
 assert.ok(source.includes('object-fit:cover')&&source.includes('object-position:50% 8%'));
});

test('dialogue response choices include Juan portrait and readable label',()=>{
 const source=fs.readFileSync(new URL('../js/scene/dialogue-engine.js',import.meta.url),'utf8');
 assert.match(source,/this\.portraitForSpeaker\('JUAN'\)/);
 assert.match(source,/dialogue-choice-portrait/);
 assert.match(source,/dialogue-choice-label/);
});
