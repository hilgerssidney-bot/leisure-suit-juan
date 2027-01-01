## 2026-12-27 — Ferri scooter arrival mapped to entrance threshold

- User reported Juan dismounting at Ferri, walking past the entrance, then transitioning to the interior.
- Source audit found a hardcoded automatic walk target `(245,430)`, while the authored entrance exit bounds are `{x:175,y:140,width:130,height:225}`; the old target was 65px below the door's bottom edge.
- Changed runtime to derive the approach from the exit bounds: centre X and 22px outside the bottom threshold, currently `(240,387)`. The interior transition is queued only when a valid path exists.
- Aligned Ferri entrance object interaction and hotspot approach points to `(240,387)` and `(300,387)`.
- Regression tests cover the derived anchor, matching interaction points, walkability and complete route. Workflow #628 passed 212 tests, 0 failures.
- Commits: runtime `6a76430c`, scene data `6b237334`, tests `57fc7d03`, `177cdadf`, `8da79d67`.
- Pages deployment #1803 succeeded for the runtime and scene-data changes. No live visual browser test was performed; verify Juan's feet at the actual artwork threshold before marking visual QA complete.

## 2026-12-27 — Runtime published-scene startup synchronization gate

- Found a startup race: Game Runtime began accepting player input while published-scene GET requests and walkability-mask loads were still pending.
- Added a readiness gate so canvas clicks, context actions, scene interactions and save/load remain blocked until both load groups settle. Existing fallback behavior remains: unavailable published snapshots use canonical GitHub scene data; unavailable masks leave polygon navigation active.
- Routed the loading message through the GAME SYSTEM speaker/status path rather than Juan's dialogue presentation.
- Commits: runtime `e9a3d1f73172a71acc4e7319b68a830af2f26353`; regression test `95c8c82ef06887bdd3d43c3412c2ab09d68acbef`.
- GitHub Actions validation workflow #623 passed 210 tests, 0 failed. Pages deployment is checked independently. Cloudflare Worker Production deployment and live KV/runtime parity remain unverified.

## 2026-12-27 — Main repository, deployment and scene-sync audit

- Re-read the current project memory, handoff, open tasks, Scene Bible and NPC Bible; audited GitHub main, recent commits, Pages/validation workflows, Worker workflow, canonical scene definitions, Scene Lab publisher, Worker endpoints and Game Runtime reader.
- Latest main HEAD at audit start: `1eb25cff115f7b5fbc07e4e63c2d6ad8be0b20f2`. Pages workflow #1780 succeeded on that commit. Scene Lab validation workflow #617 passed 209/209 tests on `cbbc507f`.
- Confirmed in source: one Scene Lab `PUBLISH ALL SCENE CHANGES` action; debounced Cloudflare draft writes for exits/obstacles and scale; Worker validation and per-scene `lsj-gameplay-scene-v1` publication; public read-only published-scene GET; Game Runtime startup fetch/merge with canonical fallback.
- No Worker deployment run was found in the current Actions history. Production Worker deployment, live Cloudflare KV readback, end-to-end autosave/publish/runtime parity and live browser QA remain unverified. No claim of live synchronization is made.
- Confirmed Ferri Exterior and Interior are active in the machine-readable scene catalog and authored in canonical scene data. Current arrival route targets `(245,430)` before entering Interior; the user's report that Juan passes the entrance remains an open visual alignment task.
- Found and corrected documentation drift: the Markdown Scene Bible catalog omitted the two active Ferri scenes; Open Tasks now records the outstanding entrance QA; Project Memory and Chat Handoff now reflect the latest audited commit and deployment evidence.
- No gameplay source, Cloudflare data, assets or deployments were changed in this audit. Worker Production deployment still requires explicit user approval.

## Dialogue Manager verification update — 27 Dec 2026

- Validation workflow #529 passed after correcting the published response envelope in Game Runtime, Scene Lab and the Worker API test.
- GitHub Pages deployment #1621 succeeded. The Scene Lab visual editor is deployed to Pages.
- Cloudflare Worker production deployment has NOT yet been run. The repository's deploy-worker.yml is deliberately workflow_dispatch-only and requires deploy_production=true. Therefore the protected draft/publish API and runtime published-data endpoint are implemented and tested in source, but are not yet confirmed live on the Worker.
- Live browser QA remains outstanding. Do not ask the user to use Save Draft/Publish until the Worker deployment has succeeded and the API has been checked.
## Dialogue Manager automatic publishing — 27 Dec 2026

- Implemented protected Cloudflare KV draft and publish endpoints with schema validation.
- Replaced JSON textarea editor with visual node/response editing for Sergio and MariCarmen and line-list editing for Nigel/Bóbi.
- Game Runtime fetches published dialogue data automatically, with bundled canonical data as fallback.
- User workflow: LOAD LATEST → edit → SAVE DRAFT → PUBLISH TO GAME. No JSON export/import or Upload Manager file handling.
- Initial validation run #525 exposed a response envelope mismatch; fixed in runtime, Scene Lab and API test. Revalidation and deploy still pending at time of this log entry.

## Dialogue Manager implementation — 27 Dec 2026

- Added canonical shared dialogue file data/dialogue/dialogues.js; Game Runtime now consumes the extracted Sergio and MariCarmen definitions. Existing text/branch structure retained.
- Added Nigel/Bóbi LOOK and TALK one-liner pools and connected runtime line rotation without changing saved gameplay flags.
- Added initial Scene Lab Dialogue Manager accordion with NPC/type selection, JSON editing, validation, session-only apply and JSON export.
- Added shared-data tests and CI workflow coverage. Initial CI run found two failures: malformed regex assertions in the new test and a stale Bedroom exit expectation. Both were fixed; validation run #520 passed on commit 06e4cdb.
- Remaining: full node/choice CRUD interface, typed gameplay event schema and runtime adapter execution, structured conditions, test-play preview, protected Cloudflare draft persistence, canonical publish path and browser QA. No live QA claimed.

## Dialogue Manager scope update — 27 Dec 2026

- User confirmed that Nigel and Bóbi must be editable in the Dialogue Manager too. This supersedes the earlier excluded-from-manager wording.
- The doggies remain lightweight: editable LOOK/TALK one-liner pools, with add/edit/delete/reorder, but no branching trees, quest flags or multi-step conversations.
- Sergio and MariCarmen retain full branching conversation editing.
- Approved design direction: one Scene Lab manager on top of the existing dialogue engine, structured typed events, isolated test mode, protected Cloudflare drafts and explicit canonical GitHub export/review/publish.
- No implementation or runtime behaviour changed in this documentation pass.

## 2026-12-27 — Nigel and Bóbi dialogue scope

