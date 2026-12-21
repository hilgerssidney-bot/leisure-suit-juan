# Scene Lab and Game Runtime — shared scene architecture

Status: approved architecture decision; implementation not yet complete.
Decision date: 2026-12-19.
Repository: `hilgerssidney-bot/leisure-suit-juan`, branch `main`.

## Authority

Scene Lab is the authoritative scene editor and scene-definition source. Game Runtime consumes the same canonical scene data. There must not be separate manually maintained Scene Lab and Game Runtime definitions for scene content.

## Ownership boundaries

### Canonical scene definition

The scene definition owns authored, scene-specific content:

- Scene identity, dimensions, background and visual layers.
- Scene objects, hotspot geometry, hit-test priority and object anchors.
- Supported interaction verbs and authored scene responses/action identifiers.
- Visual object states and their overlay/layer assets.
- Scene animation definitions and timing/configuration.
- Walkable polygons, obstacle polygons, entry points and approach points.
- Depth scale, render layers and foreground occlusion configuration.
- Scene-specific actor placement, spawn, roaming and sprite configuration.

### Game Runtime

The runtime owns generic game systems and execution: input, rendering, navigation execution, animation playback, dialogue presentation, inventory system, save/load and puzzle progression. It reads scene-authored content from the canonical scene definition.

### Game State

Player progress is separate from authored scene data. Examples include whether a drawer is open, a key has been collected, a door is unlocked, or a puzzle is solved. Runtime supplies this state to the shared scene renderer/interactor. Scene definitions must not be mutated to store a player's progress.

### Scene Lab test state

Scene Lab may select scenes, reset a test scene and simulate object/puzzle states. That state is test-only and isolated from player saves. Scene Lab must not write to the production player save namespace.

## Current implementation inventory (main, 2026-12-19)

- `data/scenes/scenes.js` is loaded by both `scene-lab.html` and `index.html`.
- `js/scene/scene-registry.js` validates and registers scene definitions.
- `js/scene/navigation.js` supplies shared polygon-based A* navigation.
- Current scene data includes two scenes, background paths, geometry, actor configurations, entry points, limited object definitions, depth information and some bedroom state asset paths.
- `scene-lab.html` now adapts both scenes' canonical `hotspots` records into the existing interaction renderer; geometry, region bounds, LOOK text, verbs and authored approach points come from `data/scenes/scenes.js`.
- Scene Lab retains only small action adapters for existing door transitions, bedside-drawer behaviour and the barman dialogue entry point. Bóbi/Nigel actor-specific hit testing and interactions remain intact.
- `index.html` has its own separate hardcoded hotspot array and independent scene interaction/rendering logic.
- Scene Lab's static hotspot source is now canonical. Game Runtime still has a separate hardcoded hotspot array, so the full authority migration is not complete.

## Migration order

1. Expand and validate the shared schema without breaking current consumers.
2. Migrate all SC01 Bedroom objects, hotspot regions, verbs, responses/action identifiers, states and visual layers into canonical scene data.
3. Refactor Scene Lab to consume that data and keep test state isolated.
4. Refactor Game Runtime to consume the same data and keep player Game State separate.
5. Regression-test El Pirata and existing inventory, puzzle, transition, actor and navigation behaviour.
6. Run automated tests and browser QA. User visual approval remains required before scene approval.

## Migration safeguards

- SC01 Juan's Bedroom is the first migration target.
- El Pirata is a compatibility regression scene; do not redesign it as part of this migration.
- Preserve approved assets and current behaviour unless a specific defect requires a targeted correction.
- Do not delete legacy hardcoded definitions until both environments consume the shared replacement and parity/regression checks pass.
- A successful commit/build is not proof of deployment or visual approval.

## Implementation checkpoint — 2026-12-19

The first shared-schema slice is committed:

- Canonical hotspot records now exist for both scenes (Bedroom 13, El Pirata 12), with stable IDs, bounds, LOOK responses, verbs and optional state/action/approach metadata.
- Registry validation checks hotspot uniqueness, geometry, LOOK responses, supported verbs, approach points and state shape.
- Tests are authored in `tests/scene-schema.test.mjs`; they have not yet been executed.
- Legacy hotspot arrays remain in both `scene-lab.html` and `index.html`. This is intentional until consumer migration and regression tests are complete.



## Scene Lab consumer migration — 19 Dec 2026

