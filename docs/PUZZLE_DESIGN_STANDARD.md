# Leisure Suit Juan — Puzzle & Interaction Design Standard

Status: project-wide design standard, approved as the direction for future puzzle and scene design on 2026-12-27.
Applies to: every scene, NPC, inventory item, hotspot, puzzle chain and story interaction.
Companion ledger: `docs/PUZZLE_PLOT_BIBLE.md`.

## 1. Design ambition

Leisure Suit Juan should feel like a richly authored classic point-and-click adventure, not a sequence of scenery pictures with a few obvious buttons. Scenes should reward curiosity, observation, experimentation, lateral thinking, revisiting places and remembering details.

The player should regularly think:
- “That looks useful.”
- “I wonder what happens if I try this here.”
- “I saw something earlier that might solve this.”
- “Those two things could make something.”
- “That changes the world. I should remember it.”

The goal is not to make every pixel clickable or every combination valid. The goal is to make the world feel deliberately authored, legible and full of plausible opportunities.

## 2. The interaction richness standard

Every scene review must consider all of these layers. Not every scene needs every layer, but omissions should be intentional rather than accidental.

1. **Landmarks and atmosphere:** posters, signs, photographs, calendars, odd decorations, windows, views, sounds, smells and environmental jokes. LOOK responses can deliver character, setting, hints or continuity.
2. **Useful scenery:** tools, containers, switches, handles, shelves, furniture, machinery, fixtures, plants, rubbish, loose parts and suspiciously placed objects.
3. **Stateful objects:** doors, drawers, cupboards, shutters, machines, taps, lights, gates and mechanisms with meaningful OPEN/CLOSE, PUSH/PULL or USE states.
4. **Pickups:** portable objects the player can collect, including small components that are not obviously useful yet.
5. **Characters:** TALK topics, GIVE item reactions, character-specific USE interactions and consequences that reflect what the NPC knows.
6. **Item-on-object use:** an inventory item used on a hotspot or character, with specific success, failure or state-dependent feedback.
7. **Item-on-item crafting:** two or more inventory items combined to produce a new item, repair something, alter a material or reveal a hidden property.
8. **World changes:** a solved interaction should visibly or narratively change the scene, unlock a route, alter an NPC, reveal a pickup, change an object state or set a persistent flag.

### Interaction coverage review

For each scene, ask:
- What can be examined closely?
- What can be opened, closed, pushed, pulled, switched, moved or operated?
- What can be picked up, and what is deliberately fixed in place?
- Which objects have more than one state?
- Which items from other scenes might logically be used here?
- Which NPCs can receive items, and what would they say about plausible wrong items?
- What changes after a successful action?
- What clue points toward the intended interaction?
- What should happen when the player returns later?

A scene is not considered interaction-complete merely because its exits work and its major props have LOOK hotspots.

## 3. Inventory is a system, not a shopping bag

Inventory should support several distinct roles:

- **Tools:** reusable implements used on multiple world objects. Examples: wrench, screwdriver, pliers, crowbar.
- **Materials:** ingredients that can be transformed or consumed. Examples: wire, cloth, glue, paint, wood, rope.
- **Components:** small parts that become useful in a larger assembly. Examples: springs, hooks, handles, screws, valves.
- **Consumables:** used up during an action. Examples: food, fuel, adhesive, bait or a one-use chemical.
- **Clue objects:** documents, photographs, notes, tokens or curiosities that explain something or prove a fact.
- **Quest objects:** objects tied to a specific character or story gate.
- **Comedic / eccentric objects:** oddities that invite experimentation and characterful responses, even when they are not essential.

An item can belong to more than one role. Each item must have a stable internal ID, player-facing name, description, acquisition source, persistence rule and a record of known uses.

### Item design checklist

