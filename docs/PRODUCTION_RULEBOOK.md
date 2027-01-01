# Leisure Suit Juan: Production Rulebook

This is the project-wide source of truth for visual, interaction, scene-production and QA decisions. Apply these rules to every new scene and every new inventory item. Update this document when a new rule is agreed; do not rely on chat history alone.

## 1. Visual direction and assets

- Fixed approved visual standard: polished, hand-painted late-1990s point-and-click adventure artwork in the spirit of Leisure Suit Larry 7: Love for Sail. Environments are richly illustrated and stylised, with expressive outlines, deliberate brushwork, saturated but controlled colour, warm cinematic lighting and believable perspective. This is illustrated game art, NOT photorealism.
- Character sprites and props must be stylised to match the painted backgrounds; avoid mixing photorealistic assets with illustrated assets. Retain the purple velvet and antique-gold interface styling.
- The art must feel cohesive. Backgrounds, character sprites, props, foreground layers and inventory icons must share compatible rendering, lighting, palette and detail level.
- Game artwork is PNG. Do not use SVG, vector-drawn characters, CSS-drawn game objects or geometric placeholder art.
- Keep interface text and interactive controls as real UI elements where needed for accessibility and reliable input; use illustrated PNG artwork for the visual frame and decorative surfaces.
- Do not bake changeable game state into static interface art. In particular, inventory items must never be painted permanently into the empty inventory background.
- Every inventory item receives its own purpose-made transparent PNG icon, recognisable at a glance and composed to fit the actual slot aspect ratio. Avoid text-only substitutes or tiny generic icons.
- Inventory artwork must be a carefully illustrated, high-detail close-up of the actual item, not a generic symbol, emoji, text label or tiny crop from the scene. The object should be large, clearly readable at inventory-slot size, shown from a useful angle, consistently lit, and stylistically matched to the approved hand-painted game art.
- If an item needs a larger inspection view, create a separate detailed PNG inspection illustration for that item. The inventory icon and inspection illustration are distinct assets; do not enlarge a low-resolution slot icon and present it as a detailed close-up.
- Preserve clear contrast and visual legibility at normal desktop and Android browser sizes.

## 2. Scene composition and walk plane

- Every scene must reserve a clearly visible, sufficiently large walkable floor plane.
- Juan must be able to stand with both feet visible. Do not crop his feet at the bottom of the scene or place the walk plane behind furniture.
- Compose props, furniture and characters with believable perspective and enough foreground clearance for full-body movement.
- Objects may occlude Juan only when he deliberately walks behind the corresponding foreground object. Use accurately cut transparent PNG foreground layers, never broad rectangular background redraws.
- Every scene definition must include walkable polygons, obstacle/collision polygons, entry points, object anchors, interaction/approach points and depth/layer information.
- Hotspots must be aligned to the visible object, not guessed from broad bounding boxes. Split composite objects into useful sub-hotspots where appropriate, without allowing one object to steal another object's visible area.

## 3. Hotspots and interaction

- Almost every recognisable scene object should be inspectable: pictures, bed, pillows, carpet, lamps, plants, chairs, tables, posters, mirrors, floor areas and decorative objects, as well as puzzle objects and doors.
- Not every hotspot needs to be usable or part of a puzzle. Some objects exist for atmosphere, humour and misdirection.
- Hover feedback/name and click interaction must resolve to the same hotspot using the same hit-testing function and priority rules.
- When hotspots overlap, choose the most specific visible target, but author their geometry so adjacent objects do not overlap unnecessarily.
- Every hotspot needs a useful LOOK response. Add TALK, USE, OPEN, CLOSE, PICK UP, PUSH, PULL or GIVE only where appropriate.
- Hotspots must be authored for all visible, recognisable scene objects and details that a player would reasonably try to inspect, including small decorative details, pictures, desk items, wardrobe contents, bedside objects and environmental features. Group only genuinely inseparable details; do not omit an object merely because it is not part of a puzzle.
- Where an object contains distinct sub-objects (for example, a desk with drawers, books, a mug and a computer), give each meaningful sub-object its own accurately aligned hotspot and response when practical.
- A specific sub-hotspot must retain the parent object's relevant interaction. For example, the bedside drawer itself must open/close; a smaller drawer hotspot must not intercept clicks and become inert.
- Any change to hotspot geometry or priority requires regression tests for nearby objects, especially doors, plants and furniture.

## 4. Interface and inventory

- Action-button hitboxes must line up precisely with the illustrated button artwork. The selected-action highlight must sit inside the correct gold button frame.
- The order of action controls in code must match their visual order in the artwork. Test every action, not just the first one.
- Decorative art must not intercept pointer events intended for controls. Keep the hit targets explicit and test mouse and touch input.
- Inventory slots must align precisely with their illustrated gold frames. Do not place dark overlays, borders or placeholder boxes over the artwork.
- Inventory is horizontally scrollable when item count exceeds visible slots; support mouse wheel/trackpad where practical and touch swipe on Android.
- Inventory icons are separate, purpose-made PNG assets, sized and positioned to fit the slot. The item label must not obscure the icon.
- Empty slots remain visually empty. No placeholder words such as “No items yet” over the slot art.
- The interface background is decorative only. Never include a key or other collectible in the static inventory frame.

## 5. Scene-by-scene production and approval

For every scene, use this sequence:
1. Scene brief and object/character list.
2. Blockout and walk-plane approval.
3. Background plate and separate prop/character/foreground PNG assets.
4. Hotspot authoring and interaction responses.
5. Navigation, collision, perspective scale and depth integration.
6. Visual and interaction testing.
7. User approval before moving to the next scene.

Do not build all scenes first and defer testing. Fix each scene while its geometry and artwork are fresh. Shared engine changes require regression tests on all previously approved scenes.

## 6. Required QA checklist

Before calling a scene ready:
- Walk Juan to all intended approach points; confirm both feet remain visible.
- Check every hotspot by hovering and clicking. The displayed name and clicked object must agree.
- Test overlaps: doors versus plants, drawers versus tables, and small props versus large parent objects.
- Test every supported verb on every applicable object.
- Test inventory pickup, selection, deselection, use-on-target, removal/consumption if applicable, and scrolling past the visible slots.
- Confirm refreshing does not create phantom inventory items or duplicate pickups. Persisted state and fresh-game state must be deliberately distinguished.
- Test desktop mouse and Android touch targets.
- Confirm no static art contains a collectible that is supposed to be acquired in-game.
- Run JavaScript syntax checks and navigation regression tests; do not describe automated checks as visual browser playtesting.

## 7. Current prototype caveats

- The current bedroom and El Pirata scenes are prototypes, not final production scenes.
- Existing hotspot rectangles, walkable polygons, sprite proportions and foreground masks require visual calibration against the actual artwork.
- The current inventory key icon is the first dedicated item-icon asset and establishes the standard for future inventory art.
- The preferred higher-resolution art direction is richer late-90s raster artwork. Confirm the final logical scene resolution before production backgrounds are commissioned; do not silently upscale prototype art and call it native high resolution.

### Hotspot editor persistence

- The Scene Lab hotspot editor must resolve the selected scene by stable scene ID, not by assuming the filtered dropdown index matches the full canonical scene array.
- Hotspot arrays must be included in protected Cloudflare scene-draft autosave and in PUBLISH ALL SCENE CHANGES. The Worker validates and persists the same canonical hotspot definitions used by the Production runtime.
- QA must verify edit → autosave → reload draft → publish → reload Production, including preservation of action/itemActions fields and nearby hotspot behaviour.

## Change control

When the user gives feedback that establishes a reusable production requirement, add it here in the same development pass. Keep this file current and consult it before authoring each new scene.


## 8. Context menus and dialogue choices

- The ten-verb panel remains the primary classic interaction system; contextual menus are an additional shortcut, not a replacement.
- Desktop right-click and Android long-press (native contextmenu gesture) open a contextual action menu for the object under the pointer.
- Context menus show only a sensible subset of actions for the selected object. Every menu action must route through the same central verb/action and hotspot interaction pipeline as the main verb panel.
- Context menus must be positioned within the scene viewport, remain usable on touch screens and close when the player taps outside or selects an action.
- TALK on a character opens a dialogue-choice menu instead of immediately delivering one fixed line. Dialogue choices are explicit, selectable branches with authored responses; leaving the conversation is always available.
- Dialogue menus and contextual menus are separate interaction states. Opening one must not accidentally trigger a scene click underneath it.
- New menu choices, character dialogue branches and contextual action rules must be data-driven where practical, rather than duplicated in canvas event handlers.
- QA must cover desktop right-click, Android long-press, menu placement near scene edges, outside-tap dismissal, each menu choice and normal left-click verb behaviour.


## 9. Character portrait and speaker panel

- The lower-left speaker panel displays a character portrait, not just a speaker label.
- When LOOK or TALK targets a character, the portrait and name switch to that character. When Juan speaks or the interaction returns to the player, restore Juan's portrait.
- Dialogue responses must retain the portrait of the character speaking; speaker identity must not be inferred only from generic status text once dialogue becomes multi-character.
- Every NPC must have a dedicated speaker portrait PNG for both LOOK and TALK situations. This applies to every NPC, not only recurring or story-critical characters. The portrait must be wired into that NPC's scene character configuration and displayed whenever LOOK or TALK makes that NPC the active speaker. Juan's portrait is restored when the interaction returns to the player. Do not use a whole scene background crop as a final portrait; temporary crops are prototype-only.
- Portraits must be framed consistently, remain legible at desktop and mobile sizes, and never distort aspect ratio.
- QA must check portrait changes on LOOK, TALK, each dialogue choice, dismissal/end conversation and return to player actions.


## 10. Notable characters and scene population

