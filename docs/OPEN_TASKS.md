
- [ ] Browser QA Sprite Placer & Scaler in Scene Lab: add PNG, drag, numeric resize, rotation/flip/visibility, refresh persistence, publish readback, and verify identical in-game render. Latest source commits: `7d5b99d` and preceding Sprite Placer commits listed in CHAT_HANDOFF.md.

## Loading screen and scene asset readiness — 30 Dec 2026

- [x] Add “Juan moment, please…” startup loader with a real image-completion progress bar and purple/gold styling. Commit: `a994528a`.
- [x] Align the main startup loader panel to the top. Commit: `4e9691de`.
- [x] Restrict startup artwork loading to Juan's core sprites, essential UI art and the opening scene only; create scene background images lazily rather than requesting every background at boot. Commit: `0582d313`.
- [x] Add a compact in-game progress bar for scene-to-scene loading; keep the current scene visible until destination assets are ready, then activate the destination. Commit: `0582d313`.
- [x] Cache scene artwork and actor sprite sets after first load; defer patinete arrival positioning until destination readiness. Commits: `6b37ec24`, `c10fce1f`.
- [ ] Verify cold-cache startup and scene transitions on desktop and Android/mobile, including slow network, revisiting cached scenes and failed asset requests.
- [ ] If the full illustrated mockup is desired in the live loader, add its generated artwork as a hosted PNG asset; current implementation uses the existing Juan portrait.
## Shared actor rendering parity

- [x] Scene Lab now uses the same `runtime-scene-actors.js` renderer as the playable game for José, including canonical spawn, scale and clipping. The editor-specific José draw implementation was removed. Regression test added for actor filtering. Commits: `ad0c61a2`, `6fbb9332`, `8c73a779`.
- [ ] Verify Validate Scene Lab workflow and Pages deployment for commit `8c73a779`.
- [ ] Browser-check José visible behind Ferri counter in Scene Lab and playable runtime. Confirm clipping and scale against live background.
- [ ] Extend the shared actor path for José's LOOK/TALK interaction and stockroom distraction walk once his first static render is verified.

# Leisure Suit Juan — Open Tasks

Last reconciled: 2026-12-27

## Unified Scene Lab synchronization — current audit 27 Dec 2026

- [x] Consolidate gameplay publishing into one per-scene `PUBLISH ALL SCENE CHANGES` action. Removed the remaining Exit/Collision per-editor gameplay buttons and orphaned scale publisher function. Commits: `c376057d`, `7ea75c15`, `c10e9f38`.
- [x] Update regression coverage to require the central publisher and reject obsolete per-editor gameplay-publish controls. Commit: `85ed545e`.
- [x] Scene Lab validation workflow #623 on commit `95c8c82e` passed 210/210 tests.
- [x] Pages deployment workflow #1792 on runtime-fix commit `95c8c82e` succeeded. Later documentation-only reconciliation commits trigger a separate Pages redeploy; check the newest run before claiming those docs are live.
- [x] Gate Game Runtime gameplay input until published-scene requests and walkability-mask loads settle; keep canonical/polygon fallback on failures. Regression coverage passed in workflow #623 (210/210). Commits: `e9a3d1f7`, `95c8c82e`.
- [ ] Deploy Cloudflare Worker to Production after explicit approval. The manual workflow requires `deploy_production=true`; no Worker production deployment is confirmed.
- [ ] Verify on the deployed Scene Lab that exit geometry and metadata, avoid polygons and scale changes autosave to Cloudflare and survive scene switching/refresh.
- [ ] Publish the user's existing `juans-garden` collision map; GET `scene-gameplay:v1:juans-garden` and verify the exact nonzero obstacle count and polygon coordinates match Scene Lab.
- [ ] Verify Game Runtime loads that exact published record, then browser-test Juan and NPC collision, foot grounding, diagonal/corner clipping, exits and scale. Do not alter user-authored collision coordinates.
- [ ] Add version history and rollback to the published scene snapshot; current Worker record is latest-only.

## Ferri arrival and entrance verification — 27 Dec 2026

- [x] Add automatic post-scooter-arrival walk from the Ferri Exterior scooter approach toward the authored entrance approach, then transition to Ferri Interior. Runtime commit: `1c1406ad60c80e12dbd0c1e9e90593ee4dbfe76e`.
- [x] Use the same `SceneNavigator.isWalkable` authority for pathfinding and every player movement step; normalize click destinations and scene entry points to valid floor positions. Regression tests cover the Ferri arrival/entrance and grounded movement.
- [x] Replace the old `(245,430)` auto-walk target with a position derived from the authored `exit-ferri-interior` bounds: doorway centre plus 22px outside the threshold, currently `(240,387)`. Align the entrance object's interaction point and hotspot approach to `(240,387)` / `(300,387)`. Commits: `6a76430c`, `6b237334`.
- [x] Add regression coverage proving the route ends at the doorway threshold and stays walkable. Workflow #628 passed 212/212 tests. Commits: `57fc7d03`, `177cdadf`, `8da79d67`.
- [ ] Browser-test scooter arrival → automatic walk → interior transition, manual exit back through the visible entrance, and return positioning.
- [ ] Verify the new high-resolution Ferri interior and scooter-free exterior assets are served by the live asset store and render at the expected quality.

## Active
- [ ] Adjust TALK interaction positioning: when Juan talks to an NPC, the approach/standing position must be beside the NPC, never directly in front of them. Preserve a comfortable side-by-side conversation gap; verify approach navigation and final facing/spacing across scenes.
- [ ] Correct LOOK and conversation UI placement: LOOK feedback belongs in the text area below the scene; conversations/dialogue should appear in the upper floating dialogue panel. Verify both on desktop and mobile.
- [x] Separate character scale in the patinette flow preview: walking/standing Juan is fixed at 100%; the mounted ride animation defaults to 140% and has its own scale control. Commit: `7bba23c4`; deployment and visual browser verification pending.
- [x] Correct patinette flow-preview scene rendering: each of the two randomly selected transit stages now displays its own catalog background and authored travel direction; the destination arrival now draws on the canonical destination background while Juan rides in from the left to the `patinete-arrival` anchor before switching to walking. Commit: `c7788309` (flow preview cache version); browser verification still pending.
- [x] Integrate the temporary same-location patinete loop in canonical scene data: Outside Juan's Garden routes back to itself through the dedicated `patinete-arrival` entry point at the scooter approach anchor `(800,500)`. The flow preview now builds its world from the canonical Scene Registry/World Index instead of a hard-coded mock. This is a development/test loop only; playable `USE PATINETE` remains inactive pending runtime adapters, card/inventory gating and browser QA.
- [x] Add an isolated end-to-end patinette interaction flow preview using the real World Registry, Travel Manager, Runtime Bridge and mounted destination selector. Covers mount pause → CITY RIDES → departure → two Villena transit screens → arrival anchor → reverse-dismount pause. Mount/dismount artwork is explicitly marked pending; no invented animation is shown. Preview: `patinete-flow-preview.html`.
- [x] Add an isolated expanded route preview with two randomly selected, distinct transit scenes from the five-scene Villena catalog; avoid repeating the same unordered pair on consecutive journeys. Preserve each scene's authored direction and arrival from LEFT. GitHub Pages workflow #1115 succeeded on 2026-12-20; browser QA remains pending.
- [x] Import the Villena transit scenery packages through Upload Manager, including the corrected La Solana v02 clean ZIP; user confirmed import on 2026-12-20. Browser verification of the corrected La Solana asset remains pending.
- [ ] Create and approve ONE Juan mount/dismount pixel-art frame sequence. Mount plays forward; dismount reuses the exact same frames in reverse. Preserve complete scooter/feet silhouette; test at approved 140% scale against existing scooter anchor.\n- [x] Extend Patinete Runtime Bridge with an explicit asynchronous mount-animation callback. Destination selection now waits for mount completion; default callback preserves existing host compatibility.\n- [x] Add shared reversible boarding frame-order helper: forward for mounting, reverse for dismounting, with regression tests. This is sequencing infrastructure only; no authored boarding frames or runtime renderer integration yet.\n- [ ] Replace the explicit mount/dismount pauses in `patinete-flow-preview.html` with the approved single reversible boarding animation; verify approach → mount → CITY RIDES → ride → arrival → reverse dismount.\n- [ ] Wire approved mount/dismount animations into the game runtime and destination-specific arrival anchors. Keep `USE PATINETE` inactive until card/inventory prerequisites and all route prerequisites are verified.
- [x] Add an isolated patinette animation preview page linked from Scene Lab. It reads the canonical Outside Juan's Garden scooter position/depth scale and the eight canonical ride frames; it does not activate runtime travel or touch player saves.
- [x] Restore the original eight patinette ride frames (272×724) after v02 visual failure; user re-imported the v03 original-frame package and confirmed the 140% preview ground anchor is correct. Preview cache v7.
- [x] Add direct on-scene selection, dragging to move, and edge/corner handles to resize existing Scene Lab exits. Persist edits to the per-scene browser/cloud draft. Automated source regression test added; live mouse/touch QA remains pending.
- [ ] Live-test Scene Lab Cloudflare autosave on the deployed page: edit an exit rectangle and its metadata, edit an avoid polygon, change scale, switch scenes and refresh. Source now has a central 900ms Cloudflare autosave when the central publisher password is entered; live persistence/readback is not yet verified.
- [x] Implement authenticated per-scene Worker KV draft endpoints and Scene Lab cloud-sync controls. Drafts remain separate from canonical scene data; GitHub publishing remains an explicit reviewed step.
- [ ] Deploy the Worker API to Production after explicit approval, then verify cloud connect/save/restore from Scene Lab on mobile and desktop.
- [ ] Add published-scene version history and rollback for the unified Cloudflare scene snapshot. Current Worker stores only the latest `scene-gameplay:v1:<sceneId>` record.
- [ ] Verify the Scene Lab fix deployed from commit `d4259773d52094a78f757d10af0857d9c2db00a7`: canonical six-frame GIF path, cache-busting query strings and visible asset-load errors. User reports the old sunglasses Juan and sliding/no animation; do not mark fixed without visual confirmation.
- [ ] Repair visible OPEN/CLOSE rendering for dresser drawers, wardrobe and bedroom door. Verify each supplied R2 overlay is fetched and aligned to the 960×540 scene; clicks changing flags/status alone do not count as a working visual state.
- [ ] Rebuild the open-window composition so the opening is genuinely transparent and the Villena castle/outside view remains visible. A transparent overlay placed over a background that already contains closed glass/shutters is not sufficient.
- [x] User confirms `SC01_Scene1_Images_assets_v02.zip` has been uploaded through Upload Manager to `assets/`; Scene Lab code now points to the exact v02 paths. Remaining: independently verify asset delivery and browser-test the scene. The ZIP does not contain a bedside-drawer overlay, shutter-state overlay or foreground occlusion mask.
- [ ] Browser-test Scene 1 A* routes, narrow passages, object approach points, hotspot selection and character foot anchoring against the new 960×540 bedroom base. Static collision-radius checks passed for the current route anchors; this is not browser QA.
- [ ] Verify whether the Dropbox OAuth redirect URI shown in the setup screen has been added to the Dropbox App Console.
- [ ] Inspect current PR #6 Preview diagnostics and determine the exact remaining Cloudflare Preview configuration requirements. Do not expose secret values.
- [ ] Reconcile `docs/UPLOAD_MANAGER.md` verification section with the user-confirmed working upload flow and the deployed Cloudflare Worker preview. Distinguish user-confirmed upload behaviour from independently verified technical details.
- [ ] Reconcile `docs/CHAT_HANDOFF.md` old Vercel/Scene Lab deployment references with the current architecture and latest verified deployment evidence, without deleting still-valid historical notes.
- [ ] Recheck PRs #3, #5 and #6, current branch heads and Cloudflare deployment status before deciding merge/deployment steps.

## Juan's Garden — blockout v01
- [x] User approved the proposed composition and walk-plane.
- [x] Prepare 960×540 blockout background and JSON-free asset-only ZIP with exact `assets/scenes/scene-03-juans-garden/` path.
- [ ] User imports `SC03_Juans_Garden_Blockout_assets_v01.zip` through Production Upload Manager.
- [ ] After import confirmation, update canonical garden background asset path and verify asset delivery in browser.
- [ ] Browser QA: Juan routes to house door, road gate, flower bed and flowerpot; Bóbi roams independently without crossing obstacles or blocking interactions. Confirm Nigel is absent from the garden.
- [x] Wire MariCarmen's ten-frame gardening animation into the Garden Scene Lab actor layer; pause on LOOK/TALK and resume on LOOK timeout or End conversation.
- [ ] Browser QA: verify the uploaded ten gardening frames load, the animation aligns with the retained shrub, LOOK pauses/resumes, TALK remains paused until End conversation, and scene reset clears the interaction state.
- [ ] Integrate the same actor/interaction lifecycle into the playable game runtime when the Garden scene is promoted beyond draft.
- [ ] Review final scene art, hotspots and interaction states with user before marking scene complete.


