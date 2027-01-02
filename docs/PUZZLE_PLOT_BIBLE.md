# Leisure Suit Juan — Puzzle & Plot Bible

Status: canonical continuity ledger.
Created: 2026-12-27.
Source of truth: approved project decisions, current GitHub source and the relevant character/scene bibles. This document records story and puzzle continuity; it does not silently resolve conflicts or invent missing plot.

## Purpose

Keep the complete chain of story logic coherent as the game grows: clues, prerequisites, inventory, object states, persistent flags, NPC knowledge, scene dependencies, dialogue gates, consequences and puzzle completion.

## Recording rules

- Give every puzzle/plot thread a stable ID.
- Record only user-approved or source-confirmed facts as canon.
- Mark unknowns as TBD. Mark proposals as proposals, never as canon.
- Distinguish implemented, tested, deployed and visually approved states.
- Track prerequisites and consequences explicitly. A later puzzle must not bypass an earlier gate.
- Record every persistent inventory item, state key and quest flag with its exact source spelling when known.
- Record what each NPC knows, when they learn it, and what they can reveal. Prevent characters from referring to events they have not experienced.
- Record scene order, travel dependencies and time/order constraints only when established.
- If documents disagree, preserve both statements in a Conflict Register until investigated. Never choose one silently.
- When a puzzle changes, update this bible plus the affected scene/NPC bible, OPEN_TASKS and session handoff as appropriate.


## Project-wide puzzle design standard

The companion standard in `docs/PUZZLE_DESIGN_STANDARD.md` is now the required design reference for all future scenes and puzzle chains. It establishes a richer point-and-click interaction model: stateful scenery, contextual item use, item-on-item crafting, eccentric objects, fair layered clues, meaningful failure feedback, persistent consequences and anti-softlock reviews. The standard is a design policy; it does not make every example object or recipe canon.

### Inventory and crafting design direction

- Inventory is expected to contain reusable tools, materials, components, consumables, clue objects, quest objects and occasional eccentric/comedic objects.
- Future puzzles should deliberately include item-on-object use and item-on-item combinations where they make logical and entertaining sense.
- Combination recipes must be explicitly authored, use stable item IDs, state exact consumption/output rules, and have contextual feedback for invalid combinations.
- “Goose eggs”, dummies/mannequins/decoys, costume pieces, animal-related objects, local curiosities and improvised materials are approved creative prompts for future ideation. They are not yet approved placements, inventory records or puzzle solutions.
- Each scene must receive an interaction coverage review. Every meaningful-looking prop needs a deliberate response or a deliberate atmosphere-only classification.
- Mandatory puzzle solutions need clue support and must not rely on blind combination brute force or irreversible softlocks.

### Ferri Interior — interaction inventory pass

**Status:** Implemented in scene data; automated tests passed; Pages deployment succeeded on 27 Dec 2026. Manual in-game QA remains outstanding.

Current Ferri pickup items:
- Adjustable Wrench — reusable tool candidate.
- Pliers — reusable tool candidate.
- Screwdriver — reusable tool candidate.
- Red Paint — material/consumable candidate.
- Metal Bucket — reusable container candidate.
- Utility Rope — reusable material/tool candidate.

These are available pickups, not yet assigned to a canonical multi-step puzzle chain. Their future uses, combinations and consumption rules remain TBD until deliberately designed. Do not assume any of them solves the Garden flowerpot conflict or the Bedroom Brass-key gate.


## Canonical puzzle register

### PZ-001 — MariCarmen's Ring / Garden flowerpot

**Status:** Partially documented; continuity conflict requires resolution.

**Confirmed character/story facts**
- Before receiving the Ring, MariCarmen declines casual conversation and says she wants meaningful commitment rather than another casual promise.
- Juan gives the Ring directly to MariCarmen by selecting it in inventory and clicking her.
- The Ring is consumed from inventory; persistent flag: `mariCarmenRingGiven`.
- Her dialogue acknowledges the gesture and Juan says he is serious about them.
- This is a relationship/commitment beat. It does not establish marriage or engagement unless later explicitly written.
- After receiving it, MariCarmen performs her prepared glamour walk cycle and then uses the glamour idle. Her gardening idle is no longer used for this state.
- Source: `docs/NPC_BIBLE.md`, MariCarmen entry.

**Garden find / prerequisite notes**
- Project history records a hidden Ring beneath a heavy terracotta pot in Juan's Garden, requiring a Crowbar from the future Ferri scene. The Ring must not become collectible before the crowbar/pot reveal sequence.
- The current `docs/SCENE_BIBLE.md` instead describes an old metal key fob partly concealed beneath a slightly uneven terracotta flowerpot, revealed by moving/lifting the pot. It explicitly says the find's eventual puzzle/story purpose is unassigned.
- These descriptions are not yet reconciled. See Conflict Register C-001. Do not implement or alter the find based on an assumption.

**Known state**
- Flag: `mariCarmenRingGiven`.
- Inventory item name: Ring (exact internal item ID not established in this record).
- Crowbar: required by the historical Ring-under-pot sequence; source/item ID and acquisition details TBD.
- Scene: Juan's Garden.
- Ferri: future source of Crowbar in the historical sequence; exact acquisition puzzle TBD.

**Unresolved**
- Is the object under the pot the Ring or the key fob?
- Is the crowbar sequence still canonical?
- What is the key fob's purpose, if that description remains current?
- Exact inventory IDs, item combination rules and save/load verification.

### PZ-002 — Clara's special drink

**Status:** Approved story/puzzle concept; detailed chain TBD.

**Confirmed**
- A special drink made with suspicious ingredients activates Clara's second state and is part of a story puzzle.
- Before the drink, Clara is calm, modest, intelligent and somewhat reserved.
- After the drink, she becomes more outgoing, flirtatious, playful, confident and uninhibited.
- Source: `docs/NPC_BIBLE.md`, Clara entry.