- Every notable, individually recognisable person shown in a scene must be an individually targetable character hotspot, including background patrons and supporting characters, not only the main quest character.
- Every such character must have a distinct LOOK response that acknowledges that specific person.
- Every such character should be TALKable when it is plausible for Juan to approach or address them. If they are busy, unwilling or have nothing useful to say, the response should still be character-specific; do not make them silently non-interactive.
- TALK responses must be authored for the individual character and must not reuse the main character's generic response.
- Character hotspots must be placed over the visible person, remain separately selectable when people stand near one another, and route through the same interaction and portrait system as other characters.
- A person may be intentionally non-talkable only when the scene fiction clearly supports it (for example, a distant person behind glass or an unreachable figure). They should still be lookable if visibly notable.
- Scene briefs and QA checklists must enumerate all notable people in the artwork and verify LOOK and TALK behaviour for each one.


## 11. Character scale and perspective matching

- Juan's on-screen size must match the apparent scale of other people and scene objects at the same depth. He must not read as noticeably smaller or larger than nearby characters without a clear perspective reason.
- Character sprite scale must be calibrated against visible environmental references (bar stools, counter height, tables, doors and other people), not chosen in isolation.
- Each scene must define a consistent perspective scale model for the walk plane, with documented reference positions and expected character heights at near, middle and far depths.
- Compare Juan and every NPC at equivalent floor depth during scene QA. Check head height, body height, foot placement and apparent contact with the floor.
- Do not compensate for an incorrectly sized character by changing only the floor position or cropping the sprite. Fix the source sprite dimensions, scale mapping or scene perspective as appropriate.
- Re-test occlusion and interaction approach positions after any scale adjustment.


## 12. Conversation design, story clues and small talk

- Conversations are a core adventure mechanic, not merely a list of factual question-and-answer prompts.
- Juan must have authored responses and a distinct voice. Dialogue should feel like a back-and-forth exchange between characters, with humour and personality consistent with the game's tone.
- Use character-specific dialogue trees or stateful conversation graphs. Choices may lead to follow-up replies, new choices, branches, or a natural exit.
- Characters fall into two broad narrative roles:
  - Atmosphere characters: offer small talk, opinions, jokes, local colour and personality. They may provide no story progress, and that is intentional.
  - Story characters: can reveal clues, introduce mysteries, give useful information, direct Juan to another person or place, or unlock new leads.
- Do not make every character a clue dispenser. The contrast between ordinary social conversations and meaningful story conversations makes the world feel populated and believable.
- Clues should be delivered through natural dialogue and character reactions, not blunt exposition dumps. Some information may require the right topic, a prior discovery, an inventory item, a story flag or an earlier conversation.
- Track relevant conversation state and clue discoveries so repeated conversations can acknowledge what Juan already knows and expose newly available branches when appropriate.
- Important clues must be recorded in game state and integrated into the puzzle/story progression. Avoid making essential progress depend on guessing one obscure dialogue option without fair contextual hints.
- Conversation UI must distinguish Juan's spoken choices from NPC responses, retain the active speaker portrait, and allow the player to leave the conversation.
- QA must test each character's intended role, all dialogue branches, repeat visits, clue flags, prerequisite conditions, and whether required story progression remains fair and achievable.


## 13. Scene test builds and spoiler protection

- Scene production and adventure playtesting are separate activities. The user must be able to test a scene without playing through the story or learning the plot.
- Provide a dedicated scene-test mode/page on the hosted Scene Lab. It must load a chosen scene directly, without requiring story progression or revealing the order in which scenes appear in the finished adventure.
- The scene-test mode should provide a neutral scene selector, a reset-to-scene-start control, and a clear indication of which scene is being tested. It must not expose story summaries, future scene connections, puzzle solutions, clue dependencies or endings.
- Each scene test must present the complete current scene for hands-on inspection: artwork, walk plane, Juan's scale and animation, hotspots, LOOK/TALK/other applicable actions, character portraits, dialogue presentation, sound and desktop/touch behaviour.
- Use test-only state and fixtures where required. Test mode must not contaminate the player's eventual save game or reveal hidden story state.
- Give the user a stable hosted URL for the current scene test. The user can refresh that URL to receive the latest approved test build.
- Work scene by scene. The user must test and approve each scene before production moves to the next scene. Fix issues in the current scene before proceeding.
- Maintain a spoiler-free production scene inventory consisting of environment names only. Do not include plot roles, narrative connections, character secrets, clue chains, puzzle solutions or ending details in material shown to the user.
- The current proposed environment inventory is provisional and may change during production:
  1. Juan's Bedroom
  2. El Pirata
  3. Villena Plaza
  4. Old Town Streets
  5. Café Terrace
  6. Hotel Lobby
  7. Hotel Room
  8. Hotel Pool
  9. Beach Promenade
  10. Sandy Beach
  11. Beach Club
  12. Marina
  13. Seaside Restaurant
  14. Nightclub
  15. Private Apartment
- Scene status must be tracked separately from rulebook requirements: Planned, In Development, Implemented, Tested, Approved. A rule being documented does not mean the feature or scene is implemented.


## 14. Revisitable scenes and persistent scene states

- Scenes are persistent locations, not one-time screens. Juan must be able to leave and revisit locations when the adventure allows it.
- A revisited location may differ from its first visit because of story progress, character arrivals/departures, discovered objects, completed puzzles, time or other authored world-state changes.
- Scene content must be state-aware. Hotspots, object usability, character presence, dialogue, animations, ambient details and available interactions may change between visits.
- Example design principle: an object or piece of furniture may be decorative or unavailable on the first visit, then become usable after a character arrives or a story event changes the room. Do not expose every interaction from the beginning merely because the object exists in the artwork.
- Store relevant changes in persistent world/story state, not only temporary scene-local variables. Leaving and re-entering a location must restore the correct state.
- Scene definitions should separate the stable location layout/artwork from state-dependent content and interaction rules. Use explicit conditions and effects for state changes.
- State transitions must be deliberate and testable. Avoid accidental changes caused merely by entering or refreshing a scene unless that behaviour is explicitly intended.
- The scene-test mode must support controlled test fixtures or state presets, so the user can inspect first-visit and later-visit variants without playing through or learning the story. Presets must not reveal plot explanations, clue chains or future events.
- QA must test first visit, leave and return, changes triggered elsewhere, repeated visits, save/load persistence, and reset-to-scene-test-state behaviour.
- The scene inventory should list each physical location once. State variants belong under that location rather than being presented as separate scenes.


## 15. Scene Lab implementation status

- A dedicated hosted test page has been added at `scene-lab.html`; use the stable URL the current project-approved hosted Scene Lab URL.
- The first implementation reuses the current game renderer and interaction code, with a direct selector for the two currently implemented prototype locations: Juan's Bedroom and El Pirata.
- The RESET SCENE control restores the selected location to its initial test state, clears test inventory and score, and resets Juan's position. Switching locations also resets the test state.
- Normal SAVE/LOAD controls are hidden in the Scene Lab so scene testing does not use the normal adventure save slots.
- The Scene Lab currently exposes only the two existing prototype scenes. The other proposed locations are not yet built and must not be presented as available tests.
- The first version provides initial-state testing only. Additional persistent-state presets (later visits, changed character presence and changed object interactions) remain planned and must be implemented before those variants can be tested.
- Status: Implemented in the repository; deployment and hands-on desktop/Android browser testing still required. Do not mark Tested or Approved until verified.


## 16. Scene Lab JavaScript startup repair
- The Scene Lab inline script must contain real JavaScript line breaks, not literal escaped `\\n` text between statements.
- Deployment is only complete when the applicable hosting provider reports success and the exact live page/asset is verified at its production URL; a successful build alone does not prove visual correctness.
- Verify both the scene background and character portrait load in a browser before marking the Scene Lab tested.


## 17. Scene depth layers and foreground/background separation

- Every production scene must be designed as a layered composition, not as one flattened illustration.
- Background layer: fixed architecture, walls, windows, distant views, sky, and other elements that do not need to move in front of Juan. Keep this as a high-resolution PNG plate.
- Midground layer: furniture, large props, doors, objects and characters that occupy the scene's playable depth. Where an object or character needs independent state, animation, interaction or movement, keep it as a separate transparent PNG asset rather than baking it into the background.
- Walk plane: define the floor surface and depth range independently from the painted background. Juan's foot position determines his depth and scale.
- Foreground layer: separate transparent PNG elements that must visually pass in front of Juan when he walks behind them, such as the near edge of a bed, a chair, a plant or a counter. Use accurate silhouettes and depth masks; never approximate occlusion with a large opaque rectangle or a redraw of the background.
- Establish and document the render order for every scene: background, far/midground elements, characters and movable props at their depth, then foreground occluders. The exact order may vary by scene, but it must be intentional and testable.
- Static decorative details may remain baked into the background only when they never need independent interaction, animation, state changes or depth occlusion.
- Do not bake Juan, other independently interactive characters, inventory objects, changeable props or foreground occluders into the background plate.
- Scene briefs and asset lists must identify which elements belong to each layer before final artwork is commissioned. All layer assets must share the same camera, perspective, lighting, resolution and pixel/raster style so they align without scaling guesses.
- QA must check Juan walking both in front of and behind every relevant depth object, confirm correct foot anchoring and scale, and verify that no foreground layer hides him when it should not or leaves him visibly floating in front when it should occlude him.


## 18. Approved fixed visual art direction

