import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const window={};vm.runInNewContext(fs.readFileSync(new URL('../js/scene/runtime-scene-actors.js',import.meta.url),'utf8'),{window});
class FakeImage{constructor(){this.complete=true;this.naturalWidth=100;this.naturalHeight=100;}}
const scene={id:'room',size:{width:960,height:540},depth:{npcScaleMultiplier:1},walkable:[{points:[{x:0,y:0},{x:960,y:0},{x:960,y:540},{x:0,y:540}]}],characters:[{id:'dog',enabled:true,spawn:{x:50,y:50,facing:'left'},roaming:{enabled:true,minPauseMs:100,maxPauseMs:100,minTravel:10,speed:2},sprite:{idle:'idle.png',walkFrames:['walk.png']},scale:{height:20}}]};
const registry={get:id=>id==='room'?scene:null};
const navigator={isWalkable:()=>true,findPath:(s,a,b)=>[{x:(a.x+b.x)/2,y:(a.y+b.y)/2},b]};
test('runtime actors load canonical spawns and sprite definitions',()=>{
 const actors=new window.LSJRuntimeSceneActors.RuntimeSceneActors({sceneRegistry:registry,assetUrl:p=>'/'+p,ImageCtor:FakeImage,random:()=>.9});
 assert.equal(actors.load('room')[0].x,50);assert.equal(actors.load('room')[0].idle.src,'/idle.png');
});
test('runtime actors move using canonical roaming settings and draw',()=>{
 const actors=new window.LSJRuntimeSceneActors.RuntimeSceneActors({sceneRegistry:registry,assetUrl:p=>'/'+p,ImageCtor:FakeImage,random:()=>.9});
 actors.update('room',1000,navigator);assert.equal(actors.load('room')[0].walking,true);
 const calls=[],ctx={save(){},restore(){},translate(){},scale(){},drawImage:(...a)=>calls.push(a)};
 actors.update('room',1010,navigator);actors.draw(ctx,'room',()=>1);assert.equal(calls.length,1);
 assert.equal(actors.hitTest('room',50,40,()=>1).id,'dog');
});
test('non-roaming actors remain at their canonical spawn',()=>{
 scene.characters[0].roaming.enabled=false;
 const actors=new window.LSJRuntimeSceneActors.RuntimeSceneActors({sceneRegistry:registry,assetUrl:p=>p,ImageCtor:FakeImage,random:()=>.9});
 actors.update('room',99999,navigator);assert.equal(actors.load('room')[0].x,50);
});

test('talking actors use the talk frames declared by the scene',()=>{
 scene.characters[0].sprite.talkFrames=['talk.png'];
 const actors=new window.LSJRuntimeSceneActors.RuntimeSceneActors({sceneRegistry:registry,assetUrl:p=>'/'+p,ImageCtor:FakeImage});
 assert.equal(actors.talk('room','dog',500),true);
 const calls=[],ctx={save(){},restore(){},translate(){},scale(){},drawImage:(...a)=>calls.push(a)};
 actors.draw(ctx,'room',()=>1,600);assert.equal(calls[0][0].src,'/talk.png');
});

