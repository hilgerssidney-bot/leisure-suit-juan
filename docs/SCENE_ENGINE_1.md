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
- The bedroom definition now uses the new 960×540 base-art coordinate system, a walkable floor/rug polygon, authored furniture obstacles, an entry point, depth scaling and object approach points.
- Scene Lab hotspots are calibrated to the new base composition. Window glass and shutter panels are separate targets. They remain a first pass and need browser verification.
- Static collision-radius checks pass for the spawn and current object approach anchors. This validates the authored coordinates only, not A* route continuity in a browser.
- `scene-lab.html` contains optional hooks for a bump/lighting map, foreground occlusion layer and transparent full-scene state overlays. The corresponding PNGs are not yet confirmed in Production. Logical state flags alone are not visual state changes.
- El Pirata retains its earlier scene geometry and has not been recalibrated in this pass.

## Required next integration steps
1. Prepare and apply the missing bedroom bump/lighting map, occlusion mask and state overlay PNGs to Production.
2. Test every bedroom route, narrow passage, obstacle edge and interaction approach point at multiple actor positions.
3. Verify object hit regions, OPEN/CLOSE visual transitions, actor foreground occlusion, foot anchoring and perspective scaling in the browser.
4. Recalibrate polygons/hotspots based on actual runtime QA, then approve Scene 1 as the reference implementation.