- The user has approved the hand-painted, illustrated late-1990s adventure-game direction represented by the new Juan's Bedroom concept render on 16 December 2026.
- This is the fixed project-wide art standard for all scenes, characters, props, portraits and inventory artwork: richly detailed hand-painted game backgrounds, confident illustrated contours, stylised/cel-shaded forms, warm cinematic lighting, saturated but controlled colour, readable silhouettes and believable perspective, inspired by the visual language of Leisure Suit Larry 7: Love for Sail.
- Do not use photorealistic or photographic-looking renders as final game art. Photographic references may inform composition or material details only; the resulting asset must be visibly illustrated game art.
- Do not copy the concept render's embedded UI or embedded character into production scene plates. Production background plates must be clean scene artwork without Juan, UI, captions or interface elements.
- Character sprites, NPCs, portraits, props, foreground layers and inventory icons must be authored in the same illustrated style and lighting language as the backgrounds.
- Maintain the approved high-detail, higher-resolution late-90s aesthetic rather than reverting to chunky low-resolution VGA pixel art. Final logical resolution and export dimensions must be explicitly set for the game pipeline; do not assume a generated image's dimensions establish the engine's logical resolution.
- The bedroom concept is a style/composition reference, not yet an approved production asset or playable scene. Its scene layers, walk plane, hotspots, character scale, occlusion and interactions still require separate implementation and user testing.
- Apply this art direction to every subsequent scene. Any deliberate deviation requires the user's approval and a rulebook update.


## 19. Scene artefacts, detailed hotspots and inventory inspection artwork

- Scene artefacts and props must be treated as authored game objects, not incidental decoration. The scene brief must list visible interactive and inspectable objects, including small details and sub-objects.
- Every recognisable object that a player might reasonably inspect must receive a correctly positioned hotspot and an individual LOOK response. Where appropriate, hotspots also support object-specific actions and state changes. Non-puzzle objects may still provide humour, atmosphere or character.
- Composite furniture and surfaces must be broken into meaningful sub-hotspots where practical (for example, desk, drawers, computer, mug, books, wardrobe contents, bedside table, lamp and clock). Hotspot geometry must follow the visible object and must not steal clicks from adjacent objects.
- Each collectible or inventory item requires its own bespoke, transparent PNG inventory illustration. It must depict the actual object in clear detail, occupy the slot effectively and match the fixed hand-painted visual style.
- For items whose appearance or detail matters, provide an additional larger inspection/detail PNG. This is a separate asset from the compact inventory icon and must be designed to remain legible when displayed in an inspection panel.
- Do not use generic placeholder icons, emoji, text-only inventory entries, cropped scene fragments or enlarged low-resolution icons as final inventory artwork.
- Scene QA must enumerate all visible inspectable objects and sub-objects, verify each hotspot's alignment and LOOK response, and check inventory icon and detail-art quality at their actual display sizes.
- The bedroom production asset list must include a hotspot/inspectable-object checklist and separate inventory-icon/detail-art entries for every item that can be collected.


## 20. Stateful open/close interactions and object states

- Every object that can physically open or close (including doors, wardrobes, cupboards, drawers, cabinets, chests, windows and containers) must have an explicit, persistent state model rather than a one-off text response.
- At minimum, define the relevant states for each object, such as closed, open, locked, unlocked, jammed or partially open, where those states make sense for that object.
- OPEN and CLOSE actions must change the object's actual visible state and update its available hotspots, contents, collision/navigation and interaction responses. A successful action cannot be represented only by dialogue text.
- Each visually distinct state must have the appropriate PNG artwork. Use separate transparent PNG layers or state-specific object artwork aligned to the same scene coordinates; do not fake an open state by merely changing a label or drawing a generic overlay.
- Opening an object may reveal new inspectable sub-objects, contents, inventory pickups or interaction hotspots. These must become available only in the appropriate state. Closing it must hide or make inaccessible the revealed contents as appropriate.
- State changes must persist when Juan leaves and revisits the scene, and must be saved and restored with the game's world state. Scene Lab must provide neutral test presets to inspect relevant object states without exposing story context.
- Locked objects must distinguish locked from closed. USE/key/item interactions may change a locked object to unlocked, after which OPEN can change it to open. Do not silently conflate unlocking and opening unless the object design explicitly calls for a single action.
- Object state transitions must be reversible where physically appropriate. Validate impossible or redundant actions with object-specific responses (for example, closing an already closed wardrobe).
- Every state-dependent object must define its hotspot geometry, action availability, LOOK response, visual asset, contents visibility, walk/collision effects and persistence behaviour for each relevant state.
- QA must test every valid transition and invalid/redundant action, visible artwork changes, newly revealed hotspots, pickup availability, collision/navigation changes, leaving and revisiting, save/load, and Scene Lab reset.



## 21. Juan's 2D frame-by-frame animation standard

- Juan is a fully illustrated 2D character animated frame by frame. Do not use a 3D-rendered character pipeline for the player character.
- Character animation must match the approved hand-painted, illustrated late-1990s art direction. Sprite artwork must not look like pixel-art placeholders, vector shapes or photorealistic cut-outs.
- Character frames are delivered as PNG artwork with transparency. Keep frame dimensions, character proportions, lighting, costume details and visual style consistent across each animation set.
- Preserve a consistent foot anchor and ground contact across frames so Juan does not slide, bob unintentionally or float when animated. Both feet must remain visible whenever the scene framing permits.
- Required core animation sets:
  - Idle: approximately 8–12 frames, with subtle breathing, weight shifts and occasional natural head or gaze movement.
  - Walking: approximately 8–12 frames for each required travel direction, with a readable, fluid loop and clear foot contact.
  - Talking: approximately 6–8 frames, with expressive mouth changes and restrained hand/body gestures suitable for dialogue.
  - Reactions: approximately 4–8 frames per authored reaction, including suitable expressions such as surprise, amusement, discomfort, frustration and satisfaction when needed by the scene.
- Add action-specific animations as the game requires, including sitting, bending, picking up an object and using/interacting with scene objects. Do not substitute a generic standing pose for a visibly different physical action.
- Animation must respect scene perspective: scale, foot position, body proportions and facing direction must remain coherent with Juan's position on the walk plane.
- Character animation is independent of the background and interface. Do not bake Juan into scene background plates.
- Scene Lab must expose the current scene's relevant animation states for direct testing without requiring story progression or revealing plot details.
- Animation QA must check loop continuity, frame order, facing direction, foot anchoring, ground contact, character scale at different depths, interaction alignment, transparent edges and desktop/Android playback performance.
- The frame counts above are initial production targets, not a reason to pad an animation with redundant frames. Motion must look deliberate and smooth at actual in-game display size.



## 22. Juan's character design and recurring visual gag

- Juan's approved character design includes broad shoulders and a recognisable, consistent build across all sprite frames, poses, portraits and scene depths.
- His turquoise/blue sunglasses are removable. He may wear them or take them off when the scene or action calls for it; both appearances must clearly depict the same character.
- A sock tucked inside the front of his trousers is a recurring visual gag, used as comic padding. Treat it as a deliberate character detail rather than an accidental sprite or costume inconsistency.
- The player may have an optional action to lower Juan's trousers as part of the adult comedy. The depiction must remain fully non-explicit: no nudity or visible intimate anatomy. The joke is carried by Juan's pose, the sock gag where appropriate, and the other character's authored belittling or teasing remark.
- The trousers action is optional and must not be forced on the player. It should have a clear way to restore Juan's normal appearance, and must not trap the player in an altered state.
- Any such gag must remain consistent with the established irreverent adult-comedy tone and be represented through approved illustrated PNG character poses and reactions, not explicit imagery.
- QA must check both sunglasses states, the recurring sock gag, the optional trousers state, the non-explicit framing, character continuity and the restore action.



## 23. Juan's signature outfit

- Juan's default outfit is inspired by Don Johnson's iconic Miami Vice look: a relaxed pastel blazer worn open over a light T-shirt, pale tailored trousers and casual loafers.
- The overall silhouette is broad-shouldered, relaxed and unmistakably late-1980s/early-1990s coastal style. Keep it stylish and slightly overconfident, not a literal copy of a television costume.
- Choose a cohesive pastel palette for the production model sheet; keep the blazer, T-shirt, trousers and shoes consistent across all animation frames, portraits and scene depths.
- The trousers must support the previously defined optional, non-explicit lowered-trousers gag while preserving the sock running gag and avoiding visible intimate anatomy.
- Any costume changes or removable accessories must be represented consistently in the character model sheet and corresponding PNG animation frames.



## 24. Final colour choice for Juan's signature outfit

- Juan's signature Miami Vice-inspired outfit is a white suit with a light-blue shirt.
- The white suit replaces the previously proposed pastel blazer colour. Do not use a turquoise or salmon jacket as the default.
- Keep the shirt light blue and the suit white across the standard character model, animation frames and portraits. Shoes remain understated and coordinated with the outfit.
- Preserve the broad-shouldered silhouette and relaxed Miami Vice styling. The sunglasses remain removable, and the optional non-explicit trousers gag and sock running gag remain as previously specified.



## 25. Juan's facial likeness reference

- The user's supplied portrait on 16 December 2026 is the authoritative facial reference for Juan.
- Preserve the photographed facial identity and distinguishing features in the illustrated character model: hairline and swept-back hairstyle, eye shape and colour, nose, facial proportions, moustache and beard shape.
- Preserve the beard and moustache exactly as shown in the reference, including the visible grey hairs. Do not clean-shave, darken uniformly, exaggerate or redesign the facial hair.
- The approved illustrated style may simplify brushwork and shading, but must not change the underlying likeness. Juan must remain recognisable across front, three-quarter, profile, rear views where applicable, expressions, portraits and animation frames.
- The character model sheet generated from the reference is a design guide only. Final production requires separately authored, consistent transparent PNG sprite frames and portraits.
- QA must compare the illustrated face against the supplied reference and check identity consistency across all expressions and animation directions.



## 26. Approved neutral side-profile character reference

