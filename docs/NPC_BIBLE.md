# Leisure Suit Juan — NPC Bible

Last updated: 2026-12-21

## Purpose

This is the canonical register for notable non-player characters (NPCs) in Leisure Suit Juan. Add a character only when the character has actually been conceived and accepted for the project. Do not treat example characters on visual reference sheets as members of the cast unless a scene brief assigns them a role.

## Register

The following NPCs are confirmed members of the project cast. Their detailed records still need to be completed from established project information; unknown roles and scene placements are deliberately left unspecified.

| ID | Name | Role | First scene/location | Status |
|---|---|---|---|---|
| NPC-001 | Nigel | Terugkerende sidekick, commentator, humor en hints | To be documented | Design approved |
| NPC-002 | Bóbi | Energie, slapstick en impulsieve ideeën | Scene 1 — slaapkamer (ambient roaming requirement) | Design approved |
| NPC-003 | Clara | Verhaal-, puzzel- en romantisch personage | To be documented | Design approved |
| NPC-004 | MariCarmen | Juan's friend with benefits | Juan's Garden · Villena | Design approved; full production authorized |
| NPC-010 | Leo | Bon vivant; drinks, music and fiesta; friend of Juan and Sergio | To be documented | Concept sheet created; canon entry added |
| NPC-011 | Nico | Friend of Juan and Sergio; sociable local regular | To be documented | Concept sheet created; canon entry added |
| NPC-012 | Bimba | Sergio's female brown galgo; recurring escape artist | Sergio's surroundings (exact first scene TBD) | Concept sheet created; canon entry added |
| NPC-013 | Begoña | Bartender at Cervecería 101 | Cervecería 101 · Interior · Villena | Actor, walk cycle and temporary terrace-service test sequence implemented; browser QA pending |
| NPC-014 | José | Ferri hardware-store owner/shopkeeper; underappreciated member of the Vicentes band | Ferri · Villena | Character design approved; master pose produced; animation package in production |

### NPC-001 — Nigel

**Core identity**
- Name: Nigel
- Species: Coton de Tuléar.
- Role in the story: Recurring sidekick; commentary, humour and hints.
- First appearance / scene: To be documented.
- Status: Design approved. Full asset production has started with the user's explicit GO; the Cervecería 101 seated dream-look and two-frame foot-dangle concept are prepared, with runtime integration and browser QA in progress.

**Character**
- Personality: Lazy, somewhat fussy/effete, easily irritated.
- Behaviour: Can speak in short, dry one-liners; finds practically everything irritating. Vary LOOK/TALK remarks where useful. These short response pools are editable in the Dialogue Manager; no full conversation tree or multi-step dialogue is required.
- Relationship: Bóbi's best friend.

**Visual production**
- Character design reference: User-confirmed joint NPC Style Sheet — Nigel & Bóbi.
- Reference includes portrait, idle, six-frame walk, talk, emotion examples and duo poses.
- Design approval does not authorize full asset production. Wait for explicit GO.

---

### NPC-002 — Bóbi

**Core identity**
- Name: Bóbi
- Species: Miniature Pinscher.
- Role in the story: Energy, slapstick, impulsive ideas and getting adventures moving.
- First appearance / scene: Scene 1 — Juan's bedroom (ambient roaming requirement).
- Status: Design approved. Animation production initiated after the user's explicit GO; individual frames and runtime integration are not yet approved.

**Character**
- Personality: Very active, bouncy, playful and goofy.
- Distinctive feature: Long, slender legs.
- Behaviour: Loves doing silly things and is always up for action. Use a small pool of playful, impulsive one-liners for LOOK/TALK. These short response pools are editable in the Dialogue Manager; no full conversation tree, multi-step dialogue or quest flags are required.
- Relationship: Nigel's best friend.

**Gameplay and interactions**
- Scene 1 ambient behaviour: Bóbi may autonomously wander around the bedroom, choosing varied random destinations from reachable points on the scene's authored walkable paths.
- Navigation: Movement must use the existing scene navigation/pathfinding system and respect walkable geometry and obstacle polygons. Bóbi must not teleport, cross furniture or leave the walkable area.
- Behaviour rhythm: Alternate walking with brief idle pauses; avoid a repetitive fixed circuit. Use the Bóbi walk cycle while moving and idle animation while waiting.
- Player coexistence: Bóbi's autonomous movement must not block Juan's navigation or prevent player interaction. The behaviour must pause or yield when an interaction is initiated.
- Dialogue UI: When the player uses LOOK AT or TALK TO on Bóbi, show a dedicated Bóbi portrait in the lower-left speaker panel, matching the game's established character-speaker presentation. Keep the portrait visible throughout the interaction/dialogue; hide the speaker panel during ordinary ambient roaming. The portrait may use expression variants (happy, alert, surprised, sheepish and goofy) when supported by the authored response, while preserving Bóbi's approved design.
- Portrait asset: A dialogue-screen visual concept has been generated for placement and tone reference. It is not a standalone production portrait asset and has not been integrated into the game.
- Technical status: This is an approved design/gameplay requirement, not an implemented or tested feature. The current Scene 1 geometry and NPC runtime still need implementation and browser QA.

**Visual production**
- Character design reference: User-confirmed joint NPC Style Sheet — Nigel & Bóbi.
- Reference includes portrait, idle, six-frame walk, talk, emotion examples and duo poses.
- The user explicitly said GO for Bóbi animation production. Production frames and runtime integration remain subject to technical and visual QA.

---

### NPC-003 — Clara

**Core identity**
- Name: Clara
- Role in the story: Story, puzzle and romantic character.
- First appearance / scene: To be documented.
- Age: 45 (adult).
- Status: Design approved. Full asset production awaits the user's explicit GO.

**Character**
- Appearance and silhouette: Blonde adult woman, glasses, mature and stylish appearance.
- Clothing and distinctive details: The approved character sheet defines five outfit/state presentations. Clara wears nylons with every outfit/state.
- Personality before the special drink: Calm, modest, intelligent and somewhat reserved.
- Personality after the special drink: More outgoing, flirtatious, playful, confident and uninhibited.
- Background and motivations: To be documented.
- Relationships with Juan and other NPCs: Romantic interaction potential; details to be documented.
- Character boundaries and continuity notes: Preserve the approved Clara design and recognizable base sprite across outfit/state changes.

**Gameplay and interactions**
- Puzzle dependency: A special drink made with suspicious ingredients activates Clara's second state and is part of a story puzzle.
- Other interaction details: To be documented.

**Visual production**
- Character design reference: User-confirmed Clara NPC Character Sheet (19 December 2026).
- Reference includes outfit/state concepts, walk, idle, talk, interaction examples, facial expressions, sprite-sheet example and front/back views.
- Design approval does not authorize full asset production. Wait for explicit GO.

---

### Clara — Cervecería 101 seated appearance — 1 January 2027

- User approved a native photorealistic red-glamour dream-look based on Clara's approved stylesheet, with shoulder-length straight blonde hair and a centre part, black rectangular glasses, black stockings and red heels.
- The user then requested a seated, mostly front-facing pose for the left stool at Cervecería 101 · Interior, with legs crossed and no stool baked into the sprite. A second frame raises the right foot slightly for a subtle dangling idle.
- Canonical asset paths: `assets/characters/clara/101/clara-101-seated-01.png` and `assets/characters/clara/101/clara-101-seated-02.png`. The two frames use the same 1024×1536 canvas. The corrected ZIP v02 contains genuine alpha transparency on both frames; import is required before live asset verification.
- Runtime source adds Clara as a non-roaming seated actor at the left stool, alternating the two idle frames every 850 ms. Browser positioning, foot alignment, transparency and animation QA remain pending.

## NPC-004 — MariCarmen

**Garden bikini dream-look reveal — 1 January 2027**

- Approved new native photorealistic full-length image based on the user's NPC-004 stylesheet, Outfit A (Garden / Bikini).
- Canonical runtime asset path: `assets/characters/maricarmen/maricarmen-dream-look.png`.
- Image dimensions: 724 × 2172 px; PNG, RGB; black-to-plum-to-vivid-pink vertical gradient background. This is a deliberate photorealistic reveal-image exception, not a replacement for MariCarmen's illustrated gameplay sprites.
- LOOK AT MariCarmen in `juans-garden` opens the same cinematic reveal treatment as Begoña: 80% black dimming, fade-in, feet-first scroll, 0.7-second post-fade delay, 8.5-second upward scroll, then 2-second hold before closing. Manual wheel/touch scroll and CLOSE remain available.
- Image package: `MariCarmen_Dream_Look_Bikini_v01.zip`, image-only, preserving the canonical `assets/...` path. Package created and delivered to Dropbox Deliverables; user must import and apply it through Production Upload Manager before the runtime asset URL can resolve.
- Runtime source wiring is committed, but asset import and in-game browser QA are still pending. Do not claim the image is live until import and URL verification are confirmed.


