# Leisure Suit Juan — Project Memory

Last reconciled: 2026-12-27
Repository: https://github.com/hilgerssidney-bot/leisure-suit-juan
Default branch: main

## Current audited technical state — 2026-12-27 (latest audit)

- Code/source audit base before documentation-only reconciliation: `1eb25cff115f7b5fbc07e4e63c2d6ad8be0b20f2`. The later runtime startup synchronization gate is committed in `index.html` (`e9a3d1f7`), with its regression test in `tests/dialogue-publishing.test.mjs` (`95c8c82e`).
- Scene Lab contains one per-scene `PUBLISH ALL SCENE CHANGES` action. Its 900ms Cloudflare draft autosave writes exits/avoid polygons and character scale drafts after scene-canvas pointer release and scale-slider changes, when the publisher password is entered.
- The Worker source validates and stores one `lsj-gameplay-scene-v1` snapshot per scene under `scene-gameplay:v1:<sceneId>`, including exits, obstacles, depth multipliers, worldLocation and scooter metadata. It also exposes a read-only GET endpoint.
- Game Runtime source requests each published scene snapshot at startup and merges published exits, obstacles, depth, worldLocation and scooter metadata into the canonical Scene Registry. It now gates gameplay clicks, context actions, interactions and save/load until all published-scene requests and walkability-mask loads have settled. Missing/unavailable publications fall back to canonical GitHub scene data; mask failures retain polygon fallback. This is source-level implementation, not proof of live Cloudflare synchronization.
- Scene Lab validation workflow #623 succeeded on commit `95c8c82ef06887bdd3d43c3412c2ab09d68acbef`: 210 tests passed, 0 failed. The GitHub Pages deployment for the runtime synchronization fix, workflow #1792, succeeded on commit `95c8c82ef06887bdd3d43c3412c2ab09d68acbef`. Later documentation-only commits trigger their own Pages redeploy; check the newest run before claiming those docs are live.
- No Cloudflare Worker deployment run was found in the current GitHub Actions run history. The Worker workflow is manual-only and requires `deploy_production=true`; Production deployment is NOT confirmed.
- Live Worker endpoint access and Garden KV readback could not be independently verified in this audit. No live autosave/publish/readback test or visual browser collision QA is claimed. Preserve the user's authored Garden polygons exactly.
- Ferri arrival correction: the old hardcoded walk target `(245,430)` sat below the authored doorway. Runtime now derives the target from `exit-ferri-interior` bounds (centre X, bottom edge +22px), currently `(240,387)`; object/hotspot approaches align to that threshold. Workflow #628 passed 212/212 tests. Browser visual QA remains outstanding.
- Ferri Exterior and Interior are both `active` in `data/scenes/scene-bible.json` and have authored definitions in `data/scenes/scenes.js`. The current runtime source walks Juan toward Ferri Exterior approach point `(245,430)` before transitioning to Interior. The user has reported that Juan passes the entrance; the exact visual alignment remains an open browser-QA item, not a confirmed fix.
- Next gate: obtain explicit approval for the Worker Production deployment, deploy the current Worker, then verify Garden draft autosave → unified publish → KV GET readback → exact runtime parity. Follow with collision, grounded-feet, diagonal routing, exits and scaling browser tests. Do not invent or replace authored collision geometry. Version history/rollback remains desirable after the core pipeline is proven.
- The previous project snapshots below are historical; re-check current branch, workflows and deployed runtime every session.


## Purpose
Durable, cross-chat index of current project truth. This file is not a replacement for the detailed bibles, rulebook, source code or session log.

## Source-of-truth order
1. Current GitHub source and deployed runtime for what technically exists.
2. Explicit user-approved decisions in the project rulebook and relevant bibles.
3. Latest user-confirmed test/visual result for what has actually been verified.
4. Session log for chronology and handoff context.
5. Unverified assumptions must remain labelled as such.

If sources conflict, do not silently reconcile them. Record the conflict and investigate.

## Current technical workflow
- Application code and gameplay logic are changed directly in GitHub.
- Binary assets and files are handled through the central Upload Manager.
- The Upload Manager implementation is documented in `docs/UPLOAD_MANAGER.md`.
- Current Cloudflare Worker preview URL supplied by the user in a screenshot:
  https://7f437993-leisure-suit-juan.hilgerssidney.workers.dev
- Upload Manager route: https://7f437993-leisure-suit-juan.hilgerssidney.workers.dev/__updates
- Dropbox OAuth callback shown in the same screenshot:
  https://7f437993-leisure-suit-juan.hilgerssidney.workers.dev/__updates/api/dropbox/callback
