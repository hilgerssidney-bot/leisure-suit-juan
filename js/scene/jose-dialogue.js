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
    {label:'“I was wondering if you could help me find something rather unusual.”',next:'compliment'},
    {label:'“Never mind. I will have another look.”',next:'leave'}
   ]},
   compliment:{speaker:'JOSE',text:'“Well, this is quite a shop. We have a bit of everything.”',choices:[
    {label:'“You must have all sorts tucked away in a shop like this.”',next:'request'},
    {label:'“Forget I asked.”',next:'leave'}
   ]},
   request:{speaker:'JOSE',text:'“Some of the more unusual things might be in the stockroom.”',choices:[
    {label:'“Could you check whether you have something like that?”',next:'send'},
    {label:'“Never mind. I will have another look.”',next:'leave'}
   ]},
   send:{speaker:'JOSE',text:'“Certainly. Let me have a look out back.”',choices:[
    {label:'“Thanks, José.”',setFlags:{_joseStockroomRequestPending:true},end:true}
   ]},
   leave:{speaker:'JOSE',text:'“As you wish.”',choices:[]}
  }
 });
})(window);
