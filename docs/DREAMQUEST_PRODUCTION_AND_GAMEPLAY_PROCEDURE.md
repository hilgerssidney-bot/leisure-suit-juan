# Dreamquest — Production & Gameplay Procedure

**Status:** Procedure framework established; Dreamquest-specific creative content remains TBD.  
**Created:** 2027-01-01  
**Source of truth:** GitHub `main`  
**Scope:** Both the visual/asset production process and the in-game dream sequence.

## 1. Purpose and canon boundary

This document establishes one repeatable procedure for developing Dreamquest without losing continuity between its artwork and gameplay implementation.

It is deliberately a **workflow document, not a story specification**. The repository search and current plot records did not establish the actual dream premise, events, characters, scenes, dialogue, puzzles, outcomes or sequence order. Those details must be supplied or explicitly approved before they become canon.

Rules:

- Do not invent missing Dreamquest story content and present it as established.
- Mark every undecided creative or technical detail **TBD**.
- Keep proposals separate from approved canon.
- Preserve the established game-wide art direction and technical production standards unless the user explicitly approves an exception.
- Dream presentation must not silently create inventory, flags, puzzle solutions, NPC knowledge, relationships or other persistent gameplay consequences.
- Record implementation, automated validation, production deployment and in-game visual approval as separate statuses.
- When Dreamquest changes, update this document and the relevant scene/character records, `docs/PUZZLE_PLOT_BIBLE.md`, `docs/OPEN_TASKS.md` and `docs/CHAT_HANDOFF.md` as appropriate.

## 2. Dreamquest intake record

Complete this record from user-approved material before committing to production content.

| Field | Current status |
|---|---|
| Dreamquest premise / purpose | TBD |
| Trigger and prerequisites | TBD |
| Point in the main story | TBD |
| Dream entry transition | TBD |
| Scene list and order | TBD |
| Characters appearing | TBD |
| Character dream looks / outfit states | TBD |
| Dialogue and speaker order | TBD |
| Player control during the sequence | TBD |
| Interactions and puzzle mechanics | TBD |
| Persistent flags or inventory effects | TBD |
| Exit / wake-up transition | TBD |
| Consequences for later story | TBD |
| Audio / music / sound direction | TBD |
| Intended duration and pacing | TBD |
| Replay, skip or return behaviour | TBD |

Do not infer any of these fields from the name “Dreamquest”.

## 3. Visual and asset production procedure

Use the existing project standards as mandatory references:

- `docs/PRODUCTION_RULEBOOK.md` — project-wide visual direction and production rules.
- `docs/NPC_ASSET_PRODUCTION_STANDARD.md` — character design approval, full production gates and asset packaging.
- `docs/NPC_ANIMATION_PRODUCTION_PIPELINE.md` — source lock, renderer calibration, proof-frame approval, animation production and QA.
- `docs/SCENE_ASSET_WORKFLOW.md` — scene artwork, overlays, ZIP delivery, Upload Manager import and production verification.
- `docs/SCENE_BIBLE.md` and `docs/CHARACTER_BIBLE.md` — canonical scene and character records.

### Stage A — Visual brief and continuity lock

1. Confirm which scenes, characters, props, effects and visual states are actually required by the approved Dreamquest brief.
2. Identify existing approved master assets for every returning character. Verify the actual source files; do not rely on a filename or an old preview.
3. Record whether each character uses their normal appearance or a distinct dream appearance. Do not assume every character needs a new outfit or sprite set.
4. Record the intended environment, camera angle, lighting, palette, composition, perspective and visual motifs for each dream scene.
5. Identify which elements are ordinary scene artwork, which are separate overlays/effects, and which require animated assets.
6. Confirm the current renderer, logical scene dimensions, actor scale, foot anchors, alpha requirements, layering and asset paths from current GitHub source before creating final assets.

**Gate A:** The user-approved visual brief and verified source masters are recorded. No full production based on an ambiguous brief.


### Stage A2 — Default visual language and image-generation contract

A request such as **“make the Dreamquest image of [subject]”** invokes this procedure automatically. Do not ask the user to restate the project's established visual defaults. First identify the requested asset type from the subject and context, then apply the corresponding defaults below.

**The default is the established Leisure Suit Juan visual identity, not a new Dreamquest art style:**