- User clarified Nigel and Bóbi only need a handful of short one-liners, not full conversations.
- Defined voice direction: Nigel dry/lazy/fussy; Bóbi playful/bouncy/goofy.
- Excluded branching trees, Dialogue Manager integration, quest flags and multi-step conversations for both.
- Updated NPC Bible and Open Tasks; no gameplay code changed.
- Commits: NPC Bible `41fc9c29`, Open Tasks `58552f3a`, Handoff pending this entry.

## 2026-12-20 — Patinete interaction, navigation and ride-card rules clarified

- User confirmed the exact interaction order: choose USE PATINETE; Juan walks to the scooter and plays the mount animation; only after he is mounted does a separate navigation window open, visually presented as the scooter's own navigation system.
- The player selects an available outdoor destination. Confirming the destination closes the window and starts Juan's ride-out; the destination scene loads only after he has fully exited the source frame. Juan rides into the destination, brakes and dismounts using the reverse of the mount animation, then returns to idle and normal input.
- Patinete travel is impossible without Sergio's valid ride card. Each completed journey costs one credit. The 25-credit card consists of 24 freely selectable rides and one reserved final return to the designated location where Sergio issued the card. With one credit remaining, only that return destination is selectable; completing it empties the card. Zero credits means no further travel.
- Cancelling the navigation window before confirming a destination does not consume a credit. The precise credit commit point for a completed journey, interrupted-transition handling and persistence remain implementation decisions.
- Updated `WORLD_TRAVEL_SYSTEM.md`, `CHAT_HANDOFF.md`, `PROJECT_MEMORY.md`, `OPEN_TASKS.md` and `PRODUCTION_RULEBOOK.md`. Documentation only: no code, animation assets, UI, tests, browser QA or deployment changed.

## 2026-12-19 — Project-wide asset directory and Dropbox ZIP handoff standard

- User asked to make the complete asset delivery procedure known across all project chats.
- Recorded the standard sequence: create a dedicated asset directory/package; validate names, paths, formats, dimensions, transparency/alpha where relevant and completeness; create an asset-only ZIP preserving project-relative paths; place it in Dropbox `/Leisure Suit Juan/Deliverables`; report the exact package and purpose; user imports through Upload Manager and explicitly confirms.
- Reaffirmed that source code stays in GitHub and never enters the Upload Manager ZIP.
- Individual-file handoff remains allowed when more appropriate; ZIP is the standard package route, not an absolute requirement.
- This entry documents the workflow only. No new asset directory, ZIP or Dropbox transfer was performed in this session.

# Leisure Suit Juan — Session Log

## 2026-12-27 — Conversation and Cloud Scene Draft audit

- Reviewed the current NPC dialogue code, canonical scene definitions, scene catalog, Cloudflare Worker draft endpoints, Scene Lab scale handling, exit adapter and project bibles.
- Found that only Sergio and MariCarmen currently have authored branching dialogue in the playable runtime. Bóbi and Nigel have short static TALK lines; other registered cast members do not yet have playable dialogue in this runtime.
- Reconciled stale NPC Bible implementation notes: Sergio's current card flow is connected in source to USE PATINETE and credit display; MariCarmen's Ring handover and short post-gift dialogue are implemented in source. Browser and save/load QA remain outstanding.
- Confirmed the Garden flowerpot currently only provides the LOOK clue and blocks PICK UP. No Crowbar use, pot-lifting, Ring reveal or Ring pickup logic exists in canonical scene data/game runtime yet.
- Confirmed a Bedroom locked-door bypass: the scene exit overlaps the door hotspot and generic exit handling transitions before the Brass-key-gated door action. Added a dedicated fix/regression task; did not alter gameplay code.
- Confirmed Cloudflare exit drafts and scale drafts are separate KV records and are not automatically applied to the playable game. Scene Lab loads scale drafts into its editor state; the game uses canonical GitHub scene data. Recorded the supplied export's scale differences against canonical scene depth.
- Updated `docs/NPC_BIBLE.md`, `docs/OPEN_TASKS.md` and `docs/CHAT_HANDOFF.md`. No gameplay code, Cloudflare data or deployment changed.
- Commits: NPC Bible `a021daeb`, structure cleanup `33d9371c`, Open Tasks `ed0079a8` and `46e13ac`, Handoff pending this entry.


Append-only chronology. New entries go at the top, below this instruction.

## 2026-12-27 — Puzzle & Plot Bible expanded from current project sources

- Re-read the current Puzzle & Plot Bible, Production Rulebook, Session Log, Open Tasks, NPC Bible, Scene Bible and World Travel System on GitHub main.
- Expanded the canonical ledger with PZ-003 Sergio's Orange-for-ride-card quest and its dialogue clue chain, reward, consumption, departure and persistence requirements; PZ-004 Bedroom Brass-key gate; SYS-001 approved world/patinete travel rules; cast continuity notes; and an inventory/state reference table.
- Retained PZ-001/PZ-002 and Garden conflict C-001. Current 27 Dec audit confirms the Garden flowerpot currently only has a LOOK clue and blocks PICK UP; there is no Crowbar use, pot-lifting, Ring reveal or Ring pickup logic in canonical scene data/runtime. Historical Ring-under-pot and current key-fob-under-pot records remain unresolved.
- The Bedroom Brass-key gate has a known hotspot/exit overlap bypass defect; it is not canon that the locked door can be bypassed. Acquisition chain and intended destination remain TBD.
- No gameplay source was changed. Documentation commits: expanded bible `e96ac26b3afaeb96c980289bdb7a4d68a5c42424`; project memory, handoff and this session log updated in follow-up commits.

## 2026-12-19 — Scene 1 bedroom base integration and interaction layout

- Located the exact Library asset `SC01_Juans_Bedroom_Base_v01_960x540.png` (960×540) and inspected it. It depicts the new Villena bedroom with the castle clearly visible through the open blue-shuttered window, bed on the left, dresser and wardrobe at centre/right, room door at far right, rug and chair in the foreground.
- Updated `scene-lab.html` to use the exact new base filename, corrected Juan's speaker portrait path, moved bedroom hotspots to the new composition, split the glass/window target from the two shutter panels, added bedside drawer/dresser drawer/wardrobe OPEN-CLOSE state handling, and calibrated approach points to the new floor plane.
- Updated `data/scenes/scenes.js` with the new walkable floor/rug polygon, furniture collision footprints, depth scale curve, and explicit state/map asset names.
- Added optional renderer hooks for the grayscale bump/lighting map, foreground occlusion map and six transparent full-scene state overlays. These files are referenced but are not yet present in the repository or confirmed in Production storage. Their absence means the corresponding visual state changes are not yet rendered.
- Revised approach points after checking the actor-radius samples against the new obstacle polygons. Static checks now pass for the start position and all authored interaction approach points.
- Commits: `81a1b5586d887544ad8f1651eacdb4ac8d7f9da9`, `bd0aef769cd712ea983e849aebe59264d4a7e017`, `5458ea1e7ce1f76f6ed28add109720948eb5e0f9`, `baa94c83a28371e855839ec78dade77bd6d90c04`, `e8599535bb14419e4ccb7116ef5320d5cc615af0`, `ff1423698ed7d0bc25a1ccb9246459807bd1b55`.
- No Production deployment or in-browser visual QA was performed in this work segment. Polygon route calibration is provisional until tested.


