# Leisure Suit Juan — Chat Handoff

Last updated: 2026-12-16 21:35 UTC
Repository: https://github.com/hilgerssidney-bot/leisure-suit-juan
Branch: main
Stable Scene Lab: https://hilgerssidney-bot.github.io/leisure-suit-juan/scene-lab.html

## How to resume in a new chat

Read this file first, then read `docs/PRODUCTION_RULEBOOK.md`. Treat both as project source of truth. Do not ask the user to repeat decisions already recorded here. Inspect the live repository and latest deployment before making claims about status.

At the end of every work session:
1. Update this handoff with the current state, latest commit/deployment, what was tested, known bugs and the exact next action.
2. Update `docs/PRODUCTION_RULEBOOK.md` only for durable production rules and approved decisions, not temporary task status.
3. Commit both updates with the code/assets they describe.
4. Never mark something tested or approved unless the user has actually checked it.

## User workflow and expectations

- The user uses “Go” to mean continue the agreed work and execute the next practical step.
- Communicate in Dutch, briefly and directly.
- Do not repeatedly ask for decisions or files already supplied and recorded.
- Do not redraw or regenerate an already approved asset when the task is to integrate the existing one.
- Be explicit about what is actually committed, deployed and verified. A successful build alone does not prove visual correctness in the browser.
- The user expects continuity between chats. This file is the handover mechanism; update it as part of the work, not as an optional extra.

## Project rules and character references

- `docs/PRODUCTION_RULEBOOK.md` is the authoritative production rulebook. Read it before asset, scene, character, animation or interaction work.
- Approved art direction: polished hand-painted late-1990s point-and-click adventure art, not photorealism.
- Juan: broad shoulders, user's facial likeness, white suit and light-blue shirt, full feet visible, no cropped shoes.
- Scene Lab must remain spoiler-free, allow direct scene selection and reset, and use test-only state.
- User approves scenes and animation visually before they are marked tested/approved.
- The primary consolidated character reference is the Library file **Spelpersonageblad Leisure Suit Juan.png** (Library file ID `libfile_2420f7dbeaf081918eed4abc6142e989`). It contains the overall Juan design, expressions, costume/accessory guidance, animation concepts and sample adult female NPC designs.
- Supporting character sheets: **Juan: Retro Avonturengame Karakterblad.png** (Library file ID `libfile_90994e7e1b24819186d8a676eccc4a97`) and **Juan: Geschilderd Miami-vice personageblad.png** (Library file ID `libfile_3a0f2887a45c8191bc344191900abf0d`).
- These sheets are design references, not ready-to-use production sprite sheets. Follow later explicit approvals in the rulebook if a sheet conflicts with them. Do not regenerate these sheets or crop their tiny animation samples as final assets.
- The female NPC examples are visual design references only; final cast, placement and story roles remain scene-brief decisions.

## Juan speaker portrait integration

- The approved painted Juan head-and-shoulders portrait has been cropped from the primary Library character sheet and committed as `assets/juan-speaker-portrait.png` (225×145 PNG).
- `index.html` now loads this asset for Juan in the lower-left speaker panel. The panel uses a cover crop and non-pixelated rendering. The barman portrait remains unchanged.
- Portrait asset commit: `411a189f29c48087d7d2890441f6aad72111b0c6`.
- Speaker panel integration commit: `d7bf5a5d1b18649b1f01415361293fd04cb53485`.
- Not yet visually checked by the user in the live game. Next check: hard-refresh the game and confirm Juan's face is clearly framed in the lower-left panel and the speaker name remains visible.

## Front-facing idle sprite work (16 Dec 2026)

