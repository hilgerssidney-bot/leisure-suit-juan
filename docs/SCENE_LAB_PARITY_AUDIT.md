# Scene Lab ↔ Production Gameplay Parity Audit

**Date:** 2026-12-29  
**Audited source:** GitHub `main` at the start of this audit (the audit branch is based directly on that revision).  
**Status:** Audit baseline recorded; global parity is NOT complete.

## Non-negotiable architecture

Production and Scene Lab must be two interfaces over one gameplay implementation. Canonical scene data, dialogue trees, actor choreography, action resolution, inventory/state mutations, puzzle progression, navigation, travel and transitions must be shared. Scene Lab may add editor-only authoring, previews, diagnostics and draft/publish tools. It may not replace a real game interaction with a test-only shortcut or a second implementation.

## Confirmed findings

### 1. Dialogue and NPC interaction

| Area | Production | Scene Lab | Finding |
|---|---|---|---|
| Dialogue engine | Loads `js/scene/dialogue-engine.js` and uses `LSJDialogueEngine.DialogueEngine` for authored trees. | Loads the same engine, but only the José/Ferri flow is wired to it. | Partial parity only. |
| Sergio | Uses `LSJDialogueData.sergio`, loads published dialogue data from the Worker, and starts the shared dialogue engine. | `openSergioConversation()` builds a bespoke context-menu conversation with a TEST walk-off action. | Gameplay divergence. |
| MariCarmen | Uses `LSJDialogueData.mariCarmen` after the Ring gate and the shared dialogue engine. Before the Ring, Production has its own authored refusal line. | `openMariCarmenConversation()` is a bespoke greeting plus TEST glamour action. It does not use the canonical branching dialogue or the same Ring gate. | Gameplay divergence. |
| Ambient NPC dialogue | Uses `LSJDialogueData.ambient` and per-line counters. | Uses separate direct LOOK/TALK responses in Scene Lab handlers. | Not yet shown to be equivalent. |
| José | Uses shared DialogueEngine and canonical José dialogue modules. | Uses shared DialogueEngine and canonical José dialogue modules after PR #11. | Focused parity slice implemented. |

Relevant source:
- `index.html`: `startMariCarmenDialogue`, `startSergioConversation`, TALK/LOOK handling and `useInventoryItem`.
- `scene-lab.html`: `openMariCarmenConversation`, `openSergioConversation`, `createSceneLabHotspots`, José shared-engine wiring.
- `data/dialogue/dialogues.js`: canonical Sergio, MariCarmen and ambient dialogue data.

### 2. Actor state and choreography

- Production routes Sergio's reward state through persistent flags, grants the 25-credit Patinete card, consumes the Orange, and schedules the canonical actor walk-off.
- Scene Lab's Sergio handler exposes a TEST-only walk-off action and local visibility/mode state. This is not the same reward transaction or progression gate.
- Scene Lab has a separate MariCarmen animation state machine, including a test walk preview. Production invokes shared `RuntimeSceneActors.glamourWalk` for the Ring reward. Compare and migrate the actual gameplay choreography into shared actor/runtime modules; editor preview controls may remain editor-only.
- Both runtimes load shared actor infrastructure, but their actor update/render loops and local actor state still need a systematic parity review.

### 3. Gameplay state, inventory and saves

- Production initializes flags through `runtimeGameplayState.record('flags')`, writes inventory and flags to the runtime state store, and implements player save/load.
- Scene Lab initializes its own hard-coded local `flags`, `items`, `score` and actor state. Its Save/Load controls intentionally state that test state is temporary and player slots are unavailable.
- The Save/Load UI difference is acceptable as an editor capability difference. The underlying gameplay-state semantics are not: Scene Lab must run the same state transitions and item/flag transactions, using an isolated test session or sandboxed state store rather than separate gameplay rules.
- Audit every item use, pickup, consumption, reward, score mutation, flag write, one-shot gate, reset and scene re-entry for equivalent results.

### 4. Actions, hotspots, navigation and scene transitions