- `scene-lab.html` no longer declares a duplicate static hotspot array. It builds its two scene hotspot lists from `LSJSceneData` via `createSceneLabHotspots`.
- Canonical bounds and regions are adapted to the renderer's rectangle shape; canonical LOOK text, verbs and approach points are consumed by hit testing, hover labels, context menus and interaction routing.
- Existing action outcomes are retained through small ID-based adapters; Bóbi/Nigel actor hit testing and dialogue remain separate character interactions.
- Scene Lab reset/test state remains in-memory only and does not touch player saves. Scene Lab now uses a separate, dedicated browser-local storage key (`lsj-scene-exit-drafts-v1`) solely for authored exit drafts; this is not player Game State and is not the test-state namespace.
- Added `tests/scene-lab-hotspot-consumer.test.mjs` and `.github/workflows/validate-scene-lab.yml`. GitHub Actions validation succeeded in run #2 (`50546757861`), including the scene schema and Scene Lab consumer tests.
- Commits: `bbb3d39eb3800d12a2ba1bbd7bc2b06a2cef4273`, `d5cec0f996b9a4a91ce9403e0110f9b4bbb94100`, `72d902258b4068bf885ab550255296075ab9cbcb`, `c6fbf9ec613a0bf6615e50160907bd01aa474177`, `6dd8dc841181e60b9e804ab716e942b6e2be227f`, `f3d02cfe9ccd9ca807cec86237101cd6b9fb291a`.
- Not yet verified: browser behaviour, live deployment, and regression parity. Game Runtime still requires migration.

## Exit authoring draft persistence and export — 20 Dec 2026

- Scene Lab stores exit-authoring drafts separately per scene in a dedicated browser-local key. This is not player Game State and does not mutate canonical scene definitions.
- Drafts restore when the same browser profile reopens Scene Lab. They do not sync across devices or browser profiles.
- The editor offers **COPY PROJECT PATCH** for one-click clipboard export and **DOWNLOAD BACKUP** as a fallback. The patch contains only the selected scene ID and its exit array.
- A copied/downloaded patch is not itself a GitHub publish. Canonical scene data changes only after review and a separate GitHub commit. Direct in-page GitHub publishing would require a separately authenticated integration and must not expose credentials in client code.


## Read-only export of all Cloudflare scene drafts — 20 Dec 2026

- Scene Lab's Character Scale panel includes **EXPORT ALL CLOUD DRAFTS**.
- The export reads both exit drafts (`/__updates/api/scenes/<sceneId>`) and scale drafts (`/__updates/api/scales/<sceneId>`) from Cloudflare for every scene in `LSJSceneData`, including draft scenes such as El Pirata.
- The export is read-only. It downloads one JSON file with per-scene exits, actor/NPC scaling multipliers and source timestamps. Missing cloud drafts are represented as `null`; they are not replaced with canonical values.
- The Upload Manager password is entered in the existing scale panel and is used only for the browser requests. It is not embedded in source or included in the export.
- Export is a backup/transfer step, not a publish. Review and merge into `data/scenes/scenes.js` is still required before GitHub publication.


## Reviewed Cloudflare scene draft publishing — 20 Dec 2026

- Scene Lab's all-scene export is read-only and retrieves per-scene exits and scaling from Cloudflare ASSET_STORE.
- A reviewed export dated `2026-12-20T13:10:58.283Z` was merged into canonical `data/scenes/scenes.js`.
- Exit data was imported for Bedroom, Living Room, Juan's Garden and Outside Juan's Garden. All destination scene IDs resolve to active catalog entries and all target entry points exist.
- Scaling multipliers were imported only where the export contained a cloud draft. A missing scaling draft means preserve canonical values, not reset them.
- El Pirata remains draft and has no exported exits/scaling. Empty availability strings are preserved verbatim.
- The cloud draft records are not deleted by canonical publishing. The GitHub commit is the reviewed canonical snapshot; subsequent cloud edits require a fresh export and review.
- This is authoring-data publication only. It does not imply the legacy playable runtime has gained these scene transitions.

## Isolated Scene Lab connection tester — 20 Dec 2026

- Added `js/scene/scene-connection-tester.js` and integrated it only into `scene-lab.html`.
- The tester reads registered canonical scene definitions, lists authored exits, resolves each destination and target entry point, and reports the arrival coordinates/facing. It also runs registry-wide connection validation.
- This is a read-only preview. It does not change the active scene, player state, saves, `index.html`, or the existing game runtime. Existing Bedroom/El Pirata gameplay adapters remain untouched.
- Added `tests/scene-connection-tester.test.mjs` for canonical destination/arrival resolution and runtime isolation. Browser QA remains required.


## Scene Lab transition simulator — 20 Dec 2026

- Extended the read-only connection checker with a Scene Lab-only transition test: load the selected source scene, check its authored exit, then travel through that exit to the destination's exact `targetEntryPointId`.
- The simulator uses the existing Scene Lab reset/render path and resets only temporary test state. It does not touch the playable game runtime, player saves, Cloudflare drafts or canonical scene definitions.
- Arrival uses the selected entry point's authored x/y/facing, not the destination's default first entry point. Destinations unavailable in the Scene Lab scene catalog are rejected.
- This tests the authored route and visible destination arrival, not a clickable in-scene door trigger or production gameplay transition.