test('runtime actor idle and talk animation timing comes from canonical sprite definitions',()=>{
 scene.characters[0].roaming.enabled=false;
 scene.characters[0].sprite.idleFrames=['idle-1.png','idle-2.png'];
 scene.characters[0].sprite.idleFrameMinMs=900;scene.characters[0].sprite.idleFrameMaxMs=900;
 scene.characters[0].sprite.talkFrames=['talk-1.png','talk-2.png'];scene.characters[0].sprite.frameMs=170;scene.characters[0].sprite.talkFrameMs=1500;scene.characters[0].sprite.talkDurationMs=1800;
 const actors=new window.LSJRuntimeSceneActors.RuntimeSceneActors({sceneRegistry:registry,assetUrl:p=>'/'+p,ImageCtor:FakeImage,random:()=>0});
 actors.update('room',1000,navigator);
 assert.equal(actors.load('room')[0].frame,0);
 actors.update('room',1900,navigator);
 const calls=[],ctx={save(){},restore(){},translate(){},scale(){},drawImage:(...a)=>calls.push(a)};
 actors.draw(ctx,'room',()=>1,1900);assert.equal(calls[0][0].src,'/idle-2.png');
 actors.talk('room','dog',2000);actors.update('room',2170,navigator);calls.length=0;actors.draw(ctx,'room',()=>1,2170);
 assert.equal(calls[0][0].src,'/talk-1.png');
 actors.update('room',3500,navigator);calls.length=0;actors.draw(ctx,'room',()=>1,3500);
 assert.equal(calls[0][0].src,'/talk-2.png');
 scene.characters[0].roaming.enabled=true;actors.update('room',4000,navigator);assert.equal(actors.load('room')[0].walking,true);
});
test('runtime actor scale multiplier is read from canonical character scale',()=>{
 scene.characters[0].roaming.enabled=false;scene.characters[0].scale.multiplier=1.5;
 const actors=new window.LSJRuntimeSceneActors.RuntimeSceneActors({sceneRegistry:registry,assetUrl:p=>'/'+p,ImageCtor:FakeImage});
 const calls=[],ctx={save(){},restore(){},translate(){},scale(){},drawImage:(...a)=>calls.push(a)};
 actors.draw(ctx,'room',()=>1);
 assert.equal(calls[0][3],30);
});

test('runtime roaming samples canonical walkable polygons and enforces minimum travel',()=>{
 const walkScene={id:'yard',size:{width:100,height:100},walkable:[{points:[{x:10,y:10},{x:90,y:10},{x:90,y:90},{x:10,y:90}]}],characters:[{id:'dog',enabled:true,spawn:{x:50,y:50,facing:'right'},roaming:{enabled:true,minPauseMs:500,maxPauseMs:700,minTravel:30,speed:2},sprite:{idle:'idle.png',walkFrames:['walk.png'],frameMs:100},scale:{height:20}}]};
 const nav={isWalkable:(scene,p)=>p.x>=10&&p.x<=90&&p.y>=10&&p.y<=90,findPath:(scene,a,b)=>[{x:(a.x+b.x)/2,y:(a.y+b.y)/2},b]};
 const actors=new window.LSJRuntimeSceneActors.RuntimeSceneActors({sceneRegistry:{get:id=>id==='yard'?walkScene:null},assetUrl:p=>p,ImageCtor:FakeImage,random:()=>.9});
 actors.update('yard',1000,nav);
 const actor=actors.load('yard')[0];
 assert.equal(actor.walking,true);
 assert.ok(actor.path.length>1);
 assert.ok(actor.facing==='left'||actor.facing==='right');
});


test('roaming actors pass their authored collision radius to navigation',()=>{
 scene.characters[0].roaming.enabled=true;
 scene.characters[0].roaming.collisionRadius=23;
 let checkedRadius=null,pathOptions=null;
 const nav={isWalkable:(s,p,r)=>{checkedRadius=r;return true;},findPath:(s,a,b,options)=>{pathOptions=options;return [{x:(a.x+b.x)/2,y:(a.y+b.y)/2},b];}};
 const actors=new window.LSJRuntimeSceneActors.RuntimeSceneActors({sceneRegistry:registry,assetUrl:p=>p,ImageCtor:FakeImage,random:()=>.9});
 actors.update('room',1000,nav);
 assert.equal(checkedRadius,23);
 assert.equal(pathOptions.actorRadius,23);
});

test('NPC interaction points keep a comfortable conversation distance',()=>{
 scene.characters[0].roaming.enabled=false;
 const actors=new window.LSJRuntimeSceneActors.RuntimeSceneActors({sceneRegistry:registry,assetUrl:p=>'/'+p,ImageCtor:FakeImage});
 const hit=actors.hitTest('room',50,40,()=>1);
 assert.deepEqual(Array.from(hit.interactionPoints,p=>p.x),[-40,140]);
 assert.deepEqual(Array.from(hit.interactionPoints,p=>p.y),[50,50]);
 scene.characters[0].roaming.enabled=true;
});

