

## Stable runtime scene identity — 20 Dec 2026

- Added `js/scene/runtime-scene-state.js` to give the legacy canvas runtime stable canonical scene IDs while retaining its current two-scene scope (`bedroom`, `el-pirata`). The adapter validates that IDs exist in Scene Registry and rejects unsupported scene IDs rather than silently loading the wrong scene.
- New saves now include both the existing numeric `scene` field and canonical `sceneId`. Loading prefers the stable ID and falls back to the numeric index for existing saves. The current playable scene list remains only Bedroom and El Pirata; this does not promote or activate Living Room, Garden or Outside Juan's Garden.
- Added unit tests for stable IDs, legacy-save compatibility and invalid scene rejection. The runtime still uses legacy canvas artwork/hotspot adapters; full canonical hotspot/actor rendering migration remains outstanding.
- CI follow-up: the prior runtime-bridge workflow run exposed a stale Living Room cupboard assertion expecting `open`, conflicting with the approved closed default in current scene data. Updated that regression expectation to `closed` and included both new runtime scene-state source/tests in push and pull-request validation.
- Next: migrate legacy runtime hotspot/action consumers to canonical scene data in small tested slices, without changing current Bedroom/El Pirata interactions or activating unapproved scenes.

# World Map & Patinete Travel System

Status: approved design; reusable demo flow connected to the playable runtime for the authored Outside Juan's Garden scooter; deployment succeeded; in-game browser QA still pending.
Decision date: 2026-12-20.
Project: Leisure Suit Juan.
Canonical branch: `main`.

## 1. Player-facing concept

The game world is the connected area of **Villena and El Morrón**. Juan can travel between scenes by walking through physical exits or, at selected outdoor locations, by using an electric rental kick scooter (Spanish: *patinete eléctrico*).

There is no free-roaming open-world simulation and no magical point-to-point teleport. The scooter is a diegetic travel interface:

1. A scooter is present only at outdoor scenes where the author explicitly places one. Not every outdoor location has a scooter.
2. The player chooses **USE PATINETE** at an authored scooter. Travel is unavailable unless Juan owns Sergio's valid ride card with at least one credit.
3. Juan walks to the scooter and plays the mount animation, ending in his riding pose.
4. Only after Juan is mounted, a separate navigation window opens, presented as the scooter's own mounted navigation system.
5. The player chooses one available outdoor destination. The list is filtered by discovery/story unlock state and remaining ride credits. Closing/cancelling the navigation window before confirming a destination returns Juan to the scene without consuming a credit.
6. Once a destination is confirmed, the navigation window closes and Juan rides the scooter out of the current scene, fully exiting the frame.
7. Only after Juan has left the frame does the destination scene transition/load occur.
8. Juan rides into the destination scene from its authored entry edge/trajectory.
9. He brakes and plays the reverse of the mount movement to dismount, then settles into his normal standing/idle pose at the authored arrival point.
10. Normal scene input is restored only after the dismount animation completes.

The destination selector is an illustrated, game-styled map, not a generic modern map application. It can show the wider Villena–El Morrón area while making available destinations legible and selectable.

## 2. Design principles

- **One coherent world:** all authored locations belong to the Villena–El Morrón game world.
- **Physical connections:** scenes connect through explicitly authored physical exits. Walking is a valid travel mode; scooter access exists only where explicitly authored.
- **No teleport presentation:** travel is visible through a transition and optional route interstitial.
- **Progress-aware destinations:** only discovered/unlocked destinations are selectable.
- **Scene Lab leads:** Scene Lab authors the scooter placement, interaction hotspot, exit/arrival anchors and scene-specific presentation. The world registry owns only cross-scene connectivity and travel metadata.
- **No invented canon:** the only confirmed geographic scope at this decision is Villena and El Morrón. Specific venues, streets, roads, destination names, route topology, distances and travel times must be authored/approved before being treated as game canon.
- **Keep the world manageable:** discrete point-and-click scenes connected by a world graph, not a continuous open-world map.

## 3. Player flow

### 3.1 Find and use a scooter
- An outdoor scene may have a scooter instance, authored in that scene's canonical definition. Scooter presence is optional and must never be inferred from the outdoor classification.
- The scooter has a stable object/hotspot ID and normal scene interaction support.
- LOOK describes the scooter; USE PATINETE starts the walk-to-scooter and mount sequence, followed by the navigation window only after Juan is mounted.
- Juan must be able to reach the scooter through the scene's walkable navigation and approach points.
- Interior scenes do not automatically receive a scooter. Indoor-to-indoor and indoor-to-outdoor transitions are authored physical exits. Outdoor scenes may also connect by walking exits, including exits at the left or right edge of the scene.

### 3.2 Mount, then choose a destination
- Selecting USE PATINETE first plays Juan's walk-to-scooter and mount animation.
- When Juan is standing on the scooter in his riding pose, open a separate navigation window belonging visually to the scooter. This is the destination-selection interface, not a pre-mount menu.
- Show Juan's current location distinctly and available outdoor destinations as selectable markers.
- Only discovered/unlocked destinations are selectable. Indoor locations are not patinete destinations.
- If Juan has no valid Sergio ride card or the card has zero credits, the navigation flow cannot be used; provide authored unavailable feedback.
- With two or more credits remaining, show all otherwise valid, unlocked outdoor destinations.
- With exactly one credit remaining, show only the designated Sergio card-issuing/return location. All other destinations must be unavailable and unselectable.
- Each destination may have a short authored label/description. Do not invent destination copy in the technical layer.
- Confirming a destination closes the navigation window and begins the ride-out sequence. Back/cancel before confirmation closes the window and returns to the scene without consuming a credit.

### 3.3 Travel transition
- Close the navigation overlay.
- Juan is already mounted when a destination is confirmed; close the navigation window and play the ride-out animation.
- Only after Juan has exited the source frame may the destination scene load/be revealed.
- Juan rides into the destination through its authored entry edge and trajectory, brakes, then dismounts using the reverse of the mount animation and settles at the authored arrival point.
- One ride credit is charged per completed journey. The exact commit point, interrupted-transition handling and save persistence must be specified during implementation; a cancelled destination selection does not consume a credit.
- Restore normal scene input only after the dismount completes.

The travel animation is the transition. Do not independently slide/roll the scene as the primary travel effect. The destination's authored entry edge, ride-in trajectory, braking point, dismount position, final standing position and facing must match the selected route. Exact frame timing, easing, sprite sheet layout and sound remain presentation tuning values to be authored.

## 4. System ownership