**Garden interaction and commitment beat — 27 December 2026**

- Before receiving the Ring, MariCarmen declines casual conversation and tells Juan she wants a meaningful commitment, not another casual promise.
- The Ring is given directly to MariCarmen by selecting it in inventory and clicking her. It is consumed from inventory and the persistent flag `mariCarmenRingGiven` records the event.
- After the gift, her authored dialogue acknowledges the gesture and Juan explicitly says he is serious about them. This is a relationship/commitment beat; it does not establish marriage or an engagement unless the story later explicitly says so.
- On receiving the Ring, MariCarmen performs her already-prepared glamour walk cycle from the Garden scene. The prepared glamour idle becomes her post-walk idle; her gardening idle sequence is no longer used for this state.
- Existing asset paths used: `assets/characters/maricarmen/idle/maricarmen-glamour-idle-front.png` and `assets/characters/maricarmen/walk/{right,left}/maricarmen-glamour-walk-*.png`.
- Browser/visual QA and save/load persistence verification remain pending.


---

### NPC-014 — José

**Core identity**
- Name: José.
- Age: 45.
- Role: Shopkeeper at Ferri, the hardware store in Villena.
- Additional identity: An underappreciated member of the Vicentes band.
- First scene/location: Ferri · Interior (planned).
- Status: Character concept approved. Full visual asset production and runtime integration are not yet authorized/completed.

**Appearance**
- Broad-shouldered, robust build.
- Very short buzzcut hair.
- Thick, rugged stubble.
- Large nose with a broad, more horizontal bridge and a clearly defined pointed tip. Keep the nose prominent in side/three-quarter views.
- Preserve these traits as the defining silhouette and facial identifiers in future portraits and sprites.
- Approved v3 visual master: white/light-grey Ferri work shirt with red collar, shoulder panels, cuffs and chest patch; red work trousers; dark belt and black work boots. Preserve the broad, sturdy silhouette, buzzcut, thick stubble and prominent pointed nose with horizontal bridge.

**Character and story**
- José is connected to the Vicentes band and feels underappreciated within it. The precise instrument, role in the band, relationships and source of that feeling remain to be established.
- He works behind the counter at Ferri.
- He has a romantic interest in Clara. Keep this as a character motivation, not an established relationship.
- Planned gameplay connection: Juan asks José for a crowbar. José should not hand it over immediately. A branching conversation should let Juan learn about José's feelings for Clara and earn his trust/help through meaningful choices. The current proposed direction is for Juan to encourage José to approach Clara sincerely; in return José lends, rather than gives, the crowbar. This is a story proposal and remains subject to further development.
- If the crowbar is lent, track it as borrowed so a later return interaction remains possible.

**Scene and gameplay**
- Ferri is planned as a combined scooter destination with separate outdoor arrival and indoor shop scenes.
- The outdoor layout should preserve the established patinette parking convention on the right; the shop entrance is planned on the left, subject to final scene composition.
- The interior is intentionally compact: a counter, José behind it and a restrained hardware-store backdrop.
- The Ferri visit will provide the crowbar needed for the planned Juan's Garden flowerpot/Ring puzzle. Do not implement the Garden crowbar interaction until the item and Ferri quest are integrated.

**Open details**
- Confirm José's role/instrument in the Vicentes band.
- Establish why he feels underappreciated.
- Finalize his dialogue branches and the Clara-related exchange.
- Revised visual reference v2 created with buzzcut, heavier stubble and a more horizontal nose. Use v2 as the current visual master; supersedes the first concept sheet. The sheet is present in this conversation's generated-image history, but a separate Library upload has not yet been verified.
- Design and approve José's visual reference before producing game sprites.



**Production asset status (27 Dec 2026)**
- First master pose: `jose-idle-master-v01.png`, 720 × 1560 RGBA, source pixels retained 1:1 on a registered transparent canvas. Package includes light/dark QA previews and `manifest.json`.
- Master pose is a standalone source asset, not a finished idle animation. Earlier multi-frame boards remain visual references only and must not be cropped into game frames.
- Pending: subtle idle loop, talk frames, required walk directions, counter/work interaction, speaker portrait, per-frame alpha/registration/loop QA and runtime integration.
- Guitar performance remains optional and off-site, never part of Ferri shop idle/work animation.

### NPC-005 — Sergio

**Core identity**
- Name: Sergio.
- Age: 48.
- Role: Juan's neighbour; founder/operator of a new citywide electric patinete rental business; important NPC and contact.
- Status: Existing character design approved. Use the existing Library stylesheet as the sole visual source.

**Character**
- Personality: Loud, sociable, charming, roguish, impulsive and stubborn.
- Build: Heavyset, approximately 140 kg, with a broad, grounded posture.
- Appearance: Short, slightly wavy black hair; thick eyebrows; broad nose; thick moustache and goatee; expressive face.
- Signature accessory: Frequently smokes a cigar.
- Clothing: Preserve the five outfit states shown in the approved sheet: standard red shirt and dark trousers; relaxed post-drink state; flamenco performance outfit; indoor shirt state; casual sleeveless state. Do not invent additional outfit states.
- Lifestyle: Flamenco, music, food, drink, cigars and sociability. His new business places rental patinetes at locations throughout the city.

**Gameplay and first quest — Sergio's patinete card**

- Quest premise: Sergio has started a citywide electric patinete rental service. Juan asks for an access card; Sergio agrees, but wants something in return because he is hungry.
- Tone: relaxed neighbourly banter, warm Spanish-colour smalltalk. Sergio is loud, sociable, charming and a little theatrical. Keep the exchange playful, not transactional from the first line.
- Opening smalltalk:
  1. Juan: “Buenas, Sergio. You look like a man with plans.”
  2. Sergio: “¡Juan! Plans? I have a business now, amigo. A proper business!”
  3. Juan: “Since when?”
  4. Sergio: “Since I realised Villena is full of people with places to be and no patience for walking there.”
  5. Juan: “What are you selling, then?”
  6. Sergio: “Not selling. Renting! Electric patinetes. You take one, ride across town, leave it at one of my stations. Modern life!”
- Follow-up choices (repeatable until the card is issued):
  - “A scooter rental business?” Sergio explains the rental network in broad terms: scooters are stationed around town and the card unlocks rides.
  - “Sounds expensive.” Sergio jokes that walking is free, but slow and sweaty. A ride card makes it easy.
  - “Could I get one of those cards?” Sergio: “For you, Juan? Claro. I can arrange that. But a man cannot run a business on smiles alone. I want something in return.”
  - “What do you want?” Sergio hints that he is hungry and craving something fresh, sweet and juicy. Do not name the orange or tell Juan where it is. Let the player connect the clue to the bowl of oranges in Juan's Living Room.
  - “I'll see what I can find.” Sergio: “That's the spirit. Bring me something with a bit of sunshine in it.”
  - “Maybe later.” Sergio lets Juan go; the conversation can be reopened and the same branches remain available.
- LOOK response before trade: Sergio stands outside with his cigar, looking pleased with himself and eager to talk about his new venture.
- GIVE / item reaction:
  - Giving Orange before asking about the card: Sergio recognises it, gets visibly delighted, and offers the deal. The orange is consumed and the card is issued immediately; this avoids requiring the player to replay dialogue in a particular order.
  - Giving any other item: Sergio politely refuses with a humorous line: “No, no, amigo. I need something fresh. Something juicy. You understand?”
  - After the orange trade: Sergio: “¡Una naranja valenciana! Now that's what I call a deal. Here, take this. Twenty-five rides. And don't spend them all in one afternoon!” Juan: “Twenty-five? You drive a hard bargain.” Sergio: “I am a businessman now!”
- Reward: one ride card with 25 credits. Add it to inventory as a distinct item with a clear 25-credit visual/label. The card's remaining-credit value must update as rides are completed; do not make the number a static icon-only fact.
- Post-trade: consume exactly one Orange; add the 25-credit card; set the quest-complete/card-issued state; Sergio finishes the exchange, pockets his cigar, gives Juan a satisfied nod, then walks out of the scene. Sergio is no longer available as a standing conversation target in this scene state. Do not make the parked patinete disappear.
- Scooter availability: the parked patinete outside Juan's Garden becomes usable only after the card is issued. Without the card, USE returns a short Sergio-style reminder that a ride card is needed. With a valid card, USE starts the already specified patinete mounting/navigation flow.
- Persistence: orange consumption, card issuance, credit count and Sergio's departure must survive save/load and scene re-entry without duplicating the card or re-consuming an orange.
- Implemented state keys in the current game runtime: `sergioCardIssued`, `sergioDeparted` and `patineteCredits`. The orange is the inventory item `Orange`.
- Current implementation in `index.html`: repeatable smalltalk choice menu; GIVE Orange (including before requesting the card); refusal of other items; one-time 25-credit Patinete card award; Orange consumption; flags and inventory included in the save snapshot; Sergio's scripted walk-off; and a post-issue conversation guard.
- Current runtime connects USE on the parked patinete to `PatineteGameRuntime.start()`. The runtime receives the ride-card state and updates the inventory label with remaining credits. This is source-level integration only; live browser QA and save/load verification of the full card-to-journey flow remain outstanding.
- The current `sergioDialogue` opening and branches are implemented in `index.html`; the older six-line opening dialogue above is a design-history reference, not the exact current script.