- **Rendering style:** polished, hand-painted, richly illustrated late-1990s point-and-click adventure artwork, consistent with the project's approved *Leisure Suit Larry 7: Love for Sail*-inspired direction.
- **Pixel art:** do not render in pixel-art style, low-resolution chunky pixels, 8-bit/16-bit style or deliberately pixelated form unless the user explicitly requests that as an exception.
- **Backgrounds:** create complete, richly detailed illustrated scene backgrounds with coherent perspective, deliberate brushwork, saturated but controlled colour and warm cinematic lighting. They must read as painted game environments, not photographs, 3D renders or generic AI concept-art collages.
- **Photorealism:** do not use photorealism, photographic compositing or realistic photo textures as the default. The project standard is illustrated game art, explicitly not photorealism.
- **Characters:** preserve the exact identity and design of the approved character master. Use the actual master as the visual reference whenever one exists. Do not redesign a character from a text description, change their face/body/outfit or invent a new version.
- **Sprites and props:** create separate game-ready PNG assets. Character sprites require genuine RGBA transparency and clean alpha. Do not bake a scene background, checkerboard, presentation board, labels or contact-sheet layout into a sprite.
- **Scene backgrounds:** use the exact native dimensions, camera framing, perspective and scene composition required by the current scene renderer. Do not guess dimensions or resize an arbitrary image to fit. Reserve the walk plane and interaction space required by the scene standard.
- **Colour and lighting:** match the approved game palette and the target scene's lighting. Maintain continuity between background, character, prop, foreground and effect assets.
- **Interface:** retain the established purple-velvet and antique-gold UI identity where interface artwork is part of the request. Do not redesign the interface as part of an unrelated Dreamquest image.
- **Dream-specific treatment:** dreamlike lighting, atmosphere, surreal motifs, altered environments or character appearance are allowed only to the extent described or approved for that particular Dreamquest asset. A dream subject alone is not permission to switch to pixel art, photorealism or a different overall game style.

**Automatic asset-type handling:**

1. If the request names a **character**, locate and inspect that character's approved master and relevant Bible entry. Produce the requested character artwork in the approved design, with the correct game-ready transparency and dimensions when it is a sprite.
2. If the request names a **background or scene**, inspect the current scene record, renderer and scene asset workflow. Produce a complete environment plate in the established illustrated style, at the exact required native dimensions, with the walk plane and composition respected.
3. If the request names a **prop or object**, create a purpose-made illustrated asset matching the game's rendering and lighting, using a transparent PNG when it is a separately composited game object.
4. If the request names a **portrait, close-up or presentation image**, use the approved character/scene design and the requested framing. Do not mistake a presentation image for a game-ready sprite or background.
5. If the requested output type cannot be inferred safely from the wording or context, ask one concise question about the output type only. Do not ask the user to repeat the established art direction.

**Before generating:** inspect the relevant approved source master and current consumer requirements. For a character, use the actual approved master as the image reference. For a background, verify scene dimensions, perspective and scene requirements. Never invent source dimensions, filenames or asset paths.

**After generating:** inspect the result for style compliance, identity, composition, dimensions, transparency where required, edge quality and suitability for the actual game consumer. A successful image-generation result is artwork, not proof of integration. Keep proof images separate from final assets; obtain approval at the existing gates before producing dependent batches or integrating game assets.

### Stage B — Scene and character proof assets

1. Produce review artwork for the first representative dream environment and any new character look.
2. Keep review sheets separate from final game assets. Never crop miniature examples from a style sheet and treat them as production sprites.
3. For each new character look or materially different camera angle, create a representative proof frame using the actual approved master as identity reference.
4. For scene art, validate composition, perspective, readable interaction space, walk plane, scale, lighting and consistency with the approved project style.
5. Present the proof assets for visual review and record the user's feedback.

**Gate B:** Obtain explicit approval of the representative scene/character look before producing dependent batches. If the user rejects a proof, revise the proof first.

### Stage C — Full asset production

After the relevant proof approvals:

1. Produce only the approved scene backgrounds, state overlays, props, portraits, sprite frames, animation cycles and effects.
2. Keep each game asset as a separate source file at the exact dimensions and path required by the current consumer.
3. Preserve character identity, proportions, outfit details, lighting, palette, camera angle and registration anchors across frames.
4. Use transparent RGBA PNGs for character frames unless a different format is explicitly approved and supported by the current renderer.
5. Do not add unrequested expressions, poses, costumes, props, characters or story states.
6. Use stable, descriptive filenames and canonical `assets/...` paths.
7. Keep review composites, labels, grids and checkerboards out of production image files.

### Stage D — Package and asset QA

1. Create an asset-only ZIP with the exact canonical `assets/...` paths.
2. Include only approved final assets intended for that delivery. No source code or unrelated files.
3. Reopen the ZIP and enumerate every member.
4. Verify image count, filenames, directory paths, dimensions, image readability and alpha/transparency where required.
5. Compare related frames and overlays for registration, scale, baseline, lighting and alignment.
6. Reject and rebuild any package that fails validation.
7. Follow the established scene/character delivery process for Dropbox and Production Upload Manager. Verify each step rather than assuming a created ZIP is imported.

**Gate D:** Asset package is inspected and validated. Upload, runtime URL availability, code integration and in-game approval remain separate statuses.

## 4. In-game Dreamquest procedure

This section defines the required implementation and continuity workflow. It does **not** prescribe the unknown story events.

### Stage 1 — Author the sequence

Once the user supplies or approves the Dreamquest content:

1. Give the sequence a stable plot-thread ID in `docs/PUZZLE_PLOT_BIBLE.md`.
2. Record the exact trigger, prerequisites, start state, ordered scenes, dialogue beats, player interactions, completion condition and return transition.
3. Record every state read or written using exact source identifiers. If an ID does not exist yet, mark it TBD until deliberately designed.
4. State explicitly whether the dream is purely presentational or changes persistent gameplay state.
5. Record what each character knows before, during and after the sequence.
6. Identify possible interruption, reload, repeat-entry, skip and softlock cases. Their intended behaviour must be approved rather than guessed.
7. Add unresolved dependencies to `docs/OPEN_TASKS.md`.

**Gate 1:** The user approves the sequence outline and state/continuity contract before gameplay implementation.

### Stage 2 — Scene and interaction design

For every approved dream scene:

1. Add or update the canonical scene record in `docs/SCENE_BIBLE.md`.
2. Define its background, walkable area, collision/avoid geometry, depth, foreground masks, actor placements, hotspots and exits using the current scene schema.
3. Define interaction verbs and responses explicitly. OPEN/CLOSE and PUSH/PULL must remain distinct actions where applicable.
4. Define authored entry and exit positions, facing and any required actor choreography.
5. Keep scene presentation separate from puzzle logic and persistent Game State.
6. Ensure Scene Lab test state is isolated from player saves.

**Gate 2:** Scene definitions and interaction requirements are reviewed against the approved sequence before runtime wiring.

### Stage 3 — Runtime implementation

1. Inspect current GitHub `main`, the shared scene/runtime modules, save/load system and relevant Worker/API contracts before changing code.
2. Use shared scene, actor, navigation, interaction and dialogue modules wherever the current architecture supports them.
3. Do not build a Scene Lab-only simulation of a gameplay event. Scene Lab and the playable game must consume the same canonical route and interaction definitions.
4. Implement the approved trigger and ordered sequence without changing unrelated gameplay.
5. Make scene transitions, dialogue completion, actor movement, animation timing and input locks explicit and deterministic.
6. Persist only the exact approved state changes. A dream-only visual effect must not become a permanent player flag unless explicitly designed.
7. Handle refresh, save/load and interrupted transitions without duplicating rewards, dialogue or state changes.
8. Add automated tests for sequence prerequisites, event order, scene transitions, state effects, repeat-entry and failure/recovery cases.

**Gate 3:** Automated validation passes. This is not yet proof of production deployment or visual approval.

### Stage 4 — Scene Lab and game parity QA

Test the same approved Dreamquest sequence in Scene Lab and the playable game.

- Trigger conditions and prerequisites match.
- Scene order and destination IDs match.
- Actor positions, scale, facing, movement routes and animation timing match.
- Dialogue order and completion callbacks match.
- Hotspot geometry, verbs, action results and feedback match.
- State changes and completion conditions match.
- No stale NPC or actor hotspot remains after a character moves or disappears.
- Scene Lab reset/test state does not affect player saves.
- Save/load and hard refresh preserve the intended state.
- Exiting or re-entering the sequence does not duplicate or skip events.

Record each check as **Pass**, **Fail** or **Not tested**, with evidence and the exact build/commit.

### Stage 5 — Production verification

1. Deploy directly to production under the project's production-only deployment rule. Do not use preview environments.
2. Confirm the production deployment succeeded.
3. Open the production game and run the complete sequence from its real trigger.
4. Test cold load, scene transitions, animation completion, dialogue progression, save/load and return to the main game.
5. Confirm that only approved persistent state changes occurred.
6. Record browser/device, commit, deployment result and any remaining defects.
7. Obtain the user's visual/gameplay approval before marking Dreamquest complete.

## 5. Status vocabulary

Use these statuses independently for each asset, scene and gameplay feature:

- **TBD** — not yet specified or approved.
- **Proposed** — suggested, not canon.
- **Brief approved** — user approved the relevant creative specification.
- **Proof awaiting approval** — representative artwork exists but is not approved.
- **Approved for production** — proof/brief accepted and batch production authorized.
- **Asset production complete** — files created and technically inspected.
- **Integrated** — current source consumes the asset or feature.
- **Automated tests passed** — named tests passed on a recorded commit.
- **Production deployed** — production deployment confirmed.
- **In-game QA passed** — actual production gameplay tested.
- **User approved** — user explicitly accepted the result.

Never collapse these into one generic “done” status.

## 6. Current Dreamquest status — 2027-01-01

| Workstream | Status |
|---|---|
| Dreamquest premise and story content | TBD |
| Trigger and prerequisites | TBD |
| Ordered dream scene list | TBD |
| Dream character looks | TBD |
| Dream environment artwork | TBD |
| Dream-specific sprites and animations | TBD |
| Dialogue and interactions | TBD |
| Persistent state contract | TBD |
| Runtime sequence implementation | Not established by this procedure |
| Scene Lab/game parity | Not tested |
| Production deployment | Not performed by this documentation change |
| In-game QA and user approval | Not performed |

**Important:** This procedure is now documented. It does not claim that Dreamquest itself has been designed, implemented, deployed or tested.

## 7. Change log

- **2027-01-01:** Established the combined artwork/asset and in-game production procedure. Kept all Dreamquest-specific creative content explicitly TBD pending source material or user approval.
