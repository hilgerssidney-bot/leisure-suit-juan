import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('patinette preview remains isolated and uses canonical scene and ride assets', async()=>{
 const html=await readFile(new URL('../patinete-preview.html',import.meta.url),'utf8');
 assert.match(html,/outside-juans-garden/);
 assert.match(html,/scene\.scooter/);
 assert.match(html,/CANONICAL_FRAME_PATHS/);
 assert.match(html,/js\/scene\/patinete-ride-animation\.js/);
 assert.match(html,/does not activate scooter travel/);
 assert.match(html,/player saves/);
 assert.match(html,/Face left/);
});

test('patinette preview compensates scale against the scooter deck ground anchor', async()=>{
 const html=await readFile(new URL('../patinete-preview.html',import.meta.url),'utf8');
 assert.match(html,/const visualFootY=footY\+height\*0\.055/);
 assert.match(html,/transparent lower margin/);
 assert.match(html,/20261220-patinette-preview-v2/);
});

test('patinette preview crops each frame to its measured visible alpha bounds', async()=>{
 const html=await readFile(new URL('../patinete-preview.html',import.meta.url),'utf8');
 assert.match(html,/visibleBounds=\[/);
 assert.match(html,/animation\.getFrameIndex\(\)/);
 assert.match(html,/ctx\.drawImage\(image,left,top,right-left,bottom-top/);
 assert.match(html,/footY-cropHeight/);
 assert.match(html,/20261220-patinette-preview-v3/);
});

test('patinette preview uses one fixed crop and ignores stray alpha below the wheel baseline', async()=>{
 const html=await readFile(new URL('../patinete-preview.html',import.meta.url),'utf8');
 assert.match(html,/sourceX=0,sourceY=19,sourceWidth=272,sourceHeight=581/);
 assert.match(html,/source row ~600/);
 assert.doesNotMatch(html,/visibleBounds=\[/);
 assert.match(html,/20261220-patinette-preview-v4/);
});