**Unresolved**
- Ingredient list, item sources, combination order and preparation location.
- Exact inventory item/state IDs and activation flag.
- Whether the drink is consumed, who prepares it, and how Clara receives it.
- Dialogue gates, player clues, failure feedback and persistence.

## Cross-thread continuity rules

- MariCarmen's Ring-gift flag must remain distinct from any future engagement/marriage state.
- Clara's drink-driven state must not be activated without the authored drink prerequisite.
- Do not let an NPC know or react to an event before the relevant dialogue/event has occurred.
- Do not create inventory items, flags, exits or puzzle outcomes solely to fill gaps in this document.

## Conflict Register

### C-001 — Object beneath the Garden flowerpot

- **Record A:** Project history describes a Ring hidden beneath a heavy terracotta pot and a Crowbar from Ferri as the prerequisite.
- **Record B:** Current `docs/SCENE_BIBLE.md` describes an old metal key fob beneath a slightly uneven pot, revealed by moving/lifting it, with its purpose unassigned.
- **Impact:** Item identity, prerequisite, inventory chain and story payoff are ambiguous.
- **Resolution:** Pending explicit confirmation and source audit. Until resolved, preserve both records and do not change implementation.



### PZ-003 — Sergio's orange-for-ride-card quest

**Status:** Authored quest/dialogue and reward flow documented; runtime integration exists in source according to the 27 Dec session audit. Browser and save/load QA remain outstanding.

**Premise**
- Sergio, Juan's neighbour, has started a citywide electric patinete rental service in Villena.
- Juan asks Sergio for an access card. Sergio agrees in principle but wants something in return because he is hungry.
- Sergio hints at something fresh, sweet, juicy and full of sunshine. He does not name the orange or tell Juan where it is. The intended player deduction is the bowl of oranges in Juan's Living Room.

**Dialogue and player knowledge**
- Sergio's opening conversation introduces the rental business and explains that scooters are stationed around town and the card unlocks rides.
- Repeatable questions cover the business, cost, asking for a card, what Sergio wants, and postponing the exchange.
- The player can leave and return; the branches remain available until the card is issued.
- Giving the Orange works even if Juan has not first completed the dialogue in a particular order. This avoids an unnecessary conversation-order softlock.
- Giving any other item produces a humorous refusal.
- The Orange is consumed and the card is issued immediately when the correct item is given.

**Reward and consequences**
- Reward: one distinct Sergio ride card with 25 credits. Its remaining-credit value must update dynamically; it must not be a static 25-only icon.
- After the trade, Sergio pockets his cigar, gives Juan a satisfied nod and walks out of the scene. He is no longer a standing conversation target in this scene state.
- The parked patinete remains present.
- Patinete use is unavailable before card issuance and returns authored reminder feedback.
- After card issuance, USE PATINETE may start the approved mount/navigation/travel flow.
- Orange consumption, card issuance, remaining credits and Sergio's departure must persist across save/load and scene re-entry without duplicate rewards or repeated consumption.

**Travel-card rules linked to this quest**
- The 25-credit card provides 24 freely selectable rides plus one reserved final return to the designated location where Sergio issued the card.
- With two or more credits remaining, otherwise valid and unlocked outdoor destinations may be selected.
- With exactly one credit remaining, only the designated Sergio return location is selectable. Completing that return empties the card.
- Zero credits means no further scooter travel.
- Cancelling the destination selector before confirming a destination does not consume a credit.
- The precise credit commit point for completed travel, interrupted-transition handling and player-save persistence are implementation details that still require final verification.
- Do not invent the exact return-location ID, route graph or map coordinates until authored in the world data.

**Sources**
- `docs/NPC_BIBLE.md`, Sergio entry and first quest.
- `docs/WORLD_TRAVEL_SYSTEM.md`.
- `docs/SESSION_LOG.md`, 27 Dec runtime audit.

### PZ-004 — Juan's Bedroom locked door / Brass key gate

**Status:** Key-gated interaction is documented; exact acquisition chain and intended destination remain TBD. A runtime bypass was identified and recorded as an open fix.

**Confirmed**
- The Bedroom door has locked feedback and is intended to be gated by a Brass key.
- The 27 Dec session audit found that the scene exit overlaps the door hotspot and generic exit handling could transition before the Brass-key-gated door action. This is a known bypass bug, not an intended alternate solution.
- The current project rule is that the physical destination of a door must be explicitly authored. The legacy Bedroom-to-El Pirata transition is not approved canon and must not be used as a default destination.

**Unknown**
- Where/how the Brass key is acquired, its exact inventory ID, whether it is consumed, the door's intended destination and any story content beyond it.
- Do not invent these details or route the door to a scene by assumption.

## World and travel continuity

### SYS-001 — Villena / El Morrón world structure and patinete travel

**Status:** Approved design; travel lifecycle and demo flow have been built in stages. Full in-game browser QA and player-save verification remain outstanding.

**World premise and scope**
- The game world is the connected area of Villena and El Morrón.
- It is a discrete point-and-click world made of authored scenes connected by physical exits and selected outdoor patinete points. It is not a continuous free-roaming open world.
- No magical point-to-point teleport: scooter travel is shown through mounting, navigation selection, ride-out, destination ride-in, braking and dismounting.
- No destination, route, landmark, travel time or business is canon merely because it would be geographically plausible. It must be authored/approved.

**Player travel sequence**
1. A scooter exists only where a scene explicitly authors one.
2. USE PATINETE requires Sergio's valid card with at least one credit.
3. Juan walks to the scooter and mounts.
4. Only after mounting does the scooter navigation UI open.
5. The destination list contains only discovered/unlocked outdoor destinations valid from the current location.
6. Cancelling before confirming returns to the scene without spending a credit.
7. After confirmation, Juan rides fully out of the source scene before the destination scene loads.
8. Juan rides into the destination, brakes, dismounts using the reverse of the mount movement, and settles at the authored arrival point.
9. Normal input returns only after dismount completes.