## Door-aware Scene Lab transition testing — 20 Dec 2026

- The Scene Lab Connection Tester now keeps a temporary in-memory travel history. When an exit has exactly one authored reverse exit in the destination scene, Juan arrives beside that destination-side doorway rather than at the generic scene entry point.
- The tester resolves the nearest walkable point outside the doorway rectangle using the destination scene's canonical walkable and obstacle polygons. Juan faces toward the doorway.
- Returning to the previous scene restores Juan beside the exact exit rectangle he originally left. The history is a stack, so multi-scene backtracking restores each doorway in order.
- If there is no unique reverse exit, the tester uses the authored target entry point rather than guessing which door is intended. This fallback is reported in the tester.
- Arrival history exists only in the Scene Lab tester instance. It does not modify canonical scene definitions, Cloudflare drafts, player saves, or the playable game runtime.

## Collapsible Scene Lab tools — 20 Dec 2026

- The Exit Editor, Character Scale, World Location & Patinete editor, and Connection Tester are each wrapped in their own native `<details>` accordion with an accessible summary.
- All four tool panels start collapsed so the scene canvas and core game controls remain the visual focus. Opening a panel preserves its existing DOM IDs, editor state, event handlers, autosave behavior, and cloud-sync behavior.
- Scene selection and reset controls remain visible in the compact top toolbar. The accordion layout is presentation-only and does not change game runtime behavior or scene data.
- Regression coverage verifies all four wrappers and the accordion structure.

## Scene toolbar placement — 20 Dec 2026

- The scene selector/reset toolbar is moved out of the page header and placed immediately after the scene canvas.
- The four collapsible authoring tools remain after that toolbar, keeping the order: scene view → scene toolbar → tool accordions.
- This is a Scene Lab layout-only change; game controls, scene behavior, editor state, and save data are unchanged.

## Game toolbar and accordion order — 20 Dec 2026

- Clarification: the toolbar requested directly below the scene is the actual game control panel containing verbs (PICK UP, LOOK, WALK, TALK, USE, etc.) and inventory, not the Scene Lab scene-selector/reset strip.
- DOM order is now scene canvas → game controls (verbs and inventory) → status/dialogue panel → four collapsed authoring accordions.
- The Scene Lab scene selector/reset strip remains in its existing top utility position.
- This is layout-only; game interactions, status behavior, scene data, and editor functionality are unchanged.


## Runtime canonical hotspot geometry — 21 Dec 2026

- Game Runtime now delegates hotspot hit selection to `LSJRuntimeHotspotAdapter.hitTest()`, rather than maintaining its own inline rectangle filter.
- The adapter respects canonical hotspot `regions` when present, falling back to the authored bounding rectangle only when no sub-regions exist. This fixes the shutter hotspot intercepting clicks across the empty centre of its broad bounding box, while preserving smallest-target-first overlap priority.
- Actor hit testing and the conditional brass-key pickup remain separate runtime layers; this slice changes only static scene-hotspot geometry selection.
- Regression tests cover both shutter sub-regions, the window area between them, empty-space misses and nested hotspot priority. GitHub Actions validation and deployment are pending; no browser QA is claimed.
- Commits: `43b7404` (adapter), `2fcaa8e` (runtime consumer), `4b4b60c` (tests).


### Validation follow-up — 21 Dec 2026

- First validation run #367 exposed two test assertion issues, not a runtime syntax failure: the new miss-test coordinate was actually inside the Bedroom chair hotspot, and an existing VM cross-realm fixture comparison in the scene-schema suite used strict deep equality on foreign-realm objects.
- Corrected the miss coordinate to an actual off-scene point and normalized the fixture object through JSON before comparison. The adapter's region-selection logic itself passed the targeted shutter/window assertions before the miss assertion.
- Run #368 was still validating the earlier test commit and therefore did not include both final test corrections. The latest correction commit is 7f136c9b20a1f8a296f77f2c89a446ee6e9fed7d; a fresh green CI run is still required. Deployment run #1269 was cancelled during the rapid commit sequence.


### Final CI result — 21 Dec 2026

- Latest corrected source/test commit 7f136c9b20a1f8a296f77f2c89a446ee6e9fed7d passed Scene Lab validation run #370. The full workflow command completed successfully.
- Deployment run #1275 was cancelled during the rapid commit sequence. No live deployment or browser QA is claimed.


## Runtime canonical approach-point migration — 21 Dec 2026