**Visual production**
- Canonical reference: Library file `NPC-004 Sergio - Stylesheet.png`.
- The sheet includes five outfit states, walk-cycle examples, idle/talk/interaction poses, facial expressions and front/back views.
- Reuse the approved design. Do not redesign Sergio or derive production sprite paths from the reference sheet; actual exported animation assets and paths must be verified before runtime wiring.

---

### NPC-004 — MariCarmen · Character and production reference

**Core identity**
- Name: MariCarmen.
- Role in the story: Recurring adult NPC; Juan's friend with benefits.
- First appearance / scene: Juan's Garden · Villena.
- Age: 45.
- Background: Dutch.
- Status: Design approved; full production authorized. Individual assets and in-game integration remain in progress.

**Character**
- Appearance and silhouette: Petite blonde Dutch woman, clearly adult, approximately 45.
- Clothing and visual states:
  - Gardening state: bikini, appropriate to working in the garden.
  - Night-out state: glamorous evening dress with sheer pantyhose (panty) and heels.
  - Preserve a recognisable face, hairstyle and petite silhouette across both states.
  - MariCarmen-specific approved wardrobe: pantyhose are part of the glamour/night-out outfit; the garden bikini state remains as shown on the approved sheet.
- Personality and temperament: Not yet specified.
- Humour and speech style: Not yet specified.
- Background and motivations: Not yet specified.
- Relationships: Friends with benefits with Juan. Treat this as an established adult consensual relationship; do not assume exclusivity, jealousy, or further romantic commitment unless later authored.
- Character boundaries and continuity notes: Keep depictions non-explicit. Both outfit states belong to the same adult character and should be recognisably consistent.

**Dialogue**
- Current playable Garden dialogue: before the Ring, TALK returns the commitment request; giving the Ring consumes it, sets `mariCarmenRingGiven`, starts the glamour walk and opens the authored post-gift choice dialogue.
- Post-gift dialogue nodes currently present in `index.html`: `ring`, `commitment`, `special` and `glamour`.
- Broader greeting, LOOK prose and reactions to other inventory items/story states remain incomplete or generic; do not treat the short post-gift branch as a complete dialogue bible.

**Gameplay and interactions**
- Hotspot and interaction target: MariCarmen in Juan's Garden. The current playable runtime handles LOOK/TALK and the Ring handover; the ten-frame gardening action and glamour walk are wired in scene data/runtime. Browser visual QA and save/load persistence verification remain outstanding.
- Available actions: LOOK and TALK at minimum; other actions to be designed.
- State changes or puzzle dependencies: To be defined.
- Required test cases: Both outfit states, consistent identity, speaker portrait, hotspot and adult non-explicit presentation.

**Character sheet — approved master (20 December 2026)**
- Generated a revised VGA-style pixel-art character-sheet draft after user feedback.
- The glamour/night-out outfit now explicitly includes sheer pantyhose (panty), with heels. The garden bikini state remains unchanged.
- User explicitly approved this revised sheet as the character design and authorized full-resolution production, including animation, facial expressions and the complete applicable asset package.
- Master reference saved to Dropbox: `/Leisure Suit Juan/Deliverables/MariCarmen_NPC-004_Character-Sheet_v02.png`.
- The master sheet remains a reference only, not a production sprite pack. Generate individual transparent frames at registered dimensions; do not crop miniature sheet samples.

**Visual production**
- Character design reference: Approved master sheet v02, saved in Dropbox Deliverables.
- Portrait required: Yes, if recurring dialogue uses the speaker panel.
- Required poses: Gardening idle/work pose, walk, talk, glamorous night-out state and facial expressions.
- Transparent asset paths: assets/characters/maricarmen/ (first batch: walk/right/ and walk/left/).
- Visual approval notes: Character design approved; full asset production authorized on 20 December 2026. First glamour walk batch is packaged but not yet imported or visually approved in-game. Game integration and in-game visual approval remain separate gates.

---


---

### NPC-010 — Leo

**Core identity**
- Name: Leo.
- NPC ID: NPC-010.
- Age: 45.
- Role in the story: Bon vivant; Juan and Sergio's friend. A companion for drinks, music and fiesta.
- First appearance / scene: To be documented.
- Status: Character concept and stylesheet created; production assets and in-game integration not started.

**Character**
- Personality: Sociable, convivial and pleasure-loving; enjoys drinks and fiestas.
- Style: Spanish character with a subtle gitano influence, as requested by the user.
- Relationships: Friends with Juan and Sergio; also friends with Nico.
- Occupation: Electrician.
- Storyline potential: His electrical trade could make him useful in a future repair, power, lighting or access puzzle. These are possibilities only; no specific quest or scene dependency is canon yet.

**Visual production**
- Reference: Generated Leo character stylesheet concept, NPC-010.
- Visual continuity: Clean-shaven; no beard and no moustache. Preserve this explicit user correction.
- The stylesheet is a concept/reference only, not a production-ready sprite package.

---

### NPC-010 — Leo at Cervecería 101 — 2 January 2027

- Leo is present at the Cervecería 101 exterior terrace during the daytime.
- Leo and Begoña have bad blood. Leo does not want to order directly from her and asks Juan to get Begoña to come over and take his order. He has not decided what he wants to drink yet.
- Juan uses the existing Begoña terrace-service interaction. When the unpaid-order exchange ends and Begoña returns inside, Leo says he is not thirsty after all, says he will return that night for the party, and leaves the terrace.
- The cause of Leo and Begoña's bad blood, the party's detailed events, and Leo's later party appearance remain to be authored. Do not invent the history or party sequence.
- Runtime flags: `leoTerraceOrderRequested` gates the post-service beat; `leoLeftCerveceria` records his departure. The current implementation hides the daytime terrace actor after his farewell. This does not itself implement the night party or a time-of-day transition.

---

### NPC-011 — Nico

**Core identity**
- Name: Nico.
- NPC ID: NPC-011.
- Age: 50.
- Role in the story: Friend of Juan and Sergio; recurring social character.
- First appearance / scene: To be documented.
- Status: Character concept and stylesheet created; production assets and in-game integration not started.

**Character**
- Appearance: Bald, sun-tanned, with a small belly and a visible gap between his front teeth.
- Behaviour: Often slightly tipsy.
- Relationships: Friends with Juan and Sergio; also friends with Leo.
- Personality, occupation and further background: To be documented.

**Visual production**
- Reference: Generated Nico character stylesheet concept, NPC-011.
- Preserve the bald head, sun-tanned complexion, belly and distinctive gap between the front teeth.
- The stylesheet is a concept/reference only, not a production-ready sprite package.

---

### NPC-012 — Bimba

**Core identity**
- Name: Bimba.
- NPC ID: NPC-012.
- Species: Galgo (Spanish sighthound).
- Sex: Female.
- Owner: Sergio.
- First appearance / scene: Sergio's surroundings; exact first scene to be documented.
- Status: Character concept and stylesheet created; production assets and in-game integration not started.

**Character**
- Appearance: Slender, athletic galga with a dark- and light-brown mottled/brindled coat. No white marking on the nose or muzzle.
- Personality and behaviour: Always looking for an opportunity to run away. Curious, quick and difficult to keep contained.
- Relationships: Sergio's dog; friendly/playful around Juan.
- Age: Not specified.

**Gameplay and interactions**
- Recurring behaviour: Bimba is persistently looking for ways to escape. This is a potential recurring gameplay element, not yet a defined or implemented quest.
- Specific triggers, locations, interactions and puzzle dependencies: To be documented.

**Visual production**
- Reference: Generated Bimba character stylesheet concept, NPC-012.
- Canonical coat correction: dark- and light-brown mottled/brindled coat; no white around the nose/muzzle. This supersedes earlier lighter-brown/white-muzzle concepts.
- The stylesheet is a concept/reference only, not a production-ready sprite package.



---

### NPC-013 — Begoña

**Core identity**
- Name: Begoña.
- Canonical NPC ID: NPC-013. The Library stylesheet filename carries the legacy label NPC-005; do not renumber or displace Sergio.
- Age: 55 (from the Library stylesheet).
- Role: Bartender at Cervecería 101.
- First scene/location: Cervecería 101 · Interior · Villena.
- Status: Existing Library stylesheet and actor integrated. Six-frame walk cycle is wired. A temporary TALK test now sends Begoña from the interior bar through the scene transition to the exterior terrace table in both Production and Scene Lab; browser QA remains pending.

