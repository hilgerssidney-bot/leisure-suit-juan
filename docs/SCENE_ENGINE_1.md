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
