/* Canonical authored scene definitions. Coordinates use the logical 960x540 canvas. */
(function(root){
  const poly=(id,points)=>({id,points});
  const rect=(id,name,x,y,w,h,look,verbs=["LOOK"],extra={})=>({id,name,bounds:{x,y,width:w,height:h},look,verbs,...extra});
  root.LSJPlayerVisuals={idle:'assets/characters/juan-v2/juan-idle-front.png',walkFrames:Array.from({length:6},(_,i)=>'assets/characters/juan-v2/juan-walk-0'+(i+1)+'.png')};
  root.LSJSceneData=[
    {
      id:"bedroom",name:"Villena bedroom",size:{width:960,height:540},pickups:[{id:"brass-key",name:"Brass key",position:{x:38,y:382},size:{width:54,height:36},approach:[{x:185,y:470},{x:190,y:505}],actionId:"pick-up-brass-key",look:"A small brass key tucked inside the bedside drawer.",requiresStateKey:"drawer",requiresStateValue:"open",hiddenWhenFlag:"keyTaken"}],worldLocation:{id:"villena-bedroom",name:"Juan’s Bedroom",environment:"indoor",scooterAccess:false},
      background:{src:"assets/scenes/scene-01-bedroom/SC01_Bedroom_Base.png"},
      maps:{bump:"assets/scenes/scene-01-bedroom/SC01_Bump_Normal_Map.png",walkable:"assets/scenes/scene-01-bedroom/SC01_Walkable_Mask.png",depth:"assets/scenes/scene-01-bedroom/SC01_Depth_Map.png",hotspotIds:"assets/scenes/scene-01-bedroom/SC01_Hotspot_ID_Map.png"},
      walkable:[poly("bedroom-floor-and-rug",[{x:0,y:445},{x:125,y:445},{x:250,y:445},{x:275,y:405},{x:735,y:405},{x:785,y:430},{x:805,y:450},{x:805,y:540},{x:0,y:540}])],
      obstacles:[
        poly("bed-and-bedside-cabinet",[{x:0,y:180},{x:420,y:180},{x:420,y:450},{x:0,y:450}]),
        poly("bedside-table-footprint",[{x:0,y:255},{x:145,y:255},{x:145,y:540},{x:0,y:540}]), // Full lower-left furniture footprint; includes front apron and legs, never a standing surface.
        poly("dresser",[{x:465,y:205},{x:700,y:205},{x:700,y:365},{x:465,y:365}]),
        poly("wardrobe",[{x:650,y:20},{x:830,y:20},{x:830,y:365},{x:650,y:365}]),
        poly("bedroom-door",[{x:845,y:35},{x:960,y:35},{x:960,y:370},{x:845,y:370}]),
        poly("chair",[{x:805,y:335},{x:960,y:335},{x:960,y:540},{x:805,y:540}])
      ],
      characters:[
        {id:"bobi",name:"Bóbi",enabled:true,spawn:{x:610,y:485,facing:"left"},roaming:{enabled:true,minPauseMs:1100,maxPauseMs:3600,minTravel:55,speed:1.65,collisionRadius:24},sprite:{idle:"assets/characters/bobi/bobi-idle.png",walkFrames:Array.from({length:6},(_,i)=>"assets/characters/bobi/bobi-walk-0"+(i+1)+".png"),frameMs:135,portrait:"assets/characters/bobi/bobi-speaker-portrait-v2.png"},interaction:{verbs:["LOOK","TALK"],look:"Bóbi is a miniature whirlwind on four slender legs. He looks at Juan with bright eyes and an expression that promises trouble.",talk:"Bóbi: “Waf! Waf! (Blij kwispelend.)”"},scale:{height:104}},
        {id:"nigel",name:"Nigel",enabled:true,spawn:{x:690,y:500,facing:"left"},roaming:{enabled:true,minPauseMs:2600,maxPauseMs:6200,minTravel:40,speed:1.05,collisionRadius:28},sprite:{idle:"assets/characters/nigel/nigel-idle-01.png",walkFrames:Array.from({length:6},(_,i)=>"assets/characters/nigel/nigel-walk-0"+(i+1)+".png"),frameMs:175,portrait:"assets/characters/nigel/nigel-speaker-portrait.png"},interaction:{verbs:["LOOK","TALK"],look:"Nigel is a small, fluffy Coton de Tuléar with a permanently irritated expression. He is Bóbi’s best friend, although he often wonders why.",talk:"Nigel: “What now? I was having a perfectly good rest.”"},scale:{height:64,multiplier:1.5}}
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
        rect("bedside-table-hotspot","Bedside table",0,270,125,195,"A compact bedside cabinet. Its drawers have old brass pulls.",["LOOK","OPEN","CLOSE","USE","PICK UP"],{stateKey:"drawer",approach:[{x:185,y:470},{x:190,y:505}],actions:{OPEN:"open-bedside-drawer",CLOSE:"close-scene-object",USE:"open-bedside-drawer","PICK UP":"pick-up-bedside-furniture"},lookState:{stateKey:"drawer",open:"The bedside cabinet is open.",closed:"The bedside cabinet is closed."}}),
        rect("bedside-drawer","Bedside drawer",8,365,105,75,"A brass-handled bedside drawer. Something small could easily be tucked inside.",["LOOK","OPEN","CLOSE","USE","PICK UP","PULL"],{stateKey:"drawer",approach:[{x:185,y:470},{x:190,y:505}],actions:{OPEN:"open-bedside-drawer",PULL:"open-bedside-drawer",USE:"open-bedside-drawer",CLOSE:"close-scene-object","PICK UP":"pick-up-bedside-furniture"},lookState:{stateKey:"drawer",open:"The drawer is open.",closed:"The drawer is closed."}}),
        rect("window","Window",237,32,178,215,"The blue shutters frame the unmistakable castle of Villena. Sunlight pours into the room.",["LOOK","OPEN","CLOSE"],{stateKey:"window",lookState:{stateKey:"window",open:"The window is open.",closed:"The window is closed."},approach:[{x:440,y:425},{x:450,y:425}],actions:{OPEN:"open-scene-object",CLOSE:"close-scene-object"}}),
        rect("balcony-shutters","Balcony shutters",185,18,285,245,"Blue wooden shutters stand open against the bright morning sky.",["LOOK","OPEN","CLOSE"],{regions:[{x:185,y:18,width:52,height:230},{x:415,y:18,width:55,height:230}],stateKey:"shutters",lookState:{stateKey:"shutters",open:"The balcony shutters are open.",closed:"The balcony shutters are closed."},approach:[{x:440,y:425},{x:450,y:425}],actions:{OPEN:"open-scene-object",CLOSE:"close-scene-object"}}),
        rect("dresser","Dresser",465,205,235,160,"A broad wooden dresser with brass handles and a large mirror.",["LOOK","OPEN","CLOSE","USE"],{stateKey:"dresser",lookState:{stateKey:"dresser",open:"The dresser cupboard is open.",closed:"The dresser cupboard is closed."},approach:[{x:445,y:470},{x:520,y:430},{x:735,y:430}],actions:{OPEN:"open-scene-object",CLOSE:"close-scene-object",USE:"open-scene-object"}}),
        rect("dresser-drawers","Dresser drawers",485,255,100,100,"Three small drawers, each with a brass pull.",["LOOK","OPEN","CLOSE","USE"],{stateKey:"dresser",lookState:{stateKey:"dresser",open:"The dresser drawers are open.",closed:"The dresser drawers are closed."},approach:[{x:445,y:470},{x:520,y:430}],actions:{OPEN:"open-scene-object",CLOSE:"close-scene-object",USE:"open-scene-object"}}),
        rect("wardrobe","Wardrobe",650,20,180,345,"A tall double-door wardrobe. The doors conceal Juan’s holiday wardrobe and a few mysteries.",["LOOK","OPEN","CLOSE"],{stateKey:"wardrobe",lookState:{stateKey:"wardrobe",open:"The wardrobe doors are open.",closed:"The wardrobe doors are closed."},approach:[{x:620,y:430},{x:750,y:430}],actions:{OPEN:"open-scene-object",CLOSE:"close-scene-object"}}),
        rect("bedroom-door","Bedroom door",845,35,115,335,"The heavy wooden bedroom door. The handle is on the room side; the lock looks sturdy.",["LOOK","OPEN","CLOSE","USE","PUSH"],{stateKey:"bedroomDoor",lookState:{stateKey:"bedroomDoor",open:"The bedroom door is open.",closed:"The bedroom door is closed."},approach:[{x:780,y:470},{x:780,y:510}],actions:{OPEN:"open-bedroom-door",CLOSE:"close-scene-object",USE:"bedroom-door-transition",PUSH:"push-bedroom-door"},itemActions:{"Brass key":"bedroom-door-transition"}}),
        rect("bedroom-chair","Bedroom chair",805,335,155,205,"A woven wooden chair, currently guarding the corner.",["LOOK","USE"],{approach:[{x:760,y:470},{x:760,y:510}]}),
        rect("bedroom-rug","Bedroom rug",270,375,470,165,"A richly patterned rug. It softens the sound of Juan’s footsteps."),
        rect("wall-portrait","Wall portrait",115,40,75,150,"A rather confident holiday portrait. The subject seems to be enjoying the sunshine."),
        rect("potted-plant","Potted plant",0,0,105,145,"A leafy plant spilling over its ceramic pot.")
      ],
      exits:[{
        id:"exit-01",name:"Bedroom door",bounds:{x:842,y:111,width:103,height:251},
        destinationSceneId:"living-room",targetEntryPointId:"start",exitType:"door",
        travelMode:"walk",directionality:"one-way",availability:"Requires the bedroom key",
        requiresFlag:"roomkey",lockedFeedback:"The bedroom door is locked. Juan needs the brass key.",
        unavailableFeedback:"No go amigo"
      }],
      depth:{scaleByFootY:[{y:405,scale:.70},{y:540,scale:.98}],actorScaleMultiplier:1,npcScaleMultiplier:1,layers:["background","behind-characters","characters","foreground"]},
      actions:{
        "pick-up-brass-key":{type:"pickup",item:"Brass key",score:10,successMessage:"Juan pockets the brass key. At last, a drawer with a practical purpose.",flagsOnPickup:{keyTaken:true,roomkey:true}},
        "pick-up-bedside-furniture":{type:"pickup",requiresStateKey:"drawer",requiresStateValue:"open",blockedMessage:"The drawer is shut. Juan should open it first.",alreadyFlag:"keyTaken",alreadyMessage:"Nothing left to pick up. Juan checks anyway.",unavailableMessage:"Juan: “I’m not carrying home the furniture.”"},
        "open-scene-object":{type:"set-object-state",value:"open",alreadyMessage:"{name} is already open.",successMessage:"Juan opens the {name}."},
        "close-scene-object":{type:"set-object-state",value:"closed",alreadyMessage:"The {name} is already closed.",successMessage:"Juan closes the {name}."},
        "open-bedside-drawer":{type:"set-object-state",stateKey:"drawer",value:"open",alreadyMessage:"The drawer is already open. The brass key is inside.",successMessage:"The drawer slides open. Inside lies a small brass key. Someone has labelled it “NOT THE MINIBAR”."},
        "open-bedroom-door":{type:"set-object-state",stateKey:"bedroomDoor",value:"open",requiresFlag:"roomkey",lockedMessage:"The bedroom door is locked. Juan needs a key.",alreadyMessage:"Bedroom door is already open.",successMessage:"Juan opens the bedroom door."},
        "push-bedroom-door":{type:"say",message:"Juan gives the door a push. It does not budge. Perhaps there is another way."},
        "bedroom-door-transition":{type:"transition",requiredItem:"Brass key",requiresFlag:"roomkey",lockedMessage:"The brass key is needed to unlock this door.",destinationSceneId:"living-room",targetEntryPointId:"start",successMessage:"The brass key turns. The bedroom door swings open, and Juan steps through. The key stays safely in his pocket."}
      },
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
        {id:"bobi",name:"Bóbi",enabled:true,spawn:{x:660,y:485,facing:"right"},roaming:{enabled:true,minPauseMs:1100,maxPauseMs:3600,minTravel:55,speed:1.65,collisionRadius:24},sprite:{idle:"assets/characters/bobi/bobi-idle.png",walkFrames:Array.from({length:6},(_,i)=>"assets/characters/bobi/bobi-walk-0"+(i+1)+".png"),frameMs:135,portrait:"assets/characters/bobi/bobi-speaker-portrait-v2.png"},interaction:{verbs:["LOOK","TALK"],look:"Bóbi is a miniature whirlwind on four slender legs. He looks at Juan with bright eyes and an expression that promises trouble.",talk:"Bóbi: “Waf! Waf! (Blij kwispelend.)”"},scale:{height:104}},
        {id:"nigel",name:"Nigel",enabled:true,spawn:{x:760,y:475,facing:"left"},roaming:{enabled:true,minPauseMs:2600,maxPauseMs:6200,minTravel:40,speed:1.05,collisionRadius:28},sprite:{idle:"assets/characters/nigel/nigel-idle-01.png",walkFrames:Array.from({length:6},(_,i)=>"assets/characters/nigel/nigel-walk-0"+(i+1)+".png"),frameMs:175,portrait:"assets/characters/nigel/nigel-speaker-portrait.png"},interaction:{verbs:["LOOK","TALK"],look:"Nigel is a small, fluffy Coton de Tuléar with a permanently irritated expression. He is Bóbi’s best friend, although he often wonders why.",talk:"Nigel: “What now? I was having a perfectly good rest.”"},scale:{height:64,multiplier:1.5}}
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
      props:[{
        id:"placed-polaroid-camera",
        asset:"assets/scene-sprites/polaroid-camera.png",
        position:{x:480,y:270},
        width:120,
        height:120,
        rotation:0,
        flipX:false,
        visible:true,
        layer:"world",
        interaction:{
          sceneName:"Polaroid camera",
          verbs:["LOOK","USE","PICK UP"],
          look:"A Polaroid camera. The last photograph is still inside.",
          use:"Juan checks the camera and makes sure it is ready to use.",
          inventoryItem:"Polaroid camera",
          inventoryAsset:"assets/inventory/polaroid-camera.png",
          removeOnPickup:true
        }
      }],
      hotspots:[
        rect("bedroom-door","Bedroom door",185,90,120,245,"The wooden door leads back to Juan's bedroom.",["LOOK","USE"],{approach:[{x:350,y:380},{x:365,y:380}]}),
        rect("garden-doors","Garden doors",600,90,225,260,"The open French doors lead straight out to Juan's sunny garden.",["LOOK","USE"],{approach:[{x:780,y:365},{x:790,y:385}]}),
        rect("sofa","Sofa",175,395,435,145,"A proper, deep red two-seater sofa. A striped throw hangs over its right arm.",["LOOK","USE"],{approach:[{x:640,y:440},{x:650,y:465}]}),
        rect("television","Television",35,220,105,145,"An old CRT television. It looks ready for a night of questionable programming."),
        rect("tv-cabinet","TV cabinet",0,330,180,145,"A sturdy wooden cabinet full of tapes and old electronics.",["LOOK","OPEN","CLOSE"]),
        rect("bookcase","Bookcase",390,125,255,235,"A crowded bookcase with novels, travel guides and a few suspiciously glossy magazines."),
        rect("bookcase-cabinet","Bookcase cupboard",390,245,255,115,"The lower bookcase cupboard.",["LOOK","OPEN","CLOSE"],{stateKey:"bookcaseCabinetOpen",lookState:{stateKey:"bookcaseCabinet",open:"The lower cupboard doors are open.",closed:"The lower cupboard doors are closed."},approach:[{x:650,y:380},{x:660,y:390}],actions:{OPEN:"open-scene-object",CLOSE:"close-scene-object"}}),
        rect("lockbox","Small metal lockbox",495,285,50,38,"A small metal lockbox sits inside the open cupboard. Its brass keyhole is unusually clean. It belonged to Juan's father, but the lock will not yield.",["LOOK","OPEN","USE"],{approach:[{x:650,y:380},{x:660,y:390}]}),
        rect("castle-picture","Castle picture",870,60,90,165,"A framed view of Villena's castle, proudly watching over the room."),
        rect("potted-plant","Potted plants",0,150,185,215,"Several leafy plants soften the corners of the room."),
        rect("wall-clock","Wall clock",350,60,80,85,"An old wall clock ticks steadily above the bookcase."),
        rect("dining-table","Dining table",820,250,140,290,"A small dining table with a lace cloth and a bowl of oranges."),
        rect("orange-bowl","Bowl of oranges",915,270,45,65,"A bowl of ripe Valencian oranges. One looks particularly tempting.",["LOOK","PICK UP"],{approach:[{x:780,y:475},{x:795,y:450}],actions:{"PICK UP":"pick-up-orange"}})
      ],
      exits:[
        {id:"exit-01",name:"Tuin",bounds:{x:682,y:110,width:130,height:207},destinationSceneId:"juans-garden",targetEntryPointId:"start",exitType:"door",travelMode:"walk",directionality:"one-way",availability:"",unavailableFeedback:"No go amigo"},
        {id:"exit-02",name:"Bedroom",bounds:{x:200,y:97,width:75,height:237},destinationSceneId:"bedroom",targetEntryPointId:"start",exitType:"door",travelMode:"walk",directionality:"one-way",availability:"",unavailableFeedback:"No go amigo"}
      ],
      actions:{
        "pick-up-orange":{type:"pickup",item:"Orange",score:5,successMessage:"Juan takes one ripe orange from the bowl. “A little vitamin C never hurt anyone.”",alreadyMessage:"Juan already picked an orange. One is quite enough."},
        "open-scene-object":{type:"set-object-state",value:"open",alreadyMessage:"{name} is already open.",successMessage:"Juan opens the {name}."},
        "close-scene-object":{type:"set-object-state",value:"closed",alreadyMessage:"The {name} is already closed.",successMessage:"Juan closes the {name}."}
      },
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
        {id:"bobi",name:"Bóbi",enabled:true,spawn:{x:350,y:475,facing:"right"},roaming:{enabled:true,minPauseMs:1100,maxPauseMs:3600,minTravel:48,speed:1.65,collisionRadius:24},sprite:{idle:"assets/characters/bobi/bobi-idle.png",walkFrames:Array.from({length:6},(_,i)=>"assets/characters/bobi/bobi-walk-0"+(i+1)+".png"),frameMs:135,portrait:"assets/characters/bobi/bobi-speaker-portrait-v2.png"},interaction:{verbs:["LOOK","TALK"],look:"Bóbi is a miniature whirlwind on four slender legs. He looks at Juan with bright eyes and an expression that promises trouble.",talk:"Bóbi: “Waf! Waf! (Blij kwispelend.)”"},scale:{height:104}},
        {id:"nigel",name:"Nigel",enabled:true,spawn:{x:720,y:485,facing:"left"},roaming:{enabled:true,minPauseMs:2600,maxPauseMs:6200,minTravel:42,speed:1.05,collisionRadius:28},sprite:{idle:"assets/characters/nigel/nigel-idle-01.png",walkFrames:Array.from({length:6},(_,i)=>"assets/characters/nigel/nigel-walk-0"+(i+1)+".png"),frameMs:175,portrait:"assets/characters/nigel/nigel-speaker-portrait.png"},interaction:{verbs:["LOOK","TALK"],look:"Nigel is a small, fluffy Coton de Tuléar with a permanently irritated expression. He is Bóbi’s best friend, although he often wonders why.",talk:"Nigel: “What now? I was having a perfectly good rest.”"},scale:{height:64,multiplier:1.5}},
        {id:"maricarmen",name:"MariCarmen",enabled:true,spawn:{x:430,y:390,facing:"right"},roaming:{enabled:false},sprite:{idle:"assets/characters/maricarmen/gardening/frames/garden-water-01.png",idleFrames:Array.from({length:10},(_,i)=>"assets/characters/maricarmen/gardening/frames/garden-water-"+String(i+1).padStart(2,"0")+".png"),frameMs:180,gardeningPauseFrame:5,gardeningPauseMs:5000,glamourIdle:"assets/characters/maricarmen/idle/maricarmen-glamour-idle-front.png",glamourWalkFrames:{right:Array.from({length:8},(_,i)=>"assets/characters/maricarmen/walk/right/maricarmen-glamour-walk-right-"+String(i+1).padStart(2,"0")+".png"),left:Array.from({length:8},(_,i)=>"assets/characters/maricarmen/walk/left/maricarmen-glamour-walk-left-"+String(i+1).padStart(2,"0")+".png")},bikiniWalkFrames:{right:Array.from({length:8},(_,i)=>"assets/characters/maricarmen/walk/bikini/right/walk-"+String(i+1).padStart(2,"0")+".png"),left:Array.from({length:8},(_,i)=>"assets/characters/maricarmen/walk/bikini/left/walk-"+String(i+1).padStart(2,"0")+".png")},walkFrameMs:150,portraits:{look:"assets/characters/maricarmen/portraits/maricarmen-look.png",talk:"assets/characters/maricarmen/portraits/maricarmen-talk.png",return:"assets/characters/maricarmen/portraits/maricarmen-return.png"}},interaction:{verbs:["LOOK","TALK"],look:"MariCarmen is tending the flowers. She pauses, glances over at Juan, then returns to her work shortly.",talk:"MariCarmen: “Hola, Juan! Even een pauze van het tuinieren.”"},scale:{height:246}},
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
        rect("terracotta-pot","Terracotta flowerpot",555,325,95,75,"A heavy terracotta pot sits slightly unevenly beside the flower bed. There is definitely a ring trapped beneath its base. Juan can see the band and a glint from its setting, but there is not enough room to reach it. The pot barely shifts when he nudges it. He will need something sturdy and narrow to use as a lever.",["LOOK","PICK UP","USE"],{approach:[{x:575,y:420},{x:625,y:420}],actions:{"PICK UP":"decline-flowerpot-pickup"}}),
        rect("garden-hibiscus","Hibiscus flowers",565,285,75,38,"A vivid hibiscus bloom grows from the terracotta pot. It is a fine specimen, and one flower could be cut cleanly from the stem.",["LOOK","PICK UP","USE"],{approach:[{x:575,y:420},{x:625,y:420}],actions:{"PICK UP":"explain-need-scissors"},itemActions:{"Scissors":"cut-hibiscus"}})
      ],
      exits:[
        {id:"exit-01",name:"Huiskamer",bounds:{x:99,y:115,width:95,height:211},destinationSceneId:"living-room",targetEntryPointId:"start",exitType:"door",travelMode:"walk",directionality:"one-way",availability:"",unavailableFeedback:"No go amigo"},
        {id:"exit-02",name:"Oprit",bounds:{x:802,y:141,width:110,height:185},destinationSceneId:"outside-juans-garden",targetEntryPointId:"from-juans-garden",exitType:"gate",travelMode:"walk",directionality:"one-way",availability:"",unavailableFeedback:"No go amigo"}
      ],
      actions:{"decline-flowerpot-pickup":{type:"say",message:"Juan: “That pot is far too heavy to lift by hand. I need something to lever it up.”"},"explain-need-scissors":{type:"say",message:"Juan: “I’m not going to pull a flower off by hand. I need a pair of scissors to cut it cleanly.”"},"cut-hibiscus":{type:"pickup",item:"Hibiscus",score:5,alreadyFlag:"gardenHibiscusHarvested",alreadyMessage:"Juan has already cut a hibiscus from this plant.",successMessage:"Juan carefully cuts a hibiscus flower with the scissors and adds it to his inventory.",flagsOnPickup:{gardenHibiscusHarvested:true}}},
      states:{},
      depth:{scaleByFootY:[{y:365,scale:.72},{y:540,scale:.98}],actorScaleMultiplier:1,npcScaleMultiplier:1.1,layers:["background","behind-characters","characters","foreground"]}
    },
    {
      id:"outside-juans-garden",name:"Outside Juan's Garden · Villena",size:{width:960,height:540},worldLocation:{id:"outside-juans-garden",name:"Outside Juan’s Garden",environment:"outdoor",scooterAccess:true,connections:[{to:"outside-juans-garden",entryPointId:"patinete-arrival",travelMode:"scooter",requiresDiscovery:false},{to:"ferri",entryPointId:"patinete-arrival",travelMode:"scooter",requiresDiscovery:false},{to:"cerveceria-101",entryPointId:"patinete-arrival",travelMode:"scooter",requiresDiscovery:false}]},scooter:{id:"rental-patinete",present:true,asset:"assets/patinette/juan-patinette-parked.png",position:{x:875,y:500},approach:{x:800,y:500}},
      background:{src:"assets/scenes/scene-04-outside-juans-garden/SC04_Outside_Juans_Garden_Base.png"},
      walkable:[poly("outside-garden-street",[{x:0,y:385},{x:960,y:385},{x:960,y:540},{x:0,y:540}])],
      obstacles:[
        poly("garden-boundary-wall-and-gate",[{x:0,y:0},{x:960,y:0},{x:960,y:385},{x:0,y:385}]),
        poly("right-shade-tree",[{x:900,y:0},{x:960,y:0},{x:960,y:440},{x:920,y:440}])
      ],
      characters:[
        {id:"sergio",name:"Sergio",enabled:true,spawn:{x:675,y:470,facing:"left"},roaming:{enabled:false},sprite:{portrait:"assets/characters/sergio/sergio-speaker-portrait.png",idle:"assets/characters/sergio/sergio-idle-01-candidate.png",idleFrames:["assets/characters/sergio/sergio-idle-01-candidate.png","assets/characters/sergio/sergio-idle-02-candidate.png"],idleFrameMinMs:900,idleFrameMaxMs:2600,frameMs:170,walkFrames:Array.from({length:6},(_,i)=>"assets/characters/sergio/sergio_walk_0"+(i+1)+".png"),talkFrames:Array.from({length:4},(_,i)=>"assets/characters/sergio/sergio-talk-0"+(i+1)+"-candidate.png"),talkFrameMs:1500,talkDurationMs:6000},interaction:{verbs:["LOOK","TALK"],look:"Sergio, cigar in hand, looks pleased to see Juan.",talk:"Sergio: “Buenas tardes, Juan. What brings you out here?”"},scale:{height:190}}
      ],
      entryPoints:[{id:"from-juans-garden",x:505,y:500,facing:"down"},{id:"patinete-arrival",x:800,y:500,facing:"right"}],
      objects:[
        {id:"juans-garden-gate",name:"Juan's garden gate",anchor:{x:400,y:310},interactionPoints:[{x:475,y:410},{x:520,y:410}],layer:"background",verbs:["LOOK","USE","OPEN","CLOSE"]},
        {id:"sergio",name:"Sergio",anchor:{x:675,y:430},interactionPoints:[{x:540,y:470},{x:560,y:490}],layer:"characters",verbs:["LOOK","TALK","GIVE"]},
        {id:"rental-patinete",name:"Parked patinete",anchor:{x:875,y:500},interactionPoints:[{x:800,y:500},{x:915,y:500}],layer:"characters",verbs:["LOOK","USE"]}
      ],
      hotspots:[
        rect("juans-garden-gate","Juan's garden gate",280,130,245,245,"The same garden gate Juan just came through. The view is now from the street side.",["LOOK","USE","OPEN","CLOSE"],{approach:[{x:475,y:410},{x:520,y:410}]}),
        rect("sergio","Sergio",600,270,155,220,"Sergio, Juan's neighbour, stands outside having a smoke. He seems in no particular hurry.",["LOOK","TALK","GIVE"],{approach:[{x:540,y:470},{x:560,y:490}]}),
        rect("rental-patinete","Parked patinete",800,395,145,130,"A parked electric patinete. It is not yet connected to the travel system.",["LOOK","USE"],{approach:[{x:800,y:500},{x:915,y:500}]})
      ],
      exits:[
        {id:"exit-01",name:"Poort",bounds:{x:339,y:185,width:130,height:181},destinationSceneId:"juans-garden",targetEntryPointId:"start",exitType:"gate",travelMode:"walk",directionality:"one-way",availability:"",unavailableFeedback:"No go amigo"}
      ],
      states:{},
      depth:{scaleByFootY:[{y:365,scale:.72},{y:540,scale:.98}],actorScaleMultiplier:.95,npcScaleMultiplier:1.8,layers:["background","behind-characters","characters","foreground"]}
    }

    ,
    {
      id:"ferri-exterior",name:"Ferri · Exterior",size:{width:960,height:540},
      characters:[{id:"reyes",name:"Reyes",enabled:true,spawn:{x:270,y:425,facing:"right"},roaming:{enabled:false},sprite:{idle:"assets/characters/reyes/reyes-idle-clothed-master-v01.png",portrait:"assets/characters/reyes/reyes-idle-clothed-master-v01.png",portraits:{look:"assets/characters/reyes/reyes-idle-clothed-master-v01.png",talk:"assets/characters/reyes/reyes-idle-clothed-master-v01.png"},walkFrames:["assets/characters/reyes/walk/lingerie/reyes-lingerie-walk-01.png","assets/characters/reyes/walk/lingerie/reyes-lingerie-walk-02.png","assets/characters/reyes/walk/lingerie/reyes-lingerie-walk-03.png","assets/characters/reyes/walk/lingerie/reyes-lingerie-walk-04.png","assets/characters/reyes/walk/lingerie/reyes-lingerie-walk-05.png","assets/characters/reyes/walk/lingerie/reyes-lingerie-walk-06.png","assets/characters/reyes/walk/lingerie/reyes-lingerie-walk-07.png","assets/characters/reyes/walk/lingerie/reyes-lingerie-walk-08.png"],frameMs:150,idleFacingIntervalMs:4000},scale:{height:245},interaction:{verbs:["LOOK","TALK"],look:"A short, scruffy man in black, with messy grey hair, round glasses and a single tooth. He stands in front of the yellow garden hose in Ferri’s display window.",talk:"Reyes: “Buenas. Got a little change to spare?”"}}],
      worldLocation:{id:"ferri",name:"Ferri",environment:"outdoor",scooterAccess:true,connections:[
        {to:"outside-juans-garden",entryPointId:"patinete-arrival",travelMode:"scooter",requiresDiscovery:false},
        {to:"cerveceria-101",entryPointId:"patinete-arrival",travelMode:"scooter",requiresDiscovery:false}
      ]},
      scooter:{id:"rental-patinete",present:true,asset:"assets/patinette/juan-patinette-parked.png",position:{x:850,y:475},approach:{x:790,y:475}},
      background:{src:"assets/scenes/ferri-exterior/Ferri_Exterior_Base.png"},
      walkable:[poly("ferri-exterior-forecourt",[{x:0,y:430},{x:960,y:430},{x:960,y:540},{x:0,y:540}])],
      obstacles:[
        poly("ferri-storefront-and-window-wall",[{x:0,y:0},{x:960,y:0},{x:960,y:430},{x:0,y:430}]),
        poly("ferri-left-planter",[{x:0,y:280},{x:65,y:280},{x:65,y:420},{x:0,y:420}]),
        poly("ferri-right-tree",[{x:900,y:0},{x:960,y:0},{x:960,y:460},{x:925,y:460}])
      ],
      entryPoints:[{id:"patinete-arrival",x:790,y:475,facing:"left"},{id:"from-interior",x:690,y:455,facing:"up"}],
      objects:[
        {id:"ferri-entrance",name:"Ferri entrance",anchor:{x:685,y:285},interactionPoints:[{x:650,y:455},{x:730,y:455}],layer:"background",verbs:["LOOK","USE"]},
        {id:"ferri-storefront",name:"Ferri",anchor:{x:480,y:220},interactionPoints:[{x:380,y:400},{x:450,y:400}],layer:"background",verbs:["LOOK"]},
        {id:"rental-patinete",name:"Parked patinete",anchor:{x:850,y:475},interactionPoints:[{x:790,y:475},{x:900,y:475}],layer:"characters",verbs:["LOOK","USE"]}
      ],
      hotspots:[
        rect("ferri-entrance","Ferri entrance",470,125,430,305,"The open double doors lead into Ferri. A bell above the entrance gives a cheerful ring as customers come and go.",["LOOK","USE"],{approach:[{x:650,y:455},{x:730,y:455}]}),
        rect("ferri-storefront","Ferri hardware store",120,20,700,345,"Ferri. A proper ferretería, with tools, paint and everything a practical person could need.",["LOOK"]),
        rect("rental-patinete","Parked patinete",785,365,160,150,"Juan's parked patinete, ready for the next ride.",["LOOK","USE"],{approach:[{x:790,y:475},{x:900,y:475}]})
      ],
      exits:[
        {id:"exit-ferri-interior",name:"Enter Ferri",bounds:{x:480,y:135,width:410,height:290},destinationSceneId:"ferri-interior",targetEntryPointId:"from-exterior",exitType:"door",travelMode:"walk",directionality:"two-way-explicit",availability:"always",unavailableFeedback:"The shop entrance is not available right now."}
      ],
      states:{},
      depth:{scaleByFootY:[{y:365,scale:.82},{y:540,scale:1}],actorScaleMultiplier:1,npcScaleMultiplier:1,layers:["background","behind-characters","characters","foreground"]}
    },
    {
      id:"ferri-interior",name:"Ferri · Interior",size:{width:960,height:540},
      worldLocation:{id:"ferri-interior",name:"Ferri Interior",environment:"indoor",scooterAccess:false},
      background:{src:"assets/scenes/ferri-interior/Ferri_Interior_Base.png"},
      walkable:[poly("ferri-interior-shop-floor",[{x:0,y:405},{x:960,y:405},{x:960,y:540},{x:0,y:540}])],
      obstacles:[
        poly("ferri-left-shelving",[{x:0,y:0},{x:205,y:0},{x:205,y:395},{x:0,y:395}]),
        poly("ferri-counter",[{x:215,y:265},{x:645,y:265},{x:645,y:410},{x:215,y:410}]),
        poly("ferri-right-shelving",[{x:790,y:0},{x:960,y:0},{x:960,y:395},{x:790,y:395}]),
        poly("ferri-stockroom-left-wall",[{x:610,y:95},{x:650,y:95},{x:650,y:395},{x:610,y:395}])
      ],
      entryPoints:[{id:"from-exterior",x:228,y:456,facing:"up"}],
      characters:[{id:"jose",name:"José",enabled:true,spawn:{x:430,y:415,facing:"right"},roaming:{enabled:false},sprite:{idle:"assets/characters/jose/jose-idle-master-clean-alpha-v02.png",portrait:"assets/characters/jose/jose-speaker-portrait.png",portraits:{look:"assets/characters/jose/jose-speaker-portrait.png",talk:"assets/characters/jose/jose-speaker-portrait.png"},idleFacingIntervalMs:3000,scriptedWalkSpeed:2.8,walkFrames:["assets/characters/jose/walk/right/jose-walk-right-01.png","assets/characters/jose/walk/right/jose-walk-right-02.png","assets/characters/jose/walk/right/jose-walk-right-03.png","assets/characters/jose/walk/right/jose-walk-right-04.png"],frameMs:180},scale:{height:260},clip:{x:215,y:0,width:430,height:265},scriptedClip:{x:215,y:0,width:550,height:420},interaction:{verbs:["LOOK","TALK"],look:"José, the broad-shouldered Ferri shopkeeper, stands behind the counter. His red-and-white work shirt is unmistakable.",talk:"José: “Buenas, Juan. What can I do for you?”"}}],
      objects:[
        {id:"ferri-counter",name:"Ferri counter",anchor:{x:430,y:325},interactionPoints:[{x:432,y:432},{x:564,y:432}],layer:"background",verbs:["LOOK","USE"]},
        {id:"ferri-tool-wall",name:"Tool wall",anchor:{x:490,y:170},interactionPoints:[{x:480,y:432},{x:564,y:432}],layer:"background",verbs:["LOOK","USE"]},
        {id:"ferri-stockroom-door",name:"Stockroom door",anchor:{x:700,y:250},interactionPoints:[{x:696,y:420},{x:760,y:425}],layer:"background",verbs:["LOOK","USE","OPEN","CLOSE"]},
        {id:"ferri-left-shelves",name:"Paint and supplies shelves",anchor:{x:170,y:240},interactionPoints:[{x:228,y:444}],layer:"background",verbs:["LOOK","USE"]},
        {id:"ferri-right-shelves",name:"Hardware shelves",anchor:{x:870,y:260},interactionPoints:[{x:756,y:432}],layer:"background",verbs:["LOOK","USE"]}
      ],
      hotspots:[
        rect("ferri-interior-exit","Open shop entrance",0,95,158,320,"The red-framed front door is standing open to the street. Juan can head straight out.",["LOOK","USE"],{approach:[{x:228,y:444}]}),
        rect("jose","José",370,175,120,150,"José stands behind the Ferri counter.",["LOOK","TALK"],{approach:[{x:600,y:432}]}),
        rect("ferri-stockroom-door","Stockroom door",650,105,105,300,"The stockroom door leads into the back of the shop. It is currently shut.",["LOOK","OPEN","CLOSE","USE"],{stateKey:"stockroomDoor",approach:[{x:700,y:425}],lookState:{stateKey:"stockroomDoor",open:"The stockroom door stands open. Shelves of larger supplies are visible beyond it.",closed:"The stockroom door is shut."},actions:{OPEN:"open-stockroom-door",CLOSE:"close-stockroom-door",USE:"open-stockroom-door"}}),
        rect("ferri-counter","Ferri counter",215,260,430,155,"A broad wooden counter, crowded with the till, receipts, a bell and little hardware odds and ends.",["LOOK","USE"],{approach:[{x:430,y:440},{x:560,y:440}],actions:{USE:"fake-request-jose"}}),
        rect("ferri-cash-register","Cash register",590,205,90,85,"An old cash register with a chunky drawer, a small display and a keypad worn smooth by use.",["LOOK","USE"],{approach:[{x:600,y:432},{x:700,y:425}]}),
        rect("ferri-tool-wall","Tool wall",315,85,250,180,"A glorious wall of neatly arranged tools. Wrenches, pliers, screwdrivers and a hammer hang in their proper places.",["LOOK","USE"],{approach:[{x:480,y:430},{x:560,y:430}]}),
        rect("ferri-adjustable-wrench","Adjustable wrench",330,112,55,78,"A sturdy adjustable wrench. A proper problem-solver, and currently just hanging there.",["LOOK","PICK UP"],{approach:[{x:480,y:430}],actions:{"PICK UP":"pickup-ferri-wrench"}}),
        rect("ferri-pliers","Pliers",440,112,52,82,"A pair of red-handled pliers. The jaws look sharp enough to persuade a stubborn wire.",["LOOK","PICK UP"],{approach:[{x:480,y:430}],actions:{"PICK UP":"pickup-ferri-pliers"}}),
        rect("ferri-screwdrivers","Screwdrivers",335,190,75,68,"A tidy row of screwdrivers in several sizes. Juan eyes the largest one.",["LOOK","PICK UP"],{approach:[{x:480,y:430}],actions:{"PICK UP":"pickup-ferri-screwdriver"}}),
        rect("ferri-left-shelves","Paint and supplies shelves",145,45,95,350,"Rows of paint tins, solvents, brushes and small boxes. Every shelf seems to contain something potentially useful.",["LOOK","USE"],{approach:[{x:220,y:440}]}),
        rect("ferri-paint-tin","Small tin of red paint",168,300,65,58,"A small tin of bright red paint. The label is smudged, but the colour is unmistakable.",["LOOK","PICK UP"],{approach:[{x:220,y:440}],actions:{"PICK UP":"pickup-ferri-paint"}}),
        rect("ferri-bucket","Waste bin",225,300,52,92,"A battered waste bin beside the counter. Mostly rubbish, dust and discarded scraps.",["LOOK"]),
        rect("ferri-lottery-coupon","Crumpled coupon",239,342,30,22,"A small, crumpled coupon poking out of the waste bin. It promises one free lottery ticket.",["LOOK","PICK UP"],{approach:[{x:300,y:444}],actions:{"PICK UP":"pickup-ferri-lottery-coupon"}}),
        rect("ferri-right-shelves","Hardware shelves",790,25,170,380,"The right-hand shelves are packed with rope, fittings, hoses, pots and supplies. A treasure trove for anyone with a project.",["LOOK","USE"],{approach:[{x:760,y:440}]}),
        rect("ferri-rope","Coil of rope",905,190,55,85,"A thick coil of utility rope, neatly hung on a hook. Could come in handy.",["LOOK","PICK UP"],{approach:[{x:760,y:440}],actions:{"PICK UP":"pickup-ferri-rope"}}),
        rect("ferri-calendar","Villena calendar",645,92,65,112,"A calendar with the castle of Villena on the cover. The date has been circled in red.",["LOOK"]),
        rect("ferri-los-vicentes-poster","Los Vicentes poster",565,92,75,120,"A poster advertising Los Vicentes. Three silhouettes grin back at Juan. He has no idea why.",["LOOK"]),
        rect("ferri-fire-extinguisher","Fire extinguisher",815,125,45,115,"A fire extinguisher mounted beside the stockroom. Better left where it is unless things get spectacularly out of hand.",["LOOK","USE"],{approach:[{x:760,y:440}]}),
        rect("ferri-ceiling-lights","Fluorescent lights",285,25,520,55,"The fluorescent tubes buzz overhead, illuminating every last tin and screw.",["LOOK"])
      ],
      exits:[
        {id:"exit-ferri-exterior",name:"Exit through Ferri entrance",hotspotId:"ferri-interior-exit",bounds:{x:0,y:95,width:158,height:320},destinationSceneId:"ferri-exterior",targetEntryPointId:"from-interior",exitType:"door",travelMode:"walk",directionality:"two-way-explicit",availability:"always",unavailableFeedback:"The shop entrance is not available right now."}
      ],
      states:{stockroomDoor:{initial:"closed"}},
      actions:{
        "open-stockroom-door":{type:"set-object-state",stateKey:"stockroomDoor",value:"open",successMessage:"José calls after him: “You can go in, amigo... but mind where you put your hands. Some things back there are very delicate, and I don’t want you getting into a tight spot.”"},
        "close-stockroom-door":{type:"set-object-state",stateKey:"stockroomDoor",value:"closed",successMessage:"Juan closes the stockroom door."},
        "fake-request-jose":{type:"actor-sequence",blockedByFlag:"ferriToolAttempted",blockedMessage:"José shakes his head. “No time for another trip to the stockroom, amigo. I have work to do.”",returnMessage:"José returns from the stockroom. “No luck finding that, I’m afraid. Anything else?”",sequence:{destination:{waypoints:[{x:535,y:405},{x:590,y:405},{x:680,y:405},{x:710,y:365}],hideDuringWait:true},waitMs:5000},stateKey:"stockroomDoor",value:"open",flagsOnStart:{ferriJoseDistractionUsed:true,ferriStockroomDoorOpen:true},randomRequests:[{"tool":"Left-handed Phillips screwdriver","message":"Juan: “José! Have you got a left-handed Phillips screwdriver? The ordinary ones keep turning the wrong way.” José squints. “A left-handed one? I’ll check the stockroom.”"},{"tool":"Metric skyhook","message":"Juan: “I need a metric skyhook, size seventeen.” José pauses. “A skyhook? Right. Stay here.”"},{"tool":"Non-returning spirit level","message":"Juan: “Do you have a non-returning spirit level? It must never come back to level.” José sighs. “I’ll see what we have in the back.”"},{"tool":"Self-tightening loose screw","message":"Juan: “I’m after a self-tightening loose screw.” José frowns. “That sounds contradictory. I’ll check.”"},{"tool":"Glass-hammer replacement bulb","message":"Juan: “Have you got a glass-hammer replacement bulb?” José blinks. “For a what? Wait here.”"},{"tool":"Unbent spiral nail","message":"Juan: “I need an unbent spiral nail, extra curly.” José rubs his forehead. “I’ll look in storage.”"},{"tool":"Wireless extension cable","message":"Juan: “A wireless extension cable, please. About three metres.” José nods slowly. “Of course. I’ll check the stockroom.”"},{"tool":"Reverse-threaded paintbrush","message":"Juan: “Do you stock a reverse-threaded paintbrush?” José mutters. “I may have one in the back.”"},{"tool":"Waterproof chalk","message":"Juan: “I need waterproof chalk that dissolves in water.” José stares at him. “I’ll see what I can find.”"},{"tool":"Invisible spirit level","message":"Juan: “An invisible spirit level. The transparent kind, naturally.” José sighs. “Back in a moment.”"}]},
        "pickup-ferri-wrench":{type:"pickup",requiresActorAway:true,actorId:"jose",requiresFlag:"ferriJoseDistractionUsed",blockedMessage:"José is here. Juan cannot just help himself to Ferri stock.",item:"Adjustable Wrench",score:5,alreadyFlag:"ferriWrenchTaken",successMessage:"Juan slips the adjustable wrench into his pocket while José is in the stockroom.",flagsOnPickup:{ferriWrenchTaken:true,ferriToolAttempted:true}},
        "pickup-ferri-pliers":{type:"pickup",requiresActorAway:true,actorId:"jose",requiresFlag:"ferriJoseDistractionUsed",blockedMessage:"José is here. Juan cannot just help himself to Ferri stock.",item:"Pliers",score:5,alreadyFlag:"ferriPliersTaken",successMessage:"Juan takes the red-handled pliers while José is in the stockroom.",flagsOnPickup:{ferriPliersTaken:true,ferriToolAttempted:true}},
        "pickup-ferri-screwdriver":{type:"pickup",requiresActorAway:true,actorId:"jose",requiresFlag:"ferriJoseDistractionUsed",blockedMessage:"José is here. Juan cannot just help himself to Ferri stock.",item:"Screwdriver",score:5,alreadyFlag:"ferriScrewdriverTaken",successMessage:"Juan takes a screwdriver while José is in the stockroom.",flagsOnPickup:{ferriScrewdriverTaken:true,ferriToolAttempted:true}},
        "pickup-ferri-paint":{type:"pickup",requiresActorAway:true,actorId:"jose",requiresFlag:"ferriJoseDistractionUsed",blockedMessage:"José is here. Juan cannot just help himself to Ferri stock.",item:"Red Paint",score:5,alreadyFlag:"ferriPaintTaken",successMessage:"Juan takes the tin of red paint while José is in the stockroom.",flagsOnPickup:{ferriPaintTaken:true,ferriToolAttempted:true}},
        
        "pickup-ferri-lottery-coupon":{type:"pickup",item:"Lottery Ticket Coupon",score:1,alreadyFlag:"ferriLotteryCouponTaken",successMessage:"Juan fishes a crumpled coupon out of the rubbish. One free lottery ticket. Not bad for a bit of rummaging.",flagsOnPickup:{ferriLotteryCouponTaken:true}},
        "pickup-ferri-rope":{type:"pickup",requiresActorAway:true,actorId:"jose",requiresFlag:"ferriJoseDistractionUsed",blockedMessage:"José is here. Juan cannot just help himself to Ferri stock.",item:"Utility Rope",score:5,alreadyFlag:"ferriRopeTaken",successMessage:"Juan takes the utility rope while José is in the stockroom.",flagsOnPickup:{ferriRopeTaken:true,ferriToolAttempted:true}}
      },
      depth:{scaleByFootY:[{y:390,scale:.82},{y:540,scale:1}],actorScaleMultiplier:1,npcScaleMultiplier:1,layers:["background","behind-characters","characters","foreground"]}
    }
    ,
    {
      id:"cerveceria-101-exterior",name:"Cervecería 101 · Exterior",size:{width:960,height:540},
      worldLocation:{id:"cerveceria-101",name:"Cervecería 101",environment:"outdoor",scooterAccess:true,connections:[{to:"outside-juans-garden",entryPointId:"patinete-arrival",travelMode:"scooter",requiresDiscovery:false},{to:"ferri",entryPointId:"patinete-arrival",travelMode:"scooter",requiresDiscovery:false}]},
      scooter:{id:"rental-patinete",present:true,asset:"assets/patinette/juan-patinette-parked.png",position:{x:835,y:465},approach:{x:790,y:470}},
      scriptedRoutes:[{id:"begona-terrace-service",actorId:"begona",trigger:"talk",waypoints:[{x:300,y:465}],purpose:"Begoña service position, held clear of Juan’s chair."},{id:"begona-terrace-return",actorId:"begona",trigger:"juan-stands-up",waypoints:[{x:510,y:455}],purpose:"Begoña returns from the terrace to the entrance after Juan stands up."}],
      characters:[{id:"begona",name:"Begoña",enabled:true,hidden:true,spawn:{x:535,y:455,facing:"left"},roaming:{enabled:false},sprite:{idle:"assets/characters/begona/reference/begona-idle-master-v01.png",walkFrames:["assets/characters/begona/walk/begona-walk-01.png","assets/characters/begona/walk/begona-walk-02.png","assets/characters/begona/walk/begona-walk-03.png","assets/characters/begona/walk/begona-walk-04.png","assets/characters/begona/walk/begona-walk-05.png","assets/characters/begona/walk/begona-walk-06.png"],frameMs:170,portrait:"assets/characters/begona/portraits/begona-speaker-portrait.png",idleFacingIntervalMs:3000},scale:{height:260},interaction:{verbs:["LOOK","TALK"],look:"Begoña is serving a customer at the terrace table.",talk:"Begoña is busy serving the terrace."}},{id:"juan-terrace-seat",name:"Juan (seated at terrace table)",enabled:true,hidden:true,spawn:{x:395,y:465,facing:"left"},roaming:{enabled:false},sprite:{idle:"assets/characters/juan/cerveceria-101/juan-101-seated-right-stool-v03.png"},scale:{height:230},interaction:{verbs:["LOOK"],look:"Juan has taken the right-hand chair at the terrace table."}},{id:"leo-terrace-seat",name:"Leo",enabled:true,spawn:{x:300,y:465,facing:"right"},roaming:{enabled:false},sprite:{idle:"assets/characters/leo/idle/seated/leo-seated-idle-01.png",idleFrames:["assets/characters/leo/idle/seated/leo-seated-idle-01.png","assets/characters/leo/idle/seated/leo-seated-idle-02.png"],frameMs:1500,idleFrameMinMs:1500,idleFrameMaxMs:1500,portrait:"assets/characters/leo/leo-speaker-portrait.png"},scale:{height:230},interaction:{verbs:["LOOK","TALK"],look:"Leo is enjoying a relaxed moment at the terrace table.",talk:"Leo grins. “A good table, good company, and something cold to drink. That's the life.”"}}],

      background:{src:"assets/scenes/scene-07-cerveceria-101/SC07_Cerveceria_101_Exterior_Day.png"},
      performanceBackground:{src:"assets/scenes/scene-07-cerveceria-101/SC07_Cerveceria_101_Exterior_Performance_Night.png",activation:"future-meeting-milestone-tbd"},
      walkable:[poly("cerveceria-terrace-floor",[{x:0,y:365},{x:960,y:365},{x:960,y:540},{x:0,y:540}])],
      obstacles:[
        poly("cerveceria-building-and-terrace-wall",[{x:0,y:0},{x:960,y:0},{x:960,y:360},{x:0,y:360}]),
        poly("cerveceria-left-terrace-planter",[{x:0,y:405},{x:105,y:405},{x:105,y:540},{x:0,y:540}]),
      ],
      entryPoints:[
        {id:"patinete-arrival",x:120,y:485,facing:"right"},
        {id:"from-interior",x:600,y:500,facing:"down"}
      ],
      objects:[
        {id:"cerveceria-entrance",name:"Cervecería 101 entrance",anchor:{x:560,y:300},interactionPoints:[{x:470,y:455},{x:620,y:455}],layer:"background",verbs:["LOOK","USE"]},
        {id:"cerveceria-meeting-table",name:"Meeting table",anchor:{x:340,y:365},interactionPoints:[{x:300,y:465},{x:395,y:465}],layer:"background",verbs:["LOOK","USE"]},
        {id:"cerveceria-background-guests",name:"Two locals at their table",anchor:{x:795,y:365},interactionPoints:[{x:730,y:465}],layer:"background",verbs:["LOOK"]},
        {id:"rental-patinete",name:"Juan's patinete",anchor:{x:835,y:465},interactionPoints:[{x:790,y:470},{x:890,y:475}],layer:"characters",verbs:["LOOK","USE"]}
      ],
      hotspots:[
        rect("cerveceria-entrance","Cervecería 101 entrance",510,125,190,255,"The arched wooden doors lead into Cervecería 101. The terrace smells of grilled tapas and warm evenings.",["LOOK","USE"],{approach:[{x:470,y:455},{x:620,y:455}]}),
        rect("cerveceria-meeting-table","Terrace meeting table",260,285,175,145,"A good spot for a quiet drink and a conversation. The chairs leave room for two.",["LOOK","USE"],{approach:[{x:285,y:455},{x:405,y:455}]}),
        rect("cerveceria-background-guests","Two locals enjoying a beer",700,270,190,150,"Two regulars are deep in conversation. They look perfectly content to stay out of Juan's business.",["LOOK"]),
        rect("rental-patinete","Juan's patinete",585,350,305,185,"Juan's parked electric patinete.",["LOOK","USE"],{regions:[{x:720,y:435,width:190,height:100},{x:785,y:350,width:65,height:100}],approach:[{x:790,y:470},{x:900,y:475}]})
      ],
      exits:[{id:"exit-cerveceria-interior",name:"Enter Cervecería 101",bounds:{x:510,y:125,width:190,height:255},destinationSceneId:"cerveceria-101-interior",targetEntryPointId:"from-exterior",exitType:"door",travelMode:"walk",directionality:"two-way-explicit",availability:"always",unavailableFeedback:"The bar entrance is not available right now."}],
      states:{},
      depth:{scaleByFootY:[{y:365,scale:.82},{y:540,scale:1}],actorScaleMultiplier:1,npcScaleMultiplier:1,layers:["background","behind-characters","characters","foreground"]}
    }
    ,
    {
      id:"cerveceria-101-interior",name:"Cervecería 101 · Interior",size:{width:960,height:540},
      worldLocation:{id:"cerveceria-101-interior",name:"Cervecería 101 Interior",environment:"indoor",scooterAccess:false,connections:[{to:"cerveceria-101",entryPointId:"from-interior",travelMode:"walk",requiresDiscovery:false}]},
      background:{src:"assets/scenes/scene-08-cerveceria-101-interior/SC08_Cerveceria_101_Interior_Base.png"},
      walkable:[poly("cerveceria-interior-open-floor",[{x:0,y:390},{x:960,y:390},{x:960,y:540},{x:0,y:540}])],
      obstacles:[
        poly("cerveceria-left-door-frame-and-wall",[{x:0,y:0},{x:80,y:0},{x:80,y:390},{x:0,y:390}]),
        poly("cerveceria-back-bar-counter",[{x:350,y:250},{x:875,y:250},{x:875,y:390},{x:350,y:390}]),
        poly("cerveceria-left-barrel-decor",[{x:0,y:430},{x:170,y:430},{x:170,y:540},{x:0,y:540}]),
        poly("cerveceria-right-side-table-decor",[{x:790,y:455},{x:960,y:455},{x:960,y:540},{x:790,y:540}])
      ],
      entryPoints:[{id:"from-exterior",x:200,y:455,facing:"right"}],
      scriptedRoutes:[{id:"begona-terrace-exit",actorId:"begona",trigger:"talk",waypoints:[{x:305,y:395},{x:305,y:415},{x:170,y:455}],purpose:"Begoña leaves the bar and approaches the terrace doorway."}],
      characters:[{id:"begona",name:"Begoña",enabled:true,spawn:{x:735,y:395,facing:"left"},interactionPoints:[{x:665,y:410},{x:805,y:410}],roaming:{enabled:false},sprite:{idle:"assets/characters/begona/reference/begona-idle-master-v01.png",walkFrames:["assets/characters/begona/walk/begona-walk-01.png","assets/characters/begona/walk/begona-walk-02.png","assets/characters/begona/walk/begona-walk-03.png","assets/characters/begona/walk/begona-walk-04.png","assets/characters/begona/walk/begona-walk-05.png","assets/characters/begona/walk/begona-walk-06.png"],frameMs:170,portrait:"assets/characters/begona/portraits/begona-speaker-portrait.png",idleFacingIntervalMs:3000},scale:{height:260},interaction:{verbs:["LOOK","TALK"],look:"Begoña, the Cervecería 101 bartender, stands behind the counter, ready to serve the bar’s customers.",talk:"Begoña is busy behind the bar."}},{id:"clara-101",name:"Clara",enabled:true,spawn:{x:485,y:535,facing:"right"},roaming:{enabled:false},sprite:{idle:"assets/characters/clara/101/clara-101-seated-01.png",idleFrames:["assets/characters/clara/101/clara-101-seated-01.png","assets/characters/clara/101/clara-101-seated-02.png"],frameMs:850,idleFrameMinMs:850,idleFrameMaxMs:850},scale:{height:260},interaction:{verbs:["LOOK","TALK"],look:"Clara is sitting comfortably at the bar, one leg crossed over the other.",talk:"Clara smiles and gives Juan her attention."}},{id:"juan-right-stool",name:"Juan (seated)",enabled:true,hidden:true,spawn:{x:585,y:535,facing:"left"},roaming:{enabled:false},sprite:{idle:"assets/characters/juan/cerveceria-101/juan-101-seated-right-stool-v03.png"},scale:{height:260},interaction:{verbs:["LOOK"],look:"Juan has claimed the right-hand stool. A rare moment of relaxation."}}],
      foregroundOcclusion:[{id:"cerveceria-beer-draft",actorOrder:{begona:"behind"},points:[{x:105,y:65},{x:205,y:65},{x:205,y:220},{x:105,y:220}]},{id:"cerveceria-bar-front",actorOrder:{begona:"behind"},points:[{x:350,y:250},{x:875,y:250},{x:875,y:390},{x:350,y:390}]}],
      objects:[
        {id:"cerveceria-bar-counter",name:"Spanish bar counter",anchor:{x:620,y:320},interactionPoints:[{x:425,y:430},{x:620,y:430},{x:760,y:430}],layer:"background",verbs:["LOOK","USE"]},
        {id:"cerveceria-bar-stools",name:"Two bar stools",anchor:{x:520,y:370},interactionPoints:[{x:450,y:430},{x:585,y:430}],layer:"background",verbs:["LOOK"]},
        {id:"cerveceria-left-barrel",name:"Barrel table and lantern",anchor:{x:95,y:480},interactionPoints:[{x:190,y:485}],layer:"background",verbs:["LOOK"]},
        {id:"cerveceria-right-side-table",name:"Ceramic jug and flowers",anchor:{x:865,y:485},interactionPoints:[{x:775,y:485}],layer:"background",verbs:["LOOK"]}
      ],
      hotspots:[
        rect("cerveceria-interior-exit","Terrace entrance",0,70,220,360,"The open wooden doors lead straight back to the terrace.",["LOOK","USE"],{approach:[{x:150,y:455}]}),
        rect("cerveceria-bar-counter","Spanish bar counter",350,205,535,190,"A proper Spanish bar counter, with beer taps, bottles, glasses and a well-used coffee machine.",["LOOK","USE"],{approach:[{x:425,y:430},{x:620,y:430},{x:760,y:430}]}),
        rect("begona","Begoña",655,105,165,285,"Begoña is working behind the bar counter by the coffee machine.",["LOOK","TALK"],{approach:[{x:650,y:430},{x:820,y:430}]}),rect("clara-101","Clara",370,175,230,355,"Clara is seated on the left bar stool, legs crossed, gently dangling one foot.",["LOOK","TALK"],{approach:[{x:425,y:455},{x:550,y:455}]}),
        rect("cerveceria-bar-stools","Two bar stools",445,325,190,115,"Two red-topped stools sit at the counter. Just enough room for a couple of customers.",["LOOK","USE"],{approach:[{x:425,y:430},{x:585,y:455}]}),
        rect("cerveceria-left-barrel","Barrel table and lantern",0,415,170,125,"A small barrel table with a checkered cloth, olives and a lantern. A cosy corner, well away from the main route.",["LOOK"],{approach:[{x:190,y:485}]}),
        rect("cerveceria-right-side-table","Ceramic jug and flowers",790,430,170,110,"A little side table with a ceramic jug, lemons and bright flowers.",["LOOK"],{approach:[{x:775,y:485}]})
      ],
      exits:[{id:"exit-cerveceria-terrace",name:"Return to terrace",bounds:{x:0,y:70,width:220,height:360},destinationSceneId:"cerveceria-101-exterior",targetEntryPointId:"from-interior",exitType:"door",travelMode:"walk",directionality:"two-way-explicit",availability:"always",unavailableFeedback:"The terrace entrance is not available right now."}],
      states:{},
      depth:{scaleByFootY:[{y:390,scale:.82},{y:540,scale:1}],actorScaleMultiplier:1,npcScaleMultiplier:1,layers:["background","behind-characters","characters","foreground"]}
    }

  ];
})(window);