test('NPCs can override default conversation approach points with authored side positions',()=>{
 const begonaScene={id:'begona-test',size:{width:960,height:540},depth:{npcScaleMultiplier:1},characters:[{id:'begona',enabled:true,spawn:{x:735,y:395,facing:'left'},interactionPoints:[{x:665,y:410},{x:805,y:410}],roaming:{enabled:false},sprite:{idle:'begona.png'},scale:{height:260}}]};
 const actors=new window.LSJRuntimeSceneActors.RuntimeSceneActors({sceneRegistry:{get:id=>id==='begona-test'?begonaScene:null},assetUrl:p=>'/'+p,ImageCtor:FakeImage});
 const hit=actors.hitTest('begona-test',735,300,()=>1);
 assert.deepEqual(Array.from(hit.interactionPoints,p=>p.x),[665,805]);
 assert.deepEqual(Array.from(hit.interactionPoints,p=>p.y),[410,410]);
 assert.ok(hit.interactionPoints.every(point=>Math.abs(point.x-735)<90),'authored approach points bring Juan closer while keeping him to either side');
});
 scene.characters[0].roaming.enabled=false;
 const actors=new window.LSJRuntimeSceneActors.RuntimeSceneActors({sceneRegistry:registry,assetUrl:p=>'/'+p,ImageCtor:FakeImage});
 const hit=actors.hitTest('room',50,40,()=>1);
 assert.deepEqual(Array.from(hit.interactionPoints,p=>p.x),[-40,140]);
 assert.deepEqual(Array.from(hit.interactionPoints,p=>p.y),[50,50]);
 scene.characters[0].roaming.enabled=true;
});


test('MariCarmen can switch to her prepared glamour walk cycle',()=>{
 const glamourScene={id:'garden',size:{width:960,height:540},depth:{npcScaleMultiplier:1},walkable:[{points:[{x:0,y:0},{x:960,y:0},{x:960,y:540},{x:0,y:540}]}],characters:[{id:'maricarmen',enabled:true,spawn:{x:430,y:390,facing:'right'},roaming:{enabled:false},sprite:{idle:'garden-idle.png',idleFrames:['garden-01.png'],glamourIdle:'glamour-idle.png',glamourWalkFrames:{right:['glamour-r1.png','glamour-r2.png'],left:['glamour-l1.png','glamour-l2.png']}},scale:{height:246}}]};
 const actors=new window.LSJRuntimeSceneActors.RuntimeSceneActors({sceneRegistry:{get:id=>id==='garden'?glamourScene:null},assetUrl:p=>'/'+p,ImageCtor:FakeImage});
 assert.equal(actors.glamourWalk('garden','maricarmen',1000,760),true);
 const actor=actors.load('garden')[0];assert.equal(actor.walking,true);assert.equal(actor.idle.src,'/glamour-idle.png');
 const calls=[],ctx={save(){},restore(){},translate(){},scale(){},drawImage:(...a)=>calls.push(a)};
 actors.update('garden',1010,navigator);actors.drawDepthSorted(ctx,'garden',()=>1,1010,null,null,null);
 assert.ok(calls[0][0].src.startsWith('/glamour-r'));
 actors.update('garden',200000,navigator);assert.equal(actor.walking,false);
});

