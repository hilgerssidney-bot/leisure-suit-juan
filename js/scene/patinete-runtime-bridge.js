/* Runtime orchestration bridge. Animation, scene rendering and persistence are injected by the host. */
(function(root){
  'use strict';
  class PatineteRuntimeBridge{
    constructor({travelManager,navigation,onApproach=()=>{},onMountAnimation=({complete})=>complete(),onDismountAnimation=({complete})=>complete(),onMount=()=>{},onDeparture=()=>{},onSceneTransition=()=>{},onTransitScene=()=>{},onArrival=()=>{},onDismount=()=>{},onComplete=()=>{},onError=()=>{}}={}){
      if(!travelManager||!navigation)throw new Error('travelManager and navigation are required');
      this.travel=travelManager;this.navigation=navigation;
      this.hooks={onApproach,onMountAnimation,onDismountAnimation,onMount,onDeparture,onSceneTransition,onTransitScene,onArrival,onDismount,onComplete,onError};
      this.busy=false;this.context=null;
    }
    start(context){
      if(this.busy)throw new Error('Patinete runtime bridge is already busy');
      this.context=context;
      this.busy=true;
      try{
        const state=this.travel.start(context);
        this.hooks.onApproach(()=>this.beginMount());
        return state;
      }catch(error){this.fail(error);throw error;}
    }
    beginMount(){
      this.expect('approaching-scooter');
      try{this.hooks.onMountAnimation({direction:'forward',complete:()=>this.mounted()});}
      catch(error){this.fail(error);throw error;}
    }
    mounted(){
      this.expect('approaching-scooter');
      try{
        this.travel.mounted();
        const source=this.travel.world.get(this.context.sourceLocationId);
        const destinations=this.travel.destinations();
        this.navigation.open({sourceLocation:source,destinations,ridesRemaining:this.context.rideCard.credits});
        this.hooks.onMount();
      }catch(error){this.fail(error);throw error;}
    }
    cancel(){
      if(!this.busy||this.travel.snapshot().phase!=='selecting-destination')return false;
      this.navigation.close();
      this.travel.cancel();
      this.busy=false;this.context=null;
      return true;
    }
    confirm(destinationLocationId){
      this.expect('selecting-destination');
      try{
        const state=this.travel.confirmDestination(destinationLocationId);
        this.navigation.close();
        this.travel.beginDeparture();
        const destination=this.travel.world.get(destinationLocationId);
        this.hooks.onDeparture({plan:this.travel.session.plan,destination,complete:()=>this.departed()});
        return state;
      }catch(error){this.fail(error);throw error;}
    }
    departed(){
      this.expect('departing');
      this.travel.departed();
      this.runTransitStage(0);
    }
    runTransitStage(index){
      this.expect('in-transit');
      const plan=this.travel.session.plan;
      const stages=plan.transitStages||[];
      if(index<stages.length){
        const stage=stages[index];
        const destination=this.travel.world.get(this.travel.session.destinationLocationId);
        this.hooks.onTransitScene({stage,index,total:stages.length,plan,destination,complete:()=>this.runTransitStage(index+1)});
        return;
      }
      const destination=this.travel.world.get(this.travel.session.destinationLocationId);
      if(plan.sameScene){
        this.arrived();
        return;
      }
      this.hooks.onSceneTransition({destination,plan,complete:()=>this.arrived()});
    }
    arrived(){
      this.expect('in-transit');
      this.travel.arrived();
      const destination=this.travel.world.get(this.travel.session.destinationLocationId);
      this.hooks.onArrival({destination,plan:this.travel.session.plan,complete:()=>this.beginDismount()});
    }
    beginDismount(){
      this.expect('dismounting');
      const destination=this.travel.world.get(this.travel.session.destinationLocationId);
      this.hooks.onDismount({destination,plan:this.travel.session.plan,playReverse:complete=>this.hooks.onDismountAnimation({direction:'reverse',complete}),complete:()=>this.dismounted()});
    }
    dismounted(){
      this.expect('dismounting');
      const result=this.travel.complete();
      this.busy=false;this.context=null;
      this.hooks.onComplete(result);
      return result;
    }
    expect(phase){
      if(!this.busy||this.travel.snapshot().phase!==phase)throw new Error('Invalid patinete runtime callback; expected '+phase);
    }
    fail(error){
      this.navigation.close();
      this.busy=false;this.context=null;
      this.hooks.onError(error);
    }
  }
  root.LSJPatineteRuntime=Object.freeze({PatineteRuntimeBridge});
})(window);
