import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('game canvas uses smooth browser scaling and high-quality sprite resampling', async()=>{
 const html=await readFile(new URL('../index.html',import.meta.url),'utf8');
 assert.match(html,/canvas\{[^}]*image-rendering:auto/);
 assert.match(html,/ctx\.imageSmoothingEnabled=true/);
 assert.match(html,/ctx\.imageSmoothingQuality='high'/);
});
