# Leisure Suit Juan — Chat Handoff

Last updated: 2026-12-19
Current update workflow: code directly in GitHub; binaries/files through the central Upload Manager page.
Branch: main
Stable Scene Lab: Vercel production alias + `/scene-lab.html` (verify live before sharing).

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
- The idle asset was included in a successful hosted build; verify its current state on Vercel before treating it as live.
- The existing approved six-frame GIF `assets/miami_walk_cycle_1-2-8-5-8-2_uncropped.gif` remains unchanged and is still used while Juan walks.
- Not yet visually approved by the user in the live Scene Lab. Next: hard-refresh Scene Lab and check that Juan is fully visible in front of the bed, both shoes are visible, idle-to-walk transition works, and the face is close enough. Do not claim visual QA is complete before the user checks it.
- Keep idle as a separate transparent PNG. Do not bake in background, furniture or UI. Do not redraw or replace the approved walking GIF.

## Current Scene Lab / walking animation status

- Scene Lab page: `scene-lab.html`.
- Current prototype scenes: Juan’s Bedroom and El Pirata.
- The user has now confirmed that walking is fixed. Preserve the current working walk implementation; do not reopen or replace it without a new reported problem.
- The corrected existing six-frame GIF remains a known source asset: Library file `miami_walk_cycle_1-2-8-5-8-2_uncropped.gif`, 360×460, six frames, 180ms each, infinite loop. The corrected fifth frame has the contralateral pose: left leg forward, right leg back, right arm forward, left arm back. Do not redraw or substitute it.
- A separate six-frame horizontal PNG strip exists in the Library but is not part of the production asset set. Do not reference it unless it is committed and verified.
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
2. Inspect the current project source and latest Vercel deployment.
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

These are source changes, not yet browser-verified. Next: verify the latest Vercel deployment, then test Juan walking from the bedroom start around the bed, through the dresser-bed passage, and to the bedside drawer/door. Keep the approved six-frame GIF untouched. Do not mark routes visually approved until the user checks them in Scene Lab.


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
- The idle asset and Scene Lab layering changes are in the project source; verify the current Vercel deployment before treating them as live.
- Keep this section as historical context only. For current status, use “Front-facing idle sprite integration” above.


## Idle sprite follow-up (16 Dec 2026)
- User confirms idle is now visible in Scene Lab.
- Idle should not be enlarged beyond the walking GIF. Keep idle scale at `characterScale(y)*0.90`.
- User requests a noticeably redder/warm cream suit tone; current idle canvas filter is `brightness(0.94) sepia(0.52) saturate(1.45) hue-rotate(-18deg)`.
- Preserve the direct canvas drawing approach and left-facing mirrored positioning fix. Do not change the walking GIF.
- Latest code commit: `7ad4031a4f2020cd2ab29df65334285c2826dfac`. Its earlier hosting deployment failed. Rebuild and verify through Vercel; do not rely on an older deployment. Visual confirmation of the latest red tint is still pending.


## Walking GIF publication — 2026-12-16

- User selected the side-view Juan walk cycle and requested shorter steps, flatter foot contact, and a slightly faster cadence.
- Published asset: `assets/juan-walk-shorter-faster.gif`. It is six frames at 130 ms/frame (about 7.7 fps), with a reduced stride. The original source GIF remains in the repository unchanged.
- Scene Lab actor image source now points to the new asset. Commit: `e52ca543048ed221a545b0627705a6ef3e89718b`.
- The previous hosted deployment completed successfully. User visual QA of the live Scene Lab version is still pending. Do not mark the animation approved until the user checks it.
- Test URL: current Vercel production alias at `/scene-lab.html`; verify before sharing.


## Vercel-only hosting and publishing workflow (authoritative, 17 Dec 2026)

- Vercel is the sole approved platform for previews, hosting and production deployments. Do not configure, deploy to, reference, or fall back to another hosting provider.
- Existing Vercel project: `lsj-upload-test`.
- Project ID: `prj_PpOXr2OiXaJFcRgrgg3X81JMh4Gu`.
- Team ID: `team_RGJpfzwiZaVVwvLLowjVwpkW`.
- Production alias: `https://lsj-upload-test-lsj-76b7.vercel.app`.
- Scene Lab path: `/scene-lab.html`. Confirm the live alias and deployed content before sharing the URL.
- Use only the existing linked Vercel project. Do not create a replacement project or relink it to another project.
- Before any publish or source change, read this handoff, `docs/PRODUCTION_RULEBOOK.md` and `docs/VERCEL_UPLOAD_PROTOCOL.md`. Inspect the current source, exact asset and latest Vercel deployment.
- Preview first and inspect the deployed preview. Production deployment requires explicit user approval.
- A deployment is complete only when Vercel reports READY and the exact changed page/asset is verified at the deployed URL. Build success alone is not visual approval.
- After every completed change, update this handoff with the actual Vercel deployment ID/URL, checks performed, outstanding issues and next action. Never claim an upload, deployment or visual check that has not happened.