- The user has confirmed that uploading works. Do not repeat the obsolete claim that the Upload Manager is non-operational.
- The screenshot shows the Cloudflare Preview as “Deployed”. Do not infer production status from that preview label.
- Dropbox redirect URI configuration was shown as a required next step in the screenshot. Its completion has not been confirmed.

## Current GitHub snapshot checked 2026-12-19
- Latest commit observed: `e4895beaa64a0238851fca71fd2ab6b953022959`, “Record approved Juan main-character stylesheet”.
- GitHub Actions deployment workflow for that commit was reported successful, run #186. This is workflow evidence, not by itself proof of a specific Cloudflare production deployment.
- Open PR #5: Dropbox Deliverables ZIP import to Upload Manager.
- Open PR #6: Diagnose missing Dropbox Preview configuration.
- PR #3: central Upload Manager implementation, still open in the observed snapshot.
- Recheck current PR/branch/deployment state at the start of every new session. These are a dated snapshot, not permanent live facts.

## Known documentation conflict
- `docs/PRODUCTION_RULEBOOK.md` older hosting notes in the rulebook were superseded by the current GitHub Pages + Cloudflare architecture.
- Section 35 explicitly supersedes earlier conflicting hosting/deployment rules and is superseded by the current GitHub Pages + Cloudflare architecture.
- Follow the newer section 35 and current implementation evidence. The Upload Manager API and asset store use Cloudflare; the game website is published through GitHub Pages.

## Continuity protocol
- Every project chat must read this file and `docs/CHAT_HANDOFF.md` first, then the relevant rulebook/bible and current source.
- Record meaningful decisions, user confirmations, code changes, test results, deployment evidence and unresolved work during the session, not only at the end.
- Append a dated entry to `docs/SESSION_LOG.md` for each substantive session.
- Keep `docs/OPEN_TASKS.md` current.
- Update this memory and the handoff whenever durable facts or project status change.
- Never claim a file was updated or committed until GitHub confirms the write.
- If a session ends unexpectedly, the last committed checkpoint remains the recovery point. Do not invent missing work.

## Confirmed responsibility split — 2026-12-19

- The assistant creates a dedicated asset directory/package, validates filenames, canonical paths, formats, dimensions, transparency/alpha where relevant and completeness, then creates an asset-only ZIP preserving relative paths (normally `assets/...`) and places it in `/Leisure Suit Juan/Deliverables` in Dropbox.
- The assistant reports the exact ZIP name and purpose; the user imports it through the central Upload Manager, reviews the file/path preview and explicitly confirms applying it. Individual-file delivery is allowed when more appropriate; ZIP is the standard package route, not an absolute requirement.
- The assistant changes source code and gameplay logic directly in GitHub.
- Upload Manager is not a code deployment or source-editing path. This division applies across all project chats.



## Juan idle/walk asset source validation — 2026-12-19

- Inspected the user-supplied `Juan-no-sunglasses-assets.zip`: one full-body idle PNG, six separate walk-frame PNGs and a six-frame animated GIF.
- PNGs are RGBA with transparency. Idle canvas 295×816; walk canvases range from 187–228×498–502. GIF canvas 224×502, 6 frames at 180 ms/frame.
- Dropbox Deliverables contains the matching-named ZIP at 1,672,709 bytes. It is the intended Upload Manager source; no binary import has yet been confirmed.
- Scene Lab currently references the canonical idle and GIF paths, but the idle draw routine still uses a split-image renderer. Update it for the supplied full-body image after asset import, then test.


## Production-first workflow decision — 19 Dec 2026

- User approved ending Preview-based development and moving to Production-first development.
- Current integration work is on `production-first-integration`, PR #7, based on the latest `main` rather than stale Dropbox feature branches.
- Central Upload Manager and Dropbox routes are staged; existing `/__admin` functionality and production KV namespace binding are retained.
- No production deployment has occurred. Production Dropbox credentials and exact stable Worker hostname are not verified.

## Bóbi portrait delivery — 19 Dec 2026

- User requires a dedicated lower-left speaker portrait for Bóbi during LOOK AT and TALK TO interactions.
- A 225×145 transparent RGBA PNG has been prepared at canonical path `assets/characters/bobi/bobi-speaker-portrait.png`.
- Asset-only package `Bobi-speaker-portrait-v1.zip` was uploaded successfully to Dropbox Deliverables at `/Leisure Suit Juan/Deliverables/Bobi-speaker-portrait-v1.zip`.
- Upload Manager import/apply by the user is still required. Scene Lab code currently supports only Juan and Barman speakers; Bóbi's NPC hotspot, portrait switch and authored dialogue are not yet implemented.


