# Scene Art and Asset Pipeline

## Non-negotiable production rule

A scene background is never a flattened picture containing objects that the player can pick up, open, close, move, break, or otherwise change. Interactive and stateful objects are separate PNG assets with explicit states and animation frames.

## Canonical pixel-art standard

- Logical scene canvas: **640 × 360 pixels**.
- VGA-inspired 256-colour art direction, with a shared palette and consistent pixel density.
- Backgrounds, character sprites, object sprites, foreground overlays, masks, and effects are authored for the same logical pixel grid.
- Render at native logical resolution and scale to the display using nearest-neighbour sampling. Never smooth or bilinearly resize pixel art.
- Do not mix clean high-resolution character art with coarse pixel backgrounds. Character and object sprites must be re-authored or pixel-matched to the approved scene palette and pixel density.
- The 640 × 360 canvas is a production choice for this project, not a claim that it is the historical VGA hardware resolution.

## Required scene layers

Render back to front:

1. `background.png`: static environment only. No stateful objects painted into it.
2. `background_props/`: non-interactive props that need independent parallax or depth placement.
3. `world_objects/`: interactive object sprites, each with its own position, anchor, state, collision and animation.
4. Characters and autonomous entities, depth-sorted by their foot/ground anchor.
5. `foreground/`: PNG overlays that occlude characters and objects where the scene geometry requires it.
6. Effects and interface.

Foreground overlays must be accurately authored cut-outs, not broad rectangular redraws of the entire background. A post should occlude only its own silhouette; a counter front should occlude only the pixels below its lip. Objects can have multiple depth segments if a character can walk both behind and in front of them.

## Interactive object package

Each object gets:
- A stable object ID and name.
- Separate PNG art, transparent background.
- A ground/foot anchor and depth-order rule.
- Hotspot polygon and one or more approach points.
- Collision footprint, if it blocks movement.
- Supported verbs.
- State definitions, for example `closed`, `opening`, `open`, `closing`.
- Animation frames and frame timing for transitions.
- Optional replacement/clean-plate instructions for pixels previously hidden by the object.
- Saveable state.

Example drawer package:
- Closed drawer PNG.
- Open drawer PNG.
- Opening and closing frame sequences.
- Separate key PNG positioned inside the drawer only while open and not collected.
- Drawer state persisted independently from the key's inventory state.

## Pick-up, movement and scene changes

- Pick-up removes the world instance from the scene and adds the item ID to inventory.
- The underlying clean background must already exist, so removal never leaves a hole or ghost.
- Using an item on a target changes explicit game state and may change one or more object sprites.
- Moving an object changes its world position and collision footprint, and is saved.
- Doors and drawers change through animation states, not instant text-only flags.
- Scene transitions preserve object states and inventory.

## Character asset requirements

- Character sprite sheets share the scene's palette and logical pixel density.
- Frames have consistent dimensions and a documented foot anchor.
- Required animation sets: idle, walk in all supported directions, talk, interact/use, pick-up, and any story-specific gestures.
- Perspective scaling is applied around the foot anchor. The character is sorted by ground position, then correctly occluded by foreground art.
- Do not stretch a mismatched sprite to disguise an art-style mismatch.

## Scene approval gate

Do not approve or build gameplay on a scene until it has:
- Base background with no removable/stateful objects baked in.
- Separate PNGs for every interactive or stateful object.
- Foreground occlusion PNGs.
- Character scale references and foot-anchored perspective curve.
- Walkable polygons, obstacle polygons, hotspots and approach points.
- Object states, animations and save/load behaviour defined.
- A complete layer-order test with Juan walking both behind and in front of relevant props.

## Migration of the current demo

The existing bedroom and El Pirata images are prototype composites. They are useful as visual references, but they are not production-ready layered scene assets. They must be reconstructed as clean backgrounds plus separate props, object sprites and foreground overlays before those scenes are considered finished.