## Approved white-suit GIF: current integration status (17 Dec 2026)

- The exact user-approved original is `24628.gif`, intended canonical path `assets/juan-walk.gif`.
- Verified original: 257,277 bytes; SHA-256 `337e9c89fd68a11fe6d882537777149be8ce4f67b6567ddb18c36b6ed41483db`; GIF89a; 508×504; six frames; 180 ms/frame; infinite loop.
- Preserve the original bytes exactly. Do not redraw, crop, resize, re-encode or substitute another animation.
- The current project source refers to `assets/juan-walk.gif?v=asset-manager`; the original file was not yet present at that canonical source path at the last verified inspection.
- The original GIF is available in the user's Library/runtime. Do not ask the user to upload it again.
- Do not claim the GIF is committed, deployed or live until it is present at the canonical path, the Vercel deployment is READY, and the deployed asset is verified.
- After deployment, verify the Scene Lab on desktop and Android: both scenes load, scene switching works, the exact six poses play in order, sunglasses remain visible, frame 5 is contralateral, and both shoes remain fully visible.
- Current next action: use the Vercel-only upload protocol to integrate the exact original GIF into the existing project, preview it, verify the asset, then request production approval if production publishing is needed.

## Latest working state (17 Dec 2026)

- The user confirmed that walking/navigation is fixed. Preserve the current working walk implementation unless the user reports a new problem.
- The Scene Lab has Juan's Bedroom and El Pirata.
- The current scale calibration and bedroom passage geometry remain subject to visual inspection in Scene Lab. Do not mark them finally approved without the user's visual check.
- Keep the project spoiler-free and work scene by scene. Do not begin the next scene before the current scene is tested and approved.

## NPC Bible created (19 Dec 2026)

- Created the canonical NPC register at `docs/NPC_BIBLE.md` in commit `67a76357b3550256d4d964dd3781d1e16167b99a`.
- The document defines stable sequential IDs (`NPC-001`, etc.), a reusable NPC record, production statuses, dialogue/gameplay/visual/implementation fields, and the relevant NPC safety and offline-play rules.
- No NPCs have been invented or entered. The register is intentionally empty until characters are actually conceived and accepted.
- Next action: add the first NPC only when the user supplies or approves the character concept; capture the character in the relevant scene brief as well.

## ZIP asset update workflow — status checked 19 Dec 2026

- Keep incremental ZIP asset updates distinct from full game/source deployment. A ZIP should replace only selected image files under `assets/`; files omitted from the ZIP remain untouched. It does not publish HTML/JS/Worker code.
- Intended manager flow: open Update Manager, select ZIP, inspect the manifest, explicitly apply, then refresh/list the live asset overrides. Preserve paths such as `assets/juan-walk.gif` in the archive. Draft limits: PNG/GIF/JPG/JPEG/WebP, 25 MiB/file, 100 MiB expanded/package, 100 files; unsafe paths, duplicates and invalid image signatures are rejected.
- Draft implementation is PR #2: https://github.com/hilgerssidney-bot/leisure-suit-juan/pull/2, branch `feature/zip-update-packages-current`, head `f334b3b6484b77dbc262a74a2b5a708f87a3e3f8`. It adds `update-manager.html`, `/__updates` and isolated `/__updates/api/*` routes, storing overrides in existing Cloudflare KV `ASSET_STORE`; KV overrides take precedence for matching static `/assets/*` paths. Existing `/__admin`, Character Lab and Scene Lab are intended to remain intact.
- Status: PR remains draft/open. Vercel PR preview reported READY, but Cloudflare Workers build for `f334b3b` reported FAILED / Not deployed. No working production ZIP endpoint is available. Do not merge, deploy or claim it works.
- Blocking inconsistency: the production rulebook says Vercel is the exclusive hosting/deployment platform, but PR #2 implements the manager/API on a Cloudflare Worker and KV. Resolve and document this architecture decision before proceeding; do not silently change the approved hosting/storage arrangement.
- Next action: reconcile the ZIP manager architecture with the Vercel-only production rule, then repair/build/test the selected implementation end-to-end before any production approval.