For every item, document:
- Where and how it is found.
- Whether it is visible immediately or revealed by a state change.
- Whether it is reusable, consumed, transformed, returned or lost.
- Its intended uses and any deliberately supported alternate uses.
- Its LOOK description and inventory description.
- Responses to plausible but incorrect uses.
- Whether it can be combined with another item.
- Its effect on flags, object states, score, dialogue and scene visuals.
- Whether it persists through save/load and scene revisits.

Never create an item solely to pad inventory. Even a joke item should have a purposeful reaction, clue, payoff or character moment.

## 4. Item combination and crafting

The game should support both classic forms:

### A. Use an item on another inventory item

The player selects one inventory item and applies it to another. If the combination is authored, produce a new item or a meaningful transformation.

Examples of *design patterns*, not yet approved game recipes:
- Rope + hook → a grappling line.
- Empty container + liquid → a filled container.
- Broken object + replacement component → a repaired object.
- Two partial clues → a complete document or usable code.
- Material + tool → a shaped or modified material.

### B. Use an item on a world hotspot

An inventory item is applied to a scene object, mechanism, exit, scenery feature or NPC. The action may:
- solve a puzzle;
- alter an object state;
- reveal or create a pickup;
- consume or transform the item;
- unlock dialogue or a route;
- fail with a contextual response.

### Combination rules
- Only explicitly authored combinations succeed. Do not generate arbitrary recipes from item names or generic material logic.
- Combination order should be symmetric by default. If order matters for story or logic, document why and provide clear feedback.
- Every successful recipe records exact input IDs, output ID or state change, consumption rules, prerequisites, flags and feedback.
- Prevent duplicate crafting and duplicate rewards after save/load.
- A crafted item must have at least one documented purpose or be explicitly marked as an intermediate component in a known chain.
- Do not silently destroy rare or unique items. Warn through clues or provide a recoverable path unless irreversible loss is a deliberate, fair story beat.
- Support sensible reuse: a wrench should not vanish because it loosened one bolt; glue or food normally should be consumed when that is the intended fiction.
- Wrong combinations should produce a short, characterful explanation, not silence and not a generic “nothing happens” for every pair.
- Do not punish experimentation with irreversible softlocks.

## 5. Eccentric objects, goose eggs and dummies

The world should include memorable oddities alongside conventional tools. The phrase “goose eggs and dummies” is an explicit creative ambition: unexpected objects should be allowed to become puzzle ingredients, decoys, props, clues or running jokes.

Potential object families to consider during future scene design:
- Unusual animal products, eggs, feathers, feed, nests and animal-related clues.
- Dummies, mannequins, shop-window figures, training dummies, decoys and life-sized props.
- Costume pieces, masks, wigs, uniforms and disguises.
- Household junk, containers, packaging, labels, string, tape and improvised repairs.
- Local curiosities, festival objects, band equipment, sports gear and hardware.
- Strange keepsakes, novelty gifts, souvenirs and objects with suspiciously specific shapes.

These are design prompts, not canon inventory or approved puzzle solutions. A goose egg, dummy or any other eccentric object must only enter the actual game when its scene placement, acquisition, purpose and continuity are authored in the Puzzle & Plot Bible. Do not add random collectibles just to satisfy a quota.

## 6. Fair puzzle construction

Every mandatory puzzle should have a fair reasoning path.

- **Establish the problem:** the player can tell what is wrong, missing, blocked or desired.
- **Plant clues:** dialogue, LOOK descriptions, visual arrangement, labels, reactions or earlier scenes suggest the relevant property or connection.
- **Enable experimentation:** the required items or interactions are obtainable before they are needed, unless the intended challenge is explicitly a revisit.
- **Confirm progress:** success produces clear feedback and a visible, audible or stateful consequence.
- **Close the loop:** the resulting item, flag, dialogue or changed scene is recorded and can be inspected later.

Use layered clues:
1. Environmental clue: the scene itself suggests a possibility.
2. Object clue: LOOK reveals a useful property or defect.
3. Character clue: dialogue can hint without giving away the answer.
4. Hint clue: Nigel or another authored hint source can nudge the player if the design supports it.

