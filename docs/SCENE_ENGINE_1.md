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

## Current integration status
These are reusable engine modules and a scene data template. The current two-scene demo still uses its legacy inline scene/hotspot data and provisional collision boxes. Do not treat the new navigator as live gameplay until it is wired into the renderer and tested against hand-authored collision polygons for both scenes.

## Required next integration steps
1. Convert bedroom and El Pirata into validated scene JSON using measured floor polygons.
2. Load scene definitions through SceneRegistry.
3. Replace inline `solids`, hard-coded approach-point branches and `makePath` with SceneNavigator.
4. Sort character and object layers by foot Y, then apply foreground masks/layers.
5. Test every route and interaction point at multiple actor positions, including blocked targets and narrow passages.
6. Only then approve the two scenes as the reference implementation for future locations.
