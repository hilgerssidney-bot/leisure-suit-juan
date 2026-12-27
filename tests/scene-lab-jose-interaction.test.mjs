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
  assert.match(lab, /openJoseConversation\(joseDef\?\.interaction\?\.talk\|\|/);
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

test('José TALK opens a choice-driven conversation with the established Rosewater barter', () => {
  assert.match(lab, /openJoseConversation\(joseDef\?\.interaction\?\.talk\|\|/);
  assert.match(lab, /I need a tool\./);
  assert.match(lab, /Tell me about Clara\./);
  assert.match(lab, /What do you need\?/);
  assert.match(lab, /Goodbye\./);
  assert.match(lab, /Bring me some Rosewater/);
  assert.match(lab, /trade you one proper tool/);
});

test('José and Juan dialogue turns are presented sequentially with matching speaker portraits', () => {
  assert.match(lab, /function showJoseChoices\(\)/);
  assert.match(lab, /appendJoseTurn\('JUAN'/);
  assert.match(lab, /appendJoseTurn\('JOSE'/);
  assert.match(lab, /image\.src=speaker==='JUAN'\?portraitJuan\.src:portraitJose\.src/);
  assert.match(lab, /openJoseConversation\(joseDef\?\.interaction\?\.talk\|\|/);
  assert.match(lab, /textContent='Choose another question'/);
  assert.match(lab, /textContent='Continue'/);
});

test('José dialogue floater includes speaker portraits, labelled turns and embedded response choices', () => {
  assert.match(lab, /appendJoseTurn\(speaker,line\)/);
  assert.match(lab, /image\.src=speaker==='JUAN'\?portraitJuan\.src:portraitJose\.src/);
  assert.match(lab, /name\.textContent=speaker==='JUAN'\?'JUAN':'JOSÉ'/);
  assert.match(lab, /joseDialogue\.append\(choices\)/);
  assert.match(lab, /#jose-dialogue \.dialogue-turn img/);
});

test('Asking for an exotic tool triggers José stockroom walk and separate Juan/José dialogue', () => {
  assert.match(lab, /stockroom:true/);
  assert.match(lab, /runtimeSceneActions\.execute\(sceneIds\[scene\],'fake-request-jose'/);
  assert.match(lab, /runtimeSceneActors\.roundTrip\(sceneIds\[scene\],'jose'/);
  assert.match(lab, /appendJoseTurn\('JUAN','“'\+result\.requestDialogue\.juanLine/);
  assert.match(lab, /appendJoseTurn\('JOSE',result\.requestDialogue\.joseLine/);
});

test('José stockroom route stays on the rear aisle and exits fully off-screen', () => {
  assert.match(scenes, /waypoints:\[\{x:535,y:415\},\{x:680,y:415\},\{x:1000,y:415\}\]/);
});

test('José does not mention Clara before catching Juan; the opening narration establishes Juan has no money',()=>{
 assert.match(lab,/I have no money\. If I want one of those tools, I will have to make sure José does not see me take it\./);
 assert.doesNotMatch(lab,/Tell me about Clara\./);
 assert.doesNotMatch(lab,/unusual cocktail/);
 assert.match(lab,/Ask José to look for an exotic tool in storage/);
 assert.match(lab,/if\(flags\.ferriToolAttempted\)/);
 assert.match(lab,/No\. I already went back there once\. I have work to do, amigo\./);
});

test('Scene Lab José opening keeps Clara out of the conversation until the theft is exposed',()=>{
 assert.match(lab,/I have no money\. If I want one of those tools, I will have to make sure José does not see me take it\./);
 assert.match(lab,/Ask José to look for an exotic tool in storage/);
 assert.doesNotMatch(lab,/Tell me about Clara\./);
 assert.doesNotMatch(lab,/unusual cocktail/);
 assert.match(lab,/if\(flags\.ferriToolAttempted\)/);
});
