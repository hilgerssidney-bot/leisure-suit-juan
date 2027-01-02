# Leisure Suit Juan — Scene Bible

Status: canonical scene catalog, active.
Updated: 2026-12-27.

## Purpose
Central catalog of recognized game scenes. Scene Lab and the Cloudflare Worker use it to decide which scene IDs are valid for authoring and cloud exit drafts. It replaces hard-coded scene allowlists in the Worker.

## Source
Machine-readable catalog: `data/scenes/scene-bible.json`.

Full authored scene geometry, hotspots, objects, states, entry points and rendering data remain in `data/scenes/scenes.js`. A scene is selectable and cloud-authorable only when it has an entry in the Scene Bible and a matching full scene definition in `scenes.js`.

## Catalog rules
- `id` is a stable lowercase identifier, 1–64 characters, using letters, digits and hyphens.
- `name` is the user-facing Scene Lab label.
- `status: planned` records a future location; it is not shown in Scene Lab and cannot receive cloud drafts.
- `status: draft` makes a scene selectable in Scene Lab and cloud-authorable, but it is not part of the playable game.
- `status: active` makes a scene selectable and cloud-authorable and marks it as an eligible exit destination.
- `status: archived` keeps a scene out of the editor and cloud authoring.
- Optional descriptive metadata includes region and environment.
- Scene IDs must be unique.
- Add a new scene to the catalog and its authored definition to `data/scenes/scenes.js`. The Scene Lab selector and Worker validation then discover it without another code allowlist change.
- A draft scene may use `assets/scenes/scene-draft-placeholder.svg` as its temporary background until final artwork is delivered. It still needs a valid 960×540 scene definition, walkable polygon and entry point to be selectable.
- Only `active` scenes may be selected as exit destinations. Publishing means changing the catalog status to `active` after the scene has been reviewed.
- Destination IDs on exits are validated against the same active catalog.
- Cloud draft storage remains namespaced by scene ID as `scene-exit-draft:v1:<sceneId>`; existing scene draft keys are unchanged.

## Current catalog
| ID | Name | Status | Region | Environment |
|---|---|---|---|---|
| `bedroom` | Juan’s Bedroom · Villena | active | Villena | indoor |
| `living-room` | Juan’s Living Room · Villena | active | Villena | indoor |
| `juans-garden` | Juan’s Garden · Villena | active | Villena | outdoor |
| `outside-juans-garden` | Outside Juan’s Garden · Villena | active | Villena | outdoor |
| `ferri-exterior` | Ferri · Exterior | active | Villena | outdoor |
| `ferri-interior` | Ferri · Interior | active | Villena | indoor |
| `cerveceria-101-exterior` | Cervecería 101 · Exterior | active | Villena | outdoor |
| `cerveceria-101-interior` | Cervecería 101 · Interior | active | Villena | indoor |


## Ferri — promoted to active scenes — 27 Dec 2026

- `ferri-exterior` and `ferri-interior` are active catalog entries with matching authored definitions in `data/scenes/scenes.js`.
- The exterior has a walk exit into the interior and a reciprocal interior exit back to the exterior. The exterior also has scooter access and an authored patinete arrival point.
- Active catalog status makes the scenes selectable/eligible in the project workflow; it does not certify Cloudflare asset delivery, published gameplay geometry, or visual browser QA. Those checks remain separate.

## Important boundary
The catalog does not invent or approve new locations, exits, destinations, story connections or travel routes. New scene content still requires an authored scene definition and project approval. This catalog is metadata and discovery, not player progress or save-game state.


## Juan's Garden — blockout art v01 prepared — 20 Dec 2026

- User approved the proposed composition and walk-plane.
- Created a 960×540 painted blockout background with the house door on the left, central flower bed and retained flowering shrub, terracotta pot/find location, right-side road gate and clear foreground walking area.
- Asset package prepared: `SC03_Juans_Garden_Blockout_assets_v01.zip`; contains only `assets/scenes/scene-03-juans-garden/SC03_Juans_Garden_Base.png` (no JSON or README).
- User confirmed the ZIP has been imported through Production Upload Manager. Canonical Garden background now points to `assets/scenes/scene-03-juans-garden/SC03_Juans_Garden_Base.png`; browser visual QA remains pending.
- This is blockout artwork, not final approved scene art. Scene Lab now loads MariCarmen's ten gardening frames at the flower bed; LOOK pauses briefly and TALK holds her on the current frame until the conversation is ended. Browser QA, final art, playable-runtime integration and final prop/state overlays remain outstanding. Bóbi and Nigel are both configured as roaming pets in this scene.

## Juan's Garden — blockout proposal v01 — 20 Dec 2026

Status: proposed layout for user review; not approved canonical geometry.

- Canvas: 960×540.
- Composition proposal: house facade across the rear edge; one house door toward the left; one road gate toward the right; flower bed and MariCarmen's retained flowering shrub between them.
- Walk plane: broad foreground garden floor, approximately y=360..540, with a continuous unobstructed route connecting the house door approach and road gate approach. Keep the flower bed and garden-wall structures outside this main route.
- Find placement: terracotta flowerpot beside the flower bed, slightly offset from level; the small metal key fob is partly concealed beneath it. Keep the pot and nearby shrub readable as separate interaction targets.
- Actor staging: MariCarmen remains at the flower bed using her approved gardening action; Juan enters on the foreground floor; Bóbi and Nigel both receive pet spawn/roaming zones.
- Provisional coordinate zones only: house door x=100..220; flower bed x=270..650; road gate x=760..900; primary walk plane y=360..540. These are layout guides, not authored hotspot rectangles, collision polygons or entry anchors.
- No exit destination, arrival anchor, key-fob purpose, or additional garden object has been approved or assigned.

Approval gate: review and approve the composition and walk-plane before authoring canonical geometry, hotspots, scene assets or runtime integration.

