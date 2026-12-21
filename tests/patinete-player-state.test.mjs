import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const window={};
vm.runInNewContext(fs.readFileSync(new URL('../js/scene/patinete-player-state.js',import.meta.url),'utf8'),{window});
const {PatinetePlayerState}=window.LSJPatinetePlayerState;
function setup(){
 const inventory=['Patinete card'],flags={sergioCardIssued:true,patineteCredits:25},events=[];
 const state=new PatinetePlayerState({getInventory:()=>inventory,getFlags:()=>flags,onChange:event=>events.push(event)});
 return {inventory,flags,events,state};
}
test('only an issued inventory card with positive saved credits is valid',()=>{
 const {state,inventory,flags}=setup();
 assert.deepEqual({...state.readRideCard()},{valid:true,credits:25});
 inventory.length=0;assert.equal(state.readRideCard().valid,false);
 inventory.push('Patinete card');flags.sergioCardIssued=false;assert.equal(state.readRideCard().valid,false);
 flags.sergioCardIssued=true;flags.patineteCredits=0;assert.equal(state.readRideCard().valid,false);
 assert.throws(()=>state.createTravelCard(),/valid Patinete card/);
});
test('completed ride commits exactly one credit to persistent player flags',()=>{
 const {state,flags,events}=setup(),travelCard=state.createTravelCard();
 travelCard.credits-=1;
 assert.deepEqual({...state.commitCompletedRide(travelCard)},{valid:true,credits:24});
 assert.equal(flags.patineteCredits,24);
 assert.equal(events.length,1);assert.equal(events[0].ridesRemaining,24);assert.equal(events[0].cardEmpty,false);
});
test('credit commit rejects duplicate, skipped or fabricated decrements',()=>{
 const {state}=setup(),travelCard=state.createTravelCard();
 travelCard.credits-=2;
 assert.throws(()=>state.commitCompletedRide(travelCard),/not decremented exactly once/);
 travelCard.credits=24;state.commitCompletedRide(travelCard);
 assert.throws(()=>state.commitCompletedRide(travelCard),/not decremented exactly once/);
});
test('last completed ride persists zero credits and signals empty card',()=>{
 const {state,flags,events}=setup();flags.patineteCredits=1;
 const travelCard=state.createTravelCard();travelCard.credits-=1;
 const result=state.commitCompletedRide(travelCard);
 assert.equal(result.credits,0);assert.equal(result.valid,false);
 assert.equal(events.length,1);assert.equal(events[0].ridesRemaining,0);assert.equal(events[0].cardEmpty,true);
});
