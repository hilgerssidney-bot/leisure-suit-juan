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
   persuasion:{speaker:'JUAN',text:'“I was wondering if you could help me find something rather unusual.”',choices:[
    {label:'“You must have all sorts tucked away in a shop like this.”',next:'compliment'},
    {label:'“Never mind. I will have another look.”',next:'leave'}
   ]},
   compliment:{speaker:'JOSE',text:'“I do keep a few unusual things. Some are in the stockroom.”',choices:[
    {label:'“Could you check whether you have something like that?”',next:'request'},
    {label:'“Forget I asked.”',next:'leave'}
   ]},
   request:{speaker:'JUAN',text:'“Would you mind checking for me? It should be quite distinctive.”',choices:[
    {label:'Let José check the stockroom',setFlags:{_joseStockroomRequestPending:true},end:true}
   ]},
   leave:{speaker:'JOSE',text:'“As you wish.”',choices:[]}
  }
 });
})(window);