**Character and production**
- Visual reference: Library file `NPC-005 Begona - Stylesheet.png`.
- Preserve the existing approved/reference design. Assigning Begoña as the bartender does not authorize redesigning her appearance or inventing additional outfit states.
- Visual presentation: pronounced/full bust, nylon stockings and high heels. Keep her clearly adult and preserve the established Begoña face, proportions and visual identity from the existing stylesheet. The user explicitly requested these wardrobe/body traits on 31 December 2026.
- Work behaviour: Begoña normally stands behind the bar counter inside Cervecería 101. When attending terrace customers, she walks out from the interior and crosses the exterior terrace to take orders. Her movement between the two scenes must be visibly continuous and use the authored door/scene transition, not teleport or appear/disappear without a transition.
- Personality, personal history, relationships, exact dialogue, order-taking interaction flow and any puzzle role remain unspecified until authored. The terrace order-taking behaviour is established, but no menu, payment or inventory mechanics are implied.
- The stylesheet is a character reference, not proof that production-ready transparent sprites, animation frames or a speaker portrait are integrated into the game.

## ID and status conventions

- Assign IDs sequentially: `NPC-001`, `NPC-002`, and so on. Never recycle an ID.
- Keep an NPC's ID stable if their name, role or scene changes.
- Suggested production statuses: **Concept**, **Brief approved**, **Design in progress**, **Design approved**, **Assets in progress**, **Implemented**, **Tested**, **Approved**.
- A status is not evidence of visual or gameplay approval. Record who checked it and what was checked.

## NPC record template

Copy this section for each new NPC.

### NPC-XXX — [Name / working name]

**Core identity**
- Name:
- Role in the story:
- First appearance / scene:
- Other locations:
- Age: (If involved in flirtatious, romantic or sexualised context, explicitly establish that the character is an adult.)
- Status:

**Character**
- Appearance and silhouette:
- Clothing and distinctive details:
- Personality and temperament:
- Humour and speech style:
- Background and motivations:
- Relationships with Juan and other NPCs:
- What the NPC knows:
- What the NPC does not know / must not reveal:
- Character boundaries and continuity notes:

**Dialogue**
- First greeting:
- LOOK response:
- TALK opening:
- Conversation branches and player choices:
- Reactions to relevant inventory items:
- Reactions to story/puzzle states:
- Repeat-visit or repeat-conversation lines:
- Exit / farewell:
- Offline authored dialogue coverage:

**Gameplay and interactions**
- Hotspot and interaction target:
- Available actions (LOOK, TALK, USE, GIVE, etc.):
- Items accepted or refused:
- State changes or puzzle dependencies:
- Walk-up / approach position:
- Scene transitions or consequences:
- Required test cases:

**Visual production**
- Character design reference:
- Portrait required: (Yes/No; explain)
- Idle / talking / walking / reaction poses:
- Special action animations:
- Transparent asset paths:
- Hotspot / hit-area notes:
- Visual approval notes:

**Implementation**
- Data/profile location:
- Dialogue implementation location:
- Scene integration:
- Save/load or persistent memory requirements:
- Test status and evidence:
- Open issues / next action:

---

## Production rules

- Every notable NPC needs an individual character design, a usable hotspot, and character-specific LOOK/TALK responses.
- Recurring NPCs need a dedicated portrait. Do not substitute arbitrary crops of a scene background for character portraits.
- Keep character art consistent with the approved illustrated late-1990s adventure-game direction and the project's approved character references.
- Adult women may be glamorous or stylishly/sexy where appropriate, but any flirtatious, romantic or sexualised character must be unambiguously an adult. Keep depictions non-explicit.
- Character age, personality, outfit, placement and story role belong in the relevant scene brief. Do not infer cast membership from sample designs.
- The first release must remain fully playable offline. Essential clues, puzzle solutions, progression and score awards must never depend only on AI-generated dialogue.
- AI dialogue, if enabled in a future version, may not directly change game state. The local game engine remains responsible for validating every gameplay action.

## Change log

- 2026-12-19: Created the initial NPC register and record template.
- 2026-12-19: Added Nigel, Bóbi and Clara as confirmed cast members.
- 2026-12-19: Recorded Clara's user-approved character design and established story/puzzle notes. Full asset production remains gated by explicit GO.
- 2026-12-19: User approved the existing Nigel & Bóbi joint character sheet. Both designs are now Design approved; full asset production remains gated by explicit GO.
- 2026-12-19: Recorded the user's Scene 1 requirement for Bóbi to autonomously roam reachable bedroom walk paths, using pathfinding, idle pauses and interaction yielding. Implementation and QA remain pending.
- 2026-12-20: User established Sergio's new patinete rental business and the orange-for-25-rides access-card exchange. Added this as his first confirmed gameplay offer; implementation details remain open.
- 2026-12-20: Added MariCarmen's visual continuity rule: sheer pantyhose are part of the glamorous night-out outfit; the garden bikini state is unchanged.

- 2026-12-20: User approved MariCarmen's revised master sheet and explicitly authorized full-resolution production of the complete applicable asset package.

- 2026-12-20: First production batch created: 8 glamour walk-right frames and 8 mirrored walk-left frames, each 360×540 RGBA PNG, 180 ms preview GIFs, contact sheet and manifest. Technical alpha/dimension checks passed. ZIP MariCarmen_NPC-004_Production_Part01_GlamourWalk.zip uploaded and verified in Dropbox Deliverables. Full package remains in progress.

- 2026-12-20: Part 02 gardening/watering action created as 10 fixed-cell RGBA PNG frames (307×512) with 180 ms loop preview, contact sheet and manifest. Packaged and uploaded to Dropbox Deliverables as MariCarmen_NPC-004_Production_Part02_Gardening.zip (2,294,156 bytes). This is a combined character-plus-flower-bush action reference; not yet separated into character-only and scene-prop layers, imported or QA-approved in game.


- 2026-12-20: Assigned MariCarmen's planned first scene to Juan's Garden in Villena. She tends the flower bed; the flowering shrub in the existing gardening action is retained as a scene-prop/composition reference. Scene integration and character/prop layer separation remain pending.


## Sergio behavior canon — 20 Dec 2026

- Waiting state: cycle among the three approved idle/smoking poses, with varied pauses for a natural rhythm.
- Conversation state: play the four-frame talk sequence; resume idle cycling after conversation.
- Card handover: immediately after the access card is successfully transferred to Juan, trigger Interaction Manager event `SERGIO_WALKOFF`.
- Walk-off: use the six walk frames while moving right until Sergio is fully outside the frame; then persist him as absent.
- Return: Sergio reappears only after the final ride/credit is consumed and Juan returns to the location where Sergio issued the card.
- These are design requirements, not implemented runtime behavior yet.


## Production update — Sergio (21 December 2026)

- Existing character design remains approved. The approved Library stylesheet `NPC-004 Sergio - Stylesheet.png` remains the sole visual authority; do not redesign Sergio.
- The user explicitly authorized full production with GO on 21 December 2026.
- Production status: **Full production authorized / quality re-production in progress**. This does not mean asset production is complete, game-ready or in-game approved.
- The legacy `Sergio_NPC_Assets_v01.zip` contains 13 PNG frames: 3 idle, 4 talk and 6 walk. The legacy frames are low resolution and show light edge contamination. Keep them as untouched source/reference material.
- Re-render the first full-body idle frame as the quality approval sample. Preserve Sergio's approved identity and details, and use the five outfit states already listed in this NPC record. Do not add outfits or story states.
- Only after the user approves the representative production frame, produce the complete applicable set as separate RGBA PNG frames, with clean alpha, consistent registered canvases, stable alignment, manifest and per-frame QA.
- Do not overwrite or integrate the existing live Sergio assets until the complete replacement package passes asset QA and in-game scale verification.
- Apply the project-wide `docs/NPC_ASSET_PRODUCTION_STANDARD.md` to Sergio and every future NPC.


## Sergio production approval update — 21 December 2026

- The user approved the representative Sergio idle candidate visually ("Perfect").
- Status: **representative design/render approved; full asset production authorized and in progress**. This approval applies to the visual direction of the representative idle candidate, not to the complete animation package or game integration.
- Technical export QA remains open. The 1024 × 1536 RGBA candidate has a genuine alpha channel and transparent corner pixels, but its alpha bounding box reaches the left canvas edge. Check for edge clipping/stray pixels and register a production canvas with safe transparent padding before treating it as a final source frame.
- Preserve the approved candidate as the visual master for the red-shirt standard outfit. Produce individual frames and all other required assets in line with the NPC Asset Production Standard. Do not mark the complete package game-ready until all frame and in-game checks pass.