test('walk-off actors leave the screen without being snapped back onto the walkable floor',()=>{
 const walkOffScene={id:'yard',size:{width:960,height:540},depth:{npcScaleMultiplier:1},walkable:[{points:[{x:0,y:0},{x:960,y:0},{x:960,y:540},{x:0,y:540}]}],characters:[{id:'sergio',enabled:true,spawn:{x:950,y:400,facing:'right'},roaming:{enabled:false},sprite:{idle:'sergio-idle.png',walkFrames:['sergio-walk.png'],frameMs:100},scale:{height:20}}]};
 let nearestWalkableCalls=0;
 const nav={actorRadius:12,isWalkable:(s,p)=>p.x<=960,findNearestWalkable:()=>{nearestWalkableCalls++;return {x:950,y:400};}};
 const actors=new window.LSJRuntimeSceneActors.RuntimeSceneActors({sceneRegistry:{get:id=>id==='yard'?walkOffScene:null},assetUrl:p=>'/'+p,ImageCtor:FakeImage});
 const actor=actors.load('yard')[0];
 assert.equal(actors.walkOff('yard','sergio',1000),true);
 for(let frame=1;frame<=8&&!actor.hidden;frame++)actors.update('yard',1000+frame*180,nav);
 assert.equal(nearestWalkableCalls,0,'walk-off must bypass walkable-floor correction');
 assert.ok(actor.x>960,'Sergio must travel beyond the right edge');
 assert.equal(actor.hidden,true,'Sergio must become hidden once his sprite clears the screen');
 assert.equal(actor.walkingOff,false);
 assert.equal(actor.walking,false);
 const calls=[],ctx={save(){},restore(){},translate(){},scale(){},drawImage:(...a)=>calls.push(a)};
 actors.draw(ctx,'yard',()=>1,3000);
 assert.equal(calls.length,0,'a departed actor must no longer render');
 assert.equal(actors.hitTest('yard',actor.x,actor.y-5,()=>1),null,'a departed actor must no longer be interactive');
});

test('shared actor pause stops roaming and resumes with an authored idle delay',()=>{
 const actors=new window.LSJRuntimeSceneActors.RuntimeSceneActors({sceneRegistry:registry,assetUrl:p=>p,ImageCtor:FakeImage,random:()=>.9});
 const actor=actors.load('room')[0];actor.walking=true;actor.path=[{x:90,y:90}];
 assert.equal(actors.setPaused('room','dog',true,1000),true);assert.equal(actor.walking,false);assert.equal(actor.paused,true);
 actors.update('room',99999,navigator);assert.equal(actor.x,50);
 assert.equal(actors.setPaused('room','dog',false,2000),true);assert.equal(actor.paused,false);assert.equal(actor.nextAt,2000+(actor.def.roaming?.minPauseMs||1800));
});

test('actor filter lets Scene Lab use the shared renderer without duplicating specialized preview actors',()=>{
 const actors=new window.LSJRuntimeSceneActors.RuntimeSceneActors({sceneRegistry:{get:id=>id==='room'?{...scene,characters:[...scene.characters,{id:'jose',enabled:true,spawn:{x:430,y:415},sprite:{idle:'jose.png'}}]}:null},assetUrl:p=>'/'+p,ImageCtor:FakeImage,actorFilter:def=>def.id==='jose'});
 assert.deepEqual(Array.from(actors.load('room'),a=>a.def.id),['jose']);
});

test('shared renderer composites an approved idle-head crop over each walking body frame',()=>{
 const overlayScene={id:'overlay',size:{width:960,height:540},depth:{npcScaleMultiplier:1},characters:[{id:'jose',enabled:true,spawn:{x:100,y:100,facing:'right'},roaming:{enabled:false},sprite:{idle:'approved-idle.png',walkFrames:['walk-body.png'],headOverlay:{source:'idle',sourceRect:{x:10,y:12,width:30,height:40},destRect:{x:20,y:8,width:30,height:40}}},scale:{height:100}}]};
 const actors=new window.LSJRuntimeSceneActors.RuntimeSceneActors({sceneRegistry:{get:id=>id==='overlay'?overlayScene:null},assetUrl:p=>'/'+p,ImageCtor:FakeImage});
 const actor=actors.load('overlay')[0];actor.walking=true;
 const calls=[],ctx={save(){},restore(){},translate(){},scale(){},drawImage:(...args)=>calls.push(args)};
 actors.draw(ctx,'overlay',()=>1);
 assert.equal(calls.length,2,'body frame followed by approved idle-head overlay');
 assert.equal(calls[0][0].src,'/walk-body.png');
 assert.equal(calls[1][0].src,'/approved-idle.png');
 assert.deepEqual(Array.from(calls[1].slice(1,5)),[10,12,30,40]);
});