- [x] Prepare provisional 960×540 composition and walk-plane proposal: rear house facade, left-side house door, right-side road gate, central flower bed/shrub, foreground route, flowerpot find, and independent Nigel/Bóbi roaming zones.
- [x] User approved the composition and walk-plane.
- [x] Add Juan's Garden as a Scene Lab `draft` with 960×540 walk-plane, initial obstacle geometry, entry point, house-door/gate/flower-bed/MariCarmen/pot hotspots, and Bóbi/Nigel actor definitions. No exit destinations were invented.
- [ ] Replace the generic draft placeholder with approved garden blockout artwork and import it through Upload Manager.
- [ ] Integrate MariCarmen's gardening animation as a visible scene actor/prop without losing the approved shrub composition.
- [ ] Browser-test Juan and Bóbi movement, MariCarmen's gardening placement, interaction approach points, hotspot selection and mobile rendering; confirm Nigel is absent. Refine geometry from observed QA.

## Rules
- Do not mark an item complete without evidence.
- Keep production deployment separate from preview deployment.
- Do not merge or deploy production without the required approval.
- Move completed items to a dated completed section rather than silently deleting their history.

## Completed
- 2026-12-20: Added per-scene browser-local autosave/restore for Scene Lab exit authoring, persisted create/edit/delete operations, unique ID allocation and stable selection after ID edits. Added regression tests. Commits: `be91105`, `5b50f74`. CI/Pages and user browser verification pending at handoff.
- 2026-12-19: Scene Lab now references the repository's canonical `assets/miami_walk_cycle_1-2-8-5-8-2_uncropped.gif` instead of the alternate `assets/juan-walk.gif`; cache-busting was added to Scene Lab asset requests and failed scene-layer loads are surfaced in the status panel. Commits: `f60b5a0`, `d425977`. Deployment and visual correctness still require verification.
- 2026-12-19: User confirmed that uploading works.

## Juan idle and walk asset integration — active

- [x] Correct Scene Lab renderer so the loaded walk GIF is actually drawn while Juan is walking; restore shared idle/walk character-height formula. GitHub commit: `e862a612cf25863f8485f9cb471695ebb28578a6`.
- [ ] Verify Juan's current idle/walk rendering in the Production Scene Lab. User visual confirmation remains required.

- [x] Inspect and validate the user-supplied asset-only ZIP: front idle PNG, six walk-frame PNGs and six-frame GIF.
- [x] User confirmed Juan assets are present in the Production Scene Lab.
- [x] Update Scene Lab idle renderer in GitHub commit `a24e8ad9e59d596d2c22e97a78c0f1efa3e792bb` to draw the new full-body idle PNG without the legacy split crop/tint.
- [ ] Visually test Production after hard refresh: asset fetch, idle scale, foot anchor, idle/walk transition and both scenes.
- [ ] Confirm visual approval in Production after browser QA.
- [ ] Run/record automated source checks and visual QA separately; do not mark user visual approval complete prematurely.


## Production-first migration
- [ ] Validate PR #7: Upload Manager and Dropbox integration on current main.
- [x] Integrate the current Juan sprite assets in the Production Scene Lab code.
- [ ] Verify Cloudflare Production Worker hostname and configured bindings without exposing secrets.
- [ ] Configure/verify Dropbox app key, app secret and 32-byte token encryption key in Cloudflare Production.
- [ ] Register the exact Production OAuth callback URI.
- [ ] Obtain final deployment confirmation, deploy to Production, and verify Upload Manager, Dropbox listing/download and asset delivery.

## Reusable Bóbi scene actor — foundation implemented

- [x] Generalise Bóbi activation to scene data. The bedroom now declares Bóbi's spawn, roaming settings, sprite paths and scale; Scene Lab checks the current scene's character configuration instead of hard-coding `scene===0` for rendering, movement and hit testing. Commits: `bc6cd6b` and `4d3c8bd`.
- [ ] Add Bóbi to each additional scene only when the user explicitly requests it, authoring scene-specific walkable/obstacle-safe roaming geometry and spawn positions. Test each placement in the browser, including Juan crossing, collision avoidance and Bóbi LOOK/TALK portrait.

## Bóbi Scene 1 — active

- [x] Generate and validate standalone 225×145 transparent Bóbi speaker portrait PNG.
- [x] Upload asset-only ZIP `Bobi-speaker-portrait-v1.zip` to Dropbox Deliverables.
- [ ] User imports/applies `Bobi-speaker-portrait-v1.zip` through Upload Manager.
- [ ] Add Bóbi's Scene 1 character/hotspot and route LOOK/TALK to Bóbi's lower-left speaker portrait.
- [ ] Add a handful of short, varied offline LOOK/TALK one-liners for Bóbi; verify the portrait appears during the response.
- [ ] Integrate Bóbi's clean walk/idle sprites and autonomous path-based roaming; test that Juan can navigate/interact without obstruction.


## Nigel — Juan's Bedroom integration <badge-placeholder>

- [x] Add Nigel as an enabled, data-driven bedroom actor only. El Pirata was subsequently removed entirely by user instruction on 20 Dec 2026.
- [x] Add Nigel's idle/walk sprite paths, roaming parameters, speaker portrait selection, LOOK/TALK responses, hit testing and shared depth sorting. Commits: `40b2aab` (scene config), `0c461ce` (Scene Lab integration).
- [x] Nigel assets uploaded/applied by user; Nigel and Bóbi are present together in Juan's Bedroom.
- [x] User confirmed Scene 1 bedroom scene completed after Nigel was enlarged to 150% and click hit-testing was fixed in commit `ad928ba`.
- [x] Production deployments for `ad928ba` succeeded.

## Scene Lab authority migration — active
- [x] Add stable canonical scene IDs to legacy runtime save data with backward-compatible numeric save loading; keep current playable scene scope restricted to Bedroom. Add regression tests and CI coverage.