**Scene authoring and continuity**
- Scooter presence is optional and explicit, not inferred from a scene being outdoors.
- Every physical exit and each direction of travel must be explicitly authored with a destination and target entry point. Never infer reciprocal exits.
- Player discovery/unlock/story flags belong to player Game State, not canonical scene definitions.
- Scene Lab test state must not alter player saves.
- Current canonical Scene Bible lists Bedroom, Living Room, Garden and Outside Juan's Garden. Other user-supplied locations remain planned unless current catalog/source says otherwise.
- User-supplied intended locations: indoor Juan's Bedroom, Juan's Living Room, Supermercado Olandi, Ferri, Bar Luis (Avenida de la Constitución), Baraca (Plaza de Santiago); outdoor Juan's Garden, Castillo de la Atalaya, Plaza de Santiago, Teatro Chapí, Cabezo Redondo.
- User selected Castillo de la Atalaya, Plaza de Santiago and Cabezo Redondo as future patinete locations. This approves scooter presence in principle only, not scene creation, exact placement, map coordinates or route edges.
- Outside Juan's Garden is the current documented scooter departure point; it is separate from the three future selected locations.

**Continuity gates**
- The Sergio orange trade must happen before the card-dependent scooter travel.
- Ride credits are a finite resource and the reserved final return rule must not be bypassed by presenting ordinary destinations when one credit remains.
- A cancelled navigation choice is not a completed ride and must not spend a credit.
- Travel completion and resource deduction must not duplicate if a transition is interrupted or save/load occurs.

## Plot and cast continuity notes

- **Nigel and Bóbi:** established as best friends. Nigel is a recurring sidekick/commentator who can provide humour and hints. Bóbi is energetic, playful and impulsive. Their presence and roaming are scene-specific; do not assume they appear in every location.
- **Clara:** her special-drink state change is PZ-002. Preserve the same recognizable base character across states; her exact puzzle chain is not yet documented.
- **MariCarmen:** her Ring-gift commitment beat is PZ-001. Do not equate it with marriage or engagement.
- **Sergio:** neighbour and patinete-business owner; PZ-003 is the first quest chain documented here. His orange hint must lead the player to infer the Living Room orange bowl, not directly reveal it.
- **José:** Ferri shopkeeper and underappreciated member of the Vicentes band. Ferri is planned; no shop puzzle or Brass-key acquisition chain is established yet.
- **Leo and Nico:** friends of Juan and Sergio; bon vivant/music/fiesta and sociable-local roles respectively. No specific puzzle dependencies are established.
- **Bimba:** Sergio's female brown galgo and recurring escape artist. Her escape-artist identity is established, but no concrete puzzle chain, trigger or item dependency is yet documented.
- **Begoña:** an existing character with an existing stylesheet; detailed story role and puzzle dependencies are not yet transcribed into the project bible.

## Known inventory and state references

| Item / state | What is established | What remains unknown |
|---|---|---|
| Ring | Given to MariCarmen; consumed on gift | Exact internal item ID; whether it is the Garden pot find |
| Crowbar | Historical Garden Ring-under-pot chain says it is required and comes from Ferri | Acquisition puzzle, exact ID, whether this chain remains canon |
| Old metal key fob | Current Scene Bible says it is under the Garden pot and revealed by moving/lifting it | Purpose, item ID and relation to Ring |
| Orange | Given to Sergio to obtain ride card; consumed | Exact inventory ID and any other use |
| Sergio ride card | Reward is 25 credits; dynamic remaining count | Exact item/flag schema and persistence QA |
| Brass key | Required gate for Bedroom locked door | Acquisition, exact item ID, consumption and door destination |
| `mariCarmenRingGiven` | Persistent flag set after Ring gift | Save/load test evidence and any downstream gates |

Do not treat names in this table as exact code identifiers unless explicitly shown in backticks.


## Puzzle record template

Copy this section for each new puzzle.

### PZ-XXX — [Puzzle name]

- **Status:** Proposed / approved / implemented / tested / deployed / visually approved.
- **Premise and story purpose:**
- **Player-facing clue(s):**
- **Scenes and hotspots:**
- **NPCs involved and what each knows:**
- **Required inventory items:**
- **Item acquisition chain:**
- **Actions and object states:**
- **Prerequisites / gates:**
- **Exact persistent flags and state keys:**
- **Success result / consequence:**
- **Failure feedback / alternate paths:**
- **Dialogue dependencies:**
- **Save/load and revisit behaviour:**
- **Implementation references:**
- **Test evidence:**
- **Open questions:**

## Plot continuity ledger

For each major story beat, record:
- Beat ID and chronological position (only when chronology is established).
- Trigger and prerequisites.
- Characters present and their knowledge before/after.
- Scene/location and required travel state.
- Inventory/flag changes.
- Dialogue unlocked or retired.
- Consequences for later scenes and relationships.
- Whether the beat is optional, mandatory or mutually exclusive.

## Change log

- 2026-12-27: Initial bible created from current project documentation. Garden flowerpot item conflict explicitly preserved for resolution; no missing puzzle details inferred.


### PZ-002 — Clara's special drink (José's ingredient-for-tools quest)

**Status:** Story expansion approved by user on 27 Dec 2026. Runtime implementation: Ferri unpaid-stock confiscation and inventory label rendering implemented. Ingredient acquisition, José's full dialogue, reward handovers and drink crafting remain to be implemented.

**Confirmed story**
- José, Ferri's shopkeeper, knows of a special/magic drink that makes Clara become a wild, romantic, uninhibited version of herself.
- José wants Juan to find the drink's ingredients and bring them to him.
- José offers one hardware tool for each ingredient delivered. This is the intended fair-payment/barter route for tools Juan cannot afford.
- Juan cannot simply walk out of Ferri with unpaid shop stock. If he tries, José calls him out and takes the unpaid merchandise back out of inventory.
- The six current Ferri stock pickups are merchandise, not free starter inventory. They are subject to confiscation until explicitly marked paid/earned.