Avoid:
- pixel-hunting hotspots with no visual reason;
- arbitrary item combinations;
- solutions that depend on obscure real-world knowledge not taught by the game;
- one-use items with no warning and no alternative;
- hidden prerequisites that have no clue;
- puzzles solved only by trying every item on every object;
- NPCs knowing information they have not learned;
- changes that reset unexpectedly after leaving a scene.

## 7. Puzzle chain architecture

Design larger puzzles as chains of small, understandable discoveries. A chain may include:
- finding a clue;
- obtaining a tool;
- using the tool to reveal a component;
- combining components into a new item;
- applying the crafted item to a mechanism or character;
- changing a persistent world state;
- unlocking a new location, dialogue branch or story beat.

For each chain, map:
- prerequisite nodes;
- acquisition nodes;
- transformation / combination nodes;
- world-use nodes;
- result nodes;
- optional branches and alternate solutions;
- failure feedback;
- save/load and revisit behaviour.

A puzzle chain must be checked for:
- circular dependencies;
- inaccessible items;
- one-way travel that strands the player;
- consumed items needed later;
- duplicate reward exploits;
- state resets;
- dialogue continuity;
- alternative paths that bypass intended gates.

## 8. Difficulty, comedy and pacing

- Mix quick wins, medium chains and occasional multi-scene puzzles.
- Let comedy emerge from Juan's personality, the object, the NPC reaction and the situation. Do not make every interaction a gag.
- Use eccentric items to create surprise, but make the successful use retrospectively understandable.
- Reward curiosity with observations, jokes, clues, optional score or useful discoveries.
- A wrong-item response should often teach something about the object or character.
- Do not make every object essential. Some scenery exists for atmosphere, world-building and humour.
- Do not require exhaustive experimentation for mandatory progress.

## 9. Production workflow and definition of done

Before implementation:
1. Add the puzzle/item/interaction to `docs/PUZZLE_PLOT_BIBLE.md` with status and exact dependencies.
2. Add scene placement and hotspot/state requirements to `docs/SCENE_BIBLE.md`.
3. Add character knowledge and dialogue dependencies to `docs/NPC_BIBLE.md` when relevant.
4. Confirm the item IDs, action IDs, state keys and flags with the technical implementation.
5. Review the chain for softlocks and continuity.

During implementation:
- Use declarative scene data and the established runtime action/inventory architecture where possible.
- Keep item IDs and action IDs stable.
- Implement contextual feedback for correct and incorrect uses.
- Make state changes visible and persistent.
- Do not introduce generic fallback success.

After implementation:
- Test each recipe and item-on-object interaction.
- Test wrong items and missing prerequisites.
- Test repeated clicks, duplicate pickups, leaving/re-entering scenes and save/load.
- Test that required items cannot be permanently lost.
- Update the Puzzle & Plot Bible, scene/NPC bibles, Open Tasks and Handoff.
- Distinguish authored, implemented, automated-tested, deployed and visually approved states.

A scene/puzzle is **interaction-complete** only when its intended interactions, item sources, combinations, consequences, feedback, persistence and regression tests are documented. “Everything is clickable” is not the goal; “everything that looks meaningfully interactive has a deliberate response” is.

## 10. Standard design record

Use this record for every meaningful item or interaction:

- **ID / name:**
- **Scene / source:**
- **Category:** tool / material / component / consumable / clue / quest / eccentric
- **Player-facing description:**
- **Acquisition and prerequisites:**
- **Supported verbs:**
- **Item-on-object uses:**
- **Item combinations:** exact input IDs → output / effect
- **Consumption / reuse rule:**
- **Flags and object states:**
- **Clues and hint layers:**
- **Wrong-use feedback:**
- **NPC knowledge / dialogue:**
- **Save/load and revisit behaviour:**
- **Status:** proposed / approved / implemented / tested / deployed / visually approved
- **Test references:**
