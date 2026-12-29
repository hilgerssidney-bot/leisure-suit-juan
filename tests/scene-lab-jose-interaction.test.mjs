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

test('Production and Scene Lab load the same canonical gameplay modules', () => {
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
 for (const phrase of ['You keep an impressive shop, José','Though the unusual things are not always on the shelves','So the really unusual things are in the stockroom','Something rather unusual. I was hoping you could check for me']) assert.ok(sharedDialogue.includes(phrase));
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

test('Scene Lab and Production share the canonical José stockroom action and retry flags', () => {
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
 assert.match(lab,/if\(flags\.ferriToolAttempted\)\{\s*joseDialogueEngine\.showLine/);
 assert.match(scenes,/blockedByFlag:"ferriToolAttempted"/);
});

test('Ferri theft attempts are recorded from the same hotspot IDs in both runtimes', () => {
 const gate=/\^ferri-\(adjustable-wrench\|pliers\|screwdrivers\|paint-tin\|bucket\|rope\)\$/;
 assert.match(production,gate);
 assert.match(lab,gate);
 assert.match(production,/flags\.ferriPickupAttempted=true/);
 assert.match(lab,/flags\.ferriPickupAttempted=true/);
});

test('Scene Lab uses the same scene exit adapter and confiscates unpaid Ferri stock before leaving', () => {
 assert.match(production,/runtimeSceneExitAdapter\.findForHotspot/);
 assert.match(lab,/runtimeSceneExitAdapter\.findForHotspot/);
 assert.match(production,/LSJFerriShopLedger\.confiscateUnpaid\(items,flags\)/);
 assert.match(lab,/LSJFerriShopLedger\.confiscateUnpaid\(items,flags\)/);
 assert.match(lab,/runtimeSceneActors\.roundTrip\('ferri-interior','jose'/);
 assert.match(lab,/joseDialogueEngine\.start\(bustDialogue,\{flags\}\)/);
});

test('Ingredient note is awarded only after accepting the final canonical José note response', () => {
 assert.match(bustDialogue,/setFlags:\{joseIngredientNoteReceived:true\},end:true/);
 assert.match(production,/if\(flags\.joseIngredientNoteReceived&&!items\.includes\('Ingredient note'\)\)\{add\('Ingredient note'\)/);
 assert.match(lab,/if\(flags\.joseIngredientNoteReceived&&!items\.includes\('Ingredient note'\)\)add\('Ingredient note'\)/);
});

test('José stands at the customer-side approach point and uses the rear-aisle stockroom route', () => {
 const match=scenes.match(/rect\("jose","José"[^\n]+/);
 assert.ok(match);
 assert.match(match[0],/approach:\[\{x:600,y:432\}\]/);
 assert.match(scenes,/waypoints:\[\{x:535,y:405\},\{x:590,y:405\},\{x:680,y:405\},\{x:710,y:365\}\]/);
});
