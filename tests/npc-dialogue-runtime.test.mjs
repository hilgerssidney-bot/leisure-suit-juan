import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import '../js/scene/npc-dialogue-runtime.js';

const {NpcDialogueRuntime,loadPublishedDialogueData}=globalThis.LSJNpcDialogueRuntime;
const read=path=>readFileSync(new URL(path,import.meta.url),'utf8');

function harness(flags={},data={sergio:{start:'s',nodes:{s:{text:'Sergio',choices:[]}}},mariCarmen:{start:'m',nodes:{m:{text:'Mari',choices:[]}}},ambient:{}}){
 const calls=[];
 const engine={start:(dialogue,options)=>calls.push({type:'start',dialogue,options}),showLine:(speaker,text)=>calls.push({type:'line',speaker,text})};
 const runtime=new NpcDialogueRuntime({engine,flags,dialogueData:data,onSergioStart:()=>calls.push({type:'sergio-start'}),onMariCarmenStart:()=>calls.push({type:'mari-start'})});
 return {runtime,calls,data};
}

test('Sergio dialogue uses canonical data and blocks after the card is issued',()=>{
 const {runtime,calls,data}=harness();
 assert.equal(runtime.startSergio(),true);
 assert.equal(calls[0].type,'sergio-start');
 assert.equal(calls[1].type,'start');
 assert.equal(calls[1].dialogue,data.sergio);
 const blocked=harness({sergioCardIssued:true});
 assert.equal(blocked.runtime.startSergio(),false);
 assert.deepEqual(blocked.calls,[{type:'line',speaker:'SYSTEM',text:'Sergio has already given Juan the card.'}]);
});

test('MariCarmen uses the shared refusal gate until the ring is given',()=>{
 const {runtime,calls}=harness();
 assert.equal(runtime.startMariCarmen(),false);
 assert.deepEqual(calls,[
  {type:'mari-start'},
  {type:'line',speaker:'MARICARMEN',text:'Juan, I am not interested in another casual promise. If you are serious about me, show me that you mean it.'}
 ]);
});

test('MariCarmen starts the canonical branching dialogue after the ring flag is set',()=>{
 const {runtime,calls,data}=harness({mariCarmenRingGiven:true});
 assert.equal(runtime.startMariCarmen(),true);
 assert.equal(calls[0].type,'mari-start');
 assert.equal(calls[1].type,'start');
 assert.equal(calls[1].dialogue,data.mariCarmen);
 assert.equal(calls[1].options.flags.mariCarmenRingGiven,true);
});

test('MariCarmen reward choreography can retain control of the actor runtime',()=>{
 const {runtime,calls,data}=harness({mariCarmenRingGiven:true});
 runtime.startMariCarmen({skipActorStart:true});
 assert.deepEqual(calls,[{type:'start',dialogue:data.mariCarmen,options:{flags:{mariCarmenRingGiven:true}}}]);
});

test('published dialogue loader updates all canonical NPC dialogue collections',async()=>{
 const data={sergio:{old:true},mariCarmen:{old:true},ambient:{old:true}};
 const published={sergio:{new:'sergio'},mariCarmen:{new:'mari'},ambient:{new:'ambient'}};
 const ok=await loadPublishedDialogueData({data,fetcher:async()=>({ok:true,json:async()=>({data:{data:{dialogues:published}}})})});
 assert.equal(ok,true);
 assert.deepEqual(data,published);
});

test('both game hosts load and invoke the same NPC dialogue runtime',()=>{
 const lab=read('../scene-lab.html'),production=read('../index.html');
 for(const source of [lab,production]){
  assert.match(source,/<script src="js\/scene\/npc-dialogue-runtime\.js"><\/script>/);
  assert.match(source,/LSJNpcDialogueRuntime\.loadPublishedDialogueData\(\)/);
  assert.match(source,/new LSJNpcDialogueRuntime\.NpcDialogueRuntime/);
  assert.match(source,/npcDialogueRuntime\.startSergio\(\)/);
  assert.match(source,/npcDialogueRuntime\.startMariCarmen\(/);
 }
 assert.doesNotMatch(lab,/TEST: Sergio walk-off|TEST: Change into glamour/);
});
