/* Authored collision and walkable geometry for the two reference scenes.
   Coordinates are logical 960x540 canvas coordinates, measured against the current PNG backgrounds. */
(function(root){
  const poly=(id,points)=>({id,points});
  root.LSJSceneData=[
    {
      id:"bedroom",name:"Villena bedroom",size:{width:960,height:540},background:{src:"assets/scenes/scene-01-bedroom/SC01_Bedroom_Base.png"},maps:{bump:"assets/scenes/scene-01-bedroom/SC01_Bump_Normal_Map.png",walkable:"assets/scenes/scene-01-bedroom/SC01_Walkable_Mask.png",depth:"assets/scenes/scene-01-bedroom/SC01_Depth_Map.png",hotspotIds:"assets/scenes/scene-01-bedroom/SC01_Hotspot_ID_Map.png"},
      walkable:[poly("bedroom-floor-and-rug",[
        {x:0,y:445},{x:125,y:445},{x:250,y:445},{x:275,y:405},{x:735,y:405},
        {x:785,y:430},{x:805,y:450},{x:805,y:540},{x:0,y:540}
      ])],
      obstacles:[
        poly("bed-and-bedside-cabinet",[{x:0,y:180},{x:420,y:180},{x:420,y:450},{x:0,y:450}]),
        poly("dresser",[{x:465,y:205},{x:700,y:205},{x:700,y:365},{x:465,y:365}]),
        poly("wardrobe",[{x:650,y:20},{x:830,y:20},{x:830,y:365},{x:650,y:365}]),
        poly("bedroom-door",[{x:845,y:35},{x:960,y:35},{x:960,y:370},{x:845,y:370}]),
        poly("chair",[{x:805,y:335},{x:960,y:335},{x:960,y:540},{x:805,y:540}])
      ],
      characters:[{id:"bobi",name:"Bóbi",enabled:true,spawn:{x:610,y:485,facing:"left"},roaming:{enabled:true,minPauseMs:1100,maxPauseMs:3600,minTravel:55,speed:1.65,collisionRadius:9},sprite:{idle:"assets/characters/bobi/bobi-idle.png",walkFrames:Array.from({length:6},(_,i)=>"assets/characters/bobi/bobi-walk-0"+(i+1)+".png"),portrait:"assets/characters/bobi/bobi-speaker-portrait-v2.png"},scale:{height:104}},{id:"nigel",name:"Nigel",enabled:true,spawn:{x:690,y:500,facing:"left"},roaming:{enabled:true,minPauseMs:2600,maxPauseMs:6200,minTravel:40,speed:1.05,collisionRadius:13},sprite:{idle:"assets/characters/nigel/nigel-idle-01.png",walkFrames:Array.from({length:6},(_,i)=>"assets/characters/nigel/nigel-walk-0"+(i+1)+".png"),portrait:"assets/characters/nigel/nigel-speaker-portrait.png"},scale:{height:64}}],
      entryPoints:[{id:"start",x:500,y:500,facing:"up"}],
      objects:[
        {id:"bedside-table",name:"Bedside table",anchor:{x:900,y:420},interactionPoints:[{x:820,y:460},{x:820,y:495}],layer:"characters",verbs:["LOOK","USE","OPEN","PICK UP"]},
        {id:"bedroom-door",name:"Bedroom door",anchor:{x:40,y:350},interactionPoints:[{x:115,y:425},{x:115,y:490}],layer:"background",verbs:["LOOK","USE","OPEN","CLOSE"]},
        {id:"window",name:"Window",anchor:{x:240,y:220},interactionPoints:[{x:280,y:390},{x:330,y:410}],layer:"background",verbs:["LOOK","OPEN","CLOSE"]},
        {id:"dresser",name:"Dresser",anchor:{x:485,y:360},interactionPoints:[{x:320,y:430},{x:650,y:430}],layer:"characters",verbs:["LOOK","OPEN","CLOSE","USE"]}
      ],
      depth:{scaleByFootY:[{y:405,scale:.70},{y:540,scale:.98}],layers:["background","behind-characters","characters","foreground"]},states:{drawer:{initial:"closed",openAsset:null,visual:"logical-only"},dresser:{initial:"closed",openAsset:"assets/scenes/scene-01-bedroom/SC01_Dresser_Drawers_Open_Overlay.png"},wardrobe:{initial:"closed",openAsset:"assets/scenes/scene-01-bedroom/SC01_Wardrobe_Open_Overlay.png"},window:{initial:"open",openAsset:"assets/scenes/scene-01-bedroom/SC01_Window_Open_Overlay.png",closedAsset:"assets/scenes/scene-01-bedroom/SC01_Window_Closed_Overlay.png"},door:{initial:"closed",openAsset:"assets/scenes/scene-01-bedroom/SC01_Door_Open_Overlay.png"}}
    },
    {
      id:"el-pirata",name:"El Pirata bar",size:{width:960,height:540},background:{src:"assets/el-pirata.png"},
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
      depth:{scaleByFootY:[{y:418,scale:.72},{y:540,scale:.90}],layers:["background","behind-characters","characters","foreground"]}
    }
  ];
})(window);