- User approved the hands-in-pockets, full-body standing pose as the direction for Juan's idle.
- A new high-resolution 1024×1536 RGBA sprite concept was generated. Alpha-channel inspection confirms real transparency; a checkerboard composite was visually inspected and shows a clean full-body cutout with both shoes visible.
- This replaces the earlier 82×189 crop as the intended idle artwork. The face and sunglasses are more detailed, but user still needs to confirm that the likeness matches closely enough.
- The new PNG is currently only in the working conversation runtime, not yet committed to GitHub. Do not claim it is integrated or deployed.
- Scene Lab currently references `assets/juan-idle-front.png`, the old low-resolution crop. The source change to use that path was committed in `a540737f63bca99eaf916622cef7bc9cde34bf3c`, followed by fallback-handler correction `3952c976a4ff6709fae964c325a2862149256703`.
- Deployment for `3952c976a4ff6709fae964c325a2862149256703` was queued at last check (workflow run 113, ID `49904248993`). Verify its final status before describing it as live.
- Next: replace the old `assets/juan-idle-front.png` with the newly inspected high-resolution transparent sprite, commit it, verify deployment, then check in Scene Lab that idle shows full body in front of the bed and walking still uses the exact approved six-frame GIF. Do not modify the walk GIF.
- Keep the idle sprite as a separate transparent PNG. No background, furniture, or scene pixels may be baked into it.

## Current Scene Lab / walking animation status

- Scene Lab page: `scene-lab.html`.
- Current prototype scenes: Juan’s Bedroom and El Pirata.
- The user has now confirmed that walking is fixed. Preserve the current working walk implementation; do not reopen or replace it without a new reported problem.
- The corrected existing six-frame GIF remains a known source asset: Library file `miami_walk_cycle_1-2-8-5-8-2_uncropped.gif`, 360×460, six frames, 180ms each, infinite loop. The corrected fifth frame has the contralateral pose: left leg forward, right leg back, right arm forward, left arm back. Do not redraw or substitute it.
- A separate six-frame horizontal PNG strip exists in the Library but was not in the GitHub repository when checked. Do not reference it unless it is committed and verified.
- Scene Lab idle currently freezes a snapshot of the first GIF frame when not walking. This is a temporary idle pose, not a finished multi-frame idle animation.

## Current scale calibration status

- The scene definitions contain separate depth scale curves:
  - Bedroom: foot Y 352 / scale 0.68 to foot Y 540 / scale 0.98.
  - El Pirata: foot Y 418 / scale 0.72 to foot Y 540 / scale 0.90.
- The Scene Lab applies an overall rendering multiplier of 0.52 to the depth scale. This replaced 0.42 in commit `ae3b460e3744c2d5f9459fedafa350398271715e` to increase Juan's apparent size by about 24%.
- Deployment run `49893850862` completed successfully for that commit.
- The user has not yet visually approved the new size against the bedroom door, bar stools, counter and barman. Treat 0.52 as a first calibration pass, not final approved scale.
- Next visual task: have the user inspect both scenes at far, middle and near depth, then adjust the per-scene scale curves against environmental references rather than making arbitrary global changes.

## Scene production status

- The bedroom concept is a style/composition reference, not a final production asset or playable approved scene.
- The current bedroom and El Pirata backgrounds are prototypes. Final production backgrounds, separated props/foreground layers, detailed hotspots and full scene QA remain outstanding.
- Follow the scene-by-scene sequence in the rulebook: brief, blockout/walk-plane approval, background and separate assets, hotspots, navigation/perspective/depth, testing, user approval.
- Do not begin the next scene before the current scene is tested and approved.

## Recent technical history

- `729d499e6d5710f973478edc9da96cd98a5a34f7`: canvas GIF attempt showed one pose sliding.
- `205c102a9c7e65a24c8bfcf63c28fd21f30babaa`: PNG-strip attempt referenced a strip that was not committed; Juan disappeared.
- `ca9692245f96db550f82f3766ccd7bb3e8140960`: native animated GIF overlay.
- `56cf5fd59fa654f2aa816af3625966b67f7902d5`: fixed duplicate `const view` declaration causing a black screen.
- `5232e581ba7d33380aebd5631f905afda8de0121`: freezes Juan's idle pose while preserving the walking GIF.
- `ae3b460e3744c2d5f9459fedafa350398271715e`: first overall character scale calibration pass, multiplier 0.52. Deployment succeeded.

## Working protocol for all future chats

