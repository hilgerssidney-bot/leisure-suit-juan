import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const context={window:{},Image:class{}};
vm.runInNewContext(fs.readFileSync(new URL('../js/scene/patinete-ride-animation.js',import.meta.url),'utf8'),context);
const {RideAnimation,CANONICAL_FRAME_PATHS,DEFAULT_FRAME_DURATION_MS}=context.window.LSJPatineteRideAnimation;

function imageFactory(){
  const images=[];
  return {images,create(){const image={complete:true,naturalWidth:272,naturalHeight:724,src:''};images.push(image);return image;}};
}

test('canonical ride adapter loads the eight approved patinete frame paths in order',()=>{
  const factory=imageFactory();
  const animation=new RideAnimation({imageFactory:()=>factory.create()});
  assert.equal(CANONICAL_FRAME_PATHS.length,8);
  assert.equal(factory.images.length,8);
  assert.equal(factory.images[0].src,'assets/patinette/juan-patinete-ride-01.png');
  assert.equal(factory.images[7].src,'assets/patinette/juan-patinete-ride-08.png');
  assert.equal(DEFAULT_FRAME_DURATION_MS,100);
});

test('ride cycle advances by elapsed time, loops, and preserves fractional frame time',()=>{
  const animation=new RideAnimation({imageFactory:()=>imageFactory().create(),frameDurationMs:100});
  assert.equal(animation.update(250),2);
  assert.equal(animation.update(650),1);
  assert.equal(animation.update(50),1);
  assert.equal(animation.reset(),0);
});

test('draw keeps the transparent source aspect ratio and anchors the feet',()=>{
  const animation=new RideAnimation({imageFactory:()=>imageFactory().create()});
  let args;
  const drawn=animation.draw({drawImage:(...values)=>{args=values;}},{centerX:400,footY:500,height:362});
  assert.equal(drawn,true);
  const scaledHeight=362*.9,width=scaledHeight*272/724;
  assert.ok(Math.abs(args[1]-(400-width/2))<1e-9);
  assert.ok(Math.abs(args[2]-(500-scaledHeight))<1e-9);
  assert.ok(Math.abs(args[3]-width)<1e-9);
  assert.equal(args[4],scaledHeight);
});

test('draw safely skips frames that have not loaded yet',()=>{
  const animation=new RideAnimation({imageFactory:()=>({complete:false,naturalWidth:0,naturalHeight:0})});
  assert.equal(animation.getReadyFrameCount(),0);
  assert.equal(animation.draw({drawImage(){}},{centerX:10,footY:20,height:30}),false);
});

test('invalid frame sets, timing and update deltas are rejected',()=>{
  assert.throws(()=>new RideAnimation({frames:['only-one.png']}),/Exactly eight/);
  assert.throws(()=>new RideAnimation({frameDurationMs:0}),/positive number/);
  const animation=new RideAnimation({imageFactory:()=>imageFactory().create()});
  assert.throws(()=>animation.update(-1),/non-negative/);
});
