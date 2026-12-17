# Leisure Suit Juan — Chat Handoff

Last updated: 2026-12-16 21:43 UTC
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

## Front-facing idle sprite integration (16 Dec 2026)

- The user approved the hands-in-pockets, full-body standing pose as the direction for Juan's idle. The exact facial likeness still requires the user's visual confirmation.
- The production asset is now `assets/juan-idle-front.png`: a valid transparent 360×540 RGBA PNG. Its PNG signature, dimensions and alpha channel were checked before upload.
- Asset blob SHA: `7c73887501e767a3831ae34f0294d476144e67a6`.
- Asset upload commit: `79e593fc6447a73666d81fbba291c27e9884353e`.
- Scene Lab uses this asset through `idleImage.src='/leisure-suit-juan/assets/juan-idle-front.png'`. `drawFrontIdle` is called when the image loads.
- Layering correction is in commit `26854eb8f052c27dcf6c8370b5b9c93b153fd13f`: the foreground canvas is at z-index 1 and the idle/walking actor layers are at z-index 2, so the bed foreground no longer covers Juan.
- GitHub Actions run `49911845598` for asset commit `79e593fc6447a73666d81fbba291c27e9884353e` completed successfully; the Pages deploy step succeeded.
- The existing approved six-frame GIF `assets/miami_walk_cycle_1-2-8-5-8-2_uncropped.gif` remains unchanged and is still used while Juan walks.
- Not yet visually approved by the user in the live Scene Lab. Next: hard-refresh Scene Lab and check that Juan is fully visible in front of the bed, both shoes are visible, idle-to-walk transition works, and the face is close enough. Do not claim visual QA is complete before the user checks it.
- Keep idle as a separate transparent PNG. Do not bake in background, furniture or UI. Do not redraw or replace the approved walking GIF.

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


## Earlier front-facing idle attempt and black-screen rollback (historical)

- The first attempt used an 82×189 crop from the character sheet and was rolled back after a failed Pages Deploy step. At that point the front-facing idle was temporarily unwired.
- That rollback was superseded on 16 December 2026 by the full-body transparent sprite and layering integration documented in the current section above.
- The latest asset commit `79e593fc6447a73666d81fbba291c27e9884353e` and Scene Lab layering commit `26854eb8f052c27dcf6c8370b5b9c93b153fd13f` are both in the current main history; the asset commit's Pages deployment succeeded.
- Keep this section as historical context only. For current status, use “Front-facing idle sprite integration” above.


## Idle sprite follow-up (16 Dec 2026)
- User confirms idle is now visible in Scene Lab.
- Idle should not be enlarged beyond the walking GIF. Keep idle scale at `characterScale(y)*0.90`.
- User requests a noticeably redder/warm cream suit tone; current idle canvas filter is `brightness(0.94) sepia(0.52) saturate(1.45) hue-rotate(-18deg)`.
- Preserve the direct canvas drawing approach and left-facing mirrored positioning fix. Do not change the walking GIF.
- Latest code commit: `7ad4031a4f2020cd2ab29df65334285c2826dfac`. Its Pages deployment failed because rerunning the failed job produced duplicate `github-pages` artifacts. Trigger a fresh push deployment rather than rerunning that same job. Visual confirmation of the latest red tint is still pending.


## Walking GIF publication — 2026-12-16

- User selected the side-view Juan walk cycle and requested shorter steps, flatter foot contact, and a slightly faster cadence.
- Published asset: `assets/juan-walk-shorter-faster.gif`. It is six frames at 130 ms/frame (about 7.7 fps), with a reduced stride. The original source GIF remains in the repository unchanged.
- Scene Lab actor image source now points to the new asset. Commit: `e52ca543048ed221a545b0627705a6ef3e89718b`.
- GitHub Pages deployment run `49926388786` completed successfully. User visual QA of the live Scene Lab version is still pending. Do not mark the animation approved until the user checks it.
- Test URL: `https://hilgerssidney-bot.github.io/leisure-suit-juan/scene-lab.html`.


## Cloudflare Workers static hosting setup — 2026-12-17

- The user chose Cloudflare as the live host while retaining GitHub as source control. Existing GitHub Pages remains in place until Cloudflare is verified.
- Cloudflare dashboard presented the Workers Builds configuration screen (Deploy command defaulted to `npx wrangler deploy`), not the classic Pages build-output screen.
- Added `wrangler.jsonc` with Worker name `leisure-suit-juan`, compatibility date `2026-12-17`, and static assets directory `./`.
- Added `.assetsignore` to exclude `.github/`, `docs/`, Wrangler config, ignore file and Markdown docs from public assets.
- Updated `scene-lab.html` asset/script URLs to relative paths so both GitHub Pages at `/leisure-suit-juan/` and Cloudflare Worker at domain root can resolve them.
- Relevant commits: Wrangler config `6dd03a16ed3d46ea63726d66df118553d28b367a`; ignore file `b7f0700edd90204cd61418af7f11e236a946e580`; relative path fix `15f0dc9a1f8dd533104d09df5e755d5347723c33`.
- Not yet deployed or browser-tested on Cloudflare. User should keep Build command blank, Deploy command `npx wrangler deploy`, Preview command blank, and deploy. Do not disable/delete GitHub Pages until the Cloudflare version is verified.