## NEW CROSS-PROJECT UPDATE AGREEMENT — 19 Dec 2026 (supersedes previous upload/hosting workflow rules)

This is the current agreed workflow for every project chat. It supersedes earlier conflicting instructions in this handoff and older upload/deployment protocol text. Do not revive the old Vercel-only or Cloudflare-specific workflow as an assumed rule.

### Two update routes
1. **Code and application logic:** make code changes directly in the GitHub project source. Do not route source-code changes through the file Upload Manager.
2. **Binary files and other uploaded files:** use one central **Upload Manager page**. This includes ZIP packages, individual assets, and file types or transfer cases that previously caused upload/transfer problems. Do not use ad hoc/manual upload workarounds outside this page.

### Upload Manager behaviour
- Accept both a ZIP package and individual files through the same page.
- Before applying, inspect and validate the upload and show the user a clear preview of files and intended changes.
- Require explicit user confirmation before applying changes.
- Apply only the files supplied; files not included in an upload remain unchanged.
- Report per-file success/failure and verify the resulting files are actually available to the project.
- Preserve canonical paths and approved binary assets. Validate file type, integrity, path safety and relevant asset properties before applying.
- A ZIP is a convenient package format, not a separate workflow or a requirement for every upload.

### Status and boundaries
- This is the newly agreed workflow, not a claim that the Upload Manager page is already implemented or operational.
- Existing draft PR #2 remains historical implementation work and must be reassessed against this new agreement before reuse. Do not assume its Cloudflare Worker/KV design or its Vercel preview represents the approved solution.
- The previous Vercel-only hosting rule and previous separate ZIP-only upload process are superseded. Do not treat either as current policy.
- The technical implementation, storage backend and deployment details for the central Upload Manager are not yet established by this agreement. Inspect current source and propose/implement the smallest compatible solution; do not invent an architecture or claim it is live.
- This agreement applies across 00 Project HQ, 01 Development, 02 Scene Lab, 03 Character Lab, 04 NPC & Dialogue Bible and 05 Story & Gameplay.

At the start of every new project chat, read this section and the current rulebook. If an older document conflicts with this section, this section wins until the user explicitly changes it.


## Central Upload Manager implementation — 19 Dec 2026

- The central manager is now implemented on branch `feature/central-upload-manager`, pending automated checks and preview verification.
- UI: `update-manager.html`, served by the Worker at `/__updates`.
- API: authenticated same-origin routes `/__updates/api/list` and `/__updates/api/batch`.
- Storage: existing `ASSET_STORE` KV binding. Uploaded files override matching `/assets/*` paths before static-asset fallback; unrelated assets remain unchanged.
- The manager accepts either one ZIP package or multiple individual files, previews destination paths, validates and requires explicit confirmation before applying.
- Supported files: PNG/GIF/JPG/JPEG/WebP, MP3/WAV/OGG, MP4/WebM, WOFF/WOFF2/TTF/OTF and PDF. Limits: 25 MiB/file, 100 MiB/update, 100 files. Only `assets/` paths are allowed. Code/config/HTML/JS uploads are rejected.
- Worker validates paths, extensions, file signatures, size, duplicate paths and origin. ZIP parsing checks entry integrity/CRC, limits decompression, and rejects encryption/ZIP64. Existing KV values are backed up and rollback is attempted on write failure; KV multi-key writes are not transactional and propagation can be eventually consistent.
- Existing `/__admin` routes and UI are preserved. This manager does not write uploaded binaries back into GitHub; it is a runtime override layer.
- Automated tests are in `tests/upload-manager.test.mjs`; workflow is `.github/workflows/validate-upload-manager.yml`.
- Technical details: `docs/UPLOAD_MANAGER.md`.
- Not yet production-ready: await GitHub Actions tests and Worker dry-run/build, then preview deployment and real browser tests. Do not merge or claim live until those checks pass. Production deployment requires explicit approval.
- The earlier draft PR #2 is superseded by this branch and should not be merged as-is.


