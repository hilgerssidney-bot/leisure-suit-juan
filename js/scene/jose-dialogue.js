/* Canonical José persuasion conversation shared by Production and Scene Lab. */
(function(root){
 'use strict';
 root.LSJJoseDialogue=Object.freeze({
  speaker:'JOSE',
  start:'greeting',
  nodes:{
   greeting:{speaker:'JOSE',text:'“Buenas, Juan. What can I do for you?”',choices:[
    {label:'“You keep an impressive shop, José. You must have all sorts tucked away.”',next:'shop'},
    {label:'“Just looking around, thanks.”',next:'browse'}
   ]},
   shop:{speaker:'JUAN',text:'“You keep an impressive shop, José. You must have all sorts tucked away.”',choices:[
    {label:'Continue',next:'unusual'},
    {label:'“Never mind. I will have another look.”',next:'leave'}
   ]},
   unusual:{speaker:'JOSE',text:'“Gracias. I try to keep a little of everything. Though the unusual things are not always on the shelves.”',choices:[
    {label:'“So the really unusual things are in the stockroom?”',next:'stockroom'},
    {label:'“Just looking around, thanks.”',next:'browse'}
   ]},
   stockroom:{speaker:'JOSE',text:'“Some of them. What exactly are you after?”',choices:[
    {label:'“Something rather unusual. I was hoping you could check for me.”',next:'request'},
    {label:'“Nothing urgent. Forget I asked.”',next:'leave'}
   ]},
   request:{speaker:'JUAN',text:'“Something rather unusual. I was hoping you could check for me.”',choices:[
    {label:'Let José check the stockroom',setFlags:{_joseStockroomRequestPending:true},end:true}
   ]},
   browse:{speaker:'JOSE',text:'“Take your time, amigo.”',choices:[]},
   leave:{speaker:'JOSE',text:'“As you wish.”',choices:[]}
  }
 });
})(window);
