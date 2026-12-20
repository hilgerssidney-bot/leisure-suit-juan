import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('route preview contains the complete four-phase patinette journey',async()=>{
 const html=await readFile(new URL('../patinete-route-preview.html',import.meta.url),'utf8');
 for(const phase of ['Departure · current scene','Villena Old Town · moving left','Villena Plaza · moving right','Destination · arrival']) assert.ok(html.includes(phase),`missing route phase: ${phase}`);
 assert.match(html,/LSJPatineteTravel\.TRANSIT_STAGES/);
 assert.match(html,/START COMPLETE ROUTE/);
 assert.match(html,/TEST SCREEN 1/);
 assert.match(html,/TEST SCREEN 2/);
 assert.match(html,/TEST ARRIVAL/);
});

test('route preview uses canonical scenery paths and ride frames at the approved 140 percent default',async()=>{
 const html=await readFile(new URL('../patinete-route-preview.html',import.meta.url),'utf8');
 assert.match(html,/LSJ_Patinette_Transit_01_Villena_Street\.png/);
 assert.match(html,/LSJ_Patinette_Transit_02_Villena_Plaza\.png/);
 assert.match(html,/CANONICAL_FRAME_PATHS/);
 assert.match(html,/value="140"/);
 assert.match(html,/source\.scooter\.position/);
 assert.match(html,/scale\(phase===3\?source\.scooter\.position\.y:Y\[phase\]\)/);
});

test('existing animation preview links to the expanded route test',async()=>{
 const html=await readFile(new URL('../patinete-preview.html',import.meta.url),'utf8');
 assert.match(html,/patinete-route-preview\.html/);
});

test('individual transit screen tests stop at their own exit edge',async()=>{
 const html=await readFile(new URL('../patinete-route-preview.html',import.meta.url),'utf8');
 assert.match(html,/stopAfter===1/);
 assert.match(html,/stopAfter===2/);
 assert.match(html,/Transit screen 1 complete/);
 assert.match(html,/Transit screen 2 complete/);
});

test('route phase transition does not assign an undeclared phaseStarted variable',async()=>{
 const html=await readFile(new URL('../patinete-route-preview.html',import.meta.url),'utf8');
 assert.match(html,/function startPhase\(next,entryX\)\{\s*phase=next;x=entryX;ride\.reset\(\);/);
 assert.doesNotMatch(html,/phaseStarted/);
});

test('route preview anchors visible scooter wheels to the per-phase road baseline',async()=>{
 const html=await readFile(new URL('../patinete-route-preview.html',import.meta.url),'utf8');
 assert.match(html,/TARGET_WHEEL_Y=\[source\.scooter\.position\.y,510,510,source\.scooter\.position\.y\]/);
 assert.match(html,/footY=TARGET_WHEEL_Y\[phase\]\+\(724-596\)\*\(height\/724\)/);
 assert.match(html,/visible wheel baseline/);
});
