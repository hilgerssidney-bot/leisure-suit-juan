# Leisure Suit Juan — Scene Bible

Status: canonical scene catalog, active.
Updated: 2026-12-20.

## Purpose
Central catalog of recognized game scenes. Scene Lab and the Cloudflare Worker use it to decide which scene IDs are valid for authoring and cloud exit drafts. It replaces hard-coded scene allowlists in the Worker.

## Source
Machine-readable catalog: `data/scenes/scene-bible.json`.

Full authored scene geometry, hotspots, objects, states, entry points and rendering data remain in `data/scenes/scenes.js`. A scene is selectable and cloud-authorable only when it has an entry in the Scene Bible and a matching full scene definition in `scenes.js`.

## Catalog rules
- `id` is a stable lowercase identifier, 1–64 characters, using letters, digits and hyphens.
- `name` is the user-facing Scene Lab label.
- `status: planned` records a future location; it is not shown in Scene Lab and cannot receive cloud drafts.
- `status: draft` makes a scene selectable in Scene Lab and cloud-authorable, but it is not part of the playable game.
- `status: active` makes a scene selectable and cloud-authorable and marks it as an eligible exit destination.
- `status: archived` keeps a scene out of the editor and cloud authoring.
- Optional descriptive metadata includes region and environment.
- Scene IDs must be unique.
- Add a new scene to the catalog and its authored definition to `data/scenes/scenes.js`. The Scene Lab selector and Worker validation then discover it without another code allowlist change.
- A draft scene may use `assets/scenes/scene-draft-placeholder.svg` as its temporary background until final artwork is delivered. It still needs a valid 960×540 scene definition, walkable polygon and entry point to be selectable.
- Only `active` scenes may be selected as exit destinations. Publishing means changing the catalog status to `active` after the scene has been reviewed.
- Destination IDs on exits are validated against the same active catalog.
- Cloud draft storage remains namespaced by scene ID as `scene-exit-draft:v1:<sceneId>`; existing scene draft keys are unchanged.

## Current catalog
| ID | Name | Status | Region | Environment |
|---|---|---|---|---|
| `bedroom` | Juan’s Bedroom · Villena | active | Villena | indoor |
| `el-pirata` | El Pirata · Costa Blanca | active | Costa Blanca | outdoor |
| `living-room` | Juan’s Living Room · Villena | active | Villena | indoor |
| `juans-garden` | Juan’s Garden · Villena | planned | Villena | outdoor |

## Important boundary
The catalog does not invent or approve new locations, exits, destinations, story connections or travel routes. New scene content still requires an authored scene definition and project approval. This catalog is metadata and discovery, not player progress or save-game state.


## Juan's Garden — planned scene
- Environment: Spanish/Mediterranean garden in Villena.
- Required composition: a flower bed where MariCarmen gardens; retain the flowering shrub from her existing gardening animation as a scene prop/composition reference; one door to the house; one gate to the road.
- Ambient characters: MariCarmen performs her gardening activity; Nigel and Bóbi roam independently around the garden.
- Hidden find (user-approved): an old metal key fob is partly concealed beneath a slightly uneven terracotta flowerpot beside the flower bed. LOOK hints that the pot is not sitting flat; moving/lifting the pot reveals the find. Keep the pot, metal glint and nearby flowers visually readable as separate hotspot targets where practical. The find's eventual puzzle/story purpose is deliberately unassigned.
- Exit destinations and entry anchors are not assigned yet.
- Scene remains `planned`: no canonical scene geometry, hotspots, walkable polygons, asset paths or playable exits are authored yet. It must not be selectable or used as an exit destination until the scene brief/blockout is approved and a matching scene definition exists.
