/* Canonical José greeting and post-pickup persuasion conversation. */
(function(root){
 'use strict';
 root.LSJJoseDialogue=Object.freeze({
  speaker:'JOSE',start:'greeting',
  nodes:{
   greeting:{speaker:'JOSE',text:'“Buenas, Juan. What can I do for you?”',choices:[
    {label:'“Hi, José. No, just browsing for now.”',next:'browse'}
   ]},
   browse:{speaker:'JOSE',text:'“No problem, amigo. Take your time.”',choices:[]},
   persuasion:{speaker:'JOSE',text:'“You were looking for something, Juan?”',choices:[
    {label:'“You keep an impressive shop, José. You must have all sorts tucked away.”',next:'compliment'},
    {label:'“Never mind. I will have another look.”',next:'leave'}
   ]},
   compliment:{speaker:'JOSE',text:'“Gracias. I try to keep a little of everything. Though the unusual things are not always on the shelves.”',choices:[
    {label:'“So the really unusual things are in the stockroom?”',next:'request'},
    {label:'“Never mind. I will have another look.”',next:'leave'}
   ]},
   request:{speaker:'JOSE',text:'“Some of them. What exactly are you after?”',choices:[
    {label:'“Something rather unusual. I was hoping you could check for me.”',next:'send'},
    {label:'“Forget I asked.”',next:'leave'}
   ]},
   send:{speaker:'JOSE',text:'“Certainly. Let me have a look out back.”',choices:[
    {label:'“Thanks, José.”',setFlags:{_joseStockroomRequestPending:true},end:true}
   ]},
   leave:{speaker:'JOSE',text:'“As you wish.”',choices:[]}
  }
 });
})(window);
