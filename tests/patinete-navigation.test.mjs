import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const context={window:{}};
vm.runInNewContext(fs.readFileSync(new URL('../js/scene/patinete-navigation.js',import.meta.url),'utf8'),context);
const {buildNavigationModel}=context.window.LSJPatineteNavigation;
test('navigation model is dynamic and preserves authored map coordinates only',()=>{
 const model=buildNavigationModel({sourceLocation:{id:'here',name:'Here'},destinations:[
  {id:'a',name:'A',map:{x:22,y:40}},{id:'b',name:'B'},{id:'bad',name:'Bad',map:{x:'east',y:20}},null
 ],ridesRemaining:4});
 assert.equal(model.destinations.length,3);
 assert.equal(model.destinations[0].map.x,22);
 assert.equal(model.destinations[1].map,null);
 assert.equal(model.destinations[2].map,null);
 assert.equal(model.source.name,'Here');
 assert.equal(model.ridesRemaining,4);
});
test('navigation model safely handles no destinations and no fabricated map positions',()=>{
 const model=buildNavigationModel({destinations:[]});
 assert.equal(model.destinations.length,0);
 assert.equal(model.source,null);
 assert.equal(model.ridesRemaining,null);
});

test('City Rides header shows destinations only and never displays the current location',()=>{
 const source=fs.readFileSync(new URL('../js/scene/patinete-navigation.js',import.meta.url),'utf8');
 assert.match(source,/subtitle\.textContent='CHOOSE YOUR DESTINATION'/);
 assert.doesNotMatch(source,/CURRENT LOCATION/);
 assert.doesNotMatch(source,/this\.model\.source\?['"]CURRENT LOCATION/);
});