## Cloudflare Scene Lab walking GIF correction — 2026-12-17

- User verified the Cloudflare main game loads, including bedroom background and main UI.
- User then verified Scene Lab and reported no walking GIF. Screenshot showed the actor asset request for `assets/juan-walk-shorter-faster.gif?v=95af7697` failing to load.
- Corrected `scene-lab.html` to use the already-approved six-frame walking asset `assets/miami_walk_cycle_1-2-8-5-8-2_uncropped.gif` (known repo blob SHA `90e3909c1c433744bc6e71e285ca7e187a0e7b59`), cache-busted with `?v=90e3909c`. Do not replace or redraw this approved animation.
- Fix commit: `8e1ddf8c09d4c5e5fcd7967c97274e2d858981f1`.
- Awaiting Cloudflare auto-deployment and user's visual verification. Keep GitHub Pages as fallback. Do not mark the walking animation fixed until the user confirms it appears and plays in Cloudflare Scene Lab.


## Floor-constrained walking adjustment — 2026-12-17

- User reported Juan must stay on the floor. Screenshot showed a WALK click outside the authored floor area failing with “Juan cannot find a clear route there.”
- Updated `js/scene/navigation.js`: when a click lands outside the walkable polygon, nearest-walkable-cell search now scans the full scene grid rather than stopping at 15 cells (180 px). This allows off-floor/background clicks to resolve to the nearest valid floor position while keeping all route nodes subject to actor-clearance and obstacle checks.
- Commit: `d0d0c571a7c5546d811ab213a5a5e6d20d7b42c2`.
- Awaiting auto-deploy and user verification. Specifically test clicks on the floor, near the bedroom door, and on background above the floor; Juan should approach the nearest reachable floor point and never walk through walls/furniture. Do not mark the floor calibration complete until visually checked.


## Cloudflare Asset Manager foundation — 2026-12-17

- User rejected R2 because Cloudflare asked for a credit card. Chosen route: Workers KV, which is included in Workers Free limits, no R2 billing setup required. Current documented free limits: 1 GB storage per namespace, 25 MiB max value, 100,000 reads/day, 1,000 writes/day. Source: Cloudflare KV limits/pricing docs.
- Added `worker.js`: Worker handles `/__admin`, authenticated upload/list/delete APIs, and serves stored asset overrides from KV before falling back to static files. Allowed names: `juan-idle-front.png`, `juan-walk.gif`, `juan-walk.png`. Requires secret `ASSET_ADMIN_PASSWORD` and KV binding `ASSET_STORE`; static assets binding `ASSETS`.
- Added `admin.html`: browser upload/preview interface at `/__admin`.
- Updated `wrangler.jsonc` to use `worker.js` with static assets binding `ASSETS` and `run_worker_first:true`. KV binding intentionally not yet in config because namespace ID must be created by user in Cloudflare dashboard; do not deploy until the KV namespace binding and secret are configured.
- Updated Scene Lab walking asset reference to `assets/juan-walk.gif?v=asset-manager` so it will use the KV override after binding is active.
- Commits: worker `bd7aebf8cfa0783e945e124d7458f893782f5dc0`; admin UI `840dca8d40639575bd7ee5aa60280bbffe7f6be4`; Wrangler worker config `ff49f9f7a7efef90e3ff9f702cb0ad21edfefc13`; Scene Lab asset path `d68844b436a98b04d425417af2d993a88424c908`.
- Next manual Cloudflare setup: create Workers KV namespace named `juan-assets`; add binding to Worker named `ASSET_STORE` pointing to that namespace; add secret environment variable `ASSET_ADMIN_PASSWORD` with a strong unique password. Then add namespace ID to wrangler.jsonc `kv_namespaces` for future GitHub-triggered deploys. Only after binding and secret are configured, test `/__admin` and upload the new idle PNG and approved six-frame GIF. The actual user-provided GIF and new idle still need uploading through Asset Manager; they are not yet live.
- Existing Cloudflare game remains fallback until the new Worker deployment is confirmed.


## Current continuation status — 2026-12-17 (supersedes older deployment notes above)

