# Leisure Suit Juan — NPC Bible

Last updated: 2026-12-19

## Purpose

This is the canonical register for notable non-player characters (NPCs) in Leisure Suit Juan. Add a character only when the character has actually been conceived and accepted for the project. Do not treat example characters on visual reference sheets as members of the cast unless a scene brief assigns them a role.

## Register

The following NPCs are confirmed members of the project cast. Their detailed records still need to be completed from established project information; unknown roles and scene placements are deliberately left unspecified.

| ID | Name | Role | First scene/location | Status |
|---|---|---|---|---|
| NPC-001 | Nigel | To be documented | To be documented | Concept |
| NPC-002 | Bóbi | To be documented | To be documented | Concept |
| NPC-003 | Clara | To be documented | To be documented | Concept |

## ID and status conventions

- Assign IDs sequentially: `NPC-001`, `NPC-002`, and so on. Never recycle an ID.
- Keep an NPC's ID stable if their name, role or scene changes.
- Suggested production statuses: **Concept**, **Brief approved**, **Design in progress**, **Design approved**, **Assets in progress**, **Implemented**, **Tested**, **Approved**.
- A status is not evidence of visual or gameplay approval. Record who checked it and what was checked.

## NPC record template

Copy this section for each new NPC.

### NPC-XXX — [Name / working name]

**Core identity**
- Name:
- Role in the story:
- First appearance / scene:
- Other locations:
- Age: (If involved in flirtatious, romantic or sexualised context, explicitly establish that the character is an adult.)
- Status:

**Character**
- Appearance and silhouette:
- Clothing and distinctive details:
- Personality and temperament:
- Humour and speech style:
- Background and motivations:
- Relationships with Juan and other NPCs:
- What the NPC knows:
- What the NPC does not know / must not reveal:
- Character boundaries and continuity notes:

**Dialogue**
- First greeting:
- LOOK response:
- TALK opening:
- Conversation branches and player choices:
- Reactions to relevant inventory items:
- Reactions to story/puzzle states:
- Repeat-visit or repeat-conversation lines:
- Exit / farewell:
- Offline authored dialogue coverage:

**Gameplay and interactions**
- Hotspot and interaction target:
- Available actions (LOOK, TALK, USE, GIVE, etc.):
- Items accepted or refused:
- State changes or puzzle dependencies:
- Walk-up / approach position:
- Scene transitions or consequences:
- Required test cases:

**Visual production**
- Character design reference:
- Portrait required: (Yes/No; explain)
- Idle / talking / walking / reaction poses:
- Special action animations:
- Transparent asset paths:
- Hotspot / hit-area notes:
- Visual approval notes:

**Implementation**
- Data/profile location:
- Dialogue implementation location:
- Scene integration:
- Save/load or persistent memory requirements:
- Test status and evidence:
- Open issues / next action:

---

## Production rules

- Every notable NPC needs an individual character design, a usable hotspot, and character-specific LOOK/TALK responses.
- Recurring NPCs need a dedicated portrait. Do not substitute arbitrary crops of a scene background for character portraits.
- Keep character art consistent with the approved illustrated late-1990s adventure-game direction and the project's approved character references.
- Adult women may be glamorous or stylishly/sexy where appropriate, but any flirtatious, romantic or sexualised character must be unambiguously an adult. Keep depictions non-explicit.
- Character age, personality, outfit, placement and story role belong in the relevant scene brief. Do not infer cast membership from sample designs.
- The first release must remain fully playable offline. Essential clues, puzzle solutions, progression and score awards must never depend only on AI-generated dialogue.
- AI dialogue, if enabled in a future version, may not directly change game state. The local game engine remains responsible for validating every gameplay action.

## Change log

- 2026-12-19: Created the initial NPC register and record template.
- 2026-12-19: Added Nigel, Bóbi and Clara as confirmed cast members at Concept status; detailed roles and scene placements remain to be documented.
