/* Canonical authored dialogue data. Both Game Runtime and Scene Lab load this file. */
(function(root){
 'use strict';
 const sergio={
 speaker:'SERGIO',start:'opening',
 nodes:{
  opening:{text:'¡Juan! ¡Mi vecino favorito! You arrive just in time. I have been waiting for the world to discover my latest brilliant idea.',choices:[
   {label:'You look pleased with yourself.',next:'pleased'},
   {label:'Since when do you have brilliant ideas?',next:'sinceWhen'},
   {label:'What are you up to?',next:'business'}
  ]},
  pleased:{text:'Because, amigo, I am no longer merely Sergio from next door. I am Sergio, entrepreneur! It has a certain ring to it, no?',choices:[
   {label:'All right, Señor Empresario. What is the business?',next:'business'},
   {label:'Since when?',next:'sinceWhen'},
   {label:'I might need a favour.',next:'card'}
  ]},
  sinceWhen:{text:'Since I noticed that half of Villena is always going somewhere and the other half is complaining about the walk. I saw an opportunity. A man of vision must act!',choices:[
   {label:'So what exactly are you offering?',next:'business'},
   {label:'And you are the man of vision?',next:'vision'},
   {label:'Could I get one of your cards?',next:'card'}
  ]},
  vision:{text:'Who else? I have the moustache, I have the cigar, I have the business instinct. The paperwork is less exciting, but we do not speak of that.',choices:[
   {label:'Tell me about this business.',next:'business'},
   {label:'I may have a small favour to ask.',next:'card'}
  ]},
  business:{text:'Electric patinetes, amigo! Little stations around Villena. You take a scooter, ride where you need to go, then leave it at another station. No parking headaches, no sweaty shirt. Modern life!',choices:[
   {label:'So the card unlocks the rides?',next:'howItWorks'},
   {label:'Sounds expensive.',next:'expensive'},
   {label:'Could I get one of those cards?',next:'card'}
  ]},
  howItWorks:{text:'¡Exactamente! The card gives you access to the rides. Pick up a patinete at one station, leave it at another. Simple. Even you can manage it, Juan.',choices:[
   {label:'I will try not to take that personally.',next:'banter'},
   {label:'Could I get a card?',next:'card'},
   {label:'What does it cost?',next:'expensive'}
  ]},
  banter:{text:'Good! I need customers, not wounded feelings. And you will be doing me a favour by making the service look popular.',choices:[
   {label:'Then give me a card.',next:'card'},
   {label:'I am still not convinced.',next:'expensive'}
  ]},
  expensive:{text:'Walking is free, of course. But it is also slow, hot and terrible for a man wearing decent trousers. My service is practically a public health initiative.',choices:[
   {label:'You make a persuasive case. Can I have a card?',next:'card'},
   {label:'I will keep walking for now.',next:'later'},
   {label:'How does the card work?',next:'howItWorks'}
  ]},
  card:{text:'For you, Juan? Claro que sí. I can arrange a card. Neighbours must help one another. Although...',choices:[
   {label:'There is an “although”, is there?',next:'trade'},
   {label:'What do you want in return?',next:'want',setFlags:{sergioAskedCard:true}},
   {label:'I will come back to you.',next:'later'}
  ]},
  trade:{text:'There is always an “although” with a new business. I have expenses, batteries, stations, paperwork. A little appreciation would not hurt.',choices:[
   {label:'What sort of appreciation?',next:'want',setFlags:{sergioAskedCard:true}},
   {label:'I will think about it.',next:'promise',setFlags:{sergioAskedCard:true}},
   {label:'Maybe another time.',next:'later'}
  ]},
  want:{text:'Between you and me, amigo, I am starving. I want something fresh, sweet and juicy. A little sunshine in the hand. Not a sandwich, not another cigar. Something from this lovely Valencian soil.',choices:[
   {label:'You are being very mysterious.',next:'hint'},
   {label:'I will see what I can find.',next:'promise'},
   {label:'Maybe later.',next:'later'}
  ]},
  hint:{text:'Mysterious? I am practically giving you the answer! Fresh, sweet, full of juice, grown under our sun. Bring me a little taste of home and we have a deal.',choices:[
   {label:'All right. I will look around.',next:'promise'},
   {label:'You can wait a little longer.',next:'later'}
  ]},
  promise:{text:'That is the spirit! No rush, amigo. But if you find something fresh and juicy, you know where to find me.',choices:[]},
  later:{text:'Whenever you are ready, Juan. The business will still be here. And, sadly, so will my hunger.',choices:[]}
 }
};
 const mariCarmen={speaker:'MARICARMEN',portrait:'assets/characters/maricarmen/portraits/maricarmen-talk.png',start:'ring',nodes:{ring:{text:'MariCarmen looks at the ring in her hand, then back at Juan. “You remembered what I said. This is not just a pretty trinket, is it?”',choices:[{label:'I want you to know I am serious about us.',text:'I want you to know I am serious about us.',next:'commitment'},{label:'You deserve something special.',text:'You deserve something special.',next:'special'}]},commitment:{text:'“That is what I wanted to hear, Juan. No more half-hearted promises.”',choices:[{label:'Then let me make it up to you.',text:'Then let me make it up to you.',next:'glamour'}]},special:{text:'“Then perhaps you are finally beginning to understand me.”',choices:[{label:'I am listening.',text:'I am listening.',next:'glamour'}]},glamour:{text:'MariCarmen smiles, sets down her gardening things and gives Juan a confident, playful look. “Come on then. Let us see if you can keep up.”',choices:[]}}};
 const begonaTerraceOrder={
  speaker:'BEGOÑA',
  start:'takeOrder',
  nodes:{
   takeOrder:{text:'What would you like?',choices:[
    {label:'A horchata. In a champagne glass. With one of those tiny umbrellas.',next:'horchata'},
    {label:'A gazpacho martini. Extra olives. Make it look expensive.',next:'gazpacho'},
    {label:'A café con leche in a coconut. I want to feel tropical.',next:'coffee'}
   ]},
   horchata:{text:'A horchata in a champagne glass. Naturally. Very sophisticated.',choices:[
    {label:'I do like to keep things classy.',next:'payment'}
   ]},
   gazpacho:{text:'Gazpacho. In a martini glass. With olives. I see we are testing the limits of hospitality.',choices:[
    {label:'I prefer my vegetables with a little ceremony.',next:'payment'}
   ]},
   coffee:{text:'A café con leche in a coconut. You do realise this is a bar, not a beach resort?',choices:[
    {label:'A man can dream, Begoña.',next:'payment'}
   ]},
   payment:{text:'Very funny. That will be €4.50. I take payment before serving.',choices:[
    {label:'There is just one small problem. I do not have any money.',next:'noMoney'}
   ]},
   noMoney:{text:'Then you have successfully ordered yourself absolutely nothing.',choices:[]}
  }
 };
 const begonaLeoTerraceOrder={speaker:'BEGOÑA',start:'takeOrder',nodes:{
  takeOrder:{speaker:'BEGOÑA',text:'All right, Leo. What can I get you?',choices:[{label:'I haven’t decided yet.',next:'notDecided'}]},
  notDecided:{speaker:'LEO',text:'I haven’t decided yet. I’m still considering my options.',choices:[{label:'Continue',next:'begonaReply'}]},
  begonaReply:{speaker:'BEGOÑA',text:'You made me come all the way out here and you haven’t decided?',choices:[{label:'There’s just one small problem. I don’t have any money.',next:'noMoney'}]},
  noMoney:{speaker:'BEGOÑA',text:'Then you have successfully ordered yourself absolutely nothing.',choices:[]}
 }};
 const leoTerraceRequest={speaker:'LEO',start:'opening',nodes:{
  opening:{text:'Juan! Come here a minute.',choices:[{label:'What’s up?',next:'drink'}]},
  drink:{text:'I could do with a drink, but there’s one little problem.',choices:[{label:'Begoña?',next:'begona'}]},
  begona:{text:'Exactly. I don’t want to deal with her. Could you ask her to come over and take my order?',choices:[{label:'You want me to get her?',next:'notDecided'}]},
  notDecided:{text:'That’s right. Get her to come over first. I haven’t decided what I want yet!',choices:[{label:'All right. I’ll ask her.',next:'go',setFlags:{leoTerraceOrderRequested:true}}]},
  go:{text:'Thanks, amigo. Just get her to take the order. We’ll work out the drink afterwards.',choices:[]}
 }};
 const leoTerraceAftermath={speaker:'LEO',start:'opening',nodes:{
  opening:{text:'Well, that went brilliantly.',choices:[{label:'Sorry, mate. I told you I had no money.',next:'sorry'}]},
  sorry:{text:'Never mind. I’m not thirsty anyway.',choices:[{label:'You just said you wanted a drink!',next:'changed'}]},
  changed:{text:'Changed my mind. I’ll come back tonight. I hear there’s a party here.',choices:[{label:'Sounds like a plan.',next:'leave'}]},
  leave:{text:'See you tonight, amigo!',choices:[]}
 }};
 const ambient={
  nigel:{look:['Nigel gives Juan a long, unimpressed look.','Nigel seems to be guarding his nap.','Nigel looks as though he has seen this all before.'],talk:['Must we really go through all this?','I had a perfectly good nap planned.','Bóbi, please. Try to behave like a civilised dog.']},
  bobi:{look:['Bóbi tilts his head and wags his tail.','Bóbi sniffs around, curious about everything.','Bóbi looks ready for whatever happens next.'],talk:['Woof! What is happening?','I found something! I think. Maybe.','Juan! Juan! Look what I can do!']}
 };
 root.LSJDialogueData={sergio,mariCarmen,begonaTerraceOrder,begonaLeoTerraceOrder,leoTerraceRequest,leoTerraceAftermath,ambient};
})(typeof window!=='undefined'?window:globalThis);
