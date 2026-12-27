# Scene Engine 1.0 foundation

## Purpose
Move scene-specific facts out of the game loop and into scene data. The same renderer, navigator and interaction engine should be reusable for every location.

## Scene data contract
Each scene definition owns:
- a PNG background and fixed logical resolution;
- walkable polygons and obstacle polygons authored around actor foot positions;
- entry and exit points;
- interactive object anchors, approach points, names, verbs, assets and state assets;
- depth layers and a foot-position-to-scale curve;
- scene characters and audio references.

## Navigation module
`js/scene/navigation.js` provides grid-based A* over the authored walkable and obstacle polygons. It accounts for the actor's collision radius, avoids diagonal corner cutting, finds a nearby reachable cell when the requested destination is blocked, and returns a sequence of world coordinates. It deliberately does not assume that a rectangle around an entire piece of furniture is its walkable footprint.

## Scene registry
`js/scene/scene-registry.js` validates definitions and provides point-in-polygon walkability queries. Scene definitions are data, not executable scene-specific functions.

## Current integration status — Scene 1 bedroom

- `scene-lab.html` registers `data/scenes/scenes.js` with `SceneRegistry` and routes movement through `SceneNavigator`/A*.
- The bedroom definition now points to the SC01 v02 asset pack under `assets/scenes/scene-01-bedroom/`: `SC01_Bedroom_Base.png`, `SC01_Bump_Normal_Map.png`, `SC01_Walkable_Mask.png`, `SC01_Depth_Map.png`, `SC01_Hotspot_ID_Map.png`, plus the supplied state overlays. It retains authored walkable polygons, furniture obstacles, an entry point, depth scaling and object approach points.
- Scene Lab hotspots are calibrated to the new base composition. Window glass and shutter panels are separate targets. They remain a first pass and need browser verification.
- Static collision-radius checks pass for the spawn and current object approach anchors. This validates the authored coordinates only, not A* route continuity in a browser.
- `scene-lab.html` now uses the exact v02 filenames for the base image, bump/normal map and supplied state overlays. The bump/normal map is currently composited as a subtle soft-light layer, not processed through a true per-pixel normal-lighting shader. Visual states wired to supplied overlays are dresser drawers, wardrobe, window open/closed and bedroom door open. The bedside drawer remains a logical gameplay state because the pack contains no bedside-drawer overlay. The pack contains no shutter-state overlay or foreground occlusion mask. `SC01_Walkable_Mask.png`, `SC01_Depth_Map.png` and `SC01_Hotspot_ID_Map.png` are recorded in scene data but are not yet consumed by the renderer/navigation engine; movement still uses the authored polygon geometry and depth still uses the authored scale curve.
- El Pirata retains its earlier scene geometry and has not been recalibrated in this pass.

## Required next integration steps
1. Ensure all files from `SC01_Scene1_Images_assets_v02.zip` are present at their exact `assets/scenes/scene-01-bedroom/` paths in the deployed asset store. The Dropbox ZIP is confirmed, but its files have not yet been verified in the repository or live Worker.
2. Test every bedroom route, narrow passage, obstacle edge and interaction approach point at multiple actor positions.
3. Verify object hit regions, OPEN/CLOSE visual transitions, actor foreground occlusion, foot anchoring and perspective scaling in the browser.
4. Recalibrate polygons/hotspots based on actual runtime QA, then approve Scene 1 as the reference implementation.


## Scene 2 — Juan's Living Room (first Scene Lab integration, 20 Dec 2026)