## Sergio idle master export — 21 December 2026

- The visually approved idle master was processed into an individual RGBA PNG candidate with a 32 px transparent registration margin on all sides. Artwork was not scaled or redrawn.
- Removed only alpha=1 stray speckles; all alpha values >=2, including antialiased edge pixels, were preserved.
- Export: 1088 × 1600 RGBA PNG. Verified visible alpha bounds (threshold >1): x=203..888, y=50..1535. The outermost canvas border is fully transparent.
- This is the cleaned, padded idle master candidate for the approved red-shirt outfit. It is not yet a registered runtime asset; runtime scale/anchor and in-game QA remain open.
- No talk or walk frames are approved by this export. The complete animation set remains in production.

- 2026-12-21: Added Leo (NPC-010), Nico (NPC-011) and Bimba (NPC-012) to the confirmed cast register based on the user's explicit instruction. Recorded the established friend group (Juan, Sergio, Leo and Nico), character traits and Bimba's corrected brindle coat/no-white-muzzle design. Their generated sheets are concept references only; production assets and runtime integration are not implied.
- 2026-12-21: Updated Leo's occupation to electrician at the user's direction. Electrical-repair, power, lighting or access-puzzle uses are recorded only as storyline possibilities, not approved plot canon.

- 2026-12-21: Added Begoña after locating the existing Library stylesheet `NPC-005 Begona - Stylesheet.png` (age 55). The sheet's legacy NPC-005 label conflicts with Sergio's established NPC-005 ID in this Bible, so Begoña is registered as NPC-013 without renumbering existing characters. Her detailed traits and story role remain to be transcribed/confirmed.


- 2026-12-27: Added José (NPC-014) to the confirmed cast from the user's character brief: age 45, broad shoulders, stubble, large pointed nose, Ferri shopkeeper and underappreciated member of the Vicentes band. Recorded his interest in Clara and the proposed earned/borrowed crowbar story as planned content, not completed gameplay. Unspecified band role and visual details remain open.

- 2026-12-27: Revised José's character stylesheet to v2 at the user's direction: buzzcut, thicker stubble and a more horizontal nose. This replaces the initial visual concept as the current reference. Separate Library storage is not yet verified.

- 2026-12-27: User clarified the latest José mockup should retain a more distinctly pointed nose. Current target: buzzcut, thick stubble, broad horizontal bridge with a sharper pointed tip.


## NPC-014 José — Ferri scene implementation notes

- Ferri NPC, age 45, broad shoulders, buzzcut, thick stubble, prominent pointed nose with a relatively horizontal bridge. Outfit: original Ferri white-and-red workwear.
- Underappreciated member of the Vicentes band; has eyes for Clara. Music is character/backstory content, not shop décor. No guitar in Ferri interior.
- User requested two animations: guitar playing (performed as a character animation in an appropriate context, not inside the shop) and walking behind the counter. José remains separate from the background art.
- Current scene work adds only the Ferri location blockout. José sprite, portrait, dialogue and runtime interactions are not yet integrated.


## NPC-014 José — revised stylesheet v3 candidate — 27 Dec 2026

- New visual candidate sheet generated after the user requested Ferri be promoted to production and work continue on José.
- Target traits retained: age 45; broad, sturdy shoulders/build; buzzcut; thick stubble; distinctive pointed nose with a relatively horizontal bridge; Ferri white-and-red workwear.
- Sheet includes front/three-quarter/side/back turnarounds, five facial expressions, counter pose, side-view walk-cycle reference and a guitar-performance reference explicitly marked off-site only.
- The guitar pose is character/backstory reference only. No guitar or musical instruments belong in Ferri shop scenery.
- This is a combined visual stylesheet candidate, not approved transparent production sprite frames. User approval is still required before frame extraction/animation production. Preserve stable foot anchors and registered canvas dimensions when producing individual RGBA frames.


## NPC-014 José — story expansion: Clara's special drink quest

- **Confirmed by user, 2026-12-27:** José knows of a magic/special drink that turns Clara into a wild romantic beast (the uninhibited second Clara state already established in the character bible).
- José asks Juan to find and bring him the drink's ingredients.
- José pays Juan one hardware tool per ingredient. This is the story's barter route for tools Juan cannot afford.
- José also protects Ferri stock: if Juan tries to leave with unpaid merchandise, José tells him to return it and the goods are removed from Juan's inventory.
- Exact ingredient list, individual tool-to-ingredient rewards, item sources, drink preparation and dialogue branches are not yet specified. Do not improvise those as canon.
- Runtime currently implements the exit confiscation beat and inventory text labels. José's visible NPC sprite/actor and full conversation are still outstanding.


### José — one-time stockroom distraction rule (27 Dec 2026)

### José — approved walking-frame face swap (27 Dec 2026)
- User approved the four-frame face-swapped right-facing walking proof.
- The original idle master remains unchanged and is the facial identity source. The user's four side-view walk poses remain the body/limb sources.
- Four separate transparent RGBA PNGs are packaged at `assets/characters/jose/walk/right/jose-walk-right-01.png` through `-04.png` in `Jose_Walk_Animation_v01_Upload.zip`.
- Canonical Ferri Interior scene data now declares these four files as José's `walkFrames`, with `frameMs: 180`. The existing runtime actor renderer already supports walking frame arrays and mirrors the right-facing cycle when moving left.
- Runtime config commit: `d4da0a5c`. Asset ZIP is prepared but must still be uploaded to the game's asset store at the exact paths above. Until that upload is complete, the animation cannot render in the live game.
- This is the first approved walking cycle, not a talk animation or stockroom walk script. José's roaming remains disabled; movement choreography is a separate gameplay task.

- Juan may choose any one tool in Ferri as the target of his theft attempt.
- A fake customer request sends José into the stockroom, creating one opportunity only. The opportunity is consumed globally regardless of which tool Juan selected.
- It must remain spent across scene exits/re-entry and save/load.
- Juan cannot leave Ferri with the unpaid tool. José makes him return it at the exit; returning it does not restore the distraction.
- No other tool can be taken by repeating the trick. The approved ingredient-for-tool barter remains the acquisition route.


**Initial Ferri runtime integration — 27 Dec 2026**
- Added José (NPC-014) to the canonical Ferri Interior scene as a stationary counter actor using the approved static master path `assets/characters/jose/jose-idle-master-clean-alpha-v02.png`.
- The image is clipped to the upper counter area so only the visible upper-body portion appears behind the counter; the visible sprite region is hit-testable for LOOK/TALK.
- José is hidden when the existing one-time `ferriJoseDistractionUsed` flag is set. This preserves the existing stock-pickup gate.
- This is a static first integration only. Idle/talk/walk animation, speaker portrait, scripted walk into the stockroom and return, dialogue tree, and browser visual QA remain outstanding.
- Asset delivery is not independently verified from this code change. The runtime path matches the Upload Manager destination the user confirmed.


### NPC-014 — José: animation production note

- The approved Ferri idle master is the sole identity reference and remains unchanged.
- The first generated walk frames were rejected as a different person. Do not use, upload or integrate those frames.
- Any future walk pose must be created from the actual approved idle master as the image reference, changing limb pose only while preserving face, expression, head shape, build, uniform details and accessories.
- Produce one identity-match test pose first and obtain user approval before creating the complete cycle.
- Current animation plan: static idle; optional brief mirrored idle variation; one side-facing walk cycle mirrored for the opposite direction; no talk animation. Mirrored shirt patch lettering is acceptable at its small in-game size.
- Status: idle master approved; walking animation not yet approved or integrated.

### NPC-014 — José: Ferri theft and delayed Clara reveal (27 Dec 2026)

- José must not mention Clara, the special cocktail or Rosewater before he catches Juan with unpaid Ferri merchandise.
- Before the theft, Juan's private narration establishes that he has no money and must keep José from seeing him take a tool. Juan may ask José to check storage for one exotic/impossible tool; José walks away.
- After Juan has taken one item, José refuses any request to check storage again.
- When Juan tries to leave with the unpaid item, José calls him back, retrieves it and the item is removed from inventory. Only after this confrontation does Juan explain that he wanted a tool because he is trying to do something special for Clara.
- José then responds with the Rosewater barter. The order and speaker ownership are canonical in `docs/PUZZLE_PLOT_BIBLE.md`.

### NPC-014 — José: four-ingredient note and barter rewards (27 Dec 2026)

- After the Ferri exit bust, and only after Juan explains his plan involving Clara, José gives Juan a note containing four cryptically described ingredients.
- Juan brings the four ingredients to José individually. Each accepted ingredient earns one tool: **Crowbar, Rope, Scissors, Carving tool**, in that order.
- The exact clue wording, ingredient identities and locations are still to be designed. Do not invent them.
- This replaces the earlier draft in which José simply requested Rosewater for one tool. Rosewater is not confirmed as one of the four until explicitly authored.