- On 16 December 2026, the user approved the neutral right-facing side-profile pose as Juan's body-proportion reference.
- Preserve this approved broad-shouldered, solid chest and relaxed full-body silhouette in subsequent animation frames and side-facing poses.
- The pose is the anatomical anchor for the right-facing walk cycle: both feet grounded, full shoes visible, relaxed arms, consistent head/body proportions and the approved white suit with light-blue open-collar shirt.
- Preserve the user's facial likeness and salt-and-pepper facial hair as specified in section 25. Sunglasses are optional and must be represented as a deliberate variant, not an accidental change between frames.
- The generated pose is an approved design reference, not yet a production-ready transparent PNG sprite. It must be redrawn/exported into the production asset pipeline with genuine alpha transparency and consistent frame canvas/foot anchor.
- QA must compare each new side-facing frame against this reference for silhouette, shoulder/chest width, head size, costume details, facial hair and foot placement.



## 27. Juan right-facing walk-cycle integration

- The user approved the neutral side-profile body reference and the right-facing eight-pose walk-cycle direction.
- The eight-frame right-facing cycle is stored as a single horizontal PNG sprite sheet at `assets/juan-walk-right.png`, with eight equal 360×724 frame cells and alpha transparency.
- The Scene Lab and game renderer must use eight frame cells for this animation, not the legacy four-cell sheet.
- Preserve the approved broad-shouldered silhouette, white suit, light-blue shirt, sunglasses variant, hairstyle and salt-and-pepper beard. The current generated frames are an integration/prototype pass and are not yet user-approved as final animation art.
- Scale the tall frame cells to the existing scene perspective so Juan's on-screen height matches the approved in-scene character scale. Keep the bottom/feet anchored to the floor.
- QA must check all eight frame changes during movement, alpha edges, frame-cell alignment, foot anchoring, visual scale in both test scenes, and browser/Android performance. Do not mark the cycle Tested or Approved until the user has checked it in Scene Lab.


## 28. Juan's character sheets as production references

- The following existing Library character sheets are part of the project source material and must be consulted before creating or modifying Juan artwork:
  - Primary extended sheet: **Spelpersonageblad Leisure Suit Juan.png** (Library file ID: `libfile_2420f7dbeaf081918eed4abc6142e989`). This contains Juan's overall design, facial reference, outfit, expression/accessory examples, animation concepts and example adult female NPC designs.
  - Supporting sheet: **Juan: Retro Avonturengame Karakterblad.png** (Library file ID: `libfile_90994e7e1b24819186d8a676eccc4a97`).
  - Supporting sheet: **Juan: Geschilderd Miami-vice personageblad.png** (Library file ID: `libfile_3a0f2887a45c8191bc344191900abf0d`).
- Treat the extended Leisure Suit Juan sheet as the primary consolidated visual guide. The other two sheets are supporting references; where they differ, follow the latest explicit approvals in this rulebook, especially the approved white suit/light-blue shirt, facial likeness and neutral side-profile reference.
- These sheets are design references, not production-ready sprite sheets. Do not crop their miniature animation examples and use them as final game animation assets. Create or integrate individual, consistently sized transparent PNG frames through the production asset pipeline.
- The example female NPC designs on the extended sheet are style and character-design references for adult women. They do not automatically define the final cast, scene placement, outfits or story roles; those are decided in the relevant scene brief.
- Preserve the existing sheets as source references. Do not regenerate or replace them unless the user explicitly requests a new character design direction.
- Before creating Juan sprites, portraits, expressions, costume variants or NPC designs, check these sheets alongside the approved facial photo and side-profile reference, and retain consistency in proportions, facial identity, costume, palette and painted rendering style.


## 29. Juan's in-game speaker portrait

- The lower-left speaker panel must use the dedicated painted Juan head-and-shoulders portrait derived from the approved **Spelpersonageblad Leisure Suit Juan.png** character sheet.
- The production asset is `assets/juan-speaker-portrait.png` (225×145 PNG). Use it for Juan's speaker identity; do not use the walking sprite sheet or a full-body animation frame as the portrait.
- Display the portrait with a clean crop/fill in the speaker panel, preserving facial proportions and avoiding pixelated scaling. Keep the speaker name visible beneath it.
- Character portraits for other speakers remain separate assets and must not be substituted with arbitrary crops of a full scene background as final artwork.


## 30. Bedroom walk-through passage

- The user approved the first bedroom blockout layout on 16 December 2026.
- Juan must be able to walk through the passage between the bedroom dresser and the bed. The walkable polygon and collision footprints must preserve a continuous route through this gap, rather than treating the dresser and bed as one merged obstacle.
- Keep the front-floor approach area open and ensure Juan's feet remain grounded and fully visible while moving through the passage.
- The current screenshot-based geometry is only a planning estimate. Calibrate the actual polygons against the 960×540 background and verify the route in Scene Lab before marking it tested.


## 31. Stateful open/closed scene objects

- Cupboards, drawers, doors, windows and shutters that support OPEN/CLOSE must have explicit game-state flags. LOOK must report the current state; OPEN and CLOSE must update it and respond correctly when the object is already in the requested state.
- Keep interaction logic and object state independent from the background artwork. Do not postpone the logic until the art regeneration.
- During high-quality scene regeneration, create matching, stylistically consistent open and closed visual states for each stateful fixture. Prefer separate transparent PNG object/foreground layers or state-specific scene assets so the state change is visibly rendered without repainting the entire background.
- Do not claim a fixture visually opens merely because its logical flag changes. The visual state must be wired to the corresponding asset and checked in-game.
- Scene reset and save/load behaviour must deliberately initialize or restore each fixture state. Test both transitions and repeated OPEN/CLOSE actions.


## 32. Asset publishing and source of truth

- The game website is published through GitHub Pages. The Upload Manager API and asset override use the Cloudflare Worker and Cloudflare KV.
- Keep production assets in their canonical project paths and publish the game website through the repository's GitHub Pages workflow and deploy the Worker separately through the approved Cloudflare workflow. Do not use a separate asset host, manual storage override or alternate hosting service.
- The exact approved six-frame white-suit walking GIF belongs at `assets/juan-walk.gif` and must be preserved byte-for-byte.
- Verify the deployed asset URL and file integrity where available, then test it in Scene Lab. A successful build alone does not prove that the correct asset is live or visually correct.
- Use the current GitHub Pages and Cloudflare deployment workflows. Cloudflare Worker production deployment requires explicit user approval.

## 33. Approved six-frame white-suit walking animation

- The approved walking-cycle direction is a six-frame, looping, frame-by-frame animation. This approved implementation takes precedence over the general 8–12-frame target in section 21 for this current cycle; do not add redundant frames.
- Preserve the exact user-approved frame order and timing. The original is a 508×504 GIF with six frames, 180 ms per frame and an infinite loop. Preserve the original bytes; do not crop, redraw, re-encode, resize or substitute it.
- Frame 5 must be the clear contralateral pose to frame 1: left leg forward, right leg back, right arm forward and left arm back. Keep the entire character inside every frame cell, including both shoes and soles.
- Integrate the approved source at `assets/juan-walk.gif` and keep renderer timing/order faithful to the source.
- Do not mark the cycle integrated or live until the exact asset is present at its canonical path and verified through the current hosting route and the user has visually checked it in Scene Lab.


## 34. Adult women as NPC characters

- The game may include mature adult women as notable NPCs, including attractive, glamorous or stylishly/sexy outfits appropriate to the scene and character.
- Every character depicted in a flirtatious, romantic or sexualised context must be unambiguously an adult. Mature women should read as adult women, not as teenagers or ambiguous-age characters.
- Keep the established illustrated late-1990s adventure-game style. Sexy costuming may use fashion, silhouette, fit and tasteful body contour; it must remain non-explicit. Do not depict nudity, exposed intimate anatomy or explicit sexual activity.
- Character age, personality, outfit, scene placement and story role must be specified in the relevant scene brief. Do not assume that the sample women on the character sheet are already cast or assigned to a scene.
- Give every notable NPC an individual character design, hotspot, portrait where recurring, and character-specific LOOK/TALK responses in accordance with sections 3, 9 and 10.


## 35. New cross-project code and file update workflow (19 Dec 2026)

This section supersedes any earlier conflicting hosting, deployment, ZIP-only or manual asset-upload workflow rules, including the former hosting and publishing rule in section 32.

- **Code and application logic:** update the project source directly in GitHub. Code changes do not go through the Upload Manager.
- **Binary files and other uploaded files:** use one central Upload Manager page for ZIP packages and individual files. This is the single approved intake route for assets and for file types/transfer cases that previously caused upload problems.
- **Standard asset delivery sequence:** (1) create a dedicated project asset directory/package containing only the intended deliverables; (2) validate filenames, canonical destination paths, formats, dimensions, transparency/alpha where relevant, completeness and internal consistency; (3) create an asset-only ZIP that preserves the required project-relative directory structure (normally `assets/...`); (4) place the ZIP in Dropbox at `/Leisure Suit Juan/Deliverables`; (5) report the exact package name and purpose to the user; (6) the user imports it through Upload Manager, reviews the file/path preview and explicitly confirms applying it. If individual files are more suitable, the same validation and Dropbox handoff principles apply, but do not force ZIP packaging.
- **Responsibility split:** the assistant prepares the asset directory and ZIP and places it in Dropbox; the user performs the Upload Manager import/apply confirmation. The assistant makes all source-code changes directly in GitHub.
- **Truthful handoff:** never claim the directory/package was validated, ZIP created, Dropbox placement completed, or files imported/applied unless that exact step has been verified. Do not silently overwrite approved assets or change canonical paths.
- The Upload Manager must inspect and validate an upload before applying it, show a clear file/change preview, and require explicit user confirmation.
- Apply only files included in the upload. Omitted files remain unchanged.
- Preserve canonical project paths and approved binary assets. Validate path safety, duplicate paths, file type, file integrity and asset-specific properties before applying.
- The Upload Manager must report the result per file and verify that successfully applied files are actually available to the project.
- ZIP is an optional package format within the Upload Manager, not a separate update workflow and not mandatory when uploading individual files.
- This agreement defines the user workflow, not its technical architecture. Storage backend, hosting and deployment implementation remain open until inspected and deliberately selected. Use the current GitHub Pages + Cloudflare architecture documented in deployment files.
- The existence of a draft implementation or preview does not mean the Upload Manager is operational. Record implementation, test and deployment status separately and accurately.
- This rule applies across all project chats and work areas. If an older document conflicts with this section, this section takes precedence until the user explicitly changes it.

