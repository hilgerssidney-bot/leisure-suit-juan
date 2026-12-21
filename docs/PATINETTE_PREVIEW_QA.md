# Patinette preview ground-anchor correction

Date: 2026-12-20

- User browser QA found that increasing the preview scale made Juan appear to rise away from the patinette deck.
- Updated only `patinete-preview.html`. The preview now applies a proportional vertical compensation (`5.5% of rendered frame height`) for the transparent lower margin in the supplied ride artwork.
- This keeps the visible feet/deck contact point stable as the scale slider changes. The value is a provisional visual calibration and must be confirmed in the browser at both low and high scale.
- Bumped the preview asset cache version to `20261220-patinette-preview-v2`.
- Added a source regression test for the scale compensation.
- No changes to the ride animation adapter, canonical scene data, playable runtime, player saves, route logic, or Cloudflare Worker. No production deployment performed.

## Verification status

Automated source regression is added and will run in Scene Lab CI. Browser visual QA is still required: compare 50%, 100%, and 140%, both facing directions, and confirm the feet remain planted on the deck throughout the ride cycle.

## Follow-up correction — per-frame transparent padding

- User reported the proportional 5.5% offset did not fix the floating.
- Inspected all eight supplied PNG alpha channels. Their visible bounds differ substantially:
  - 01: (0,109)–(271,600)
  - 02: (2,124)–(271,670)
  - 03: (0,39)–(271,705)
  - 04: (0,23)–(272,708)
  - 05: (0,19)–(272,599)
  - 06: (0,25)–(271,600)
  - 07: (0,107)–(271,700)
  - 08: (0,95)–(272,688)
- Preview renderer now crops each current frame to its measured visible alpha bounds and aligns the cropped visible bottom to the scooter deck. This removes variable transparent padding from the anchor calculation.
- Preview cache version: `20261220-patinette-preview-v3`.
- Automated source test added. Browser visual QA remains required; no claim of visual pass until the user confirms.

## Follow-up correction — fixed shared wheel baseline

- User observed vertical bouncing during playback after the per-frame alpha-bound crop.
- Inspection of the actual eight PNGs showed the real scooter wheel/deck baseline remains around source row 599–600. Several frames also contain isolated stray alpha pixels far below that baseline (up to row 707), which distorted the per-frame alpha bounding box.
- Replaced per-frame crop bounds with one identical source rectangle for all frames: x=0, y=19, width=272, height=581. Every frame is now rendered with the same scale and the same source baseline at the same canvas y-coordinate.
- Cache version bumped to `20261220-patinette-preview-v4`.
- Regression test asserts the fixed crop and absence of per-frame alpha-bound logic.
- This is a source-level correction based on inspection of all eight supplied PNGs. Browser playback QA remains pending.

## Asset-level baseline normalization — 20 Dec 2026

- User approved a simpler sprite correction: add transparent padding at the top of frames whose visible scooter baseline sat too high in the source canvas.
- Generated a new asset-only package, preserving the original PNGs in the earlier v01 package. The v02 package contains the same canonical eight filenames, plus a rebuilt horizontal spritesheet and looping GIF preview.
- All eight normalized frames are 272×685 RGBA. Each frame is vertically shifted so its visible scooter-wheel bottom aligns to the final image row. Transparent padding is added above shorter frames; no artwork is scaled or deformed.
- Applied vertical offsets to source frames 01–08 respectively: +85, +15, −20, −23, +86, +85, −15, −3 pixels. This makes the scooter baseline identical across the full ride cycle.
- Updated the isolated preview to use the canonical `RideAnimation.draw()` foot anchor again, with a height adjustment of 685/724 to preserve the previous visual scale. Cache version: `20261220-patinette-preview-v5`.
- Added source regression tests for normalized-frame preview rendering. Local asset validation confirms eight same-size RGBA frames and a 2176×685 sheet. Browser QA still requires the user to import the v02 asset ZIP through Upload Manager and inspect playback.
- No production Worker deployment, runtime travel integration, player-save changes or route changes.

## Rollback after v02 visual failure — 20 Dec 2026

- User browser QA showed v02 clipped Juan's feet in the first frame and increased apparent vertical movement.
- Root cause in the generated v02 package: output canvas was reduced from 724 px to 685 px while some source frames were shifted downward by as much as 86 px. This cropped original artwork. The earlier normalization assumption was invalid.
- Prepared `Juan_Patinette_Ride_Animation_v03_original_frames.zip` by restoring the exact original v01 PNGs, spritesheet and GIF. All eight PNGs are 272×724 RGBA.
- Restored preview rendering to full 724 px source height and removed the erroneous 685/724 scale multiplier. Cache version: `20261220-patinette-preview-v6-original`.
- Inspection of original alpha rows shows the broad scooter-wheel silhouette ends around source row 582–583 in every frame. Alpha pixels below that are stray/isolated and should not be used as the wheel baseline.
- Important: original artwork still contains intentional body-pose height changes between frames. The original sprite set restores full artwork and baseline, but does not by itself remove torso bob. A future fix must align the rider's upper body independently of the scooter, or revise the artwork, without cropping feet or scooter.
- No Cloudflare Worker production deployment. User must re-import v03 original frames through Upload Manager to replace v02.

## Ground-height adjustment after v03 restore — 20 Dec 2026

