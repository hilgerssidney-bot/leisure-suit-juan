# Scene 1 hotspot audit

Date: 16 December 2026  
Scope: Juan's Bedroom, current prototype hotspot data in `scene-lab.html`, compared with `data/scenes/scenes.js`.

## Current bedroom hotspot inventory

The legacy Scene Lab currently defines these 16 targets:

| # | Hotspot | Current interaction state | Audit note |
|---:|---|---|---|
| 1 | Bedside table | LOOK, OPEN, CLOSE, USE | Parent furniture target; overlaps drawer and lamp. |
| 2 | Bedroom door | LOOK, OPEN, CLOSE, USE | Door is also the scene exit when the key is found. |
| 3 | Window | LOOK, OPEN, CLOSE | Currently shares exactly the same rectangle as Balcony shutters. |
| 4 | Dresser | LOOK, OPEN, CLOSE, USE | Needs a clear distinction between cupboard/doors and decorative surface. |
| 5 | Bed | LOOK | Parent target; overlaps pillows and bedspread. |
| 6 | Bed pillows | LOOK | Sub-target over the bed. |
| 7 | Bedspread | LOOK | Sub-target over the bed. |
| 8 | Bedroom carpet | LOOK | Decorative target. |
| 9 | Landscape painting | LOOK | Decorative target. |
| 10 | Wall picture | LOOK | Decorative target. |
| 11 | Bedside lamp | LOOK | Small target overlaps bedside table. |
| 12 | Bedside drawer | LOOK, OPEN, CLOSE, USE | Must remain independently clickable and functional. |
| 13 | Bedroom chair | LOOK | Decorative/usable seating candidate, no gameplay action yet. |
| 14 | Balcony shutters | LOOK, OPEN, CLOSE | Currently unreachable as a distinct target because its rectangle exactly matches Window and the hit test resolves equal-area ties to the earlier Window entry. |
| 15 | Potted plant | LOOK | Decorative target. |
| 16 | Terracotta floor | LOOK | Large environmental target; avoid it stealing furniture clicks. |


## Confirmed technical findings

1. The Scene Lab uses a legacy inline `hotspots[0]` array for pointer hit-testing. `data/scenes/scenes.js` currently lists only four bedroom objects (bedside table, bedroom door, window, dresser). The two lists are not synchronized.
2. The current hit test chooses the smallest rectangular hotspot containing the pointer. This handles some parent/sub-object overlaps, but does not solve equal-size ties.
3. Window and Balcony shutters have identical bounds (x=150, y=55, w=335, h=300). Because Window appears first, Balcony shutters cannot be selected as a distinct hotspot.
4. Bed, Bed pillows and Bedspread overlap intentionally as parent/sub-targets. Bedside table, Bedside drawer and Bedside lamp overlap too. These need a visual target/priority pass.
5. The current context menu exposes OPEN/CLOSE for the fixture names, but the menu is still based on a hard-coded name list. This will become fragile as more props are added.
6. The open/closed flags are currently prototype state. The visual background does not yet switch to separate open/closed art. The drawer key overlay is a separate exception already rendered when the drawer state is open.
7. Scene Engine metadata is not yet the source of truth for hotspot hit-testing; the engine document explicitly records this integration as unfinished.

## Proposed interaction policy

- Bedside table: LOOK; OPEN/CLOSE should target its drawer only where the drawer itself is not selected. USE only when a specific puzzle action exists.
- Bedside drawer: LOOK, OPEN, CLOSE; PICK UP only for the brass key while present.
- Dresser: LOOK, OPEN, CLOSE. Add USE only when the story gives its contents or surface a purpose.
- Bedroom door: LOOK, OPEN, CLOSE, USE. OPEN remains locked until the key is obtained; USE with key transitions to El Pirata.
- Window: LOOK, OPEN, CLOSE.
- Balcony shutters: LOOK, OPEN, CLOSE, but only after its visible area is split accurately from the window/glass hotspot.
- Bed, pillows, bedspread, carpet, paintings, lamp, chair, plant and floor: LOOK by default. Add further verbs only when they have an authored, meaningful result.
- Every target must have a unique stable ID, an accurate visible hit region, an approach point where walking is required, a LOOK response, and an explicit list of supported verbs.

## Next implementation sequence

1. Inspect the current 960×540 bedroom background at full resolution and map the actual visible outlines of each object. In particular resolve the window/shutter, bed/pillow/bedspread, and table/drawer/lamp boundaries.
2. Replace broad overlapping rectangles with accurately authored hit regions (prefer polygons where practical), retaining nested sub-targets only where they are visually distinct.
3. Make one scene-object definition the source of truth for hotspot geometry, labels, LOOK text, verbs, state keys and approach points. Generate both pointer hit-testing and context-menu options from that data; remove duplicate inline lists.
4. Synchronize all authored objects into the Scene Engine definition, then wire the engine to the live renderer.
5. Regression-test hover and click agreement, each overlap boundary, all supported verbs, scene reset, save/load, and walking approach points.
6. Only after the blockout and interactions are tested should HQ artwork regeneration begin. State-specific open/closed art is produced during that regeneration, as agreed with the user.

## QA status

- Source audit: complete.
- Actual background visual inspection: pending; no pixel-accurate geometry changes have been made based on guesses.
- Hotspot geometry correction: pending.
- Scene Engine synchronization: pending.
- Browser/touch interaction QA: pending.


## Screenshot-based hotspot pass (16 December 2026)

The user supplied a full Scene Lab screenshot showing the complete 960×540 bedroom plate. The legacy rectangle bounds have now been recalibrated against the visible furniture and architecture in that screenshot (commit 8bbf9525fa7635312282b11818a920d56ac8275e).

- Bedroom door, window opening, dresser, bed, pillows, bedspread, carpet, paintings, lamp, drawer, chair, plant and floor bounds have been moved to the visible objects.
- Balcony shutters now use two separate hit regions (left and right shutter panels) under one logical hotspot. The glass/opening remains its own Window hotspot, removing the former identical-rectangle collision.
- The hotspot hit test now supports multiple regions for one object, and the same resolver is used by hover, click and context-menu hit testing.
- This is a first screenshot-calibrated pass, not user-approved pixel-perfect geometry. It still needs browser QA on desktop and Android, especially overlaps around the bedside lamp/table/drawer and bed sub-targets.
- Scene Engine metadata in data/scenes/scenes.js remains incomplete and is still not the source of truth for Scene Lab hit-testing.
