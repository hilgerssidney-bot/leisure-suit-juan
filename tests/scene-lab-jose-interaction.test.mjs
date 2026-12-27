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
  assert.match(lab, /openJoseConversation\\(joseDef\\?\\.interaction\\?\\.talk\\|\\|/);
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
  assert.match(lab, /function openJoseConversation\(/);
  assert.match(lab, /I need a tool\./);
  assert.match(lab, /Tell me about Clara\./);
  assert.match(lab, /What do you need\?/);
  assert.match(lab, /Goodbye\./);
  assert.match(lab, /Bring me some Rosewater/);
  assert.match(lab, /trade you one proper tool/);
  assert.match(lab, /contextMenu\.dataset\.conversation='jose'/);
});

test('José and Juan dialogue turns are presented sequentially with matching speaker portraits', () => {
  assert.match(lab, /function renderJoseChoices\(message=.*speaker='JOSE'/);
  assert.match(lab, /sayJoseDialogue\(playerLine,'JUAN'\)/);
  assert.match(lab, /function showJoseReply\(joseReply\)/);
  assert.match(lab, /sayJoseDialogue\(joseReply,'JOSE'\)/);
  assert.match(lab, /renderJoseChoices\('','JUAN'\)/);
  assert.match(lab, /textContent='Choose a reply'/);
  assert.match(lab, /textContent='Continue'/);
});