## 2026-12-19 — Scene Lab character scale and walk rendering correction

- User supplied Preview screenshots showing Juan's idle pose too large and no visible walk animation.
- Re-read current `scene-lab.html` on GitHub `main`. Found that the animation image was loaded and movement/frame state advanced, but the draw loop did not call `drawImage(actor, ...)`; therefore the walk GIF could never appear on the canvas.
- Also found the latest idle change had increased the rendered height relative to the prior renderer formula. Restored a shared character height formula, `460 * characterScale(y) * 0.81`, for idle and walk states.
- Committed the fix to `scene-lab.html`: `e862a612cf25863f8485f9cb471695ebb28578a6`.
- No live browser test has yet confirmed the corrected scale or animated GIF playback. Preview hard-refresh QA remains open; Production was not changed.

## 2026-12-19 — Juan idle/walk source package inspected

- User supplied `Juan-no-sunglasses-assets.zip` as a conversation attachment, allowing direct inspection of the exact archive.
- Confirmed contents: `juan-idle-front.png`, `juan-walk-01.png` through `juan-walk-06.png`, and `juan-walk.gif`.
- Verified PNG alpha transparency and dimensions: idle 295×816; walk frames 187–228×498–502. Animated GIF is 224×502 with six frames at 180 ms per frame.
- Visual contact sheet confirms the white suit, light-blue shirt, no sunglasses and complete visible feet.
- Re-listed Dropbox Deliverables. The matching ZIP filename is present at 1,672,709 bytes. No Upload Manager import or live asset replacement has been confirmed.
- Inspected current `scene-lab.html`: it loads the canonical idle PNG and walk GIF paths. The idle renderer still splits the image and needs adjustment for this full-body source.
- No code or binary files changed in this pass. Next: user imports the Dropbox ZIP through Upload Manager; then update and test the renderer in GitHub.

## 2026-12-19 — Continuity system established
- User requested a system so all project chats preserve handoffs and important information when a chat ends.
- User approved applying the system to all future chats in the project.
- Created a central project-memory approach: `PROJECT_MEMORY.md`, `SESSION_LOG.md`, `OPEN_TASKS.md`, plus the existing handoff and bibles.
- Re-read `docs/CHAT_HANDOFF.md`, `docs/PRODUCTION_RULEBOOK.md` and `docs/UPLOAD_MANAGER.md`.
- Confirmed the handoff and Upload Manager document contain stale Vercel-era status statements; rulebook section 35 supersedes the older section 32 hosting rule.
- User-provided screenshot shows a deployed Cloudflare Worker preview at `https://7f437993-leisure-suit-juan.hilgerssidney.workers.dev`, Upload Manager at `/__updates`, and Dropbox callback at `/__updates/api/dropbox/callback`.
- User has confirmed upload works. Dropbox redirect URI setup was presented in the screenshot; completion remains unconfirmed.
- Latest GitHub snapshot previously observed: commit `e4895be`; open PRs #5 and #6, with PR #3 also open. Recheck before relying on these statuses.
- No claim is made here that the Dropbox callback configuration or production deployment is complete.

## 2026-12-19 — Confirmed code and asset workflow

- User clarified the responsibility split: the assistant prepares and places the asset ZIP in Dropbox; the user imports the binary assets through the central Upload Manager.
- All source code and gameplay logic are edited directly by the assistant in GitHub. Code is never routed through Upload Manager and the user is not asked to upload code.
- Recorded this workflow in the handoff, Upload Manager documentation, project memory and active task list.
- No asset package was created or transferred in this documentation-only pass; no code or binary assets were changed.


## 2026-12-19 — Juan Preview asset application and idle renderer update

- User clarified the Upload Manager operation was performed in Preview. Screenshot confirms “Verwerking voltooid: 8 bestanden” for all eight `assets/juan-*` paths. Treat this as user-confirmed Preview import, not Production.
- Rechecked GitHub `main` source. Existing idle renderer split the new 295×816 full-body idle PNG using old 540px-era crop assumptions and applied a legacy tint filter.
- Updated `scene-lab.html` in commit `a24e8ad9e59d596d2c22e97a78c0f1efa3e792bb`: render the full idle PNG as a single transparent image, preserve left-facing flip, anchor feet at `(x,y)`, and use the 502px walk source-height basis for consistent idle/walk scale. Existing walk GIF path and scene/navigation code are unchanged.
- Source-level verification: fetched the committed file and confirmed the new renderer and canonical asset references. No browser/Preview visual QA or Production deployment has yet been confirmed.
- Next: user visually checks Preview after hard refresh; adjust scale/anchor only from observed evidence. Production remains unchanged pending approval.


## 19 Dec 2026 — Production-first migration
- User approved moving away from Preview-based development.
- Rebuilt central Upload Manager and Dropbox Worker routes against current `main` on `production-first-integration` and opened PR #7.
- No Production deployment or production secret/KV changes made.
- Automated validation and Cloudflare Production configuration verification remain pending.

## 2026-12-19 — Bóbi speaker portrait prepared and delivered

- User confirmed Bóbi needs his own portrait in the lower-left speaker panel whenever LOOK AT or TALK TO is used, remaining visible through the interaction/dialogue.
- Generated a standalone close-up portrait and exported a 225×145 PNG with RGBA alpha. Verified exact dimensions, RGBA mode and alpha range (0–255).
- Packaged only the intended binary asset at `assets/characters/bobi/bobi-speaker-portrait.png` in `Bobi-speaker-portrait-v1.zip`.
- Dropbox upload completed at `/Leisure Suit Juan/Deliverables/Bobi-speaker-portrait-v1.zip` (26,957 bytes).
- No GitHub source code or runtime assets were changed. User Upload Manager import is pending; Scene Lab speaker routing and Bóbi LOOK/TALK hotspot/dialogue implementation remain next.


## 2026-12-19 — Scene Lab canonical hotspot consumer

