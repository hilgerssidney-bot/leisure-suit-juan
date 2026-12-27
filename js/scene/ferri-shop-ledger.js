/* Ferri merchandise ledger: unpaid shop tools are confiscated when Juan leaves. */
(function(root){
 'use strict';
 const MERCHANDISE=[
  {item:'Adjustable Wrench',flag:'ferriWrenchTaken'},
  {item:'Pliers',flag:'ferriPliersTaken'},
  {item:'Screwdriver',flag:'ferriScrewdriverTaken'},
  {item:'Red Paint',flag:'ferriPaintTaken'},
  {item:'Metal Bucket',flag:'ferriBucketTaken'},
  {item:'Utility Rope',flag:'ferriRopeTaken'}
 ];
 function confiscateUnpaid(items,flags={}){
  const confiscated=[];
  for(const entry of MERCHANDISE){
   const index=items.indexOf(entry.item);
   if(index<0||flags['ferriPaid_'+entry.flag])continue;
   items.splice(index,1);
   flags[entry.flag]=false;
   confiscated.push(entry.item);
  }
  return confiscated;
 }
 function isMerchandise(item){return MERCHANDISE.some(entry=>entry.item===item);}
 root.LSJFerriShopLedger=Object.freeze({MERCHANDISE,confiscateUnpaid,isMerchandise});
})(window);