### Scene Lab / canonical scene data
Scene Lab is authoritative for all scene-local content:
- Optional scooter presence, visual asset, placement, scale, depth/layer and hotspot geometry.
- Scooter LOOK and interaction text/action identifier.
- Scooter approach point(s) and navigation reachability.
- Every physical exit/portal (door, gate, staircase, window, passage, left/right scene edge, or scooter access point) as an individually authored exit record.
- The explicit destination of each exit: target world-location ID and canonical target scene ID. No destination may be inferred from scene order, proximity, a legacy transition handler or a generic door action.
- The exact target entry-point ID in the destination scene, plus arrival facing and any required approach/landing position.
- Exit type and travel mode (for example walking or scooter), directionality, availability conditions, locked/unavailable feedback and any authored transition trigger. Walking exits can lead directly to another scene without a scooter.
- Travel departure position and ride-out direction/trajectory.
- Arrival entry edge, ride-in trajectory, braking point, dismount position, facing and safe final standing position.
- Outdoor/indoor classification for the scene.
- Any scene-local travel presentation elements.

Scene Lab must preview/test scooter interaction, approach navigation, map launch, exit/arrival anchors and transition framing. Test state remains isolated from player saves.

### Exit destination authoring contract
- In Scene Lab, selecting any door or other exit must expose an editable **Leads to** destination field. The author chooses an existing canonical world location/scene and a specific entry point in that destination.
- The editor must show the source exit and destination together, so an obviously nonsensical connection can be caught before saving.
- Each direction is authored explicitly. A destination does not automatically create a reverse exit; the reverse doorway/portal and its target must also be authored.
- Indoor doors and passages use their authored physical destination. Scooter travel is a separate outdoor travel action and must not be silently substituted for a door connection.
- A scene with an unassigned exit remains unconnected/unfinished. Do not silently route it to a default scene.
- Scene Lab's exit record is the authoring source. The World Registry validates and indexes the cross-scene connection; it must not invent or silently rewrite the target.
- The current Bedroom door must not route to El Pirata merely because the prototype currently has a bedroom-door transition adapter and an El Pirata from-bedroom entry point. That legacy wiring is not approved world canon. Leave the destination unassigned until the user authors the sensible destination.

### World Registry
A separate world-level data module owns cross-scene data:
- Stable location ID and display name.
- Reference to the canonical scene ID.
- Map position/region placement in the illustrated map coordinate space.
- Whether the location is indoors/outdoors and whether it has an explicitly authored scooter access point.
- Connected destination IDs / route edges.
- Optional authored route presentation metadata.
- Discovery/unlock condition identifiers.
- Optional travel duration/cost only when explicitly designed and authored.

It must not duplicate scene backgrounds, hotspots, local objects, walkable geometry or scene interaction definitions.

### Travel Manager / runtime
The generic runtime system owns:
- Opening/closing the navigation UI.
- Filtering destinations from current location, discovery state and unlock conditions.
- Validating the selected route edge.
- Coordinating transition, destination scene loading and arrival placement.
- Preventing input during transitions and handling cancel/failure safely.
- Updating the current location in player Game State.

### Player Game State
Persistent player state owns:
- Current world location.
- Discovered/unlocked destination flags.
- Story/puzzle flags that gate routes.
- Any future scooter availability, charge, fare or travel resource only if those mechanics are explicitly approved.

Scene definitions and the World Registry remain authored data and are never mutated to store an individual player's progress. Scene Lab uses temporary test state only.

## 5. Suggested data contract

Illustrative shape only; this is not yet a committed runtime schema:

```js
{
  id: "stable-location-id",
  name: "Authored destination name",
  sceneId: "canonical-scene-id",
  map: { x: 0, y: 0, regionId: "authored-region-id" },
  outdoor: true,
  scooterAccess: false, // true only when a scooter is explicitly authored at this location
  destinations: [
    {
      to: "another-stable-location-id",
      unlockWhen: ["story.flag.identifier"],
      travelPresentation: "authored-route-id"
    }
  ]
}
```

Scene-local scene data would separately declare a scooter object and arrival anchors, for example:

```js
{
  id: "patinete",
  type: "travel-point",
  verbs: ["LOOK", "USE"],
  approach: [{ x: 0, y: 0 }],
  action: "open-world-navigation"
}
```

The example IDs and coordinates are placeholders, not approved locations or production values. Final field names must be reconciled with the current scene registry before implementation.

## 6. Initial scope and exclusions

### Included in the first playable slice
- One world map covering the confirmed Villena and El Morrón scope.
- World location/connection registry.
- Scooter interaction only at outdoor scenes where a scooter is explicitly authored.
- Destination selection with current-location and unlock/discovery filtering.
- Juan-and-scooter mount, ride-out, destination ride-in, brake and dismount animation sequence.
- Authored arrival anchors.
- Scene Lab test controls for travel testing without altering player saves.
- Automated validation of world graph integrity and scene references.

### Not included unless separately approved
- Continuous open-world scooter driving or steering.
- Traffic, pedestrians, collision simulation or physics.
- Battery, charging, rental payment, fines or scooter damage.
- Real-world GPS, live routing or map APIs.
- Realistic travel times/distances before the canonical locations and routes are established.
- Fast travel without the scooter fiction.
- Invented landmarks, roads, businesses or story locations.

## 7. Validation and acceptance criteria

A travel feature is not complete until:
1. Each scene has the correct authored indoor/outdoor classification; scooter presence is optional and validated independently. No scooter is added by assumption.
2. Every physical exit has an explicit destination scene/location and target entry point, including left/right walking exits. No reverse exit is inferred.
3. Juan can walk through authored walking exits and arrive at the specified entry point.
4. Juan can pathfind to and interact with each explicitly authored scooter.
5. The map opens from an authored scooter and can be cancelled safely.
6. Only destinations valid from the current location and unlocked in player state can be selected.
7. World graph edges reference existing location IDs and scene IDs.
8. Every destination has a valid canonical scene and arrival anchor.
9. For scooter journeys, Juan mounts the scooter before departure, rides fully out of the source frame, and the destination scene is not revealed prematurely.
10. For scooter journeys, Juan rides into the destination from the correct edge, brakes, dismounts, and finishes at a reachable, correctly faced standing position.
11. Input remains locked through each transition sequence and is restored only after arrival; cancel/failure handling cannot leave input stuck or duplicate scene instances.
12. Current location and discovery progress persist in player Game State, not scene definitions.
13. Scene Lab travel tests do not read/write production player saves.
14. Existing Bedroom and El Pirata interactions, inventory, dialogue, puzzles and scene transitions pass regression checks.
15. Browser QA and user visual approval are recorded separately from automated tests and commits.

## 8. Implementation sequence

1. Inventory all current scene IDs and classify each as indoor/outdoor with the user; do not infer missing locations.
2. Define the first approved location list and the connection graph for Villena and El Morrón.
3. Extend the canonical scene schema and Scene Lab editor for scooter objects, explicit exit destinations, target entry-point selection, exit conditions and arrival anchors; validate connections and reject implicit/default destinations.
4. Create the World Registry and graph validation tests.
5. Implement the navigation map UI and Travel Manager against the registry.
6. Implement scene roll-out/roll-in and arrival handling.
7. Add scooter/map/travel test controls to Scene Lab, isolated from player saves.
8. Migrate Game Runtime to the same canonical scene data and world registry.
9. Regression-test existing scenes and gameplay; browser-test; obtain user visual approval.
10. Deploy only with the separately required explicit Production approval.