test('MariCarmen gardening cycle pauses three seconds on the standing frame then resumes',()=>{
 const garden={id:'garden-pause',size:{width:960,height:540},depth:{npcScaleMultiplier:1},walkable:[{points:[{x:0,y:0},{x:960,y:0},{x:960,y:540},{x:0,y:540}]}],characters:[{id:'maricarmen',enabled:true,spawn:{x:430,y:390},roaming:{enabled:false},sprite:{idle:'garden-01.png',idleFrames:Array.from({length:10},(_,i)=>'garden-'+(i+1)+'.png'),frameMs:180,gardeningPauseFrame:5,gardeningPauseMs:3000},scale:{height:246}}]};
 const actors=new window.LSJRuntimeSceneActors.RuntimeSceneActors({sceneRegistry:{get:id=>id==='garden-pause'?garden:null},assetUrl:p=>'/'+p,ImageCtor:FakeImage});
 const actor=actors.load('garden-pause')[0];
 actors.update('garden-pause',1000,navigator);
 actor.frame=3;actor.nextIdleFrameAt=1001;
 actors.update('garden-pause',1001,navigator);
 assert.equal(actor.frame,4,'standing pose is frame five');
 assert.equal(actor.nextIdleFrameAt,4001,'standing pose is held for three seconds');
 actors.update('garden-pause',4000,navigator);
 assert.equal(actor.frame,4,'standing pose remains visible before timeout');
 actors.update('garden-pause',4001,navigator);
 assert.equal(actor.frame,5,'watering animation resumes on the next frame');
});


test('José-style idle sprite flips facing on its configured three-second interval',()=>{
 const idleScene={id:'ferri',size:{width:960,height:540},depth:{npcScaleMultiplier:1},walkable:[{points:[{x:0,y:405},{x:960,y:405},{x:960,y:540},{x:0,y:540}]}],characters:[{id:'jose',enabled:true,spawn:{x:430,y:415,facing:'right'},roaming:{enabled:false},sprite:{idle:'jose-idle.png',idleFacingIntervalMs:3000},scale:{height:260}}]};
 const actors=new window.LSJRuntimeSceneActors.RuntimeSceneActors({sceneRegistry:{get:id=>id==='ferri'?idleScene:null},assetUrl:p=>'/'+p,ImageCtor:FakeImage});
 const actor=actors.load('ferri')[0];
 actors.update('ferri',1000,navigator);assert.equal(actor.facing,'right');
 actors.update('ferri',3999,navigator);assert.equal(actor.facing,'right');
 actors.update('ferri',4000,navigator);assert.equal(actor.facing,'left');
 actors.update('ferri',7000,navigator);assert.equal(actor.facing,'right');
});

test('scripted NPC round trip walks to storage, waits five seconds, and returns to its spawn',()=>{
 const ferri={id:'ferri',size:{width:960,height:540},depth:{npcScaleMultiplier:1},walkable:[{points:[{x:0,y:405},{x:960,y:405},{x:960,y:540},{x:0,y:540}]}],characters:[{id:'jose',enabled:true,spawn:{x:430,y:415,facing:'right'},roaming:{enabled:false},sprite:{idle:'jose-idle.png',walkFrames:['walk-1.png','walk-2.png'],frameMs:180,scriptedWalkSpeed:2.8},scale:{height:260},clip:{x:215,y:0,width:430,height:265}}]};
 const nav={actorRadius:12,isWalkable:()=>true,findNearestWalkable:()=>({x:430,y:415})};
 const actors=new window.LSJRuntimeSceneActors.RuntimeSceneActors({sceneRegistry:{get:id=>id==='ferri'?ferri:null},assetUrl:p=>'/'+p,ImageCtor:FakeImage});
 const actor=actors.load('ferri')[0];
 assert.equal(actors.roundTrip('ferri','jose',1000,{x:700,y:425},5000),true);
 assert.equal(actor.walking,true);
 let now=1000;
 for(let i=0;i<120&&actor.scriptedSequence?.phase==='outbound';i++){now+=16;actors.update('ferri',now,nav);}
 assert.equal(actor.scriptedSequence.phase,'wait');
 assert.equal(actor.x,700);assert.equal(actor.y,425);
 const waitUntil=actor.scriptedSequence.waitUntil;
 actors.update('ferri',waitUntil-1,nav);assert.equal(actor.scriptedSequence.phase,'wait');
 actors.update('ferri',waitUntil,nav);assert.equal(actor.scriptedSequence.phase,'return');now=waitUntil;
 for(let i=0;i<120&&actor.scriptedSequence;i++){now+=16;actors.update('ferri',now,nav);}
 assert.equal(actor.scriptedSequence,null);
 assert.equal(actor.walking,false);
 assert.equal(actor.x,430);assert.equal(actor.y,415);
});

