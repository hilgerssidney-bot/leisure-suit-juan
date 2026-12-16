/* Authored collision and walkable geometry for the two reference scenes.
   Coordinates are logical 960x540 canvas coordinates, measured against the current PNG backgrounds. */
(function(root){
  const poly=(id,points)=>({id,points});
  root.LSJSceneData=[
    {
      id:"bedroom",name:"Villena bedroom",size:{width:960,height:540},background:{src:"assets/bedroom.png"},
      walkable:[
        poly("tiled-floor",[
          {x:0,y:340},{x:105,y:342},{x:175,y:355},{x:270,y:360},
          {x:350,y:352},{x:430,y:355},{x:500,y:365},{x:560,y:382},
          {x:590,y:390},{x:620,y:396},{x:660,y:405},{x:760,y:420},{x:850,y:425},
          {x:960,y:430},{x:960,y:540},{x:0,y:540}
        ])
      ],
      obstacles:[
        poly("left-plant-pot",[{x:105,y:365},{x:205,y:365},{x:205,y:430},{x:105,y:430}]),
        poly("bedroom-chair",[{x:365,y:300},{x:505,y:300},{x:505,y:390},{x:365,y:390}]),
        poly("dresser-and-mirror",[{x:390,y:245},{x:570,y:245},{x:570,y:375},{x:390,y:375}]),
        poly("bed-footprint",[{x:640,y:300},{x:900,y:300},{x:900,y:420},{x:640,y:420}]),
        poly("right-nightstand",[{x:900,y:335},{x:960,y:335},{x:960,y:435},{x:900,y:435}])
      ],
      entryPoints:[{id:"start",x:470,y:440,facing:"left"}],
      objects:[
        {id:"bedside-table",name:"Bedside table",anchor:{x:900,y:420},interactionPoints:[{x:820,y:460},{x:820,y:495}],layer:"characters",verbs:["LOOK","USE","OPEN","PICK UP"]},
        {id:"bedroom-door",name:"Bedroom door",anchor:{x:40,y:350},interactionPoints:[{x:115,y:425},{x:115,y:490}],layer:"background",verbs:["LOOK","USE","OPEN","CLOSE"]},
        {id:"window",name:"Window",anchor:{x:240,y:220},interactionPoints:[{x:280,y:390},{x:330,y:410}],layer:"background",verbs:["LOOK","OPEN","CLOSE"]},
        {id:"dresser",name:"Dresser",anchor:{x:485,y:360},interactionPoints:[{x:320,y:430},{x:650,y:430}],layer:"characters",verbs:["LOOK","OPEN","CLOSE","USE"]}
      ],
      depth:{scaleByFootY:[{y:352,scale:.68},{y:540,scale:.98}],layers:["background","behind-characters","characters","foreground"]}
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
