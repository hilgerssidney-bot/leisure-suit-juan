/* Canonical authored scene definitions. Coordinates use the logical 960x540 canvas. */
(function(root){
  const poly=(id,points)=>({id,points});
  const rect=(id,name,x,y,w,h,look,verbs=["LOOK"],extra={})=>({id,name,bounds:{x,y,width:w,height:h},look,verbs,...extra});
  root.LSJSceneData=[
    {
      id:"bedroom",name:"Villena bedroom",size:{width:960,height:540},worldLocation:{id:"villena-bedroom",name:"Juan’s Bedroom",environment:"indoor",scooterAccess:false},
      background:{src:"assets/scenes/scene-01-bedroom/SC01_Bedroom_Base.png"},
      maps:{bump:"assets/scenes/scene-01-bedroom/SC01_Bump_Normal_Map.png",walkable:"assets/scenes/scene-01-bedroom/SC01_Walkable_Mask.png",depth:"assets/scenes/scene-01-bedroom/SC01_Depth_Map.png",hotspotIds:"assets/scenes/scene-01-bedroom/SC01_Hotspot_ID_Map.png"},
      walkable:[poly("bedroom-floor-and-rug",[{x:0,y:445},{x:125,y:445},{x:250,y:445},{x:275,y:405},{x:735,y:405},{x:785,y:430},{x:805,y:450},{x:805,y:540},{x:0,y:540}])],
      obstacles:[
        poly("bed-and-bedside-cabinet",[{x:0,y:180},{x:420,y:180},{x:420,y:450},{x:0,y:450}]),
        poly("dresser",[{x:465,y:205},{x:700,y:205},{x:700,y:365},{x:465,y:365}]),
        poly("wardrobe",[{x:650,y:20},{x:830,y:20},{x:830,y:365},{x:650,y:365}]),
        poly("bedroom-door",[{x:845,y:35},{x:960,y:35},{x:960,y:370},{x:845,y:370}]),
        poly("chair",[{x:805,y:335},{x:960,y:335},{x:960,y:540},{x:805,y:540}])
      ],
      characters:[
        {id:"bobi",name:"Bóbi",enabled:true,spawn:{x:610,y:485,facing:"left"},roaming:{enabled:true,minPauseMs:1100,maxPauseMs:3600,minTravel:55,speed:1.65,collisionRadius:9},sprite:{idle:"assets/characters/bobi/bobi-idle.png",walkFrames:Array.from({length:6},(_,i)=>"assets/characters/bobi/bobi-walk-0"+(i+1)+".png"),portrait:"assets/characters/bobi/bobi-speaker-portrait-v2.png"},scale:{height:104}},
        {id:"nigel",name:"Nigel",enabled:true,spawn:{x:690,y:500,facing:"left"},roaming:{enabled:true,minPauseMs:2600,maxPauseMs:6200,minTravel:40,speed:1.05,collisionRadius:13},sprite:{idle:"assets/characters/nigel/nigel-idle-01.png",walkFrames:Array.from({length:6},(_,i)=>"assets/characters/nigel/nigel-walk-0"+(i+1)+".png"),portrait:"assets/characters/nigel/nigel-speaker-portrait.png"},scale:{height:64}}
      ],
      entryPoints:[{id:"start",x:500,y:500,facing:"up"}],
      objects:[
        {id:"bedside-table",name:"Bedside table",anchor:{x:900,y:420},interactionPoints:[{x:820,y:460},{x:820,y:495}],layer:"characters",verbs:["LOOK","USE","OPEN","PICK UP"]},
        {id:"bedroom-door",name:"Bedroom door",anchor:{x:40,y:350},interactionPoints:[{x:115,y:425},{x:115,y:490}],layer:"background",verbs:["LOOK","USE","OPEN","CLOSE"]},
        {id:"window",name:"Window",anchor:{x:240,y:220},interactionPoints:[{x:280,y:390},{x:330,y:410}],layer:"background",verbs:["LOOK","OPEN","CLOSE"]},
        {id:"dresser",name:"Dresser",anchor:{x:485,y:360},interactionPoints:[{x:320,y:430},{x:650,y:430}],layer:"characters",verbs:["LOOK","OPEN","CLOSE","USE"]}
      ],
      hotspots:[
        rect("bed","Bed",0,175,420,285,"A broad wooden bed with crisp white pillows and a deep blue cover. The mattress looks far too inviting."),
        rect("bedside-table-hotspot","Bedside table",0,270,125,195,"A compact bedside cabinet. Its drawers have old brass pulls.",["LOOK","OPEN","CLOSE","USE","PICK UP"],{stateKey:"drawer",approach:[{x:185,y:470},{x:190,y:505}]}),
        rect("bedside-drawer","Bedside drawer",8,365,105,75,"A brass-handled bedside drawer. Something small could easily be tucked inside.",["LOOK","OPEN","CLOSE","USE","PICK UP","PULL"],{stateKey:"drawer",approach:[{x:185,y:470},{x:190,y:505}],actions:{OPEN:"open-bedside-drawer",PULL:"open-bedside-drawer"}}),
        rect("window","Window",237,32,178,215,"The blue shutters frame the unmistakable castle of Villena. Sunlight pours into the room.",["LOOK","OPEN","CLOSE"],{stateKey:"window",approach:[{x:440,y:425},{x:450,y:425}]}),
        rect("balcony-shutters","Balcony shutters",185,18,285,245,"Blue wooden shutters stand open against the bright morning sky.",["LOOK","OPEN","CLOSE"],{regions:[{x:185,y:18,width:52,height:230},{x:415,y:18,width:55,height:230}],stateKey:"shutters",approach:[{x:440,y:425},{x:450,y:425}]}),
        rect("dresser","Dresser",465,205,235,160,"A broad wooden dresser with brass handles and a large mirror.",["LOOK","OPEN","CLOSE","USE"],{stateKey:"dresser",approach:[{x:445,y:470},{x:520,y:430},{x:735,y:430}]}),
        rect("dresser-drawers","Dresser drawers",485,255,100,100,"Three small drawers, each with a brass pull.",["LOOK","OPEN","CLOSE","USE"],{stateKey:"dresser",approach:[{x:445,y:470},{x:520,y:430}]}),
        rect("wardrobe","Wardrobe",650,20,180,345,"A tall double-door wardrobe. The doors conceal Juan’s holiday wardrobe and a few mysteries.",["LOOK","OPEN","CLOSE"],{stateKey:"wardrobe",approach:[{x:620,y:430},{x:750,y:430}]}),
        rect("bedroom-door","Bedroom door",845,35,115,335,"The heavy wooden bedroom door. The handle is on the room side; the lock looks sturdy.",["LOOK","OPEN","CLOSE","USE","PUSH"],{stateKey:"bedroomDoor",approach:[{x:780,y:470},{x:780,y:510}],actions:{USE:"bedroom-door-transition"}}),
        rect("bedroom-chair","Bedroom chair",805,335,155,205,"A woven wooden chair, currently guarding the corner.",["LOOK","USE"],{approach:[{x:760,y:470},{x:760,y:510}]}),
        rect("bedroom-rug","Bedroom rug",270,375,470,165,"A richly patterned rug. It softens the sound of Juan’s footsteps."),
        rect("wall-portrait","Wall portrait",115,40,75,150,"A rather confident holiday portrait. The subject seems to be enjoying the sunshine."),
        rect("potted-plant","Potted plant",0,0,105,145,"A leafy plant spilling over its ceramic pot.")
      ],
      exits:[{
        id:"exit-01",name:"New exit",bounds:{x:842,y:111,width:103,height:251},
        destinationSceneId:"living-room",targetEntryPointId:"start",exitType:"door",
        travelMode:"walk",directionality:"one-way",availability:"Always",
        unavailableFeedback:"No go amigo"
      }],
      depth:{scaleByFootY:[{y:405,scale:.70},{y:540,scale:.98}],actorScaleMultiplier:1,npcScaleMultiplier:1,layers:["background","behind-characters","characters","foreground"]},
      states:{
        drawer:{initial:"closed",openAsset:null,visual:"logical-only"},
        dresser:{initial:"closed",openAsset:"assets/scenes/scene-01-bedroom/SC01_Dresser_Drawers_Open_Overlay.png"},
        wardrobe:{initial:"closed",openAsset:"assets/scenes/scene-01-bedroom/SC01_Wardrobe_Open_Overlay.png"},
        window:{initial:"open",openAsset:"assets/scenes/scene-01-bedroom/SC01_Window_Open_Overlay.png",closedAsset:"assets/scenes/scene-01-bedroom/SC01_Window_Closed_Overlay.png"},
        shutters:{initial:"open",openAsset:null,visual:"logical-only"},
        bedroomDoor:{initial:"closed",openAsset:"assets/scenes/scene-01-bedroom/SC01_Door_Open_Overlay.png"}
      }
    },
    {
      id:"el-pirata",name:"El Pirata bar",size:{width:960,height:540},worldLocation:{id:"el-pirata",name:"El Pirata",environment:"outdoor",scooterAccess:false},exits:[],background:{src:"assets/el-pirata.png"},
      walkable:[poly("front-terrace-and-floor",[{x:0,y:418},{x:960,y:418},{x:960,y:540},{x:0,y:540}])],
      obstacles:[
        poly("left-cafe-table-and-chairs",[{x:35,y:400},{x:255,y:400},{x:255,y:475},{x:35,y:475}]),
        poly("bar-counter",[{x:365,y:335},{x:790,y:335},{x:790,y:425},{x:365,y:425}]),
        poly("right-wall-fixture",[{x:900,y:330},{x:960,y:330},{x:960,y:410},{x:900,y:410}])
      ],
      entryPoints:[{id:"from-bedroom",x:120,y:510,facing:"right"}],
      objects:[
        {id:"barman",name:"Barman",anchor:{x:620,y:420},interactionPoints:[{x:310,y:495},{x:810,y:495}],layer:"background",verbs:["LOOK","TALK","GIVE"]},
        {id:"bar-door",name:"Bar door",anchor:{x:35,y:425},interactionPoints:[{x:270,y:500},{x:300,y:440}],layer:"background",verbs:["LOOK","USE","OPEN","CLOSE"]},
        {id:"menu-board",name:"Menu board",anchor:{x:890,y:245},interactionPoints:[{x:810,y:485},{x:820,y:430}],layer:"background",verbs:["LOOK","USE"]},
        {id:"counter",name:"Counter",anchor:{x:580,y:440},interactionPoints:[{x:300,y:495},{x:810,y:495}],layer:"foreground",verbs:["LOOK","USE","PUSH"]}
      ],
      hotspots:[
        rect("barman","Barman",475,170,260,250,"The barman has the calm expression of a man who has heard every bad pickup line twice.",["LOOK","TALK","GIVE"],{actions:{TALK:"barman-dialogue"}}),
        rect("bar-door","Bar door",0,80,160,440,"The beach and promenade stretch beyond the terrace.",["LOOK","OPEN","CLOSE","USE"],{actions:{USE:"bar-door-transition"}}),
        rect("menu-board","Menu board",800,90,150,250,"TAPAS · PAELLA · SANGRIA · COCKTAILS. The essentials of civilisation."),
        rect("counter","Counter",180,330,620,160,"A polished wooden counter. It has survived decades of questionable decisions.",["LOOK","USE","PUSH"]),
        rect("bar-stools","Bar stools",260,365,120,100,"A row of stools. One has a slight wobble."),
        rect("wall-mirror","Wall mirror",390,80,130,110,"A slightly cloudy mirror. Juan would approve of the lighting."),
        rect("framed-photograph","Framed photograph",550,80,115,105,"A photograph of the beach before the promenade got busy."),
        rect("tapas-poster","Tapas poster",690,90,95,140,"A colourful poster advertising the house special. The price is written in suspiciously small print."),
        rect("cafe-table","Cafe table",35,365,130,110,"A small round table with a ring left by somebody’s glass."),
        rect("cafe-chairs","Cafe chairs",100,390,150,95,"A couple of empty chairs. They look more comfortable than the stools."),
        rect("floor-tiles","Floor tiles",250,445,650,90,"The terrace tiles are warm from the afternoon sun."),
        rect("terrace-plants","Terrace plants",0,270,95,170,"A large potted plant. It provides shade and a little privacy.")
      ],
      exits:[],
      depth:{scaleByFootY:[{y:418,scale:.72},{y:540,scale:.90}],layers:["background","behind-characters","characters","foreground"]}
    },

    {
      id:"living-room",name:"Juan's Living Room · Villena",size:{width:960,height:540},worldLocation:{id:"juans-living-room",name:"Juan’s Living Room",environment:"indoor",scooterAccess:false},
      background:{src:"assets/scenes/scene-02-living-room/SC02_LivingRoom_Base.png"},
      maps:{bump:"assets/scenes/scene-02-living-room/SC02_Bump_Normal_Map.png",walkable:"assets/scenes/scene-02-living-room/SC02_Walkable_Mask.png",depth:"assets/scenes/scene-02-living-room/SC02_Depth_Map.png",hotspotIds:"assets/scenes/scene-02-living-room/SC02_Hotspot_ID_Map.png"},
      walkable:[poly("living-room-floor",[{x:0,y:330},{x:175,y:330},{x:300,y:330},{x:390,y:330},{x:610,y:330},{x:690,y:330},{x:815,y:345},{x:960,y:345},{x:960,y:540},{x:0,y:540}])],
      obstacles:[
        poly("tv-cabinet",[{x:0,y:330},{x:180,y:330},{x:180,y:480},{x:0,y:480}]),
        poly("bookcase-and-open-cupboard",[{x:390,y:125},{x:645,y:125},{x:645,y:350},{x:390,y:350}]),
        poly("garden-door-threshold",[{x:600,y:75},{x:825,y:75},{x:825,y:345},{x:600,y:345}]),
        poly("sofa",[{x:175,y:395},{x:610,y:395},{x:610,y:540},{x:175,y:540}]),
        poly("dining-table-and-chairs",[{x:820,y:250},{x:960,y:250},{x:960,y:540},{x:820,y:540}])
      ],
      characters:[
        {id:"bobi",name:"Bóbi",enabled:true,spawn:{x:660,y:485,facing:"right"},roaming:{enabled:true,minPauseMs:1100,maxPauseMs:3600,minTravel:55,speed:1.65,collisionRadius:9},sprite:{idle:"assets/characters/bobi/bobi-idle.png",walkFrames:Array.from({length:6},(_,i)=>"assets/characters/bobi/bobi-walk-0"+(i+1)+".png"),portrait:"assets/characters/bobi/bobi-speaker-portrait-v2.png"},scale:{height:104}},
        {id:"nigel",name:"Nigel",enabled:true,spawn:{x:760,y:475,facing:"left"},roaming:{enabled:true,minPauseMs:2600,maxPauseMs:6200,minTravel:40,speed:1.05,collisionRadius:13},sprite:{idle:"assets/characters/nigel/nigel-idle-01.png",walkFrames:Array.from({length:6},(_,i)=>"assets/characters/nigel/nigel-walk-0"+(i+1)+".png"),portrait:"assets/characters/nigel/nigel-speaker-portrait.png"},scale:{height:64}}
      ],
      entryPoints:[{id:"start",x:690,y:500,facing:"up"}],
      objects:[
        {id:"bedroom-door",name:"Bedroom door",anchor:{x:245,y:300},interactionPoints:[{x:350,y:380},{x:365,y:380}],layer:"background",verbs:["LOOK","USE"]},
        {id:"garden-doors",name:"Garden doors",anchor:{x:710,y:300},interactionPoints:[{x:780,y:365},{x:790,y:385}],layer:"background",verbs:["LOOK","USE"]},
        {id:"sofa",name:"Sofa",anchor:{x:395,y:465},interactionPoints:[{x:640,y:440},{x:650,y:465}],layer:"characters",verbs:["LOOK","USE"]},
        {id:"television",name:"Television",anchor:{x:95,y:320},interactionPoints:[{x:190,y:390},{x:190,y:430}],layer:"background",verbs:["LOOK","USE"]},
        {id:"bookcase",name:"Bookcase",anchor:{x:520,y:320},interactionPoints:[{x:650,y:380},{x:660,y:390}],layer:"background",verbs:["LOOK"]},
        {id:"bookcase-cabinet",name:"Bookcase cupboard",anchor:{x:520,y:345},interactionPoints:[{x:650,y:380},{x:660,y:390}],layer:"background",verbs:["LOOK"]}
      ],
      hotspots:[
        rect("bedroom-door","Bedroom door",185,90,120,245,"The wooden door leads back to Juan's bedroom.",["LOOK","USE"],{approach:[{x:350,y:380},{x:365,y:380}]}),
        rect("garden-doors","Garden doors",600,90,225,260,"The open French doors lead straight out to Juan's sunny garden.",["LOOK","USE"],{approach:[{x:780,y:365},{x:790,y:385}]}),
        rect("sofa","Sofa",175,395,435,145,"A proper, deep red two-seater sofa. A striped throw hangs over its right arm.",["LOOK","USE"],{approach:[{x:640,y:440},{x:650,y:465}]}),
        rect("television","Television",35,220,105,145,"An old CRT television. It looks ready for a night of questionable programming."),
        rect("tv-cabinet","TV cabinet",0,330,180,145,"A sturdy wooden cabinet full of tapes and old electronics.",["LOOK","OPEN","CLOSE"]),
        rect("bookcase","Bookcase",390,125,255,235,"A crowded bookcase with novels, travel guides and a few suspiciously glossy magazines."),
        rect("bookcase-cabinet","Bookcase cupboard",390,245,255,115,"The lower bookcase cupboard.",["LOOK","OPEN","CLOSE"],{stateKey:"bookcaseCabinetOpen",approach:[{x:650,y:380},{x:660,y:390}]}),
        rect("lockbox","Small metal lockbox",495,285,50,38,"A small metal lockbox sits inside the open cupboard. Its brass keyhole is unusually clean. It belonged to Juan's father, but the lock will not yield.",["LOOK","OPEN","USE"],{approach:[{x:650,y:380},{x:660,y:390}]}),
        rect("castle-picture","Castle picture",870,60,90,165,"A framed view of Villena's castle, proudly watching over the room."),
        rect("potted-plant","Potted plants",0,150,185,215,"Several leafy plants soften the corners of the room."),
        rect("wall-clock","Wall clock",350,60,80,85,"An old wall clock ticks steadily above the bookcase."),
        rect("dining-table","Dining table",820,250,140,290,"A small dining table with a lace cloth and a bowl of oranges."),
        rect("orange-bowl","Bowl of oranges",915,270,45,65,"A bowl of ripe Valencian oranges. One looks particularly tempting.",["LOOK","PICK UP"],{approach:[{x:780,y:475},{x:795,y:450}]})
      ],
      exits:[
        {id:"exit-01",name:"Tuin",bounds:{x:682,y:110,width:130,height:207},destinationSceneId:"juans-garden",targetEntryPointId:"start",exitType:"door",travelMode:"walk",directionality:"one-way",availability:"",unavailableFeedback:"No go amigo"},
        {id:"exit-02",name:"Bedroom",bounds:{x:200,y:97,width:75,height:237},destinationSceneId:"bedroom",targetEntryPointId:"start",exitType:"door",travelMode:"walk",directionality:"one-way",availability:"",unavailableFeedback:"No go amigo"}
      ],
      states:{
        bookcaseCabinet:{initial:"closed",closedAsset:"assets/scenes/scene-02-living-room/SC02_Bookcase_Cabinet_Closed_Overlay.png",animation:{type:"crossfade",durationMs:220},visual:"base-art-is-open"}
      },
      depth:{scaleByFootY:[{y:350,scale:.70},{y:540,scale:.98}],actorScaleMultiplier:.90,layers:["background","behind-characters","characters","foreground"]}
    }
    ,
    {
      id:"juans-garden",name:"Juan's Garden · Villena",size:{width:960,height:540},worldLocation:{id:"juans-garden",name:"Juan’s Garden",environment:"outdoor",scooterAccess:false},
      background:{src:"assets/scenes/scene-03-juans-garden/SC03_Juans_Garden_Base.png"},
      walkable:[poly("garden-foreground-walk-plane",[{x:0,y:365},{x:960,y:365},{x:960,y:540},{x:0,y:540}])],
      obstacles:[
        poly("garden-flower-bed",[{x:270,y:220},{x:665,y:220},{x:665,y:355},{x:270,y:355}]),
        poly("house-facade",[{x:0,y:0},{x:960,y:0},{x:960,y:115},{x:0,y:115}]),
        poly("left-garden-wall",[{x:0,y:115},{x:70,y:115},{x:70,y:360},{x:0,y:360}]),
        poly("right-garden-wall",[{x:890,y:115},{x:960,y:115},{x:960,y:360},{x:890,y:360}])
      ],
      characters:[
        {id:"bobi",name:"Bóbi",enabled:true,spawn:{x:350,y:475,facing:"right"},roaming:{enabled:true,minPauseMs:1100,maxPauseMs:3600,minTravel:48,speed:1.65,collisionRadius:9},sprite:{idle:"assets/characters/bobi/bobi-idle.png",walkFrames:Array.from({length:6},(_,i)=>"assets/characters/bobi/bobi-walk-0"+(i+1)+".png"),portrait:"assets/characters/bobi/bobi-speaker-portrait-v2.png"},scale:{height:104}},
      ],
      entryPoints:[{id:"start",x:480,y:500,facing:"up"}],
      objects:[
        {id:"garden-house-door",name:"House door",anchor:{x:155,y:300},interactionPoints:[{x:210,y:420},{x:230,y:445}],layer:"background",verbs:["LOOK","USE","OPEN","CLOSE"]},
        {id:"garden-road-gate",name:"Garden gate",anchor:{x:850,y:300},interactionPoints:[{x:810,y:420},{x:790,y:445}],layer:"background",verbs:["LOOK","USE","OPEN","CLOSE"]},
        {id:"garden-flower-bed",name:"Flower bed",anchor:{x:465,y:350},interactionPoints:[{x:470,y:385},{x:520,y:390}],layer:"background",verbs:["LOOK"]},
        {id:"maricarmen-gardening",name:"MariCarmen",anchor:{x:430,y:345},interactionPoints:[{x:480,y:405},{x:530,y:405}],layer:"characters",verbs:["LOOK","TALK"]},
        {id:"terracotta-pot",name:"Terracotta flowerpot",anchor:{x:590,y:365},interactionPoints:[{x:575,y:420},{x:625,y:420}],layer:"characters",verbs:["LOOK","PICK UP","USE"]}
      ],
      hotspots:[
        rect("garden-house-door","House door",75,110,155,230,"The door leads back into Juan's house.",["LOOK","USE","OPEN","CLOSE"],{approach:[{x:210,y:420},{x:230,y:445}]}),
        rect("garden-road-gate","Road gate",785,110,145,245,"The garden gate opens onto the road outside.",["LOOK","USE","OPEN","CLOSE"],{approach:[{x:810,y:420},{x:790,y:445}]}),
        rect("garden-flower-bed","Flower bed",265,215,405,145,"A colourful flower bed, carefully tended. The flowering shrub gives the garden its centrepiece.",["LOOK"],{approach:[{x:470,y:385},{x:520,y:390}]}),
        rect("maricarmen-gardening","MariCarmen",365,235,150,145,"MariCarmen is busy tending the flowers. The watering can is making short work of the thirsty blooms.",["LOOK","TALK"],{approach:[{x:480,y:405},{x:530,y:405}]}),
        rect("terracotta-pot","Terracotta flowerpot",555,325,95,75,"A terracotta pot sits slightly unevenly beside the flower bed. Something about it catches Juan's eye.",["LOOK","PICK UP","USE"],{approach:[{x:575,y:420},{x:625,y:420}]})
      ],
      exits:[
        {id:"exit-01",name:"Huiskamer",bounds:{x:99,y:115,width:95,height:211},destinationSceneId:"living-room",targetEntryPointId:"start",exitType:"door",travelMode:"walk",directionality:"one-way",availability:"",unavailableFeedback:"No go amigo"},
        {id:"exit-02",name:"Oprit",bounds:{x:802,y:141,width:110,height:185},destinationSceneId:"outside-juans-garden",targetEntryPointId:"from-juans-garden",exitType:"gate",travelMode:"walk",directionality:"one-way",availability:"",unavailableFeedback:"No go amigo"}
      ],
      states:{},
      depth:{scaleByFootY:[{y:365,scale:.72},{y:540,scale:.98}],actorScaleMultiplier:1,npcScaleMultiplier:1.1,layers:["background","behind-characters","characters","foreground"]}
    },
    {
      id:"outside-juans-garden",name:"Outside Juan's Garden · Villena",size:{width:960,height:540},worldLocation:{id:"outside-juans-garden",name:"Outside Juan’s Garden",environment:"outdoor",scooterAccess:true},scooter:{id:"rental-patinete",present:true,position:{x:790,y:465},approach:{x:730,y:500}},
      background:{src:"assets/scenes/scene-04-outside-juans-garden/SC04_Outside_Juans_Garden_Base.png"},
      walkable:[poly("outside-garden-street",[{x:0,y:365},{x:960,y:365},{x:960,y:540},{x:0,y:540}])],
      obstacles:[
        poly("garden-boundary-wall-and-gate",[{x:0,y:0},{x:960,y:0},{x:960,y:345},{x:0,y:345}]),
        poly("right-shade-tree",[{x:900,y:0},{x:960,y:0},{x:960,y:440},{x:920,y:440}])
      ],
      characters:[
        {id:"sergio",name:"Sergio",enabled:true,spawn:{x:675,y:470,facing:"left"},roaming:{enabled:false},sprite:{idle:"assets/characters/sergio/sergio-idle-01.png",walkFrames:Array.from({length:6},(_,i)=>"assets/characters/sergio/sergio-walk-0"+(i+1)+".png"),talkFrames:Array.from({length:4},(_,i)=>"assets/characters/sergio/sergio-talk-0"+(i+1)+".png")},scale:{height:190}}
      ],
      entryPoints:[{id:"from-juans-garden",x:505,y:500,facing:"down"}],
      objects:[
        {id:"juans-garden-gate",name:"Juan's garden gate",anchor:{x:400,y:310},interactionPoints:[{x:475,y:410},{x:520,y:410}],layer:"background",verbs:["LOOK","USE","OPEN","CLOSE"]},
        {id:"sergio",name:"Sergio",anchor:{x:675,y:430},interactionPoints:[{x:540,y:470},{x:560,y:490}],layer:"characters",verbs:["LOOK","TALK","GIVE"]},
        {id:"rental-patinete",name:"Parked patinete",anchor:{x:790,y:465},interactionPoints:[{x:730,y:500},{x:845,y:500}],layer:"characters",verbs:["LOOK","USE"]}
      ],
      hotspots:[
        rect("juans-garden-gate","Juan's garden gate",280,130,245,245,"The same garden gate Juan just came through. The view is now from the street side.",["LOOK","USE","OPEN","CLOSE"],{approach:[{x:475,y:410},{x:520,y:410}]}),
        rect("sergio","Sergio",600,270,155,220,"Sergio, Juan's neighbour, stands outside having a smoke. He seems in no particular hurry.",["LOOK","TALK","GIVE"],{approach:[{x:540,y:470},{x:560,y:490}]}),
        rect("rental-patinete","Parked patinete",755,375,155,145,"A parked electric patinete. It is not yet connected to the travel system.",["LOOK","USE"],{approach:[{x:730,y:500},{x:845,y:500}]})
      ],
      exits:[
        {id:"exit-01",name:"Poort",bounds:{x:339,y:185,width:130,height:181},destinationSceneId:"juans-garden",targetEntryPointId:"start",exitType:"gate",travelMode:"walk",directionality:"one-way",availability:"",unavailableFeedback:"No go amigo"}
      ],
      states:{},
      depth:{scaleByFootY:[{y:365,scale:.72},{y:540,scale:.98}],actorScaleMultiplier:.95,npcScaleMultiplier:1.8,layers:["background","behind-characters","characters","foreground"]}
    }
  ];
})(window);