## Shared operating procedure for every project chat — 19 Dec 2026

This section is mandatory for every chat in the Leisure Suit Juan project. It supersedes older workflow notes in this file that describe retired hosting, Preview-first development, or obsolete Upload Manager status.

### Source of truth and start-of-chat checklist
1. GitHub repository: `hilgerssidney-bot/leisure-suit-juan`, canonical branch: `main`.
2. Read `docs/PROJECT_MEMORY.md` and `docs/CHAT_HANDOFF.md`, then `docs/PRODUCTION_RULEBOOK.md` and the relevant scene/character/NPC/gameplay/upload documentation.
3. Inspect the current `main` source before changing anything. Do not rely on old chat summaries or stale deployment snapshots.
4. Preserve working code and approved assets. Make the smallest necessary change; never replace or regenerate approved work without a reason and approval.
5. Distinguish committed, deployed, user-tested and visually approved. They are four different states.

### Editing and committing source code
- All HTML, CSS, JavaScript, JSON, Worker code, scene definitions, dialogue, configuration and documentation changes are made directly in GitHub on `main` using the connected GitHub repository tools.
- Never send source code through Dropbox or the Upload Manager. The Upload Manager is not a code editor or Git commit path.
- Before editing, fetch the current file from `main` and retain its current SHA. Make a targeted edit, then commit with a descriptive message. Never overwrite a file from an old local copy.
- After editing, fetch the committed file again and verify the resulting content/commit. Run the relevant tests or validation workflow where available. Report the exact commit and actual test result.
- Do not claim that a change is live until the corresponding deployment is verified. Do not claim visual correctness until the user checks it in the browser.

### Asset creation, packaging and upload
- Binary game assets (PNG, GIF, audio, video, fonts and other supported files) are delivered through the central Upload Manager, not committed as source-code changes.
- Prepare a dedicated asset-only package. Validate file names, formats, dimensions, transparency/alpha where relevant, completeness, canonical destination paths and compatibility with the consuming source.
- Preserve project-relative paths, normally `assets/...`, in the ZIP. Exclude source code, HTML, JavaScript, configuration, documentation and unrelated files.
- Place the ZIP in Dropbox folder `/Leisure Suit Juan/Deliverables/`. State the exact ZIP filename and intended contents. Never claim it is there unless the Dropbox operation confirms it.
- Production Upload Manager: https://leisure-suit-juan.hilgerssidney.workers.dev/__updates
- User authenticates, selects the ZIP (or individual files), reviews the file/path preview and explicitly confirms applying it. Report the result separately from packaging or Dropbox upload.
- Runtime asset overrides are stored in the Cloudflare KV binding `ASSET_STORE`; an Upload Manager import does not create a Git commit. Verify the asset is served and the game uses the expected path.
- Never include secrets or credentials in asset packages, GitHub files, chat messages or logs.

### Production deployment
- Cloudflare Worker is deployed from `main` using `.github/workflows/deploy-worker.yml`.
- The workflow is manually triggered. First run/keep `deploy_production=false` for dry-run validation. A real Production deploy requires explicit user approval for that deployment and `deploy_production=true`.
- Never change the workflow to deploy automatically on every push unless the user explicitly approves that policy.
- GitHub Actions secrets are `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`. Never request their values in chat or expose them.
- Production Worker host: https://leisure-suit-juan.hilgerssidney.workers.dev
- Successful workflow status must be checked in GitHub Actions, including the actual Worker deploy step and published URL. A GitHub Pages run or Wrangler dry-run alone is not a Worker deployment.
- After deployment, smoke-test the relevant production routes and user-facing flow. Avoid unnecessary redeploys when a runtime feature already works.

### Cross-chat handoff
- These rules apply in all six project chats: Project HQ, Development, Scene Lab, Character Lab, NPC & Dialogue Bible, and Story & Gameplay.
- At the end of substantial work, update `docs/CHAT_HANDOFF.md`, `docs/PROJECT_MEMORY.md` and `docs/OPEN_TASKS.md` as appropriate, plus the relevant bible. Record commit IDs, tests, deployment evidence, user-confirmed behaviour and remaining work.
- Keep this operating procedure in sync. If a chat cannot access GitHub or Dropbox tools, it must say so and must not invent a commit, upload or deployment.