## NPC asset production standard

- Every approved NPC design triggers the complete asset-production procedure in `docs/NPC_ASSET_PRODUCTION_STANDARD.md`; a character style sheet is a design approval artefact, not a finished game asset package.
- Produce separate transparent source PNGs for required poses and every animation frame, plus combined sheets/previews and a per-NPC manifest. Verify exact canvas dimensions against Juan's current production assets and the consuming renderer before generating each asset class; never infer sprite dimensions from a presentation sheet.
- Keep design approval, asset-production completion, game readiness and in-game visual approval as separate statuses.
- All female NPCs wear nylons in every outfit and appearance state.



## Production-first development workflow — 19 Dec 2026

- The user approved ending Preview-based development. The active development target is current `main` and Cloudflare Production is the intended runtime environment.
- Do not use Preview branches or temporary deployment URLs as the normal development path. Do not infer or invent the stable Worker hostname.
- Rebuild integrations against current `main`; do not blindly merge stale feature branches or overwrite current game code.
- Asset binaries continue as validated asset-only ZIPs through Dropbox Deliverables and Upload Manager. Source code and gameplay changes are made directly in GitHub.
- Verify code with automated tests and Wrangler dry-run before a live deployment. Distinguish committed code, configured secrets, deployed Worker and runtime-verified behaviour.
- Production secrets and KV data must not be overwritten, reset or rotated without confirmation of the exact change. Never commit or paste secret values.
- This section supersedes earlier Preview-first workflow requirements. Production-first does not mean skipping validation or claiming an unverified runtime is live.


## Shared operating procedure for every project chat — 19 Dec 2026

This section is mandatory for every chat in the Leisure Suit Juan project. It supersedes older workflow notes in this file that describe retired hosting, Preview-first development, or obsolete Upload Manager status.

### Source of truth and start-of-chat checklist
1. GitHub repository: `hilgerssidney-bot/leisure-suit-juan`, canonical branch: `main`.
2. Read `docs/PROJECT_MEMORY.md` and `docs/CHAT_HANDOFF.md`, then `docs/PRODUCTION_RULEBOOK.md` and the relevant scene/character/NPC/gameplay/upload documentation.
3. Inspect the current `main` source before changing anything. Do not rely on old chat summaries or stale deployment snapshots.
4. Preserve working code and approved assets. Make the smallest necessary change; never replace or regenerate approved work without a reason and approval.
5. Distinguish committed, deployed, user-tested and visually approved. They are four different states.

### Editing and committing source code
- All HTML, CSS, JavaScript, JSON, Worker code, scene definitions, dialogue, configuration and documentation changes are made directly in GitHub on `main` using the connected GitHub repository tools.
- Never send source code through Dropbox or the Upload Manager. The Upload Manager is not a code editor or Git commit path.
- Before editing, fetch the current file from `main` and retain its current SHA. Make a targeted edit, then commit with a descriptive message. Never overwrite a file from an old local copy.
- After editing, fetch the committed file again and verify the resulting content/commit. Run the relevant tests or validation workflow where available. Report the exact commit and actual test result.
- Do not claim that a change is live until the corresponding deployment is verified. Do not claim visual correctness until the user checks it in the browser.

### Asset creation, packaging and upload
- Binary game assets (PNG, GIF, audio, video, fonts and other supported files) are delivered through the central Upload Manager, not committed as source-code changes.
- Prepare a dedicated asset-only package. Validate file names, formats, dimensions, transparency/alpha where relevant, completeness, canonical destination paths and compatibility with the consuming source.
- Preserve project-relative paths, normally `assets/...`, in the ZIP. Exclude source code, HTML, JavaScript, configuration, documentation and unrelated files.
- Place the ZIP in Dropbox folder `/Leisure Suit Juan/Deliverables/`. State the exact ZIP filename and intended contents. Never claim it is there unless the Dropbox operation confirms it.
- Production Upload Manager: https://leisure-suit-juan.hilgerssidney.workers.dev/__updates
- User authenticates, selects the ZIP (or individual files), reviews the file/path preview and explicitly confirms applying it. Report the result separately from packaging or Dropbox upload.
- Runtime asset overrides are stored in the Cloudflare KV binding `ASSET_STORE`; an Upload Manager import does not create a Git commit. Verify the asset is served and the game uses the expected path.
- Never include secrets or credentials in asset packages, GitHub files, chat messages or logs.

### Production deployment
- Cloudflare Worker is deployed from `main` using `.github/workflows/deploy-worker.yml`.
- The workflow is manually triggered. First run/keep `deploy_production=false` for dry-run validation. A real Production deploy requires explicit user approval for that deployment and `deploy_production=true`.
- Never change the workflow to deploy automatically on every push unless the user explicitly approves that policy.
- GitHub Actions secrets are `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`. Never request their values in chat or expose them.
- Production Worker host: https://leisure-suit-juan.hilgerssidney.workers.dev
- Successful workflow status must be checked in GitHub Actions, including the actual Worker deploy step and published URL. A GitHub Pages run or Wrangler dry-run alone is not a Worker deployment.
- After deployment, smoke-test the relevant production routes and user-facing flow. Avoid unnecessary redeploys when a runtime feature already works.

### Cross-chat handoff
- These rules apply in all six project chats: Project HQ, Development, Scene Lab, Character Lab, NPC & Dialogue Bible, and Story & Gameplay.
- At the end of substantial work, update `docs/CHAT_HANDOFF.md`, `docs/PROJECT_MEMORY.md` and `docs/OPEN_TASKS.md` as appropriate, plus the relevant bible. Record commit IDs, tests, deployment evidence, user-confirmed behaviour and remaining work.
- Keep this operating procedure in sync. If a chat cannot access GitHub or Dropbox tools, it must say so and must not invent a commit, upload or deployment.


## Bóbi: reusable scene placement and roaming

- Bóbi is a reusable scene character that can be added to any scene by an explicit natural-language placement instruction from the user, for example: **“Bóbi loopt hier rond.”**
- Interpret that instruction as: add Bóbi to the currently discussed/selected scene, using the established approved Bóbi character design, idle and walk assets, scale and animation style. Do not require the user to repeat the asset paths or redesign details.
- Presence is scene-specific. Do not automatically add Bóbi to every existing or future scene; add him wherever the user asks, and preserve his placement in scenes where he has already been approved.
- For each scene placement, author a valid spawn/idle position, walkable roaming area or authored patrol destinations, scene-specific collision/obstacle handling, foot anchoring, perspective scaling and depth sorting against Juan and all other actors/foreground layers.
- Bóbi must move only on the scene's walkable plane, avoid furniture and other authored obstacles, remain within scene bounds, and never block Juan's navigation or make hotspots inaccessible. Juan and Bóbi must be able to pass one another; render order is determined by their foot positions, not a fixed character draw order.
- Use the shared Bóbi idle and six-frame walk assets and the dedicated Bóbi speaker portrait. LOOK AT and TALK TO Bóbi must display Bóbi's own portrait and authored response, never Juan's portrait under Bóbi's name.
- Scene-specific Bóbi placement must be data-driven and reusable through the common scene/actor system. Do not create a separate hard-coded Bóbi implementation for each scene.
- QA each placement: spawn location, roaming routes, obstacle avoidance, foot anchoring and scale at near/far depths, depth crossing with Juan, hotspot access, and Bóbi LOOK/TALK portrait and dialogue. A new scene placement is not visually approved until the user checks it in the running scene.


## Nigel: recurring bedroom companion

- Nigel is a recurring NPC and Bóbi's best friend: a small, shaggy white Coton de Tuléar with a lazy, easily irritated, unimpressed personality.
- Nigel may be placed in a scene only when the user explicitly requests him. The user has approved Nigel for Juan's Bedroom. El Pirata is explicitly excluded for now and must remain unchanged until the user asks to add Nigel there.
- Use Nigel's dedicated idle/walk sprite frames and speaker portrait. His walk cycle is slow and deliberate; idle pauses are longer than Bóbi's. Use the common scene character configuration and the same navigation, foot anchoring, perspective scaling and depth sorting used by other roaming actors.
- LOOK AT and TALK TO Nigel must use his own speaker portrait and character-specific responses. Do not substitute Juan or Bóbi's portrait.
- Nigel and Bóbi must coexist without blocking Juan's movement or each other's interaction. QA actor overlap/depth order, click targets, walkable geometry and portrait switching.

## Scene Lab authority and shared scene runtime — 19 Dec 2026

**Scene Lab is the authoritative scene editor and scene-definition source. The game runtime must follow Scene Lab, never maintain a competing scene definition.**

- Author scene-specific content in the canonical shared scene data consumed by Scene Lab and Game Runtime. This includes backgrounds and layers, objects, hotspot geometry and hit-test priority, interaction verbs and authored responses, visual object states and overlays, animation configuration, walkable and obstacle geometry, depth/layering, actor placement and approach points.
- Scene Lab is the authoring, preview and test environment for that same scene data. It must not maintain a separate hardcoded copy of scene hotspots, object definitions, interaction rules or visual states.
- Game Runtime reads the same scene definitions and renders/interacts with them. Runtime may own general game systems and player progression, but it must not duplicate or override scene-authored content.
- Keep player Game State separate from scene definitions. Persistent puzzle progress and inventory state are supplied to the shared scene runtime as state; they are not stored in or written back to authored scene data.
- Scene Lab uses isolated test state only. Test/reset/scene selection must not read, overwrite or contaminate player saves.
- Scene Lab visual and interaction testing, followed by user visual approval, is a prerequisite for marking a scene production-ready.
- Migrate existing scenes incrementally. Preserve current behaviour and approved assets; do not remove legacy definitions until both Scene Lab and Game Runtime consume and pass tests against the shared replacement.
- First migration target is SC01 Juan's Bedroom. El Pirata remains in scope for compatibility regression, not redesign.



