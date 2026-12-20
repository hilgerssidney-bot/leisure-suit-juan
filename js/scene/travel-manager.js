/* Scene-agnostic patinete travel state machine. Rendering and scene animation are host responsibilities. */
(function(root){
  'use strict';
  class TravelManager{
    constructor({worldRegistry,sceneRegistry,onStateChange=()=>{}}={}){
      if(!worldRegistry||!sceneRegistry)throw new Error('worldRegistry and sceneRegistry are required');
      this.world=worldRegistry;this.scenes=sceneRegistry;this.onStateChange=onStateChange;
      this.phase='idle';this.session=null;
    }
    snapshot(){return Object.freeze({phase:this.phase,sourceLocationId:this.session?.sourceLocationId||null,destinationLocationId:this.session?.destinationLocationId||null,ridesRemaining:this.session?.rideCard?.credits??null});}
    emit(){this.onStateChange(this.snapshot());return this.snapshot();}
    start({sourceLocationId,rideCard,discoveredLocationIds=[],storyFlags={},returnLocationId=null}={}){
      if(this.phase!=='idle')throw new Error('Travel is already in progress');
      const source=this.world.get(sourceLocationId);
      if(!source)throw new Error('Unknown source world location '+sourceLocationId);
      if(!source.scooterAccess||source.environment!=='outdoor')throw new Error('No authored scooter access at this location');
      if(!rideCard||rideCard.valid!==true||!Number.isInteger(rideCard.credits)||rideCard.credits<=0)throw new Error('A valid ride card with credits is required');
      if(rideCard.credits===1&&(!returnLocationId||!source.connections?.some(c=>c.to===returnLocationId&&c.travelMode==='scooter')))throw new Error('The reserved return destination is not connected from this location');
      this.session={sourceLocationId,rideCard,discoveredLocationIds:[...discoveredLocationIds],storyFlags:{...storyFlags},returnLocationId,destinationLocationId:null,connection:null,plan:null};
      this.phase='approaching-scooter';return this.emit();
    }
    mounted(){
      this.requirePhase('approaching-scooter');
      this.phase='selecting-destination';return this.emit();
    }
    destinations(){
      this.requirePhase('selecting-destination');
      return this.world.getAvailableDestinations(this.session.sourceLocationId,{
        discoveredLocationIds:this.session.discoveredLocationIds,storyFlags:this.session.storyFlags,
        ridesRemaining:this.session.rideCard.credits,returnLocationId:this.session.returnLocationId
      });
    }
    cancel(){
      this.requirePhase('selecting-destination');
      this.session=null;this.phase='idle';return this.emit();
    }
    confirmDestination(destinationLocationId){
      this.requirePhase('selecting-destination');
      const available=this.destinations();
      const destination=available.find(item=>item.id===destinationLocationId);
      if(!destination)throw new Error('Destination is not currently available');
      const source=this.world.get(this.session.sourceLocationId);
      const connection=(source.connections||[]).find(c=>c.to===destinationLocationId&&c.travelMode==='scooter');
      if(!connection)throw new Error('No authored scooter connection to destination');
      const destinationScene=this.scenes.get(destination.sceneId);
      const arrival=(destinationScene?.entryPoints||[]).find(p=>p.id===connection.entryPointId);
      if(!arrival)throw new Error('Authored destination entry point is missing');
      const sourceScene=this.scenes.get(source.sceneId);
      this.session.destinationLocationId=destination.id;
      this.session.connection=connection;
      this.session.plan=root.LSJPatineteTravel.createTravelPlan({sourceScene,destinationScene,arrivalPoint:{x:arrival.x,y:arrival.y}});
      this.phase='confirmed';return this.emit();
    }
    beginDeparture(){this.requirePhase('confirmed');this.phase='departing';return this.emit();}
    departed(){this.requirePhase('departing');this.phase='in-transit';return this.emit();}
    arrived(){this.requirePhase('in-transit');this.phase='dismounting';return this.emit();}
    complete(){
      this.requirePhase('dismounting');
      this.session.rideCard.credits-=1;
      const result=Object.freeze({sourceLocationId:this.session.sourceLocationId,destinationLocationId:this.session.destinationLocationId,ridesRemaining:this.session.rideCard.credits,plan:this.session.plan});
      this.session=null;this.phase='idle';this.emit();return result;
    }
    requirePhase(expected){if(this.phase!==expected)throw new Error('Invalid travel phase: expected '+expected+', got '+this.phase);}
  }
  root.LSJTravelManager=Object.freeze({TravelManager});
})(window);