- Added canonical scene ID `living-room` at 960×540 with the new SC02 asset paths, authored walkable/obstacle polygons, entry point, depth scale, object anchors and 13 LOOK-first hotspots.
- Bathroom door and garden doors are authored as local interaction hotspots only. They are not connected exits: the Bathroom and Garden destination scenes/arrival anchors have not been authored, and no destination was inferred.
- Bóbi and Nigel are enabled in this scene with independent spawn points and the existing sprite/walk-frame asset paths and roaming settings. Juan starts at the authored Living Room entry point.
- Scene Lab now lists the Living Room as its third scene, loads its background, applies the first-pass bump/normal image as a subtle soft-light layer, and gives the two doors clear USE feedback. This does not implement true normal-map lighting.
- SC02 package: `SC02_LivingRoom_assets_v02.zip`, uploaded to Dropbox `/Leisure Suit Juan/Deliverables/` (1,057,266 bytes). User must import/apply it through the Production Upload Manager before the Worker asset URLs can resolve.
- SC02 bump/normal, walkable, depth and hotspot-ID maps are supplied as data assets. Current Scene Engine still navigates using canonical polygons, uses the depth scale curve, and uses canonical hotspot rectangles; these PNG maps are not sampled by the runtime.
- GitHub commits: scene data `a2653e2`, Scene Lab `51499f3`, test extension `8f52f7f`, spawn adjustment `a5169ec`, asset cache/door adapters `ff89856`, navigation regression test `d1ec2e3`.
- Scene Lab CI passed for the new scene and regression tests (run `50593066061`, commit `d1ec2e3`). GitHub Pages deployment run `50593066065` was still in progress at this handoff. No browser QA, live asset load, visual approval or Production Worker deployment is claimed.
- Next: import the Dropbox ZIP via Production Upload Manager, wait for the Pages deployment to finish, open Production Scene Lab, select Juan's Living Room, and verify background, Juan, Bóbi, Nigel, door hotspots and routes. Adjust walk polygons/hotspots only from observed browser QA.


## Living Room gameplay additions — orange and family lockbox

- Added a PICK UP hotspot for one orange from the dining-table bowl. The first pickup adds `Orange` to the temporary Scene Lab inventory and awards 5 test points; subsequent pickup attempts explain that Juan already has one.
- Added a LOOK/OPEN/USE hotspot for the small metal lockbox inside the bookcase cupboard. OPEN currently returns narrative feedback: it belonged to Juan's father and remains locked. No key, contents, family-photo identity or future destination has been made canonical yet; those story details remain design proposals until separately approved.
- These are Scene Lab test interactions, not persistent player inventory or save-game progress.

## Living Room revised artwork integration — 20 Dec 2026

- User confirmed the revised SC02 artwork had been imported through the Production Upload Manager. The artwork is the 960×540 composition with a full red sofa, no separate armchair or coffee table, open lower bookcase cupboard, visible lockbox, orange bowl and garden doors.
- Updated canonical living-room scene geometry to match the new composition: removed coffee-table, armchair and sideboard collision/hotspot records; repositioned the sofa, TV cabinet, bookcase, garden-door threshold, dining set and object hotspots.
- Replaced the old bathroom-door target with the visible wooden bedroom-door, matching the user's clarification that this door returns to the Bedroom. The garden doors remain local-only; no destination was inferred.
- Repositioned Juan's entry and Bóbi/Nigel spawns into the clear right-hand floor area. Authored a narrow corridor behind the sofa and an approach point toward the Bedroom door.
- Added a canonical bookcaseCabinet state record with initial state open, matching the supplied open-cupboard background. The overlay file is currently a visual marker, not a fully isolated alternate cabinet state; no close animation is claimed.
- Updated schema regression assertions for the new layout, no-table/no-armchair rule, open cabinet state, orange/lockbox hotspots and routes behind the sofa and toward the garden.
- The SC02 maps are authored reference assets; the current runtime still uses polygons and hotspot rectangles rather than sampling walkable/depth/hotspot maps.
- Source commits: scene data 4bdcde9; regression test a89282f. Automated validation and browser route QA remain pending until the GitHub Actions run and Production Scene Lab check complete.
- Asset package filename clarification: the generated ZIP was SC02_LivingRoom_assets_v04.zip (7 PNGs). The earlier user-facing v05 label was a mistake. User has confirmed import; the assistant has not independently inspected Cloudflare KV contents.

- Validation follow-up: GitHub Actions Scene Lab validation run 50595206634 completed successfully for test commit a89282f. GitHub Pages deployment run 50595206613 also completed successfully. This confirms schema/navigation regression tests and the Pages deployment workflow, not browser visual QA or Cloudflare asset-store contents.