## Juan's Garden — planned scene
- Environment: Spanish/Mediterranean garden in Villena.
- Required composition: a flower bed where MariCarmen gardens; retain the flowering shrub from her existing gardening animation as a scene prop/composition reference; one door to the house; one gate to the road.
- Scene cast: MariCarmen works at the flower bed; Bóbi and Nigel are both present and may roam the foreground garden floor.
- Hidden find (user-approved): an old metal key fob is partly concealed beneath a slightly uneven terracotta flowerpot beside the flower bed. LOOK hints that the pot is not sitting flat; moving/lifting the pot reveals the find. Keep the pot, metal glint and nearby flowers visually readable as separate hotspot targets where practical. The find's eventual puzzle/story purpose is deliberately unassigned.
- Exit destinations and entry anchors are not assigned yet.
- Scene is now `draft`: the approved first-pass geometry and interaction hotspots are available in Scene Lab. It is not a playable destination and has no authored exits. Final art, MariCarmen runtime sprite integration, browser QA and user visual approval remain outstanding. Bóbi is the only roaming pet in the garden; Nigel is excluded.

## Outside Juan's Garden — planned scene

- Scene ID: `outside-juans-garden`.
- Region: Villena. Environment: outdoor residential street immediately beyond Juan's garden gate.
- The garden screenshot supplied on 20 Dec 2026 is the current visual reference for the gate. The exterior background must preserve continuity with the same black wrought-iron double gate, arched ornamental top, stone pillars and adjoining ochre garden wall. The current generated blockout is an interpretation from the screenshot, not a pixel-exact extraction.
- Required scene elements: the garden gate seen from the street side; Juan's patinete as a separate interactive prop in the final asset implementation; Sergio as a separate NPC sprite, using the existing Library reference `NPC-004 Sergio - Stylesheet.png`.
- Sergio is Juan's neighbour. His approved design is documented as NPC-005 in `docs/NPC_BIBLE.md`. Do not redesign him or bake him into the background.
- Gameplay intent: Juan can walk to Sergio and talk; the patinete is the departure point for the previously specified travel sequence. The exact destination menu, travel routes and arrival anchors must use the existing World Travel System rules and must not be invented.
- Scene composition correction (user-confirmed): this location is OUTSIDE Juan's garden gate, on the street side. It is not inside the garden and must not read as a courtyard or rental shop.
- Reuse the exact garden gate design, seen from its street-facing side. Keep the same ironwork pattern, proportions, stone posts and wall connection; do not invent a second gate.
- No rental signage, kiosk, booth, branded stand or advertising. Sergio is simply standing by the wall, casually smoking his cigar, available for conversation.
- The patinete may be parked nearby as a separate interactive prop, but it is secondary and not a business display.
- Dialogue discovery: the player learns about Sergio's new citywide rental business through appropriate LOOK/TALK dialogue choices and questions. The 25-ride card and orange exchange are revealed later in that conversation, not presented visually as signage.
- Initial generated background remains concept/blockout only. Scooter must be separate from background; Sergio and Juan must be separate character sprites. Exact gate matching requires using the canonical garden gate artwork as reference.
- Status: `planned`. No canonical geometry, hotspots, walkable mask, depth map, exit links or runtime integration are approved yet.
- Status: `planned`. No canonical geometry, hotspots, walkable mask, depth map, exit links or runtime integration are approved yet.



## Outside Juan's Garden — blockout v02 — 20 Dec 2026

- User confirmed this location is outside the garden gate, on the street side, not inside the garden.
- Background-only package imported by the user: `SC04_Outside_Juans_Garden_assets_v03.zip`, containing only `assets/scenes/scene-04-outside-juans-garden/SC04_Outside_Juans_Garden_Base.png`.
- Background is a 960×540 first blockout. The gate is reconstructed from the Scene Lab screenshot and is not yet pixel-identical to the garden gate; compare/refine when original source art can be accessed.
- Scene definition is a draft scaffold: street walk plane, gate, Sergio and parked patinete interaction targets. Character and scooter sprites are not yet wired.
- Sergio must appear as the neighbour casually smoking a cigar. No rental kiosk, sign, counter or shop props. His new patinete business is discovered through optional dialogue questions, not environmental signage.
- Patinete remains a separate asset. It is not baked into the background or yet connected to travel.
- No garden exit connection is activated yet; both scenes must be reviewed and entry/exit anchors aligned before publishing.


### Sergio sprite integration — 20 Dec 2026

- Sergio's first cleaned sprite package is `Sergio_NPC_Assets_v01.zip`, imported to Dropbox Deliverables and awaiting user import via Production Upload Manager.
- 13 individual PNG frames: six walk, three idle/smoking, four talk/gesture.
- Scene definition now references the first idle, six walk and four talk frames at `assets/characters/sergio/`.
- Sergio is stationary at spawn (x=675,y=470), facing Juan's arrival side. The scene uses a 190px authored character height as a first scale estimate; confirm visually in production.
- Sprite frames were extracted from the generated first-pass sheet by removing its near-white background. They are a working sprite set, not a final pixel-perfect recreation of the Library master sheet. Inspect alpha edges, frame baselines and motion in Scene Lab after import.


## Scene status update — 20 Dec 2026

- User confirmed the four currently approved Scene Lab scenes should be active: Juan’s Bedroom, Juan’s Living Room, Juan’s Garden and Outside Juan’s Garden.
- El Pirata is intentionally `draft`, not an active exit destination.
- This changes Scene Bible availability/exit validation only. It does not by itself approve new exits, route connections, or playable-runtime integration.


## Cloudflare scene drafts published to canonical data — 20 Dec 2026

- Reviewed the read-only export `leisure-suit-juan-cloud-scene-drafts.json`, exported from Cloudflare ASSET_STORE at `2026-12-20T13:10:58.283Z`.
- Published the authored exits for Bedroom, Living Room, Juan's Garden and Outside Juan's Garden into `data/scenes/scenes.js`. All referenced destination scenes are active and all target entry-point IDs exist.
- The latest cloud Bedroom draft is authoritative over the earlier hand-authored patch: its exit rectangle is `{x:842,y:111,width:103,height:251}` and directionality is `one-way` (not y=108 / two-way-explicit).
- Living Room now has separate one-way exits to Juan's Garden and Bedroom. Garden has separate one-way exits to Living Room and Outside Juan's Garden. Outside Juan's Garden has a one-way return gate to Garden. No reciprocal geometry or links were invented.
- Published cloud scaling where present: Bedroom actor/NPC 1.0/1.0; Garden 1.0/1.1; Outside Juan's Garden 0.95/1.8. Living Room had no cloud scaling draft, so its existing actor multiplier 0.90 was preserved and no NPC multiplier was added. El Pirata had no cloud exits or scaling draft and remains unchanged/draft.
- Export fields with empty `availability` strings remain empty; no conditions were inferred.
- Cloud export timestamps are recorded in the handoff. Cloud drafts remain stored separately; this commit publishes a reviewed snapshot and does not delete or rewrite the cloud drafts.
- Browser QA of each exit rectangle and in-game traversal remains pending.

