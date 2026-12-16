/* Leisure Suit Juan dialogue foundation.
   Offline-first. No network calls, API keys, or AI provider are configured here. */
(function(root){
  'use strict';
  class DialogueEngine {
    constructor(options={}) {
      this.enabled=false;
      this.provider=null;
      this.characters=new Map();
      this.context={sceneId:null,inventory:[],storyFacts:{},conversationHistory:[]};
      this.maxHistory=12;
      this.options=options;
    }
    registerCharacter(profile) {
      if(!profile || !profile.id) throw new Error('Dialogue character profile needs an id.');
      this.characters.set(profile.id,Object.freeze({...profile}));
    }
    setContext(next={}) {
      this.context={...this.context,...next};
    }
    getCharacter(id) {
      return this.characters.get(id)||null;
    }
    buildRequest(characterId,playerText) {
      const character=this.getCharacter(characterId);
      if(!character) throw new Error('Unknown dialogue character: '+characterId);
      return {
        version:1,
        character:{
          id:character.id,
          personality:character.personality||[],
          background:character.background||'',
          motivations:character.motivations||[],
          knowledge:character.knowledge||[],
          speechStyle:character.speechStyle||'',
          boundaries:character.boundaries||[],
          role:character.storyRole||''
        },
        game:{
          sceneId:this.context.sceneId,
          inventory:[...(this.context.inventory||[])],
          storyFacts:{...(this.context.storyFacts||{})}
        },
        conversation:{
          recent:[...(this.context.conversationHistory||[])].slice(-this.maxHistory),
          playerText:String(playerText||'').slice(0,1000)
        },
        rules:{
          mayInventPuzzleSolutions:false,
          mayChangeGameState:false,
          mayAwardScore:false,
          mayGrantItems:false,
          mayUnlockScenes:false,
          responseMustRespectCharacterKnowledge:true
        }
      };
    }
    async reply(characterId,playerText) {
      const character=this.getCharacter(characterId);
      if(!character) return {text:'There is no one here to answer.',source:'fallback'};
      /* AI is deliberately dormant until a provider is explicitly configured later. */
      if(this.enabled && this.provider) {
        const request=this.buildRequest(characterId,playerText);
        return this.provider.generate(request);
      }
      const text=(character.offlineResponses||{}).default||'The conversation can continue, but Juan will have to ask something more specific.';
      return {text,source:'offline'};
    }
    remember(characterId,fact) {
      const character=this.getCharacter(characterId);
      if(!character || !fact || !fact.key) return false;
      const memories=character.memory||[];
      if(!memories.some(item=>item.key===fact.key)) memories.push({key:fact.key,value:String(fact.value||'')});
      character.memory=memories;
      return true;
    }
    exportState() {
      return {sceneId:this.context.sceneId,conversationHistory:this.context.conversationHistory||[],characterMemory:Object.fromEntries([...this.characters].map(([id,p])=>[id,p.memory||[]]))};
    }
    importState(state={}) {
      this.context={...this.context,sceneId:state.sceneId??this.context.sceneId,conversationHistory:state.conversationHistory||[]};
      for(const [id,memory] of Object.entries(state.characterMemory||{})) {
        const profile=this.getCharacter(id);
        if(profile) profile.memory=Array.isArray(memory)?memory:[];
      }
    }
  }
  root.LSJDialogue={DialogueEngine};
})(window);
