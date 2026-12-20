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
- `status: active` makes the scene selectable and cloud-authorable.
- `status: archived` keeps a scene out of the editor and cloud authoring.
- Optional descriptive metadata includes region and environment.
- Scene IDs must be unique.
- Add a new scene to the catalog and its complete authored definition to `data/scenes/scenes.js`. The Scene Lab selector and Worker validation then discover it without another code allowlist change.
- Destination IDs on exits are validated against the same active catalog.
- Cloud draft storage remains namespaced by scene ID as `scene-exit-draft:v1:<sceneId>`; existing scene draft keys are unchanged.

## Current catalog
| ID | Name | Status | Region | Environment |
|---|---|---|---|---|
| `bedroom` | Juan’s Bedroom · Villena | active | Villena | indoor |
| `el-pirata` | El Pirata · Costa Blanca | active | Costa Blanca | outdoor |
| `living-room` | Juan’s Living Room · Villena | active | Villena | indoor |

## Important boundary
The catalog does not invent or approve new locations, exits, destinations, story connections or travel routes. New scene content still requires an authored scene definition and project approval. This catalog is metadata and discovery, not player progress or save-game state.