## Initial canonical world-location metadata — 20 Dec 2026

- Added explicit world-location IDs and indoor/outdoor classification for all five existing scene definitions in `data/scenes/scenes.js`.
- Added the already-authored parked patinete in Outside Juan's Garden to the travel metadata using its existing scene object position (790,465) and interaction approach point (730,500). This is authoring metadata only; the scooter is not yet wired to playable travel.
- Bedroom, Living Room and Garden are marked indoor/outdoor as documented; none has scooter departure access. Outside Juan's Garden is the only currently registered scooter departure point.
- El Pirata is classified outdoor but scooter access remains false until the approved terrace placement is actually represented by a physical scene scooter object and authored coordinates. No coordinates or map positions were guessed.
- World-map coordinates remain unset. No route edges, Sergio return location, or new exits were created. Existing exits are unchanged.


## Scene removal decision — 20 Dec 2026

- El Pirata has been removed from the current game and Scene Lab by explicit user decision.
- It is not an active scene, draft scene, destination, or runtime location. Historical notes mentioning it describe prior project state only.
- Current canonical scene set: Bedroom, Living Room, Juan's Garden, Outside Juan's Garden.


## El Pirata removal — 20 Dec 2026
- User reconfirmed that El Pirata must be removed completely, not retained as a Scene Lab draft.
- Removed from canonical scene definitions and Scene Lab's dynamic scene list. Historical references elsewhere in dated handoffs remain historical only.


## User-confirmed world location inventory — 20 Dec 2026

The user supplied the following intended location list for the game world. Preserve the names and indoor/outdoor grouping as given; this is a planning inventory, not automatic scene creation or route approval.

### Indoor locations
1. Juan's Bedroom — existing canonical scene: `bedroom`.
2. Juan's Living Room — existing canonical scene: `living-room`.
3. Supermercado Olandi — planned; no canonical scene definition yet.
4. Ferri — planned; no canonical scene definition yet. Preserve this spelling; do not expand or reinterpret the name without confirmation.
5. Bar Luis, Avenida de la Constitución — planned; no canonical scene definition yet.
6. Baraca, Plaza de Santiago — planned; no canonical scene definition yet.

### Outdoor locations
1. Juan's Garden — existing canonical scene: `juans-garden`.
2. Castillo de la Atalaya — planned; no canonical scene definition yet.
3. Plaza de Santiago — planned; no canonical scene definition yet.
4. Teatro Chapí — planned; no canonical scene definition yet.
5. Cabezo Redondo — planned; no canonical scene definition yet.

### Scope and implementation boundary
- The existing canonical scene `outside-juans-garden` remains part of the current scene set as the street-side arrival/departure location for Sergio; it was not listed as a new location in the user's inventory above and must not be silently removed.
- Current canonical Scene Bible/Scene Registry remains the four existing scenes only: Bedroom, Living Room, Garden and Outside Juan's Garden.
- The eight named additions (Supermercado Olandi, Ferri, Bar Luis, Baraca, Castillo de la Atalaya, Plaza de Santiago, Teatro Chapí and Cabezo Redondo) are planning entries only. Do not create scene IDs, backgrounds, hotspots, exits, scooter placements, map coordinates or travel routes until each is separately designed/approved.
- El Pirata remains fully removed by explicit user decision and is not restored by this inventory.


## Scooter location selection — user-confirmed 20 Dec 2026

The user selected outdoor list items 2, 3 and 5 as scooter locations:
- Castillo de la Atalaya — scooter location approved in principle; scene and exact scooter placement are still planned.
- Plaza de Santiago — scooter location approved in principle; scene and exact scooter placement are still planned.
- Cabezo Redondo — scooter location approved in principle; scene and exact scooter placement are still planned.

The other two entries in the supplied outdoor list, Juan's Garden and Teatro Chapí, are not selected as scooter locations by this decision. The existing separate canonical scene Outside Juan's Garden retains its already-authored parked patinete. This approval identifies locations where rental scooters should be present; it does not define scooter coordinates, approach points, map coordinates, travel edges, routes or animation assets. Do not add these planned locations to canonical scene data until their scenes are authored.


## Scooter-location art requirement

For every scooter-enabled location, reserve a dedicated visible parking footprint in the scene artwork. The scooter must rest on the ground plane, have clear space for Juan to approach and mount, and have an unobstructed departure lane. Do not compose the background first and squeeze the scooter in later. Only the single world scooter appears at its current parked location.


## Approved patinette parking reference — Outside Juan's Garden — 20 Dec 2026

- User visually approved the Scene Lab screenshot showing the parked patinette beside the right-side tree. Treat this as the canonical visual reference for parked-scooter composition and ground contact.
- Canonical authored anchor in `data/scenes/scenes.js`: `(875,500)`; approach point: `(800,500)`. The visible wheels sit on the paving, with clear street-side approach and departure space. Sergio remains unobstructed.
- Future scooter-enabled scene artwork must reserve a comparable dedicated footprint before the background is finalized: believable ground contact, room for Juan to approach, and a clear riding departure lane. Match the scooter's visual scale to the scene depth plane rather than copying the same pixel coordinates between scenes.
- Scooter locations approved in principle remain Castillo de la Atalaya, Plaza de Santiago and Cabezo Redondo. Their scene backgrounds, parking coordinates, approach points and routes are not authored yet. Do not invent or publish those values until each scene composition is designed and approved.
- The world still contains exactly one patinette. A destination must not show a second pre-placed scooter while Juan is riding; the scooter relocates with him and is parked only at his current location.