## José / Clara love-potion quest approval — 27 Dec 2026

- The approved Ferri quest is about Juan gathering four ingredients for a love potion intended to make Clara passionately interested in him.
- Current ingredient concepts: orange-blossom essence, aged wine vinegar, coarse sea salt and honey. José describes them cryptically in his note. Exact clue wording and pickup locations still need puzzle design.
- José rewards each ingredient individually, in order, with Crowbar, Rope, Scissors and Carving tool respectively.
- The payoff is a cheeky, non-explicit slapstick cutscene: Clara unexpectedly directs her enthusiastic romantic attention toward José and takes charge; Juan witnesses the result.
- Juan secretly skims a little of each ingredient and keeps the remainder for a second serving; José does not keep them. Who that second serving is intended for remains deliberately open.
- This supersedes the earlier Rosewater-only barter draft. Rosewater is not part of the approved four-ingredient list.

## José's stockroom persuasion — 29 Dec 2026

- José's opening TALK no longer offers a blunt button asking him to search the stockroom. Juan first compliments the shop and hints that José keeps unusual stock; José explains that unusual items are kept off the shelves; Juan then asks whether those things are in the stockroom and finally makes a modest request for help.
- The player can back out at either earlier stage. The actual randomized impossible-tool request and José's stockroom route only trigger at the final conversational beat.
- The existing one-trip-after-theft restriction remains. This conversation is a persuasion sequence, not a new free-standing action.
- Scene Lab implementation and regression assertions committed in `192064ed`, `6be15d8`, `e5c47f0`, `e7fd067` and `87c4ced`.

## Production / Scene Lab dialogue parity — 29 Dec 2026

- Root cause of José conversation mismatch: production TALK TO José returned a generic one-line greeting, while Scene Lab ran its own staged persuasion choices. Production now starts the shared `LSJJoseDialogue` graph and invokes the same `fake-request-jose` action only after the final persuasion choice.
- Added `js/scene/jose-dialogue.js` as the canonical source for José's greeting, Juan's shop compliment, José's unusual-stock reply, the stockroom question, final request and exit choices. Both `index.html` and `scene-lab.html` load this source. Scene Lab's visible staged UI is kept aligned with those exact authored lines and choices.
- Production's dialogue completion callback starts the shared actor-sequence action, shows the randomized Juan/José request lines and runs José's stockroom route. The stockroom return line is handled on the actor sequence completion callback.
- Syntax parsing passed: 28 production inline scripts and 14 Scene Lab inline scripts.
- Commits: shared dialogue `d9e339b7` / corrected graph `f40ba6bf`; production `f379108f` / return alignment `fc41ede3`; Scene Lab `dcceaea4`; parity tests `49bae135`.
- Automated validation and deployment are queued; browser gameplay parity QA remains outstanding.

## José sprite pop-in prevention — 29 Dec 2026

- Root cause: runtime actor images were created on first scene draw and rendered only after the browser completed loading the idle image. The background and Juan could therefore appear first, with José popping in later.
- `RuntimeSceneActors.preload(sceneId)` now warms each spawned actor's idle, idle-frame, walk and talk images and resolves when those image requests complete or error. Production eagerly preloads the Ferri scene actor set at startup; Scene Lab eagerly preloads José before the Ferri scene is shown.
- Added runtime actor preload regression coverage. Production and Scene Lab inline script syntax checks pass (28 and 14 scripts respectively). CI validation and Worker deployment are queued; visual timing QA on mobile/browser remains outstanding.
- Commits: runtime preload `83c6b993`; production eager preload `f379108f` followed by subsequent scene changes; Scene Lab eager preload `4560d7ae`; test `ab12a495`.

## Dialogue speaker portraits and presentation parity — 29 Dec 2026

- Production's shared dialogue overlay previously rendered only a text speaker heading, while Scene Lab rendered a portrait beside each conversation turn. The dialogue engine now supports a speaker portrait image in the upper floating panel, next to the active speaker name.
- Production resolves the active speaker portrait from the scene actor's `sprite.portrait`, with explicit fallbacks for Juan and José. The same portrait remains reflected in the lower-left speaker panel through the existing `onSpeaker` callback.
- Added regression coverage for the dialogue overlay portrait element and production portrait resolver. Production (28 inline scripts) and Scene Lab (14 inline scripts) both pass syntax parsing. CI and deployment are queued; visual comparison in browser remains outstanding.
- Commits: engine `f5d3731c`; production portrait UI `0b3d0a8c` / fallback `09671dc3`; tests `a1d73081`.

## Ferri exit bust → Clara barter conversation — 29 Dec 2026

- After José has physically returned, confiscated the unpaid merchandise and the item has been removed from inventory, the caught dialogue begins. Juan then explains that he wanted a proper tool to do something special for Clara.
- José's response is now: “Clara, eh? If you want something, I need something in return.” He gives Juan a note and asks him to bring four ingredients individually, rewarding one proper tool per accepted ingredient.
- The note's four approved cryptic clues are: “Tears of a bitter sun” (orange-blossom essence); “The blood of a grape that has grown old” (aged wine vinegar); “The bones of the sleeping sea” (coarse sea salt); “The golden sweat of a thousand workers” (honey). Ingredient identities are established as design concepts in the puzzle bible; world pickup placements and item IDs remain to be authored/verified.
- Note-received gate: `joseIngredientNoteReceived`. The old Rosewater barter line is removed from this production dialogue; the four-item note addendum remains authoritative.
- Shared post-bust dialogue source: `js/scene/jose-bust-dialogue.js`. Production starts it only from the Ferri exit confiscation branch, after inventory/flags are updated. Regression test added in `tests/dialogue-engine.test.mjs`.
- Commits: dialogue `3651dd26`; production integration `14bd662d`; test `9c4d66a8`. Production inline syntax check passed (29 scripts). CI, deployment and in-game visual QA remain outstanding.

## José stockroom conversation one-time lock — 29 Dec 2026

- Once `ferriJoseDistractionUsed` is set when José starts his first stockroom trip, TALK TO José no longer opens the persuasion tree in either Production or Scene Lab. Juan instead says: “I think we have all the information we need from José.” Scene Lab displays the same line in its conversation panel and offers only Close.
- Regression assertion added to `tests/scene-lab-jose-interaction.test.mjs` for both runtime entry points. Production and Scene Lab source remain separate presentation surfaces but share the same one-time flag gate.
- Ingredient pickup placements are still deliberately not implemented: the Puzzle Plot Bible explicitly records exact world locations as TBD, and the canonical scene set has no Supermercado Olandi or aquarium scene. Do not silently add invented locations. Ask the user to assign the four ingredients to existing scenes or approve a new scene/placement plan before authoring pickup hotspots.

## José dialogue timing and Clara motivation correction — 29 Dec 2026

- Before Juan attempts to pick up Ferri merchandise, TALK TO José is limited to his greeting and Juan's polite “Hi, José. No, just browsing for now.” response. No storage/stockroom references or persuasion options appear at this stage.
- The first PICK UP attempt on a Ferri merchandise item sets `ferriPickupAttempted` and triggers Juan's first-person private thought about having no money and needing to keep José from seeing him take a tool. Only after this flag is set does TALK TO José open the persuasion dialogue that can send him to the stockroom.
- Scene Lab mirrors the same gate: greeting/browsing only before the pickup attempt, persuasion after it.
- Story correction: Juan does not want to do anything for Clara and does not bring her up. After José confiscates the stolen item, Juan only says he wanted the tool. José himself suggests it might be for Clara because he has eyes for her, then offers the ingredient-for-tools exchange partly to get Juan to put in a good word.
- Shared dialogue source updated; regression test added. Ingredient world placements remain deliberately on hold.

## Corrected José introduction and Clara motive — 29 Dec 2026

- Before Juan attempts to pick up any Ferri merchandise, José TALK is deliberately minimal: José greets Juan; Juan can only reply, “Hi, José. No, just browsing for now.” There is no storage/stockroom mention or persuasion tree before a pickup attempt.
- The first PICK UP attempt on Ferri merchandise sets `ferriPickupAttempted` and displays Juan's private first-person thought about having no money and needing to keep José from seeing him take a tool. After that trigger, TALK to José opens the staged persuasion sequence and can lead to the stockroom distraction.
- Production and Scene Lab both implement the same gate. Both pass inline JavaScript syntax parsing (30 and 15 scripts respectively).
- Corrected the post-confiscation Clara beat: Juan does not want to do something for Clara and never volunteers that motive. He only says he wanted the tool. José is the one who suggests Clara because he has eyes for her, then offers the ingredient-for-tools deal and asks Juan to put in a good word.
- Shared dialogue sources: `js/scene/jose-dialogue.js`, `js/scene/jose-bust-dialogue.js`. Regression test updated. Ingredient world placements remain on hold.