**Current merchandise ledger**
- Adjustable Wrench (ferriWrenchTaken)
- Pliers (ferriPliersTaken)
- Screwdriver (ferriScrewdriverTaken)
- Red Paint (ferriPaintTaken)
- Metal Bucket (ferriBucketTaken)
- Utility Rope (ferriRopeTaken)

**Reward design**
- One ingredient delivered to José earns one tool.
- The exact ingredient list, their sources/scenes, which tool is earned for each, and whether any ingredients are combined into the drink are not yet established. Do not invent these as canon.
- Each handover must consume the delivered ingredient exactly once, add the corresponding tool as paid/earned, set a persistent reward flag and have a unique José response.
- A tool earned through the quest must be marked paid so José does not confiscate it when Juan leaves.
- The drink itself should be prepared/assembled only after the ingredient chain is authored. The drink activation on Clara remains gated by the completed drink and must not happen merely because ingredients were collected.

**Implementation note**
- js/scene/ferri-shop-ledger.js owns the current unpaid merchandise list and confiscation rules.
- index.html renders text labels for inventory items without dedicated icon artwork, and invokes the ledger when Juan uses the Ferri interior exit.
- Ingredient sourcing, José's sprite/actor presence and branching dialogue, item reward exchange, item combination and Clara's drink activation remain open.



### PZ-002 clarification — one-time stockroom distraction (27 Dec 2026)
- Juan may choose **any one** of the available Ferri tools as the target of his attempt.
- He uses one fake customer request to send José into the stockroom. José can be distracted this way exactly once, regardless of which tool Juan chooses.
- While José is away, Juan may attempt to take the chosen tool. The distraction opportunity is then permanently spent; it cannot be reset by leaving/re-entering Ferri or loading a save made after the distraction.
- Juan cannot leave Ferri with the unpaid tool. At the shop exit José makes him return it, removing it from inventory. Returning the tool does not restore the distraction opportunity.
- This is one optional attempt across the whole stock selection, not one attempt per tool. The remaining tools are not available through repeat distractions. The ingredient-for-tool barter quest remains the intended route for acquiring tools.
- Exact fake request wording and José's stockroom sprite/animation remain to be authored. The implementation must use one persistent distraction-used flag.


### Ferri one-shot distraction runtime implementation — 27 Dec 2026
- The counter's USE action is the single fake-request trigger. It records `ferriJoseDistractionUsed` and `ferriStockroomDoorOpen` in persistent gameplay flags.
- All six merchandise pickups require the one-time distraction flag. The first successful pickup records `ferriToolAttempted`; any further Ferri merchandise pickup is refused.
- The counter cannot trigger José's distraction again once the flag is set.
- Unpaid merchandise is still confiscated when Juan attempts to leave Ferri. Confiscation does not clear the distraction-used or tool-attempt flags.
- Ride animation render height is now 90% of its prior configured height; walking Juan remains unchanged.
- Current limitation: José's generated concept artwork is not yet integrated as production sprite frames or a walking actor. The current stockroom beat is represented by narrative feedback and persistent flags; do not describe it as a completed visible walk animation.


### PZ-005 — Estudiantes-inspired parade outfit

**Status:** Costume direction and Reyes exchange approved; item sources, washing and crafting implementation pending.

**Goal**
- Juan assembles a simplified black-and-white outfit inspired by Villena's Comparsa de Estudiantes for a parade-related mission.
- Required finished pieces: black outfit, large white gola, black cape and oversized white wooden spoon painted white.
- The earlier knight/bucket/hammer concept is superseded.

**Black outfit: Reyes exchange**
- Reyes owns the black clothes and is feeling lucky.
- Reyes wants scratch lottery tickets in return.
- When Juan gives Reyes the tickets, Reyes immediately hands over the black outfit.
- The outfit is dirty. Juan may carry it, but cannot wear it until it has been washed.
- Washing is a separate follow-up step, not a prerequisite for the trade. Washing location and method remain undecided.
- Track dirty and clean outfit states/items distinctly.

**Remaining compact requirements**
- White fabric: make the large white gola.
- Black fabric: make the black cape.
- Large wooden spoon: paint it white.
- White paint: used with the wooden spoon.
- Do not split minor notions, sewing supplies or tools into separate inventory requirements.

**Crafting / progression**
- White fabric -> white gola.
- Black fabric -> black cape.
- Large wooden spoon + white paint -> white parade spoon.
- Dirty black outfit -> washing process -> clean, wearable black outfit.
- Final costume combines the clean black outfit, gola, cape and white spoon.

**Creative leads (not yet canon / placement TBD)**
- After handing over his black outfit, Reyes may need replacement clothing. A possible comic follow-up is for Juan to sneakily obtain a piece of lingerie for Reyes to wear. Treat this as a playful lead only: exact garment, source, owner, scene, method of acquisition and whether Reyes actually requests it are undecided. Do not implement theft or assign a source yet.
- For the oversized white parade spoon, consider a kayak paddle or similarly long-handled oversized wooden implement as the base object. It could be cut/reshaped or simply repainted white. This is an alternative sourcing/design lead, not a final item decision; compare silhouette and recognisability before locking it.
 
**Still undecided**
- Source of the scratch lottery tickets.
- Where/how Juan washes the outfit.
- Exact Villena scenes/hotspots for white fabric, black fabric, spoon and white paint.
- Exact crafting interactions, item IDs, flags and persistence.
- Assembly location, clues/dialogue, parade entry and mission payoff.

**Continuity boundaries**
- Keep PZ-005 separate from José's ingredient barter and Clara's special drink.
- The bucket and hammer are cancelled for this quest.


### Interaction reliability note — 27 December 2026

The bedroom Brass key interaction has two distinct supported paths: OPEN the door after the `roomkey` flag is acquired, or USE the Brass key on the door to execute `bedroom-door-transition`. The latter requires both the exact Brass key item and `roomkey`; neither path bypasses the puzzle gate. Runtime approach routing now expands beyond authored interaction points when blocked, with nearest-walkable target and start recovery. Implementation deployed; browser QA pending.


