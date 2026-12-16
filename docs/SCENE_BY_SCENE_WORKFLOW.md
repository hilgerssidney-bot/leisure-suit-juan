# Scene-by-Scene Production and Approval Workflow

## Production principle

Build, integrate, test, and approve one complete scene at a time. Do not produce a batch of unfinished backgrounds and defer integration or QA until later.

## Sequence for each scene

1. **Scene brief**
   - Narrative purpose, time of day, mood, entrances and exits.
   - Character and NPC requirements.
   - Interactive objects, puzzle dependencies and state changes.

2. **Blocking and walk-plane approval**
   - Compose the room with a dedicated, visible walkable floor.
   - Mark walkable polygons, obstacle footprints and interaction standing points.
   - Check that Juan can stand with both feet visibly grounded and enough full-body clearance at all intended positions.
   - Define perspective scale references and foot-anchor curve.
   - Ensure entrances, exits and approaches are reachable.

3. **Artwork production**
   - Produce background clean plate without movable/stateful objects.
   - Produce separate transparent PNGs for interactive props and their states.
   - Produce foreground PNGs and precise occlusion masks.
   - Match character, object and environment rendering quality and resolution.
   - Do not accept flattened stateful objects.

4. **Engine integration**
   - Add scene data, collision, hotspots, approach points, object states, animation timelines, depth layers, dialogue and exits.
   - Ensure all interactions use the shared engine rather than scene-specific rendering hacks.

5. **Scene test pass**
   - Enter and leave from every connected scene.
   - Walk every reachable area and test all obstacle boundaries.
   - Test Juan at near, middle and far depth positions for scale and grounded feet.
   - Walk behind and in front of every relevant prop.
   - Test every hotspot and supported verb.
   - Test every inventory item on relevant targets.
   - Play all open/close/move/pick-up animations.
   - Verify object states and inventory persist after leaving, returning, saving and loading.
   - Check dialogue, score, puzzle progression and invalid-action responses.
   - Check audio cues and ambience.

6. **Approval gate**
   - Fix all blocking defects before approval.
   - Obtain visual and gameplay approval for the scene.
   - Freeze its art and data version, except for later bug fixes or deliberate cross-game engine improvements.
   - Only then begin production of the next scene.

## Shared engine regression

Engine-wide improvements must not silently break previously approved scenes. Whenever shared movement, perspective, depth, interaction, animation or save/load code changes, run regression tests against all approved scenes.

## Definition of done

A scene is done only when its art, walk plane, navigation, perspective, depth ordering, object states, animations, interactions, transitions and save/load behaviour have been integrated and tested together. A background image or isolated demo is not a completed scene.
