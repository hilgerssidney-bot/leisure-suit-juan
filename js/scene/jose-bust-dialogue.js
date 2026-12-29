/* Canonical José exit-bust and Clara-plan exchange. */
(function(root){
 'use strict';
 root.LSJJoseBustDialogue=Object.freeze({
  speaker:'JOSE',
  start:'caught',
  nodes:{
   caught:{speaker:'JOSE',text:'¡Eh, Juan! Those are Ferri stock, not souvenirs. Hand them over. José takes back: {confiscated}.',choices:[{label:'Continue',next:'juan-explains'}]},
   'juan-explains':{speaker:'JUAN',text:'All right, you caught me. I have no money. I was trying to get a proper tool because I want to do something special for Clara.',choices:[{label:'Continue',next:'jose-offer'}]},
   'jose-offer':{speaker:'JOSE',text:'Clara, eh? If you want something, I need something in return. I have a special little project in mind, and these four ingredients would help. Take this note. Bring them to me one at a time, and I will reward you with a proper tool for each.',choices:[{label:'What does the note say?',next:'ingredient-note'}]},
   'ingredient-note':{speaker:'JOSE',text:'“Tears of a bitter sun.” “The blood of a grape that has grown old.” “The bones of the sleeping sea.” “The golden sweat of a thousand workers.” Four ingredients. Four tools. And no more helping yourself to my stock.',choices:[{label:'I will see what I can find.',setFlags:{joseIngredientNoteReceived:true},end:true}]}
  }
 });
})(window);