## World Map & Patinete Travel System — approved design direction, 20 Dec 2026

- The confirmed game-world scope is Villena and El Morrón.
- Scooters are optional and must be explicitly placed per outdoor scene; outdoor classification alone does not imply scooter access. Patinete travel is possible only while Juan owns Sergio's valid ride card with credits remaining.
- USE PATINETE plays Juan's walk-to-scooter and mount animation first. Only once Juan is mounted does a separate navigation window open, presented as the scooter's own navigation system. The player then chooses an available outdoor destination.
- On destination confirmation, close the navigation window and play Juan's ride-out until he fully exits the source frame. Only then load/reveal the destination scene; play ride-in, brake, and the reverse of the mount animation to dismount. Restore normal input only after dismount completes.
- Use a connected point-and-click scene graph, not continuous open-world scooter driving and not teleportation.
- The destination selector is an illustrated, in-world navigation interface shown in its own window after Juan mounts the scooter. Destination availability is controlled by discovery and story progression; indoor locations are not patinete destinations.
- Each completed journey costs one ride credit. Sergio offers 25 credits for one orange. With 2+ credits, all otherwise valid unlocked outdoor destinations may be selected. With exactly 1 credit, only the designated Sergio card-issuing/return location is selectable. Completing that return journey consumes the final credit; at 0 credits, travel is unavailable. Cancelling before destination confirmation does not consume a credit.
- Scene Lab remains authoritative for scene-local scooter placement, hotspot, approach point, exits and arrival anchors. A World Registry owns cross-scene location IDs, map placement and route connections only. The runtime executes travel; player progress remains in player Game State; Scene Lab test state is isolated from player saves.
- Do not invent specific locations, streets, roads, route topology, distances or travel times. These must be grounded in the approved location inventory and story design.
- See `docs/WORLD_TRAVEL_SYSTEM.md` for the detailed system contract and acceptance criteria.
- This is a design decision, not a claim that the feature is implemented or deployed.


## 16. Scene exits and destination authoring

- Every physical exit in a scene (door, gate, staircase, window, passage or other portal) must be an individually authored exit in Scene Lab.
- Scene Lab must let the scene author explicitly select **Leads to**: a canonical world location/scene and a specific entry point in that destination scene.
- The author must also define the exit type/travel mode, directionality, availability conditions, locked/unavailable response, departure/arrival placement and transition behaviour as applicable.
- Never infer a destination from scene order, proximity, a legacy code adapter, a matching entry-point name or a generic door interaction. No default destination is permitted.
- A reverse connection is not automatic. Author the return exit and its destination independently.
- Indoor doors/passages connect to their authored physical destination. Scooter navigation is a separate outdoor travel system and must not be substituted for an indoor door connection.
- An exit with no approved destination remains unassigned/disabled and is visibly flagged as incomplete in Scene Lab.
- Scene Lab is the authoring source; the World Registry validates/indexes these links and must not invent or silently change them.
- Scene QA must verify each exit's destination, target entry point, arrival facing/position, unlock conditions, unavailable feedback and return route where one is intended.
- The prototype Bedroom-to-El Pirata door transition is not approved world canon. Do not preserve or reintroduce that destination unless the user explicitly approves it.


## MariCarmen — character continuity

- MariCarmen is a confirmed adult NPC: Dutch, 45, petite and blonde, Juan's friend with benefits.
- Preserve the approved garden bikini and glamorous night-out outfit states, including the sheer pantyhose and heels in the glamour look. The approved MariCarmen wardrobe is the explicit design reference for her bikini state; do not add pantyhose to that state.
- Keep the same recognisable face, blonde updo, petite silhouette and proportions between states. Keep all depictions non-explicit. Do not infer exclusivity, jealousy or deeper romantic commitment from the friends-with-benefits relationship.
- The user approved master sheet v02 and authorized full-resolution asset production on 20 December 2026. Produce the complete applicable transparent sprite, animation, facial-expression and portrait package under `docs/NPC_ASSET_PRODUCTION_STANDARD.md`. Design approval, production completion, game readiness and in-game approval remain separate statuses.

## SceneLab Functional Parity Principle — 20 Dec 2026

- Every gameplay mechanic must be fully testable in SceneLab without requiring story progression, inventory acquisition, currency, dialogue completion or other player achievements.
- SceneLab must provide isolated, developer-controlled test fixtures that simulate all relevant Player Game State conditions. Fixtures must be selectable/resettable and must not write to production player saves or persistent player progress.
- The underlying gameplay rules and mechanic implementation must remain identical between SceneLab and Game Runtime. The permitted difference is the source of state: SceneLab supplies isolated test fixtures/overrides, while Game Runtime supplies the actual Player Game State.
- SceneLab test fixtures may set up inventory, credits, story flags, discoveries, puzzle states, dialogue progress, character presence and other authored conditions needed to exercise a mechanic. They must not create alternate gameplay rules or bypass the real mechanic being tested.
- Canonical scene definitions and World Registry data remain authored data and must never be mutated to store test or player progress. SceneLab test state must remain isolated from player saves.
- QA for each gameplay mechanic must cover its relevant state boundaries, unavailable/locked states, success and failure paths, cancellation/reset behaviour, and persistence expectations. Automated tests, browser QA and user visual approval must be reported separately.
- This principle is an approved production requirement, not evidence that complete SceneLab/Game Runtime parity or any particular test-fixture UI has already been implemented. Track implementation status separately and migrate shared consumers in tested slices without removing legacy behaviour before regression parity is demonstrated.


## 9. NPC sprite production quality (mandatory)

All new and replacement NPC assets must follow `docs/NPC_ASSET_PRODUCTION_STANDARD.md`, including its native-detail, clean-alpha, per-frame and approval requirements.

- A reference/style sheet is for design approval only. It is never a production sprite source and its miniatures must never be cropped into game assets.
- Every production pose and animation frame is an individual RGBA PNG on its registered canvas. Combined sheets and GIFs are previews only.
- Transparent edges must be clean against both light and dark backgrounds. No baked white/coloured matte, checkerboard, unwanted halo or scene shadow is permitted.
- Do not fake resolution by enlarging, sharpening or smoothing a low-resolution sprite. When source detail is inadequate, faithfully re-render from the approved character design and label it as a new render.
- Preserve the approved character identity, proportions, outfit states, accessories and visual language across all frames. Do not silently redesign a character while improving asset quality.
- Before a full batch, approve one representative production frame when a quality re-render is required. Keep originals untouched and replacements separate until the complete set passes QA.
- Never call an NPC asset set complete or game-ready based only on a contact sheet or generated sprite board. Inspect every individual frame and test the actual in-game scale before integration.


## 11. In-scene dialogue overlay — approved 21 Dec 2026

- Active dialogue is rendered as a compact, semi-opaque purple panel with an antique-gold border, positioned over the upper part of the scenery. The scene canvas keeps its original dimensions; dialogue must not resize or replace the scene.
- The panel shows the current speaker name and their line. Juan's response choices appear only after the NPC line, and only choices authored for the current dialogue node and game state are shown.
- Selecting a response first displays Juan's line. The player explicitly continues to reveal the NPC's next line and its next set of contextual responses.
- Every dialogue node offers an End conversation action. While a conversation is active, scene clicks, action changes, save/load and inventory selection are blocked to prevent accidental actions behind the overlay.
- The lower speaker/status area remains reserved for cues, clues, observations, hints, game information and action feedback. It is not replaced by the dialogue overlay.
- Dialogue content is data-driven through the shared Dialogue Engine. NPC-specific dialogue still requires authored content; never invent missing story branches or character facts.
- QA must cover narrow mobile viewports, long NPC lines, 1–3 choices, conditional choices, player-response/continue sequencing, end conversation and no accidental scene interaction.


## Scenic landmark continuity and variety — approved 27 Dec 2026

- Do not require Villena Castle (Castillo de la Atalaya) to appear in the background of every exterior scene. The castle is a recognizable landmark and should appear only where the authored viewpoint, geography and composition make it naturally visible.
- Some scenes may show the castle; other scenes may show a different relevant landmark, a local street/building silhouette, hills, rooftops, vegetation or no prominent landmark at all.
- Choose background landmarks scene by scene, based on the location's intended viewpoint and visual storytelling. Preserve believable spatial continuity between connected scenes without forcing the same landmark into every composition.
- A landmark's appearance, position, scale and visibility must be consistent with the scene viewpoint. Do not paste the castle into a scene merely as a generic Villena identifier.
- Landmark choices are scene-art direction, not automatic gameplay connections or proof of geographic adjacency. Only user-approved/authored scene data establishes routes and location relationships.
- Record each scene's approved distant-view landmarks in its Scene Bible entry or scene brief. Unknown views remain TBD rather than guessed.


## 14. NPC interaction spacing, facing and dialogue presentation

- When Juan uses LOOK AT or TALK TO on a person, he must approach and stand beside that person, never directly in front of them or overlapping their body. Keep a clearly visible, comfortable gap between both characters. Prefer reachable left/right positions beside the NPC, at the NPC's foot level; do not use front/back approach points for character interactions.
- At the end of the approach, Juan must face the NPC. Preserve the authored floor plane and normal navigation/collision checks while selecting the side position.
- Horizontal mirroring is required for any actor whose source artwork supplies only one horizontal direction. Mirroring must work in every renderer path, including depth-sorted drawing, not only the standalone actor renderer. Verify left and right facing in the actual game.
- TALK responses, spoken lines, NPC one-liners, Juan's dialogue and dialogue choices/responses belong in the floating dialogue panel at the top of the scene.
- LOOK AT descriptions are the deliberate exception: show their descriptive text in the lower text box beside the speaker portrait. Do not open the floating dialogue panel for LOOK AT.
- The lower-left speaker panel always shows the active speaker's portrait and name during character/player speech. Restore Juan's portrait when the interaction returns to him. A temporary portrait may reuse that NPC's approved idle artwork until a dedicated portrait is produced, provided the image is legible and correctly framed.
- QA every NPC interaction from both sides where geometry allows: approach gap, side-by-side placement, Juan facing the NPC, left/right mirrored sprite rendering, floating dialogue placement and lower-left speaker portrait. Recheck all renderer paths after changes to actor drawing.

