/* Canonical José exit-bust and Clara-plan exchange. */
(function(root){
 'use strict';
 root.LSJJoseBustDialogue=Object.freeze({
  speaker:'JOSE',
  start:'caught',
  nodes:{
   caught:{speaker:'JOSE',text:'¡Eh, Juan! Those are Ferri stock, not souvenirs. Hand them over. José takes back: {confiscated}.',choices:[{label:'Continue',next:'juan-explains'}]},
   'juan-explains':{speaker:'JUAN',text:'All right, you caught me. I just thought I could use it. That's all.',choices:[{label:'Continue',next:'jose-offer'}]},
   'jose-offer':{speaker:'JOSE',text:'A tool for Clara, perhaps? I've had my eye on her for quite some time. If you want a proper tool, I need something in return. Bring me these four ingredients, one at a time, and I'll reward you with a tool for each. And perhaps you can put in a good word for me.',choices:[{label:'What does the note say?',next:'ingredient-note'}]},
   'ingredient-note':{speaker:'JOSE',text:'“Tears of a bitter sun.” “The blood of a grape that has grown old.” “The bones of the sleeping sea.” “The golden sweat of a thousand workers.” Four ingredients. Four tools. And no more helping yourself to my stock.',choices:[{label:'I will see what I can find.',setFlags:{joseIngredientNoteReceived:true},end:true}]}
  }
 });
})(window);