## Sergio's citywide patinete rental business — user-confirmed story, 2026-12-20

- Sergio has started a new electric patinete rental business.
- Rental patinetes are stationed at multiple locations throughout the city. This establishes a story reason for distributed scooter access points, but does not mean every outdoor scene automatically receives one; each placement remains explicitly authored.
- Patinete travel is possible **only while Juan has Sergio's valid ride card**; having access to a scooter alone is not enough.
- Sergio offers Juan an access card for **25 rides** in exchange for **one orange**.
- The orange is intended to come from the orange pickup in Juan's Living Room. Confirm the canonical inventory item ID and persistence before implementing the trade.
- Each journey costs **one credit**. The 25-credit card provides 24 freely selectable journeys plus one reserved final return journey.
- When exactly one credit remains, the navigation system must allow only the designated return location where Sergio is stationed. No other destination may be selected with that final credit.
- Completing that return journey consumes the final credit; the card then has zero credits and cannot start another journey.
- The final return location is the specific place where Sergio stands and issued the card; author its canonical scene/location ID and arrival anchor explicitly. Do not infer it from Sergio's NPC ID or from a scene name.
- After the return journey is completed, the card has zero rides remaining and cannot initiate another journey.
- The exact runtime representation, credit commit timing for a completed ride, interrupted-transition handling and save persistence remain to be designed. Cancelling destination selection before confirmation does not consume a credit.
- This is story canon, not evidence that scooter rental, card inventory, travel UI or the World Registry is implemented.

## 9. Current status

- User approved the world scope Villena and El Morrón, scooter travel at explicitly authored outdoor locations, and the complete mount → mounted navigation window → ride-out → ride-in → reverse-mount dismount sequence. A valid Sergio ride card is mandatory; one credit is charged per journey and the final credit is reserved for returning to Sergio. Walking scene-to-scene exits are also valid.
- This document records the design only. No World Registry, scooter scene object, navigation UI, Travel Manager, ride/mount/dismount animation assets, source code or deployment have been implemented.
- Next dependency: establish the canonical location inventory and which scenes are outdoor/indoor before authoring routes or map markers.


## 9. Canonical scene inventory — user confirmation, 2026-12-20

Current canonical scene data contains two scenes:

| Scene ID | Current display name | Environment classification | Scooter placement | Status |
|---|---|---|---|---|
| `bedroom` | Villena bedroom | **Indoor** (user-confirmed) | **No scooter** | Existing canonical scene; 13 hotspots |
| `el-pirata` | El Pirata bar | **Outdoor** (user-confirmed) | **At the terrace** | Existing canonical scene; 12 hotspots |

El Pirata is treated as an outdoor location for the world/travel inventory. Its electric rental scooter (*patinete eléctrico*) must be authored at the terrace, not inside the bar. This is a scene-inventory decision; the scooter object/hotspot and navigation behavior have not yet been implemented in Scene Lab. Do not infer the final world-map coordinates, route connections, or other location names from this classification.

The Bedroom is classified as **indoor** by user confirmation on 2026-12-20. Its physical exit destination remains unassigned. The current legacy Bedroom ↔ El Pirata transition is not thereby approved as world-travel connectivity.


## 10. Clarification: walking exits and optional scooters — user confirmation, 2026-12-20

- Not every outdoor location has a scooter. Scooter presence is an explicit per-scene authoring choice, independent of indoor/outdoor classification.
- Every indoor location connects through one or more authored exits to either another indoor location or an outdoor location.
- Outdoor locations may also connect directly to another scene by walking. For example, Juan may walk out of the left or right edge of a scene and enter the connected scene at its authored entry point.
- Each exit is individually authored with its destination scene/location, target entry point, directionality, conditions and travel mode. Walking exits do not require a scooter. Scooter travel is available only where a scooter is explicitly present and connected.
- Reverse exits are never inferred. A left-edge exit in one scene does not automatically create a right-edge exit in the destination.
- This clarification supersedes any earlier blanket wording that every outdoor location must contain a scooter.


## 11. Bedroom classification — user confirmation, 2026-12-20

- Canonical scene `bedroom` (Villena bedroom) is an **indoor** location.
- It does not receive a scooter. Its exit or exits must be authored as physical indoor exits leading to an explicitly selected indoor or outdoor destination, with a specific target entry point.
- The Bedroom's actual destination is still unassigned. Do not treat the legacy Bedroom → El Pirata transition as approved world connectivity.



## 12. Bedroom physical-exit source audit — 2026-12-20

Inspection of the current `main` source (`data/scenes/scenes.js` and `scene-lab.html`) identifies one currently authored physical-exit candidate in the Bedroom:

- Canonical hotspot: `bedroom-door` / “Bedroom door”. Its hotspot bounds are `x:845, y:35, width:115, height:335` on the 960×540 scene canvas, placing it on the right side of the image.
- It supports LOOK, OPEN, CLOSE, USE and PUSH. The current Scene Lab action adapter handles USE as a legacy transition, gated by `flags.roomkey`.
- The legacy adapter currently switches to scene index 1 (`el-pirata`) and places Juan at `(120,510)`. This is prototype compatibility behavior only and is **not approved world connectivity**. Do not copy it into the canonical exit destination.
- Source inconsistency to resolve during Scene Lab authoring: the Bedroom `objects` record for `bedroom-door` has anchor `{x:40,y:350}`, while its hotspot is on the far right. The object interaction points are also near the left side. Confirm/correct the visual anchor and interaction points against the actual Bedroom artwork before using them as exit/departure anchors.
- The window and balcony shutters are currently interaction/state hotspots, not authored physical exits. Do not treat them as traversable exits without a separate user decision and scene design.
- No explicit `exits` collection or target entry-point binding currently exists in the canonical Bedroom scene data. The Bedroom's canonical exit destination therefore remains unassigned.

This is a source inventory only. No code or scene behavior was changed by this audit.

## 13. Juan's home in Villena — scene inventory clarification, 2026-12-20

The user clarified that Juan's home locations are in **Villena**, not El Morrón. The home is planned as three separate scenes:

| Planned scene | Environment | Canonical status |
|---|---|---|
| Bedroom | Indoor | Existing canonical scene `bedroom` |
| Living Room | Indoor | Planned; not yet implemented |
| Garden | Outdoor | Planned; not yet implemented |

“Three locations in Villena” describes the location grouping. The garden remains an outdoor environment despite belonging to the home. Do not classify all three as indoor. Do not invent scene IDs, scene connections, exits, entry anchors, scooter placement or map positions. Scene Lab authoring and explicit route decisions remain future work.


## Sergio presence and Interaction Manager event

The approved Sergio NPC lifecycle is:

- Waiting: cycle his three idle poses with varied pauses.
- Conversation: play the four-frame talk sequence, then return to waiting behavior.
- Card handover: after the card is successfully added to Juan's inventory/state, fire Interaction Manager event `SERGIO_WALKOFF` immediately.
- Walk-off: play the six walk frames while moving Sergio right until fully beyond the scene boundary; set his presence state to absent.
- Away: keep Sergio absent while rides/credits remain.
- Return: only after the final ride/credit is consumed and Juan returns to the designated card-issuing location.

This behavior is approved but not implemented. El Pirata has since been removed completely from the canonical scene catalog. The current production runtime is Bedroom-only and does not yet expose an Interaction Manager or ride-credit travel runtime. Implement against those systems when available; do not substitute timers or scene-only toggles.

## 14. Canonical scene inventory audit — current GitHub source, 2026-12-20 (reconciled)

A fresh read of `data/scenes/scenes.js` on `main` confirms **four** canonical scene definitions. El Pirata was removed by explicit user instruction and is not part of the active catalog or Scene Lab scene list.

| Scene ID | Display name | Environment | Scooter status | World-travel status |
|---|---|---|---|---|
| `bedroom` | Villena bedroom | Indoor | No scooter | Canonical scene; current playable runtime scene |
| `living-room` | Juan's Living Room · Villena | Indoor | No scooter | Canonical scene; not yet in playable runtime |
| `juans-garden` | Juan's Garden · Villena | Outdoor | No scooter; user has not approved a placement | Canonical scene; explicit walking exits exist, but no scooter route |
| `outside-juans-garden` | Outside Juan's Garden · Villena | Outdoor street scene | One parked patinete is explicitly authored | Production-approved scene; exact Sergio return anchor exists, but no scooter route edge is authored |

Rules from this reconciled audit:
- The only scooter currently authored in the canonical scene data is the parked patinete in Outside Juan's Garden. Do not infer a second scooter at Juan's Garden, Living Room or Bedroom.
- The Outside Juan's Garden arrival point `from-juans-garden` at `(505, 500)`, facing `down`, is the exact user-confirmed return anchor for Sergio's final card ride.
- The World Registry currently has no canonical route edges between these four locations. Existing physical walking exits are not scooter connections and must not be exposed in the patinete selector.
- Because Outside Juan's Garden is currently the only scooter-enabled location, there is not yet a distinct approved scooter departure location from which Juan can take the reserved final ride back to Sergio. Do not invent a second scooter placement or route to work around this.
- El Pirata is removed from current scene definitions. Historical references to it elsewhere in this document describe superseded project history, not current game canon.

This is a source inventory, not route approval or playable travel implementation.
## Outside Juan's Garden production approval — user confirmation, 2026-12-20

- The user explicitly approved canonical scene `outside-juans-garden` for production; the scene is considered visually/content-ready at the scene level.
- Include Outside Juan's Garden in the approved outdoor destination pool for world-map planning.
- This approval does not create a route edge, activate the patinete runtime, or approve an inferred reverse connection. The garden gate connection, scooter departure/arrival trajectories and exact target entry anchors still require explicit authoring.
- Preserve the existing scene ID and scene content. Do not downgrade it to draft or rebuild it as part of this approval.


## Universal patinete screen direction — user confirmation, 2026-12-20

- Every patinete journey uses the same screen direction, regardless of source or destination scene.
- **Departure:** Juan rides left and exits the source scene at the left edge of the frame.
- **Arrival:** Juan rides into the destination scene from the left edge of the frame, moving into the scene from left to right.
- After entering, Juan brakes at the authored local arrival point, dismounts using the reverse of the mount movement, and settles into his standing/idle pose.
- Scene-specific authoring still defines the arrival/braking/dismount/standing positions and safe walkable placement. It does not change the universal left-edge entry/exit direction.
- This rule applies only to patinete travel. It does not alter ordinary walking exits or Sergio's separate NPC walk-off behavior.


## Shared screen-direction contract — implementation foundation, 2026-12-20

- Added `js/scene/patinete-travel.js` and loaded it from `index.html` as the shared source for patinete screen direction.
- The contract fixes departure to the left edge moving left and arrival to the left edge moving right, independent of scene.
- `createTravelPlan` binds source/destination scene IDs to a locally authored arrival point and rejects missing scenes/anchors or arrival coordinates outside the destination frame.
- Added `tests/patinete-travel.test.mjs` and included it in the Scene Lab validation workflow.
- This is a tested architecture foundation only. The current game runtime still has no patinete mount/navigation/ride transition or Travel Manager consumer; no scooter journey is playable yet. Do not mark the travel feature complete or deploy as a finished feature.


## Cross-scene connection validation — implementation foundation, 2026-12-20

- Extended `SceneRegistry` with `validateConnections()`. It checks every authored exit against the registered scene collection: the destination scene must exist and the named target entry point must exist in that destination.
- The validator reports unresolved references and does not create, repair or infer connections or reciprocal exits.
- Added `tests/scene-connection-validation.test.mjs` covering valid references, missing destination scenes, missing target entry points and the no-inferred-reverse-exit rule.
- Added the test to Scene Lab CI and its push path filters.
- Existing canonical scenes still have empty `exits` arrays. This adds validation only; it does not author a world graph, classify new scenes, activate routes or make patinete travel playable.
- Next dependency remains explicit authoring/approval of location connections and destination entry points before a route registry or selectable travel destinations can be populated.


## Dynamic World Registry foundation — 20 Dec 2026

The destination catalogue is **not a fixed list**. New authored scenes and locations must be addable as data without changes to the Travel Manager or navigation UI.