- [x] Record user decision: Scene Lab is the authoritative scene editor and scene-definition source.
- [x] Inspect current `main`: identify duplicated hotspot definitions in Scene Lab and Game Runtime, and the partial shared registry/navigation foundation.
- [x] Define the first shared scene schema slice: stable hotspot IDs, bounds/regions, LOOK responses, verbs, approach points, state/action metadata, and registry validation. Broader animation/layer schema remains to be expanded.
- [x] Author all 13 current Bedroom hotspot geometry/LOOK/verb definitions in canonical `data/scenes/scenes.js` (legacy Scene Lab definitions remain until consumer migration).
- [x] Refactor Scene Lab static hotspot source to canonical scene definitions; hover/hit-test, context-menu verbs, LOOK responses and authored approach points now derive from shared scene data. Test state no longer touches browser player-save storage. Commits: `bbb3d39`, `d5cec0f`, `72d9022`.
- [x] Run Scene Lab consumer/schema CI successfully (GitHub Actions run #2, `50546757861`).
- [ ] Browser-test Bedroom, Living Room and Garden.
- [ ] Execute `tests/scene-schema.test.mjs` in CI/local environment; tests are authored but not yet run.
- [ ] Refactor Game Runtime to consume the same scene objects/hotspots/states without a second hardcoded scene definition.
- [x] Historical: El Pirata hotspot definitions were authored before the scene was removed on 20 Dec 2026.
- [ ] Regression-test El Pirata and all existing gameplay transitions/inventory/puzzle state after the shared-runtime migration.
- [ ] Run automated validation and browser QA. Scene approval remains a separate user visual sign-off.

## Shared scene schema milestone — 19 Dec 2026

- [x] Add canonical Bedroom (13) and El Pirata (12) hotspot definitions to `data/scenes/scenes.js`.
- [x] Extend registry validation for hotspot IDs, geometry, verbs, responses, approach points and state definitions.
- [x] Add automated test file `tests/scene-schema.test.mjs`.
- [ ] Run the new tests in an available CI/local environment. The attempted local run was blocked by unavailable network/DNS when fetching GitHub source.
- [x] Switch Scene Lab static hotspot consumers to canonical data. Legacy static hotspot array removed; character-specific Bóbi/Nigel hit tests and small action adapters remain intentionally.



## Scene Lab canonical consumer — 19 Dec 2026

- [x] Remove duplicate static hotspot array from Scene Lab and adapt canonical records for existing hit-testing and interaction renderer.
- [x] Drive context-menu actions from canonical `verbs`; retain Bóbi/Nigel character-specific LOOK/TALK handling.
- [x] Isolate Scene Lab from player save storage; reset state remains temporary and in-memory.
- [x] Add Scene Lab consumer test and GitHub Actions validation workflow.
- [ ] Confirm workflow result, then browser-test both scenes. No production deployment or visual approval is implied by these commits.
- [ ] Migrate Game Runtime to the same canonical hotspot data.

## World Map & Patinete Travel System — approved design, 20 Dec 2026

- [x] Add injected runtime orchestration bridge for the travel lifecycle; add regression tests and load it in the runtime HTML. This is infrastructure only; no playable travel adapter, routes, credits persistence or animation integration is claimed.

- [x] Record user-approved direction: the world is Villena and El Morrón; explicitly selected outdoor locations may have a scooter; Juan can also walk through authored physical exits. Patinete travel requires Sergio's valid ride card, uses one credit per journey, mounts Juan before opening the scooter's separate navigation window, then ride-out, ride-in, brake and reverse-mount dismount.
- [x] Define system ownership, scene/world data boundary, player-state separation, travel flow, acceptance criteria and implementation sequence in `docs/WORLD_TRAVEL_SYSTEM.md`. Commit: `22442228dd7ef106d52fc334448fc5d891e46bd0`.
- [x] Inventory current canonical scenes and record El Pirata as outdoor, with its rental scooter placed at the terrace (user-confirmed 20 Dec 2026). Bedroom is user-confirmed indoor; its exit destination remains unassigned.
- [x] Audit the five canonical scene definitions and record indoor/outdoor classification plus explicit scooter-placement status in `docs/WORLD_TRAVEL_SYSTEM.md` (source: `data/scenes/scenes.js`, current `main`). This is inventory only, not route approval.
- [x] User approved `outside-juans-garden` for production and inclusion in the outdoor destination pool. [ ] Author explicit route edges and arrival/departure anchors before enabling travel.
- [ ] Agree the route graph for Villena and El Morrón, including walking links, optional scooter links and explicit arrival anchors. Do not infer links from legacy transitions.
- [x] Record user clarification: scooters are optional per outdoor scene; indoor scenes connect to another indoor or outdoor scene; outdoor scenes may connect by walking exits at the left/right scene edge. Every exit and destination entry point is explicitly authored; no reverse links are inferred.
- [ ] Extend Scene Lab canonical schema/editor for scooter objects and explicit exit destinations (Leads to location/scene + target entry point), conditions, directionality and arrival anchors. No implicit/default destinations; verify legacy Bedroom → El Pirata wiring is not treated as canon.
- [ ] Implement and validate World Registry, mandatory ride-card/credit gate, mounted scooter navigation window, Travel Manager and Juan/scooter mount → ride-out → ride-in → brake → reverse-mount dismount flow.
- [ ] Enforce destination filtering: with 2+ credits show all otherwise valid unlocked outdoor destinations; with exactly 1 credit show only Sergio's designated return location; with 0 credits or no valid card block travel.
- [ ] Define and test credit consumption on completed journeys, safe cancellation before destination confirmation, interrupted-transition handling and save persistence.
- [ ] Add isolated Scene Lab travel testing; migrate Game Runtime; regression-test existing scenes.
- [ ] Browser QA and user visual approval. No implementation, asset creation or deployment has occurred as part of the design decision.


## Scene inventory confirmation — Bedroom, 20 Dec 2026

- [x] User confirmed canonical scene `bedroom` (Villena bedroom) is an indoor location; no scooter belongs there by default.
- [ ] Author the Bedroom's physical exit destination and target entry point in Scene Lab after the destination is explicitly chosen. Do not assume El Pirata; the legacy transition is not approved world canon.



## Bedroom exit authoring audit — 20 Dec 2026

- [x] Inspect current canonical Bedroom source: one physical-exit candidate, `bedroom-door`, hotspot at the right edge (`x=845..960`).
- [x] Identify legacy Scene Lab USE adapter to El Pirata, gated by `flags.roomkey`; explicitly classify it as prototype compatibility only, not approved world canon.
- [ ] Reconcile the Bedroom door object anchor (`x=40`) and interaction points (left side) with the right-side hotspot bounds and actual scene artwork.
- [ ] In Scene Lab, author an explicit exit record for `bedroom-door`, including physical exit position, travel mode, selected destination and target entry point. Keep destination unassigned until approved by user.
- [ ] Decide separately whether the Bedroom window/balcony should ever function as a physical exit; current source defines them only as interaction/state hotspots.


## Scene Lab asset delivery — 20 Dec 2026

- [x] Diagnose screenshot: relative asset URLs on GitHub Pages bypassed the Cloudflare Worker KV asset override route.
- [x] Change Scene Lab asset URL helper to route image requests through the production Worker /assets/* endpoint and refresh the asset cache token. Commits: 2e01f8d, b2c6f27.
- [x] Add regression coverage and clean Scene Lab validation workflow paths/test command. Commits: 53c05a3, fca0c45, 38267d1, f579b0f.
- [ ] Confirm latest Scene Lab validation run 50586741672 and Pages deployment run 50586741781 succeed.
- [ ] Browser-test on Android after hard refresh: Bedroom background and all uploaded overlays, Juan idle/walk sprites, Bóbi/Nigel, then El Pirata. Do not mark visual QA complete based on CI.
- [ ] If Worker asset requests fail, inspect exact Worker response and KV path listing before asking for any re-upload. Do not replace/delete existing assets.

## Scene Lab exit editor

- [x] Per-scene browser autosave and restore for exit drafts in the same browser profile.
- [x] One-click clipboard copy of a scene-scoped project patch, with JSON download fallback.
- [ ] Verify copy/download and draft restoration in the live mobile browser.
- [ ] Review each exported patch before applying it to canonical `data/scenes/scenes.js`; never infer destination links.
- [ ] Consider authenticated Worker-backed draft sync only if cross-device persistence is needed.

## Scene Lab cloud draft persistence — implementation in progress

- [ ] Add authenticated Worker KV endpoints for per-scene exit drafts and exact GitHub Pages CORS allow-list.
- [ ] Add explicit cloud connection in Scene Lab using the existing Upload Manager password; keep it in tab memory only.
- [ ] Validate draft scene IDs, exit count, unique IDs, rectangle geometry and payload size server-side.
- [ ] Run Worker dry-run and Scene Lab CI; review CORS/auth behaviour before deployment.
- [ ] Production Worker deployment requires explicit approval. GitHub canonical publish remains a separate reviewed action.

## Scene Lab cloud draft sync — code implemented, deployment pending

- [x] Worker KV draft API scoped to `bedroom` and `el-pirata`, with existing Upload Manager password authentication, exact GitHub Pages CORS allow-list for the draft endpoint, payload-size limits, unique exit IDs, 960×540 bounds and enum validation.
- [x] Scene Lab cloud connection control. Password stays in tab memory and the password input is cleared after the connection attempt. Local drafts are preserved when present; cloud drafts restore on a browser profile without a local draft.
- [x] CI validation for Scene Lab and Worker bundle was triggered on the latest source commit `a5ef4d9`; Scene Lab validation passed. Worker bundle dry-run is still running at handoff.
- [ ] Cloudflare Worker Production deployment and live API smoke test. Not deployed yet.
- [ ] End-to-end test of cloud save/restore across two devices/browser profiles.
- [ ] Direct GitHub publish is not implemented. Current safe flow remains copy patch into project chat, review it, then apply to canonical GitHub scene data.

## Juan's home in Villena — scene inventory clarification, 2026-12-20

- [x] Record home scene group in Villena: existing Bedroom (indoor), planned Living Room (indoor), planned Garden (outdoor).
- [ ] Design and author Juan's Living Room as a separate Scene Lab scene.
- [ ] Design and author Juan's Garden as a separate outdoor Scene Lab scene; decide independently whether a scooter is present.
- [ ] Define explicit exits and target entry anchors between the three home scenes. Do not infer reciprocal links.
- [ ] Add canonical scene records only after scene design/asset decisions are approved; do not invent IDs or route links.


## Scene 2 — Juan's Living Room — 20 Dec 2026

- [x] Create the first clean 960×540 Living Room background and SC02 v02 asset package (base, bump/normal, walkable mask, depth map, hotspot-ID map, annotated floorplan, manifest).
- [x] Upload `SC02_LivingRoom_assets_v02.zip` to Dropbox Deliverables and verify the exact file (1,057,266 bytes). Use v02, not the superseded v01 mockup.
- [x] Add canonical `living-room` scene with 13 hotspots, floor/obstacle polygons, depth scale and Juan entry point.
- [x] Add Bóbi and Nigel as enabled roaming actors with their existing sprite paths and separate spawns.
- [x] Add Living Room to Scene Lab selector/background loading and door interaction feedback.
- [x] Add schema and navigation regression assertions; Scene Lab CI run 50593066061 passed.
- [ ] Wait for GitHub Pages deployment run 50593066065 to complete, then verify the Production Scene Lab URL.
- [ ] Import `SC02_LivingRoom_assets_v02.zip` through Production Upload Manager and verify all files are applied at their exact paths.
- [ ] Browser QA: Juan, Bóbi and Nigel spawn and roam without crossing furniture; check route to garden doors, hotspot hit areas and background loading on desktop/Android.
- [ ] Refine walkable polygons, obstacle footprints and hotspot bounds from browser QA.
- [ ] Create separate Bathroom and Garden scene records before assigning either Living Room door an exit destination/arrival anchor.
- [ ] Improve the procedural bump/normal map and calibrate depth map; current renderer only softly composites the bump image and does not sample the map PNGs for lighting/navigation/hit testing.

## Living Room revised artwork integration — 20 Dec 2026

- [x] Generate revised 960×540 SC02 artwork and seven-PNG asset package with canonical assets/scenes/scene-02-living-room/ paths.
- [x] User confirmed the assets were imported through Production Upload Manager. Package name generated was SC02_LivingRoom_assets_v04.zip; correct the earlier chat label that said v05.
- [x] Align canonical Living Room background/map paths, hotspots, object anchors, collision polygons, actor spawns and entry point to the revised artwork.
- [x] Remove coffee table, separate armchair and sideboard from Living Room scene data.
- [x] Add full sofa footprint, corridor behind sofa, Bedroom door hotspot, open bookcase-cupboard state, orange pickup and family lockbox hotspot.
- [x] Add regression assertions for removed furniture, open cupboard, hotspots and navigation targets.
- [ ] Confirm GitHub Actions validation for commits 4bdcde9 and a89282f.
- [ ] Hard-refresh Production Scene Lab and verify all SC02 image paths resolve after import.
- [ ] Browser QA: Juan can move from entry through the right-hand lane and behind the sofa to the Bedroom-door approach, and reach the garden-door approach without crossing furniture.
- [ ] Verify Bóbi/Nigel spawns and roaming do not intersect the sofa, bookcase or dining set.
- [ ] Refine corridor width, obstacle footprints and hotspot bounds only from observed browser results.
- [ ] Do not implement Bedroom/Garden destination links until the target scenes and arrival anchors are authored.

- [x] GitHub Actions Scene Lab validation run 50595206634 passed for commit a89282f.
- [x] GitHub Pages deployment run 50595206613 completed successfully.

## Living Room bookcase cupboard animation — 20 Dec 2026

- [x] Create transparent 960×540 closed-cupboard overlay.
- [x] Add canonical open/closed state and OPEN/CLOSE hotspot verbs.
- [x] Add 220 ms eased overlay crossfade; LOOK reports current state; reset starts open.
- [x] Package asset-only ZIP and upload/verify `SC02_Bookcase_Cabinet_Animation_v01.zip` in Dropbox Deliverables.
- [x] Add schema and Scene Lab source regression assertions.
- [ ] Confirm latest Scene Lab CI and Pages deployment.
- [ ] User imports/applies the ZIP via Production Upload Manager.
- [ ] Browser QA: verify closed overlay loads, lockbox is hidden when closed, cupboard reopens, and transitions look clean on desktop/mobile.


## MariCarmen NPC-004 full asset production — 20 Dec 2026

- [x] Design master v02 approved; user GO received for full production.
- [x] Inspect current Juan master canvas reference (360×540 PNG).
- [x] Create 8 glamour walk-right transparent PNG frames at 360×540.
- [x] Create 8 mirrored glamour walk-left PNG frames; mark as mirrored fallback pending review.
- [x] Verify RGBA alpha, non-empty bounds, common canvas and foot baseline; create 180 ms preview GIFs, contact sheet and manifest.
- [x] Upload asset-only ZIP MariCarmen_NPC-004_Production_Part01_GlamourWalk.zip to Dropbox Deliverables and verify completion.
- [ ] Create garden/bikini walk cycles and independently authored directional movement sets.
- [ ] Create idle and talk/lipsync cycles for both outfits.
- [ ] Create individual facial-expression portraits and in-game speaker portraits.
- [ ] Create required static poses, turnarounds and interaction animations.
- [ ] Complete per-file and animation QA; revise manifest and production package.
- [ ] Import via Production Upload Manager; integrate and visually test in game.
- [ ] Obtain user's in-game visual approval before marking MariCarmen game-ready.


## MariCarmen NPC-004 gardening animation — 20 Dec 2026

- [x] Generate 10-frame garden watering/tending action sequence.
- [x] Export fixed-cell RGBA PNG frames, 180 ms loop preview, contact sheet and manifest.
- [x] Upload ZIP to Dropbox Deliverables and verify completion.
- [ ] Separate MariCarmen character layer from flower-bush scene prop for reusable production sprites.
- [ ] QA frame alignment, alpha edges and scene composition; import and test in-game.


## Juan's Garden — planned scene brief — 20 Dec 2026

- [x] Record the new Spanish/Mediterranean garden location in the Scene Bible as `planned`.
- [x] Confirm core composition: flower bed with MariCarmen gardening; retain the flowering shrub from her gardening animation as part of the planned artwork; one door to the house; one gate to the road.
- [x] Record Nigel and Bóbi as independent ambient roaming characters in this scene.
- [x] Approve a hidden find: old metal key fob concealed beneath a slightly uneven terracotta flowerpot beside the flower bed; reveal it by moving/lifting the pot. Puzzle purpose remains unassigned.
- [ ] Prepare scene blockout: camera/composition, walkable floor plane, obstacle/collision zones, and actor roaming areas.
- [ ] User approves blockout and walk plane before final background artwork.
- [ ] Design final 960×540 scene artwork and separate any required foreground/prop layers in the approved painted late-1990s adventure style.
- [ ] Separate MariCarmen's reusable character animation from the flower-bush prop only if/when needed for runtime; the combined animation remains a valid composition reference.
- [ ] Author scene definition, hotspots, house-door and road-gate exits, approach points, depth scale and collision geometry after blockout approval. Destination scenes/entry points remain unspecified.
- [ ] Add MariCarmen, Nigel and Bóbi scene-specific actor spawns/behaviour; test pathfinding, interactions and actor coexistence.
- [ ] Run visual/navigation/hotspot/touch QA and obtain user scene approval.


## Sergio's patinete rental offer — 20 Dec 2026

- [x] Story decision: Sergio has started a citywide electric patinete rental business; scooters are stationed at multiple city locations.
- [x] Story decision: Sergio offers Juan an access card for 25 rides in exchange for one orange.
- [ ] Verify the Living Room orange pickup's canonical item ID and inventory persistence across scenes.
- [ ] Author Sergio's LOOK/TALK dialogue and the GIVE orange trade response.
- [x] Story rule: the valid card is mandatory; each journey costs one credit; 25 credits comprise 24 freely selectable journeys and one reserved final return journey. With one credit left, only Sergio's designated return location is selectable.
- [ ] Assign Sergio's return location a canonical scene/location ID and arrival anchor.
- [ ] Define ride decrement timing, cancellation/refund behavior, card UI/state and save persistence; empty card cannot start another journey.
- [ ] Implement and test the trade as a deterministic offline game action; do not let AI dialogue directly grant the card.
- [ ] Author each rental patinete placement explicitly in its scene; do not auto-place one in every outdoor scene.
- [ ] Integrate rental-card availability with the World Registry/Travel Manager after those systems exist.



## Outside Juan's Garden — production approval and remaining integration — 20 Dec 2026

- [x] User clarified location is outside the garden gate, on the street side, not inside the garden.
- [x] Reuse the exact existing garden gate design from the opposite viewing side; no alternate gate design.
- [x] No rental signage, kiosk, booth or promotional display.
- [x] Sergio stands casually by the wall smoking his cigar; business is discovered through player questions.
- [x] User approved the scene for production; scene-level visual/content approval recorded.
- [ ] Keep Sergio, Juan and the parked patinete as separate transparent/gameplay layers.
- [ ] Author dialogue branches so questions reveal the rental business and later the 25-ride orange exchange.


## Sergio NPC sprite integration — 20 Dec 2026

- [x] Extract individual Sergio PNG frames: 6 walk, 3 idle, 4 talk.
- [x] Package only PNG assets with canonical `assets/characters/sergio/` paths.
- [x] Upload ZIP to Dropbox Deliverables and verify exact file.
- [x] Add Sergio as stationary NPC in Outside Juan's Garden scene data.
- [ ] User imports `Sergio_NPC_Assets_v01.zip` via Production Upload Manager.
- [ ] Verify alpha edges, scale, baseline, idle/talk/walk playback in production Scene Lab.
- [ ] Implement dialogue tree and orange-for-25-rides trade separately from sprite wiring.


## Sergio interaction events — 20 Dec 2026

- Sergio's idle behavior: cycle through the three authored idle poses with varied, non-synchronous pauses while he is present and not interacting.
- While a conversation is active, use the four-frame talk sequence; return to idle cycling when the conversation closes.
- The first departure is triggered immediately after the access card has been successfully handed to Juan, not when the conversation merely starts or when the offer is made.
- Departure must be an explicit Interaction Manager event named `SERGIO_WALKOFF`. It plays the six walk frames, moves Sergio to the right until fully off-screen, then marks him absent.
- Sergio remains absent while Juan has rides/credits remaining. Reappearance is triggered only when the final ride/credit has been consumed and Juan returns to the designated card-issuing location.
- This is approved behavior/design. Runtime Interaction Manager, ride-credit state, and event execution are not yet implemented. Do not fake this with a dialogue timeout or scene-local visual toggle.

- [ ] Add `outside-juans-garden` to the approved outdoor destination pool in world-map planning; author explicit gate and patinete route edges plus departure/arrival anchors before enabling travel.


## Patinete travel direction — user-confirmed global rule — 20 Dec 2026

- [x] Juan always rides left out of the source frame.
- [x] Juan always rides in from the left edge when arriving at any destination.
- [ ] For each destination, author the local ride-in trajectory, braking point, reverse-mount dismount position and final standing anchor while preserving the universal left-edge entry direction.


## Patinete direction contract implementation — 20 Dec 2026

- [x] Add shared `js/scene/patinete-travel.js` contract: depart leftward through the left edge; arrive from the left edge moving right.
- [x] Validate and preserve the scene-specific arrival anchor in a generated travel plan.
- [x] Load the shared contract from the game entry page.
- [x] Add direction/anchor validation tests to the Scene Lab CI workflow.
- [x] Connect the shared direction contract to the scene-agnostic Travel Manager; keep actual actor animation/runtime integration separate.


## Scene connection validation foundation — 20 Dec 2026

- [x] Add registry-level validation that each authored exit references an existing destination scene and a real target entry-point ID.
- [x] Add regression tests for valid connections, missing destination scenes, missing target entry points and no inferred reciprocal exits.
- [x] Include the tests in Scene Lab CI and push path filters.
- [ ] Verify the latest CI run for this change before treating the foundation as validated.
- [ ] Author the actual world connections and entry anchors only after explicit route decisions; do not infer them from legacy transitions.


## Dynamic World Registry — 20 Dec 2026

- [x] Make the destination catalogue data-driven and dynamically extensible, with no fixed scene list in runtime code.
- [x] Add explicit world-location registration with canonical scene references, environment, scooter access and directed connection data.
- [x] Validate destination location and target scene entry-point references without inferring reverse links.
- [x] Add discovery/story-flag/ride-credit filtering, including the reserved final return ride.
- [x] Load the World Registry in the game page and add dedicated CI tests.
- [x] Verify Scene Lab CI run 50620476048 (run #140): all tests passed, including dynamic World Registry and scene connection validation.
- [ ] Author world-location records, map positions and route connections only as scenes and links are explicitly approved.
- [x] Add scene-agnostic Travel Manager lifecycle/state machine on top of World Registry and shared travel-direction contract.
- [x] Add tests for mount/select/cancel/confirm/depart/arrive/dismount lifecycle, destination filtering, reserved final return ride, entry-anchor validation and one-time credit commit.
- [x] Load Travel Manager in index.html.
- [x] Verify the complete World Registry + Travel Manager suite in Scene Lab CI run #143 (50620895826), job 156198066146. Run #142 exposed two cross-realm test assertions; both were fixed before #143 passed.
- [ ] Build the illustrated mounted navigation UI as a reusable, data-driven component.
- [ ] Integrate the navigation UI and Travel Manager with the eventual canonical playable runtime, scooter actor animations, inventory/card state and player-save persistence.
- [ ] Do not claim the feature playable until browser QA confirms the complete travel sequence.


## Patinete mounted navigation selector — 20 Dec 2026

- [x] Add reusable destination selector driven by World Registry data, with no hard-coded destination list.
- [x] Show only explicitly authored map coordinates as markers; keep unpositioned destinations available in a list.
- [x] Add selection, confirm, cancel and Escape-key cancellation callbacks.
- [x] Load selector module and stylesheet from index.html.
- [x] Add navigation model regression tests and include them in Scene Lab CI.
- [x] Verify Scene Lab CI run #146 (`50621189179`), job `156198998079`: 47 tests passed, 0 failed.
- [ ] Wire the selector to the Travel Manager from the canonical playable runtime after mount animation completes.
- [ ] Integrate ride-out/ride-in/dismount animations, scene switching, Sergio card inventory state and persistent player save state.
- [ ] Author world-location map coordinates and route connections only when each location/connection is approved; no guessed geography.


## Canonical runtime hotspot geometry — 20 Dec 2026

- [x] Add an explicit adapter mapping the current Bedroom and El Pirata interaction hotspots to canonical Scene Registry IDs.
- [x] Use canonical bounds, LOOK text and authored approach points where available.
- [x] Preserve legacy-only decorative hotspot rectangles and existing custom interaction handlers.
- [x] Add adapter tests and include module/test in Scene Lab CI path filters and test command.
- [ ] Verify the new CI run and inspect any failures before calling this slice complete.
- [ ] Continue migration of gameplay actions/state into canonical scene data in small tested slices; do not remove legacy handlers until their behavior is represented and tested.
- [ ] Keep playable scope limited to Bedroom and El Pirata until additional scenes and transitions are explicitly integrated and approved.


### Runtime hotspot migration expanded — 20 Dec 2026

- [x] Expand explicit canonical mappings to ten Bedroom and all twelve El Pirata runtime targets with canonical equivalents.
- [x] Preserve legacy-only Bedroom decorative targets that have no matching canonical hotspot.
- [x] Expand mapping regression coverage.
- [ ] Verify CI after expanded mapping and test changes.
- [ ] Continue only after browser QA of hit areas and approach positions; canonical Bedroom geometry differs materially from the old runtime rectangles.


### CI regression repair — 20 Dec 2026

- [x] Correct stale adapter assertion for the now-canonical Bed target.
- [x] Restore Garden cast constraint: Bóbi is the only roaming pet; Nigel is absent from Juan's Garden.
- [ ] Verify the full Scene Lab CI suite after both corrections.


### Runtime interaction migration — 20 Dec 2026

- [x] Validate canonical hotspot action declarations against each hotspot's authored verbs.
- [x] Carry canonical action IDs/state keys through the runtime hotspot adapter.
- [x] Use the canonical Bedroom door action ID for its existing locked-door gate without changing the legacy transition.
- [x] Add schema/adapter regression coverage and trigger CI on `index.html` changes.
- [ ] Migrate remaining verb dispatch and object-state handling in small tested slices; preserve existing gameplay and do not infer scene exits.


### Canonical object-state migration — 20 Dec 2026

- [x] Add reusable runtime scene object-state manager initialized from canonical scene definitions.
- [x] Migrate Bedroom bedside drawer OPEN/USE, PULL, CLOSE and key visibility/hit-testing to canonical `bedroom.drawer` state.
- [x] Persist canonical `objectStates` in new saves and migrate legacy `flags.drawer` saves.
- [x] Validate hotspot state-key references and add regression tests.
- [ ] Browser QA: verify drawer interaction, key pickup, save/load, and old-save compatibility in the playable build.
- [ ] Select the next object state only after confirming its authored visual assets and exact interaction behavior.


### Visual state and browser QA blockers — 20 Dec 2026

- [x] Scene Lab CI run #169: 64 tests, 0 failures.
- [x] GitHub Pages run #778 succeeded; this does not represent Cloudflare production.
- [ ] Browser QA: drawer OPEN/CLOSE, key pickup, save/load and legacy-save migration.
- [ ] Import/confirm Bedroom state overlay assets. Declared dresser, wardrobe, window and door overlays were checked and are missing at their current repository paths.
- [ ] Implement/test canonical state overlay rendering before claiming visible open/closed object states or migrating another visual object.


### Playable Bedroom state overlays — 20 Dec 2026

- [x] Reuse Scene Lab's existing Bedroom overlay paths via the Cloudflare Worker asset store in playable runtime.
- [x] Render canonical dresser, wardrobe, window and bedroom-door states from the shared layer resolver.
- [x] Wire OPEN/CLOSE to canonical state for those four objects and preserve the bedroom door key gate.
- [x] Add the playable Wardrobe hotspot and canonical mapping.
- [x] Add overlay-layer resolver regression tests and include them in Scene Lab CI.
- [ ] Verify CI result and browser-test each visual state plus save/load.
- [ ] Bedroom drawer remains logical-only; its lack of a visual overlay is unchanged.


## Scene catalog status correction — 20 Dec 2026
- [x] Set Bedroom, Living Room, Juan’s Garden and Outside Juan’s Garden to `active` in the Scene Bible catalog.
- [x] Set El Pirata to `draft`; it remains authorable in Scene Lab but is not eligible as an exit destination.
- [ ] Verify the Scene Lab/Worker production deployment and test saving a draft for each active scene; confirm El Pirata is selectable for authoring but rejected as an exit destination.


## Patinete automation — Scene Lab → World Registry
- [x] Add a deterministic world-index builder that reads explicit canonical Scene Registry metadata and explicitly authored exits; never invent destinations or reciprocal routes.
- [ ] Add Scene Lab controls/schema for per-scene world-location metadata, environment, scooter presence/access, map coordinates and exit travel metadata; preserve draft-vs-canonical separation.
- [ ] Define how cloud Scene Lab drafts are reviewed/published into canonical scene data before they can feed the runtime world index.
- [ ] Explicitly approve and author selectable outdoor destinations, scooter placements, route connections and target entry anchors. Sergio's card-issuing/return location remains unassigned.
- [ ] Integrate the built World Registry with the runtime bridge, player travel state, authored animations and scene transitions; do not enable USE PATINETE before these dependencies exist.


## Patinete automation authoring
- [x] Add Scene Lab world-location and scooter authoring controls with validation and local draft export.
- [x] Add exit discovery and story-flag authoring fields.
- [ ] Extend Cloudflare Scene Lab draft API to persist world-location and scooter metadata together with exits without overwriting existing fields.
- [ ] Add review/import workflow to promote approved travel metadata from drafts into canonical `data/scenes/scenes.js`.
- [ ] Explicitly approve and author destination locations, scooter instances, route connections and entry anchors. Do not infer routes or assign Sergio's return location.
- [ ] Connect World Registry builder to runtime travel bridge only after approved route data and animation/transition integration are ready.


## Cloudflare scene draft import — 20 Dec 2026

- [x] Export all five Cloudflare scene drafts and review the returned exits/scaling.
- [x] Publish reviewed Bedroom, Living Room, Garden and Outside Juan's Garden exits into canonical scene data; preserve El Pirata as draft with no exits.
- [x] Publish cloud scaling where present and preserve canonical scaling when the export has no scale draft.
- [x] Add regression coverage for all imported exit lists, destination/entry-point validity and scaling multipliers.
- [ ] Verify latest GitHub Actions validation and intended production deployment; do not infer Cloudflare Worker production status from the GitHub Pages workflow.
- [ ] Browser QA each exit rectangle and test traversal/arrival in Scene Lab. Confirm one-way behavior is intentional; do not auto-create reciprocal exits without authored geometry.
- [ ] Consider a reviewed publish workflow so future cloud drafts can be promoted to canonical GitHub data without manual file editing.

## Cloudflare scene draft travel metadata sync
- [x] Extend the existing scene draft record to merge exits, worldLocation and scooter fields while preserving fields omitted from each partial update.
- [x] Keep legacy exit-only draft records readable and retain the existing authenticated per-scene API.
- [x] Add server validation for location identity/environment/map bounds and scooter identity/placement/approach/access constraints.
- [x] Add Scene Lab cloud connect, restore and save controls for travel metadata.
- [x] Add regression coverage for merge behavior and cloud editor wiring.
- [x] Verify GitHub Actions Scene Lab CI run #190 (`50630384159`): 76 tests passed, 0 failed.
- [x] Deploy the updated Worker to Cloudflare Production via approved workflow #121 (`50630834498`); Wrangler dry-run and production deploy both succeeded.
- [ ] Browser-test combined exit + travel draft round trips in Scene Lab, including partial saves preserving the other fields.
- [ ] Build the review/import workflow into canonical scene data; do not auto-publish drafts.


## Cloudflare Worker production deployment approval — 20 Dec 2026

- User explicitly approved deploying the updated Worker to Cloudflare Production after the successful Scene Lab CI validation (76 tests passed, 0 failed).
- Re-checked `.github/workflows/deploy-worker.yml`: manual `workflow_dispatch`; Wrangler dry-run always runs first; Production deploy runs only when `deploy_production == true`; uses Cloudflare GitHub secrets and Wrangler 4.135.0.
- The current GitHub connector exposes read operations and repository edits but no workflow-dispatch action. Therefore the production workflow has NOT been triggered and no live deployment is claimed.
- Manual trigger: GitHub Actions → “Deploy Leisure Suit Juan Worker” → Run workflow → select `main` → check “Deploy to Cloudflare Production after the dry-run succeeds” → Run workflow. Then verify the run's dry-run and deploy steps both succeed before browser-testing the combined scene draft API.


## Scene Lab connection tester
- [x] Add an isolated, read-only Scene Lab connection tester for authored exit destinations and arrival anchors; existing game runtime remains untouched.
- [x] Add automated tests for canonical exit/entry-point resolution and runtime isolation.
- [ ] Verify tester UI and all six authored connections in Production Scene Lab after deployment.


## Initial canonical travel metadata — 20 Dec 2026
- [x] Add stable world-location IDs and indoor/outdoor classification for all five current scenes.
- [x] Register the existing Outside Juan's Garden patinete using its already-authored position and approach point.
- [x] Keep unknown map coordinates and unapproved route edges empty; do not infer Sergio's return location.
- [ ] Add El Pirata's approved terrace scooter as an explicit physical scene object with reviewed position/approach before enabling scooter departure there.
- [ ] Build and browser-test the Scene Lab draft-to-canonical review/import workflow; Cloud Save browser round-trip remains unverified.


## Scene Lab transition testing — 20 Dec 2026

- [x] Extend Connection Tester to load a source scene and perform a Scene Lab-only transition through its selected authored exit.
- [x] Use the exit's exact destination entry-point ID and authored x/y/facing for arrival.
- [ ] Run CI and deploy current Scene Lab build.
- [ ] Browser-test every authored transition, including visual arrival placement.
- Scope boundary: no changes to the existing playable game runtime or player saves.

## Door-aware Scene Lab transition tester — 20 Dec 2026

- [x] Remember which source exit Juan used during Scene Lab test travel.
- [x] Match the unique reverse exit in the destination scene and place Juan at the nearest walkable point beside that doorway.
- [x] Restore Juan beside the exact original departure door when returning, including multi-scene backtracking.
- [x] Fall back to the authored target entry point when the reverse door is missing or ambiguous; never guess between multiple doors.
- [ ] Run Scene Lab CI and browser-test every authored connection after the relevant production deployment.
- Scope remains Scene Lab only; do not modify the existing playable runtime as part of this tester feature.


## El Pirata removal — 20 Dec 2026

- [x] User explicitly approved full removal of El Pirata.
- [x] Removed its canonical scene definition, Scene Bible entry, Scene Lab-specific portrait/dialogue adapters, legacy playable-scene entry and hotspot array, runtime hotspot mapping, and background asset.
- [x] Updated schema and runtime-adapter tests to reflect the four remaining canonical scenes and Bedroom-only legacy playable runtime.
- [x] Scene Lab CI run #233 (`50635364914`) passed on commit `c23c650`; GitHub Pages deployment run #917 (`50635364946`) succeeded.
- [ ] Browser visual QA after publication. Historical documentation references remain as project history and are not active scene registrations.


## Sergio patinete return location — confirmed 20 Dec 2026
- [x] Set the final ride-card return location to `outside-juans-garden`.
- [x] Reuse the exact existing arrival entry point `from-juans-garden` at `(505, 500)`, facing `down`; no duplicate anchor created.
- [ ] Author explicit scooter route edges to Outside Juan's Garden from approved source locations before enabling the final-credit destination.


## Verification — Sergio return point and complete El Pirata removal — 20 Dec 2026
- [x] Scene Lab CI #233 passed (84 tests, 0 failures).
- [x] GitHub Pages deployment #917 succeeded.
- [ ] Browser visual QA remains outstanding.
- [ ] Implement the actual patinete travel runtime, card state and explicit route edges; current work is infrastructure and canonical decision recording only.


## Patinete next implementation boundary — reconciled 20 Dec 2026
- [x] Reconcile the current world-travel inventory with the four canonical scenes after El Pirata removal.
- [x] Confirm only Outside Juan's Garden has an authored patinete and preserve Sergio's exact return anchor.
- [ ] Obtain/record an explicitly approved second scooter departure location before authoring scooter route edges. Do not infer a placement at Juan's Garden.
- [ ] Implement ride-card issue/trade and persistent Game State after the Living Room orange item and inventory interaction are in the playable runtime.
- [ ] Integrate the tested travel infrastructure into the production runtime, then add authored ride-in/ride-out and dismount animation hooks.


## User-confirmed world location inventory — 20 Dec 2026
- [x] Record the user's indoor/outdoor location list in the Scene Bible and project handoff.
- [ ] Design the eight planned locations individually before adding them to the canonical Scene Bible/Scene Registry: Supermercado Olandi; Ferri; Bar Luis, Avenida de la Constitución; Baraca, Plaza de Santiago; Castillo de la Atalaya; Plaza de Santiago; Teatro Chapí; Cabezo Redondo.
- [ ] For each new location, confirm scene concept/art direction and gameplay purpose before authoring scene geometry, hotspots, entry points or exits.
- [ ] Only after scene authoring, separately approve world-map placement, scooter presence and directed route connections. Do not infer these from outdoor classification.


## User-confirmed scooter locations — 20 Dec 2026
- [x] Record Castillo de la Atalaya, Plaza de Santiago and Cabezo Redondo as planned outdoor scooter locations.
- [x] Record that Juan's Garden and Teatro Chapí are not scooter locations under this selection; preserve the existing scooter at Outside Juan's Garden.
- [ ] When authoring each selected scene, add a separate scooter object/hotspot and explicitly design its scene position and player approach point; do not guess coordinates now.
- [ ] Only after scene definitions and entry anchors exist, author and validate directed scooter route edges and map positions.


## Patinete runtime bridge follow-up — 20 Dec 2026
- [x] Add an explicit dismount animation callback after destination ride-in/braking; keep the ride credit unchanged until that callback completes.
- [x] Close mounted navigation explicitly on destination confirmation.
- [x] Add regression coverage for callback order, navigation closure and post-dismount credit commit.
- [ ] Verify the new bridge regression tests in GitHub Actions. Latest observed runs were queued; do not mark validation passed until a completed green run is available.
- [ ] Wire the tested bridge into the playable runtime with real actor animation, scene transition and player Game State adapters. Keep patinete travel disabled until the ride-card state and explicitly authored source/destination route data are connected.


## Patinete ride animation adapter
- [x] Add a standalone eight-frame ride-cycle adapter using the canonical `assets/patinette/juan-patinete-ride-01.png` through `-08.png` paths; load it in the game entry point.
- [x] Add unit coverage for frame loading/order, looping timing, floor anchoring, unloaded images and invalid input. Local Node run: 5/5 passing.
- [ ] Verify all eight PNG requests resolve from the production Cloudflare asset store and visually inspect the riding frames in browser.
- [ ] Connect the adapter to a guarded runtime animation state, preserving current walking animation and interactions. Do not enable full patinete travel until authored routes, Sergio card state and arrival/departure anchors are complete.


## Temporary patinete same-location loop — 20 Dec 2026
- [x] Record user approval for Outside Juan's Garden as both temporary departure and arrival until more locations exist.
- [x] Add an explicit scooter self-connection to the existing from-juans-garden arrival anchor (505, 500), facing down.
- [x] Extend world-index ingestion and add a regression test for the explicit same-scene connection.
- [ ] Run Scene Lab CI and verify the same-scene Travel Manager + bridge callback sequence end-to-end.
- [ ] Connect ride animation, approach/mount/ride-out/ride-in/dismount callbacks and mounted selector to the playable runtime; keep USE PATINETE disabled until this is browser-tested.


## Patinete actor renderer hookup — 20 Dec 2026
- [x] Add an opt-in actor renderer that delegates walking to the exact legacy draw callback and advances/draws the eight-frame ride adapter only in riding mode.
- [x] Connect the renderer to the existing canvas draw loop behind an explicit `window.LSJGameActor.setRenderMode('walking'|'riding')` seam; default remains `walking`.
- [x] Keep the Bedroom walk path unchanged and guard ride drawing until the walk sprite has loaded to provide the existing actor-height reference.
- [x] Add renderer regression tests and include renderer/ride tests in Scene Lab CI.
- [x] Verify GitHub Actions Scene Lab CI run #247: 96 tests passed, 0 failed.
- [ ] Browser-render the ride cycle in the actual Outside Juan's Garden scene. Do not expose a gameplay action or connect the bridge until the scene/runtime/card prerequisites are complete.


## Villena patinette transit screens — 20 Dec 2026
- [x] Create separate Villena old-town street scenery for transit stage 1 (Juan rides right-to-left).
- [x] Create separate Villena plaza/fountain scenery for transit stage 2 (Juan rides left-to-right).
- [x] Export both backgrounds as 960×540, 256-colour assets without Juan baked into the scenery.
- [x] Add the ordered two-stage route presentation contract to patinette travel plans.
- [x] Extend the runtime bridge to await both transit-stage completion callbacks before destination entry.
- [ ] Import `LSJ_Villena_Patinette_Transit_Scenery_v01.zip` via Upload Manager.
- [ ] Implement a route-preview host that animates Juan at approved 140% scale across each screen, exits at the authored edge, then enters the destination from the left.
- [ ] Wire the tested sequence to the playable runtime only after route preview QA and ride-card/source/destination prerequisites are complete.
- [ ] Run Scene Lab CI and verify the bridge sequence tests pass. No production deployment without explicit approval.


## Parked patinete visual render — 20 Dec 2026

- Scene Lab now loads `assets/patinette/juan-patinette-parked.png` and draws it as a depth-sorted scene actor when the canonical scene definition declares `scooter.present`.
- Outside Juan's Garden retains the approved parked position `(790,465)` and approach point `(730,500)`. The existing hotspot and object record are reused; no duplicate scooter hotspot was added.
- Rendering uses the scene foot-Y scale curve and sorts against Juan/NPC actors by foot Y. Juan therefore naturally draws in front when his foot position is lower on screen.
- GitHub commits: renderer `415248b`; regression assertion `e828a66`.
- Current image is a concept asset based on the approved model's visual cues, not yet user-approved as an exact match to the canonical ride scooter. User asked to proceed with a best-effort design. Visual comparison in the browser is still required.
- Next: wait for GitHub Pages deployment, reload Scene Lab with cache refresh, select Outside Juan's Garden, inspect size/ground contact/occlusion, then adjust only from user screenshot feedback. No Cloudflare Worker deployment or runtime `USE PATINETTE` integration is included in this change.


## Scooter access adjustment — 20 Dec 2026

- Moved the temporary parked patinete in Outside Juan's Garden left from `(790,465)` to `(755,465)` to improve access and reduce crowding against the right-side tree.
- Moved Juan's approach point from `(730,500)` to `(700,500)`. Updated the object anchor, interaction points, hotspot bounds, and hotspot approach points consistently.
- Sergio remains at `(675,470)`; no NPC placement change.
- Fixed gameplay rule: exactly one patinette exists in the world. It is parked only at Juan's current location while not riding; during travel it is absent from both scenes, then appears parked at the destination on arrival. No pre-placed duplicate at scooter destinations.


## Latest placement revision — 20 Dec 2026

- User rejected the scooter beside Sergio because Sergio obstructed access. Moved the parked patinette to the right, in front of the right-side tree: `(850,465)`. Juan's approach point is now `(800,500)`. Object anchor, interaction points, hotspot bounds, and hotspot approach points were updated. Sergio remains unchanged at `(675,470)`.
- This is a new visual placement proposal awaiting browser screenshot QA; check clearance from the tree trunk and room to ride away before treating it as final.


## Parked patinette ground contact revision — 20 Dec 2026

- User feedback: the tree-side scooter appeared to float. Revised Outside Juan's Garden parking anchor to `(875,500)`, moving it closer to the right-side tree and lowering the wheel baseline to the scene ground line. Approach remains `(800,500)`; object anchor, interaction points and hotspot bounds/approaches updated.
- Browser screenshot QA still required. Confirm both wheels contact the paving and the scooter reads as parked against the tree, not embedded in it.
- Permanent scene-art requirement: every future scooter-enabled scene must reserve a dedicated parking footprint in the background composition, including ground contact, approach space and departure clearance. Add this to scene planning before backgrounds are finalized.


## Walk-to-scooter cut test — 20 Dec 2026

- Updated isolated `patinete-flow-preview.html`: Juan now walks from the Outside Juan's Garden entry area `(505,500)` to the parked scooter approach point `(800,500)` using the existing six Juan v2 walk frames. The parked scooter is rendered at `(875,500)`.
- Mount animation is intentionally skipped in this test: when Juan reaches the approach point, the bridge's mount-animation callback completes immediately and the preview shows the first canonical ride frame at the parked scooter. Departure then rides away from `(875,500)`.
- This is an isolated preview only. It does not activate `USE PATINETTE`, alter the playable runtime, change travel credits or deploy the Cloudflare Worker. Visual browser QA remains pending.
- Added regression assertions to `tests/patinete-route-preview.test.mjs` and added the flow-preview file to Scene Lab validation workflow path filters.


## Juan scale match and 3-second mount pause — 20 Dec 2026

- Updated isolated `patinete-flow-preview.html` so the mounted pose appears immediately after Juan reaches the scooter, then holds for exactly 3000 ms before the destination navigation opens.
- Reset cancels the pending delay, preventing a stale timer from opening navigation after reset.
- Matched the visible riding-Juan height to the existing walking sprite height: walking render height is `460 * 0.98 * 0.81 * scale`; ride canvas height compensates for its transparent lower padding using `724 / 596`, keeping the visible wheel baseline anchored. Both use the same scale control.
- This is still isolated preview behavior, not a change to the playable game runtime. Visual browser QA is pending.
- Regression assertions added to `tests/patinete-route-preview.test.mjs`.


## Patinette arrival stop before dismount — 20 Dec 2026

- Corrected the isolated flow preview: the arrival animation now uses an explicit endpoint at the original parked-scooter position `(875,500)` instead of the generic right-screen exit edge. Juan brakes and remains on-screen at the parking anchor before the dismount step begins.
- The dismount step remains an explicit placeholder because the approved reversible boarding frames have not yet been authored. Once available, the exact boarding frames play in reverse at this stopped position.
- Added a regression test for the arrival endpoint and dismount handoff. This changes only the preview/test/docs, not the playable runtime or Cloudflare Worker.


## Patinette direct walking-state handoff — 20 Dec 2026

- User confirmed the flow should remain animation-free for mounting and dismounting. No boarding frames or reverse playback are required for this flow.
- Updated `patinete-flow-preview.html`: after the ride-in brakes at the original parking anchor `(875,500)`, the renderer immediately switches from the ride cycle to the existing idle/walking Juan sprite. The parked patinette remains visible at the destination. The runtime bridge then completes the dismount phase and commits the ride credit.
- The mounted pause is 2 seconds before the destination selector opens. No production runtime, player saves, inventory, binary assets or Cloudflare Worker were changed.
- Regression test now verifies the stop anchor, direct walking-state switch, parked scooter and absence of reverse-boarding UI/hooks.


## Approved Outside Juan's Garden patinette parking reference — 20 Dec 2026

- User visually confirmed the parked patinette placement beside the right-side tree in Scene Lab. Treat the current placement as approved, not provisional.
- Canonical scene anchor remains `(875,500)` with approach point `(800,500)`. The approved screenshot shows both wheels grounded on the paving, clear access from the street, and separation from Sergio.
- Use this as the visual placement/ground-contact reference when composing future scooter-enabled scenes. Preserve the one-patinette world rule; do not pre-place duplicates at destinations.
- No coordinate or artwork change was needed for this approval.


## Next patinette scene-art step — 20 Dec 2026

- [x] User approved the Outside Juan's Garden parked patinette position beside the right-side tree. Canonical anchor `(875,500)`, approach `(800,500)`; screenshot confirms grounded wheels and clear access.
- [ ] For each planned scooter destination (Castillo de la Atalaya, Plaza de Santiago, Cabezo Redondo), design its scene composition with a dedicated parking footprint, approach room and clear departure lane before final background rendering. Exact placements must be scene-specific and approved; do not copy `(875,500)` across scenes.
- [ ] Keep the single-patinette world rule: no destination has a second parked scooter while Juan is riding. Move the one scooter's world state to the arrival scene.


## Five-screen patinette transit update — 20 Dec 2026

- [x] User confirmed import of transit scenery v03 through Production Upload Manager.
- [x] Added Avenida de la Constitución, Spanish campo and Estadio La Solana to `LSJPatineteTravel.TRANSIT_STAGES`, extending the existing Old Town and Plaza transit plates to five.
- [x] Expanded isolated route preview with five transit stages and individual test buttons.
- [ ] Browser QA: check all five assets load, then verify Juan's visible wheels against each road/paving baseline. All currently use provisional `Y=510`.
- [ ] Keep transit scenery separate from playable scene catalog. No runtime activation or Worker deployment.


## Five-stage route transition correction — 20 Dec 2026

- User reported the expanded route preview stalled after the second transit stage.
- Hardened the stage loop to advance the sprite position first, then evaluate the exit boundary, and explicitly resolve the next stage/arrival phase. Added per-stage completion logging and cache-busted preview asset version.
- Added regression coverage for all five catalog stage IDs and boundary transition sequencing. Await GitHub Actions and user browser retest; do not claim visual QA yet.


## Destination arrival direction correction — 20 Dec 2026

- User reported Juan entered the destination from the right and failed to stop correctly.
- Updated route preview so destination phase is explicitly initialized at `x=-180` (left edge), moves right only, and clamps to the canonical scooter parking anchor before stopping and resetting the ride animation.
- Corrected preview background allocation to load the source, all five transit backgrounds and destination (7 total), rather than the stale four-image array. Arrival-only control now tests the actual destination phase, not transit stage 3.
- Added regression checks for left entry, rightward clamped movement, exact scooter anchor stop, and seven background allocation. Await publication and user visual retest.


## Patinette transit actor visibility fix — 20 Dec 2026

- [x] Fix the complete flow preview renderer so the canonical eight-frame riding Juan is drawn during the `transit` phase as well as departure, mounted and arrival phases. Previously the scenery advanced through both transit screens while Juan was not included in the render-phase condition.
- [x] Preserve each selected transit stage's authored direction and entry edge; keep departure, destination ride-in, 100% walking scale and 140% riding scale unchanged.
- [x] Add a regression assertion that the flow preview includes the transit phase in its ride-render condition and invokes the transit animation.
- [x] GitHub Pages deployment run #1140 succeeded for commit `77d1a3b`.
- [ ] Browser-check the published complete flow and confirm Juan remains visibly riding across both selected transit scenery plates, including wheel/road contact. This is still isolated preview QA, not playable-runtime integration.


## Runtime hotspot region migration — 21 Dec 2026
- [x] Route playable Game Runtime static hotspot selection through `LSJRuntimeHotspotAdapter.hitTest()`.
- [x] Honor canonical hotspot sub-regions (including the two balcony-shutter regions) instead of treating every hotspot as its full bounding rectangle.
- [x] Preserve smallest-target-first priority and add regression tests for sub-regions, window/shutter separation, empty-space misses and overlapping hotspots.
- [ ] Verify GitHub Actions run #367 and deployment run #1269; browser-test Bedroom shutter/window targeting and the existing interaction set before marking the migration slice visually verified.
- [ ] Continue moving scene-specific interaction outcomes and approach-point selection out of legacy name/scene-index branches and into canonical scene data/action adapters, preserving existing puzzle and save behaviour.


### Validation follow-up — 21 Dec 2026
- [x] Correct the hotspot miss-test coordinate after CI showed (900,500) is inside the canonical Bedroom chair bounds; the test now uses an off-scene point.
- [x] Normalize the existing brass-key scene-schema fixture comparison across the VM realm.
- [ ] Obtain a fresh green validation run for latest commit 7f136c9. Run #367 failed on the two test assertions above; run #368 tested an earlier commit before both corrections were present. Deployment run #1269 was cancelled during the commit sequence.


### Final CI result — 21 Dec 2026
- [x] Latest corrected migration/test commit 7f136c9 passed Scene Lab validation run #370.
- [ ] Browser-test the deployed Bedroom shutter/window targeting and existing interaction set. Deployment run #1275 was cancelled; do not mark the visual migration verified until the hosted build is checked.


## Runtime canonical approach-point migration — 21 Dec 2026
- [x] Remove name-based approach-point branches from Game Runtime.
- [x] Resolve authored actor interaction points and canonical hotspot/pickup approach points through the shared runtime adapter.
- [x] Add canonical approach points to the Bedroom Brass Key pickup.
- [x] Add regression coverage for authored points, generic bounds fallback and missing bounds.
- [x] Scene Lab validation run #375 passed for commit ad72254da75748a1229863bc2d05319299d0e21a.
- [ ] Confirm deployment run #1287 and browser-test Bedroom interactions after publication.
- [ ] Continue migration of action outcomes and puzzle transitions into ID-based action adapters; preserve current save and gameplay behavior.


## Runtime canonical action and item-transition migration — 21 Dec 2026
- [x] Add shared runtime action adapter for canonical scene action IDs.
- [x] Move bedroom drawer, window, shutters, dresser, wardrobe, bedroom door and Living Room bookcase cupboard OPEN/CLOSE behavior to scene action definitions.
- [x] Move bedroom door PUSH response to canonical action data.
- [x] Move Brass key + Bedroom door puzzle mapping to canonical hotspot itemActions.
- [x] Resolve puzzle destination by scene ID and target entry-point ID rather than fixed runtime scene index.
- [x] Validate declared action IDs, item action references and action definition shapes.
- [x] Validation run #390: 153/153 tests passed.
- [x] GitHub Pages deployment run #1315 succeeded for commit 40df72fee597362b25b079b0501cc5f07523738e.
- [ ] Browser-test the deployed Bedroom drawer/door puzzle and Living Room bookcase state changes.
- [ ] Move Scene Lab preview interaction handlers onto the same shared action adapter so the authoring preview and playable runtime execute identical action definitions.


## Shared Scene Lab and Game Runtime action execution — 21 Dec 2026
- [x] Load the shared runtime scene action adapter in Scene Lab.
- [x] Route Scene Lab OPEN, CLOSE, USE, PULL and PUSH through canonical action IDs.
- [x] Preserve canonical itemActions in Scene Lab hotspot objects.
- [x] Use the same Brass key transition definition and destination entry point as Game Runtime.
- [x] Remove legacy Scene Lab bedside-drawer and bedroom-door callbacks and name-based object-state lookup.
- [x] Restore NPCs to canonical destination spawns after a Scene Lab transition.
- [x] Validation run #397 passed: 154/154 tests.
- [x] GitHub Pages deployment run #1325 succeeded for commit 83ac1a0c62be906e6e570734683095e9d129dbfa.
- [ ] Browser-test the deployed Bedroom drawer/door puzzle and Living Room bookcase cupboard in both Scene Lab and Game Runtime.


## 21 Dec 2026 — canonical LOOK and PICK UP migration

- [x] Move state-dependent hotspot LOOK text into canonical lookState metadata and shared description resolution.
- [x] Move character LOOK copy into canonical character interaction definitions.
- [x] Move Brass Key, orange and bedside pickup outcomes into shared canonical actions.
- [x] Validate pickup action IDs and availability-state references.
- [x] Remove Scene Lab name-based LOOK/PICK UP outcomes and use canonical actor IDs and shared approach points.
- [ ] Browser-test Bedroom drawer/key pickup and Living Room orange pickup in both Game Runtime and Scene Lab.
- [ ] Continue remaining name-based non-LOOK/non-PICK UP interaction outcomes after parity QA.


## Living Room foreground visibility correction — 21 Dec 2026
- [x] Remove the oversized foreground-occlusion rectangle that redrew the Living Room background over Juan and other scene content.
- [x] Add a regression assertion preventing that broad occlusion region from returning.
- [ ] Browser-test Juan walking across the full Living Room, including the route around the sofa, and confirm furniture/NPCs remain visible in front/behind the correct layers.


## Playable scene transitions
- [x] Wire canonical scene exits into the playable runtime. USE/OPEN on a hotspot overlapping an authored exit now walks Juan to the hotspot approach point and transitions to the authored destination entry point. Living Room ↔ Garden is covered in both directions. Automated regression tests and CI wiring added.
- [ ] Verify Living Room → Garden and Garden → Living Room in the deployed playable game, including Juan's walk-up, scene change, entry position, and no collision/path failure. Source commits: c7317d6, 0114b8e, 75af58b, 7a61df6.


## NPC movement and sprite polish
- [x] Make roaming NPC navigation honor each character's authored collisionRadius. Increased Bóbi to 18 px and Nigel to 22 px; added navigation/runtime regression tests. Automated validation and deployment pending; visual route QA remains open.
- [ ] Verify Bóbi and Nigel stay on the floor plane and clear all furniture in Living Room and Garden. Adjust walk polygons only against the actual background art if collision-radius tightening is insufficient.
- [ ] Inspect Sergio_NPC_Assets_v01.zip source frames, identify the low-resolution/white-alpha fringe cause, and prepare clean transparent exports at game resolution. Do not replace source artwork until reviewed.


## Dialogue Engine rollout — 21 Dec 2026
- [x] Add reusable data-driven turn-based Dialogue Engine with contextual choices, one-click response advancement, live flag conditions and End conversation.
- [x] Add compact purple/gold dialogue overlay over the existing scenery without changing the 960×540 scene canvas.
- [x] Preserve the lower speaker/status panel for cues, clues and game information.
- [x] Migrate existing Sergio conversation into dialogue node data without inventing new story facts.
- [x] Add dialogue engine unit tests for node rendering, turn order, conditions and conversation ending.
- [ ] Run dialogue engine tests in CI and resolve any failures.
- [ ] Browser QA: desktop and Android/mobile sizing, long lines, touch choices, end conversation and blocking of underlying scene interactions.
- [x] Establish shared canonical dialogue data consumed by Game Runtime and Scene Lab. Extract existing Sergio/MariCarmen dialogue without changing their authored content; add editable Nigel/Bóbi LOOK/TALK line pools. Commit: afd1317 (data), 3a28753 (runtime wiring), a9841d5/9acddd7 (dog line handling).
- [x] Add initial Scene Lab Dialogue Manager accordion for selecting NPC and LOOK/TALK or branching-tree JSON, validating edits, applying to the current session and exporting JSON. Commit: 77a1845.
- [x] Replace JSON editor with a visual node/response editor and editable dog LOOK/TALK line lists. Add protected Cloudflare draft save/load and explicit Publish to Game API. Worker stores published canonical data in Cloudflare KV; Game Runtime fetches the published record automatically. Commits: worker 6e51566, visual editor 78f3fef, runtime loader ba841b8, CI tests cf555f1/6a7aa28, payload fix 317837a/0de3fbf/2ef8c76.
- [ ] Add typed gameplay events and structured conditions, but only after runtime adapters support each event; add same-engine preview/test mode and browser QA of draft/publish/runtime loading.


## Conversation and Cloud Scene Draft audit — 27 Dec 2026

- [ ] Add a small pool of varied Nigel and Bóbi one-liners for LOOK/TALK, matching their established personalities. Manage these as lightweight response lists in the Dialogue Manager; no branching trees or multi-step conversations are required.
- [ ] Expand MariCarmen's dialogue beyond the current pre-Ring commitment line and short post-Ring branch. Add authored LOOK and item/story-state reactions when story scope is approved.
- [ ] Browser QA Sergio's current choice branches, Orange clue, direct Orange handover, card award, walk-off, USE PATINETE, ride-credit decrement and save/load persistence.
- [ ] Browser QA MariCarmen's Ring handover, portrait, 760 ms glamour walk, post-gift choices and save/load persistence.
- [ ] Implement the approved Ring/Crowbar flowerpot puzzle when the Ferri scene and Crowbar item are ready. Current canonical Garden data only LOOKs the pot and blocks PICK UP; no Crowbar item reaction or Ring reveal/pickup action is present in `data/scenes/scenes.js` or `index.html`.
- [ ] Decide and document the publishing path for Cloudflare scene-scale drafts. Cloud scale drafts are stored separately under `scene-scale-draft:v1:<sceneId>`; the playable runtime reads scale values from canonical GitHub `scenes.js`, not directly from Cloudflare draft storage.
- [ ] Resolve the export/canonical scaling differences before publishing: Garden export actor multiplier 0.8 vs canonical depth actor multiplier 1.0; Outside Garden export actor multiplier 0.9 vs canonical 0.95; Living Room export has no scale draft while canonical depth has actor 0.90 and no explicit NPC multiplier.
- [ ] Fix and regression-test the Bedroom locked-door exit. Confirmed source issue: the Bedroom exit rectangle overlaps the Bedroom door hotspot; `RuntimeSceneExitAdapter.findForHotspot()` resolves that overlap, and `index.html` transitions through the exit before the hotspot's `open-bedroom-door` / Brass-key gate can run. The current exit can therefore bypass the intended lock. Preserve the approved destination and entry point while making the lock authoritative.
- [ ] Validate that each exit rectangle aligns with the corresponding visible door/gate and does not create a second path around a locked interaction.


## Dialogue Manager — approved scope — 27 Dec 2026

- [x] Add a dedicated Dialogue Manager accordion to Scene Lab, using shared canonical dialogue data.
- [x] Manage dialogue content by NPC and interaction type: LOOK/TALK response lists for Nigel/Bóbi and branching conversation editing for Sergio/MariCarmen.
- [ ] Nigel and Bóbi must be editable in the manager: add, edit, delete and reorder their short LOOK/TALK one-liner pools. They do not need branching dialogue trees, quest flags or multi-step conversations.
- [ ] Sergio and MariCarmen retain full branching node/choice editing. Do not rewrite their established story content during editor implementation.
- [ ] Support response events with a typed allowlist and explicit validation. Initial event types to design/test: set or clear story flag, give/remove inventory item, add score, trigger an authored animation/action, and request a scene transition. Unknown event types must be rejected; event execution must go through existing runtime adapters and must not run arbitrary JavaScript.
- [ ] Add conditions to responses using a structured data schema compatible with existing live flag checks. Preserve current setFlags behaviour while migrating to structured events.
- [ ] Provide preview/test mode in Scene Lab that runs the same dialogue engine and shows the selected NPC portrait/speaker. Test actions must operate on isolated Scene Lab state and must not touch player saves.
- [x] Implement protected Cloudflare KV draft and publish endpoints and runtime loader in source. Validation #529 and Pages deployment #1621 succeeded.
- [ ] Run the repository's manual Cloudflare Worker production deployment workflow (deploy-worker.yml, deploy_production=true), then verify the published API, draft save/load and live runtime in browser. The Worker has not yet been deployed for this change.
- [x] Extract Sergio and MariCarmen dialogue definitions into shared canonical data; Game Runtime and Scene Lab consume the same schema.e same data.
- [ ] Add schema validation, dialogue graph validation (valid start node, unique IDs, valid next-node references, no orphaned choices where disallowed), event validation, CRUD tests, cloud round-trip tests and browser QA on desktop/mobile.

## Sergio walk-off regression — 27 Dec 2026

- [x] Fix screen-edge twitch caused by normal NPC walkable-floor correction snapping Sergio back while his scripted walk-off intentionally leaves the floor polygon.
- [x] Add regression coverage for leaving the screen, becoming hidden, and no longer rendering or responding to hit-tests.
- [ ] Confirm the Scene Lab validation workflow passes on the latest `main` commits.
- [ ] Browser QA: give Sergio the Orange, verify he walks fully off the right edge without twitching, then confirm he remains absent after the scene continues and after save/load.


## Ferri / José — new location work (27 Dec 2026)

- [x] Add Ferri exterior and interior scene definitions and promote both to active production status.
- [x] Register Ferri as a scooter destination from Outside Juan’s Garden, with reciprocal return and right-side arrival anchor.
- [x] Create separate 960×540 exterior/interior blockout backgrounds and package at canonical asset paths.
- [x] User confirmed upload of the high-resolution interior replacement and scooter-free exterior replacement to the Cloudflare asset store.
- [ ] Review and refine Ferri walkable polygons, obstacle polygons, entrance exit bounds, hotspots and scooter parking in Scene Lab.
- [ ] Test scooter departure from Outside Juan’s Garden → Ferri arrival → dismount → walk to left entrance → enter shop → exit back outside → return scooter trip.
- [ ] Create and approve José's revised production stylesheet (buzzcut, thick stubble, pointed nose with horizontal bridge, broad shoulders, original white/red Ferri uniform); produce transparent idle/talk/walk/counter-walk and appropriate-context guitar animation assets only after approval.
- [ ] Add José as a separate NPC in Ferri interior after stylesheet approval.
- [ ] Design José/Clara multi-stage dialogue and crowbar exchange; do not make crowbar immediately available.


## Ferri / José — new location work (27 Dec 2026)

- [x] Add draft Ferri exterior and interior scene definitions.
- [x] Register Ferri as a scooter destination from Outside Juan’s Garden, with reciprocal return and right-side arrival anchor.
- [x] Create separate 960×540 exterior/interior blockout backgrounds and package at canonical asset paths.
- [ ] Upload `Ferri_Scene_Blockout_v01_Upload.zip` to Cloudflare asset store; confirm both asset paths resolve.
- [ ] Review and refine Ferri walkable polygons, obstacle polygons, entrance exit bounds, hotspots and scooter parking in Scene Lab.
- [ ] Test scooter departure from Outside Juan’s Garden → Ferri arrival → dismount → walk to left entrance → enter shop → exit back outside → return scooter trip.
- [ ] Revise and approve José stylesheet v2 (buzzcut, thick stubble, pointed nose with horizontal bridge, broad shoulders, Ferri white/red uniform); produce transparent animation frames only after approval.
- [ ] Add José as a separate NPC in Ferri interior. No guitar or music props in shop scenery.
- [ ] Design José/Clara multi-stage dialogue and crowbar exchange; do not make crowbar immediately available.


## Sergio stale hotspot after departure

- [x] Root cause identified: static canonical `sergio` hotspot survives actor walk-off.
- [x] Runtime hit testing now excludes `sergio` while `sergioDeparted` is true in Juan's Garden.
- [ ] CI and deployed browser QA.

## Ferri scooter arrival
- [x] Load the selected destination scene's own background after the final intermediate scenery stage and animate Juan riding into that scene.
- [x] Dismount using the destination scene's authored scooter parking/approach coordinates and activate the destination scene after ride completion.
- [x] Add regression assertions for the final transit → destination background → dismount → scene activation sequence.
- [ ] Confirm latest CI and Pages deployment succeed; browser-test an actual scooter journey into Ferri Exterior, including right-side parking and walking to the left-hand entrance.


## Ferri production readiness follow-up
- [x] Promote `ferri-exterior` and `ferri-interior` from draft to active in the canonical scene catalog.
- [x] Record user-confirmed upload of both replacement backgrounds; preserve canonical asset paths.
- [ ] Verify both Cloudflare asset overrides resolve in the live game and visually inspect the 960×540 compositions.
- [ ] Live-test scooter arrival, automatic approach and entry, visible manual exit, return to exterior and return scooter journey.
- [ ] Review and adjust Ferri walkable/obstacle polygons in Scene Lab against the uploaded backgrounds.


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

- [x] Create `docs/PUZZLE_DESIGN_STANDARD.md` defining scene interaction coverage, inventory roles, item-on-object use, item-on-item crafting, eccentric objects, fair clues, contextual failure feedback, persistence and anti-softlock reviews.
- [x] Add the new standard and Ferri pickup inventory status to `docs/PUZZLE_PLOT_BIBLE.md`.
- [ ] Apply an interaction coverage audit to every active scene. Classify each meaningful prop as interactive, stateful, pickup, clue/atmosphere-only or intentionally inert.
- [ ] Create a canonical item registry with stable item IDs, descriptions, categories, acquisition sources, reuse/consumption rules and known uses.
- [ ] Design the first complete multi-step item-combination puzzle chain. Do not select a solution until the clues, item sources, dependencies and payoff are authored in the Puzzle & Plot Bible.
- [ ] Review Ferri's six pickups and assign intentional uses/combination candidates, without inventing a chain or consuming a unique item prematurely.
- [ ] Add reusable runtime support for inventory-item + inventory-item recipes and contextual item-on-hotspot actions, after auditing the existing inventory/action architecture.
- [ ] Add automated tests for recipe order, wrong combinations, output creation, input consumption, duplicate prevention, save/load, scene revisits and softlock safety.
- [ ] Keep goose eggs, dummies/mannequins/decoys and other eccentric objects as approved creative prompts only until a specific scene, acquisition and puzzle purpose are recorded.


## Ferri exterior return placement — 27 Dec 2026

- [x] Move the Ferri Interior return entry to the pavement in front of the central double doors in the updated exterior artwork.
- [x] Align exterior entrance hotspot and exit rectangle with the double doors; keep Juan's approach on walkable pavement.
- [x] Add navigation regression for the return entry and reachable approach.
- [ ] Verify validation workflow #658 and Pages deployment #1876.
- [ ] Manually test leaving Ferri Interior and confirm Juan appears centered in front of the exterior double doors without clipping into the storefront or standing too far away.


## José / Clara special drink and Ferri barter quest — 27 Dec 2026

- [x] Make inventory items without dedicated icon art visible by rendering their names in the inventory slots.
- [x] Add a Ferri merchandise ledger for the six shop pickups.
- [x] On attempted exit, have José object to unpaid stock, remove it from inventory and restore its pickup availability.
- [ ] Add José as a visible scene actor with approved production sprite, talk/idle/walk animation and portraits.
- [ ] Author José's branching conversation explaining the special drink and the ingredient-for-tool barter.
- [ ] Decide and document the exact drink ingredient list and source scene for each ingredient.
- [ ] Map one specific tool reward to each ingredient and implement one-time handovers, paid flags and inventory feedback.
- [ ] Implement item-on-José GIVE interactions with contextual wrong-item feedback.
- [ ] Implement drink crafting/preparation and Clara's state activation only after the complete recipe is assembled and delivered.
- [ ] Test confiscation, paid-tool persistence, repeat handovers, save/load, wrong ingredients and softlock safety.


## Ferri first-tool distraction clarification — 27 Dec 2026
- [ ] Implement one stockroom distraction opportunity: Juan chooses any one Ferri tool as his target, then uses a fake customer request to send José into the stockroom. This opportunity is available once total, not once per tool.
- [ ] Have José physically walk into the stockroom and be absent while Juan attempts the chosen pickup; persist the used flag across scene revisits and save/load.
- [ ] Enforce the shop exit rule: Juan must return the unpaid tool before leaving. Returning it does not reset the one-time distraction.
- [ ] Ensure no second tool can be taken by repeating the trick. Other tools are acquired through the ingredient-for-tool barter quest.
- [ ] Test first-use success, second-use refusal, leaving with the wrench, returning/re-entering, and save/load around the one-time opportunity.


## Ferri one-shot distraction implementation — 27 Dec 2026
- [x] Add one shared stockroom distraction trigger at the Ferri counter. The fake customer request can be used once total.
- [x] Gate all six Ferri merchandise pickups behind the distraction-used flag; the first successful pickup sets a global tool-attempt flag.
- [x] Prevent a second counter distraction and prevent taking another tool after the first attempt.
- [x] Keep unpaid-stock confiscation at the exit, with José's reminder that the one chance is gone.
- [x] Scale the patinete riding animation render height to 90%; normal walking scale is unchanged.
- [ ] Replace the temporary narrative stockroom departure with José's final production sprite and walk animation, and animate him into the stockroom.
- [ ] Split the generated José/tool concept art into approved transparent production assets and wire the six dedicated inventory icons.
- [ ] Manually test the deployed sequence, including save/load and exit/re-entry.


## PZ-005 — Estudiantes-inspired parade outfit

- [ ] Design and implement Juan's simplified Estudiantes-inspired parade costume and mission.
- Approved finished costume pieces: clean black outfit, large white gola, black cape and oversized white wooden spoon.
- Reyes owns the black outfit and is feeling lucky. He wants scratch lottery tickets in exchange. When Juan gives him the tickets, Reyes immediately hands over the outfit.
- The outfit is received dirty. Juan can carry it but cannot wear it until it has been washed. Washing is a separate puzzle step, not a condition of the trade.
- Compact remaining material requirements: white fabric (gola), black fabric (cape), large wooden spoon and white paint (spoon). Do not add small sewing notions or tools as separate inventory items.
- Dirty outfit becomes a clean, wearable outfit after the washing interaction.
- [ ] Creative lead: Reyes may need replacement clothing after handing over his black outfit. Explore a comic lingerie acquisition for him, but do not assume the exact garment/source or implement theft until approved.
- [ ] Creative lead: investigate a kayak paddle or similar oversized long-handled object as the base for the giant white spoon. Not yet a final choice.
- [ ] Decide where scratch lottery tickets are found.
- [ ] Decide where/how Juan washes the outfit.
- [ ] Assign fair, clue-supported Villena sources for white fabric, black fabric, wooden spoon and white paint.
- [ ] Define crafting interactions, item states/IDs, clues, dialogue, save/load behaviour and final parade mission payoff.
- Keep PZ-005 separate from José's ingredient-for-tool barter and Clara's special drink.
- Superseded: the knight helmet, Metal Bucket and Hammer concept is cancelled for this quest.


## José v3 animation production — 27 Dec 2026

- [x] User approved José v3 appearance and authorised full asset production.
- [x] Re-audit current `main`, production rulebook and actor runtime before asset work.
- [x] Produce first standalone full-body RGBA master pose; package includes 720×1560 registered PNG, light/dark previews and manifest.
- [ ] Produce a coherent 4–8-frame idle loop as individual RGBA PNGs.
- [ ] Produce talk frames and individual speaker portraits matching the dialogue panel.
- [ ] Produce the walk directions actually required by Ferri actor movement (minimum six frames per required direction); verify actor renderer direction handling before choosing assets.
- [ ] Produce counter/work interaction frames as separate transparent character frames, with counter treated as scene art/occlusion rather than baked into reusable actor sprite unless the renderer requires a documented one-off composite.
- [ ] Run alpha, dimensions, foot-anchor, frame-seam and visual consistency QA; complete manifest and preview animations from approved individual frames.
- [ ] Integrate José into Ferri `scene.characters`, speaker portrait and LOOK/TALK interactions only after asset QA; test counter occlusion, depth scaling and stockroom walk-off/return.
- Guitar performance is optional and off-site; do not include it in Ferri shop animation set.


## Interaction reliability — 27 Dec 2026

- [x] Add expanded fallback approach-point search and path recovery for scenery interactions. Deployed in `f553e91e`.
- [x] Restore explicit Brass key to Bedroom door action dispatch while preserving `roomkey` gate. Deployed in `f553e91e`.
- [ ] Browser QA: test bedroom door OPEN while locked, OPEN after Brass key pickup, Brass key USE on door, and interaction approaches around bedroom furniture and doors.
- [ ] Investigate existing unrelated CI failures: patinete ride-animation foot-anchor expectation and Ferri hardware-store pickup/stockroom state test.

## José bust runtime guard and inventory PNG correction — 29 Dec 2026

- Production `index.html` now resolves the José bust dialogue through `window.LSJJoseBustDialogue` with an inline fallback. This prevents an uncaught ReferenceError if the external `js/scene/jose-bust-dialogue.js` global is unavailable at runtime. The external canonical dialogue file remains included in the script sequence.
- Inventory references for Ferri tools and José's reward tools point to `.png` paths. The Worker deployment workflow `.github/workflows/deploy-worker.yml` already converts every `assets/inventory/*.svg` source into a 128×128 PNG using Sharp before the Worker dry-run/deploy. Keep the `.png` references; do not switch them back to SVG. Source SVGs remain authoring inputs only.
- Inline JavaScript syntax check: all 30 scripts in `index.html` parse successfully. GitHub Pages push workflows were queued for the code commits, but the game in the user's screenshot is the Cloudflare Worker. Worker deployment is manual (`workflow_dispatch`, `deploy_production` defaults false) and has NOT been run from this session. Production Worker visual QA remains pending.
- Some older non-Ferri inventory entries still reference PNG paths not present in the repository (Orange, Ring, Crowbar, Patinete card); inventory artwork coverage needs a separate asset audit. Do not claim every inventory item has a valid PNG until those are supplied/created and checked.

## Begoña — Cervecería 101 bartender

- [ ] Inspect the actual Begoña Library stylesheet and verify whether production-ready transparent sprites, animation frames and a speaker portrait exist.
- [x] Add Begoña (NPC-013) as the bartender in `cerveceria-101-interior`, positioned behind the existing bar counter with the existing counter occlusion. Runtime and scene data integrated; browser QA remains pending.
- [ ] Author her LOOK/TALK dialogue and any bar-service interactions only after the user defines the character voice and gameplay role.
- [ ] Test actor rendering, interaction approach, dialogue portrait, scene re-entry and save/load behaviour. Preserve the current Cervecería scene geometry unless a verified placement issue requires a targeted change.


## Begoña bartender animation and terrace service

- [ ] Verify Begoña's existing stylesheet and available production sprite/animation assets; preserve her established identity.
- [ ] Produce/integrate the approved bartender appearance: high heels, nylon stockings and pronounced/full bust, with consistent transparent sprite proportions and foot anchor.
- [ ] Keep Begoña behind the bar only while her feet are inside the authored behind-counter zone; switch her dynamically to customer-side depth sorting as she walks out from behind the counter. Never permanently pin her to the behind-counter layer.
- [x] Implement the temporary continuous walk test from the interior bar to the doorway, across the scene handoff and to the exterior meeting-table approach. Production and Scene Lab use the same sequence; runtime one-way walking and hidden actor transfer are implemented. Return-to-bar choreography is not included.
- [ ] Produce/integrate a dedicated transparent Begoña speaker portrait and show it in the established lower-left speaker panel during LOOK/TALK and dialogue. Verify the portrait asset and speaker-panel behaviour; do not substitute the full-body master or a generic placeholder.
- [ ] Leave exact dialogue, menu, order/payment mechanics and puzzle dependencies for explicit design; do not invent them.
- [ ] Test interior idle placement, door traversal, terrace walk path, order-taking position, return to bar, scene re-entry and save/load.

## Scene Lab mask and occlusion editor

- [x] Add an interactive Scene Lab polygon editor for foreground occlusion masks and actor-layer zones, including vertex drag, add/remove vertex, rename, duplicate, delete, reorder, pixel snapping and zoom/pan controls. Initial implementation commit: `985ab4ee`; follow-up interaction/zoom commits: `58a1274f`, `d3cb858b`, `300f423a`.
- [x] Integrate mask and layer data into the central PUBLISH ALL SCENE CHANGES workflow, with Worker validation, draft persistence, live publication and read-back verification. Worker commits: `065afce1`, `8db2c9d4`, `4959c0df`.
- [x] Make Production consume published foregroundOcclusion and layering fields from the same gameplay snapshot. Commit: `8a73d0dd`.
- [x] Add regression tests and CI coverage for the editor and shared publish/consume path. Commits: `a633ac1d`, `ec94f370`, `5bb61489`.
- [ ] Browser-test editing at desktop and mobile canvas sizes, zoom/pan and vertex hit targets; verify autosave and central publish/read-back in Cloudflare.
- [x] Add NPC selector and render-order selector to actor-layer-zone editor; options are populated from the current scene's character definitions and actor render passes, with clear behind/in-front-of-foreground labels.
- [x] Make Scene Lab preview apply actorLayerZones to NPCs using their foot position, matching Production's zone-resolution rule.
- [ ] Browser-test the new selectors and zone preview at desktop/mobile sizes. Acceptance: assign Begoña to behind-counter, move her outside the zone and confirm customer-side; verify her depth relative to the foreground pass and confirm Ferri Interior is unaffected.


## Replace actor zones with per-mask NPC ordering — 1 Jan 2027

- User explicitly directed that the Actor Layer Zone setting be removed and replaced with per-foreground-mask NPC ordering.
- Mask & Occlusion Editor now exposes foreground masks only. Selecting a mask shows every enabled NPC in the scene with a BEHIND / IN FRONT assignment stored on that mask as actorOrder.
- The old separate actor-zone polygon workflow is removed from the editor. Existing foreground polygon points and IDs are preserved.
- Production and Scene Lab use the shared drawMaskOrderedActors renderer, which topologically orders NPCs and foreground masks from their per-mask assignments. Juan remains drawn after the mask stack in scenes using foreground masks.
- Cervecería 101 Interior Begoña is assigned behind both existing masks (beer-draft and bar-front). Their geometry is unchanged. The obsolete Cervecería actorLayerZones entry and render-pass configuration were removed.
- Regression tests updated for per-mask assignments. Browser QA and CI/deployment are still required; do not call this live or visually verified until both complete.


## Begoña NPC-013 animation production — 1 Jan 2027

- [x] Approved Begoña master image saved and documented as the mirrored idle source; runtime mirror is the intended left/right idle handling. This is one master pose, not a completed multi-frame idle cycle.
- [x] Dedicated speaker portrait uploaded and wired to Begoña's sprite.portrait path; portrait integration is separate from animation production.
- [ ] Audit the actual uploaded Begoña idle master, stylesheet and available animation assets, including exact dimensions, alpha, asset URLs and renderer canvas/foot-anchor requirements. Do not infer the upload asset exists in GitHub just because Upload Manager processed it.
- [ ] Record Begoña's per-animation registered canvas and foot baseline using the NPC asset production standard and approx. 180% on-screen-height source-detail target.
- [ ] Establish which animation to produce first and its intended action/direction/timing/frame count with the user. Do not invent a walk route, service animation or cycle timing.
- [ ] Produce one source-locked proof frame using the approved master as direct visual reference; preserve face, proportions, outfit, stockings, heels, apron, colours and painterly rendering. Obtain explicit user approval before producing the remaining frames.
- [ ] After proof approval, produce individual transparent RGBA PNG frames on one common canvas, with consistent foot baseline, scale, lighting and clean alpha edges. Test against light and dark backgrounds.
- [ ] Package approved frames in an image-only ZIP using exact canonical assets/characters/begona/... paths; inspect archive contents, dimensions and alpha before delivery.
- [ ] Verify Upload Manager import, live asset URL, runtime mapping and in-game animation independently. Test idle mirroring, frame timing, floor contact, bar occlusion and Scene Lab/Production parity.
- [ ] Keep existing per-mask assignments and polygon geometry unchanged throughout animation work. Do not alter scene mask settings as part of character animation.

- [ ] Browser-test Begoña's bar-to-terrace movement in both Production and Scene Lab, including foot/depth anchoring, walk-cycle playback, table arrival, scene re-entry and save/load. Confirm the actor does not pop, duplicate or remain stranded.

- [ ] Browser QA: switch repeatedly between scenes in Scene Lab and confirm each selected scene's own background artwork loads, including scenes later in the filtered Scene Bible list. Confirm Begoña's interior spawn is 10 px higher behind the bar.


## Leo — Cervecería 101 daytime terrace sequence
- [x] Add Leo's request dialogue without choosing a drink.
- [x] Connect Leo's TALK interaction to the existing Begoña service sequence in Production and Scene Lab.
- [x] Add Leo's post-service lines and hide his daytime terrace actor after his farewell.
- [x] Document the new flags and keep the party/night appearance out of scope.
- [ ] Run dialogue-data tests and scene validation after the latest commits.
- [ ] Browser-test the full Leo → Begoña → unpaid order → Begoña returns → Leo farewell/departure sequence in Production and Scene Lab.
- [ ] Verify save/load persistence for `leoTerraceOrderRequested` and `leoLeftCerveceria`; verify Leo does not reappear during the daytime after leaving.
- [ ] Implement Leo's later party appearance only when the night-party scene/state is authored.