- Current main commit inspected: `595d0aa16299983fcaf1ed388f1d91762a7b245e`.
- Cloudflare Workers Builds is the active GitHub-to-Cloudflare deployment route. Repository `main` is the source of truth; commits trigger Worker builds. Do not revive the deleted GitHub Actions KV-sync workflow or ask the user to create API tokens or perform manual asset uploads.
- Current Worker configuration includes static assets binding `ASSETS` and KV binding `ASSET_STORE`; the namespace ID is `3b34edeaab464c29ae74f6d8d2738a8c`. The user has already configured the KV binding and `ASSET_ADMIN_PASSWORD` secret. The Asset Manager was previously confirmed to show storage ready, but it is not the preferred publishing workflow.
- The current Scene Lab contains two scene choices: Juan’s Bedroom and El Pirata. It loads the background plates from `assets/bedroom.png` and `assets/el-pirata.png`.
- Current Scene Lab walking sprite reference is `assets/juan-walk.gif?v=asset-manager`, but `assets/juan-walk.gif` is NOT present in the repository. Do not substitute `juan-walk-shorter-faster.gif` or the older reddish-suit `miami_walk_cycle_1-2-8-5-8-2_uncropped.gif`.
- The exact user-supplied approved six-frame white-suit GIF is available in the conversation runtime as `/mnt/data/24628.gif` (257,277 bytes). It must be integrated under the repository path `assets/juan-walk.gif` without redraw, crop, or frame changes.
- Current blocker: the binary is present in the container but has not yet been transferred into GitHub. Do not claim it is committed or live. Continue using the GitHub binary-asset route if a reliable file-byte bridge is available; do not ask the user to re-upload it.
- Live visual QA remains incomplete. The acceptance check is that both Bedroom and El Pirata render on the Cloudflare live site and scene switching works; then confirm the exact six-frame white-suit GIF loads and plays with the full shoes visible. A successful GitHub commit or Worker deployment alone is not visual approval.
- Latest verification in this session: repository files were read from `main`; the combined GitHub commit status for `595d0aa` returned no status checks. Attempts to probe the live Worker from the container were blocked by DNS resolution failure, which is not evidence that the site is down.


## GitHub binary asset upload test — 2026-12-17

- Tested a direct binary upload path using the Git Database API, without GitHub's UTF-8-only Contents API.
- Created a separate test branch: `test/binary-png-upload-20261217`.
- Uploaded a valid 1×1 PNG test fixture (69 bytes) as a Base64-encoded Git blob, added it to a tree at `tmp/upload-test.png`, created a commit, and advanced the test branch successfully.
- Test commit: `52c4192b751685e633f043c9e4090b8ac13739f7`.
- The Git tree response independently confirms the path, blob SHA `0b27f9bfd86fbab901ce13eea898e02d7f316a53`, and size 69 bytes. The GitHub text-fetch wrapper refuses binary content as UTF-8, so it cannot be used to preview/verify the bytes; this is a limitation of that read wrapper, not the upload.
- Main was not modified by the test. The test branch is isolated and can be removed after the upload method has been accepted.
- Conclusion: the Git Database API route (Base64 blob → tree → commit → ref update) works for a small PNG. This is a technical proof of the upload path, not yet a test of a real production asset or a live deployment.
- Next: use the same route with the exact approved white-suit walking GIF/PNG once its current bytes are available in the active runtime. Preserve the file byte-for-byte; do not redraw, crop, or substitute another animation. Then verify the committed blob size/type and live Worker asset response before claiming it is published.
- Latest main inspected before this handoff update: `a03c620527ba8ae04d34fd728f4644e30faf5b6d`. Latest main deployment was not checked in this test.


## Approved white-suit GIF recovered; binary bridge still blocked — 2026-12-17

- Recovered the exact user-supplied original `24628.gif` from the Library (file ID `file_00000000a62081f4b0114ca306262cd9`, Library ID `libfile_83f4eeda68b08191838e2725da24a2b1`). Materialized working copy: `/mnt/data/files/24628.gif`.
- Verified original bytes: 257,277 bytes; SHA-256 `337e9c89fd68a11fe6d882537777149be8ce4f67b6567ddb18c36b6ed41483db`; GIF89a; 508×504; six frames; 180 ms/frame; loop=0 (infinite).
- This is the exact asset intended for `assets/juan-walk.gif`. Preserve byte-for-byte; do not redraw, crop, re-encode or substitute.
- The small 69-byte PNG test proved that GitHub Git Database API blob→tree→commit→ref update works. It did not prove that the full asset can be passed through the available connector.
- Current limitation: the GitHub `create_blob` connector accepts a Base64 string only; the available file-materialization connector writes to the working container but does not expose a file-handle argument to GitHub. No direct file-byte bridge is available in the current tool set, and sending the 343 KB Base64 payload through model text is not a viable transfer path.
- Therefore the real GIF is NOT committed to GitHub and NOT live. The small test PNG remains isolated on `test/binary-png-upload-20261217`; `main` was not changed by the asset attempt.
- Next: establish a real binary bridge (for example a direct upload endpoint/tool that accepts the Library file or container file as binary/multipart) or use the existing Cloudflare Asset Manager upload path. Then upload the recovered original to `assets/juan-walk.gif`, verify the Git blob size and SHA-256, deploy, and visually check both scenes. Do not ask the user to re-upload the GIF; it is safely in the Library.


