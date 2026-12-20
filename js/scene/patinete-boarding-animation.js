/* Shared mount/dismount frame order. The same authored frames play forward and backward. */
(function(root){
 'use strict';
 function getFrameOrder(frameCount,direction='forward'){
  if(!Number.isInteger(frameCount)||frameCount<1)throw new Error('frameCount must be a positive integer');
  if(direction!=='forward'&&direction!=='reverse')throw new Error('direction must be forward or reverse');
  const order=Array.from({length:frameCount},(_,index)=>index);
  if(direction==='reverse')order.reverse();
  return order;
 }
 root.LSJPatineteBoardingAnimation=Object.freeze({getFrameOrder});
})(window);