test('scripted NPC stockroom routes are not cancelled by ordinary walkability correction',()=>{
 const scriptedScene={id:'scripted',size:{width:960,height:540},walkable:[{points:[{x:0,y:405},{x:960,y:405},{x:960,y:540},{x:0,y:540}]}],obstacles:[{points:[{x:200,y:260},{x:650,y:260},{x:650,y:410},{x:200,y:410}]}],characters:[{id:'jose',enabled:true,spawn:{x:430,y:415,facing:'right'},roaming:{enabled:false},sprite:{idle:'jose-idle.png',walkFrames:['jose-walk.png'],frameMs:100,scriptedWalkSpeed:2.8},scale:{height:260}}]};
 const actors=new window.LSJRuntimeSceneActors.RuntimeSceneActors({sceneRegistry:{get:id=>id==='scripted'?scriptedScene:null},assetUrl:p=>p,ImageCtor:FakeImage});
 const blockedNavigator={actorRadius:16,isWalkable:()=>false,findNearestWalkable:()=>null};
 assert.equal(actors.roundTrip('scripted','jose',1000,{waypoints:[{x:535,y:415},{x:680,y:415},{x:1000,y:415}],hideDuringWait:true},5000),true);
 const actor=actors.load('scripted')[0];
 actors.update('scripted',1100,blockedNavigator);
 assert.ok(actor.x>430,'José should keep moving along his authored scripted route');
 assert.equal(actor.scriptedSequence.phase,'outbound');
 assert.equal(actor.walking,true);
});

test('scripted NPC routes invoke arrival callbacks before the return leg',()=>{
 const callbackScene={id:'callback',size:{width:960,height:540},walkable:[{points:[{x:0,y:0},{x:960,y:0},{x:960,y:540},{x:0,y:540}]}],characters:[{id:'jose',enabled:true,spawn:{x:50,y:50,facing:'right'},roaming:{enabled:false},sprite:{idle:'idle.png',walkFrames:['walk.png'],scriptedWalkSpeed:10},scale:{height:20}}]};
 const actors=new window.LSJRuntimeSceneActors.RuntimeSceneActors({sceneRegistry:{get:id=>id==='callback'?callbackScene:null},assetUrl:p=>p,ImageCtor:FakeImage});
 let arrived=false;
 assert.equal(actors.roundTrip('callback','jose',0,{waypoints:[{x:70,y:50}],hideDuringWait:false},0,null,()=>{arrived=true}),true);
 for(let now=100;now<1000&&!arrived;now+=100)actors.update('callback',now,navigator);
 assert.equal(arrived,true);
 assert.equal(actors.load('callback')[0].scriptedSequence.phase,'wait');
});

test('scene actor preload resolves only after its complete sprite set is ready',async()=>{
 const actors=new window.LSJRuntimeSceneActors.RuntimeSceneActors({sceneRegistry:registry,assetUrl:p=>'/'+p,ImageCtor:FakeImage});
 const loaded=await actors.preload('room');
 assert.equal(loaded.length,1);
 assert.equal(loaded[0].idle.complete,true);
 assert.equal(loaded[0].walk[0].naturalWidth,100);
});

