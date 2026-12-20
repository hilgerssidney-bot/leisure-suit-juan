# Patinete Asset Canon

Status: user-confirmed production rule, 20 December 2026.

## One canonical scooter design

The scooter shown in Juan's riding animation is the single visual source of truth for every scooter asset in Leisure Suit Juan. A scooter placed in a scene must be the exact same model as the scooter in the animation. Do not create a second design, a near-match, or a scene-specific variation.

The canonical model must retain the same:
- deck silhouette, length, thickness, colour and finish;
- handlebar shape, grips, steering column and their proportions;
- wheel size, spacing, tyres and fenders;
- reflectors and other distinctive details, including the orange reflector where present;
- side/profile orientation, perspective, lighting logic and illustrated rendering style.

## Reuse across assets

Use this same canonical model in:
- parked scooter props in every scene;
- Juan's ride-cycle frames;
- mount and dismount animations;
- braking, arrival and departure frames;
- close-ups, inspection art and any scooter-related UI illustration.

Animation frames may change Juan's pose and the scooter's movement or perspective as required, but must not redesign or substitute the vehicle. Scene placement may scale or position the same model to fit the authored perspective; it may not alter its identity or construction.

## Master asset and validation

Establish one canonical scooter master/reference from the approved riding animation. Derive or faithfully reproduce the parked scene prop from that same master, rather than independently generating a generic scooter. Before approval, compare the prop and animation side by side and verify all distinctive parts, colours, proportions and orientation. Check frame-to-frame consistency and transparency/alpha on exported PNGs.

If a future animation or prop cannot be reconciled with the master, stop and correct the asset. Do not silently accept a visually different scooter.

## Status boundaries

This rule is approved and documented. It does not mean the current generated ride frames or parked prop have passed visual approval, that a master asset has been extracted, or that the scooter is integrated into the playable runtime. Those remain separate production and QA tasks.

## Package format

Scooter asset delivery ZIPs may contain PNG and GIF files only. Do not include JSON, TXT, README, JavaScript, source code, configuration or other file types. Handle code, configuration and documentation directly in their canonical project files.


## Single-scooter world-state rule

There is exactly one patinette in the game world. It is parked at the current location only when Juan is not riding it. While travelling, it is not simultaneously present at the departure or destination. On arrival at a scooter-enabled destination, it is parked there at that location's authored parking anchor. A destination must never show a duplicate pre-placed scooter while Juan is arriving. The current temporary Outside Juan's Garden test placement is `(755,465)` with approach point `(700,500)`; these coordinates are scene-specific, not global defaults.


## Scooter parking space in scene artwork

Every scooter-enabled scene must reserve and visibly compose a clear parking area in its background artwork. The parking area must fit the full scooter silhouette at its authored scene scale, sit on a convincing ground plane with both wheels contacting the ground, avoid character/NPC blocking, and leave a clear approach and departure lane. Scene backgrounds and object placements must be planned together; do not add a scooter to an already crowded scene as an afterthought. There is only one world scooter, so the reserved parking spot is used only when the scooter is parked at that current location.