## Architecture decision: Scene Lab is authoritative — 2026-12-19

User decision: **Scene Lab is leidend.** Scene Lab is the primary scene editor and authoritative source for scene definitions; Game Runtime must consume the same scene data and must not keep a competing hand-maintained scene definition.

### Current-main inventory (checked 2026-12-19)
- `data/scenes/scenes.js` defines two scenes and is loaded by both `scene-lab.html` and `index.html`.
- `js/scene/scene-registry.js` validates/registers scene definitions; `js/scene/navigation.js` provides shared polygon-based navigation.
- Scene data currently includes background paths, walkable/obstacle polygons, some actor configurations, entry points, a limited set of objects/approach points, depth scale/layers and some bedroom visual-state asset paths.
- `scene-lab.html` still declares its own full `hotspots` arrays and scene-specific interaction behaviour. Its renderer reads some shared scene data for navigation, depth and actor configuration.
- `index.html` still declares a separate hardcoded `hotspots` array and independent rendering/interaction/gameplay logic. It uses the shared registry/navigation for only part of scene behaviour.
- Therefore Scene Lab is not yet authoritative in implementation. The shared scene data is a partial foundation, not a complete editor/runtime contract.
- No code or deployment changes were made as part of this inventory checkpoint.

### Required target architecture
- Authoritative scene definitions: canonical data edited/tested through Scene Lab and consumed unchanged by Game Runtime.
- Scene-authored content: backgrounds/layers, object and hotspot geometry, hit-test priority, verbs/responses, visual states/overlays, animations, walkable/obstacle geometry, depth, actor placement and approach points.
- Game State: separate player progress/inventory/puzzle state supplied to the scene runtime. Scene Lab uses isolated test state and never contaminates player saves.
- Migration begins with SC01 Juan's Bedroom. Keep El Pirata working as a compatibility regression scene.
- Do not delete the existing hardcoded definitions until replacement data is consumed by both environments and regression-tested.

## Shared scene schema milestone — 2026-12-19

- Added canonical `hotspots` arrays to `data/scenes/scenes.js` for both Bedroom (13 authored hotspots) and El Pirata (12 authored hotspots), carrying stable IDs, bounds, LOOK responses, supported verbs and optional approach/state/action metadata.
- Preserved the existing `objects`, geometry, actor, depth and state data so current consumers are not broken.
- Expanded `js/scene/scene-registry.js` validation for unique hotspot IDs, positive bounds/regions, LOOK responses, supported verbs, approach-point coordinates and open/closed state definitions.
- Added `tests/scene-schema.test.mjs` with registration, scene hotspot coverage and invalid-schema checks.
- Commits: `33eda20b50e5d7098ec47147ed0d47573af50f53`, `7a3ea66e5b461940795a7dc64bebf4e2f54ece04`, `44d9be15afdb52be06115cce2c0c86a87ed46198`.
- Files were fetched back from GitHub and the new content/SHAs verified. Local test execution was attempted but the execution environment could not resolve GitHub's raw host; automated tests are therefore authored but not yet run.
- Important: Scene Lab and Game Runtime still use their legacy hotspot arrays. The canonical definitions are now authored in shared data but are not yet consumed by either UI. No deployment was performed.



## Scene Lab canonical hotspot consumer — 19 Dec 2026