test('José uses an expanded clip only while walking to and from the Ferri stockroom',()=>{
 const scene={id:'ferri-interior',size:{width:960,height:540},characters:[{id:'jose',enabled:true,spawn:{x:430,y:415},sprite:{idle:'idle.png',walkFrames:['walk.png']},clip:{x:215,y:0,width:430,height:265},scriptedClip:{x:215,y:0,width:550,height:420},scale:{height:260}}]};
 const actors=new window.LSJRuntimeSceneActors.RuntimeSceneActors({sceneRegistry:{get:id=>id==='ferri-interior'?scene:null},assetUrl:p=>p,ImageCtor:FakeImage});
 const actor=actors.load('ferri-interior')[0];
 assert.equal(actor.def.clip.width,430,'normal standing clip keeps José behind the counter');
 assert.equal(actor.def.scriptedClip.width,550,'scripted clip extends past the calendar to the stockroom doorway');
 assert.equal(actor.def.scriptedClip.height,420,'scripted clip includes his full body while walking');
 actors.roundTrip('ferri-interior','jose',0,{waypoints:[{x:535,y:405},{x:590,y:405},{x:680,y:405},{x:710,y:365}],hideDuringWait:true},1000);
 assert.ok(actor.scriptedSequence);
});

test('shared actor runtime can reset an actor after a Scene Lab test sequence',()=>{
 const actors=new window.LSJRuntimeSceneActors.RuntimeSceneActors({sceneRegistry:registry,assetUrl:p=>'/'+p,ImageCtor:FakeImage});
 const actor=actors.load('room')[0];actor.x=88;actor.y=91;actor.hidden=true;actor.walkingOff=true;actor.talkUntil=4000;
 assert.equal(actors.reset('room','dog'),1);
 assert.equal(actor.x,50);assert.equal(actor.y,50);assert.equal(actor.hidden,false);assert.equal(actor.walkingOff,false);assert.equal(actor.talkUntil,0);
});
test('shared actor runtime draws one actor using its canonical sprite and scale',()=>{
 const actors=new window.LSJRuntimeSceneActors.RuntimeSceneActors({sceneRegistry:registry,assetUrl:p=>'/'+p,ImageCtor:FakeImage});
 const calls=[],ctx={save(){},restore(){},translate(){},scale(){},drawImage:(...args)=>calls.push(args)};
 assert.equal(actors.drawActor(ctx,'room','dog',()=>1,0),true);
 assert.equal(calls.length,1);assert.equal(calls[0][0].src,actors.load('room')[0].idleFrames[0].src);assert.equal(calls[0][3],20*(scene.characters[0].scale.multiplier||1));
 assert.equal(actors.drawActor(ctx,'room','missing',()=>1,0),false);
});

test('one-way scripted walks stop at destination and preserve authored hidden actors',()=>{
 const exterior={...scene,id:'exterior',characters:[{id:'begona',enabled:true,hidden:true,spawn:{x:50,y:50,facing:'left'},roaming:{enabled:false},sprite:{idle:'idle.png',walkFrames:['walk.png'],frameMs:170},scale:{height:20}}]};
 const scenes=new Map([['room',scene],['exterior',exterior]]);
 const actors=new window.LSJRuntimeSceneActors.RuntimeSceneActors({sceneRegistry:{get:id=>scenes.get(id)||null},assetUrl:p=>'/'+p,ImageCtor:FakeImage});
 const npc=actors.load('exterior')[0];assert.equal(npc.hidden,true);
 let completed=false;
 assert.equal(actors.walkTo('exterior','begona',0,[{x:60,y:50}],()=>{completed=true;}),false);
 assert.equal(actors.setPosition('exterior','begona',{x:50,y:50,facing:'right'},0),true);
 assert.equal(actors.walkTo('exterior','begona',0,[{x:60,y:50}],()=>{completed=true;}),true);
 for(let now=20;now<2000&&!completed;now+=20)actors.update('exterior',now,navigator);
 assert.equal(completed,true);assert.equal(npc.x,60);assert.equal(npc.walking,false);assert.equal(npc.scriptedSequence,null);
 actors.reset('exterior','begona');assert.equal(npc.hidden,true);
});