### PZ-002 — Clara's special cocktail: first named ingredient — 27 Dec 2026

**Newly approved story detail**
- The first named ingredient José asks Juan to find for Clara's special love-potion cocktail is **Rosewater**.
- José offers one legitimate Ferri tool for each ingredient Juan delivers. Rosewater therefore earns one tool when handed to José.
- Rosewater's acquisition scene, source object/NPC, exact inventory art and remaining cocktail ingredients are not yet authored. Keep its source TBD; do not place it arbitrarily.
- The cocktail is not complete after Rosewater alone. Clara's transformation remains gated on the full authored ingredient chain and preparation.

**Ferri theft-to-barter beat**
- Juan has no money and eyes the Ferri stock.
- At the counter he can make one fake customer request. The request is randomly selected from ten deliberately impossible/misnamed tools; José goes to look in the stockroom.
- While José is away, Juan may take exactly one real merchandise item. It enters inventory as unpaid stock.
- When Juan attempts to leave Ferri, José calls him back, confiscates the unpaid item and removes it from inventory. The distraction and theft opportunity remain spent.
- José then explains the Clara cocktail barter: bring him Rosewater, one ingredient for the special drink, and he will trade Juan a proper tool. One ingredient earns one tool.
- This remains one theft attempt total, not one attempt per fake request or merchandise item.

**Ten randomized fake requests**
1. Left-handed Phillips screwdriver.
2. Metric skyhook, size seventeen.
3. Non-returning spirit level.
4. Self-tightening loose screw.
5. Glass-hammer replacement bulb.
6. Unbent spiral nail, extra curly.
7. Wireless extension cable.
8. Reverse-threaded paintbrush.
9. Waterproof chalk that dissolves in water.
10. Invisible spirit level.

**Implementation references**
- `data/scenes/scenes.js`: Ferri action `fake-request-jose`, ten randomized request lines and one-shot flag.
- `js/scene/runtime-scene-action-adapter.js`: random request selection and once-flag enforcement.
- `index.html`: passes action flags into the adapter; Ferri exit confiscation and José's Rosewater barter dialogue.
- `js/scene/ferri-shop-ledger.js`: unpaid merchandise removal.
- Validation and live visual QA pending.


**Repeat-distraction consequence clarification — 27 Dec 2026**
- If Juan has already taken a Ferri merchandise item (`ferriToolAttempted`), trying the counter distraction again does not start José's stockroom sequence. José refuses: he has no time for another trip to storage and tells Juan to put the item back.
- This is a separate guard from the permanent one-shot distraction flag. It explicitly prevents another trip after the item is in Juan's inventory.


## Ferri José interaction staging and exit-only confiscation wording — 27 Dec 2026

- When Juan LOOKs at or TALKs to José in Ferri Interior, his interaction approach is fixed at scene position `(635,435)`, directly in front of the cash register on the customer side. This overrides generated side-approach candidates for José only; other characters retain normal approach routing.
- If Juan has already taken merchandise and tries the counter distraction again, José refuses another stockroom trip without telling Juan to put the item back.
- José's explicit “put it/them back” confiscation dialogue is reserved for the Ferri exit attempt, where unpaid merchandise is actually removed from inventory.


## Ferri José interaction staging correction — 27 Dec 2026

The authoritative approach position for both LOOK at José and TALK to José is the customer-side cash-register interaction point at scene coordinates (600,432). Juan must walk to that point before either interaction. Earlier notes specifying (635,435), (430,435), or a position directly in front of José are superseded and must not be used. LOOK descriptions remain in the lower status strip with José's speaker portrait. TALK lines must appear in the upper floating dialogue overlay with José's speaker portrait; the lower status strip is cleared when speech begins. This staging does not change José's separate scripted route to the stockroom.

### PZ-002 — Ferri theft and Clara reveal: approved narrative order (27 Dec 2026)

**This sequence supersedes earlier Ferri dialogue drafts that mention Clara before the theft is exposed.**

1. **Private Juan narration on entering/approaching José:** Juan has no money. If he wants a Ferri tool, he must make sure José does not see him take it. Do not mention Clara, the cocktail or Rosewater at this stage.
2. **Distraction option:** Juan may ask José to check the stockroom for one deliberately exotic/impossible tool. Use one of the ten authored requests. José answers and visibly walks to storage.
3. **One theft opportunity:** While José is away, Juan may take exactly one real Ferri merchandise item. It is unpaid stock. The distraction remains spent.
4. **No second storage trip:** Once `ferriToolAttempted` is true, any attempt to send José back to storage is refused. José says he has already checked and has work to do. Do not restart the walk-off.
5. **The exit bust:** When Juan tries to leave Ferri carrying unpaid merchandise, José calls him back, walks over and takes the item back. Remove it from inventory and clear its taken flag as the existing ledger specifies. Do not let Juan leave before this beat resolves.
6. **Only after the bust:** Juan admits he has no money and explains that he wanted a proper tool because he is trying to do something special for Clara. This is the first point at which Clara may be mentioned in the Ferri conversation.
7. **José's offer:** José then explains his special cocktail idea and offers the established Rosewater-for-one-proper-tool barter. Remaining ingredients and their sources stay TBD.

**Speaker ownership:** Each turn must be shown as its own dialogue line with the matching speaker name and portrait. Juan explains the Clara plan; José responds with the Rosewater offer. Never attribute Juan's plan to José.

**State gates:** `ferriJoseDistractionUsed` prevents a second initial distraction; `ferriToolAttempted` blocks another stockroom trip and marks unpaid merchandise for the exit bust. The bust must be completed before the Clara dialogue node is unlocked.

### PZ-002 addendum — José's four-ingredient note and tool rewards (27 Dec 2026)