### Verification update — 19 Dec 2026, 08:17 UTC
- GitHub Actions run `50464263067` (push) passed: Node Upload Manager tests and Wrangler Worker dry-run bundle validation.
- GitHub Actions run `50464270120` (pull_request) passed the same checks.
- Vercel preview deployment `dpl_583UB1nX1duVXqhGLxubYTqAuTtB` is READY at `https://lsj-upload-test-buezd0t2s-lsj-76b7.vercel.app`; `/update-manager.html` returns HTTP 200 and serves the expected Dutch UI.
- Important runtime mismatch: `/__updates/api/list` on that Vercel preview returns HTTP 404. The Vercel static preview does not execute the Cloudflare Worker routes. Therefore the page has only been verified as a static preview; login, ZIP/individual upload, KV write, replacement and asset delivery have NOT been browser-tested.
- Do not point the preview manager at the existing production KV namespace for test writes. An isolated preview KV namespace and a Cloudflare Worker preview deployment are required for safe end-to-end verification.
- No production deployment has been made. PR #3 remains open for review. PR #2 has been closed as superseded.
- Next: establish an isolated Cloudflare Worker preview (including separate KV binding and admin secret) or identify the actual existing Worker preview hostname, then test the complete upload/replace/fallback flow. Production remains blocked until this passes and the user explicitly approves it.


### Final automated check update — 19 Dec 2026, 08:19 UTC
- Latest push run `50464437895`: SUCCESS.
- Latest pull-request run `50464441244`: SUCCESS.
- Both runs passed all 10 Node tests and the Wrangler dry-run Worker bundle check.
- Latest Vercel preview deployment: `dpl_37BrdJyVkJyXBNB156BuSVAK6mcQ`, READY, commit `517dbb5fa52d2f845202f4d23c600124cc193abc`, URL `https://lsj-upload-test-pq9f6qfak-lsj-76b7.vercel.app`.
- Preview limitation remains unchanged: Vercel serves the static Upload Manager page but not the Worker API. No end-to-end browser upload test and no production deployment.


## Cloudflare preview namespace configuration — 19 Dec 2026

- User supplied the real Cloudflare KV namespace ID for `lsj-upload-manager-preview`: `23c945c80d93495a90e1b72443e6926c`.
- Added it under `previews.kv_namespaces` in `wrangler.jsonc`; production `ASSET_STORE` remains bound to its original namespace.
- Commit: `7943ccadecfbe6438907817960db14da66ff57f5`. The updated config was read back from GitHub and verified.
- Next: confirm Cloudflare preview build succeeds, configure/verify preview-only `ASSET_ADMIN_PASSWORD`, then test login and the full upload/replace/fallback flow. No production deployment or production KV writes.


## Dropbox ZIP import and Cloudflare preview update — 19 Dec 2026

- Cloudflare PR bot reports the Worker preview deployed for commit `11c13bc6bff6c2ac58b7621e1a18b125a86d99bb`.
- Preview: `https://aae9d164-leisure-suit-juan.hilgerssidney.workers.dev`; Upload Manager: `/__updates`.
- This is a branch preview only. Authenticated browser/API, KV persistence, asset override and fallback behaviour remain unverified. A direct runtime probe from the current execution environment was blocked by DNS resolution failure. Do not describe end-to-end testing as passed.
- Added `docs/DROPBOX_INTEGRATION.md` in commit `821d7dae1218974f0ea8321993ac8303311cc395`. It records the agreed fixed folder `/Leisure Suit Juan/Deliverables/`, read-only Dropbox scopes, server-side OAuth/refresh-token handling, reuse of the existing ZIP parser and batch apply route, and security/acceptance criteria.
- Dropbox OAuth has not yet been implemented. No Dropbox app credentials have been configured. Do not ask for or accept the app secret in chat. The app key can be shared/configured as a non-secret; app secret and token-encryption key must be Cloudflare Worker secrets.
- The permanent Dropbox redirect URI should only be registered after the callback route is implemented and deployed to the stable Worker URL. Do not register the current per-deployment preview hostname as permanent.
- Next: implement Worker-side Dropbox OAuth and scoped ZIP list/download endpoints, wire the UI to feed downloaded ZIP bytes into the existing inspection routine, then run automated checks and preview browser tests. Local ZIP and individual-file workflows must remain unchanged.
- Production remains untouched and requires explicit approval.


## Dropbox Deliverables integration — 19 Dec 2026

