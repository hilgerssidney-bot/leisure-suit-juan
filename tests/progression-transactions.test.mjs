import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import '../js/scene/progression-transactions.js';
const apply=globalThis.LSJProgressionTransactions.apply;
test('Ring gift consumes the Ring and sets the shared relationship flag exactly once',()=>{
 const inventory=['Ring','Brass key'],flags={};
 assert.deepEqual(apply({sceneId:'juans-garden',targetId:'maricarmen',item:'Ring',inventory,flags}),{handled:true,type:'ring-given',consumed:'Ring'});
 assert.deepEqual(inventory,['Brass key']);assert.equal(flags.mariCarmenRingGiven,true);
 assert.equal(apply({sceneId:'juans-garden',targetId:'maricarmen',item:'Ring',inventory,flags}).type,'ring-already-given');
});
test('Ring gift reports a missing item without mutating progression',()=>{
 const inventory=[],flags={};
 assert.equal(apply({sceneId:'juans-garden',targetId:'maricarmen',item:'Ring',inventory,flags}).type,'ring-missing');
 assert.equal(flags.mariCarmenRingGiven,undefined);
});
test('Orange trade consumes Orange and issues one 25-credit card',()=>{
 const inventory=['Orange'],flags={sergioAskedCard:true};
 assert.deepEqual(apply({sceneId:'outside-juans-garden',targetId:'sergio',item:'Orange',inventory,flags}),{handled:true,type:'orange-traded',consumed:'Orange',reward:'Patinete card'});
 assert.deepEqual(inventory,['Patinete card']);assert.equal(flags.sergioCardIssued,true);assert.equal(flags.sergioDeparted,true);assert.equal(flags.patineteCredits,25);assert.equal(flags.sergioAskedCard,true);
 assert.equal(apply({sceneId:'outside-juans-garden',targetId:'sergio',item:'Orange',inventory,flags}).type,'sergio-card-already-issued');
});
test('Sergio rejects other items without changing inventory or flags',()=>{
 const inventory=['Ring'],flags={};
 assert.equal(apply({sceneId:'outside-juans-garden',targetId:'sergio',item:'Ring',inventory,flags}).type,'sergio-needs-orange');
 assert.deepEqual(inventory,['Ring']);assert.deepEqual(flags,{});
});
test('both game hosts load the same progression transaction module',()=>{
  for(const path of ['../index.html','../scene-lab.html'])assert.match(readFileSync(new URL(path,import.meta.url),'utf8'),/<script src="js\/scene\/progression-transactions\.js"><\/script>/);
});