**This addendum supersedes the earlier one-ingredient Rosewater barter draft.** After the exit bust and Juan's explanation of his plan for Clara, José gives Juan a note. The note contains four ingredients, each described cryptically rather than named plainly. Juan must identify and bring each ingredient to José. Each accepted ingredient earns exactly one tool:

| Ingredient | Reward |
|---|---|
| Cryptic ingredient clue 1 | Crowbar |
| Cryptic ingredient clue 2 | Rope |
| Cryptic ingredient clue 3 | Scissors |
| Cryptic ingredient clue 4 | Carving tool |

The four literal clue texts, ingredient identities and their world locations have **not yet been authored**. Do not invent them or treat Rosewater as a confirmed ingredient. Keep the note as four distinct entries with independent completion/reward state. Each ingredient is rewarded once, and the corresponding tool is granted once. The note is given only after José catches Juan, retrieves the unpaid merchandise, and hears Juan explain the Clara plan.

## PZ-002 story approval: love-potion payoff — 27 Dec 2026

- User approved the Clara love-potion direction: Juan gathers four ingredients to prepare a potion intended to make Clara passionately interested in him and “rock his world.”
- Ingredient concepts approved as the current design direction, subject to puzzle/location authoring: orange-blossom essence (“tears of a bitter sun”); aged wine vinegar (“the blood of a grape that has grown old”); coarse sea salt (“the bones of the sleeping sea”); honey (“the golden sweat of a thousand workers”). These are the four ingredient concepts, not yet verified inventory IDs or authored pickup placements.
- Each ingredient is handed to José individually and earns exactly one tool, in this fixed order: orange-blossom essence → Crowbar; aged wine vinegar → Rope; coarse sea salt → Scissors; honey → Carving tool.
- After Juan prepares and gives Clara the potion, the intended comedic cutscene has Clara unexpectedly focus her enthusiastic romantic attention on José and physically take charge of him in a cheeky, non-explicit slapstick sequence. Juan witnesses the unexpected result.
- Juan secretly skims a little of each of the four ingredients and keeps the combined remainder for a second serving. José does not retain the ingredients. The intended recipient and any later consequence of that second serving remain uncommitted.
- Cutscene staging, exact dialogue, ingredient locations, acquisition puzzles, crafting/preparation location, inventory IDs, flags and persistence rules remain to be authored. Do not treat this story approval as implementation or visual QA.

## Tool-to-puzzle links confirmed — 27 Dec 2026

- **Crowbar:** Juan uses it to lift the heavy flowerpot in Juan's Garden and reveal the Ring hidden underneath. This resolves the Garden object conflict: the hidden object is the Ring, not an old metal key fob. Remove/supersede the key-fob alternative in current scene documentation and implementation planning.
- **Carving tool:** Juan uses it to transform the Kayak Paddle into the Moros Spoon. The exact item ID, transformation interaction text, and downstream use of the Moros Spoon remain to be authored unless already present in source.
- These are explicit tool uses, not merely thematic associations. Preserve them in inventory/item-use design and regression coverage.

## Bucket + Rope saltwater puzzle — 27 Dec 2026

- User approved a future puzzle use for the Bucket and Rope: Juan combines/uses them to lower the bucket into a water source and retrieve saltwater.
- The source may be an aquarium or another suitable location; exact scene, hotspot, source and interaction sequence are deliberately TBD.
- Treat the collected ingredient as saltwater, not dry salt. Do not assign a location or implement the puzzle until the user decides.
- The existing tool reward order remains unchanged: Crowbar, Rope, Scissors, Carving tool.

## Correction: seawater collection and salt extraction — 27 Dec 2026

- The ingredient required by the love-potion recipe is **salt**, not seawater or saltwater.
- Juan uses the Bucket and Rope together to collect **seawater** from a source/location still TBD (an aquarium was only an example, not a decision).
- Seawater is an intermediate material. Juan must then extract/produce the salt from that seawater before he has the actual recipe ingredient.
- The salt-extraction method, equipment, scene and interaction are all TBD. Do not treat collecting seawater as completing the salt ingredient, and do not invent an evaporation setup or other process until designed.

## Ferri thought timing and dialogue presentation correction — 29 Dec 2026

- Do not put Juan's “I have no money / José must not see me take a tool” thought into the opening TALK-to-José conversation. That thought is private narration and must only trigger when Juan LOOKs at or attempts to PICK UP a Ferri tool/merchandise item.
- Talking to José before that trigger begins with José's greeting and the current conversational prompt/options only. Do not reveal Clara, the potion or the theft plan prematurely.
- Dialogue presentation is one current speaker line/question plus its available response choices. Never accumulate a transcript or require scrolling through previous turns. Replace the previous turn when advancing.

## Ferri exit bust → Clara barter conversation — 29 Dec 2026

- After José has physically returned, confiscated the unpaid merchandise and the item has been removed from inventory, the caught dialogue begins. Juan then explains that he wanted a proper tool to do something special for Clara.
- José's response is now: “Clara, eh? If you want something, I need something in return.” He gives Juan a note and asks him to bring four ingredients individually, rewarding one proper tool per accepted ingredient.
- The note's four approved cryptic clues are: “Tears of a bitter sun” (orange-blossom essence); “The blood of a grape that has grown old” (aged wine vinegar); “The bones of the sleeping sea” (coarse sea salt); “The golden sweat of a thousand workers” (honey). Ingredient identities are established as design concepts in the puzzle bible; world pickup placements and item IDs remain to be authored/verified.
- Note-received gate: `joseIngredientNoteReceived`. The old Rosewater barter line is removed from this production dialogue; the four-item note addendum remains authoritative.
- Shared post-bust dialogue source: `js/scene/jose-bust-dialogue.js`. Production starts it only from the Ferri exit confiscation branch, after inventory/flags are updated. Regression test added in `tests/dialogue-engine.test.mjs`.
- Commits: dialogue `3651dd26`; production integration `14bd662d`; test `9c4d66a8`. Production inline syntax check passed (29 scripts). CI, deployment and in-game visual QA remain outstanding.