## Living Room bookcase cupboard animation — 20 Dec 2026

- Added a transparent 960×540 closed-cupboard overlay at `assets/scenes/scene-02-living-room/SC02_Bookcase_Cabinet_Closed_Overlay.png`. It replaces the open cupboard facade and hides the lockbox when the doors are closed; the canonical base artwork remains the open state.
- Added canonical `bookcaseCabinet` state with initial `open`, a `closedAsset` reference and a 220 ms crossfade transition. The `Bookcase cupboard` hotspot now supports LOOK, OPEN and CLOSE.
- Scene Lab loads the closed overlay, eases its alpha toward the requested state, and reports the current state on LOOK. Reset returns the cupboard to open. This is a smooth visual state transition, not a frame-by-frame hinged door rotation.
- Asset-only ZIP: `SC02_Bookcase_Cabinet_Animation_v01.zip` (49,646 bytes), uploaded and verified in Dropbox `/Leisure Suit Juan/Deliverables/`. User must import/apply it through Production Upload Manager before the overlay can load in the live Scene Lab.
- Source commits: canonical state `a41176a`; renderer `2cdbea3`; schema test `8b4c7c2`; Scene Lab test `0842af4`.
- Automated validation/deployment status pending. No browser test or live asset-load verification is claimed.


## Central Scene Bible catalog — 20 Dec 2026

- `data/scenes/scene-bible.json` is the canonical catalog of active/archived scene IDs and user-facing names. `docs/SCENE_BIBLE.md` documents the catalog contract and current inventory.
- Scene Lab builds its scene selector from the catalog intersected with complete definitions in `data/scenes/scenes.js`, retaining canonical scene order.
- Cloudflare Worker reads the same catalog through the static asset binding for both source-scene and destination-scene validation. Hard-coded scene allowlists were removed.
- To add a future scene, add its catalog record and full canonical scene definition. Its per-scene cloud draft key is automatically `scene-exit-draft:v1:<sceneId>`. Existing keys are preserved.
- This catalog does not create scene geometry or approve routes; those still require authored data and explicit project decisions.


## Living Room foreground visibility correction — 21 Dec 2026

- Removed the broad rectangular `foregroundOcclusion` region from the canonical Living Room scene. It covered a large lower-right area and `RuntimeSceneVisuals.drawForeground()` redrew the full background inside that polygon after Juan and NPCs were rendered, hiding actors and making scene elements appear to vanish behind an invisible layer.
- Kept the authored walkable floor polygon, furniture obstacles, entry point and depth scaling unchanged. Existing scene-schema tests already verify the Living Room entry point and routes toward both the garden doors and bedroom side; the test now also guards against reintroducing the broad occlusion region.
- Browser verification of the deployed Cloudflare game remains required. Do not claim the walkability/visual issue is fully resolved until Juan is moved around the whole Living Room in the live game.


## Playable Living Room ↔ Garden exits — 21 Dec 2026

- The playable index.html already registers every canonical scene in LSJSceneData; the older handoff note describing a Bedroom/El Pirata-only runtime was stale.
- The missing piece was exit dispatch: the game handled hotspot verbs and item-based transitions, but never resolved a clicked USE/OPEN hotspot to its authored scene.exits record.
- Added js/scene/runtime-scene-exit-adapter.js. It matches a hotspot's rectangle to the overlapping canonical exit bounds and returns the authored destination and entry-point record. The playable runtime now invokes it for USE/OPEN after Juan reaches the hotspot's approach point, then uses the existing transitionToScene function.
- This wires both directions already authored in canonical data: Living Room garden doors → Garden start, and Garden house door → Living Room start. No reciprocal exits or coordinates were invented.
- Added regression tests for both door mappings and unrelated hotspots, and included the adapter/test in Scene Lab CI.
- Source commits: adapter c7317d6, runtime integration 0114b8e, tests 75af58b, CI 7a61df6.
- Deployment and in-browser gameplay verification are still pending. Test the actual playable game by selecting USE and clicking each door; verify Juan walks to the approach point, transitions, and appears at the destination entry point. Do not mark this as browser-verified until confirmed.


## NPC roaming collision clearance — 21 Dec 2026