## Juan's Garden — Nigel added to roaming cast — 21 Dec 2026

- User approved Nigel roaming in Juan's Garden alongside Bóbi. Nigel is configured with his existing idle, six walk frames and speaker portrait, at a separate foreground spawn (x=720, y=485).
- Nigel uses the garden's existing walk plane and flower-bed / facade / wall obstacle polygons; roaming is constrained by the scene navigator and a 28px collision radius.
- This supersedes earlier notes that Nigel is excluded or that Bóbi is the only roaming pet in the garden.


## Ferri — two-scene blockout v01 — 27 Dec 2026

- Added `ferri-exterior` and `ferri-interior` as `draft` catalog entries. They are selectable for authoring but are not yet approved active gameplay destinations.
- Exterior: 960×540, entrance on the left, scooter parking/arrival on the right, Villena skyline/castle. The exterior world location is `ferri`, outdoor with scooter access.
- Interior: 960×540, compact ferretería with central counter, tool wall and stockroom. José is intentionally not baked into the background; he will be a separate NPC sprite. No guitar or musical instruments in the shop.
- Scooter network: Outside Juan’s Garden now has a scooter connection to `ferri`; Ferri has a reciprocal scooter connection back to `outside-juans-garden`. Ferri arrival entry point is `patinete-arrival` at the right-side parking area. Walking transition connects exterior and interior.
- Initial walkable/obstacle polygons and hotspots are blockout geometry only and require visual review in Scene Lab against the uploaded backgrounds. Do not mark scenes active until the geometry, asset upload and in-game travel are tested.
- Background blockout package: `Ferri_Scene_Blockout_v01_Upload.zip`; expected asset paths `assets/scenes/ferri-exterior/Ferri_Exterior_Base.png` and `assets/scenes/ferri-interior/Ferri_Interior_Base.png`. Generated art is a first composition pass, not final pixel-level polish.


## Ferri production scenes — 27 Dec 2026

- User promoted both Ferri scenes from draft to production after uploading the replacement backgrounds.
- Canonical catalog status in `data/scenes/scene-bible.json`: `ferri-exterior` and `ferri-interior` are now `active`.
- Exterior background path: `assets/scenes/ferri-exterior/Ferri_Exterior_Base.png`. The user confirmed upload of the corrected scooter-free exterior. The right-side parking bay is reserved for the single world patinette, rendered separately by runtime.
- Interior background path: `assets/scenes/ferri-interior/Ferri_Interior_Base.png`. User confirmed upload of the high-resolution replacement.
- Exterior is the scooter arrival/departure location, with the scooter parked on the right and entrance on the left. Interior is connected by the open shop entrance, with a visible return exit.
- Automatic scooter arrival choreography and automatic walk-to/enter-shop sequence are implemented in source. Manual exit hotspot and reciprocal scene exit are authored.
- Walkable/obstacle polygons remain first-pass geometry. Production status means the scenes are now part of the production scene catalog; it does not waive live visual QA of floor masks, collision boundaries, scooter landing, or entrance/exit transitions.
- José remains a separate NPC asset and is not baked into either background. No guitar or musical instruments in Ferri interior.


## Ferri Interior artwork alignment and interaction pass — 27 Dec 2026

- Used the user-supplied full-resolution Ferri Interior screenshot as the visual coordinate reference (1099×622, mapped to the 960×540 scene canvas).
- Replaced provisional Ferri interior geometry with a floor plane beginning at y=405, collision footprints aligned to the left/right shelving and front counter, and a clear walkable aisle to the stockroom doorway. Juan's entry and interaction approaches are placed on grid-aligned reachable floor points.
- Repositioned the front entrance hotspot to the actual left-hand open doorway and added an explicit `hotspotId` binding from `exit-ferri-exterior` to `ferri-interior-exit`. Runtime exit sync now only resizes an explicitly bound hotspot. If the authored exit rectangle is elsewhere, it receives its own independent clickable hotspot instead of hijacking a nearby fixture.
- Aligned the stockroom doorway hotspot to the visible door and added OPEN/CLOSE state actions.
- Added LOOK/USE hotspots for the counter, cash register, tool wall, shelving, Villena calendar, Los Vicentes poster, fire extinguisher and ceiling lights.
- Added six pick-ups to the Ferri inventory: Adjustable Wrench, Pliers, Screwdriver, Red Paint, Metal Bucket and Utility Rope. Each pickup has its own action, score and one-time flag.
- Added regression coverage for geometry, walkable approaches, independent exits, inventory pickup and stockroom door state.
- Current implementation commits include scene data `4d819e8a59cb43ed44a5355cab9d2382f5100987`, hotspot adapter `a5619c0b8b49d9d343f2e645722bad1fc74a1ce2`, and current test changes through `116fe0b22ee9d9358430d6631bb54c94c7b8de44`.
- Validation workflow #655 and deployment #1859 are queued/running at handoff. Do not claim final live status until those complete and browser QA confirms that the exit and pickups work in-game.
- Future puzzle continuity: these six items are available inventory ingredients, but no larger Ferri puzzle chain or story dependency is declared yet. Do not invent puzzle solutions without adding them deliberately to the story/puzzle bible.


### Verification update — 27 Dec 2026

- Scene Lab validation workflow #656 passed: 218 tests passed, 0 failed.
- GitHub Pages deployment #1864 completed successfully for commit `28f9b16d5731448d29f964acbca3a732418e340b`.
- Remaining QA: open the live Ferri Interior in a browser and manually verify exit transition, stockroom door actions, pickup verb visibility, inventory collection and collision feel. Automated CI is green; live gameplay QA has not yet been performed.


## Interaction richness standard — 27 Dec 2026

All scene authoring and review must follow `docs/PUZZLE_DESIGN_STANDARD.md`. A scene review covers atmospheric LOOK content, useful scenery, stateful objects, pickups, character interactions, item-on-object uses, item combinations and persistent world changes. Props that are deliberately non-interactive should be classified as atmosphere-only or intentionally inert; a scene is not complete merely because its exits and major hotspots work.

