/* Short retry exchange used only after José's first stockroom trip, if Juan took nothing. */
(function(root){
 'use strict';
 root.LSJJoseRetryDialogue=Object.freeze({
  speaker:'JOSE',start:'check-again',
  nodes:{
   'check-again':{speaker:'JUAN',text:'“Are you sure there is nothing there? Could you please have another look?”',choices:[
    {label:'Ask José to check once more',next:'jose-agrees'},
    {label:'“Never mind. I will leave it.”',next:'leave'}
   ]},
   'jose-agrees':{speaker:'JOSE',text:'“Está bien, Juan. One more look. But this is the last time.”',choices:[
    {label:'Continue',setFlags:{_joseStockroomRetryPending:true},end:true}
   ]},
   leave:{speaker:'JUAN',text:'“Never mind. I will leave it.”',choices:[]}
  }
 });
})(window);