- Runtime NPC roaming now passes each character's authored roaming.collisionRadius through both walkability checks and A* path generation. Previously the field existed in scene data but the shared navigator's default radius was always used, so the authored dog-specific clearance was ignored.
- Increased the authored dog clearances consistently: Bóbi 18 px and Nigel 22 px. This is a conservative first tightening; verify against the actual scene art and watch for routes becoming unreachable around narrow floor corridors.
- Added regression coverage for radius-aware walkability, A* obstacle clearance, and the runtime actor passing its authored radius to the navigator.
- Source commits: d52b6e5, e08188e, f83fa53, eff9384, a68f15e, 0ba3bcb, 6547c09, 5daae11.
- CI and deployment for the final commit are pending. Browser QA still required.

## Sergio sprite cleanup — pending source inspection

- The Sergio source package is present in Dropbox as Sergio_NPC_Assets_v01.zip. The current playable scene references assets/characters/sergio/sergio-idle-01.png and matching walk/talk frames.
- The reported low resolution and white halo need inspection of the original PNG dimensions and alpha edge before changing the sprite. Do not apply a generic CSS/canvas filter or upscale the existing sprite as a supposed quality fix. Obtain/inspect the actual idle and animation PNGs, then clean premultiplied/white matte pixels if present and re-export with true transparency at the intended game resolution.

## Walkable-mask collision integration — 27 Dec 2026

- `js/scene/navigation.js` now supports scene-specific walkable-mask pixel data. When a mask is loaded it is authoritative for the actor-footprint samples; the older authored walkable/obstacle polygons are used only when that scene has no usable mask.
- Mask interpretation: opaque pixels with average RGB luminance >= 128 are walkable; transparent or darker pixels are blocked. The mask is sampled in scene-relative coordinates and scaled to the mask's actual dimensions.
- `index.html` and `scene-lab.html` preload each scene's declared `maps.walkable` asset into the shared navigator. Failed/missing map loads are logged and fall back to the existing polygons.
- Worker-served assets now include the allowed Scene Lab/Game origin CORS headers so browser canvas pixel reads can work.
- Saved player positions are checked against the current scene's walkability before restoring; invalid positions are moved to that scene's first authored entry point.
- The current Bedroom and Living Room definitions declare walkable masks. Juan's Garden and Outside Juan's Garden do not yet declare mask assets, so they continue to use their existing polygon walk planes. No missing masks were invented.
- Bump/normal maps remain visual-only. They are never used as collision masks. The current renderer applies the declared bump map as a subtle visual material overlay.
- Tests added for mask authority, blocked/transparent pixels and polygon fallback. Browser verification of actual uploaded mask pixel convention and all route edges remains required; if a supplied mask uses the opposite convention, do not silently invert it without visual inspection.
- Commits: navigation mask `3d2d9ea` / authority correction `03702bd`; runtime loader/save guard `2644560`; Scene Lab loader `0846b23`; Worker asset CORS `c9552bc`; tests `3f14a09`; CI wiring `89d426b`.

## Ground-plane / foot-anchor correction — 27 Dec 2026

- Follow-up to the user's screenshot showing Juan standing on the raised garden wall after clicking high in the scene.
- Navigation now requires BOTH the authored floor polygon and, when loaded, a walkable-mask pixel. A white mask pixel cannot make a wall or background region walkable when it lies outside the authored floor polygon; obstacles remain excluded by the polygon data.
- Added `findNearestWalkable()` to resolve an invalid requested point to the nearest safe floor cell. A high click therefore routes Juan to the nearest valid floor position instead of setting a destination on the wall/background.
- Runtime NPC actors validate their foot anchor before movement/update and are relocated to the nearest safe floor point if a spawn/draft puts them outside the floor. Roaming targets already validate against the same navigator.
- Garden and Outside Garden's authored floor plane starts at y=365; their walls/flower-bed scenery are explicitly outside it. This prevents actors walking up the wall even if a future mask marks those pixels bright.
- Added regression coverage for mask+polygon intersection and nearest-safe-floor resolution. CI run pending at time of note. Browser visual QA still required.