Before coding:
1. Read this handoff and the production rulebook.
2. Inspect current GitHub branch and latest commit.
3. Inspect the latest deployment and relevant source/assets.
4. State only the next concrete action if needed; then execute.

After coding:
1. Run relevant syntax/build checks.
2. Commit changes.
3. Verify deployment of the exact commit when a deployable change is made.
4. Update this handoff with the result and next step.
5. Give the user the updated stable test link and ask only for the specific visual approval needed.


## Scene 1 bedroom audit — 2026-12-16

The first source-level audit for bedroom optimisation has been completed. No scene art or gameplay code was changed in this pass.

Findings from the current source:
- The current background is `assets/bedroom.png`, a 960×540 prototype plate.
- The legacy inline hotspot list in `scene-lab.html` contains 16 bedroom targets: bedside table, bedroom door, window, dresser, bed, pillows, bedspread, carpet, landscape painting, wall picture, bedside lamp, bedside drawer, chair, balcony shutters, potted plant and terracotta floor.
- The newer `data/scenes/scenes.js` bedroom definition currently declares only four scene objects (bedside table, bedroom door, window and dresser). Its object inventory is not yet aligned with the live hotspot list.
- The current walkable polygon is a single full-width rectangle from y=352 to y=540. The current obstacles are broad rectangles for left plant/chair, dresser/mirror, bed and right nightstand. Their edges and actor-foot clearances have not yet been visually measured against the actual background.
- The data-driven bedroom entry point is x=470, y=440. Current depth curve runs from y=352 / scale 0.68 to y=540 / scale 0.98.
- Several objects have overlapping legacy hotspot rectangles (notably bed/pillows/bedspread, bedside table/drawer, window/balcony shutters). These need a deliberate visible-target and priority pass rather than simply adding more broad rectangles.

Next step: visually review the current bedroom plate in Scene Lab and prepare a composition/blockout with measured walkable floor boundary, obstacle footprints, actor approach points and a complete object/hotspot inventory. Do not generate or replace the background, props or character art until the composition/blockout is approved. Preserve the confirmed walking GIF implementation.

Deployment note: the latest Pages run for commit `2bb219121a701e13962bfd3d90c478b29e14babe` failed at the Deploy step after the site upload step succeeded. Do not describe that commit as deployed until a later run succeeds. The latest known source branch head at audit time is `2bb219121a701e13962bfd3d90c478b29e14babe`.


## Bedroom blockout approval — 2026-12-16

The user reviewed the first visual blockout overlay based on the full Scene Lab bedroom screenshot and approved its overall layout. The user explicitly confirmed that Juan must also be able to walk through the passage between the bed and the dresser. Treat this as an approved navigation requirement, not proof that the current estimated polygons are accurate.

Next implementation pass:
- Refine the walkable polygon and obstacle footprints against the actual 960×540 bedroom background, preserving a continuous traversable passage between the dresser and bed.
- Keep collision footprints behind the visible furniture boundaries; do not block the front-floor approach area.
- Recheck actor-foot positions and depth scaling throughout the passage so Juan remains grounded and both feet stay visible.
- Keep the blockout geometry provisional until the user checks it in Scene Lab. No final art replacement is approved by this blockout decision.
- The screenshot-based overlay was a visual planning aid only; no gameplay geometry or scene code has yet been changed.


## Bedroom geometry refinement — 2026-12-16

A first geometry refinement has been committed in `data/scenes/scenes.js`:
- Replaced the full-width rectangular bedroom walk plane with a polygon following the visible floor boundary more closely.
- Split the former broad left obstacle into separate plant-pot and chair footprints.
- Split the dresser and bed collision footprints and left a deliberate 70 logical-pixel horizontal gap between their authored bounds, so the navigator can attempt the requested passage instead of treating them as one merged obstacle.
- Kept the right nightstand as a separate obstacle.
- Geometry commit: `bd297839305ffe9955d27954f0a84fc93d7e769f`.

Important: this is still a provisional source-level geometry pass. It has not yet been run through browser interaction testing or visually verified in Scene Lab. The user must test the actual walk route, especially through the dresser-bed gap, and inspect foot grounding at near/middle depth. Do not mark the bedroom blockout as gameplay-tested or final.


