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

test('patinette preview uses original full-height frames with the canonical foot anchor', async()=>{
 const html=await readFile(new URL('../patinete-preview.html',import.meta.url),'utf8');
 assert.match(html,/20261221-patinette-preview-v05-alpha-anchor/);
 assert.doesNotMatch(html,/685\/724/);
 assert.match(html,/animation\.draw\(ctx,\{centerX,footY:anchoredFootY,height\}\)/);
 assert.doesNotMatch(html,/visibleBounds=\[/);
 assert.doesNotMatch(html,/sourceX=0,sourceY=19/);
});

test('patinette preview anchors the visible wheel baseline instead of transparent canvas bottom', async()=>{
 const html=await readFile(new URL('../patinete-preview.html',import.meta.url),'utf8');
 assert.match(html,/20261221-patinette-preview-v05-alpha-anchor/);
 assert.match(html,/const anchoredFootY=footY\+\(434-425\)\*\(height\/434\)/);
 assert.match(html,/anchoredFootY=footY\+\(724-wheelBaselineY\)\*\(height\/724\)/);
 assert.match(html,/footY:anchoredFootY/);
});
