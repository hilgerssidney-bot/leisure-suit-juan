/* Bridges Sergio's inventory card and saved player flags to the reusable travel manager. */
(function(root){
 'use strict';
 class PatinetePlayerState{
  constructor({getInventory=()=>[],getFlags=()=>({}),onChange=()=>{}}={}){
   if(typeof getInventory!=='function'||typeof getFlags!=='function'||typeof onChange!=='function')throw new Error('Player state accessors and onChange must be functions');
   this.getInventory=getInventory;this.getFlags=getFlags;this.onChange=onChange;
  }
  readRideCard(){
   const inventory=this.getInventory(),flags=this.getFlags();
   if(!Array.isArray(inventory)||!flags||typeof flags!=='object')throw new Error('Invalid player inventory or flags');
   const credits=Number.isInteger(flags.patineteCredits)?flags.patineteCredits:0;
   return {valid:inventory.includes('Patinete card')&&flags.sergioCardIssued===true&&credits>0,credits};
  }
  createTravelCard(){
   const card=this.readRideCard();
   if(!card.valid)throw new Error('Juan needs Sergio’s valid Patinete card with at least one ride credit');
   return {valid:true,credits:card.credits};
  }
  commitCompletedRide(travelCard){
   if(!travelCard||travelCard.valid!==true||!Number.isInteger(travelCard.credits))throw new Error('A completed travel card is required');
   const current=this.readRideCard(),inventory=this.getInventory(),flags=this.getFlags();
   if(!Array.isArray(inventory)||!inventory.includes('Patinete card')||flags?.sergioCardIssued!==true||current.credits<1||travelCard.credits!==current.credits-1||travelCard.credits<0)throw new Error('Ride credit state changed or was not decremented exactly once');
   flags.patineteCredits=travelCard.credits;
   this.onChange({ridesRemaining:travelCard.credits,cardEmpty:travelCard.credits===0});
   return this.readRideCard();
  }
 }
 root.LSJPatinetePlayerState=Object.freeze({PatinetePlayerState});
})(window);