test('authored NPC scale override is identical in direct preview, depth-sorted gameplay and hit testing',()=>{
 const scaleScene={id:'scale-sync',size:{width:960,height:540},depth:{npcScaleMultiplier:.55},characters:[{id:'begona',enabled:true,spawn:{x:200,y:200,facing:'left'},roaming:{enabled:false},sprite:{idle:'begona.png'},scale:{height:260,useSceneNpcScale:false}}]};
 const actors=new window.LSJRuntimeSceneActors.RuntimeSceneActors({sceneRegistry:{get:id=>id==='scale-sync'?scaleScene:null},assetUrl:p=>'/'+p,ImageCtor:FakeImage});
 const ctxFactory=()=>{const calls=[];return {calls,ctx:{save(){},restore(){},translate(){},scale(){},beginPath(){},rect(){},clip(){},drawImage:(...args)=>calls.push(args)}}};
 const preview=ctxFactory();actors.drawActor(preview.ctx,'scale-sync','begona',()=>.82,0);
 const gameplay=ctxFactory();actors.drawDepthSorted(gameplay.ctx,'scale-sync',()=>.82,0,null,null,null);
 assert.equal(preview.calls.length,1);assert.equal(gameplay.calls.length,1);
 assert.equal(preview.calls[0][4],gameplay.calls[0][4],'Scene Lab and Production must render the same actor height');
 assert.equal(preview.calls[0][4],260*.82,'explicit NPC scale override must bypass the scene multiplier');
 assert.equal(actors.hitTest('scale-sync',200,200-100,()=>.82)?.id,'begona','hit target must use the same rendered scale');
});

test('production depth sorting and Scene Lab actor rendering share identical NPC placement and scale math',()=>{
 const parityScene={id:'parity',size:{width:960,height:540},depth:{npcScaleMultiplier:1.15,scaleByFootY:[{y:0,scale:.8},{y:540,scale:1.1}]},characters:[{id:'begona',enabled:true,spawn:{x:420,y:410,facing:'left'},roaming:{enabled:false},sprite:{idle:'begona-idle.png'},scale:{height:260,multiplier:1.05}}]};
 const actors=new window.LSJRuntimeSceneActors.RuntimeSceneActors({sceneRegistry:{get:id=>id==='parity'?parityScene:null},assetUrl:p=>'/'+p,ImageCtor:FakeImage});
 const makeContext=()=>{const calls=[];return {calls,ctx:{save(){},restore(){},translate(){},scale(){},drawImage:(...args)=>calls.push(args)}}};
 const lab=makeContext(),game=makeContext();
 actors.drawActor(lab.ctx,'parity','begona',footY=>.9,1000);
 actors.drawDepthSorted(game.ctx,'parity',footY=>.9,1000,null,null,null);
 assert.equal(lab.calls.length,game.calls.length);
 assert.deepEqual(Array.from(game.calls[0].slice(1)),Array.from(lab.calls[0].slice(1)));
 assert.equal(game.calls[0][0].src,lab.calls[0][0].src);
});

test('runtime actor does not snap back to walkable floor while Scene Lab placement drag is active',()=>{
 const actors=new window.LSJRuntimeSceneActors.RuntimeSceneActors({sceneRegistry:registry,assetUrl:p=>p,ImageCtor:FakeImage});
 scene.characters[0].roaming.enabled=false;
 const actor=actors.load('room')[0];actor.x=420;actor.y=180;actor.placementEditing=true;
 const nav={isWalkable:(s,p)=>p.y>=300,findNearestWalkable:()=>({x:420,y:320})};
 actors.update('room',1000,nav);
 assert.equal(actor.x,420);assert.equal(actor.y,180);
 actor.placementEditing=false;actors.update('room',1016,nav);
 assert.equal(actor.x,420);assert.equal(actor.y,180);
 scene.characters[0].roaming.enabled=true;
});