## Scene Lab and Production gameplay parity — mandatory

- Scene Lab and Production are two interfaces to the same game. They must behave identically in all gameplay-facing respects.
- Scene definitions, hotspot actions, exits, navigation rules, NPC dialogue, actor sequences, puzzle conditions, inventory changes, score changes, progression flags and gameplay outcomes must come from the same shared modules and canonical scene data.
- Scene Lab may add editor-only controls, previews, diagnostics and draft/publish tools. It must not replace gameplay with a separate simplified implementation or duplicate dialogue/action logic.
- Any gameplay fix must be made in the shared runtime/module or canonical scene data, then consumed by both interfaces. Do not patch only one interface.
- Every gameplay-affecting shared module must be loaded by both runtimes. If one runtime cannot support a mechanic, that is a parity defect to fix, not an accepted difference.
- Regression tests must assert that both Production and Scene Lab load and invoke the same gameplay modules for the affected mechanic. Tests must cover outcomes, not merely matching source strings.
- Save-slot controls and editor publishing controls are interface capabilities, not gameplay rules; their UI may differ while game-state semantics remain shared.
- No change is complete until the same interaction sequence has been validated in both runtimes.

### Shared NPC dialogue runtime implementation — 29 Dec 2026

- `js/scene/npc-dialogue-runtime.js` is the canonical host-neutral orchestration for Sergio and MariCarmen dialogue gates and published dialogue loading.
- Production and Scene Lab must call this module rather than implement their own TALK gates, conversation menus or alternate dialogue trees.
- Host-specific actor presentation callbacks are permitted only to adapt the same canonical interaction to each renderer. They must not alter dialogue, choices, flags, inventory or progression outcomes.
- The Ring reward's glamour sequence must not be interrupted by the dialogue-start callback. Production passes `skipActorStart:true` when the reward choreography has already started.
- Editor preview controls may remain editor-only, but they must be visibly separate from gameplay TALK and must not mutate story progression.
- This module closes only the Sergio/MariCarmen dialogue orchestration divergence. It does not establish parity for the Ring/Orange transactions, actor runtime, state provider, navigation, travel or the complete interaction pipeline.

- Validation: GitHub Actions run `52589032005` passed with **260 tests, 0 failures**. This verifies the current automated suite only; browser-level side-by-side interaction QA and deployment verification remain outstanding.


## Shared NPC actor choreography

- Canonical NPCs that are part of Production gameplay must use the shared RuntimeSceneActors module in Scene Lab as well as Production. Do not create a second gameplay animation/state pipeline for an NPC in Scene Lab.
- Actor rendering must preserve canonical sprite frames, scale, facing, depth ordering, clip behaviour and animation timing. Scene Lab may retain clearly labelled editor-only previews, but previews must not replace or alter the gameplay actor runtime.
- Shared actor runtime operations include talk, walk-off, scripted sequences, glamour transformations, hit testing and repeatable reset. Host renderers may call shared per-actor drawing to preserve their own depth-sort pipeline.
- Inventory/quest transactions must use one shared implementation for consumption, rewards and persistent flags. Production and Scene Lab must not independently implement the same puzzle outcome.


### Bóbi and Nigel shared actor runtime

- Bóbi and Nigel must use the canonical `RuntimeSceneActors` instances in both Production and Scene Lab. Their roaming, pathfinding, sprite frame timing, facing, scale, depth sorting and hit testing must not be reimplemented in Scene Lab.
- Both hosts use the same actor pause/resume API during character approach and LOOK/TALK interactions. A failed approach must release the temporary pause. TALK resumes the shared actor runtime; LOOK may hold the actor until the next interaction.
- Scene Lab may retain its own editor-only MariCarmen preview, but must not retain separate Bóbi/Nigel gameplay actors, renderers, movement loops or hit tests.
- Character approach positions must use the same left/right side spacing as Production and preserve the foot-level anchor.


### Shared interaction coordinator — approach planning

- Production and Scene Lab must use `js/scene/runtime-interaction-coordinator.js` for selecting a reachable interaction position and calculating the route/facing used before an action.
- The coordinator owns candidate generation, authored approach-point preservation, route-cost comparison, the shared 22px arrival tolerance and final facing direction. Character approaches are side-only at the NPC foot level, using the same 104/116/128/140px candidate gaps in both hosts.
- The Ferri José customer-side position remains an explicit special case at (600,432). Do not replace it with generic side positions.
- Generic object approaches preserve authored points and add the same perimeter fallback candidates in both hosts.
- Hosts continue to own their renderer, movement loop and action-specific presentation callbacks for now. They must pass the selected plan into the same movement completion flow. Puzzle outcomes, dialogue and transactions remain in their existing canonical modules.
- This is the first interaction-coordinator slice, not complete action-pipeline parity. Next work should migrate pending-interaction lifecycle/cancellation and common action dispatch only after the current approach planner passes tests and browser QA.


### Shared pending-interaction lifecycle — 30 Dec 2026

- Production and Scene Lab use `InteractionSession` from `js/scene/runtime-interaction-coordinator.js` to own the pending interaction callback.
- Hosts schedule the selected action through the session, complete it once when Juan reaches the end of the route, and cancel it when the route is replaced, movement is interrupted, a scene transition occurs, or travel locks input.
- Scheduling a new interaction replaces the previous pending callback. Completion consumes the callback before invoking it, preventing accidental double execution or stale replay.
- The shared session centralizes callback lifecycle only. Host movement/render loops, actor pause policies, dialogue presentation and action-specific outcomes remain host adapters and must continue to be parity-tested.


### Shared interaction action dispatcher — 30 Dec 2026

- Production and Scene Lab load `js/scene/runtime-interaction-dispatcher.js` and use the same `InteractionDispatcher` to resolve and invoke declarative scene actions.
- Action resolution is centralized for canonical hotspot verbs, PICK UP (preferring an explicit `pickupActionId`), inventory item actions, and explicit action IDs used by authored special cases.
- Both hosts route PICK UP, canonical USE/OPEN/CLOSE/PUSH/PULL actions and inventory-item action IDs through the shared dispatcher before the existing shared `RuntimeSceneActionAdapter` executes the canonical action definition.
- The dispatcher does not own host presentation, save state, actor choreography, bespoke dialogue or scene-specific story sequences. Those remain callbacks/adapters and are not permitted to change canonical action outcomes.
- Regression tests must verify identical action-ID resolution and adapter invocation in both hosts. This is the first shared dispatch slice, not complete verb-pipeline parity: LOOK/TALK presentation, exits, special legacy callbacks and scene-specific scripted sequences still require separate migration and outcome tests.


## Deployment policy: no preview workflow

- The established Leisure Suit Juan workflow does not use preview deployments as a normal development or approval stage.
- Do not create, request, rely on, or present PR/branch preview deployments as part of the project workflow. A preview created automatically by a hosting integration is an unwanted side effect, not a required validation step.
- Validate changes through source review, automated checks and the agreed production path. Verify the actual production deployment and smoke-test the affected flow before calling it live.
- This rule does not silently remove existing production safeguards: any separately documented explicit production approval remains in force until the user changes it.


### Shared LOOK and TALK runtime — 30 Dec 2026

- Production and Scene Lab route generic LOOK and TALK resolution through `js/scene/runtime-character-interaction.js`.
- The shared runtime owns ambient dialogue rotation, canonical speaker identity, LOOK/TALK portrait selection, generic authored TALK text/callback resolution and fallback responses.
- Hosts may supply explicit special-story handlers (José, Sergio, MariCarmen, Reyes), scene-specific LOOK side effects, actor choreography and presentation callbacks. These callbacks must not fork generic ambient resolution or change canonical dialogue content.
- Scene Lab uses the same `LSJDialogueData.ambient` entries as Production for generic LOOK/TALK. Editor-only previews remain separate from gameplay.
- Regression tests cover line rotation, portrait selection, actor callbacks, special-handler precedence and both-host wiring. This shared generic slice is not proof that all bespoke story interactions or presentation behaviour is identical.


## Universal patinete ride scale

- The mounted scooter ride animation uses one universal scale of **85% (0.85)** across departure, transit and arrival. It is independent of the source and destination scene.
- Do not expose a per-scene scooter ride scale control in Scene Lab or Interaction Manager, and do not store scooter ride scale in scene depth data.
- Juan's standing/walking scale and NPC scale remain separate scene-specific character depth settings.


## Inventory artwork registry and ZIP packaging — 30 Dec 2026

