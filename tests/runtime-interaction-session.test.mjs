import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const window={};
vm.runInNewContext(fs.readFileSync(new URL('../js/scene/runtime-interaction-coordinator.js',import.meta.url),'utf8'),{window});
const {InteractionSession}=window.LSJRuntimeInteractionCoordinator;

test('shared session completes a scheduled interaction exactly once',()=>{
 const session=new InteractionSession(),calls=[];
 session.schedule(()=>calls.push('done'));
 assert.equal(session.hasPending(),true);
 assert.equal(session.complete(),true);
 assert.equal(session.complete(),false);
 assert.deepEqual(calls,['done']);
 assert.equal(session.hasPending(),false);
});

test('shared session cancellation prevents stale interaction completion',()=>{
 const session=new InteractionSession(),calls=[];
 session.schedule(()=>calls.push('stale'));
 assert.equal(session.cancel(),true);
 assert.equal(session.hasPending(),false);
 assert.equal(session.complete(),false);
 assert.deepEqual(calls,[]);
 assert.equal(session.cancel(),false);
});

test('new interaction replaces the prior pending callback',()=>{
 const session=new InteractionSession(),calls=[];
 session.schedule(()=>calls.push('old'));
 session.schedule(()=>calls.push('new'));
 assert.equal(session.complete(),true);
 assert.deepEqual(calls,['new']);
});

test('shared session rejects non-callable callbacks',()=>{
 const session=new InteractionSession();
 assert.throws(()=>session.schedule(null),/Interaction callback must be a function/);
});

test('Production and Scene Lab use the same pending interaction lifecycle',()=>{
 for(const path of ['index.html','scene-lab.html']){
  const html=fs.readFileSync(new URL('../'+path,import.meta.url),'utf8');
  assert.ok(html.includes('new LSJRuntimeInteractionCoordinator.InteractionSession()'));
  assert.ok(html.includes('interactionSession.schedule(()=>{facing=plan.facing;performAction(hit,isKey)})'));
  assert.ok(html.includes('interactionSession.complete()'));
  assert.ok(html.includes('interactionSession.cancel()'));
  assert.ok(!html.includes('pendingInteraction'));
 }
});