The standard encourages eccentric objects (including goose eggs, dummies/mannequins and decoys) where they have a deliberate story/puzzle purpose. These are creative prompts, not blanket requirements or canon inventory. Every meaningful item and combination must be recorded in `docs/PUZZLE_PLOT_BIBLE.md` before implementation.


### Ferri exterior return placement — 27 Dec 2026

The exterior return entry from Ferri Interior is positioned on the pavement directly in front of the central double-door entrance, not at the old left display-window position. The exterior entrance hotspot and exit rectangle now cover the visible double doors in the user-provided artwork. Canonical entry point: `from-interior` at `(690,455)`, facing up. Door exit bounds: `(480,135,410,290)`. Object/hotspot approach points: `(650,455)` and `(730,455)`. Walkable pavement remains constrained to the forecourt; storefront remains solid. Automated navigation regression added. Live visual QA remains pending.


## Ferri shop stock and José's checkout rule — 27 Dec 2026

- The six Ferri pickups are shop merchandise, not free inventory rewards.
- Juan can pick up stock to inspect/experiment, but leaving the interior with unpaid Ferri merchandise triggers José's objection and confiscation. The unpaid goods are removed from inventory and their pickup availability is restored.
- Tools earned from José by delivering Clara-drink ingredients must be marked as paid/earned and must remain in inventory when Juan exits.
- Inventory items without dedicated icon art must still display their item name in the inventory slot.
- José's full actor/sprite integration and ingredient handover dialogue remain future work.


## Ferri Interior — José counter-to-stockroom staging rule — 27 Dec 2026

- José works behind the shop counter. When the distraction sequence sends him to the stockroom, his route must begin from behind the counter and pass through the staff-side access/doorway. He must not walk across the customer side of the counter or appear to pass through the counter.
- The counter is a foreground occluder for this action: as José moves behind/through the stockroom access, render him fully behind the counter/doorway geometry or hide him once he is properly occluded. Never leave him half-visible, sliced by an arbitrary rectangular sprite clip, or visibly walking through solid counter artwork.
- The sequence must show a coherent path from his normal behind-counter position to the stockroom, a pause inside, then a return to his original behind-counter position. Keep the existing five-second wait unless the user changes it.
- Validate the complete movement against the actual Ferri interior background and depth/occlusion layers. A scripted walk that merely bypasses clipping is not acceptable visual completion.

## Garden flowerpot and Ferri tool-use continuity — 27 Dec 2026

- Canonical find: the Ring is hidden beneath the heavy terracotta flowerpot in Juan's Garden.
- Juan uses the Crowbar, earned from José for the first love-potion ingredient, to lift the pot and reveal the Ring.
- This resolves the prior documentation conflict that described an old metal key fob under the pot. The key-fob version is superseded and must not be used as the current scene/puzzle design.
- The Carving tool, earned for the fourth love-potion ingredient, is used on the Kayak Paddle to turn it into the Moros Spoon. Exact transformation implementation and the spoon's subsequent purpose remain TBD.

## Planned saltwater collection interaction — 27 Dec 2026

- The Bucket and Rope have an approved future combined use: Juan uses the rope to lower the bucket into a water source and retrieve saltwater.
- The water source might be an aquarium, but the user has explicitly deferred the exact location and implementation. Keep the hotspot, scene and source TBD; do not assume the aquarium is final.
- The collected ingredient is saltwater, not dry sea salt.

## Correction: seawater is an intermediate, salt is the ingredient — 27 Dec 2026

- The love-potion ingredient is **salt**, not seawater.
- Bucket + Rope let Juan collect seawater from a source whose exact location is undecided. An aquarium was floated only as an example.
- Juan must separately extract/produce salt from the collected seawater. The extraction method and required setup are TBD.
- Do not award or mark the salt ingredient complete merely for collecting seawater.

## Ferri José stockroom route and return beat — 29 Dec 2026

- José's stockroom route now follows the staff-side doorway waypoints: (535,405) → (590,405) → (680,405) → (710,365). The route ends at the doorway rather than sending him far off-screen to x=1000, so he should remain visible until he reaches the entrance and is then hidden during the five-second stockroom wait.
- On return, José retraces the same waypoints in reverse to his original behind-counter position. The shared actor runtime now stores and follows the reverse route instead of taking a direct shortcut through the counter.
- When José completes the return, he says: “No luck finding that, I’m afraid. Anything else?” This is shown as spoken NPC dialogue in the upper dialogue panel. Scene Lab replaces the current turn and restores the conversation choices.
- Browser/Scene Lab visual QA is still required to confirm the route aligns with the actual door artwork and that he is not occluded too early.

## Ferri theft timing guard — 29 Dec 2026

- A Ferri merchandise pickup is legal only while José's actor is physically hidden in the scripted sequence's `wait` phase inside the stockroom. The persistent `ferriJoseDistractionUsed` flag alone is not sufficient proof that he is away.
- Production must not force-hide José for the entire duration of `ferriJoseDistractionUsed`; the actor runtime controls visibility during the actual stockroom wait and reveals him for the return route.
- All six Ferri merchandise pickups use the shared `requiresActorAway` gate. The adapter checks the live actor state before adding inventory or setting theft flags. This prevents theft after José has returned, including during the visible return walk.

## Ferri inventory icon status — 29 Dec 2026

- The production inventory renderer currently has dedicated icon paths for Brass key, Orange, Ring, Crowbar and Patinete card only. Adjustable Wrench and the other Ferri merchandise items do not yet have dedicated inventory artwork; they fall back to text labels. Do not mark the wrench icon as complete until a transparent, correctly sized pixel-art asset is created and registered.
- The Ferri stockroom request may be repeated while Juan has not taken merchandise. Once `ferriToolAttempted` is true, José refuses further stockroom trips. The one-time `ferriJoseDistractionUsed` flag is no longer used as a permanent ban on another request.
- Startup regression found in `index.html`: malformed image `onerror` callback caused a parse error in the final inline script and prevented the game from starting. Corrected the handler and parsed all 27 inline scripts successfully.

## Ingredient note inventory item and grabbable icons — 29 Dec 2026

