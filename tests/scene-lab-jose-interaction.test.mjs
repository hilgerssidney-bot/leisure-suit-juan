import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = path => readFileSync(new URL(path, import.meta.url), 'utf8');
const lab = read('../scene-lab.html');
const production = read('../index.html');
const scenes = read('../data/scenes/scenes.js');
const sharedDialogue = read('../js/scene/jose-dialogue.js');
const bustDialogue = read('../js/scene/jose-bust-dialogue.js');
const retryDialogue = read('../js/scene/jose-retry-dialogue.js');
const engine = read('../js/scene/dialogue-engine.js');

test('Production and Scene Lab load the same canonical José gameplay modules', () => {
 for (const file of ['dialogue-engine.js','jose-dialogue.js','jose-retry-dialogue.js','jose-bust-dialogue.js','runtime-scene-action-adapter.js','runtime-scene-exit-adapter.js','ferri-shop-ledger.js']) {
  assert.ok(production.includes('js/scene/'+file), 'Production missing '+file);
  assert.ok(lab.includes('js/scene/'+file), 'Scene Lab missing '+file);
 }
 assert.match(production,/new LSJDialogueEngine\.DialogueEngine/);
 assert.match(lab,/new LSJDialogueEngine\.DialogueEngine/);
});

test('Scene Lab has no private copy of José dialogue or choice rendering', () => {
 assert.doesNotMatch(lab,/function showJoseChoices|function appendJoseTurn|function showJoseCloseChoice/);
 assert.match(lab,/joseDialogueEngine\.start\(dialogue,\{flags\}\)/);
 assert.match(lab,/joseDialogueEngine\.start\(LSJJoseRetryDialogue,\{flags\}\)/);
 assert.match(lab,/flags\.ferriPickupAttempted\?\{\.\.\.LSJJoseDialogue,start:'persuasion'\}:LSJJoseDialogue/);
});

test('José dialogue, retry and confiscation content are canonical shared data', () => {
 for (const phrase of ['You were looking for something, Juan?','I was wondering if you could help me find something rather unusual.','Some of the more unusual things might be in the stockroom.']) assert.ok(sharedDialogue.includes(phrase));
 assert.match(retryDialogue,/One more look/);
 assert.match(retryDialogue,/_joseStockroomRetryPending:true/);
 assert.match(bustDialogue,/I just thought I could use it/);
 assert.match(bustDialogue,/Bring me the four ingredients on this note/);
 assert.match(bustDialogue,/joseIngredientNoteReceived:true/);
 assert.doesNotMatch(bustDialogue,/Clara/);
});

test('Both runtimes use the same Dialogue Engine for speaker portraits and response choices', () => {
 assert.match(engine,/portraitForSpeaker\('JUAN'\)/);
 assert.match(engine,/dialogue-choice-portrait/);
 assert.match(engine,/dialogue-choice-label/);
 assert.match(production,/portraitForSpeaker:name=>/);
 assert.match(lab,/portraitForSpeaker:name=>String\(name\)\.toUpperCase\(\)==='JOSE'\?portraitJose\.src:portraitJuan\.src/);
});

test('Both runtimes execute the canonical José stockroom action and retry flags', () => {
 assert.match(production,/runtimeSceneActions\.execute\('ferri-interior','fake-request-jose'/);
 assert.match(lab,/runtimeSceneActions\.execute\('ferri-interior','fake-request-jose'/);
 assert.match(production,/flags\._joseStockroomRetryPending/);
 assert.match(lab,/flags\._joseStockroomRetryPending/);
 assert.match(production,/flags\._joseStockroomRequestPending/);
 assert.match(lab,/flags\._joseStockroomRequestPending/);
 assert.match(scenes,/"fake-request-jose":\{type:"actor-sequence"/);
});

test('Both runtimes block José from a second stockroom trip after theft', () => {
 assert.match(production,/if\(flags\.ferriToolAttempted\)\{dialogueEngine\.showLine/);
 assert.match(lab,/if\(flags\.ferriToolAttempted\)\{joseDialogueEngine\.showLine/);
 assert.match(scenes,/blockedByFlag:"ferriToolAttempted"/);
});

test('Both runtimes use the same Ferri exit adapter and unpaid-stock confiscation', () => {
 assert.match(production,/sceneTransitionRuntime\.resolveExit\(\{adapter:runtimeSceneExitAdapter/);
 assert.match(lab,/sceneTransitionRuntime\.resolveExit\(\{adapter:runtimeSceneExitAdapter/);
 assert.match(production,/LSJFerriShopLedger\.confiscateUnpaid\(items,flags\)/);
 assert.match(lab,/LSJFerriShopLedger\.confiscateUnpaid\(items,flags\)/);
 assert.match(lab,/joseDialogueEngine\.start\(bustDialogue,\{flags\}\)/);
});

test('The ingredient note is granted only after the final shared bust-dialogue response', () => {
 assert.match(bustDialogue,/setFlags:\{joseIngredientNoteReceived:true\},end:true/);
 assert.match(production,/if\(flags\.joseIngredientNoteReceived&&!items\.includes\('Ingredient note'\)\)\{add\('Ingredient note'\)/);
 assert.match(lab,/if\(flags\.joseIngredientNoteReceived&&!items\.includes\('Ingredient note'\)\)add\('Ingredient note'\)/);
});

test('Ferri merchandise pickups and José approach/stockroom route remain canonical', () => {
 const ferriBucket=scenes.match(/rect\("ferri-bucket","Waste bin"[^\n]+/);
 assert.ok(ferriBucket);
 assert.match(ferriBucket[0],/\["LOOK"\]/);
 const coupon=scenes.match(/rect\("ferri-lottery-coupon"[^\n]+/);
 assert.ok(coupon);
 assert.match(coupon[0],/"PICK UP"/);
 const jose=scenes.match(/rect\("jose","José"[^\n]+/);
 assert.ok(jose);
 assert.match(jose[0],/approach:\[\{x:600,y:432\}\]/);
 assert.match(scenes,/waypoints:\[\{x:535,y:405\},\{x:590,y:405\},\{x:680,y:405\},\{x:710,y:365\}\]/);
});

test('José confiscation stops any ambient walk before starting the scripted retrieval and bust dialogue',()=>{
 const production=readFileSync(new URL('../index.html',import.meta.url),'utf8');
 const talk=production.indexOf("runtimeSceneActors.talk(sceneIds[scene],'jose',performance.now());const started=runtimeSceneActors.roundTrip");
 const bust=production.indexOf("startCaughtDialogue();",talk);
 assert.ok(talk>=0,'José is stopped from ambient walking before the scripted route');
 assert.ok(bust>talk,'the arrival callback still starts the bust dialogue after retrieval');
});