## Defer José's Clara motive and fix production speaker portrait framing — 29 Dec 2026

- Post-confiscation, Juan only says he wanted a tool. José now gives the straightforward exchange: bring four ingredients one at a time and receive one tool for each. No Clara mention, no hints about José's romantic interest and no request to put in a good word at this stage. José's Clara motive is held back until after all four ingredients have been delivered, when that later scene/dialogue is authored.
- Root cause of full-body portraits persisting in Production: CSS declared `object-fit:cover`, but `setSpeaker()` overrode it at runtime with `portrait.style.objectFit='contain'`. Removed that override and set runtime framing to `cover`; Juan and José use top-focused `50% 8%` positioning so their full-body source sprites crop to head-and-shoulders. Scene Lab already applies `cover` and José's top framing.
- Regression test added. Syntax and browser visual QA still need to be run; do not claim visual confirmation until checked in-game.

## José dialogue speaker correction — 29 Dec 2026

- Fixed the persuasion conversation data: dialogue nodes now display José's prompts as the current spoken line, while Juan's lines appear only as selectable response choices. Previously the persuasion node was marked `speaker:'JUAN'` and contained Juan's own line, making him appear to answer himself.
- Added regression coverage for José speaker ownership across the persuasion, compliment and request nodes.

## José dedicated speaker portrait asset — 29 Dec 2026

- Created `assets/characters/jose/jose-speaker-portrait.png` from the user-supplied José master artwork. It is a transparent 64×64 head-and-shoulders crop, preserving the established character design.
- Updated the Ferri José actor's `sprite.portrait`, `sprite.portraits.look`, and `sprite.portraits.talk` in `data/scenes/scenes.js` to use the dedicated portrait. Updated the Production dialogue-engine fallback in `index.html` to the same asset. Full-body scene sprite reference remains unchanged.
- Verified the committed asset exists in GitHub and has a PNG signature. All 30 Production inline scripts pass syntax parsing. Deployment workflow run 52559005329 is queued; live visual QA remains pending.

## Ferri confiscation → ingredient exchange — 29 Dec 2026

- After José completes his retrieval walk and reaches Juan, `onArrive` starts the canonical bust dialogue automatically. The stolen merchandise is removed from inventory before the walk. The runtime keeps both actors visible during this retrieval (`hideDuringWait:false`); the previously reported disappearance was caused by the dialogue ReferenceError and is considered resolved.
- The exchange now stays Clara-free at this stage. José says he wants something in return and gives Juan the four-ingredient note. The four cryptic clue lines match the existing inventory note LOOK description. Ingredient identities/locations remain undecided; do not add location/puzzle solutions yet.
- The final note acknowledgement sets `joseIngredientNoteReceived`; the Production dialogue engine `onEnd` hook adds `Ingredient note` to inventory once, persists flags, and refreshes the HUD. The note can then be LOOKed at to read all four clue lines. Tool reward sequence remains Crowbar, Rope, Scissors, Carving tool, pending ingredients and locations.
- Updated both canonical `js/scene/jose-bust-dialogue.js` and the inline fallback in `index.html` to keep wording aligned. Regression test added in `tests/scene-lab-jose-interaction.test.mjs`. Production inline scripts pass syntax parsing (30 scripts). CI runs queued; live Worker deployment and in-game visual QA are still pending.

## José confiscation dialogue trigger reliability — 29 Dec 2026

- User reported that when José confiscated the screwdriver, the follow-up ingredient conversation did not start. Root cause found: `runtimeSceneActors.roundTrip()` refuses to start when the actor is already walking. José has ambient autonomous movement, so the confiscation handler could get `started=false`; the code's fallback started dialogue immediately, before the intended retrieval movement, and could race/interrupt the interaction.
- Fix: explicitly call `runtimeSceneActors.talk('ferri-interior','jose',performance.now())` immediately before starting the scripted retrieval route. `talk()` clears ambient walking/path, then `roundTrip()` can reliably start. The `onArrive` callback still starts the canonical `LSJJoseBustDialogue`; if route start unexpectedly fails, existing immediate fallback remains.
- Production commit `bbccb3742aa75ffde2a19f6f031f3398aff2db43`; regression test commit `a86bd099f17f50cfec1300ef0198fe7a827f58ec`.
- All 31 inline scripts in `index.html` pass syntax parsing. Browser/Scene Lab QA and Worker deployment are pending. Test exact scenario: carry unpaid screwdriver, attempt Ferri exit, José walks over and retrieves it, then the dialogue starts automatically with the ingredient exchange and note.

## Reyes — new NPC (29 Dec 2026)

**Established visual and personality canon**
- Name: Reyes.
- Age: 65.
- Short man, wears glasses.
- Has a single tooth.
- Dresses in black.
- Grey stubble.
- Constantly begs people for money.
- His stated reason is that he needs money for food; the real reason is that he wants to gamble.

**Characterisation**
- His public appeal is food and hardship, while his concealed motive is gambling.
- Keep the contrast clear in writing: he claims the money is for food, but his actual priority is gambling.
- Do not invent his location, relationships, quest role, dialogue lines, animation, sprite assets, or the way Juan discovers his gambling motive until established by the user.

**Production status**
- Character concept approved; no sprite, portrait, scene placement, hotspot, dialogue tree, or gameplay implementation exists yet.
- Visual consistency requirements remain the project-wide VGA-inspired 256-colour point-and-click style, with a recognisable silhouette and clean sprite transparency.


## Reyes — lottery ticket and clothing exchange (29 Dec 2026)

**Additional approved canon**
- Reyes will not accept food when Juan offers it. Food is not what he actually wants.
- Keep his gambling motive understated in dialogue. He should not openly announce that he wants to gamble; use oblique slips about luck, numbers, a little stake, getting his money back, or waiting for the right moment. Avoid making every line an obvious gambling joke.
- The lottery coupon Juan finds in Ferri is not itself a usable lottery ticket. It must first be converted/redeemed into a real ticket. The redemption location and exact process are not yet established.
- Once Juan has obtained a real lottery ticket, Reyes will trade his black clothes for it.
- After the exchange, Reyes walks away wearing the lingerie and suspenders he had been wearing underneath his black clothes. This is a comic reveal, not a sexual scene.

**Dialogue tone examples (direction, not locked script)**
- Juan: “I brought you something to eat.” Reyes: “That's kind of you, but I couldn't possibly. What I need is something a little more… useful.”
- “You ever get the feeling today's the day things finally turn around?”
- “I only need a little. Just enough to give fate a gentle nudge.”
- “There are numbers that haven't come up in ages. Makes you think, doesn't it?”
- “A man has to keep a little hope tucked away.”
- If Juan presses him about food: “Food can wait. Some opportunities don't.”

**Do not invent yet**
- Where the coupon is redeemed, who converts it, the lottery draw outcome, or any further purpose for the ticket.
- Whether Reyes's clothes are needed by Juan for a specific puzzle, or where Juan uses them.
- Additional backstory, location, relationships, or a full dialogue tree.

**State sequence**
1. Juan finds the coupon in Ferri after inspecting the waste bin.
2. Coupon must be converted into a real lottery ticket before it can be offered to Reyes.
3. Reyes rejects food offers and subtly hints at wanting luck/a chance rather than a meal.
4. Juan gives Reyes the real ticket.
5. Reyes trades away his black outer clothes and leaves in the lingerie and suspenders he wore underneath.

## Reyes — Ferri exterior placement (29 Dec 2026)

- Reyes is positioned outside Ferri, standing directly in front of the yellow garden hose displayed in the shop window (user-provided exterior reference image).
- He is absent on Juan's first arrival by patinete/scooter.
- He appears from the first time Juan exits Ferri on foot after entering the shop. This is a one-time story appearance, not an arrival-on-scooter spawn.
- Approximate logical 960×540 scene placement from the supplied 1098×600 reference: x≈270, foot y≈425, to be visually tuned against the final Reyes sprite and scene floor. Do not treat this estimate as final pixel-perfect coordinates.

## Reyes master idle assets + José wrong-gift response — 29 Dec 2026

- Generated two transparent full-body Reyes master idle PNGs from the approved style sheet, no hat and with messy grey hair: `assets/characters/reyes/reyes-idle-clothed-master-v01.png` and `assets/characters/reyes/reyes-idle-lingerie-master-v01.png`. Both are 292×724 RGBA, matching the 724px source-height class used by existing character masters (José master is 543×724; game actor render target height is 260 logical px). ZIP `Reyes_Master_Idle_Sprites_v01.zip` contains exactly these two paths. These are source/master poses, not animated walk frames. Not yet uploaded to GitHub/Upload Manager or integrated into a scene.
- José wrong-gift response added in Production `index.html`: after `flags.joseIngredientNoteReceived`, giving José an item routes to “Hombre, can’t you read a simple note?” Until the note has been received, existing gift behaviour is unchanged. Current ingredient identities are still TBD, so all offered items currently receive this reminder after note receipt until valid ingredient delivery rules are authored.
- Production commit: `4eb1c1c2c3e9030dc71c72cd292e7ae8d7a9a97d`. Need regression test and Scene Lab parity before considering complete. No live QA/deployment claim.

