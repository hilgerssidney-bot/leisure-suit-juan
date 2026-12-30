/* Canonical José exit-bust and four-ingredient tool exchange. */
(function(root){
 'use strict';
 root.LSJJoseBustDialogue=Object.freeze({
  speaker:'JOSE',
  start:'caught',
  nodes:{
   caught:{speaker:'JOSE',text:'¡Eh, Juan! Those are Ferri stock, not souvenirs. Hand them over. José takes back: {confiscated}.',choices:[{label:'Continue',next:'juan-explains'}]},
   'juan-explains':{speaker:'JUAN',text:'All right, you caught me. I just thought I could use it. That's all.',choices:[{label:'Continue',next:'jose-offer'}]},
   'jose-offer':{speaker:'JOSE',text:'You want something, but you don't have the money? Maybe we can work something out. Here, let me give you a note. It's got four ingredients on it. Bring them to me one at a time, and I'll fix you up with a tool for each.',choices:[{label:'What does the note say?',next:'ingredient-note'}]},
   'ingredient-note':{speaker:'JOSE',text:'“Tears of a bitter sun.” “The blood of a grape that has grown old.” “The bones of the sleeping sea.” “The golden sweat of a thousand workers.” Four ingredients. Four tools. Bring them to me one at a time. And no more helping yourself to my stock.',choices:[{label:'I will see what I can find.',setFlags:{joseIngredientNoteReceived:true},end:true}]}
  }
 });
})(window);
