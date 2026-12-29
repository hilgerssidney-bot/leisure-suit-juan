import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const lab = readFileSync(new URL('../scene-lab.html', import.meta.url), 'utf8');
const scenes = readFileSync(new URL('../data/scenes/scenes.js', import.meta.url), 'utf8');

test('Scene Lab routes José LOOK and TALK through canonical speaker presentation', () => {
  assert.match(lab, /id="jose-dialogue"/);
  assert.match(lab, /function sayJoseDialogue\(s,speaker='JOSE'\)/);
  assert.match(lab, /hit\?\.id==='jose'.*verb==='LOOK'/s);
  assert.match(lab, /hit\?\.id==='jose'.*verb==='TALK'/s);
  assert.match(lab, /openJoseConversation\(\);/);
  assert.match(lab, /isJose\?portraitJose\.src/);
});

test('Scene Lab executes the shared José stockroom actor sequence and flags', () => {
  assert.match(lab, /runActorSequence:sequence=>runtimeSceneActors\.roundTrip\(sceneIds\[scene\],'jose'/);
  assert.match(lab, /setFlags:values=>Object\.assign\(flags,values\)/);
  assert.match(scenes, /"fake-request-jose":\{type:"actor-sequence"/);
});

test('José interaction staging targets the customer-side cash register', () => {
  const match = scenes.match(/rect\("jose","José"[^\n]+/);
  assert.ok(match, 'José hotspot must exist');
  assert.match(match[0], /approach:\[\{x:600,y:432\}\]/);
});

test('José TALK uses a staged persuasion conversation before the stockroom request', () => {
  assert.match(lab, /showJoseChoices\(stage=0\)/);
  assert.match(lab, /Hi, José\. No, just browsing for now/);
  assert.match(lab, /So the really unusual things are in the stockroom/);
  assert.match(lab, /Something rather unusual\. I was hoping you could check for me/);
  assert.doesNotMatch(lab, /Ask José to look for an exotic tool in storage/);
  assert.doesNotMatch(lab, /Tell me about Clara\./);
  assert.doesNotMatch(lab, /Bring me some Rosewater/);
});

test('José and Juan dialogue turns are presented sequentially with matching speaker portraits', () => {
  assert.match(lab, /function showJoseChoices\(stage=0\)/);
  assert.match(lab, /appendJoseTurn\('JUAN'/);
  assert.match(lab, /appendJoseTurn\('JOSE'/);
  assert.match(lab, /image\.src=speaker==='JUAN'\?portraitJuan\.src:portraitJose\.src/);
  assert.match(lab, /openJoseConversation\(\);/);
  assert.match(lab, /You keep an impressive shop, José/);
});

test('José dialogue floater includes speaker portraits, labelled turns and embedded response choices', () => {
  assert.match(lab, /appendJoseTurn\(speaker,line\)/);
  assert.match(lab, /image\.src=speaker==='JUAN'\?portraitJuan\.src:portraitJose\.src/);
  assert.match(lab, /name\.textContent=speaker==='JUAN'\?'JUAN':'JOSÉ'/);
  assert.match(lab, /joseDialogue\.append\(choices\)/);
  assert.match(lab, /#jose-dialogue \.dialogue-turn img/);
});

test('Persuasion dialogue triggers José stockroom walk and separate Juan/José dialogue', () => {
  assert.match(lab, /Something rather unusual\. I was hoping you could check for me/);
  assert.match(lab, /runtimeSceneActions\.execute\(sceneIds\[scene\],'fake-request-jose'/);
  assert.match(lab, /runtimeSceneActors\.roundTrip\(sceneIds\[scene\],'jose'/);
  assert.match(lab, /appendJoseTurn\('JUAN','“'\+result\.requestDialogue\.juanLine/);
  assert.match(lab, /appendJoseTurn\('JOSE',result\.requestDialogue\.joseLine/);
});

test('José stockroom route stays on the rear aisle and exits fully off-screen', () => {
  assert.match(scenes, /waypoints:\[\{x:535,y:415\},\{x:680,y:415\},\{x:1000,y:415\}\]/);
});

test('José conversation keeps the theft motive private and only reveals it after the bust',()=>{
 assert.doesNotMatch(lab,/I have no money\. If I want one of those tools/);
 assert.doesNotMatch(lab,/Ask José to look for an exotic tool in storage/);
 assert.match(lab,/if\(flags\.ferriToolAttempted\)/);
 assert.match(lab,/No\. I already went back there once\. I have work to do, amigo\./);
});


test('Production and Scene Lab both load the canonical José persuasion dialogue', () => {
 const production = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
 const shared = readFileSync(new URL('../js/scene/jose-dialogue.js', import.meta.url), 'utf8');
 assert.match(production, /js\/scene\/jose-dialogue\.js/);
 assert.match(lab, /js\/scene\/jose-dialogue\.js/);
 assert.match(production, /dialogueEngine\.start\(LSJJoseDialogue,\{flags\}\)/);
 for (const phrase of ['You keep an impressive shop, José','Though the unusual things are not always on the shelves','So the really unusual things are in the stockroom','What exactly are you after','Something rather unusual. I was hoping you could check for me']) {
  assert.ok(shared.includes(phrase), 'shared José dialogue missing: '+phrase);
  assert.ok(lab.includes(phrase), 'Scene Lab dialogue diverged: '+phrase);
 }
});

test('José conversation closes after his first stockroom trip in both runtimes',()=>{
 const production=readFileSync(new URL('../index.html',import.meta.url),'utf8');
 assert.match(production,/function startJoseConversation\(\)\{if\(flags\.ferriJoseDistractionUsed\)\{dialogueEngine\.showLine\('JUAN','I think we have all the information we need from José\.'\)/);
 assert.match(lab,/if\(flags\.ferriJoseDistractionUsed\)\{joseDialogue\.replaceChildren\(\);joseDialogue\.setAttribute\('aria-hidden','false'\);appendJoseTurn\('JUAN','“I think we have all the information we need from José\.”'\)/);
});

test('José offers only a short second look if Juan took nothing, and refuses after any theft',()=>{
 const production=readFileSync(new URL('../index.html',import.meta.url),'utf8');
 assert.match(production,/if\(flags\.ferriToolAttempted\)\{dialogueEngine\.showLine\('JUAN','José has already helped me once/);
 assert.match(production,/if\(flags\.ferriJoseDistractionUsed\)\{dialogueEngine\.start\(LSJJoseRetryDialogue,\{flags\}\)/);
 assert.match(production,/flags\._joseStockroomRetryPending/);
 assert.match(lab,/if\(flags\.ferriToolAttempted\)\{joseDialogue\.replaceChildren\(\)/);
 assert.match(lab,/Are you sure there is nothing there\? Could you please have another look/);
 assert.match(lab,/Ask José to check once more/);
});

test('José only discusses the stockroom after Juan attempts to pick up Ferri merchandise',()=>{
 const production=readFileSync(new URL('../index.html',import.meta.url),'utf8');
 const shared=readFileSync(new URL('../js/scene/jose-dialogue.js',import.meta.url),'utf8');
 const bust=readFileSync(new URL('../js/scene/jose-bust-dialogue.js',import.meta.url),'utf8');
 assert.match(shared,/start:'greeting'/);
 assert.match(shared,/Hi, José\. No, just browsing for now/);
 assert.match(production,/flags\.ferriPickupAttempted\?\{\.\.\.LSJJoseDialogue,start:'persuasion'\}:LSJJoseDialogue/);
 assert.match(production,/flags\.ferriPickupAttempted=true/);
 assert.match(bust,/I just thought I could use it/);
 assert.doesNotMatch(bust,/Clara/);
 assert.doesNotMatch(bust,/I want to do something special for Clara/);
});

test('pre-pickup José talk stays at greeting and browsing only in both environments',()=>{
 const production=readFileSync(new URL('../index.html',import.meta.url),'utf8');
 const shared=readFileSync(new URL('../js/scene/jose-dialogue.js',import.meta.url),'utf8');
 assert.match(shared,/start:'greeting'/);
 assert.match(shared,/Hi, José\. No, just browsing for now/);
 assert.match(production,/flags\.ferriPickupAttempted\?\{\.\.\.LSJJoseDialogue,start:'persuasion'\}:LSJJoseDialogue/);
 assert.match(lab,/if\(flags\.ferriPickupAttempted\)\{showJoseChoices\(0\);return;\}/);
 assert.doesNotMatch(shared,/stockroom/);
});

test('Ferri pickup attempt gate uses hotspot ids, not display-name casing',()=>{
 const production=readFileSync(new URL('../index.html',import.meta.url),'utf8');
 assert.match(production,/\^ferri-\(adjustable-wrench\|pliers\|screwdrivers\|paint-tin\|bucket\|rope\)\$/);
 assert.match(lab,/\^ferri-\(adjustable-wrench\|pliers\|screwdrivers\|paint-tin\|bucket\|rope\)\$/);
 assert.match(production,/flags\.ferriPickupAttempted=true/);
});

test('José persuasion nodes speak as José while Juan lines remain selectable replies',()=>{
 const dialogue=readFileSync(new URL('../js/scene/jose-dialogue.js',import.meta.url),'utf8');
 assert.match(dialogue,/persuasion:\{speaker:'JOSE',text:'“You were looking for something, Juan\?”',choices:\[/);
 assert.match(dialogue,/label:'“I was wondering if you could help me find something rather unusual\.”'/);
 assert.match(dialogue,/compliment:\{speaker:'JOSE'/);
 assert.match(dialogue,/request:\{speaker:'JOSE'/);
 assert.doesNotMatch(dialogue,/persuasion:\{speaker:'JUAN'/);
});

test('dialogue response choices include Juan portrait and readable label',()=>{
 const engine=readFileSync(new URL('../js/scene/dialogue-engine.js',import.meta.url),'utf8');
 assert.match(engine,/portraitForSpeaker\('JUAN'\)/);
 assert.match(engine,/dialogue-choice-portrait/);
 assert.match(engine,/dialogue-choice-label/);
 const lab=readFileSync(new URL('../scene-lab.html',import.meta.url),'utf8');
 assert.match(lab,/image\.className='dialogue-choice-portrait'/);
});

test('José confiscation automatically starts the ingredient exchange and awards the note only when accepted',()=>{
 const production=readFileSync(new URL('../index.html',import.meta.url),'utf8');
 const bust=readFileSync(new URL('../js/scene/jose-bust-dialogue.js',import.meta.url),'utf8');
 assert.match(production,/runtimeSceneActors\.roundTrip\(sceneIds\[scene\],'jose',[\s\S]*?startCaughtDialogue\(\);/);
 assert.match(production,/if\(flags\.joseIngredientNoteReceived&&!items\.includes\('Ingredient note'\)\)\{add\('Ingredient note'\)/);
 assert.match(bust,/jose-offer:[\s\S]*?Bring me the four ingredients on this note/);
 assert.match(bust,/ingredient-note:[\s\S]*?Four ingredients, four tools/);
 assert.match(bust,/setFlags:\{joseIngredientNoteReceived:true\},end:true/);
 assert.doesNotMatch(bust,/Clara/);
 assert.match(production,/Crowbar/);
 assert.match(production,/Scissors/);
 assert.match(production,/Carving tool/);
});

test('Ferri waste area contains a one-time free lottery ticket coupon pickup',()=>{
 const scenes=readFileSync(new URL('../data/scenes/scenes.js',import.meta.url),'utf8');
 const production=readFileSync(new URL('../index.html',import.meta.url),'utf8');
 assert.match(scenes,/ferri-lottery-coupon/);
 assert.match(scenes,/item:"Lottery Ticket Coupon"/);
 assert.match(scenes,/alreadyFlag:"ferriLotteryCouponTaken"/);
 assert.match(production,/'Lottery Ticket Coupon':'A crumpled coupon from Ferri\./);
});

test('Ferri waste bin is scenery only and only the coupon is collectible',()=>{
 const scenes=readFileSync(new URL('../data/scenes/scenes.js',import.meta.url),'utf8');
 const bin=scenes.match(/rect\("ferri-bucket","Waste bin"[\s\S]*?\),/);
 assert.ok(bin,'waste bin hotspot exists');
 assert.match(bin[0],/\["LOOK"\]/);
 assert.doesNotMatch(bin[0],/PICK UP|pickup-ferri-bucket/);
 const coupon=scenes.match(/rect\("ferri-lottery-coupon"[\s\S]*?\),/);
 assert.ok(coupon,'coupon hotspot exists');
 assert.match(coupon[0],/PICK UP/);
 assert.match(scenes,/"pickup-ferri-lottery-coupon":\{type:"pickup",item:"Lottery Ticket Coupon"/);
 assert.doesNotMatch(scenes,/"pickup-ferri-bucket":/);
});

test('Ferri coupon hotspot stays hidden until the waste bin has been inspected',()=>{
 const production=readFileSync(new URL('../index.html',import.meta.url),'utf8');
 const scenes=readFileSync(new URL('../data/scenes/scenes.js',import.meta.url),'utf8');
 assert.match(production,/ferri-interior'&&!flags\.ferriWasteBinInspected\)excluded\.push\('ferri-lottery-coupon'\)/);
 assert.match(production,/hit\.id==='ferri-bucket'\)\{flags\.ferriWasteBinInspected=true/);
 assert.match(production,/'Lottery Ticket Coupon':'assets\/lottery-ticket-coupon\.png'/);
 assert.match(scenes,/rect\("ferri-bucket","Waste bin"[\s\S]*?\["LOOK"\]/);
 assert.match(scenes,/rect\("ferri-lottery-coupon"/);
});