## Reyes Ferri reference placement + José stockroom line — 29 Dec 2026

- Added Reyes to `ferri-exterior` at logical spawn `(270,425)`, facing right, height 245, using uploaded `assets/characters/reyes/reyes-idle-clothed-master-v01.png`. This is a reference idle only; mirroring is supported by the shared actor renderer. Current `index.html` hides him on initial load and reveals him on the first transition from `ferri-interior` to `ferri-exterior`, so he is absent on first scooter arrival and appears after Juan exits the shop on foot. `flags.reyesAppeared` prevents retriggering. Scene Lab scene data shows him for visual reference.
- Added José's cheeky stockroom-door line to `open-stockroom-door`: “You can go in, amigo... but mind where you put your hands. Some things back there are very delicate, and I don’t want you getting into a tight spot.” This triggers on opening the stockroom door, not on unrelated inventory use.
- Commits: scene data `8c5522e962a8a9e46604d716ef929876dcf83511`; Production reveal `67d1cf621fdf46ff8866bde1b83afc470932bc4d`.
- Syntax checks pass: scene data (0 script syntax errors) and index.html inline scripts (0 syntax errors). Need visual QA for Reyes scale/grounding and stockroom line trigger. The uploaded sprite paths were confirmed by Upload Manager but were not present in the GitHub tree listing at the time of this update; verify the runtime asset resolver serves them.

## Reyes first conversation implementation — 29 Dec 2026

- Production now routes TALK on Reyes in `ferri-exterior` to `startReyesConversation()` instead of the generic one-line NPC response.
- Added a branching conversation with several player responses at each turn. Reyes claims he needs money for food, refuses the offer of actual food, and indirectly hints at numbers, luck, a little opportunity and a better week without explicitly confessing to gambling. Added comic character beats about his one tooth, empty pockets and luck taking the wrong bus.
- The real lottery ticket exchange is deliberately not implemented in this conversation yet. The Ferri coupon still needs a separately defined conversion route; do not treat the coupon as a valid ticket.
- Production commit `d6bf2ada7d641db08f8b1fe916374d3b1cf4e400`. All 32 inline scripts in `index.html` pass syntax parsing. Scene Lab has not yet been aligned to this branching Reyes conversation; next step should add the same dialogue flow there or route both environments through shared dialogue data.

## Reyes save/load persistence fix — 29 Dec 2026

- User reported Reyes disappears after saving and loading. `saveGame()` already serializes story `flags`, including `reyesAppeared`, but `loadGame()` only restored Sergio's hidden state and did not reapply Reyes's visibility.
- Fix in `index.html`: immediately after restoring saved flags, set Ferri exterior Reyes hidden state to `!flags.reyesAppeared`. This reconstructs his one-time appearance correctly after load.
- Commit `f34fe018bda8c7d3757d02985c40216c29a601ac`. All 32 inline scripts pass syntax parsing. Requires in-game save/load QA, especially save after first foot exit from Ferri and load while in another scene.


## Reyes — lottery coupon response (30 Dec 2026)

- When Juan gives Reyes the `Lottery Ticket Coupon` in Ferri Exterior, Reyes responds: “Close, but no cigar, amigo. This is only a coupon. I need the actual ticket.”
- The coupon is not consumed. The actual lottery-ticket redemption and the later ticket-for-clothes exchange remain unimplemented until their design is decided.


## José's post-confiscation barter wording — 30 Dec 2026

- After José takes back the unpaid tool and Juan admits he only wanted something he could use, José responds conversationally: “You want something, but you don't have the money? Maybe we can work something out. Here, let me give you a note. It's got four ingredients on it. Bring them to me one at a time, and I'll fix you up with a tool for each.”
- This is the existing four-ingredient exchange, not a new quest or altered reward structure. The four clue lines and one-tool-per-ingredient order remain unchanged.


- 2026-12-31: User assigned Begoña (NPC-013) as the bartender at Cervecería 101. Her first scene is Cervecería 101 · Interior. Existing Library design remains the reference; dialogue, personality and runtime asset/actor integration remain to be authored and verified.


- 2026-12-31: User specified Begoña's bartender presentation and behaviour: she stands behind the interior bar; wears high heels and nylon stockings; has a pronounced/full bust; and walks across the terrace to take orders. Preserve the existing adult character design. Cross-scene walking must be animated through the existing door connection. Exact dialogue and order mechanics remain unspecified.


### Begoña speaker portrait integration — 1 Jan 2027

- Wired the uploaded dedicated portrait `assets/characters/begona/portraits/begona-speaker-portrait.png` into NPC-013 Begoña's `sprite.portrait` field in the Cervecería 101 Interior scene definition.
- Existing LOOK/TALK interaction runtime already passes `sprite.portrait` into the shared speaker panel, so no separate portrait renderer or dialogue special case is required.
- Asset was confirmed processed by Upload Manager (43,342 bytes). GitHub repository contents does not contain this uploaded asset path; it is supplied by the game's asset upload pipeline. Refresh the game to load the updated scene definition and portrait.


## Begoña (NPC-013) — animation production handoff — 1 Jan 2027

- Approved standalone master is the identity/source reference and is intended to be used as a mirrored idle source. Runtime mirroring supplies opposite facing; do not create a separately redrawn opposite-facing master by default.
- This is a single master pose, not a completed multi-frame idle animation. Walking animation and other movement cycles are not yet produced or approved.
- Dedicated speaker portrait is uploaded and wired at assets/characters/begona/portraits/begona-speaker-portrait.png. Keep it separate from body animation assets.
- Preserve her established visual identity, approved face and proportions, white blouse, black skirt, white apron with red trim, red flower, gold earrings and purple heels as shown by the approved master; preserve nylon stockings and pronounced/full bust from the established character brief. No redesign or invented outfit states.
- Animation must follow docs/NPC_ASSET_PRODUCTION_STANDARD.md and docs/NPC_ANIMATION_PRODUCTION_PIPELINE.md, including one-frame proof approval before batch production.
- User's agreed source-detail target is approximately 180% of average rendered on-screen character height; choose canvas per animation class after measuring source and runtime, not by copying another NPC's canvas.
- First animation type, exact action, frame count, timing and route are not yet specified. Ask before committing to those details; do not invent terrace service choreography.
- Do not modify Cervecería masks, polygon points or per-mask actorOrder while producing character frames.


### NPC-013 — Begoña (animation implementation update, 1 Jan 2027)

- Six individual transparent walk frames have been imported through the game Upload Manager at `assets/characters/begona/walk/begona-walk-01.png` through `begona-walk-06.png`.
- Canonical Cervecería 101 interior scene config now references the six frames in order, looping at `frameMs:170`.
- Existing single-image mirrored idle remains unchanged; runtime selects walk frames only while moving and returns to idle when movement stops.
- Runtime/browser visual QA is still required after refreshing the game. Do not mark the animation fully verified until both Scene Lab and Production have been checked.


### NPC-013 — Begoña (temporary terrace movement test, 1 Jan 2027)

- TALK TO Begoña in `cerveceria-101-interior` displays Juan's specified line: “My friend outside wants to order a drink.”
- Begoña then walks from behind the bar to the interior doorway, transfers to the exterior actor instance at the doorway-side terrace position, and continues to the meeting table.
- The exterior actor starts hidden; the interior actor is hidden at handoff. The six imported walk frames are used while she moves, with the existing mirrored idle master retained when stopped.
- The same interaction is wired into Production and Scene Lab. No menu, order, payment, inventory, puzzle flag or further dialogue is introduced. This is a movement test, not a finished bar-service system.
- Automated regression coverage was added for hidden actor defaults, actor positioning and one-way scripted walking. Live browser QA, scene re-entry and save/load persistence remain outstanding.

### NPC-013 — Begoña terrace order and payment beat — 1 Jan 2027
- When Begoña and Juan have both reached the exterior meeting table, she automatically starts the terrace order dialogue.
- The authored order is a deliberately silly horchata request: champagne glass and tiny umbrella. Begoña quotes €4.50 and requires payment before serving. Juan says he has no money. Begoña replies: “Then you have successfully ordered yourself absolutely nothing.”
- After the player closes the final line, Begoña walks back inside using the editable `begona-terrace-return` route and resumes her behind-the-bar position. No drink is served, no money is deducted, and no inventory or puzzle flags are changed.
- Implemented in shared canonical dialogue data and the production runtime. Browser QA and deployment verification remain required.