## GitHub-first asset publishing workflow — 2026-12-17

- User confirmed the repeated manual Cloudflare upload requirement is not workable. Permanent direction: GitHub `main` is the source of truth; Cloudflare Workers Builds publishes commits. Game assets belong in their canonical repository `assets/` paths.
- Updated `worker.js` in commit `50999ee1ea049a157e42f33cd7cf87df56c58a81`: requests now check Cloudflare static assets first and use legacy KV overrides only when the repository asset returns 404. This means a committed asset will take precedence over an older KV upload, so future revisions can publish through the normal GitHub commit/deploy flow.
- Updated `docs/PRODUCTION_RULEBOOK.md` in commit `3dfd6163dadb0b9072dfd26346d11f6e5a3f9443` with the permanent asset-publishing rule.
- Current branch head before these updates: `f2156dc0a95ea39fe84751e723055ddb6066c43c`. New code/docs commits are on `main`; deployment has not yet been verified in this pass.
- Important remaining blocker: the exact approved six-frame GIF is still safely stored in the Library/runtime, but the available GitHub connector accepts Base64 text rather than a local file handle. The 257,277-byte GIF has not yet been added to the repository. Do not claim it is published, and do not ask the user to upload it again. The static-first change fixes precedence and the future workflow, but does not itself transfer the missing GIF.
- Next action: establish a supported binary-file handoff into the GitHub asset commit, add the exact original bytes as `assets/juan-walk.gif`, then verify the Workers Build and live URL. Afterward resume Scene Lab visual QA. No user password is needed for normal asset revisions.

## Continuation update — 2026-12-17 (current source checked)

- Re-read the current GitHub `main` branch and both project documents before updating this handoff. Branch head at inspection: `03459b97f5286884cadacfa9989b759889925186` (commit message: “Record GitHub-first asset workflow and remaining GIF blocker”).
- Current Scene Lab source is `scene-lab.html`; its actor image reference is `assets/juan-walk.gif?v=asset-manager`. The repository handoff records that the exact approved white-suit GIF is not yet committed at that path. Do not claim that the new six-frame white-suit animation is live until the file is present in `main`, the Workers Build has completed, and the user has seen it play.
- Distinguish two separate results: the user has confirmed that Juan's walking/navigation behaviour is now working; this does not by itself prove that the intended new white-suit GIF is loaded. Preserve the working navigation and floor-constrained movement. Do not regress it while resolving the animation asset.
- The user reiterated that Juan must remain correctly scaled against the background and surrounding objects as he moves through the scene. The current Scene Lab uses per-scene depth curves and render multipliers; these are calibration values, not blanket permission to resize the character. Check far, middle and near depth against doors, furniture, bar stools, counter and other characters. Keep the feet grounded and both shoes fully visible.
- The user confirmed the six-frame walk-cycle direction and corrected the alternating pose: frame 5 must be contralateral to frame 1, with left leg forward, right leg back, right arm forward and left arm back. Preserve the approved frame order and full uncropped feet. Do not regenerate or alter the approved GIF to solve an integration problem.
- The user wants mature adult women available as NPC designs, including stylish/sexy outfits. Apply the new durable adult-NPC rule in section 34 of the production rulebook: all such characters must be clearly adults and the presentation remains non-explicit.
- A fresh ZIP of GitHub `main` was created in a separate remote workspace during this session (2.8 MB; SHA-256 `ce265c152332995fd24f411f1dbc67d9807d5615324130ea7a14bc275ca74971`). It was not uploaded to Dropbox because that workspace file could not be passed to the Dropbox file-upload connector. Do not describe it as present in Dropbox.
- No game code or assets were changed in this documentation pass. No deployment was triggered or verified.
- Next action: continue from current `main`; preserve the confirmed walking/navigation fix, establish a supported binary transfer for the exact approved six-frame white-suit GIF, commit it as `assets/juan-walk.gif`, then verify the Cloudflare Workers Build and ask the user to check the animation and depth scaling in Scene Lab. Do not ask the user to re-upload the existing GIF.