- Maintain a persistent inventory-art registry using the exact existing in-game item names. Never invent a new game item name or rename an existing item to fit an artwork filename.
- Canonical runtime inventory item names and current Production icon references in `index.html` include: `Lottery Ticket Coupon` → `assets/lottery-ticket-coupon.png`; `Brass key` → `assets/brass-key-inventory.png`; `Orange` → `assets/orange-inventory.png`; `Ring` → `assets/ring-inventory.png`; `Crowbar` → `assets/inventory/crowbar.png`; `Rope` → `assets/inventory/rope.png`; `Scissors` → `assets/inventory/scissors.png`; `Carving tool` → `assets/inventory/carving-tool.png`; `Patinete card` → `assets/characters/sergio/sergio-patinete-card.png`; `Ingredient note` → `assets/inventory/ingredient-note.png`; `Adjustable Wrench` → `assets/inventory/adjustable-wrench.png`; `Pliers` → `assets/inventory/pliers.png`; `Screwdriver` → `assets/inventory/screwdriver.png`; `Red Paint` → `assets/inventory/red-paint.png`; `Metal Bucket` → `assets/inventory/metal-bucket.png`; `Utility Rope` → `assets/inventory/utility-rope.png`; `Orange-blossom essence` → `assets/inventory/orange-blossom-essence.png`; `Aged wine vinegar` → `assets/inventory/aged-wine-vinegar.png`; `Coarse sea salt` → `assets/inventory/coarse-sea-salt.png`; `Honey` → `assets/inventory/honey.png`.
- The 30 Dec artwork delivery register additionally contains PNG filenames: `lottery-ticket-coupon.png`, `brass-key.png`, `orange.png`, `ring.png`, `crowbar.png`, `utility-rope.png`, `scissors.png`, `carving-tool.png`, `adjustable-wrench.png`, `pliers.png`, `screwdriver.png`, `ingredient-note.png`, `red-paint.png`, `metal-bucket.png`, `coarse-sea-salt.png`, `oregano.png`, `garlic.png`, `red-chilies.png`, `lime.png`, `lemon.png`, `hibiscus.png`, `parsley.png`. This delivery register is a record of package filenames, not a declaration that all these files are already installed in the live asset store. Do not silently substitute these filenames for the canonical runtime paths above.
- Further original artwork still required: orange-blossom essence, aged wine vinegar, honey and Patinete card. The Patinete card already has a canonical character-asset path; do not replace or duplicate it without checking the existing asset.
- Every inventory artwork ZIP must contain PNG files only, each at its correct canonical relative path under `assets/inventory/` (or its existing canonical asset folder when not an inventory icon). No README, preview, source sheet, or extra files. Preserve the directory structure in the ZIP so extraction lands directly in the correct game asset location.
- Before delivery, inspect the ZIP listing and verify every file path against this registry and the current GitHub `main` renderer mappings. A package is not ready if it uses the wrong folder, invented filenames, or non-PNG contents.
- Artwork standard remains purpose-made, high-detail, transparent PNG illustrations matched to the approved hand-painted game art. Never treat a sprite sheet, checkerboard preview, or SVG-to-PNG conversion as a finished individual inventory icon.


## Scene Lab hotspot editor separation — 30 Dec 2026

- Hotspot authoring is a separate Scene Lab tool and overlay, not part of the Avoid/collision or Exit editors.
- Hotspot geometry, identity, LOOK text and verbs are edited against the canonical scene hotspot definitions. Avoid polygons and scene exits remain untouched by hotspot editing.
- The first editor version supports selecting, creating, deleting, moving and resizing hotspot rectangles, editing basic text/verbs, and exporting the current scene's hotspot definitions as JSON. Export is a draft handoff; it does not itself write changes to canonical GitHub scene data or publish them to Production.
- Approach points, interaction actions, item actions, complex multi-region geometry and automated persistence remain outside this first version. Preserve these fields when integrating exported geometry into canonical scene data.


### Hotspot editor publishing integration — 30 Dec 2026

- Scene Lab's standalone Hotspot Editor edits the canonical `LSJSceneData` hotspot definitions for the selected scene. Its geometry, name, LOOK text and verbs are included in the existing **PUBLISH ALL SCENE CHANGES** request; JSON export is no longer the required handoff step.
- The Worker validates hotspot IDs, names, bounds, verbs and payload size, then stores the validated hotspot snapshot in the published gameplay scene record alongside exits, collision geometry, travel metadata and scaling.
- Production runtime reads published hotspot snapshots and rebuilds runtime hotspot adapters from the published canonical definitions. Scenes without a published hotspot snapshot continue to use GitHub canonical scene data.
- This integration is committed to GitHub `main`. The GitHub Pages interface and Cloudflare Worker are separate deployments. Pages deployment can publish the editor UI; the Worker code change still requires the approved `deploy-worker.yml` production deployment before the new hotspot publish API is available. Do not claim Worker deployment until its workflow succeeds.
- Browser QA is still required: edit a hotspot in Scene Lab, publish the scene, then verify the same hotspot geometry and interaction in Production. Confirm existing puzzle actions/itemActions remain intact through the round trip.


## Exit approach distance

- When Juan uses a walking exit, he should first move closer to the actual exit before the scene transition. The final approach target must be a walkable point just outside the exit bounds, with collision radius respected; do not place Juan inside a door, wall or gate polygon.
- Resolve a nearby walkable point around the exit and choose a reachable approach from Juan's current position. Only transition after the approach movement completes. If Juan is already close enough, transition without an unnecessary extra step.

## Scene-authored render layers and selective occlusion — 1 Jan 2027

- Scenes may define a `layering` object with an ordered `passes` array. Actor passes are depth-sorted by each actor's foot anchor; foreground passes redraw the authored background only inside their configured occlusion polygons.
- Actors may opt into a named `renderLayer`; otherwise they use the scene's `defaultActorLayer`. Juan and scene props use the scene's `playerLayer` and `propLayer`. All passes share the same logical 960×540 scene coordinate space.
- A foreground occlusion pass must be authored at the actual visible edge/shape of the foreground object. Do not add a separate actor clip to imitate the same edge: the background redraw itself must create the natural overlap and hide the lower body.
- Characters behind counters, desks, windowsills or other foreground structures belong in an earlier actor pass. Characters and the player on the camera side belong in a later actor pass. Actors within each pass remain sorted by footY.
- Scene Lab and Production must consume the same scene-layer definitions and shared actor runtime. Do not add scene-specific hardcoded draw-order branches in either host.
- Scenes without a `layering.passes` definition retain the existing default render path. New layered scenes require regression coverage for actor filtering, player placement, foreground order and Scene Lab/Production parity.

## Scene Lab mask editor and published occlusion data — 1 Jan 2027

- Scene Lab includes a visual polygon mask editor for foreground occlusion regions and actor-layer zones. Masks are authored in the canonical scene coordinate system (960×540).
- Edit vertices by dragging handles; add a vertex by selecting ADD EDGE POINT then clicking an edge; remove a vertex by selecting REMOVE POINT then clicking a handle. Polygon IDs can be renamed; polygons can be duplicated, deleted and reordered. Snap steps are 1, 2, 5 or 10 scene pixels. Zoom controls enlarge the canvas and the Scene Lab viewport scrollbars provide pan.
- Mask outlines and translucent fills are editor-only overlays. They must never be baked into the scene artwork or gameplay render.
- Mask and actor-layer data is included in the existing central PUBLISH ALL SCENE CHANGES snapshot, validated and stored by the Worker, read back for verification, and then consumed by Production from the published gameplay record.
- Keep the same scene definition and shared renderer in Scene Lab and Production. Do not introduce a separate editor-only mask data path.
- Polygon geometry is limited to 3–64 vertices within the 960×540 scene. IDs must be unique; actor layer zones require actorId and layerId. Keep at least three vertices when editing.
- Browser QA is still required for pointer editing at responsive canvas sizes, zoom/pan, save/read-back, and Scene Lab/Production parity before treating the editor as fully production-verified.


## Begoña NPC-013 animation production — 1 Jan 2027

- Begoña's approved standalone idle master is the source of truth for her identity, proportions, clothing, colour and rendering. The user approved using this master as a mirrored idle source; runtime mirroring is preferred over separately redrawing left/right idle masters.
- Her uploaded dedicated speaker portrait is wired separately at assets/characters/begona/portraits/begona-speaker-portrait.png. It is not an animation frame and must not be used as a body/idle substitute.
- Preserve the approved stylesheet and master identity. Do not redesign her face, body proportions, outfit or styling while producing animation. Preserve her high heels, nylon stockings, pronounced/full bust and apron/outfit details from the approved art.
- Apply the NPC asset standard and mandatory NPC animation production pipeline: verify exact source assets and paths; audit renderer/canvas and foot anchor; produce one proof frame; obtain user approval; only then batch the cycle; validate common canvas, planted feet, real RGBA alpha, clean edges, consistent lighting/scale; package image-only ZIP with exact assets paths; verify Upload Manager import, live asset URL and in-game result as separate gates.
- The agreed character source-detail target is approximately 180% of average rendered on-screen character height. This is a detail target, not a universal canvas size. Determine the registered canvas for each animation class from actual Begoña source and renderer measurements; do not blindly copy José or Juan dimensions.
- Do not invent animation timing, frame count, movement route or service beats. The next animation type and movement specifics must be established from the user's direction before batch production. The previously approved master remains a mirrored idle source until a multi-frame idle cycle is explicitly designed and approved.
- Keep Begoña's bar-front and beer-draft per-mask NPC ordering intact. Animation work must not alter any foreground mask geometry or actorOrder assignments. Scene Lab and Production must remain gameplay-identical.


## NPC placement in Scene Lab

- Scene Lab must provide an NPC Placer for every enabled NPC in the selected scene.
- NPC placement uses the sprite's foot anchor on the canonical 960×540 scene canvas. Dragging, numeric X/Y entry and facing selection must update the same canonical `character.spawn` definition.
- NPC Placer drag mode is opt-in and must not intercept normal gameplay clicks when disabled. Hidden NPCs remain selectable in the placer and can be temporarily shown for positioning.
- Placement drafts and published gameplay snapshots store only stable NPC ID, spawn x/y/facing and visibility. They must not overwrite sprite assets, scale, dialogue, interaction, roaming, collision or other character-authored data.
- Production must apply published placements by matching stable NPC IDs against canonical scene character definitions. Scene Lab and Production must render the same authored spawn and visibility.
- QA must verify select NPC → drag or enter coordinates → autosave → refresh Scene Lab → publish → read back live snapshot → reload Production. Check foot anchoring, facing, visibility, foreground occlusion and NPC scale.
