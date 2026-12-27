# Leisure Suit Juan — Puzzle & Plot Bible

Status: canonical continuity ledger.
Created: 2026-12-27.
Source of truth: approved project decisions, current GitHub source and the relevant character/scene bibles. This document records story and puzzle continuity; it does not silently resolve conflicts or invent missing plot.

## Purpose

Keep the complete chain of story logic coherent as the game grows: clues, prerequisites, inventory, object states, persistent flags, NPC knowledge, scene dependencies, dialogue gates, consequences and puzzle completion.

## Recording rules

- Give every puzzle/plot thread a stable ID.
- Record only user-approved or source-confirmed facts as canon.
- Mark unknowns as TBD. Mark proposals as proposals, never as canon.
- Distinguish implemented, tested, deployed and visually approved states.
- Track prerequisites and consequences explicitly. A later puzzle must not bypass an earlier gate.
- Record every persistent inventory item, state key and quest flag with its exact source spelling when known.
- Record what each NPC knows, when they learn it, and what they can reveal. Prevent characters from referring to events they have not experienced.
- Record scene order, travel dependencies and time/order constraints only when established.
- If documents disagree, preserve both statements in a Conflict Register until investigated. Never choose one silently.
- When a puzzle changes, update this bible plus the affected scene/NPC bible, OPEN_TASKS and session handoff as appropriate.

## Canonical puzzle register

### PZ-001 — MariCarmen's Ring / Garden flowerpot

**Status:** Partially documented; continuity conflict requires resolution.

**Confirmed character/story facts**
- Before receiving the Ring, MariCarmen declines casual conversation and says she wants meaningful commitment rather than another casual promise.
- Juan gives the Ring directly to MariCarmen by selecting it in inventory and clicking her.
- The Ring is consumed from inventory; persistent flag: `mariCarmenRingGiven`.
- Her dialogue acknowledges the gesture and Juan says he is serious about them.
- This is a relationship/commitment beat. It does not establish marriage or engagement unless later explicitly written.
- After receiving it, MariCarmen performs her prepared glamour walk cycle and then uses the glamour idle. Her gardening idle is no longer used for this state.
- Source: `docs/NPC_BIBLE.md`, MariCarmen entry.

**Garden find / prerequisite notes**
- Project history records a hidden Ring beneath a heavy terracotta pot in Juan's Garden, requiring a Crowbar from the future Ferri scene. The Ring must not become collectible before the crowbar/pot reveal sequence.
- The current `docs/SCENE_BIBLE.md` instead describes an old metal key fob partly concealed beneath a slightly uneven terracotta flowerpot, revealed by moving/lifting the pot. It explicitly says the find's eventual puzzle/story purpose is unassigned.
- These descriptions are not yet reconciled. See Conflict Register C-001. Do not implement or alter the find based on an assumption.

**Known state**
- Flag: `mariCarmenRingGiven`.
- Inventory item name: Ring (exact internal item ID not established in this record).
- Crowbar: required by the historical Ring-under-pot sequence; source/item ID and acquisition details TBD.
- Scene: Juan's Garden.
- Ferri: future source of Crowbar in the historical sequence; exact acquisition puzzle TBD.

**Unresolved**
- Is the object under the pot the Ring or the key fob?
- Is the crowbar sequence still canonical?
- What is the key fob's purpose, if that description remains current?
- Exact inventory IDs, item combination rules and save/load verification.

### PZ-002 — Clara's special drink

**Status:** Approved story/puzzle concept; detailed chain TBD.

**Confirmed**
- A special drink made with suspicious ingredients activates Clara's second state and is part of a story puzzle.
- Before the drink, Clara is calm, modest, intelligent and somewhat reserved.
- After the drink, she becomes more outgoing, flirtatious, playful, confident and uninhibited.
- Source: `docs/NPC_BIBLE.md`, Clara entry.

**Unresolved**
- Ingredient list, item sources, combination order and preparation location.
- Exact inventory item/state IDs and activation flag.
- Whether the drink is consumed, who prepares it, and how Clara receives it.
- Dialogue gates, player clues, failure feedback and persistence.

## Cross-thread continuity rules

- MariCarmen's Ring-gift flag must remain distinct from any future engagement/marriage state.
- Clara's drink-driven state must not be activated without the authored drink prerequisite.
- Do not let an NPC know or react to an event before the relevant dialogue/event has occurred.
- Do not create inventory items, flags, exits or puzzle outcomes solely to fill gaps in this document.

## Conflict Register

### C-001 — Object beneath the Garden flowerpot

- **Record A:** Project history describes a Ring hidden beneath a heavy terracotta pot and a Crowbar from Ferri as the prerequisite.
- **Record B:** Current `docs/SCENE_BIBLE.md` describes an old metal key fob beneath a slightly uneven pot, revealed by moving/lifting it, with its purpose unassigned.
- **Impact:** Item identity, prerequisite, inventory chain and story payoff are ambiguous.
- **Resolution:** Pending explicit confirmation and source audit. Until resolved, preserve both records and do not change implementation.

## Puzzle record template

Copy this section for each new puzzle.

### PZ-XXX — [Puzzle name]

- **Status:** Proposed / approved / implemented / tested / deployed / visually approved.
- **Premise and story purpose:**
- **Player-facing clue(s):**
- **Scenes and hotspots:**
- **NPCs involved and what each knows:**
- **Required inventory items:**
- **Item acquisition chain:**
- **Actions and object states:**
- **Prerequisites / gates:**
- **Exact persistent flags and state keys:**
- **Success result / consequence:**
- **Failure feedback / alternate paths:**
- **Dialogue dependencies:**
- **Save/load and revisit behaviour:**
- **Implementation references:**
- **Test evidence:**
- **Open questions:**

## Plot continuity ledger

For each major story beat, record:
- Beat ID and chronological position (only when chronology is established).
- Trigger and prerequisites.
- Characters present and their knowledge before/after.
- Scene/location and required travel state.
- Inventory/flag changes.
- Dialogue unlocked or retired.
- Consequences for later scenes and relationships.
- Whether the beat is optional, mandatory or mutually exclusive.

## Change log

- 2026-12-27: Initial bible created from current project documentation. Garden flowerpot item conflict explicitly preserved for resolution; no missing puzzle details inferred.