## Ingredient note inventory item and grabbable icons — 29 Dec 2026

- After Juan accepts José's four-clue note, the dialogue engine sets `joseIngredientNoteReceived`; production's dialogue completion handler now grants a single `Ingredient note` inventory item and persists the updated inventory/flags. The note uses its own inventory icon and is not granted merely when the dialogue opens.
- Added pixel-art SVG inventory icons for: Ingredient note, Adjustable Wrench, Pliers, Screwdriver, Red Paint, Metal Bucket, Utility Rope, orange-blossom essence, aged wine vinegar, coarse sea salt and honey. Registered each exact item label in the production inventory icon map. Existing Brass key, Orange, Ring, Crowbar and Patinete card mappings are preserved.
- Added a regression test for note gating and the registered icon set. Production inline syntax check passed (29 scripts). Item pickup scene placements / inventory IDs for the four ingredients still need their own authored gameplay integration; icons alone do not create pickup interactions.
- Commits: icons `26e3cd4f`, `4c7ab840`, `952c4ac5`, `3ffc909a`, `49b07e84`, `9508a123`, `6d63fd35`, `79d9ec4b`, `5a6af397`, `fa3331de`, `e088d978`; inventory integration `8e3e6088`; test `4acedb05`.
- Automated validation, deployment and in-game visual QA remain outstanding.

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

## Ferri confiscation → ingredient exchange — 29 Dec 2026

- After José completes his retrieval walk and reaches Juan, `onArrive` starts the canonical bust dialogue automatically. The stolen merchandise is removed from inventory before the walk. The runtime keeps both actors visible during this retrieval (`hideDuringWait:false`); the previously reported disappearance was caused by the dialogue ReferenceError and is considered resolved.
- The exchange now stays Clara-free at this stage. José says he wants something in return and gives Juan the four-ingredient note. The four cryptic clue lines match the existing inventory note LOOK description. Ingredient identities/locations remain undecided; do not add location/puzzle solutions yet.
- The final note acknowledgement sets `joseIngredientNoteReceived`; the Production dialogue engine `onEnd` hook adds `Ingredient note` to inventory once, persists flags, and refreshes the HUD. The note can then be LOOKed at to read all four clue lines. Tool reward sequence remains Crowbar, Rope, Scissors, Carving tool, pending ingredients and locations.
- Updated both canonical `js/scene/jose-bust-dialogue.js` and the inline fallback in `index.html` to keep wording aligned. Regression test added in `tests/scene-lab-jose-interaction.test.mjs`. Production inline scripts pass syntax parsing (30 scripts). CI runs queued; live Worker deployment and in-game visual QA are still pending.

## Ferri free lottery-ticket coupon — 29 Dec 2026

- Added a one-time `Crumpled coupon` pickup hotspot in Ferri Interior beside the existing bucket/counter waste area. It grants the inventory item `Lottery Ticket Coupon`, score 1, guarded by `ferriLotteryCouponTaken`.
- LOOK at the inventory coupon reads: “A crumpled coupon from Ferri. It promises one free lottery ticket. I should find somewhere that sells lottery tickets.” No redemption location or lottery-ticket gameplay has been invented; those remain TBD.
- Implementation commits: scene hotspot/action `dd13c41db8339571e95eeb5ba0220879492bfae4`; inventory LOOK description `1b031228244472d88ce42305ec28dc296a628c5d`; regression test `276ecf14d4cba7cd009f7c642d2ce77d57d350d5`.
- Validation: `data/scenes/scenes.js` parses successfully; all 30 inline scripts in `index.html` pass syntax parsing. Regression test added but full CI and in-game visual QA are pending. Hotspot coordinates were placed adjacent to the existing bucket hotspot and must be checked against the actual background in Scene Lab before calling placement final.
- New-chat reading order: `docs/MASTER_PROJECT.md` is not present at this path in the current repository (404). Start with `docs/PRODUCTION_RULEBOOK.md`, `docs/CHAT_HANDOFF.md`, then `docs/SCENE_BIBLE.md`, `docs/NPC_BIBLE.md`, `docs/CHARACTER_BIBLE.md`, and `docs/PUZZLE_PLOT_BIBLE.md`; fetch current `main` source for any code task. Do not rely on old conversation summaries as technical truth.

## José confiscation dialogue trigger reliability — 29 Dec 2026

- User reported that when José confiscated the screwdriver, the follow-up ingredient conversation did not start. Root cause found: `runtimeSceneActors.roundTrip()` refuses to start when the actor is already walking. José has ambient autonomous movement, so the confiscation handler could get `started=false`; the code's fallback started dialogue immediately, before the intended retrieval movement, and could race/interrupt the interaction.
- Fix: explicitly call `runtimeSceneActors.talk('ferri-interior','jose',performance.now())` immediately before starting the scripted retrieval route. `talk()` clears ambient walking/path, then `roundTrip()` can reliably start. The `onArrive` callback still starts the canonical `LSJJoseBustDialogue`; if route start unexpectedly fails, existing immediate fallback remains.
- Production commit `bbccb3742aa75ffde2a19f6f031f3398aff2db43`; regression test commit `a86bd099f17f50cfec1300ef0198fe7a827f58ec`.
- All 31 inline scripts in `index.html` pass syntax parsing. Browser/Scene Lab QA and Worker deployment are pending. Test exact scenario: carry unpaid screwdriver, attempt Ferri exit, José walks over and retrieves it, then the dialogue starts automatically with the ingredient exchange and note.


## Reyes — coupon, lottery ticket and black-clothes trade (29 Dec 2026)

- The Ferri waste-bin coupon is not a valid lottery ticket by itself. Juan must convert/redeem it into an actual lottery ticket before it can be used in the Reyes exchange.
- Reyes refuses food offers. His stated hardship story should remain a cover; dialogue hints at luck, numbers and a small stake without directly spelling out gambling too early.
- Reyes accepts the real lottery ticket in exchange for his black outer clothes. He then walks away in the lingerie and suspenders he had been wearing underneath.
- This is an approved comic character/puzzle beat. The coupon redemption location/process, exact ticket acquisition, Reyes location, and any later use for the black clothes are undecided. Do not invent these links or implement a guessed redemption path.