- After Juan accepts José's four-clue note, the dialogue engine sets `joseIngredientNoteReceived`; production's dialogue completion handler now grants a single `Ingredient note` inventory item and persists the updated inventory/flags. The note uses its own inventory icon and is not granted merely when the dialogue opens.
- Added pixel-art SVG inventory icons for: Ingredient note, Adjustable Wrench, Pliers, Screwdriver, Red Paint, Metal Bucket, Utility Rope, orange-blossom essence, aged wine vinegar, coarse sea salt and honey. Registered each exact item label in the production inventory icon map. Existing Brass key, Orange, Ring, Crowbar and Patinete card mappings are preserved.
- Added a regression test for note gating and the registered icon set. Production inline syntax check passed (29 scripts). Item pickup scene placements / inventory IDs for the four ingredients still need their own authored gameplay integration; icons alone do not create pickup interactions.
- Commits: icons `26e3cd4f`, `4c7ab840`, `952c4ac5`, `3ffc909a`, `49b07e84`, `9508a123`, `6d63fd35`, `79d9ec4b`, `5a6af397`, `fa3331de`, `e088d978`; inventory integration `8e3e6088`; test `4acedb05`.
- Automated validation, deployment and in-game visual QA remain outstanding.

## José confiscation approach position — 29 Dec 2026

- When José retrieves unpaid Ferri merchandise from Juan, his approach destination is now fixed at `(300,415)`, immediately to the right of the Ferri bucket (hotspot bounds x225–277, ground approach x300,444). This replaces the player-relative `x-70` / `x-45` route that could send José too far left depending on Juan's exit position.
- The caught dialogue still starts on José's arrival at the destination. Production syntax and visual route QA need confirmation in-game.

## Ferri pickup attempt hotspot detection fix — 29 Dec 2026

- Root cause: the pickup-attempt gate compared `hit.name` (e.g. scene display label `Adjustable wrench`) to the ledger merchandise labels (`Adjustable Wrench`, etc.). Case/wording mismatch meant `ferriPickupAttempted` never became true, so TALK to José stayed on the greeting/browsing dialogue instead of opening the persuasion route.
- Production and Scene Lab now detect the Ferri merchandise pickup attempt by stable hotspot IDs: `ferri-adjustable-wrench`, `ferri-pliers`, `ferri-screwdrivers`, `ferri-paint-tin`, `ferri-bucket`, and `ferri-rope`. The gate runs before the pickup action adapter, so Juan's private thought and the later José persuasion dialogue unlock reliably regardless of display-name capitalization.
- Regression test added. Production and Scene Lab inline JavaScript syntax parsing passed. Browser gameplay QA and deployment verification remain outstanding.

## Ferri free lottery-ticket coupon — 29 Dec 2026

- Added a one-time `Crumpled coupon` pickup hotspot in Ferri Interior beside the existing bucket/counter waste area. It grants the inventory item `Lottery Ticket Coupon`, score 1, guarded by `ferriLotteryCouponTaken`.
- LOOK at the inventory coupon reads: “A crumpled coupon from Ferri. It promises one free lottery ticket. I should find somewhere that sells lottery tickets.” No redemption location or lottery-ticket gameplay has been invented; those remain TBD.
- Implementation commits: scene hotspot/action `dd13c41db8339571e95eeb5ba0220879492bfae4`; inventory LOOK description `1b031228244472d88ce42305ec28dc296a628c5d`; regression test `276ecf14d4cba7cd009f7c642d2ce77d57d350d5`.
- Validation: `data/scenes/scenes.js` parses successfully; all 30 inline scripts in `index.html` pass syntax parsing. Regression test added but full CI and in-game visual QA are pending. Hotspot coordinates were placed adjacent to the existing bucket hotspot and must be checked against the actual background in Scene Lab before calling placement final.
- New-chat reading order: `docs/MASTER_PROJECT.md` is not present at this path in the current repository (404). Start with `docs/PRODUCTION_RULEBOOK.md`, `docs/CHAT_HANDOFF.md`, then `docs/SCENE_BIBLE.md`, `docs/NPC_BIBLE.md`, `docs/CHARACTER_BIBLE.md`, and `docs/PUZZLE_PLOT_BIBLE.md`; fetch current `main` source for any code task. Do not rely on old conversation summaries as technical truth.

## Ferri bin/coupon interaction correction — 29 Dec 2026

- User supplied the actual Ferri interior background and clarified that the waste bin itself must not be picked up and must not invoke José's stockroom/theft flow. The bin hotspot is now LOOK-only scenery. Removed the `pickup-ferri-bucket` scene action for this prop.
- The only collectible at the bin is `Lottery Ticket Coupon`. Its hotspot was moved inside the visible bin area (scene coordinates x=239, y=342, w=30, h=22) and uses the independent `pickup-ferri-lottery-coupon` action. This action has no José actor-away requirement, no José flags and no stockroom interaction.
- Scene source commit: `07815d5c4aa6892f6bdfff33eafde0104eeaf72a`. Regression test commit: `943e57beb0341f83ea1a6098881aae38e705103b`.
- `data/scenes/scenes.js` passes JavaScript syntax parsing. CI and in-game Scene Lab visual QA are pending. Confirm the coupon hitbox visually aligns with the bin in Scene Lab before marking final.

## Lottery coupon discovery gate and uploaded PNG — 29 Dec 2026

- User confirmed upload completed for `assets/lottery-ticket-coupon.png` (20,090 bytes). Production inventory icon map now registers `Lottery Ticket Coupon` to that exact PNG path.
- Coupon hotspot is excluded from hit-testing until `flags.ferriWasteBinInspected` is true. LOOK on the Ferri waste-bin hotspot sets and persists that flag. After inspection the coupon becomes independently clickable/pickable. The bin itself remains LOOK-only and has no bucket pickup action, José-away condition, stockroom action, or theft flags.
- Production code commits: discovery gate `03cab11cdb6a19fe0da66033bac7d91d00afbc8a`; inventory PNG registration `ddb01fb3141ef7771f73456cbb1bc513c7b909c5`; regression test `800fb164a68f927bdd5da94729a9cede2053cb15`.
- QA needed: verify uploaded asset is present at the exact repo path and is served by Worker; verify in-game sequence LOOK bin → coupon hotspot appears → PICK UP coupon → PNG icon appears. Tests and deployment not yet verified.