- Scene Lab's static hotspots now come from `LSJSceneData` in `data/scenes/scenes.js`, not a duplicate local array. Canonical bounds/regions, LOOK text, verbs and approach points feed the existing Scene Lab interaction pipeline.
- Small action adapters preserve existing bedside drawer behaviour, bedroom/bar transitions and barman dialogue. Bóbi/Nigel character-specific hit testing and interaction handling remain in place.
- Scene Lab has no `localStorage` or `sessionStorage` access; its test/reset state is temporary and in-memory.
- Added `tests/scene-lab-hotspot-consumer.test.mjs` and `.github/workflows/validate-scene-lab.yml`. GitHub Actions validation succeeded (run #2, `50546757861`); no browser QA or visual approval is claimed.
- Commits: `bbb3d39`, `d5cec0f`, `72d9022`, `c6fbf9e`, `6dd8dc8`, `f3d02cf`.
- Remaining: verify CI, browser-test both scenes, then migrate Game Runtime. No production deployment or visual approval has occurred.

## World Map & Patinete Travel System — approved direction, 2026-12-20

User-approved design:
- Game world scope: Villena and El Morrón.
- Every outdoor location has an electric rental kick scooter (*patinete eléctrico*).
- Juan walks to the scooter, opens its navigation interface, chooses an available destination, and rides out of the current scene on the scooter, then rides into the destination scene, brakes and dismounts. The scene itself does not independently slide as the travel effect.
- This is a connected point-and-click world graph, not continuous open-world driving or teleportation.
- Destination visibility/availability is driven by discovery and story unlock state.
- Scene Lab remains authoritative for scene-local scooter placement, hotspot, approach point, exits and arrival anchors. A separate World Registry owns only cross-scene locations, map placement, connections and travel metadata. Runtime executes travel; persistent progress belongs in player Game State; Scene Lab test state remains isolated.
- Specific locations, roads, route topology, distances and travel times are not yet approved and must not be invented.
- Detailed design: `docs/WORLD_TRAVEL_SYSTEM.md`, commit `22442228dd7ef106d52fc334448fc5d891e46bd0`.
- Design only: no code, world registry, UI, scooter/travel animation assets, tests, browser QA or deployment implemented.
- Next dependency: establish the actual location inventory and indoor/outdoor classification, then agree the first route graph.


## Scene inventory confirmation — El Pirata, 2026-12-20

- User explicitly classifies canonical scene `el-pirata` (El Pirata bar) as an **outdoor** location for the world/travel system.
- The electric rental scooter (*patinete eléctrico*) is to be placed **at the terrace**.
- This is an approved scene-inventory decision only. Scene Lab scooter object/hotspot/navigation implementation has not started.
- The other current canonical scene, `bedroom`, remains unclassified pending user confirmation. Do not infer the intended Bedroom exit destination or treat the legacy Bedroom → El Pirata adapter as approved world connectivity.


## Scene inventory confirmation — Bedroom, 2026-12-20

- User confirmed canonical scene `bedroom` (Villena bedroom) is an **indoor** location.
- No scooter is assigned to the Bedroom. Its physical exit must lead to an explicitly authored indoor or outdoor destination and target entry point.
- The Bedroom's actual destination remains unassigned. The legacy Bedroom → El Pirata transition is not approved world canon.
- Current confirmed inventory: `bedroom` = indoor; `el-pirata` = outdoor, scooter at terrace.
- Scooter presence is optional per outdoor scene; walking exits can connect scenes at left/right edges. Every exit destination and target entry point is authored explicitly; reverse links are not inferred.



## Bedroom exit source audit — 2026-12-20

- Current `data/scenes/scenes.js` contains one physical-exit candidate: hotspot `bedroom-door`, at bounds x=845, y=35, width=115, height=335 (right side of the 960×540 canvas).
- `scene-lab.html` still has a legacy USE adapter gated by `flags.roomkey` that switches to `el-pirata` at (120,510). This is compatibility behavior, not approved world canon or a canonical destination assignment.
- The `bedroom-door` object anchor `{x:40,y:350}` and interaction points near the left side conflict with the right-side hotspot bounds. Reconcile against the scene artwork before authoring exit anchors.
- Window and balcony-shutter hotspots are not currently defined as traversable exits. No canonical `exits` collection or destination/target-entry binding exists yet.
- Bedroom destination remains unassigned; do not infer Bedroom → El Pirata.

## Juan's home in Villena — scene inventory clarification, 2026-12-20

- User clarified that the three locations being discussed belong to Juan's home in **Villena**, not El Morrón.
- Home location set: existing `bedroom`, plus a new `living-room` scene and a new `garden` scene.
- Environment classification: Bedroom = indoor; Living Room = indoor; Garden = outdoor. The user's phrase “3 binnenlocaties in Villena” is recorded as three locations within Villena / Juan's home, not as a claim that the garden is physically indoors.
- Only Bedroom currently exists as a canonical scene. Living Room and Garden are planned scene additions; no scene IDs, exits, entry anchors, assets or routes have been implemented or approved yet.
- Do not relocate these home scenes to El Morrón. The wider world scope remains Villena and El Morrón.

## Living Room revised artwork integration — 2026-12-20

- User confirmed revised SC02 assets were imported through Production Upload Manager.
- New background composition: full red two-seat sofa; no separate coffee table or armchair; open bookcase cupboard with father's lockbox; orange bowl on dining table; left wooden door back to Bedroom; open garden doors.
- Canonical scene data was updated to match: removed coffee-table, armchair and sideboard scene records; revised collision polygons, hotspots, object anchors, Juan entry and Bóbi/Nigel spawns; added the behind-sofa corridor and Bedroom-door approach.
- Cabinet initial state is open. The overlay asset is not a complete closed/open alternate-state pair; no working close animation is claimed.
- Scene doors are still local hotspots only. No Bedroom or Garden exit destination/arrival anchor was inferred.
- Commits: 4bdcde9982e46e7eee33afcf010c0fc99de2a4d8 (scene data) and a89282f2688f293136885cf95aad18ba8273a757 (tests).
- Asset ZIP was actually named SC02_LivingRoom_assets_v04.zip; earlier response's v05 filename was incorrect. Seven PNGs were packaged.
- Pending: GitHub Actions validation, Production Scene Lab hard-refresh, route/actor browser QA and any geometry tuning based on observed results.

- Verification update: Scene Lab validation run 50595206634 passed; GitHub Pages deployment run 50595206613 passed. Automated assertions cover spawn walkability and routes behind the sofa/toward garden. Browser visual QA and independent Cloudflare asset-store inspection remain unverified.

## Living Room bookcase cupboard animation — 2026-12-20

- Canonical `bookcaseCabinet` state starts open. The Bookcase cupboard hotspot supports LOOK, OPEN and CLOSE.
- Scene Lab uses `SC02_Bookcase_Cabinet_Closed_Overlay.png` with a 220 ms eased crossfade. The closed overlay conceals the lockbox. This is a smooth visual state transition, not a frame-by-frame hinge swing.
- Asset ZIP `SC02_Bookcase_Cabinet_Animation_v01.zip` (49,646 bytes) is uploaded and verified in Dropbox Deliverables; user import/apply is still required.
- Commits: `a41176a` scene state, `2cdbea3` renderer, `8b4c7c2` schema tests, `0842af4` Scene Lab tests. CI, deployment and browser QA pending.


## Sergio's patinete rental business — user-confirmed story, 2026-12-20

- Sergio is Juan's neighbour and has started a new electric patinete rental business.
- Rental patinetes are stationed at multiple locations throughout the city. Presence remains an explicit per-scene authoring choice.
- Sergio offers Juan an access card for 25 rides in exchange for one orange.
- The orange is intended to be picked up from the orange bowl in Juan's Living Room. Verify the canonical item ID and cross-scene inventory persistence before implementation.
- Patinete travel is possible only while Juan owns Sergio's valid ride card with credits remaining; a scooter alone does not grant travel access.
- The card's 25 rides cost one credit per journey: 24 freely selectable journeys plus one reserved final return journey. With one credit remaining, only the designated return location where Sergio issued the card may be selected; completing that return empties the card.
- USE PATINETE plays Juan's mount animation first. Once mounted, a separate scooter-mounted navigation window opens. Confirming an unlocked outdoor destination closes the window and starts ride-out; the destination scene loads only after Juan exits the source frame. Arrival is ride-in, brake, reverse-mount dismount, then idle/input.
- Cancelling destination selection before confirmation does not consume a credit. The completed-ride credit commit point, interrupted-transition handling, canonical return location/arrival anchor and save persistence remain to be designed.
- This is approved story canon only; no rental card, trade implementation, citywide scooter registry or travel UI is claimed implemented.



## Outside Juan's Garden scene direction correction — 2026-12-20

- Scene is outside the garden gate on the street side, not in Juan's garden or courtyard.
- Reuse the same gate from the garden scene, viewed from outside; exact ironwork and masonry continuity is required.
- No rental signs, kiosk, booth or advertising. Sergio is simply standing by the wall smoking his cigar.
- Player learns about Sergio's new citywide patinete rental business through the right conversation questions. The 25-ride card and orange trade are dialogue-discovered story beats, not visual signage.
- Juan, Sergio and parked patinete are separate layers. Generated composite concepts are not production backgrounds or runtime sprite assets.


## Dynamic World Registry architecture decision — 2026-12-20

- The destination catalogue must remain dynamically extensible as new scenes are conceived. Do not hard-code a fixed list of destinations or automatically turn every registered scene into a travel destination.
- Separate canonical scenes from world locations and from player availability: a scene exists in Scene Registry; a location is explicitly registered in World Registry; player availability is filtered by authored directed connections, discovery, story flags and ride-card credits.
- Each location explicitly records its scene ID, environment, scooter access and optional map coordinates. Each directed connection explicitly records destination location, target entry-point ID and travel mode. Never infer reciprocal links.
- js/scene/world-registry.js is the dynamic location/connection foundation; js/scene/travel-manager.js is the scene-agnostic travel lifecycle state machine. Both are loaded by index.html. Scene Lab CI run #141 (50620710784) passed, but a follow-up audit found that its workflow command did not yet include the new Travel Manager test. The push filters and test command have now been corrected; run #142 (50620812097) exposed two cross-realm test assertions; after correction, full Scene Lab CI run #143 (50620895826), job 156198066146, passed.
- The manager enforces mount-before-selection, dynamic destination filtering, authored target entry anchors, cancel-without-charge, and ride-credit deduction only after dismount/completion. It is not yet playable: no authored world-location records/routes, navigation-map UI, scooter animation integration, inventory/card integration or player-save persistence exists.


## User-confirmed world location inventory — 2026-12-20

The user supplied the planned world list. Indoor: Juan's Bedroom (existing), Juan's Living Room (existing), Supermercado Olandi (planned), Ferri (planned, spelling preserved), Bar Luis, Avenida de la Constitución (planned), Baraca, Plaza de Santiago (planned). Outdoor: Juan's Garden (existing), Castillo de la Atalaya (planned), Plaza de Santiago (planned), Teatro Chapí (planned), Cabezo Redondo (planned). This is an inventory only: the four canonical scenes remain unchanged; the eight new named locations are not yet scene definitions, exits, map points, scooter placements or approved routes. The existing street-side scene Outside Juan's Garden remains canonical for Sergio's arrival/return and is retained in addition to the user's grouped list. El Pirata remains removed.


## Scooter locations — user selection, 2026-12-20

The user selected items 2, 3 and 5 from the outdoor location list as patinete locations: Castillo de la Atalaya, Plaza de Santiago and Cabezo Redondo. Juan's Garden and Teatro Chapí are not selected by this decision. Outside Juan's Garden remains a separate existing canonical scene with its already-authored parked scooter. The three newly selected places are still planned scenes: this approves scooter presence in principle only, not scene creation, exact scooter placement/approach points, map coordinates, route edges or runtime integration.


## Dialogue UI and engine decision — 2026-12-21

- Approved dialogue layout: compact semi-transparent purple/gold overlay over the top of the scenery; do not resize the scene canvas.
- Lower speaker/status panel remains dedicated to cues, clues and all game information.
- Shared turn-based Dialogue Engine is integrated in the playable runtime. NPC line appears first, then contextual choices; choosing one immediately reveals the next NPC node without a second confirmation. Conditional choices use live game flags; End conversation is always available.
- Sergio is the first migrated conversation using existing authored content. Other NPCs still need their authored dialogue data connected; do not claim all NPC dialogue is migrated.
- Commits: b8fea87e engine, 40f7a63a tests, b4829385 initial integration, cfad4ea3 newline correction, e93be917 input guards.
- Automated test execution, browser QA and deployment remain unverified.


## Puzzle and plot continuity — 2026-12-27

- Canonical story/puzzle ledger created: `docs/PUZZLE_PLOT_BIBLE.md` (commit `a67281d61b1269c42e8e0d56789a93316046e3e1`). Use it for puzzle chains, clues, item prerequisites, persistent flags, NPC knowledge, dialogue gates, consequences and plot chronology.
- Initial entries record the MariCarmen Ring/flowerpot thread and Clara's special drink concept using existing bible facts only. Unknown details remain TBD.
- Important unresolved conflict: project history describes a Ring under the Garden pot requiring a Crowbar from Ferri; current `SCENE_BIBLE.md` describes an old metal key fob revealed by moving/lifting the pot and says its purpose is unassigned. This is recorded as C-001. Do not silently reconcile or implement assumptions.
- Add every newly approved puzzle/plot decision to this bible and update affected scene/NPC docs and handoff as needed.


## Expanded puzzle/plot continuity ledger — 2026-12-27

- `docs/PUZZLE_PLOT_BIBLE.md` now contains the established MariCarmen Ring beat, Clara's special drink concept, Sergio's Orange-for-25-ride-card quest, Bedroom Brass-key door gate, and approved patinete travel rules.
- It also records cast continuity notes, current/planned location inventory, item/state references and unknowns. No unapproved item IDs, routes, outcomes or puzzle solutions were invented.
- Garden pot conflict remains open: historical Ring + Ferri Crowbar sequence versus current Scene Bible's old metal key fob with purpose unassigned. Garden flowerpot currently only provides a LOOK clue and blocks PICK UP; no pot-lifting/Crowbar/Ring reveal logic exists in canonical runtime according to the 27 Dec audit.
- Sergio card quest is documented from NPC Bible and World Travel System. Runtime source integration is recorded in session log; browser/save-load QA remains outstanding.
- Commit for expanded bible: `e96ac26b3afaeb96c980289bdb7a4d68a5c42424`.


## Scenic landmark variety — 2026-12-27

- Approved rule added to `docs/PRODUCTION_RULEBOOK.md`: not every exterior scene needs Castillo de la Atalaya in the background. Use the castle only where the authored viewpoint makes it naturally visible; other scenes may feature different local landmarks, landscape/building silhouettes, or no dominant landmark. Record scene-specific approved views in each Scene Bible entry/brief. Do not infer routes from landmark visibility.
- Rulebook commit: `836dd7f80ec1f1115e5ea5460a5ca5e4c156667e`.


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


## Project-wide adventure interaction standard — 27 Dec 2026

- User raised the creative bar for Leisure Suit Juan: richer classic adventure-game interaction, eccentric objects such as goose eggs and dummies, and item combinations that create new inventory objects.
- Canonical design playbook created: `docs/PUZZLE_DESIGN_STANDARD.md`.
- Puzzle continuity ledger updated: `docs/PUZZLE_PLOT_BIBLE.md`.
- Core approach: meaningful scenery gets a deliberate response; inventory has reusable tools, materials, components, consumables, clues, quest objects and occasional eccentric objects; support both item-on-hotspot and item-on-item crafting; recipes are explicitly authored with stable IDs, consumption/output rules, contextual feedback and persistent consequences.
- Fairness requirements: layered clues, no arbitrary brute-force combinations, no silent item destruction, no irreversible softlocks, duplicate reward protection and save/load/revisit tests.
- Goose eggs, dummies/mannequins/decoys and other oddities are approved ideation prompts only, not canon placements or recipes.
- Ferri's wrench, pliers, screwdriver, red paint, bucket and rope pickups are implemented but still lack assigned canonical puzzle uses.
- Next phase: scene interaction audit, canonical item registry, first complete multi-step puzzle design, then a source audit and implementation plan for generic item combination support. Do not invent solutions for existing unresolved story threads.


## Ferri exterior return entry aligned to updated artwork — 27 Dec 2026

- User supplied updated Ferri exterior artwork and requested Juan to appear in front of the entrance when exiting the interior.
- Canonical exterior `from-interior` entry moved to `(690,455)`, facing up, on the forecourt directly before the central double doors.
- Exterior Ferri entrance hotspot/object approaches moved to `(650,455)` and `(730,455)`. `exit-ferri-interior` bounds now `(480,135,410,290)` to match the visible double-door opening.
- Storefront collision remains solid above the forecourt. Regression test added for the entry point, exit bounds and reachable approach.
- Commits: scene `4fe8e8f0`, test `2118e7fd`. Workflow #658 and deployment #1876 pending at handoff; live visual QA is not yet complete.


## José's Ferri barter and Clara drink quest — 27 Dec 2026

- User established that José knows of a magic drink that makes Clara become a wild romantic beast. Juan must find and bring José its ingredients; José rewards one tool per ingredient.
- This is the intended way for Juan to earn tools he cannot afford. Ferri's six current pickups are unpaid shop merchandise, not free inventory.
- User also specified that if Juan tries to leave Ferri with unpaid goods, José tells him to return them and the goods are removed from inventory.
- Implemented: js/scene/ferri-shop-ledger.js tracks Ferri merchandise and confiscates unpaid items at the interior exit; it resets pickup flags so goods can be taken again. index.html now renders a text label for inventory items without dedicated icon art.
- Not yet implemented: José's visible actor/sprite and full conversation, exact drink ingredients and their source scenes, one-tool-per-ingredient reward mapping, item handovers, crafting the drink and Clara's state activation.
- Do not invent ingredient names or tool reward mapping without user approval/design work recorded in the Puzzle & Plot Bible.


## Ferri one-shot distraction + patinete scale — 27 Dec 2026
- Implemented a single counter-triggered fake request that sets persistent José distraction flags.
- The player can choose any one of the six Ferri merchandise tools. The first successful pickup consumes the global attempt; another item cannot be taken and the counter cannot be used again.
- Unpaid merchandise is confiscated at the shop exit. The one-time flags survive because they are part of gameplay flags/save state.
- Patinete riding animation is rendered at 90% height. Walking animation is unchanged.
- José artwork concept generated, but production sprite slicing/integration and visible walk-to-stockroom animation are not complete. Inventory icon assets are still pending.