## Reyes — first appearance trigger and placement (29 Dec 2026)

- Scene: Ferri · Exterior.
- Position: directly in front of the yellow garden hose in the left display window, approximately logical scene coordinate (270,425), subject to sprite/grounding visual QA.
- Trigger: first foot exit from Ferri interior only. Do not show Reyes on Juan's initial scooter arrival at Ferri.
- Persist his presence on subsequent visits until the established lottery-ticket-for-black-clothes exchange; after that exchange, he leaves in lingerie and suspenders.
- Implementation still requires a Reyes sprite/portrait and a runtime one-time flag/activation path. Do not use a placeholder character asset.

## Reyes first conversation implementation — 29 Dec 2026

- Production now routes TALK on Reyes in `ferri-exterior` to `startReyesConversation()` instead of the generic one-line NPC response.
- Added a branching conversation with several player responses at each turn. Reyes claims he needs money for food, refuses the offer of actual food, and indirectly hints at numbers, luck, a little opportunity and a better week without explicitly confessing to gambling. Added comic character beats about his one tooth, empty pockets and luck taking the wrong bus.
- The real lottery ticket exchange is deliberately not implemented in this conversation yet. The Ferri coupon still needs a separately defined conversion route; do not treat the coupon as a valid ticket.
- Production commit `d6bf2ada7d641db08f8b1fe916374d3b1cf4e400`. All 32 inline scripts in `index.html` pass syntax parsing. Scene Lab has not yet been aligned to this branching Reyes conversation; next step should add the same dialogue flow there or route both environments through shared dialogue data.

## Reyes save/load persistence fix — 29 Dec 2026

- User reported Reyes disappears after saving and loading. `saveGame()` already serializes story `flags`, including `reyesAppeared`, but `loadGame()` only restored Sergio's hidden state and did not reapply Reyes's visibility.
- Fix in `index.html`: immediately after restoring saved flags, set Ferri exterior Reyes hidden state to `!flags.reyesAppeared`. This reconstructs his one-time appearance correctly after load.
- Commit `f34fe018bda8c7d3757d02985c40216c29a601ac`. All 32 inline scripts pass syntax parsing. Requires in-game save/load QA, especially save after first foot exit from Ferri and load while in another scene.


## Reyes coupon rejection implementation — 30 Dec 2026

- Giving `Lottery Ticket Coupon` to Reyes in Ferri Exterior now triggers his “Close, but no cigar” response, explicitly clarifying that he needs the actual ticket.
- The coupon remains in Juan's inventory. This is only the rejection beat; no tabacos location, redemption process, actual ticket acquisition, or clothing exchange has been implemented.


## Garden hibiscus harvest — 30 Dec 2026

- A separate `Hibiscus flowers` hotspot is authored over the flowers growing in the terracotta pot in Juan's Garden.
- LOOK identifies the bloom. PICK UP without the tool explains that Juan needs scissors rather than pulling the flower by hand.
- USE Scissors on the flower hotspot grants one inventory item, `Hibiscus`, and sets the persistent one-time flag `gardenHibiscusHarvested`.
- This flower harvest is independent of the heavy terracotta-pot / Ring puzzle. The pot hotspot and its Crowbar/lever progression remain unchanged.
- Scene data implementation commit: `4dd030144d9a4a9db08851b1d54a76a5d6364bcc`. Automated and in-game visual QA remain pending.


## Cervecería 101 — Leo's daytime visit — 2 January 2027
- Leo is seated on the exterior terrace. He and Begoña have bad blood, so he asks Juan to get Begoña to come out and take his order. He has not decided what drink he wants.
- Juan uses the already-authored Begoña terrace-service sequence. The existing unpaid-order exchange ends because Juan has no money; Begoña returns inside.
- After Begoña's return, Leo says he is not thirsty anyway, says he will come back that night for the party, and leaves.
- The reason for the bad blood and the party's detailed sequence are deliberately unspecified. Do not invent either.
- This is a character/story beat, not a new inventory or currency puzzle. The night party appearance remains a future scene/story implementation.

## Begoña animation continuity boundary — 1 Jan 2027

- Begoña's bartender role and terrace-service movement intent are established, but no order, payment, menu, customer or puzzle sequence is defined by the animation brief.
- Animation production must not create new story flags, dialogue, service timing, customer identities or puzzle dependencies. Keep animation presentation separate from gameplay until those mechanics are explicitly authored.
- Any later terrace walk must preserve continuity between Cervecería 101 Interior and Exterior; the exact route and service beats remain unspecified.


## Begoña terrace movement test — 1 Jan 2027

- Temporary TALK test: Juan tells Begoña, “My friend outside wants to order a drink.” Begoña then walks through the interior doorway and across the exterior terrace to the meeting-table approach.
- This is a presentation/movement test only. It creates no plot thread, persistent flag, inventory change, order, payment, menu, customer dialogue or puzzle dependency.
- The route is implemented in both Production and Scene Lab. Automated one-way actor-walk coverage was added; browser verification and scene re-entry/save-load behaviour remain outstanding.


## Dreamquest procedure — 1 Jan 2027

- Added `docs/DREAMQUEST_PRODUCTION_AND_GAMEPLAY_PROCEDURE.md` as the canonical combined procedure for Dreamquest visual/asset production and in-game sequence design, implementation and QA.
- The procedure intentionally records the Dreamquest-specific premise, trigger, scenes, characters, dialogue, interactions, state effects and outcomes as TBD. No dream story or gameplay mechanics were invented.
- Existing asset and animation standards remain authoritative and are referenced by the new procedure.
- Documentation only: this does not mean Dreamquest has been designed, implemented, deployed or tested.