- Initial implementation branch: `feature/dropbox-deliverables-import`.
- Adds Worker-side Dropbox OAuth and ZIP endpoints in `dropbox-integration.js`, routes in `worker.js`, and Dropbox controls in `update-manager.html`.
- Dropbox source is restricted to ZIP files in `/Leisure Suit Juan/Deliverables/`; imported ZIPs use the existing browser ZIP parser, preview and batch apply flow.
- Refresh token is encrypted with AES-GCM before being stored in the preview/production `ASSET_STORE`; Dropbox access token is refreshed server-side. App secret and encryption key are Worker secrets, never frontend values.
- Automated tests were extended. Actual Dropbox OAuth/list/download remain unverified until the Dropbox app is configured.
- Required Worker configuration: variable `DROPBOX_APP_KEY`; secrets `DROPBOX_APP_SECRET` and `DROPBOX_TOKEN_ENCRYPTION_KEY` (base64 random 32-byte key). Register `https://<stable-worker-host>/__updates/api/dropbox/callback` in the Dropbox app. Use Full Dropbox access with `files.metadata.read` and `files.content.read` only.
- No production deploy. Next: run CI on the PR, configure credentials on Preview only, complete OAuth and verify that a ZIP from Deliverables reaches the existing inspection preview.


## Cross-chat update and deployment procedure — 19 Dec 2026

This procedure applies to **all six project chats**: Project HQ, Development, Scene Lab, Character Lab, NPC & Dialogue Bible, and Story & Gameplay. Every chat must follow it before changing or publishing anything.

### Decide which update route to use
1. **Code, logic, UI, configuration and documentation:** inspect the current GitHub branch/source, then make the change directly in GitHub on the correct feature branch. Never send source code through Upload Manager.
2. **Binary assets and other supported files:** use the central Upload Manager at the current verified Cloudflare Worker Preview URL plus `/__updates`. ZIP and individual-file uploads both use the same inspect → preview → explicit confirmation → apply flow. Never overwrite unrelated or omitted files.
3. **Dropbox as an Upload Manager source:** connect Dropbox from inside the authenticated Upload Manager. It reads ZIPs only from `/Leisure Suit Juan/Deliverables/`; imported ZIPs still go through the same preview and explicit apply flow. Dropbox is not a separate direct-to-production path.

### Required preflight and verification
- Read this handoff and `docs/PRODUCTION_RULEBOOK.md`, plus task-specific documentation.
- Inspect current GitHub source and latest branch/PR status before editing.
- For a Worker change, verify the exact Cloudflare build/Preview deployment commit and URL from the Cloudflare GitHub bot comment. A green build or Vercel static preview does not prove Worker APIs work.
- After changing Cloudflare Preview variables or secrets, trigger a **new branch Preview deployment**. Existing Preview deployments may retain old secret values. Do not repeatedly ask the user to edit the same setting without first confirming which Preview configuration is active.
- Use the Upload Manager's diagnostic/status output to verify bindings. For Dropbox, require all three bindings and `encryptionKeyDecodedBytes: 32` before OAuth testing. Never ask the user to paste secrets into chat or commit them to GitHub.
- Test authentication, Dropbox OAuth, folder listing and ZIP download separately. Then test ZIP preview/apply against the isolated Preview KV namespace only.
- Production changes or deployment require explicit user approval.
- At session end, update this handoff with exact commit, deployment state, tests, blockers and next action. Update the rulebook only for durable workflow decisions.