## Ferri coupon gate + José stockroom doorway visibility — 29 Dec 2026

- Rechecked the actual Ferri scene source and actor renderer against the user's screenshot. José's normal clip was `{x:215,y:0,width:430,height:265}`, so the scripted route was clipped at x=645 (calendar/wall) and at y=265, before he reached the stockroom doorway. Added a separate `scriptedClip` `{x:215,y:0,width:550,height:420}` to the José scene definition. Actor renderer uses `scriptedClip` only while `scriptedSequence` is active, then returns to the original normal clip. This keeps him occluded behind the counter when standing, but visible as he walks through the stockroom doorway at the authored route endpoint x=710,y=365. The existing route and hide-during-wait behaviour are preserved.
- Reconfirmed coupon gating in Production `hitAt`: coupon is excluded from hit-testing until LOOK on `ferri-bucket` sets `ferriWasteBinInspected`; after that it becomes available. The bin remains LOOK-only.
- Commits: actor renderer `ffeec2686a2e3380822fa95ef601d652ee3a68e7`; Ferri José scripted clip `bc4109defce32e948f75ca12f1a02cbf97391211`; regression test `307965def48b5c72bcfee1505e1277682d3ec78b`.
- Syntax checks: all 30 inline scripts in `index.html`, `runtime-scene-actors.js`, and `scenes.js` parse successfully. GitHub Actions validation run `52565067212` and deployment workflow run `52565067651` were queued on commit `307965d`; deployment not yet confirmed. Browser/Scene Lab visual QA still required.
- Next chat: read project docs and current `main` before edits. Specifically inspect José at normal idle (should remain clipped behind counter), stockroom route (should stay visible until the doorway, then hide during wait), and return route. Test coupon unavailable before LOOK and collectible after LOOK. Do not claim visual QA or live deployment without checking.

## Inventory PNG renderer alignment — 29 Dec 2026

- User confirmed Upload Manager processed 15 inventory PNGs, including `assets/inventory/crowbar.png`. Production had PNG mappings for most items but Crowbar still pointed to legacy `assets/crowbar-inventory.png`; fixed it to `assets/inventory/crowbar.png`.
- Scene Lab had a separate inventory renderer whose icon map only covered Brass key, Orange and Patinete card. Other items fell back to text labels. Updated Scene Lab to use uploaded PNGs for Lottery Ticket Coupon, Crowbar, Rope, Scissors, Carving tool, Ingredient note, Adjustable Wrench, Pliers, Screwdriver, Red Paint, Metal Bucket, Utility Rope, Orange-blossom essence, Aged wine vinegar, Coarse sea salt and Honey.
- Scene Lab commit `05d444e40a778e100ac2a82cfcea4f76ee237994`; Production Crowbar mapping commit `3cf074cf0e5bed09ffd72f500b5bcc171d238e30`.
- Syntax check: all 20 Scene Lab and 31 Production inline scripts parse successfully. Refresh Scene Lab and Production separately to verify loaded PNGs. If still SVG, inspect actual image request URLs and cache/network response. Do not claim assets are committed to GitHub; Upload Manager processing is reported by user, while GitHub tree lookup did not expose those binary files.

## Reyes Ferri reference placement + José stockroom line — 29 Dec 2026

- Added Reyes to `ferri-exterior` at logical spawn `(270,425)`, facing right, height 245, using uploaded `assets/characters/reyes/reyes-idle-clothed-master-v01.png`. This is a reference idle only; mirroring is supported by the shared actor renderer. Current `index.html` hides him on initial load and reveals him on the first transition from `ferri-interior` to `ferri-exterior`, so he is absent on first scooter arrival and appears after Juan exits the shop on foot. `flags.reyesAppeared` prevents retriggering. Scene Lab scene data shows him for visual reference.
- Added José's cheeky stockroom-door line to `open-stockroom-door`: “You can go in, amigo... but mind where you put your hands. Some things back there are very delicate, and I don’t want you getting into a tight spot.” This triggers on opening the stockroom door, not on unrelated inventory use.
- Commits: scene data `8c5522e962a8a9e46604d716ef929876dcf83511`; Production reveal `67d1cf621fdf46ff8866bde1b83afc470932bc4d`.
- Syntax checks pass: scene data (0 script syntax errors) and index.html inline scripts (0 syntax errors). Need visual QA for Reyes scale/grounding and stockroom line trigger. The uploaded sprite paths were confirmed by Upload Manager but were not present in the GitHub tree listing at the time of this update; verify the runtime asset resolver serves them.

 
## Cervecería 101 joins the patinete service network — 31 Dec 2026

- `cerveceria-101-exterior` is an outdoor scooter location with an explicitly authored patinete parking position and `patinete-arrival` entry anchor. Its world location `cerveceria-101` is now connected by scooter to `outside-juans-garden` and `ferri`.
- The network links are reciprocal: Outside Juan's Garden and Ferri also list Cervecería 101 as a scooter destination, each targeting Cervecería's authored `patinete-arrival` entry point. The existing Outside Juan's Garden ↔ Ferri connection is preserved.
- `cerveceria-101-interior` remains indoor with `scooterAccess: false`; its existing walking connection to the exterior is unchanged.
- This adds authored graph connectivity only. It does not add another physical patinete: the one-world-scooter rule remains in force. Travel still requires the valid Sergio ride card and the destination unlock/credit filters.

## Cervecería 101 bartender assignment — 31 Dec 2026

- Begoña (NPC-013) is the bartender at Cervecería 101.
- Her first appearance and canonical placement are in `cerveceria-101-interior`, behind the existing bar counter.
- Preserve the current Cervecería 101 scene layout and Begoña's existing Library stylesheet. Do not redesign the character or invent personality, dialogue, menu/service mechanics or puzzle dependencies as part of this assignment.
- This is a cast/scene assignment, not evidence of runtime integration. Production-ready transparent sprites, animation, speaker portrait, actor placement/occlusion, LOOK/TALK interactions and browser QA remain to be completed.


