import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('route preview selects two random transit scenes from the five-scene catalog',async()=>{
 const html=await readFile(new URL('../patinete-route-preview.html',import.meta.url),'utf8');
 assert.match(html,/Departure · current scene/);
 assert.match(html,/2 random transit scenes \(from 5\)/);
 assert.match(html,/selectTransitStages\(\)/);
 assert.match(html,/random 2\/5/);
 assert.match(html,/Destination · arrival from LEFT/);
 assert.match(html,/START COMPLETE ROUTE/);
 for(const id of ['street','plaza','avenida','campo','solana','arrival']) assert.match(html,new RegExp('id="'+id+'"'));
});

test('route preview uses canonical scenery paths and ride frames at the approved 140 percent default',async()=>{
 const html=await readFile(new URL('../patinete-route-preview.html',import.meta.url),'utf8');
 assert.match(html,/LSJPatineteTravel\.TRANSIT_STAGES/);
 assert.match(html,/stages\[0\]\.background/);
 assert.match(html,/CANONICAL_FRAME_PATHS/);
 assert.match(html,/value="140"/);
 assert.match(html,/source\.scooter\.position/);
 assert.match(html,/depthScale\(source\.scooter\.position\.y\)/);
});

test('existing animation preview links to the expanded route test',async()=>{
 const html=await readFile(new URL('../patinete-preview.html',import.meta.url),'utf8');
 assert.match(html,/patinete-route-preview\.html/);
});

test('individual transit screen tests stop at their own exit edge',async()=>{
 const html=await readFile(new URL('../patinete-route-preview.html',import.meta.url),'utf8');
 assert.match(html,/if\(stopAfter===phase\)/);
 assert.match(html,/stages=\[catalog\[which-1\]\]/);
 assert.match(html,/stopAfter=1/);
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


test('complete flow preview walks Juan to the parked scooter and skips mounting into the first ride frame',async()=>{
 const html=await readFile(new URL('../patinete-flow-preview.html',import.meta.url),'utf8');
 assert.match(html,/assets\/patinette\/juan-patinette-parked\.png/);
 assert.match(html,/assets\/characters\/juan-v2\/juan-walk-0/);
 assert.match(html,/scooterPosition=\{x:875,y:500\},approachPosition=\{x:800,y:500\}/);
 assert.match(html,/onApproach:complete=>\{backgroundIndex=0;add\('Juan walks from the garden gate to the parked patinette\.'\);animate\('approach',505,1,complete\);\}/);
 assert.match(html,/onMountAnimation:\(\{complete\}\)=>\{phase='mounted';x=scooterPosition\.x;ride\.reset\(\);draw\(\);/);
 assert.match(html,/Mounting and dismounting use direct sprite-state changes, without boarding animations/);
 assert.match(html,/animate\('departure',scooterPosition\.x,-1,p\.complete\)/);
 assert.doesNotMatch(html,/APPROACH THE SCOOTER.*CONTINUE/s);
});


test('flow preview holds the mounted pose for two seconds before opening navigation',async()=>{
 const html=await readFile(new URL('../patinete-flow-preview.html',import.meta.url),'utf8');
 assert.match(html,/setTimeout\(\(\)=>\{mountTimer=0;add\('2 seconden voorbij\. Navigatiesysteem opent\.'\);complete\(\);\},2000\)/);
 assert.match(html,/phase='mounted';x=scooterPosition\.x;ride\.reset\(\);draw\(\)/);
 assert.match(html,/height=walkHeight\*rideScale\*\(724\/596\)/);
 assert.match(html,/const dh=walkHeight/);
 assert.match(html,/clearTimeout\(mountTimer\)/);
});


test('complete flow arrival stops at the scooter anchor and switches directly to walking Juan',async()=>{
 const html=await readFile(new URL('../patinete-flow-preview.html',import.meta.url),'utf8');
 assert.match(html,/function animate\(next,start,direction,done,endX=null\)/);
 assert.match(html,/function arrival\(p\)/);
 assert.match(html,/Destination arrival: Juan rides in from LEFT/);
 assert.match(html,/animate\('arrival',-160,1,p\.complete,arrivalAnchor\.x\)/);
 assert.match(html,/function dismount\(p\)\{backgroundIndex=0;phase='dismounted';x=arrivalAnchor\.x-55;draw\(\);add\('Juan stapt direct over naar zijn wandelpose\. De patinette blijft geparkeerd op de aankomstplek\.'\);p\.complete\(\);\}/);
 assert.match(html,/phase==='idle'\|\|phase==='approach'\|\|phase==='dismounted'/);
 assert.match(html,/dismounted:'JUAN IS BACK ON FOOT · PATINETTE PARKED'/);
 assert.doesNotMatch(html,/playReverse|REVERSE BOARDING|COMPLETE DISMOUNT/);
});

test('all five transit stages advance only after crossing their configured exit edge',async()=>{
 const travel=await readFile(new URL('../js/scene/patinete-travel.js',import.meta.url),'utf8');
 const html=await readFile(new URL('../patinete-route-preview.html',import.meta.url),'utf8');
 for(const id of ['villena-street','villena-plaza','avenida-constitucion','campo','estadio-la-solana']) assert.ok(travel.includes("id:'"+id+"'"),`missing transit stage ${id}`);
 assert.match(html,/x\+=sign\*pxPerMs\*dt;\s*const exited=sign<0\?x< -180:x>W\+180;/);
 assert.match(html,/const nextStage=stages\[nextPhase-1\]/);
 assert.match(html,/Transit '\+phase\+'\/2 complete/);
});

test('destination arrival always enters from left and clamps at scooter parking anchor',async()=>{
 const html=await readFile(new URL('../patinete-route-preview.html',import.meta.url),'utf8');
 assert.match(html,/function startArrivalFromLeft\(\)\{startPhase\(stages\.length\+1,-180\)/);
 assert.match(html,/Destination approach: entering from LEFT/);
 assert.match(html,/x\+=Math\.sign\(delta\)\*Math\.min\(Math\.abs\(delta\),step\)/);
 assert.match(html,/Arrival: Juan has reached the temporary Outside Juan’s Garden scooter approach anchor/);
 assert.match(html,/const backgrounds=Array\.from\(\{length:4\}/);
});

test('flow preview uses canonical world data and the dedicated scooter arrival entry point',async()=>{
 const html=await readFile(new URL('../patinete-flow-preview.html',import.meta.url),'utf8');
 assert.match(html,/LSJSceneWorldIndex\.buildWorldRegistry\(sceneRegistry\)/);
 assert.match(html,/connection\.entryPointId==='patinete-arrival'/);
 assert.match(html,/arrivalAnchor=scene\.entryPoints\.find\(point=>point\.id==='patinete-arrival'\)/);
 assert.match(html,/animate\('arrival',-160,1,p\.complete,arrivalAnchor\.x\)/);
});


test('complete flow preview renders Juan during both transit scenery stages',async()=>{
 const html=await readFile(new URL('../patinete-flow-preview.html',import.meta.url),'utf8');
 assert.match(html,/if\(phase==='mounted'\|\|\['departure','transit','street','plaza','arrival'\]\.includes\(phase\)\)/);
 assert.match(html,/function transit\(p\)\{[\s\S]*?animate\('transit',start,direction,p\.complete\)/);
});