- Game Runtime no longer chooses interaction destinations through object-name branches such as Bedroom door, Window, Dresser, Menu board or Counter.
- LSJRuntimeHotspotAdapter.approachPoints() now resolves authored interactionPoints or canonical hotspot/pickup approach points first. Only when a scene object has no authored points does it use a generic candidate set derived from that object's bounds.
- The Bedroom Brass Key pickup now owns its approach points in data/scenes/scenes.js; its hit target, placement and approach data therefore travel together.
- Actor-specific approach points remain authored on the actor hit result and continue to take precedence.
- Added adapter tests for canonical points, pickup points, generic bounds fallback and missing bounds. Updated the scene-schema pickup assertion.
- Validation run #375 passed for commit ad72254da75748a1229863bc2d05319299d0e21a. Deployment run #1287 was triggered; hosted browser QA is still separate.
- This removes name-based approach routing, but does not yet complete migration of action outcomes, puzzle rules, or all runtime scene transitions.


## Runtime canonical action and inventory-transition migration — 21 Dec 2026

- Added `js/scene/runtime-scene-action-adapter.js`. Game Runtime now resolves hotspot action IDs against each canonical scene's `actions` definitions for OPEN, CLOSE, USE, PULL and PUSH.
- Bedroom object-state actions no longer branch on `scene===0` or hardcoded state-key/name lists. The shared adapter resolves the hotspot's canonical state key, including the Living Room `bookcaseCabinetOpen` legacy alias.
- The Bedroom drawer's specific open/already-open dialogue, the locked bedroom door, and the door push response are authored as scene action definitions.
- Inventory combinations now use canonical hotspot `itemActions`. The Brass key maps to `bedroom-door-transition`, whose definition names the destination scene ID and target entry-point ID. Runtime resolves that entry point by ID; the old `'Brass key|Bedroom door'` name-pair and fixed scene index transition were removed.
- Runtime hotspot adaptation carries `itemActions`. Scene Registry validation now rejects undeclared action IDs, invalid action definitions and undeclared item-action references.
- Added regression coverage for state changes, locked-door behavior, action message preservation, item matching, destination/entry-point resolution and action schema validation.
- Scene Lab validation run #390 passed: 153 tests, 153 passed, 0 failed. GitHub Pages deployment run #1315 succeeded for commit `40df72fee597362b25b079b0501cc5f07523738e`.
- This migrates the playable runtime's action execution. Scene Lab still has its own preview interaction handlers; shared execution between the preview and playable runtime remains a follow-up. No live browser interaction QA is claimed.


## Shared Scene Lab and Game Runtime action execution — 21 Dec 2026

- Scene Lab now loads the same `runtime-scene-action-adapter.js` as Game Runtime and dispatches canonical hotspot action IDs through it.
- Scene Lab bridges its isolated preview flags to canonical object-state keys, including the Living Room bookcase state alias. The preview remains isolated from player save storage.
- Scene Lab now carries canonical `itemActions` into its hotspot objects and uses the same Brass key transition action as Game Runtime. Both resolve the destination scene and entry point by stable IDs.
- Removed Scene Lab's legacy bedside-drawer and bedroom-door `hit.use` callbacks and its name-based OPEN/CLOSE state mapping. The Bedroom door no longer has a hardcoded preview-only transition position.
- Scene Lab now places Bóbi and Nigel at the destination scene's authored spawns after the canonical transition.
- Validation run #397 passed: 154 tests, 154 passed, 0 failed. GitHub Pages deployment run #1325 succeeded for commit `83ac1a0c62be906e6e570734683095e9d129dbfa`.
- Browser-based interaction QA remains outstanding. The shared action definitions and automated coverage are in place, but the Bedroom puzzle and Living Room cupboard still need visual/manual testing in the deployed pages.


## Shared canonical LOOK and PICK UP execution — 21 Dec 2026

- Scene-authored hotspot lookState metadata supplies state-dependent LOOK suffixes through the shared action adapter. Bedroom furniture and the Living Room cupboard no longer need per-consumer name-to-state lookup tables.
- Character LOOK descriptions are authored on canonical character interaction records and consumed by the actor hit results in Game Runtime and Scene Lab.
- Pickup definitions identify their action IDs and availability conditions. The Brass Key is visible only while its drawer is open and before it has been collected; its inventory, score and puzzle flags are applied by the shared pickup action.
- The Living Room orange bowl pickup and Garden flowerpot pickup refusal are canonical actions. Bedside furniture pickup feedback is authored as an action rather than branching on display names.
- Scene Registry validates pickup action references, pickup geometry and state references. Automated tests cover pickup idempotency, state availability and state-aware LOOK descriptions.
- Scene Lab also uses the shared hotspot adapter for authored approach points and actor routing. Browser interaction QA remains required; no visual/manual approval is implied.