## Bedroom obstacle navigation correction — 2026-12-16

User reported that Juan's routes were failing at the bed and he remained pressed against it instead of navigating around obstacles. Source inspection identified two contributing issues:
- The walkable floor boundary beside and below the bed left almost no clearance between the bed collision footprint (bottom y=420) and the walk plane (roughly y=432–440), so a 12px-radius actor could not reliably pass below the bed.
- A* validated grid-cell destinations and diagonal corner rules, but did not sample the full movement segment between cell centres. This could allow the actor to clip an obstacle corner during interpolation.

Changes committed:
- 295604de517b69b54b37fbff243264ad3cb440cd: navigation now samples intermediate points along each candidate grid transition using the actor clearance test, preventing paths that cut across obstacle corners. Destination validity is checked at the actual requested coordinate before snapping to a nearby reachable cell.
- a466c17f0a961d63068c5289c2e55ff7c726e76e: lowered the bedroom walk-plane boundary below the bed to open a usable passage for Juan's collision radius.

These are source changes, not yet browser-verified. Next: verify GitHub Pages deployment for the latest commit, then test Juan walking from the bedroom start around the bed, through the dresser-bed passage, and to the bedside drawer/door. Keep the approved six-frame GIF untouched. Do not mark routes visually approved until the user checks them in Scene Lab.


## Bedroom dresser-bed passage follow-up — 2026-12-16

User reported that Juan still could not pass between the bed and dresser. Re-inspection found the previous geometry adjustment had not actually changed the relevant walk-plane vertices: the earlier scripted replacement did not match the source text. Corrected this explicitly in commit `3737ea67e46efc72fc4d4d2dec264a1d467a0ae4` by lowering the walk-plane boundary (expanding walkable floor upward) across x=590–660, creating enough vertical clearance for the actor to travel through the 70px gap between dresser and bed while retaining the obstacle footprints. This is now a real source change, but still requires deployment and browser testing. Do not mark the route fixed until verified in Scene Lab.


## Stateful open/close interactions — 2026-12-16

User requested explicit open/closed status for cupboards, doors and windows. Updated `scene-lab.html`:
- Added separate state flags for dresser cupboard, window, balcony shutters, bedroom door and bar door, alongside the existing bedside drawer state. Resetting a scene returns these fixtures to closed.
- LOOK responses now report each fixture's current open/closed state.
- OPEN and CLOSE now toggle state, report already-open/already-closed conditions, and support bedside cabinet/drawer, dresser, window, balcony shutters, bedroom door and bar door.
- Context menus now expose OPEN and CLOSE for these fixtures.

Commits: `09bca5ceabd31b67ffd73f7bb1b388cd8d22aa7d` (state/actions) and `f14b5af3bf02fa7c221934e4a44875d6b2fd2296` (context menu). These are logical state changes and response text; current prototype background artwork does not yet have separate animated/open-state art for each fixture. Browser QA and deployment still need confirmation.


## Open/closed fixture visual production decision — 2026-12-16

User confirmed the split: implement and maintain logical OPEN/CLOSE/LOOK state now; create the matching visible open/closed artwork during the high-quality scene regeneration. This avoids spending time painting temporary states into the prototype background. Added permanent rulebook section 31: state logic remains independent from art; regeneration must provide separate state-specific transparent PNG/layer assets and wire them to the flags; do not describe an object as visually open until the visual state is implemented and tested. Scene reset and eventual save/load must initialize/restore fixture state deliberately.

The logical implementation is committed in `scene-lab.html` (commits `09bca5ceabd31b67ffd73f7bb1b388cd8d22aa7d` and `f14b5af3bf02fa7c221934e4a44875d6b2fd2296`). Deployment/browser QA remains unconfirmed. Next practical Scene 1 work remains the visible-object/hotspot inventory and blockout verification; do not start HQ background regeneration until the blockout is approved and navigation is tested.


## Bedroom hotspot audit — 2026-12-16

