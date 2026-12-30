import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
const context={window:{}};
vm.runInNewContext(fs.readFileSync(new URL('../js/scene/ferri-shop-ledger.js',import.meta.url),'utf8'),context);
const ledger=context.window.LSJFerriShopLedger;
test('Ferri confiscates unpaid shop merchandise but preserves paid tools',()=>{
 const items=['Adjustable Wrench','Pliers','Screwdriver','Red Paint','Metal Bucket','Utility Rope','Orange'];
 const flags={ferriWrenchTaken:true,ferriPliersTaken:true,ferriScrewdriverTaken:true,ferriPaintTaken:true,ferriBucketTaken:true,ferriRopeTaken:true,ferriPaid_ferriPliersTaken:true};
 const removed=ledger.confiscateUnpaid(items,flags);
 assert.deepEqual(JSON.parse(JSON.stringify(removed)),['Adjustable Wrench','Screwdriver','Red Paint','Metal Bucket','Utility Rope']);
 assert.deepEqual(items,['Pliers','Orange']);
 assert.equal(flags.ferriWrenchTaken,false);
 assert.equal(flags.ferriPliersTaken,true);
 assert.equal(ledger.isMerchandise('Pliers'),true);
 assert.equal(ledger.isMerchandise('Orange'),false);
});
test('Ferri confiscation is idempotent and can be retried after item is taken again',()=>{
 const items=['Adjustable Wrench'],flags={ferriWrenchTaken:true};
 assert.deepEqual(JSON.parse(JSON.stringify(ledger.confiscateUnpaid(items,flags))),['Adjustable Wrench']);
 assert.deepEqual(JSON.parse(JSON.stringify(ledger.confiscateUnpaid(items,flags))),[]);
 items.push('Adjustable Wrench');flags.ferriWrenchTaken=true;
 assert.deepEqual(JSON.parse(JSON.stringify(ledger.confiscateUnpaid(items,flags))),['Adjustable Wrench']);
});

test('José stockroom return gives Juan a polite no-thanks response choice',()=>{
 const html=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8');
 assert.match(html,/text:'No luck finding that, I’m afraid\. Anything else\?'/);
 assert.match(html,/label:'No, thanks\. I’m good\.',end:true/);
 assert.doesNotMatch(html,/say\('José returns from the stockroom\. “No luck finding that, I’m afraid\. Anything else\?”','JOSE'\)/);
});

test('José offers the four-ingredient barter naturally after catching Juan with unpaid stock',()=>{
 const dialogue=fs.readFileSync(new URL('../js/scene/jose-bust-dialogue.js',import.meta.url),'utf8');
 assert.match(dialogue,/You want something, but you don't have the money\? Maybe we can work something out\./);
 assert.match(dialogue,/Here, let me give you a note\. It's got four ingredients on it\./);
 assert.match(dialogue,/Bring them to me one at a time, and I'll fix you up with a tool for each\./);
});