### Dropbox Preview troubleshooting checkpoint — 19 Dec 2026
- Current diagnostic PR: [#6](https://github.com/hilgerssidney-bot/leisure-suit-juan/pull/6), branch `fix/dropbox-preview-config-diagnostics`.
- Dropbox diagnostic UI reports all three settings present, but `DROPBOX_TOKEN_ENCRYPTION_KEY` decodes to **12 bytes**, not the required 32. User has already regenerated/replaced the key multiple times; do not ask them to repeat that.
- Latest attempted fresh-preview commit before this handoff update: `c9f6aa9047c60db0e0a2f3e36a222e8ab8cd1514`. Cloudflare build ID `9955dfbe-fb2a-4bec-a2f2-f9c3d435a00c` was reported **Building / Not deployed yet** at last check. Do not claim deployed or ask for retest until Cloudflare confirms.
- Previous deployed diagnostic commit `56017be7f5f40a778609667fb2186e89167ace26`, Preview URL `https://bea6a400-leisure-suit-juan.hilgerssidney.workers.dev`. It exposed the 12-byte runtime result.
- New Preview deployment is intended to pick up refreshed Preview base secrets. Once deployed, check the same status/diagnostic endpoint before user retest. If it still reports 12 bytes, investigate Cloudflare's effective secret source/value rather than generating another key.
- Dropbox import implementation remains in draft PR #5; PR #6 is open and unmerged. No production deployment or successful Dropbox OAuth connection has been verified.

## Secrets Store route for Dropbox Preview — 19 Dec 2026

- User approved replacing the repeated Preview Worker-secret path with Cloudflare Secrets Store. Hardcoding secrets or placing the key in GitHub is explicitly not used.
- Current working branch: `fix/dropbox-preview-config-diagnostics` (PR #6, open/unmerged).
- Worker code now resolves the encryption key from the account-level Secrets Store binding `DROPBOX_ENCRYPTION_KEY_STORE` via `await binding.get()`. It retains `DROPBOX_TOKEN_ENCRYPTION_KEY` only as a compatibility fallback when the new binding is absent; if the Secrets Store binding exists but fails, it fails closed.
- Runtime diagnostic now reports `encryptionKeySource` and decoded byte count, without exposing the secret value.
- Added a test for a 32-byte key returned by a mocked Secrets Store binding. Test execution is pending CI.
- Code/test commits: `570efcb33a292bffff78a9538b5234fd3ab136ad` and `e0a15b54ff2c840db146898b834c6d1b95357919`. Dropbox integration docs updated in `5fb08d1fe7951a639d0e665211d82ea27f91239d`.
- Wrangler Preview config still needs the actual Cloudflare Secrets Store `store_id` and secret name. Once supplied, add only `previews.secrets_store_secrets` binding `DROPBOX_ENCRYPTION_KEY_STORE`; do not add a production binding or change production secrets/KV.
- Next: user creates/selects an account Secrets Store and a secret with Workers scope using the already shared 32-byte key, then supplies only the store ID and secret name (never the secret value). Add Preview-only binding, wait for the exact branch Preview deployment, and verify status reports `encryptionKeyDecodedBytes: 32` and `encryptionKeySource: secrets-store`.
- The key was shared in chat and must be treated as exposed. Rotate it after the migration is verified. No production changes, Dropbox OAuth, or end-to-end import tests have been made.

## Secrets Store Preview binding added — 19 Dec 2026
- User supplied the Cloudflare dashboard edit URL. The URL path identifies Store ID `5d2628a3449c4fc5a16f9c27179e5849` and secret ID `6339f247615244188fbb4e5c46e6511a`; only the Store ID is needed in Wrangler configuration.
- Confirmed the secret name `LSJ_DROPBOX_TOKEN_ENCRYPTION_KEY` and Workers scope from the user's screenshots.
- Updated `wrangler.jsonc` on `fix/dropbox-preview-config-diagnostics` with `previews.secrets_store_secrets`, binding `DROPBOX_ENCRYPTION_KEY_STORE` to that Store ID and secret name. No top-level production binding was added.
- Config commit: `0af01cd78b2f9e422b615e1e256f38565e6fdead`.
- Cloudflare docs confirm Wrangler binding fields (`binding`, `store_id`, `secret_name`), async `.get()`, and Preview resource binding configuration. See https://developers.cloudflare.com/secrets-store/integrations/workers/ and https://developers.cloudflare.com/workers/previews/resources/.
- GitHub Actions push-run lookup for this commit returned no runs. No Cloudflare deployment has been verified yet. Next: wait for/trigger branch Preview deployment, then check Dropbox status diagnostic for `encryptionKeySource: secrets-store` and `encryptionKeyDecodedBytes: 32`. Do not test OAuth until both are confirmed. Production remains unchanged.


## Dropbox OAuth redirect correction — 19 Dec 2026
- User reproduced Dropbox's `Invalid redirect_uri` error on the current Preview. The authorization request was rejected with the Upload Manager page path `/__updates/`, not the expected callback path.
- Re-read current branch source: `dropbox-integration.js` constructs the callback as `/__updates/api/dropbox/callback`? No. The actual callback path is `/__updates/api/dropbox/callback`.
- Made the callback path an explicit constant and resolve it with `new URL(DROPBOX_CALLBACK_PATH, url.origin).toString()` to make the intended OAuth target unambiguous. Commit: `e954bd2dda75eec61309aae71157510160dd5599`.
- Await Cloudflare Preview deployment for this commit. Then retry OAuth once and inspect the complete `redirect_uri` in any error. Do not register `/__updates/` as a Dropbox callback; the callback must end in `/__updates/api/dropbox/callback`.
- No production configuration or deployment changed. OAuth remains unverified.


## Dropbox Preview authentication diagnosis — 19 Dec 2026
- User confirmed the Preview Update Manager loads. Dropbox OAuth first rejected the callback because its temporary Preview URI was not registered; user added the exact URI and the callback then returned successfully to the manager.
- The next API listing attempt returned HTTP 401 from `files/list_folder`. Dropbox's official error guidance says 401 means the bearer token is invalid, expired, or lacks permission; it recommends reauthorizing rather than retrying the same token. The current Worker previously discarded Dropbox's response body.
- The connected Dropbox account's metadata lookup confirms the folder `/Leisure Suit Juan/Deliverables` exists. This confirms the configured path spelling, but does not prove that the separate Leisure Suit Juan app token has sufficient access.
- Preview branch update: `dropbox-integration.js` now includes the exact minimal read scopes `files.metadata.read files.content.read` in the OAuth authorization request and returns only the sanitized Dropbox `error_summary` / error tag plus request ID on API or token-refresh failures. No bearer token, refresh token, app secret, or encryption key is returned.
- Added a test asserting that the OAuth URL asks for only the two required read scopes. Commits: `a418fde35625fc4bc949ecd40f15845784390899` and `7dce70abcb2419e587b44a960c2e4c300cf3ff76`.
- Current status: Cloudflare Preview for code/test commit `7dce70abcb2419e587b44a960c2e4c300cf3ff76` is confirmed Deployed at `https://f3f419ef-leisure-suit-juan.hilgerssidney.workers.dev`. Later commits `ef72dd9` and `d64bb20` updated only documentation. GitHub Actions lookup returned no workflow runs; Vercel status is successful.
- Next: use the new sanitized error summary to distinguish invalid/revoked token from insufficient permissions. In Dropbox App Console verify Full Dropbox content access and selected scopes `files.metadata.read` + `files.content.read`. Do not change Production. Do not copy secrets into chat or logs.


## Stable Preview OAuth callback — 19 Dec 2026

- Reviewed current Cloudflare Workers Preview documentation. Each Git branch has a stable Preview URL that always serves the latest deployment, separate from immutable deployment URLs. This removes the need for a production callback relay or dynamic redirect forwarding.
- OAuth code already builds the callback from the request origin plus the fixed `/__updates/api/dropbox/callback` path. When the Upload Manager is opened through the stable branch Preview alias, the OAuth callback and token exchange therefore use that same stable origin.
- Enabled `preview_urls: true` in `wrangler.jsonc` so the branch Preview workers.dev URL is explicitly enabled. Commit: `17a9fd92dccca315e57b2a8a7dbe708d3ed17ef6`.
- Expected branch alias format from Cloudflare docs: `https://fix-dropbox-preview-config-diagnostics-leisure-suit-juan.hilgerssidney.workers.dev`. This exact hostname still needs confirmation from the next Cloudflare PR Preview comment/dashboard before the user registers it.
- No production code, routes, secrets, or KV bindings changed. No relay/proxy has been added. Do not register an immutable deployment URL as the permanent callback.
- Next: verify the stable Preview URL appears after commit deployment; use `https://<stable-branch-preview-host>/__updates/api/dropbox/callback` as the one-time registered Dropbox redirect URI. Open the Upload Manager through that same stable Preview host. The callback then remains constant across subsequent commits to this branch.


## Cloudflare Preview URL root-cause fix — 19 Dec 2026

- Rechecked the live Cloudflare Workers documentation after the dashboard screenshots. The previous assumption about `preview_urls: true` was incorrect: that legacy-named Wrangler field controls **Version URLs**, not the stable branch Worker Preview URL. Removed it from `wrangler.jsonc` in commit `7039003b10cf8198a07dbcec1661224925ce53fa`.
- Cloudflare's current Worker Previews require **Wrangler 4.135.0 or later**. The repository had no root `package.json`, so Workers Builds had no project-pinned Wrangler dependency to guarantee that minimum version. Added a private root `package.json` with devDependency `wrangler: 4.135.0` in commit `2797cbdcf7b26a131d32cd55cdfe203a46a6f526`. Preview command remains `npx wrangler preview`; no build command is needed for this plain Worker project.
- Cloudflare's dashboard screenshot confirms a Preview workers.dev hostname pattern is present. The "Enable Access" link is Cloudflare Access configuration, not the switch that enables the Preview host. Do not configure a custom route or Zero Trust policy to solve the missing PR URL.
- Next: wait for Cloudflare's new PR build on commit `2797cbdcf7b26a131d32cd55cdfe203a46a6f526`. Confirm the PR comment reports a stable branch Preview URL (format `<preview-name>-leisure-suit-juan.hilgerssidney.workers.dev`) rather than only an immutable deployment URL. Then verify the URL opens, check Dropbox diagnostic reports `encryptionKeySource: secrets-store` and `encryptionKeyDecodedBytes: 32`, and only then register that stable host's `/__updates/api/dropbox/callback` in Dropbox. Production remains untouched; OAuth/import is not yet verified.


## Cloudflare asset upload fix — 19 Dec 2026

- Build log for Cloudflare build `780e11ef-c0b2-44a4-8aea-2f38912faba1` showed Wrangler 4.135.0 installed correctly, then failed because `assets.directory: "./"` included `node_modules/workerd/bin/workerd` (127 MiB; Worker asset limit 25 MiB).
- Existing root `.assetsignore` already excluded project metadata/docs. Added `**/node_modules` to that file in commit `dfb91490fef94c16fbff1353e19cb154f8fb9b0b`, following Cloudflare's documented gitignore-style static asset exclusions.
- Next: verify Cloudflare builds this exact commit and reports Deployed. Then verify stable branch Preview URL and Dropbox status diagnostic (`encryptionKeySource: secrets-store`, `encryptionKeyDecodedBytes: 32`). Do not change Dropbox redirect or Production until those checks pass.


## Cloudflare Preview deployed after asset exclusion — 19 Dec 2026

- Cloudflare PR bot confirms commit `ffaf37e8e2606a96376b0b7461f039b998a74852` is **Deployed**. Deployment ID: `cd60a67d-389e-4846-bce0-a1d231ff3e81`; immutable Preview URL: `https://cd60a67d-leisure-suit-juan.hilgerssidney.workers.dev`.
- This confirms the Wrangler pin and `.assetsignore` exclusion fixed the prior 127 MiB asset failure. The deployed preview's Dropbox status endpoint still needs a runtime check; external web reader could not access the JSON endpoint.
- Next user-facing step: open `https://cd60a67d-leisure-suit-juan.hilgerssidney.workers.dev/__updates`, sign in to Upload Manager, and read the Dropbox status/diagnostic. Require Secrets Store source and exactly 32 decoded bytes before OAuth. Do not register this immutable deployment URL as permanent Dropbox redirect; first establish stable branch preview host separately. Production unchanged.


## Cloudflare Preview renderer sync — 19 Dec 2026

- The Cloudflare Worker Preview for PR #6 was last confirmed deployed at commit `84b16833e5f2871eac1f836c3a3b5531258557f0`, URL `https://7f437993-leisure-suit-juan.hilgerssidney.workers.dev`. This was a Preview deployment, not Production.
- Compared `scene-lab.html` on this branch with current `main`. The Preview branch still had the older split/tinted idle renderer and a separate walk scale, while `main` contains the corrected shared idle/walk height and foot-anchor renderer.
- Synced the complete current `main` version of `scene-lab.html` into `fix/dropbox-preview-config-diagnostics` in commit `e8b3053ad9ac0c95500d119dc8ec3091c2e2906b`. This was a targeted file sync; Worker/Dropbox code and Preview-only bindings were not changed.
- Cloudflare deployment for the new commit has not yet been confirmed. Vercel reported its separate static-preview deployment rate-limited; that is not evidence about Cloudflare Worker deployment.
- Next: verify Cloudflare's new PR #6 Preview deployment for the exact updated commit. Then test `/scene-lab.html`, idle/walk scale and transition, plus the Upload Manager API against the isolated Preview KV. Production remains untouched.


## Walking animation PNG-frame renderer fix — 19 Dec 2026

- User confirmed the corrected Juan scale is now proportionate in Cloudflare Preview, but the walking animation still does not play.
- Root cause in the current Preview source: Scene Lab loaded the animated GIF into an image styled `display:none` and relied on the browser's GIF playback clock. The canvas drew that image element; browsers may throttle/freeze animated images that are not rendered in the document.
- Replaced that hidden-GIF dependency with direct canvas rendering of the six already-applied transparent frame assets: `assets/juan-walk-01.png` through `assets/juan-walk-06.png`. The existing movement-driven frame counter selects the pose, preserving the existing scale, foot anchor and facing flip.
- Code commit on Preview PR branch: `d820b3ece5e7c684284a4b7ced2780cbd4415ce5`. No asset upload is required because the six PNGs were already confirmed applied to Preview via Upload Manager.
- Await Cloudflare's deployment comment for this exact commit, then ask user to refresh Preview and verify the walking cycle. Do not mark animation visually verified until the user confirms.
- Production remains untouched; PR #6 remains open and unmerged.

- Follow-up timing correction: the PNG frame selector now advances at the source cycle's 180 ms per frame using the `requestAnimationFrame` timestamp, rather than a refresh-rate-dependent increment. Latest Preview branch code commit: `cc0670b8348e32cd4f2cddd89b79883b3e4917de`.