Created `docs/SCENE1_HOTSPOT_AUDIT.md` with the 17 currently authored bedroom hotspots, their present interaction coverage, and the next implementation sequence. Key confirmed bug: Window and Balcony shutters use exactly identical rectangles; the smallest-area hit test resolves ties to the earlier Window entry, making Balcony shutters unreachable as a separate target. Other intentional overlaps (bed/pillows/bedspread; bedside table/drawer/lamp) need pixel-accurate boundary review. `data/scenes/scenes.js` still lists only four bedroom objects while Scene Lab uses a separate inline hotspot array. Do not guess new coordinates without inspecting the actual 960×540 plate. Next: obtain/inspect the bedroom plate, map exact object contours, consolidate hotspot metadata into one source of truth, then sync the Scene Engine and test. No gameplay geometry changed in this audit pass.


## Scene 1 screenshot calibration update

- User supplied a full Scene Lab screenshot of Juan's Bedroom. It clearly shows the entire 960×540 scene plate.
- Recalibrated legacy bedroom hotspot rectangles to the visible scene objects in commit `8bbf9525fa7635312282b11818a920d56ac8275e`.
- Added multi-region hotspot hit testing. The balcony shutters now have separate left/right panel regions while the window opening is its own target, resolving the former identical-bound overlap.
- Applied one shared hotspot resolver to hover, click and context-menu selection.
- Corrected the audit inventory count: there are 16 authored bedroom hotspots, not 17.
- Updated audit document: `docs/SCENE1_HOTSPOT_AUDIT.md`.
- Not yet browser-tested or visually approved. Treat this as a first screenshot-calibrated pass. Next: verify all targets in Scene Lab on desktop/Android, refine any overlap issues, then synchronize Scene Engine object metadata so one authored object definition drives hit-testing and interactions.


## Juan-to-room scale correction (16 December 2026)

- User reviewed the full bedroom screenshot and correctly identified Juan as severely undersized relative to the bedroom door and furniture.
- Updated the Scene Lab global character render multiplier from 0.52 to 0.90 in commit `7b982fa5000850b89b20fa45216b4e12f222c586`. Depth curves remain unchanged, so the character still scales with foot position.
- This is a substantial first correction (about 73% larger than the prior render), not yet visually approved. Do not treat 0.90 as final until the user checks Juan against the door, chair, dresser and bed at back/middle/foreground positions.
- No changes were made to the approved walking GIF or the background artwork.
- Next: verify the new proportions in the live Scene Lab once deployment succeeds. If the character becomes too large at the front or too small at the back, tune the bedroom depth curve separately rather than reverting to an arbitrary global multiplier.


## Juan front-facing idle sprite integration

- Extracted the front-facing hands-in-pockets idle pose from the user's primary character stylesheet, not newly generated art.
- Added a dedicated idle sprite image asset at `assets/juan-idle-front.png` (82×189 PNG with transparency).
- Scene Lab now loads this idle asset into a fixed 360×460 canvas, bottom-aligning the pose. When Juan is not moving, this front-facing pose is displayed; while moving, the existing approved six-frame GIF remains active.
- Existing walk GIF asset and gait frames are unchanged.
- Integration commit pending deployment and visual QA. Check idle sprite load, transparency, foot baseline, and transition between idle and walk in the live Scene Lab before marking approved.


## Black-screen rollback (16 December 2026)

- The idle-front sprite integration commit `55ca070f3afcff2f9147304a51c29de71be6ab78` triggered GitHub Actions run `49902001976`, which failed at the Deploy step. The site may have remained on an inconsistent/older published state.
- Restored `scene-lab.html` to the last known source version before idle-front integration in commit `f29842bf84fef146a5e5214b5f64876de7f53841`.
- This rollback restores the previous GIF-based idle snapshot implementation and the existing six-frame walk GIF. The front-facing idle image is not wired in.
- Rollback deployment has not yet appeared in Actions. Do not tell user the black screen is fixed until a successful deployment is confirmed and the Scene Lab is checked.
- The failed run's job summary shows checkout/configuration/upload succeeded; the Deploy step itself failed. Root cause is not yet established. Inspect deployment logs if the issue recurs.