- Re-read the current GitHub project memory, handoff, rulebook, open tasks and Scene Lab architecture before editing.
- Refactored `scene-lab.html` to build both scene hotspot lists from canonical `LSJSceneData` instead of maintaining a duplicate static array. Canonical geometry/regions, LOOK text, verbs and approach points now feed Scene Lab hit-testing, hover labels, context menus and interaction routing.
- Preserved Bóbi/Nigel actor-specific interaction and existing bedside drawer, door transition and barman dialogue behaviour through small adapters.
- Removed Scene Lab browser storage access so test/reset state cannot read or write player saves.
- Added `tests/scene-lab-hotspot-consumer.test.mjs` and `.github/workflows/validate-scene-lab.yml`. Corrected the initial test assertions and fetched the final test file back from GitHub.
- Source commits: `bbb3d39`, `d5cec0f`, `72d9022`. Test/workflow commits: `c6fbf9e`, `6dd8dc8`, `f3d02cf`. Documentation commits: `16fe978`, `05dc358`, `037914a`, `7615c5b`.
- GitHub read-back checks confirmed the canonical consumer, no legacy static hotspot array, one scene registry/sceneIds declaration and no localStorage/sessionStorage references.
- GitHub Actions validation succeeded (run #2, `50546757861`), including the scene schema and Scene Lab consumer test command. No local execution, browser QA, production deployment or visual approval is claimed.
- Next: verify CI, browser-test Bedroom and El Pirata, then migrate Game Runtime to the same canonical hotspot data.


## 2026-12-20 — World Map & Patinete Travel System design

- User chose electric rental scooters/patinetes as the physical travel mechanism: one is present at every outdoor location; Juan selects a destination through scooter navigation; the current scene rolls out and the destination scene rolls in.
- User confirmed the world scope as Villena and El Morrón.
- Read current GitHub project memory, handoff, production rulebook, open tasks, Scene Lab architecture and canonical scene data before recording the design.
- Defined the player flow, ownership boundaries, World Registry contract, Scene Lab authoring responsibilities, Travel Manager, player Game State separation, initial scope, exclusions, acceptance criteria and implementation sequence in `docs/WORLD_TRAVEL_SYSTEM.md`.
- Created design document on `main`: commit `22442228dd7ef106d52fc334448fc5d891e46bd0`.
- Updated project memory, handoff, open tasks and rulebook to record the approved durable design.
- Design only. No source feature, map art, scooter asset, runtime UI, tests, browser QA or deployment has been implemented.
- Next: inventory actual canonical scene IDs and determine indoor/outdoor classification before defining map markers and route edges.


## 2026-12-20 — Patinete travel animation clarified

- User clarified the travel transition: Juan mounts the scooter, rides out of the current scene, then rides into the destination scene and dismounts. This is the reverse of a scene-only roll/slide transition.
- Updated the travel system design to make Juan and the scooter the visible transition: mount → ride out → destination handoff → ride in → brake → dismount → idle.
- Scene Lab must author the departure trajectory, destination entry edge/trajectory, braking/dismount point and final arrival facing/position. The destination scene must not appear before Juan has exited the source frame. Input remains locked until dismount completes.
- Reverse travel uses the corresponding opposite entry/direction setup.
- Documentation only; no animation assets, source code, tests, browser QA or deployment were created.


## 2026-12-20 — El Pirata scene inventory classification

- User confirmed canonical scene `el-pirata` (El Pirata bar) is an outdoor location for the world/travel system.
- Its electric rental scooter (*patinete eléctrico*) is to be placed at the terrace.
- Recorded the classification and placement requirement in the world travel design, project memory, handoff and open tasks. Scene Lab object/hotspot implementation is not yet done.
- Bedroom remains unclassified pending user confirmation; no route topology or destination was inferred.


## 2026-12-20 — Bedroom scene inventory classification

- User confirmed canonical scene `bedroom` (Villena bedroom) is an indoor location.
- No scooter is assigned to the Bedroom. Its physical exit destination and target entry point remain unassigned pending explicit authoring.
- The legacy Bedroom → El Pirata transition is not approved world connectivity.
- Current confirmed scene inventory: Bedroom = indoor; El Pirata = outdoor with scooter at terrace. Scooters are optional per outdoor scene; walking exits can connect scenes at left/right edges, and each exit is authored explicitly.
- Updated the world travel design, project memory, handoff and open tasks. No code, scene editor implementation or deployment was performed.

## 2026-12-20 — Juan's home in Villena scene inventory clarification

- User clarified that the three home locations are in Villena, not El Morrón.
- Recorded the planned home group as Bedroom (existing, indoor), Living Room (new, indoor) and Garden (new, outdoor).
- Interpreted “three locations in Villena” as the home/location grouping, not as classifying the garden as an indoor environment.
- No scene IDs, assets, hotspots, exits, entry anchors, route links or code changes were made.


## 2026-12-20 — Juan's Living Room Scene Lab integration

- Inspected current GitHub `main`, Scene Lab, scene schema, navigation, rulebook, handoff and scene asset workflow before implementation.
- Generated a clean living-room background plate without a baked interface, then built the SC02 v02 asset-only package at 960×540 with bump/normal, walkable, depth and hotspot-ID maps, annotated floorplan and manifest.
- Uploaded and verified `/Leisure Suit Juan/Deliverables/SC02_LivingRoom_assets_v02.zip` in Dropbox (1,057,266 bytes). Production Upload Manager import remains a user action.
- Added canonical `living-room` scene data with 13 hotspots, walkable/obstacle polygons, entry point, depth curve, and two local door hotspots. Bathroom and garden doors have no destination binding because those scenes and arrival anchors are not yet authored.
- Added Bóbi and Nigel as active roaming actors with existing sprite assets and scene-specific spawn points.
- Added the Living Room as Scene Lab's third selectable scene, background loading and bump image compositing, cache-busting and door feedback.
- Extended scene-schema tests to assert three scenes, Living Room map references, NPC configuration, walkable spawn points and a route toward the garden doors.
- Source commits: `a2653e22`, `51499f3c`, `8f52f7fb`, `a5169ec9`, `ff898568`, `d1ec2e34`.
- GitHub Actions Scene Lab validation passed (run `50593066061`, commit `d1ec2e34`). Pages deployment run `50593066065` was in progress at last check. No browser QA, user visual approval or Worker Production deployment is claimed.
- Next: verify Pages deployment; user imports the v02 ZIP through Production Upload Manager; then test Scene Lab visually and adjust the movement/hotspot geometry from observed results.

## 2026-12-20 — Living Room revised artwork integration

- User confirmed the revised Living Room assets were imported through the Production Upload Manager.
- Prepared a new 960×540 background composition with a full red sofa, no separate coffee table or armchair, open bookcase cupboard, visible father's lockbox, orange bowl and garden doors. Built an asset-only ZIP with seven PNGs at canonical assets/scenes/scene-02-living-room/ paths.
- Correction: the actual generated ZIP filename was SC02_LivingRoom_assets_v04.zip; the prior response incorrectly called it v05. The generated ZIP contained seven PNGs; its manifest was not included in the asset-only ZIP.
- Updated data/scenes/scenes.js to match the new composition, remove obsolete furniture geometry/hotspots, reposition actors and Juan's entry, add a behind-sofa corridor and Bedroom-door approach, and record the cupboard's initial open state.
- Updated tests/scene-schema.test.mjs with assertions for no coffee table/armchair/sideboard, open cupboard, orange/lockbox hotspots and navigation routes.
- Commits: 4bdcde9982e46e7eee33afcf010c0fc99de2a4d8 (scene data), a89282f2688f293136885cf95aad18ba8273a757 (tests).
- No browser test or Production code deployment has been completed. GitHub Actions validation and live asset serving must be verified next.

- Follow-up verification: Scene Lab validation run 50595206634 completed successfully; GitHub Pages deployment run 50595206613 completed successfully. The automated schema/navigation assertions passed. No browser visual QA or independent Cloudflare asset-store inspection is claimed.

## 2026-12-20 — Living Room bookcase cupboard animation

- Created a closed-cupboard overlay from the approved Living Room artwork. The 960×540 RGBA overlay is transparent outside the cabinet facade and covers the lockbox when applied.
- Built `SC02_Bookcase_Cabinet_Animation_v01.zip` containing only the canonical overlay path and uploaded it to Dropbox `/Leisure Suit Juan/Deliverables/`; exact filename and 49,646-byte size verified.
- Added canonical bookcase cabinet initial-open state and `closedAsset`; added OPEN/CLOSE verbs and state-aware LOOK feedback.
- Scene Lab loads the overlay and animates its opacity over 220 ms to transition between open and closed. This is a crossfade, not a frame-by-frame hinge swing.
- Added schema and Scene Lab regression assertions. Commits: `a41176a`, `2cdbea3`, `8b4c7c2`, `0842af4`.
- CI/Pages deployment and live browser QA remain to be verified. User must import the ZIP through Production Upload Manager.


## 2026-12-20 — Dynamic World Registry foundation

- User confirmed the destination list must remain adaptable as future scenes are added. Recorded the data-driven architecture in project memory and the travel-system documentation.
- Added js/scene/world-registry.js with dynamic location registration, explicit scene references, directed connections, target-entry validation, scooter eligibility validation and filtering by discovery, story flags and ride credits including the reserved final return ride.
- Added tests/world-registry.test.mjs and wired it into .github/workflows/validate-scene-lab.yml.
- Loaded the World Registry from index.html; corrected malformed external script tags around navigation and patinete travel so each script is independently loaded.
- Added handoff and open-task records. No scene definitions, route connections, destination records or map coordinates were invented or changed.
- CI: initial run #138 exposed a remaining cross-realm strict-array assertion; corrected it. Run #140 (50620476048) completed successfully with all steps passing.
- GitHub Pages deploy run 50620476101 was cancelled during subsequent commits. No Cloudflare production deployment or browser QA is claimed.
- Remaining: author explicit location/route data when approved, then implement the mounted navigation UI and Travel Manager runtime.


## 2026-12-20 — Scene-agnostic Travel Manager foundation

- Re-read the current game entry page and canonical scene definitions. The playable runtime in index.html still uses a legacy two-scene adapter; canonical World Registry has no populated location catalogue or approved route graph. No route or destination data was invented.
- Added js/scene/travel-manager.js: approach scooter, mounted destination selection, cancel, confirm, departure, in-transit, arrival/dismount and completion. It queries World Registry dynamically and resolves the authored destination entry point through Scene Registry.
- Enforces valid card/credits, authored scooter access, discovered/story-unlocked destinations, reserved final return destination, cancellation without charge and one credit deducted only after completed dismount.
- Added tests/travel-manager.test.mjs, loaded the module from index.html, and added the new module/test to Scene Lab CI. Corrected the workflow push path filter to include world-registry.js and world-registry.test.mjs.
- GitHub Actions Scene Lab run #141 (50620710784), job 156197492324, passed. No browser QA, playable UI integration, Cloudflare production deployment or actual travel animation integration is claimed.
- Next: build the mounted illustrated destination selector as a reusable UI component, then integrate its callbacks with the Travel Manager and eventual canonical runtime. Do not populate destination records or route edges until explicitly authored/approved.


### CI coverage correction — Travel Manager

- Post-run audit found that run #141 was triggered by the workflow change but its test command did not yet include tests/travel-manager.test.mjs, and the push path filters still omitted World Registry paths.
- Corrected both push path filters and the node --test command in .github/workflows/validate-scene-lab.yml (commit 9f73653337aea84e7f151122e21e8a0739478811).
- Run #142 (50620812097) failed on two cross-realm array assertions in tests/travel-manager.test.mjs. Changed those comparisons to stable string comparisons (commit 49a0e3b1478a2eeec615299dbc8ce1ec5d9a8917). Full Scene Lab CI run #143 (50620895826), job 156198066146, then completed successfully.


## 2026-12-20 — Mounted patinete navigation selector

- Re-read the current World Registry, Travel Manager, index.html and travel-system docs before implementation. The runtime remains a legacy Bedroom/El Pirata adapter; World Registry has no populated location records or approved route graph.
- Added reusable `js/scene/patinete-navigation.js` and `assets/css/patinete-navigation.css`, loaded by index.html. The UI receives dynamic source/destination data, renders authored map positions only, and keeps unpositioned destinations available in a list.
- Added marker/list selection, confirm, cancel and Escape cancellation. Confirm returns the selected destination ID to its host callback; Travel Manager remains responsible for validation and travel state.
- Visual style is parchment/compass adventure-game framing only. No fictional roads, landmarks, routes or map positions are introduced.
- Added `tests/patinete-navigation.test.mjs` and included it in the Scene Lab CI test command and push/pull-request path filters. Scene Lab CI run #146 (`50621189179`), job `156198998079`, completed successfully: 47 tests passed, 0 failed. The separate Deploy Leisure Suit Juan workflow run #707 was cancelled during subsequent commits; no production deployment is claimed.
- No route/location data, actor animation, player inventory/save integration or Cloudflare production deployment changed.


## 2026-12-20 — Canonical runtime hotspot geometry

- Verified the previous stable scene identity validation: Scene Lab CI run #153 (50622478998) passed. GitHub Pages deployment workflow #735 (50622479084) also passed. This is not evidence of a Cloudflare production deployment.
- Re-read current `index.html`, `data/scenes/scenes.js`, Scene Registry and CI workflow before changing the playable runtime.
- Added `js/scene/runtime-hotspot-adapter.js` with explicit mappings for four Bedroom targets and four El Pirata targets. Canonical bounds and LOOK descriptions now drive these mapped targets; authored approach points take precedence when available.
- Legacy decorative hotspots remain intact as fallback geometry. Custom `use()` and `talk()` functions remain attached to mapped runtime objects to avoid changing existing gameplay behavior.
- Loaded the adapter in `index.html`, built runtime hotspot views from the registered canonical scenes, and changed runtime hit-testing to use those views.
- Added `tests/runtime-hotspot-adapter.test.mjs` for geometry precedence, legacy fallback, handler preservation and invalid mapping rejection. Added both paths to Scene Lab CI filters and test command.
- Commits: adapter `3ae5840`; tests `879d235`; runtime wiring `1b5f8f0`; CI `e967300`.
- Current change is awaiting CI. Browser interaction QA and any deployment of this new change remain outstanding.


### Runtime hotspot migration expanded — 20 Dec 2026

- Expanded the adapter's explicit ID map: ten Bedroom targets and all twelve El Pirata targets now resolve to canonical Scene Registry hotspots. Remaining Bedroom legacy decorations are retained as fallback targets because no canonical equivalent exists.
- Expanded adapter tests to assert all mapped targets resolve. No interaction handlers, route graph or scene scope changed.
- Awaiting CI validation for this expansion; browser QA is still needed, particularly because canonical Bedroom geometry differs from the old hitboxes.


### CI regression repair — 20 Dec 2026

- CI run #156 failed in two places: an outdated adapter test still expected Bed to remain legacy-only after its canonical mapping was added, and Garden scene data unexpectedly contained Nigel despite the documented Bóbi-only Garden decision.
- Corrected the Bed test to expect canonical bounds and removed only Nigel's Garden character record. Nigel's records in other scenes were not changed.
- Awaiting the full CI rerun.


### Canonical hotspot action ID slice — 20 Dec 2026

- Added Scene Registry validation for canonical hotspot action maps: keys must correspond to declared verbs and values must be non-empty IDs.
- Extended the runtime hotspot adapter to expose canonical action IDs and state keys while retaining legacy target handlers.
- Updated `performAction` to use the canonical `bedroom-door-transition` ID for the existing bedroom door lock check. Existing Barman dialogue and drawer behavior remain unchanged; their canonical IDs now survive adaptation and are covered by tests. Existing legacy scene transition code was deliberately not reinterpreted as a World Registry connection.
- Added schema and adapter tests and included `index.html` in Scene Lab CI path filters.
- Awaiting CI validation before further interaction migration.


### Canonical Bedroom drawer state slice — 20 Dec 2026

- Added `RuntimeSceneObjectState`, seeded from `SceneRegistry` scene state definitions, with validated open/closed transitions and save serialization/restoration.
- Wired the playable Bedroom drawer to canonical `bedroom.drawer` for opening, pulling, closing, and showing/hit-testing the brass key. `flags.drawer` is now only a backwards-compatibility mirror.
- Added `objectStates` to new saves. Legacy saves migrate `flags.drawer` when no canonical object-state payload exists; canonical saved state takes precedence when both fields exist. The key-taken flag remains separate.
- Scene Registry now rejects hotspot state keys that do not exist in the scene definition. Added unit and schema regression coverage and CI workflow filters/test command.
- Browser QA remains outstanding. This slice changes logical state handling only and does not claim that additional drawer artwork/animation is implemented.


### Visual state asset audit — 20 Dec 2026

- Confirmed Scene Lab CI run #169 (`50625778250`) passed all 64 tests. GitHub Pages deployment run #778 (`50625778234`) succeeded; no Cloudflare production deployment was performed.
- Audited declared Bedroom state overlay paths in GitHub. Dresser, wardrobe, window open/closed, and bedroom door open overlay assets are absent at the declared paths. The current playable canvas renderer does not draw canonical object-state overlays.
- Kept scope honest: canonical drawer state, persistence and compatibility are implemented and unit-tested; visual browser QA is still outstanding. Next work is asset import/confirmation plus a tested overlay rendering path, not another speculative state migration.


### Reuse Scene Lab Bedroom overlays in playable runtime — 20 Dec 2026

- Implemented `runtime-scene-state-layers.js`, mapping canonical Bedroom object states to the same layer keys used by Scene Lab.
- Playable runtime now loads the existing dresser, wardrobe, window open/closed and bedroom-door overlays from the Cloudflare Worker asset store and draws active layers after the Bedroom background.
- Wired OPEN/CLOSE to canonical state for these objects, added Wardrobe to playable hotspots, and preserved the locked-door gate and existing USE transition. Drawer remains logical-only.
- Added resolver tests, expanded hotspot mapping coverage and updated CI path filters/test command. CI/browser verification remains pending.
- Clarification: GitHub repository 404s for binary artwork paths do not establish that assets are absent from the Worker asset store used by Scene Lab.


## Cloud scene draft travel metadata sync — 20 Dec 2026

- Extended the existing authenticated per-scene Cloudflare draft record to hold `exits`, `worldLocation` and `scooter` together under the existing scene key. Existing exit-only records remain readable; each PUT merges only the fields supplied and preserves the other stored fields.
- Added Worker validation for world-location IDs/names/environment, optional 0–100 map coordinates, scooter IDs and 960×540 placement/approach points. Scooter departure access is rejected unless the location is outdoor and a physical scooter is present.
- Added authenticated Cloud Save connect/restore/save controls to Scene Lab's World Location & Patinete panel. It uses the same Upload Manager password header and saves only travel metadata, leaving exits intact. Local browser drafts remain available and take precedence when already present.
- Added regression assertions for Worker merge semantics, validation and the travel editor cloud flow. No scene values, routes, scooter placements or canonical scene definitions were added.
- Cloudflare Worker source is updated in GitHub, but the Worker has NOT been deployed to Cloudflare production. The new cloud sync will become available only after the authorized Worker deployment.
- Follow-up: run Scene Lab CI, then deploy the Worker through the approved Cloudflare process and browser-test round-trip persistence for exits plus travel metadata.


## Cloudflare Worker production deployment — 20 Dec 2026

- User triggered the approved GitHub Actions workflow #121, run `50630834498`, on `main` at commit `2afb9cdd9647298d9b6c5d324e105043a5dceb81`.
- Workflow completed with `success`; Wrangler dry-run validation and Cloudflare Production deploy both completed successfully.
- Production deployment is confirmed. Browser QA of Scene Lab Cloud Save restore/save and partial-update preservation remains outstanding.
- Next: connect Cloud Save in Scene Lab using the Upload Manager password locally, restore a scene draft, save travel metadata, and verify exits remain intact (then test the inverse partial update).


### Initial canonical travel metadata — 20 Dec 2026

- Added stable world-location metadata to all five current scenes: Bedroom and Living Room indoor; Garden, Outside Juan's Garden and El Pirata outdoor.
- Registered the existing parked patinete at Outside Juan's Garden with its canonical object ID and existing authored coordinates/approach point. No guessed map coordinates or routes were added.
- El Pirata scooter access remains disabled pending explicit physical scooter object placement and coordinates, despite the approved terrace intent.
- Added a regression test for the location inventory and scooter metadata. Commit `352d73bf47f79c234d12a39bacd91ba41bbd1c3d`.
- Cloudflare Cloud Save was not used because no authenticated browser/password session is available here; canonical GitHub source was updated directly.


### El Pirata removed — 20 Dec 2026

- User confirmed complete removal of El Pirata from game and Scene Lab.
- Removed canonical scene data, Scene Bible registration, Scene Lab and legacy runtime bar interactions, runtime hotspot mapping, adapter/schema tests, and `assets/el-pirata.png`.
- Legacy playable runtime now registers only Bedroom; its door no longer transitions to the removed location. Other canonical scenes remain in Scene Lab and their authored exits are preserved.
- Automated validation and deployed browser QA pending.


## 2026-12-20 — User supplied the world location inventory

- User provided the intended indoor locations: Juan's Bedroom; Juan's Living Room; Supermercado Olandi; Ferri; Bar Luis, Avenida de la Constitución; Baraca, Plaza de Santiago.
- User provided the intended outdoor locations: Juan's Garden; Castillo de la Atalaya; Plaza de Santiago; Teatro Chapí; Cabezo Redondo.
- Recorded the list as planning canon in the Scene Bible, project memory, handoff and open tasks. Existing canonical scene definitions remain unchanged: Bedroom, Living Room, Garden and Outside Juan's Garden. The eight additions remain planned only; no scene IDs, geometry, assets, exits, map coordinates, scooter placements or routes were created. El Pirata remains removed.


## 2026-12-20 — User selected scooter locations

- User clarified that outdoor list items 2, 3 and 5 are scooter locations: Castillo de la Atalaya, Plaza de Santiago and Cabezo Redondo.
- Juan's Garden and Teatro Chapí are not selected as scooter locations. Existing Outside Juan's Garden keeps its already-authored patinete.
- Recorded the decision in the Scene Bible, project memory, handoff and open tasks. No scene definitions, scooter objects/coordinates, map points, route edges or runtime code were changed.

## 2026-12-21 — Compact dialogue overlay and shared engine

- User approved the compact dialogue mockup and clarified the UI responsibilities: the upper scenery overlay is for active NPC/Juan dialogue; the lower speaker/status panel remains the permanent space for cues, clues and all game information.
- Re-read current GitHub main runtime and production rulebook before implementation. Confirmed the legacy runtime had a fixed Sergio-only choice list in index.html; other NPCs did not yet use a shared branching dialogue controller.
- Added js/scene/dialogue-engine.js: node-based dialogue, contextual/conditional choices, direct advancement to the next NPC statement when a response is clicked, and End conversation.
- Migrated the existing Sergio conversation into the new node model using existing dialogue content. No additional story facts were introduced.
- Added a compact semi-opaque purple/gold overlay to the top of the existing 960×540 scenery canvas. The scene canvas dimensions and lower cue/clue/game-information panel are preserved.
- Blocked scene clicks, verb changes and save/load while dialogue is active; inventory selection is also guarded.
- Added tests/dialogue-engine.test.mjs covering NPC opening/choices, one-click response advancement, flag conditions and ending.
- Commits: b8fea87e3e5060475e084326141fb74bd275aa86, 40f7a63a6dfba2926b53cb441170416c56d3f457, b4829385c7f5ec748117abb13fde1d81b95f8b37, cfad4ea31fde84084aa5637b3bed494848ad42d5, e93be91702a38107ad7d0e3297f79bde84626dd1.
- Source inspection confirms the final runtime includes the engine, overlay styles, Sergio node data and input guards. Automated test execution, browser QA and deployment are not yet confirmed.
- Next: CI execution and mobile/desktop browser QA, followed by migrating each NPC's authored dialogue. The shared engine is integrated; the complete NPC dialogue bible is not yet wired into runtime.


## 2026-12-27 — Sergio dialogue quality pass

- Re-read the canonical NPC-005 Sergio entry and current runtime before editing.
- Replaced the short, abrupt Sergio conversation with a more developed branching exchange: neighbour banter, business reveal, how the patinete network/card works, cost objection, and the card request.
- Strengthened the orange clue progressively while preserving the puzzle: Sergio describes fresh, sweet, juicy Valencian fruit but does not name the orange or identify the Living Room bowl.
- Preserved direct Orange-for-card trade, repeatable TALK entry, existing quest flag and reward/walk-off implementation.
- Code commit: `3a29588c762234004a0410da70ec86602bdef58e`. Handoff commit recorded separately.
- CI run #506 and deploy run #1564 were queued at the time of inspection; results and live browser QA remain pending.

- Follow-up verification: validation run #506 completed with 169/174 tests passing; five unrelated existing assertions failed in patinette preview/runtime and MariCarmen glamour-walk coverage (tests 13, 22, 23, 34, 82). Deploy run #1564 was cancelled. No live deployment/browser verification is claimed.


## 2026-12-27 — Validation repairs

- Reconciled stale patinete assertions with the canonical v05 321×434 transparent ride frames and wheel baseline row 425; current runtime speed is implemented as .374 px/ms.
- Fixed MariCarmen glamour walk: fourth argument is now duration in ms (760), with timed interpolation and deterministic completion into glamour idle.
- Validation run #512: success. Deploy run #1574: success. Browser QA remains pending.
- User proposed a Scene Lab Dialogue Manager for editing, adding and removing responses and attaching events to responses. Recorded as next planned tool, implementation deferred until validation repair is accepted.


## 2026-12-27 — Scene Lab publisher audit and cleanup

- Re-read current GitHub `main`, Project Memory, Chat Handoff, Open Tasks, Scene Bible, NPC Bible and Session Log. Confirmed the source, not the older handoff claim, still contained per-editor gameplay publish controls in Exit and Avoid/Collision plus an orphaned scale publisher function.
- Removed those duplicate gameplay-publish paths while preserving the per-editor Cloud draft connect/load/save controls. The central Scene Publish panel remains the only gameplay-publish action.
- Updated `tests/scene-exit-editor.test.mjs` to assert the central publisher and reject obsolete per-editor gameplay-publish controls.
- Commits: `85ed545e` test; `c376057d` Exit Editor; `7ea75c15` Avoid Editor; `c10e9f38` Scene Lab scale cleanup.
- Validation run `52102492455`: success, 202/202 tests passed. Pages deployment run `52102492417`: success.
- Worker production deployment was not initiated. Its workflow is manual-only and requires `deploy_production=true`; production API availability is not proven by Pages deployment.
- Could not independently fetch the live Pages/Worker endpoints in this session. Garden published-record readback, autosave/publish round trip and visual Game Runtime collision QA remain open.
- No authored scene collision coordinates, character IDs, dialogue branches or NPC bible decisions were changed.


### 27 Dec 2026 · Sergio stale hotspot

Found that Sergio's rendered actor hid correctly after the Orange-for-card handover, but the separate static Garden hotspot remained clickable. Added an exclusion path keyed to the persisted `sergioDeparted` flag, scoped to Sergio's hotspot in Juan's Garden only. Added a regression test for excluded hotspots. CI/browser verification pending.


## Exit Editor hotspot synchronization fix — 27 Dec 2026

- Root cause: Game Runtime loaded published scene snapshots asynchronously, but constructed `runtimeHotspots` immediately from the pre-publication Scene Registry. The startup input gate waited for scene loading, yet the hotspot array was never rebuilt. Exit rectangles could therefore be current while clickable hotspot geometry remained stale.
- `js/scene/runtime-hotspot-adapter.js` now matches each authored exit rectangle to its overlapping hotspot and copies the exact `bounds` geometry into that hotspot (including clearing stale sub-regions for the matched doorway rectangle). This makes the Exit Editor rectangle authoritative for the clickable exit target without changing the authored approach points.
- `index.html` rebuilds all runtime hotspots after published scene data has settled, before gameplay input is enabled.
- Added regression coverage in `tests/runtime-hotspot-adapter.test.mjs`: a simulated published Ferri interior exit with changed bounds must move the clickable hotspot exactly and stop clicks in the stale area.
- Commits: adapter `2b712523e959bca105e83aaf35df7b754d62ea5c`; runtime `2ee2724d76235ef7656ce312b4a6a798a1aff638`; test `a5a60df2755ba156c067508c71ba63d952a772de`.
- Validation workflow #630 and Pages deployment #1811 were triggered by the test commit and were still running at the time of this note. Do not mark the fix deployed or verified until their results are checked.
- Live Cloudflare published Ferri snapshots could not be fetched from this environment, so their current authored coordinates and the live doorway appearance still need browser verification. No existing Exit Editor rectangles were changed.


### Validation and deployment result — 27 Dec 2026

- Follow-up refinement: exit-bound synchronization is explicitly enabled only for scenes whose published Cloudflare snapshot was successfully loaded. Canonical fallback scenes and local/unpublished drafts retain their existing canonical hotspot rectangles. This prevents unpublished draft geometry from leaking into gameplay.
- Added regression coverage for both cases: published exit bounds override the matching hotspot; fallback scene geometry remains unchanged.
- Final validation workflow #633 passed on commit `68d31d91cb84e1948ff97d9407e55fc805072579`.
- GitHub Pages deployment workflow #1820 succeeded on the same commit. The fix is deployed to Pages; live Cloudflare snapshot readback and in-browser Ferri interaction QA are still outstanding because the Worker endpoints were not reachable from this session.


## Ferri Exterior ground-plane correction — 27 Dec 2026

- Visual report: Juan appeared to air-walk in front of Ferri when the player clicked high on the storefront.
- Root cause in canonical scene geometry: Ferri Exterior's walkable forecourt began at `y=365`, while the rendered pavement begins much lower. The storefront obstacle ended at the same incorrect boundary, allowing the display/storefront to be treated as floor.
- Corrected `ferri-exterior-forecourt` top edge and `ferri-storefront-and-window-wall` bottom edge to `y=430` (logical 960x540 scene coordinates).
- Moved Ferri entrance object and hotspot approach points to `(240,455)` and `(300,455)`, safely on the forecourt. The authored exit rectangle remains unchanged. Automatic scooter arrival still derives its threshold from Exit Editor bounds; `makePath` now resolves that threshold to the nearest valid forecourt point.
- Regression test verifies storefront points are not walkable, high clicks resolve only to the actual forecourt, the path remains walkable, and entrance approach points are valid.
- Code commits: scene `106f6ea17be5a469fceeeb0d0651a51c0553258c`; navigation test `f845889745d165843db9ef17689deb647a8cc128`.
- Validation workflow #638 passed. Pages deployment workflow #1828 succeeded with the scene and runtime changes; workflow #1829 was triggered for the final test-only commit.
- Browser visual QA remains to be done on the actual mobile viewport. Do not adjust other scenes' ground planes based on this Ferri-specific correction.


## Ferri Interior exit hotspot reliability — 27 Dec 2026

- User reports Ferri Interior doorway/stockroom hotspot alignment is wrong and the scene cannot be exited.
- Current canonical geometry still contains provisional hotspot rectangles: shop entrance `(125,95,160,315)` and stockroom door `(625,145,150,240)`. Do not claim these match the artwork. Visual alignment remains pending inspection of the actual Ferri Interior base artwork.
- Runtime root cause: `syncExitBounds()` previously only resized an existing hotspot when an Exit Editor rectangle overlapped it. A published exit moved away from its old hotspot could therefore have no clickable hotspot at all.
- Runtime hotspot adapter now creates an independent actionable `LOOK`/`USE` hotspot directly from any authored exit rectangle that has no overlapping hotspot. Existing matching hotspots continue to be synchronized to the published exit bounds.
- Added regression test for a published Ferri exit rectangle that is disjoint from the old canonical hotspot.
- Commits: adapter `1aa91b368bed4d5b12f0d62a05dcca9ab1b215d8`; test `2bcb2e20496127d6ef09c7a9591d388ab61ed9c1`.
- Pending: validation workflow #639 and Pages deployment #1835; verify both before calling the runtime fix live. Also obtain/inspect the actual Ferri Interior base image and align the entrance, stockroom door, counter and walkable approaches to visible artwork. Do not invent coordinates without that image.


## 2027-01-01 — Begoña conversation approach distance

- Inspected current main source for the canonical Cervecería 101 interior Begoña actor and shared runtime actor hit testing.
- Added authored side approach points (665,410) and (805,410) for Begoña, 20 px closer than the generic 90 px interaction offset, without moving her spawn or changing other NPCs.
- Shared actor hit testing now consumes canonical per-character interaction points when present and retains the previous fallback for all other characters.
- Added regression coverage for authored approach-point overrides and preserved the default NPC interaction-distance assertion.
- Pending: automated CI result, Pages deployment status and live browser visual QA.