- Both pages load canonical `data/scenes/scenes.js` and shared navigation/hotspot/action/exit modules.
- Production uses the shared runtime adapters and canonical exits, plus additional Production-only runtime integrations (including the patinete runtime and persistent game state).
- Scene Lab converts canonical hotspot records into its own hit objects and adds inline special cases in `createSceneLabHotspots` (including Sergio and selected scene placeholders). Its click/action/movement loop is separately implemented.
- Scene Lab and Production currently have different approach/path handling and different actor/player update/render implementations. The user-facing result must be the same even if the editor visualizes extra diagnostics.
- The Lab's temporary placeholders for unconnected doors must not be mistaken for canonical gameplay behavior. Canonical scene data remains the source for actual game outcomes.

### 5. Patinete / world travel

- Production has the patinete game runtime integration and its gameplay lock/transition flow.
- The inspected Scene Lab script does not show the same patinete runtime integration. Confirm all travel destinations, credit rules, cancellation semantics, return-card rule, scene transitions and state persistence before marking this area audited complete.
- Scene Lab may expose a route/connection tester, but it must call the same travel rules and state mutation code as Production.

## Required migration sequence

1. **Shared interaction coordinator:** extract the common verb pipeline, hotspot resolution, approach selection, action dispatch, item-on-target dispatch and exit resolution into shared modules. Both pages become thin adapters.
2. **Shared dialogue orchestration:** route Sergio, MariCarmen, José and ambient dialogue through the same dialogue data and engine. Remove Lab-only gameplay dialogue shortcuts. Keep explicit editor preview controls separate from TALK.
3. **Shared progression transactions:** centralize inventory rewards/consumption, persistent flags, one-shot gates, score and actor state transitions. Scene Lab receives an isolated test-state provider implementing the same interface.
4. **Shared actor choreography:** canonicalize walk-off, round-trip, glamour and other authored actor sequences. Both runtimes consume the same sequence definitions and actor runtime.
5. **Shared world travel and scene transitions:** use the same patinete runtime, route graph, credit accounting, cancellation/commit points and transition validation.
6. **Parity regression suite:** test equivalent sequences in both hosts by outcomes (dialogue nodes/choices, flags, inventory, actor state, scene/entry, credits, save/load), not merely by searching for shared source strings.
7. **Documentation and release gate:** update the relevant bibles and handoff. No parity item is complete until automated tests pass and the same scenario is checked in both Production and Scene Lab.

## Immediate implementation targets

- Replace Scene Lab's custom Sergio and MariCarmen TALK handlers with the canonical dialogue data and shared DialogueEngine.
- Move the Ring gate and Orange-for-card transaction out of Production inline handlers into shared progression/action modules, then call those same modules from both hosts.
- Replace the Scene Lab Sergio TEST walk-off as a gameplay substitute. Retain a clearly editor-only animation preview if needed, but it must not be the TALK outcome.
- Move MariCarmen's Ring-reward glamour choreography to a shared actor sequence; keep the editor's test button as a preview invoking the same sequence runner without granting story progression.
- Establish a shared state-provider interface so Scene Lab can use disposable test state without inventing different game rules.

## Documentation inventory gap

At audit time these agreed paths were not present on `main`:
- `docs/MASTER_PROJECT.md`
- `docs/CHARACTER_BIBLE.md`

These paths were present:
- `docs/PRODUCTION_RULEBOOK.md`
- `docs/CHAT_HANDOFF.md`
- `docs/NPC_BIBLE.md`
- `docs/SCENE_BIBLE.md`
- `docs/PUZZLE_PLOT_BIBLE.md`

Do not claim the missing files were read. Before creating replacements, reconcile the intended character-bible scope with the existing NPC Bible and source data. The missing master project document should be restored as a concise index/status page rather than an invented source of canon.

## Completion definition

Global gameplay parity is complete only when all gameplay-facing systems listed above use shared implementation and the parity regression suite proves equivalent outcomes. A shared module being loaded by both pages is not, by itself, proof of parity.
