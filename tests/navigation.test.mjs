import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const context={window:{}};
vm.runInNewContext(fs.readFileSync(new URL('../js/scene/scene-registry.js',import.meta.url),'utf8'),context);
vm.runInNewContext(fs.readFileSync(new URL('../js/scene/navigation.js',import.meta.url),'utf8'),context);
const {SceneNavigator}=context.window.LSJNavigation;
const scene={size:{width:200,height:200},walkable:[{points:[{x:0,y:0},{x:200,y:0},{x:200,y:200},{x:0,y:200}]}],obstacles:[{points:[{x:90,y:50},{x:110,y:50},{x:110,y:150},{x:90,y:150}]}]};

test('walkability uses the supplied actor-specific collision radius',()=>{
 const navigator=new SceneNavigator({cellSize:10,actorRadius:5});
 assert.equal(navigator.isWalkable(scene,{x:80,y:100},5),true);
 assert.equal(navigator.isWalkable(scene,{x:80,y:100},15),false);
});

test('A-star keeps the larger actor radius clear of obstacle edges',()=>{
 const navigator=new SceneNavigator({cellSize:10,actorRadius:5});
 const path=navigator.findPath(scene,{x:50,y:100},{x:150,y:100},{actorRadius:15});
 assert.ok(path.length>0);
 assert.ok(path.every(point=>navigator.isWalkable(scene,point,15)));
});