- Added `js/scene/world-registry.js`, a dynamic registry that accepts explicitly authored world-location records at runtime. It contains no hard-coded destination catalogue and does not auto-promote every scene into a travel destination.
- A world-location record explicitly identifies its canonical `sceneId`, display name, indoor/outdoor classification, whether scooter access is authored, optional map coordinates and its outgoing connections.
- Each connection explicitly identifies a destination world-location ID, target scene entry-point ID and travel mode. Discovery and story-flag requirements are data-driven.
- Registry validation checks scene/location/entry-point references. Scooter links require an explicitly outdoor source with authored scooter access and an outdoor destination. No reciprocal links are inferred.
- Destination filtering is a reusable registry operation: it filters by authored connections, discovery, story flags, remaining ride credits and the reserved final return-location ID.
- The module is loaded by the game page and has dedicated automated tests in Scene Lab CI. Run 50620476048 (run #140) completed successfully.
- No production location catalogue, map coordinates, route graph or new destination has been authored by this implementation. Existing scene data remains untouched. The World Registry is a system foundation, not a playable travel feature.


## Travel Manager foundation — 20 Dec 2026

Added js/scene/travel-manager.js as a scene-agnostic state machine over the dynamic World Registry and Scene Registry.

- Lifecycle phases: idle → approaching-scooter → selecting-destination → confirmed → departing → in-transit → dismounting → idle.
- Destination selection is queried dynamically from World Registry after Juan is mounted. No fixed destination list is embedded in the manager.
- Requires an outdoor source with explicitly authored scooter access and a valid ride card with a positive integer credit balance.
- Respects discovery/story flags and the reserved final return ride. Destination confirmation resolves the explicit target entry point and creates the shared left-edge departure/arrival plan.
- Cancel is available before confirmation and does not charge a credit. A credit is deducted exactly once when the caller reports that arrival and dismount are complete.
- Invalid phase transitions, inaccessible source locations, invalid cards, unavailable destinations and missing target entry points are rejected.
- Added tests/travel-manager.test.mjs, loaded the module from index.html and included the tests in Scene Lab CI. Run #141 (50620710784) passed.

Integration boundary: this is a tested orchestration foundation, not a playable travel feature. It does not render the illustrated navigation window, animate Juan/scooter, load/switch scenes, integrate Sergio's card into inventory or persist player state. The current playable code in index.html still uses a legacy Bedroom/El Pirata two-scene adapter. No world-location records, destination list or route edges have been populated.

Next: create the reusable illustrated mounted navigation selector, then wire it into a canonical runtime with actor animation and save-state integration. Scene Lab owns authored scooter placement, approach point and arrival anchors; no route is inferred.


## Mounted navigation selector foundation — 20 Dec 2026

Added reusable UI module `js/scene/patinete-navigation.js` and stylesheet `assets/css/patinete-navigation.css`, loaded by `index.html`.

- `MountedNavigation.open({sourceLocation,destinations,ridesRemaining})` builds the selector from supplied World Registry records. It contains no destination catalogue and does not invent labels or geography.
- Authored `map: {x,y}` coordinates are interpreted as normalized percentages from 0 to 100 and render as selectable markers. Destinations without valid in-range map coordinates remain selectable in the adjacent destination list; no map position is guessed.
- The UI displays current location and ride count when supplied, supports marker/list selection, confirm and cancel, and Escape-key cancellation. Confirmation passes only the selected destination ID to its host callback; the Travel Manager remains responsible for final validation and state transitions.
- The parchment/compass treatment is intentionally illustrative interface framing, not a geographic map. No roads, route lines, distances or landmarks are fabricated.
- Added `tests/patinete-navigation.test.mjs` for dynamic destination handling and map-coordinate fallback. Scene Lab CI run #146 (`50621189179`), job `156198998079`, passed with 47 tests and 0 failures. The component is loaded by the game page but is not yet invoked by the playable legacy runtime; no real routes are populated.

Next: run the complete CI suite, then connect the mounted selector to the Travel Manager from the canonical playable runtime once actor animation and player-state integration are ready.


## Runtime orchestration bridge foundation — 20 Dec 2026

- Added `js/scene/patinete-runtime-bridge.js`, a host-injected coordinator around the existing World Registry, Travel Manager and Mounted Navigation UI.
- The bridge sequences explicit host callbacks for scooter approach, mount completion, destination selection, ride-out, scene transition, arrival and dismount. It exposes the confirmed travel plan and destination to the host; it does not invent animation assets or scene-rendering behaviour.
- Ride credits remain committed by Travel Manager only after the host reports completed dismount. Cancelling mounted destination selection closes the navigation UI and consumes no credit.
- Added lifecycle, cancellation, callback-order and credit-commit regression tests. Loaded the bridge from `index.html` and added the new source/test to Scene Lab CI path filters and test command.
- Important limitation: this is orchestration infrastructure, not a playable travel implementation. The legacy canvas runtime still has no actor animation adapter, no canonical world-location records or route edges, no ride-card Game State/inventory adapter, and no persistent player travel state. No production scene or route data was changed.
- Next: migrate the playable runtime to canonical Scene Registry/World Registry and provide real actor animation, scene transition and save-state adapters. Do not enable USE PATINETE until Sergio's card state, source location, explicit connections and arrival anchors are authored.


## Scene Lab world-index automation foundation — 20 Dec 2026

- Added `js/scene/scene-world-index.js` to build the runtime `WorldRegistry` directly from canonical `SceneRegistry` data. A scene is included only when it has explicit `worldLocation` metadata (`id`, `name`, `environment`, and optional explicit `scooterAccess`/map coordinates).
- Cross-scene connections are derived only from authored `scene.exits` whose target scene also has explicit world-location metadata and whose `travelMode` and `targetEntryPointId` are present. The target entry point remains validated by `WorldRegistry`; no reciprocal connection, destination, map coordinate or scooter access is inferred.
- Added regression tests for explicit registration, explicit one-way links, unresolved targets and malformed metadata. CI now runs the new test.
- No scene metadata, scooter placement, route, arrival anchor, destination or player-facing runtime behaviour was added. Existing scene data therefore produces no new patinete routes. This is the automatic indexing layer, not playable travel.
- Next: add/confirm Scene Lab authoring fields for world-location metadata and scooter instance/access, then explicitly author approved destinations and connections. Keep Outside Juan's Garden draft and Sergio's card-return location unconnected until approved.


## Scene Lab travel authoring controls — 20 Dec 2026

- Added `js/scene/scene-travel-editor.js` and integrated it into `scene-lab.html`. Scene Lab now exposes per-scene world-location ID/name, indoor/outdoor classification, optional world-map coordinates, scooter presence, scooter departure access, stable scooter object ID, scene position and player approach point.
- Scooter departure access is invalid unless the scene is outdoor and a physical scooter is explicitly present. A present scooter requires a stable ID plus finite position and approach coordinates. Map coordinates are authored on a 0–100 canvas; scene-local coordinates use the 960×540 scene space.
- Travel metadata is saved in browser-local draft storage and can be copied/exported as a `lsj-scene-travel-patch-v1` patch. It does not write canonical GitHub scene data, player saves or Cloudflare scene drafts. This is intentionally separate from the existing cloud exit draft API until that API is extended safely.
- Expanded Exit Editor with explicit discovery requirement and comma-separated story-flag requirements. Existing destination scene, target entry point, travel mode, directionality and availability fields remain intact. The World Registry builder consumes these fields.
- No location or scooter metadata was pre-filled for any scene; no routes were created or activated. CI covers the new editor validation tests.
- Next: safely extend the Cloudflare draft API to persist world-location/scooter metadata alongside exits without dropping existing draft fields, then add a review/import path into canonical scene data. Only then author approved routes and anchors.


## Cloud scene draft travel metadata sync — 20 Dec 2026

- Extended the existing authenticated per-scene Cloudflare draft record to hold `exits`, `worldLocation` and `scooter` together under the existing scene key. Existing exit-only records remain readable; each PUT merges only the fields supplied and preserves the other stored fields.
- Added Worker validation for world-location IDs/names/environment, optional 0–100 map coordinates, scooter IDs and 960×540 placement/approach points. Scooter departure access is rejected unless the location is outdoor and a physical scooter is present.
- Added authenticated Cloud Save connect/restore/save controls to Scene Lab's World Location & Patinete panel. It uses the same Upload Manager password header and saves only travel metadata, leaving exits intact. Local browser drafts remain available and take precedence when already present.
- Added regression assertions for Worker merge semantics, validation and the travel editor cloud flow. No scene values, routes, scooter placements or canonical scene definitions were added.
- Cloudflare Worker source is updated in GitHub, but the Worker has NOT been deployed to Cloudflare production. The new cloud sync will become available only after the authorized Worker deployment.
- Follow-up: run Scene Lab CI, then deploy the Worker through the approved Cloudflare process and browser-test round-trip persistence for exits plus travel metadata.


## Patinete route-mode filtering — 20 Dec 2026

- Tightened `WorldRegistry.getAvailableDestinations()`: the mounted patinete selector now returns only explicitly authored `travelMode: "scooter"` connections. Authored walking exits remain physical scene transitions and can no longer leak into the scooter destination list.
- Tightened the one-credit guard in `TravelManager.start()`: the designated Sergio return location must be connected by an explicit scooter edge, not merely by any connection with the same destination ID.
- Added regression tests for mixed walk/scooter connections and a walking-only final-return connection.
- This is a correctness fix to the shared travel infrastructure. It does not create destinations, route edges, scooter placements, player card state or playable travel. Automated CI is pending for commit `63779ac`.


## Sergio ride-card return point — user-confirmed 20 Dec 2026

- Canonical return world location ID: `outside-juans-garden` (Outside Juan's Garden, street side of the garden gate).
- Exact arrival entry-point ID: `from-juans-garden`.
- This is the existing authored Outside Juan's Garden entry point at `(505, 500)`, facing `down`. Reuse it unchanged for Sergio's final return ride; do not create a second anchor or adjust its coordinates/facing.
- `TravelManager.start()` receives `returnLocationId: "outside-juans-garden"` for the card's final credit. The World Registry must expose an explicitly authored scooter connection to that location from any selectable source before the final ride can be offered. This decision does not invent or add route edges.


## Current implementation boundary — reconciled 20 Dec 2026

- Scene Lab CI #233 passed (84 tests) and GitHub Pages deployment #917 succeeded after El Pirata removal.
- The current canonical data has four scenes and one explicitly authored scooter, at Outside Juan's Garden. There is no authored scooter route graph yet.
- Sergio's final return location and exact arrival anchor are fixed as documented above. The remaining graph cannot be completed without another explicitly approved scooter departure location and its route/arrival metadata.
- The Travel Manager, World Registry, navigation UI and runtime bridge are tested infrastructure only. They are not wired into the Bedroom-only production runtime; no ride card is yet issued or persisted in player Game State.


## Patinete runtime bridge: dismount lifecycle — 20 Dec 2026

- Corrected the bridge so the destination arrival callback completes the ride-in/braking phase and then explicitly invokes the injected `onDismount` animation hook.
- The ride credit remains unchanged during ride-in and throughout the dismount animation. It is committed only when the dismount hook calls its completion callback, after which `onComplete` fires.
- The bridge now explicitly closes the mounted navigation UI when a destination is confirmed, as well as on cancellation/failure.
- Expanded bridge regression coverage for navigation closure, the separate dismount hook, and credit timing. This is still a host-injected orchestration layer; the playable runtime has not been wired to it and no new locations/routes/assets were created.


## Temporary same-location patinete test loop — 20 Dec 2026

- User approved using Outside Juan's Garden as both the temporary departure and arrival location until additional scenes are ready.
- Added one explicit, directed scooter self-connection to the existing outside-juans-garden world-location metadata. It targets the already-authored from-juans-garden entry point at (505, 500), facing down; no new coordinates, scooter placement, scene or reciprocal edge is invented.
- Extended the canonical world-index builder to ingest explicitly authored worldLocation.connections alongside existing scene exits. This keeps the test loop data-driven and validates its target entry point through the existing World Registry.
- The Travel Manager/bridge already supports same-scene plans: after ride-out completes it proceeds to arrival without reloading the scene. The host still needs to provide the actual animation callbacks and playable runtime wiring.
- This self-loop is a temporary QA route, not proof that USE PATINETE is playable. Do not activate it in the legacy Bedroom-only runtime, issue ride cards, or deploy the Worker as part of this metadata change.


## Opt-in patinete actor rendering — 20 Dec 2026
- The legacy canvas renderer now routes actor drawing through a small adapter. `walking` remains the default and invokes the previous walk drawing logic unchanged.
- A guarded `riding` mode advances the eight-frame patinete cycle and draws it using the current Juan actor's height scale and floor anchor. It is an integration seam only; the Travel Manager/runtime bridge does not yet switch the actor into this mode.
- Browser validation must happen in the canonical Outside Juan's Garden scene after a controlled runtime preview exists. Do not treat the renderer seam as a playable patinete feature.


## Two-screen Villena patinette interstitial — 20 Dec 2026

Approved presentation for every confirmed patinette journey:
1. Juan rides out of the source scene and exits left.
2. Transit screen 1: Villena old-town street with archway, flowered façades and bakery; Juan enters from the right and rides left, exiting left.
3. Transit screen 2: a distinct Villena plaza with shade trees, fountain and arcades; Juan enters from the left and rides right, exiting right.
4. The destination scene is revealed; Juan enters from the left, rides right to its authored arrival point, brakes and dismounts.

The two transit screens are non-interactive travel interstitials, not discoverable world locations, scooter destinations, or walkable scenes. They do not add route edges or alter the destination selector.

### Asset and bridge contract
- Transit 1: `assets/scenes/patinette-transit/LSJ_Patinette_Transit_01_Villena_Street.png`
- Transit 2: `assets/scenes/patinette-transit/LSJ_Patinette_Transit_02_Villena_Plaza.png`
- Both are 960×540, 256-colour backgrounds with no baked-in Juan sprite.
- `createTravelPlan()` carries the two ordered `transitStages` with entry/exit edges and travel directions.
- `PatineteRuntimeBridge` invokes the injected `onTransitScene` callback for each stage in order. Only after both callbacks complete does it continue to the destination scene transition (or same-scene arrival). The host renderer must animate Juan across each screen and call each stage's `complete()` only after Juan exits the appropriate edge.
- Runtime travel is still not enabled in the legacy playable game. This is orchestration support and authored artwork, not a claim that the full game sequence is browser-tested or playable.


## Temporary same-location development loop — 20 December 2026

Until additional scooter destinations have complete authored scenes and parking anchors, the only available development destination is the current location, Outside Juan's Garden. Its canonical scooter connection returns to the same world location through the dedicated `patinete-arrival` entry point at `(800,500)`, the authored approach position beside the parked scooter. The existing `from-juans-garden` entry point remains reserved for the physical garden-gate return and is not reused for scooter arrival. The travel plan uses two randomly selected transit scenery plates, skips a redundant same-scene reload, then brings Juan in from the left toward the scooter approach anchor.

Mounting and dismounting are direct sprite-state switches between walking Juan and riding Juan. No boarding or dismounting animation is required or to be authored. This same-location loop is for integration and QA only; it does not activate `USE PATINETE` in the legacy playable runtime. The ride-card/inventory gate, host rendering adapters and browser QA remain separate prerequisites.


## Transit-stage actor rendering correction — 20 December 2026

The isolated complete-flow preview now renders Juan's canonical eight-frame ride animation while the bridge is in the `transit` phase. The prior renderer allowlist covered mounted, departure, legacy street/plaza labels and arrival, but omitted the actual `transit` phase emitted by the bridge callback. This caused the two selected transit backgrounds to play without a visible rider. The phase guard now includes `transit`; the active stage still determines the authored direction and entry edge. Departure and left-to-right destination arrival are unchanged. The walking sprite remains at 100%; the riding animation remains at 140%.

A regression assertion covers the transit render phase and callback. Pages deployment run #1140 succeeded. Visual browser QA of both transit screens is still pending. This change is preview-only and does not connect the bridge to the legacy playable runtime or activate `USE PATINETTE`.


## Sergio's first quest: 25-ride patinete card

- **Authored story beat:** Juan asks Sergio for a rental access card. Sergio explains his new citywide electric patinete business through several optional smalltalk branches. He agrees to provide a card, but asks for something fresh, sweet and juicy. The clue should lead the player to the bowl of oranges in Juan's Living Room without naming the orange or its location.
- **Trade:** GIVE Orange to Sergio consumes one orange and issues a ride card with 25 credits. Giving the orange before the player asks for a card also completes the trade, so dialogue order cannot soft-lock the quest. Other inventory items are politely refused.
- **After trade:** Sergio completes the exchange, then walks away and is no longer a conversation target in Outside Juan's Garden. The parked scooter remains in place. USE PATINETE is gated by possession of Sergio's valid card.
- **Credits:** each completed scooter journey costs one credit, committed only after the ride and dismount complete. Cancelling destination selection consumes none. At 1 credit only the authored return location where Sergio issued the card is selectable. The 25th ride completes that return; the card then has 0 credits and is invalid.
- **Persistence:** orange consumption, one-time card issuance, Sergio's departure and remaining credits must persist through save/load and scene re-entry. Never duplicate the card or trade.
- **Implementation boundary:** narrative and intended state transitions are authored. The existing Living Room pickup uses display item name `Orange`, but its canonical inventory ID and GIVE adapter must be verified before wiring. Existing Travel Manager/Runtime Bridge are infrastructure only; the playable runtime still needs the inventory/card adapter, scooter-use gate and persistent state integration. Do not claim the quest is playable until these are implemented and tested.


## Runtime implementation checkpoint — Sergio card quest (21 Dec 2026)

- Main game `index.html` now opens a multi-choice Sergio conversation with repeatable smalltalk branches and the fruit clue.
- Selecting Orange in inventory and clicking Sergio performs the one-time trade: removes `Orange`, adds `Patinete card`, stores `sergioCardIssued`, `sergioDeparted` and `patineteCredits=25` in the existing gameplay state/save snapshot, and triggers Sergio's walk-off.
- The inventory currently displays the card as a text-labelled `25 CREDITS` item; dedicated card artwork is not yet authored.
- `js/scene/runtime-scene-actors.js` now supports scripted walk-off and hidden actor state. Sergio remains hidden after save/load and scene re-entry when `sergioDeparted` is set.
- **Not yet implemented:** scooter `USE` gating, passing the persistent card object into Travel Manager, synchronizing remaining credits back into gameplay state and inventory display, reserved last-ride return enforcement in the live game, and final ride return/reappearance behavior. Existing Travel Manager infrastructure is not yet wired to this player quest.
- Validation workflows were queued for commit `1563041b7504b6045bed3ace9b179d55454054d0`; browser gameplay QA and user confirmation are still required.


## Player card state adapter — 21 Dec 2026

- Added `js/scene/patinete-player-state.js` as the single bridge between Sergio's inventory card + saved gameplay flags and the reusable Travel Manager card contract.
- A ride card is valid only when the inventory contains `Patinete card`, `sergioCardIssued` is true and `patineteCredits` is a positive integer.
- A travel session receives a detached card value. Only a completed trip can be committed back; the adapter rejects duplicate, skipped or fabricated decrements and persists the new count to player flags.
- Wired the adapter into the main runtime and added CI coverage for missing/invalid cards, exact one-credit commits and the zero-credit state.
- Commits: adapter `63b15cc6`, tests `a4d3de24`, main runtime `a0272c95`, CI `41e9f2a2`.
- This is the first production integration slice, not yet activation of scooter travel. The main runtime still needs the actual scooter hotspot action, approach/mount/departure/transit/arrival/dismount hooks, navigation callbacks and scene transition handling. Do not mark the full patinete system as live.


## Production patinete demo integration — 21 Dec 2026

- Added `js/scene/patinete-game-runtime.js` as the production host for the already-approved demo presentation. It uses canonical scene/world data, the existing ride animation frames, the same two randomly selected transit screens, 140% riding scale, destination selector and same-scene arrival.
- Wired `USE` on the authored `rental-patinete` hotspot in the main game. The feature starts only where canonical scene data explicitly provides a scooter and a connected world location.
- The runtime validates Sergio's actual inventory card and saved `patineteCredits`; it commits exactly one credit only after the ride lifecycle completes. With one credit left, the existing World Registry rule limits the player to the authored return connection. Cancel before destination confirmation uses no credit.
- The navigation overlay is layered over the playable scene. Main controls are locked while riding and restored on completion/cancel/error. Remaining credits are shown in the card's hover label; the artwork itself remains text-free in the inventory slot.
- The player-state adapter now accepts the final 1-to-0 credit decrement so the last ride can be recorded correctly.
- Automated source-level integration test added. Live browser QA, actual asset delivery confirmation, and successful deployment are not yet verified.


## Validation and deployment checkpoint — 21 Dec 2026

- Scene Lab validation passed on commit `b5740a9836712ce2fe4d212210c361f9ac88b7f7` (workflow run 468).
- GitHub Pages deployment completed successfully for the same commit (workflow run 1482).
- The two stale regression assertions encountered during integration were corrected: the actor timing test now uses the dedicated talk cadence/duration, and the Scene Lab sprite-path audit permits the dedicated Sergio inventory-card icon while continuing to reject hardcoded character sprite paths.
- The production patinete flow is deployed. In-game browser QA of asset loading, ride presentation, cancellation and credit persistence remains to be performed.

 
## Cervecería 101 service-area connection — 31 Dec 2026

- Added `cerveceria-101` as an explicitly scooter-enabled outdoor world location. The exterior scene's existing scooter parking coordinates and `patinete-arrival` entry anchor are reused; no scene geometry or placement was changed.
- Authored reciprocal scooter links between Cervecería 101, Ferri and Outside Juan's Garden. From each of these three outdoor scooter locations, the other two are graph destinations. Every link targets the destination scene's explicit `patinete-arrival` entry point and uses `requiresDiscovery: false`, matching the already-authored Ferri/Outside Garden links.
- The Cervecería interior remains indoor and scooter-disabled. Its existing exterior door connection remains a walking transition, not a scooter route.
- The graph connection does not bypass Sergio's ride-card requirement, ride-credit rules, discovery/story filters, or the single physical patinete rule.
- Validation added to `tests/scene-schema.test.mjs` for all three reciprocal destination lists and the indoor exclusion. Automated tests and deployment status must be checked after the commit; browser travel QA remains separate.


## One canonical scooter identity across outdoor scenes — 31 Dec 2026

- Every outdoor scene where the same physical rental patinete is parked must reference the stable object ID `rental-patinete`. Scene-local parking position and approach coordinates may differ, but a new venue must not invent a second scooter identity.
- Cervecería 101 Exterior had been authored with `scooter.id: "cerveceria-patinete"`. The scooter service network could list the location, but the ride runtime expects the shared rental patinete identity. This mismatch prevented mounting/starting a journey there.
- Corrected Cervecería 101 Exterior to use `rental-patinete`; added a schema regression assertion that all present scooter definitions share that ID. No placement, scene geometry, route or indoor scooter-access setting changed.


## Safe scooter dismount placement — 31 Dec 2026

- Scooter arrivals must not assume a fixed offset from the authored parking approach is walkable. The runtime now resolves the preferred dismount position through the destination scene's `SceneNavigator.findNearestWalkable` using Juan's 12 px collision radius.
- If that preferred point is blocked, the nearest safe walkable point is used; the destination arrival anchor is the fallback search origin. If no safe point exists, the runtime reports a clear arrival error rather than leaving Juan embedded in an obstacle.
- Earlier Cervecería notes about a scooter-bollard collision polygon are superseded: the bollards have been removed from the scene artwork and must not remain as invisible collision geometry. The preferred dismount point (735,470) is expected to be walkable.


## Scooter arrival and dismount continuity — 31 Dec 2026

- Fixed the two-stage placement mismatch reported during Cervecería 101 scooter travel. The riding overlay previously stopped at the destination's left arrival anchor, then the dismount handler teleported Juan to a fixed offset beside the parked scooter. The normal gameplay completion callback then placed him again, causing a visible skip and allowing the blocked offset to override the earlier safe-placement fix.
- The arrival animation now travels across the destination scene to the collision-aware safe dismount point beside its parked scooter. The dismount overlay and normal gameplay player both use that same resolved point, calculated by the scene navigator with Juan's 12 px collision radius.
- The destination scene's authored scooter, approach point and entry point remain unchanged. The obsolete bollard collision polygon has since been removed; tests now assert the preferred dismount point is walkable. Added regression coverage for arrival target, shared dismount position and navigator injection.
- Browser QA is still required to confirm the visible arrival/dismount animation in the hosted game. No Cloudflare Worker production deployment was requested or performed.


## Cervecería scooter interaction identity — 31 Dec 2026

- Fixed the visible scooter interaction at Cervecería 101 Exterior. Its scene object and hotspot had the local ID `cerveceria-patinete`, while the production USE handler starts the patinete runtime only for the canonical `rental-patinete` ID. The scooter was visible and authored correctly, but USE never entered the mount/travel flow.
- Both the Cervecería scooter scene object and hotspot now use `rental-patinete`, matching the scene scooter record and the shared world scooter identity. The hotspot retains LOOK and USE and its existing bounds/approach points are unchanged.
- Added regression assertions that the scooter record, scene object and USE hotspot share the canonical ID. Browser QA still required; no Cloudflare Worker production deployment was requested or performed.


## Cervecería scooter boarding path — 31 Dec 2026

- The earlier canonical-ID fix was not sufficient: the generic hotspot interaction planner attempted to walk Juan to a scooter approach point before the patinete runtime started. The runtime then independently animated Juan to the same point using a straight line. At Cervecería 101, the bollard obstacle separates the arrival side from the authored scooter approach, so the generic approach could be rejected and a straight-line overlay would not respect the scene's walkable corridor.
- USE on the canonical rental-patinete now starts the patinete runtime directly. The runtime obtains a collision-aware route from the active SceneNavigator for both the walk to the authored scooter approach and the final movement to the scooter parking position.
- Added regression coverage for the direct USE handoff and walkable routes from the Cervecería arrival entry to approach and from approach to parked scooter. Scooter, parking, approach and bollard coordinates remain unchanged.
- Automated checks and hosted browser QA are required before considering the mount flow verified. No Cloudflare Worker production deployment was requested or performed.


## Cervecería 101 obsolete bollard collision removal — 31 Dec 2026

- User confirmed the scooter bollards had already been removed from the Cervecería 101 exterior artwork. The canonical scene data still contained an invisible collision polygon named `cerveceria-right-scooter-bollards`, which did not match the current artwork.
- Removed only that obsolete collision polygon. The building/wall and left planter collision geometry, scooter placement, approach point, hotspot and walkable floor remain unchanged.
- Updated navigation regression coverage to assert that no bollard collision polygon remains and that the preferred scooter dismount position (735,470) is walkable for Juan's 12 px collision radius.
- The scooter-specific USE bypass and navigator-based boarding path remain in place. Browser QA and current workflow results must be checked before calling the hosted fix complete.


## Destination asset preloading during scooter transit — 31 Dec 2026

- Previously, `PatineteGameRuntime.transitionToDestination()` began loading the destination background and Reyes sprite only after all transit stages had completed. This could leave the transition feeling like it returned to a loading/departure state before the destination appeared.
- `PatineteRuntimeBridge.runTransitStage()` now passes the selected destination through each transit-stage callback. `PatineteGameRuntime.transit()` starts a shared destination preload while the transit animation is playing. The preload covers destination background and enabled Reyes idle sprite, plus destination rider scale metadata.
- `transitionToDestination()` awaits and reuses that same preload result instead of creating/loading destination assets at the end of transit. The active transit animation continues while network/image loading happens; only the final scene switch waits for completion. If there are no transit stages, transition fallback starts the preload there.
- Regression test verifies destination propagation into transit, preload start during transit, and reuse at transition. Browser timing/performance QA remains required.


## Exclude current location from City Rides destinations — 31 Dec 2026

- Outside Juan's Garden retained a same-location scooter connection for its original test-loop behaviour. `WorldRegistry.getAvailableDestinations()` previously returned that self-link as a destination, so City Rides listed the place Juan was already standing.
- Available scooter destinations now reject any connection whose target ID equals the source location ID, while preserving all links to other locations and the designated return-location rule.
- Added regression test with a self-link plus a real destination, asserting only the other location is returned.

## Future Cervecería 101 nighttime scene — same map location — 2 Jan 2027

- Following Leo's daytime terrace line about the party tonight, the story will later make a nighttime Cervecería 101 scene available.
- The nighttime scene is a different scene at the **same physical venue/location**, represented by the existing Cervecería 101 location on the scooter map. Do not add a second pin or treat it as another destination.
- This is documentation/planning only. No nighttime scene, time-of-day switching, map behavior, destination unlock, scene assets or runtime logic is to be implemented now. The exact scene ID and transition rules are intentionally undecided.