## Begoña bartender presentation and terrace service — 31 Dec 2026

- Begoña (NPC-013) normally stands behind the counter in `cerveceria-101-interior`.
- Her visual brief includes high heels, nylon stockings and a pronounced/full bust. Preserve her established stylesheet identity; do not redesign her face or invent extra outfit states.
- For terrace service she walks from the interior across the exterior terrace to take customers' orders. This requires a visible, continuous walk/door transition between `cerveceria-101-interior` and `cerveceria-101-exterior`, with scene-aware actor persistence and correct foot/depth anchoring. Do not teleport her between scenes.
- The service behaviour is established, but menu contents, order dialogue, timing, customer identities and payment/gameplay mechanics remain unspecified. Do not invent these details.
- Runtime implementation and browser QA remain pending; this brief does not imply that Begoña's sprites or actor are already integrated.


## Begoña animation integration constraints — 1 Jan 2027

- Begoña's current Cervecería 101 Interior actor remains positioned behind the bar, with her existing per-mask ordering assignments on the beer-draft and bar-front masks. These assignments and polygon geometry are protected during animation work.
- Her approved master is the mirrored idle source; this does not imply a multi-frame idle cycle or a completed walk cycle. The uploaded speaker portrait is separately wired for LOOK/TALK.
- Any later walk/movement integration must preserve foot anchoring, scene depth, the per-mask occlusion behaviour and continuous actor identity across the interior/exterior door. Do not implement or invent a terrace route or customer-service choreography until specified.
- Scene Lab and Production must render the same approved frames and use the same timing and actor data. Animation changes must not introduce gameplay differences between the two environments.


## Begoña continuous terrace movement test — 1 Jan 2027

- Production and Scene Lab now share the same temporary TALK-triggered Begoña movement: interior bar position → interior doorway → exterior terrace handoff → meeting-table approach.
- The exterior Begoña actor is authored hidden until the handoff. The source interior actor is hidden as she crosses the scene boundary; the destination instance is positioned beside the exterior doorway and walks to the table.
- The route uses the existing 960×540 scene floor coordinates and Begoña's six-frame walk cycle. No walkable polygons, obstacles, hotspots, entry points or occlusion masks were changed.
- This is a movement test only. Return-to-bar choreography, customer service mechanics and persistence are not added. Browser QA is still required.


## Scene Lab background selection and Begoña placement — 1 Jan 2027

- Scene Lab background images are cached by canonical scene ID, not by selector array index. This prevents a filtered/reordered Scene Bible scene list from pointing the canvas at another scene's background or an undefined image.
- Begoña's interior bar foot anchor is now at y=405, 10 pixels higher than the previous y=415 position. Existing foreground bar occlusion remains unchanged.


## Cervecería 101 — Clara seated at the bar — 1 January 2027

- Scene IDs: `cerveceria-101-exterior` and `cerveceria-101-interior` (both active in `data/scenes/scene-bible.json`).
- Clara is placed at the left of the two red bar stools in `cerveceria-101-interior`. The right stool remains available. She faces mostly toward the camera, legs crossed, and is a static seated actor rather than a roaming NPC.
- Her idle alternates `clara-101-seated-01.png` and `clara-101-seated-02.png` at 850 ms per frame for a subtle right-foot dangle.
- The corrected transparent asset package must be imported through Production Upload Manager. Browser QA must confirm the stool seat alignment, scale, layering in front of the counter, click target, and that the second stool remains unobstructed.


## Cervecería 101 exterior scripted-route waypoint editing — 1 Jan 2027

- User reported the exterior scripted-route waypoint handles were not grabbable.
- Scene Lab pointer handling had multiple canvas tools listening for pointer input. Scripted route dragging was registered on the canvas itself, allowing earlier capture-phase handlers from other editors to intercept the press.
- Route waypoint drag now claims pointer input at window capture phase when the event begins on the scene canvas and is within the waypoint hit radius. It stops competing handlers for the duration of that drag, then releases normally. Other canvas tools remain available away from route handles.
- This is an editor-only interaction fix; authored route coordinates and gameplay route behaviour are unchanged.
- Browser QA is still required on Cervecería 101 exterior, especially both Begoña route handles.

## Leo's daytime terrace visit — 2 Jan 2027
- Leo is seated at the exterior terrace meeting table and can be talked to.
- His dialogue asks Juan to get Begoña to come out and take his order; Leo has not chosen a drink yet.
- The player then uses the existing interior Begoña request and terrace-service sequence. Do not duplicate or replace that movement/payment flow.
- When the existing unpaid-order dialogue ends and Begoña returns inside, Leo says he is not thirsty after all, announces he will return for the party that night, and leaves the terrace.
- The party/night scene transition and Leo's later appearance are not implemented by this daytime departure beat.

## Begoña terrace order interaction — 1 Jan 2027
- The temporary terrace movement test is now a service interaction: after Juan is seated and Begoña reaches the table, the order dialogue starts automatically.
- The unpaid-order exchange is authored in `data/dialogue/dialogues.js`. Once the final line is closed, Begoña returns to the bar using the exterior scene's editable `begona-terrace-return` scripted route.
- This is a narrative beat only. It does not create an inventory item, charge currency, alter progression flags or add a new puzzle dependency.
- Production and Scene Lab should use the same runtime interaction. Verify both after deployment.

## Cervecería 101 — future nighttime scene — 2 Jan 2027

- Story trigger: after Begoña leaves the daytime terrace service sequence because Juan cannot pay, Leo tells Juan that he is no longer thirsty and that there is a party at Cervecería 101 tonight where they can drink plenty. His subsequent repeat line is “See you tonight, amigo!”
- Future scene intent: a nighttime version of Cervecería 101 will occupy the **same physical location and the same single Cervecería 101 position on the scooter world map** as the daytime venue. It is a distinct scene/scene state with its own nighttime presentation, not a second venue or a second map destination.
- This is a future design note only. Do not create the nighttime scene, scene ID, assets, exit, map marker, unlock flag, time transition, party cast or gameplay yet. Those details remain unimplemented and require later design/approval.
- The daytime exterior/interior and current scooter-map entry remain unchanged until that future implementation is explicitly commissioned.