- User confirmed the ride cycle no longer bounces and feet are intact, but the complete scooter+Juan sprite sits too high above the paving.
- Inspected all eight original v03 PNG alpha channels: the visible content's last meaningful row is consistently 595–596, while the full canvas is 724 px high. The previous renderer incorrectly anchored the transparent canvas bottom at the scene's scooter footY.
- Updated preview to offset the animation anchor by `(724 - 596) * renderedHeight / 724`, aligning the visible wheel baseline to the scene scooter ground anchor without cropping or scaling the artwork differently.
- Preview cache version: `20261220-patinette-preview-v7-wheel-anchor`.
- Added a source regression test. Browser visual QA remains pending.

## Expanded Villena route test — 20 Dec 2026

- Added `patinete-route-preview.html`, a separate isolated route test linked from the existing ride-animation preview.
- Test sequence: current Outside Juan's Garden departure (Juan rides left and exits) → Villena Old Town transit plate (enters right, rides left and exits) → Villena Plaza transit plate (enters left, rides right and exits) → temporary same-scene arrival at the existing Outside Juan's Garden scooter anchor (enters left, rides right and stops).
- Uses the canonical eight-frame ride animation, the existing source scene background/scooter position, the canonical `LSJPatineteTravel.TRANSIT_STAGES` definitions, and the user-approved 140% default scale. Depth scaling is taken from the canonical source scene.
- Added controls for full-route playback, pause/reset, individual transit-screen tests, arrival-only test and speed/scale review.
- Transit assets are 960×540 indexed PNGs (256-color palette), stored at:
  - `assets/scenes/patinette-transit/LSJ_Patinette_Transit_01_Villena_Street.png`
  - `assets/scenes/patinette-transit/LSJ_Patinette_Transit_02_Villena_Plaza.png`
- The transit scenery ZIP has been prepared, but must be imported through Upload Manager before browser visual QA. No production Worker deployment and no playable-runtime travel activation.
- Added `tests/patinete-route-preview.test.mjs` to Scene Lab CI.
- Arrival currently stops at the existing scooter anchor. A proper dismount sequence, destination-specific arrival anchors, and runtime bridge integration remain separate work.

## Route-preview transition bug — 20 Dec 2026

- User reported Juan exits the departure scene and then only the transit scenery remains.
- Root cause: `startPhase()` assigned `phaseStarted=true` after that variable had been removed from the state declaration. Because the preview runs in strict mode, the first phase transition threw a `ReferenceError` and stopped the animation loop.
- Removed the stale assignment. Added a regression test asserting the phase transition only mutates declared route state.
- No scenery or Cloudflare asset changes required. Browser QA still required to confirm all three transitions.

## Route-preview road alignment — 20 Dec 2026

- User completed the full route and reported Juan is too high relative to the road on the route screens.
- Cause: route preview used fixed canvas footY values but omitted the v7 visible-wheel anchor correction. The 724px ride PNG has its visible wheel baseline near source row 596, with transparent padding below.
- Updated route preview to define target visible wheel lines per phase: source/destination use the canonical source scooter Y; both transit plates use Y=510 based on their foreground paving. Render footY adds `(724-596) * height / 724` so visible wheels, not transparent canvas bottom, meet those target lines.
- Uses source-scene depth scaling and user-approved 140% scale. Added a regression test.
- Browser QA still required to fine-tune transit road baselines; no runtime or Cloudflare deployment changes.


## Five-screen transit route — 20 Dec 2026

- User confirmed import of `LSJ_Patinette_Transit_Scenery_v03.zip` through the Production Upload Manager.
- Added three new scenery-only transit stages to the shared travel catalog: `LSJ_Patinette_Transit_03_Avenida_Constitucion.png` (leftward), `LSJ_Patinette_Transit_04_Campo.png` (rightward), and `LSJ_Patinette_Transit_05_Estadio_La_Solana.png` (leftward). These extend the existing Old Town and Plaza stages; the complete route now has five transit backgrounds.
- Expanded `patinete-route-preview.html` to load and sequence all five transit backgrounds, with individual test controls and per-stage direction. Juan remains a separate canonical ride sprite. Transit scenes remain scenery-only and are not walkable destinations.
- Transit wheel baseline currently uses `Y=510` for all five plates as an initial preview anchor. Visual browser QA is still required to verify each background's road contact and fine-tune individual baselines if needed.
- No playable runtime activation or Cloudflare Worker deployment was performed. Asset import confirmation came from the user; individual asset HTTP delivery and visual browser rendering still require QA.


## Approved Juan ride animation v05 — 21 Dec 2026

- User visually reviewed the v05 ride cycle in Patinette Preview and approved it for integration.
- Canonical eight PNG paths remain unchanged under `assets/patinette/juan-patinete-ride-01.png` through `-08.png`; the v05 package supplies 321×434 RGBA frames with binary alpha.
- Inspection of all eight package frames confirms a shared visible lower wheel/deck baseline at source row 425 on the 434 px canvas.
- Updated the production `PatineteGameRuntime` anchor from the old 724/596 geometry to `(434-425)/434`, retaining the existing 140% riding scale and travel lifecycle.
- Updated the isolated ride and route previews to use the same v05 baseline and bumped their asset cache versions.
- No route, credit, save-state, navigation, or scooter gameplay rules were changed. Runtime source is committed; production deployment and live in-game browser QA must still be confirmed before calling the asset fully live.
