import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const window={};
vm.runInNewContext(fs.readFileSync(new URL('../js/scene/runtime-character-interaction.js',import.meta.url),'utf8'),{window});
const Runtime=window.LSJCharacterInteractionRuntime.CharacterInteractionRuntime;

test('LOOK rotates canonical ambient lines and then falls back to canonical description',()=>{
 const runtime=new Runtime(),shown=[],hit={id:'jose',name:'José',sprite:{portrait:'jose.png'}};
 const args={sceneId:'ferri-interior',hit,ambient:{jose:{look:['Line one','Line two']}},describe:()=> 'Description',show:(...values)=>shown.push(values)};
 assert.equal(runtime.look(args).text,'Line one');
 assert.equal(runtime.look(args).text,'Line two');
 assert.equal(runtime.look(args).text,'Line one');
 assert.equal(shown[0][1],'José');
 assert.equal(shown[0][2],'jose.png');
});
test('LOOK runs required pre-look side effects and preserves host special presentation',()=>{
 const runtime=new Runtime(),events=[],hit={id:'maricarmen',name:'MariCarmen',sprite:{}};
 const result=runtime.look({sceneId:'juans-garden',hit,ambient:{},onBefore:()=>events.push('before'),handleSpecial:()=>{events.push('special');return true;},describe:()=>{throw Error('must not describe');},show:()=>events.push('show')});
 assert.equal(result.kind,'special');
 assert.deepEqual(events,['before','special']);
});
test('TALK rotates ambient lines, pauses the actor, and uses the talk portrait',()=>{
 const runtime=new Runtime(),events=[],hit={id:'jose',name:'José',sprite:{portraits:{talk:'jose-talk.png'}}};
 const result=runtime.talk({sceneId:'ferri-interior',hit,ambient:{jose:{talk:['Welcome','Again']}},actorTalk:()=>events.push('actor'),show:(...values)=>events.push(values)});
 assert.equal(result.text,'Welcome');
 assert.equal(events[0],'actor');
 assert.equal(events[1][2],'jose-talk.png');
});
test('TALK delegates special story conversations before generic actor handling',()=>{
 const runtime=new Runtime(),events=[],hit={id:'sergio',name:'Sergio',sprite:{}};
 const result=runtime.talk({sceneId:'outside-juans-garden',hit,handleSpecial:()=>{events.push('special');return true;},actorTalk:()=>events.push('actor'),show:()=>events.push('show')});
 assert.equal(result.kind,'special');
 assert.deepEqual(events,['special']);
});
test('TALK supports authored callback, authored text and character fallback',()=>{
 const runtime=new Runtime(),events=[];
 const callbackHit={id:'npc',name:'NPC',sprite:{},talk:()=>events.push('callback')};
 assert.equal(runtime.talk({sceneId:'s',hit:callbackHit,setSpeaker:()=>events.push('speaker')}).kind,'callback');
 const textHit={id:'npc2',name:'NPC 2',sprite:{},interaction:{talk:'Hello Juan.'}};
 assert.equal(runtime.talk({sceneId:'s',hit:textHit,show:(text)=>events.push(text)}).kind,'authored');
 const fallbackHit={id:'npc3',name:'NPC 3',sprite:{}};
 assert.equal(runtime.talk({sceneId:'s',hit:fallbackHit,show:(text)=>events.push(text)}).kind,'fallback-character');
 assert.ok(events.includes('Hello Juan.'));
 assert.ok(events.includes('NPC 3: “Good to see you, Juan.”'));
});
test('both hosts load and use the same LOOK and TALK runtime',()=>{
 for(const path of ['index.html','scene-lab.html']){
  const html=fs.readFileSync(new URL('../'+path,import.meta.url),'utf8');
  assert.match(html,/<script src="js\/scene\/runtime-character-interaction\.js"><\/script>/);
  assert.match(html,/characterInteractionRuntime\.look\(/);
  assert.match(html,/characterInteractionRuntime\.talk\(/);
 }
});
