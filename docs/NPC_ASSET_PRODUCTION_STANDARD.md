# Leisure Suit Juan — NPC Asset Production Standard

**File:** `docs/NPC_ASSET_PRODUCTION_STANDARD.md`  
**Version:** 1.0  
**Status:** Project production rule  
**Applies to:** Every approved NPC, recurring or one-scene  
**Source of truth:** GitHub repository, branch `main`

## 1. Purpose and approval gate

An NPC Style Sheet is a design proposal and review artefact. It is not a game-ready asset package and does not by itself authorize full asset production.

### Staged style-sheet workflow

1. **Character brief:** the user describes the character in words. Treat that description as the authoritative design input. Ask a concise clarifying question only when a missing detail materially prevents a coherent first proposal. Do not assume the user will provide image references. If the user does provide images, use them as additional references, not as a prerequisite.
2. **Medium-resolution style sheet:** interpret the written brief and create one review sheet showing the requested character and the poses/views called for in the brief. The sheet is a visual proposal for feedback, not final game integration. Do not silently add story states, outfits, props or poses that the brief does not call for. The sheet is not a source from which production sprites may be cropped.
3. **Feedback and revision:** the user reviews the sheet and gives feedback. Revise the sheet and return a new review version. Repeat until the user is satisfied. Each version should be identifiable so feedback can be tied to the correct sheet.
4. **Explicit GO gate:** only the user's explicit “GO” (or an unmistakably equivalent instruction to start full production) starts the complete production procedure in this document. Approval or feedback on a style sheet alone does not trigger it.
5. **Full production:** after GO, produce the complete applicable asset package, individual transparent source frames, animations, variants, manifest and QA as defined below.

Do not create the full-resolution production package, additional unprovided poses, animation frames or implementation assets during the review-sheet stage. If the user asks for a new sheet, remain in the review stage.

Keep these statuses separate:
1. **Style-sheet review** — draft sheet created and awaiting feedback.
2. **Design approved** — the user explicitly accepts the character design.
3. **Full production authorized** — the user gives explicit GO.
4. **Asset production complete** — all required source images and animation frames have been created and checked.
5. **Game-ready** — assets have been integrated or are integration-ready, with technical checks completed.
6. **In-game approved** — the user has visually approved the character in the actual game.

Never promote a character to a later status without the relevant evidence and approval.

## 2. Source of truth and visual matching

Before producing a character:

- Read this standard, `docs/PRODUCTION_RULEBOOK.md`, `docs/CHAT_HANDOFF.md` and the relevant NPC record.
- Inspect the current Juan production assets and the actual code that renders them.
- Use Juan as the scale, canvas, rendering and integration reference.
- Match the approved late-1990s illustrated adventure-game direction in the Production Rulebook. Do not silently substitute a different art style.
- Treat character reference sheets as design references only. Never crop miniature examples out of a reference sheet and pass them off as final production sprites.

The current Juan production references recorded in the handoff are:

| Asset class | Juan reference | Canvas |
|---|---|---:|
| Full-body front idle | `assets/juan-idle-front.png` | 360 × 540 px |
| Side-view walking animation | `assets/miami_walk_cycle_1-2-8-5-8-2_uncropped.gif` | 360 × 460 px, 6 frames |
| Speaker portrait | `assets/juan-speaker-portrait.png` | 225 × 145 px |

These are **asset-class references**, not a claim that every pose uses one universal canvas. Confirm the current file dimensions and renderer behaviour before production. If a newer user-approved Juan master supersedes one of these references, update this document and record the change in the handoff.

Do not infer production sprite dimensions from the dimensions of a presentation sheet. A 1536 × 1024 character sheet is a review layout, not a game sprite.

### New Juan master reference set (19 December 2026)

The user supplied and confirmed a new Juan reference set without sunglasses. This set is the current visual reference for Juan's **front idle pose and side-view walk cycle only**. It does not contain the remaining poses, directions, idle animation, talk frames, portraits or interaction assets; those still need to be produced.

| Reference file | Canvas | Technical observations |
|---|---:|---|
| `juan-idle-front.png` | 295 × 816 px | RGBA; non-empty alpha bounds (8, 8)–(287, 808); front-facing full-body idle reference |
| `juan-walk-01.png` … `juan-walk-06.png` | Variable width 187–228 × 498–502 px | Six individual RGBA PNG frames; alpha bounds start at x=8, y=8; bottom bounds y=490–494 |
| `juan-walk.gif` | 224 × 502 px | Six frames, 180 ms/frame, infinite loop; palette GIF with transparency |

**Calibration and integration rules:**
- Use these supplied images as the visual identity, outfit, proportion and pose references for future Juan production. Juan is shown without sunglasses in this new reference set.
- The six walk PNGs have inconsistent canvas widths and small height differences. Before treating them as a production-ready animation set, normalize them onto one common transparent canvas while preserving the original pixels, foot contact baseline and frame alignment. Do not stretch individual frames.
- The idle image is 295 × 816 px and is not directly compatible with the current Scene Lab idle renderer, which uses a 460-unit target height and splits the source at y=260 using the former 540px reference proportions. Do not replace the live idle asset or change the renderer until a correct mapping/crop and scale have been verified.
- The current repository runtime assets remain separate from this newly supplied reference package. This review does not replace, overwrite or publish any existing game asset.
- Use the new set to calibrate future Juan/NPC visual scale and style, but confirm each asset class against its consuming renderer before locking production canvas dimensions.
- This reference package covers only front idle and side walking. Do not infer that any other Juan pose, direction or animation has been approved or supplied.

### 2.1 Reproducible Juan calibration profile

This profile is the repeatable baseline for Juan and future NPCs. It records source-reference measurements separately from normalized production canvases. The supplied source files are visual masters; normalized outputs are derived files and must never overwrite them.

**Juan reference source measurements (ZIP inspected 19 Dec 2026):**

| Source | Source canvas | Non-transparent bounds (x1,y1)–(x2,y2), exclusive end |
|---|---:|---:|
| Front idle | 295 × 816 | (8, 8)–(287, 808) |
| Walk 01 | 224 × 502 | (8, 8)–(216, 494) |
| Walk 02 | 199 × 501 | (8, 8)–(191, 493) |
| Walk 03 | 223 × 498 | (8, 8)–(215, 490) |
| Walk 04 | 196 × 498 | (8, 8)–(188, 490) |
| Walk 05 | 228 × 499 | (8, 8)–(220, 491) |
| Walk 06 | 187 × 498 | (8, 8)–(179, 490) |

**Normalized canvas profile v1:**

| Asset class | Canvas | Alignment |
|---|---:|---|
| Front idle master output | 320 × 832 px | Preserve source pixels at 1:1; horizontal centre; place alpha bottom at y=823 (8 px bottom margin) |
| Side walk frames | 256 × 512 px | Preserve source pixels at 1:1; horizontal centre by alpha bounds; align alpha bottom at y=503 (8 px bottom margin) |

Why these values: the walk canvas accommodates the widest supplied frame (208 px visible) with at least 24 px side clearance, plus the full 486 px visible height and 8 px lower margin. The idle canvas accommodates the 279 × 800 px visible front pose at native resolution with balanced side padding and 8 px lower margin. These are source-resolution canvases, not on-screen pixel sizes.

**Deterministic normalization procedure:**
1. Read each source PNG as RGBA. Never use the GIF as the source for individual production frames when separate PNGs exist.
2. Compute the alpha bounding box using pixels with alpha greater than zero. Record source dimensions and bounds in the manifest.
3. Create a transparent RGBA canvas using the registered dimensions above.
4. Copy source pixels at 1:1 scale. Do not resize, resample, sharpen, recolour, erase or regenerate any pixels.
5. For walk frames, place the alpha bounding-box centre on the canvas horizontal centre and place the alpha bounding-box bottom at y=503. This is a first-pass mechanical registration; inspect actual planted-foot contact in the animation before approval. If a frame's planted foot does not coincide with the common ground line, correct its translation using a documented per-frame offset, never scaling.
6. For the idle master, centre the alpha bounding box horizontally and place its bottom at y=823.
7. Save as PNG RGBA. Re-open every output and verify exact canvas dimensions, alpha channel, non-empty bounds, no clipping and unchanged source pixel content within the translated source rectangle.
8. Build the preview GIF only from the normalized approved PNGs, in order 01–06, 180 ms/frame, infinite loop. Keep the six PNGs as the authoritative source frames.
9. Generate a contact sheet for human review, clearly labelled as a preview only. Never use the contact sheet as a game sprite.

**Registration QA:** compare all six walk frames as an overlay/contact sheet at native scale. Check planted shoe contact, body height, head position, left/right clearance and loop seam. The alpha-bottom alignment is only a deterministic starting rule because the lowest opaque pixel may belong to a lifted shoe. Human review of the actual support foot is mandatory before calling the walk cycle approved.

**Renderer calibration:** use the normalized idle master as a full image, not the legacy two-part crop. The current Scene Lab code splits the old idle source at y=260 and draws it in two sections; that logic is not valid for this 295 × 816 source. Any future renderer change must be tested separately and must preserve the existing working walk implementation. Do not replace runtime assets as part of this calibration document update.

**Reuse for every NPC:** assign the same process, but do not blindly copy Juan's exact canvas dimensions to every character. First record that NPC's approved reference measurements, then choose a fixed asset-class canvas large enough for the approved silhouette and required movement clearance. Once registered, every frame in that NPC animation uses the exact same canvas and alignment rules. Record any deliberate exception and reason in that NPC's manifest. Keep on-screen scale controlled by the scene depth curve, not by resizing source frames to imitate perspective.

## 3. Canvas, scale and image requirements

For every individual pose or frame:

- Use the exact canvas dimensions defined for its asset class before rendering.
- Keep canvas dimensions identical across frames in the same animation.
- Use transparent PNG with a real alpha channel for individual static sprites and frames.
- Keep the character fully inside the canvas; do not crop hair, hands, shoes or other body parts.
- Keep the feet baseline, body scale, camera angle and proportions consistent across frames of the same view.
- Preserve sufficient transparent padding for movement and outfit details without changing the registered canvas size.
- Do not stretch assets non-uniformly to force a match.
- Do not use checkerboard pixels as transparency; checkerboard is preview-only.
- Do not bake backgrounds, labels, frame numbers, borders, shadows belonging to the scene, UI or captions into production sprites.
- Preserve the approved palette, lighting, line treatment and material rendering.
- Deliver lossless source PNGs. Animated preview formats may be supplied in addition to, never instead of, the individual source frames.

Before rendering a new asset class, inspect Juan's current asset and its consuming code. If no approved dimension exists for that class, define and record one before generating the production batch. Do not guess.

## 4. Required NPC production package

Create only the assets relevant to the character's role, but the following baseline package is mandatory unless the user explicitly waives an item.

### 4.1 Character identity and reference

- Approved character master / style sheet.
- Full-body front, side and back reference views.
- Consistent hair, face, body proportions, clothing, accessories and footwear.
- Colour and material reference.
- Outfit/state reference for every approved appearance state.
- Character-specific notes for silhouette, scale and scene depth.

### 4.2 Static full-body poses

Create separate transparent PNGs for applicable poses:

- Front idle / standing.
- Three-quarter idle.
- Side idle facing left.
- Side idle facing right.
- Back idle.
- Character-specific reaction / gesture poses.
- Required seated, leaning or working poses.
- Any story-critical pose.

Do not deliver only a combined sheet. Every pose must exist as an individual file at its registered canvas dimensions.

### 4.3 Walking animations

Produce directional cycles required by the game:

- Walk right.
- Walk left.
- Walk up / away.
- Walk down / toward camera.

Use a minimum of six frames per direction; use eight or more when needed for a clean, readable cycle. Do not fabricate directions that are not needed by the character's scene or movement system; document any omitted direction and why.

For each cycle deliver:

1. Every frame as a separate transparent PNG.
2. A combined sprite strip or sheet made from those exact approved frames.
3. A preview animation (GIF or equivalent) for review.
4. Frame order, timing and loop notes in the manifest.

Frames must maintain identical canvas dimensions, a stable foot baseline, consistent character scale and smooth alternating movement. Check the loop seam and ensure clothing, hair, accessories and facial identity remain stable.

### 4.4 Idle animation

Where the NPC is shown in a scene long enough to need animation, produce individual frames for a subtle idle loop, normally 4–8 frames:

- Breathing / body movement.
- Blink.
- Small weight shift or character-specific movement.

Deliver individual transparent PNG frames, a combined sheet and a preview loop. A frozen first frame is a temporary prototype fallback, not a completed idle animation.

### 4.5 Talking animation

Produce the required individual transparent frames, normally at least:

- Mouth closed / resting.
- Mouth open / speaking.
- One alternate speaking or gesture pose where appropriate.

Deliver separate frames and a combined preview. Facial movement must preserve the approved identity.

### 4.6 Facial expression and dialogue portraits

Create separate, consistently framed portrait PNGs for applicable expressions:

- Neutral.
- Friendly.
- Happy / amused.
- Surprised.
- Curious.
- Doubtful / thinking.
- Angry.
- Sad / concerned.
- Character-specific expressions, including flirtatious expressions only where appropriate to the character.

Recurring NPCs require a dedicated speaker portrait matching the actual in-game speaker panel. Use Juan's 225 × 145 px portrait as the current panel reference, after checking the live renderer and crop behaviour. Do not distort aspect ratio or use a scene-background crop as a final portrait.

A facial expression sheet is useful for review, but it does not replace the individual portrait files.

### 4.7 Interactions and special actions

Create individual poses or frame sequences for interactions actually used by the story, for example:

- Sitting down / standing up.
- Drinking or eating.
- Holding, receiving or handing over an object.
- Pointing, waving or gesturing.
- Laughing or reacting.
- Leaning on a counter or table.
- Opening or using a relevant object.
- Story-specific actions and puzzle animations.

Each sequence must include separate frame PNGs, a combined preview and timing notes where animated.

### 4.8 Outfit and state variants

If the character has multiple outfit or story states, each state must be produced as a coherent asset set, not just as one alternate illustration.

For each required state, assess and create the applicable:

- Static poses.
- Walking frames in required directions.
- Idle frames.
- Talking frames.
- Facial portraits.
- Interaction frames.

Keep the character recognisable across states. Record the story trigger and transition conditions in the NPC record; do not invent gameplay conditions during art production.

## 5. Project-wide character continuity rules

- Every female NPC wears nylons in every outfit and every applicable appearance state. This is a project-wide visual rule.
- Character age and adult status must be explicit in the NPC record whenever flirtatious, romantic or sexualised presentation is involved.
- Maintain consistent proportions, facial identity, hair, accessories and rendering across all poses and states.
- Match the character's apparent size to Juan and the scene's perspective scale model. The scene's depth curve controls on-screen scale; do not bake arbitrary perspective scaling into source frames.
- Keep feet and footwear visible in full-body poses unless the pose deliberately hides them.
- Outfit transitions must be represented by approved, clearly separated states. Do not blend or improvise states between frames.

## 6. Naming and folder structure

Use a dedicated folder per NPC and descriptive, stable filenames. Example:

```text
assets/characters/clara/
  reference/
    clara-character-master.png
    clara-turnaround.png
  portraits/
    clara-portrait-neutral.png
    clara-portrait-happy.png
    clara-portrait-surprised.png
  idle/
    front/clara-idle-front-01.png
    front/clara-idle-front-02.png
    clara-idle-front-sheet.png
    clara-idle-preview.gif
  walk/
    right/clara-walk-right-01.png
    right/clara-walk-right-02.png
    clara-walk-right-sheet.png
    clara-walk-right-preview.gif
    left/
    up/
    down/
  talk/
    clara-talk-01.png
    clara-talk-02.png
    clara-talk-sheet.png
  interactions/
    [action-name]/
  states/
    state-01/
    state-02/
  manifest.json
```

Only create folders for assets actually required. Never overwrite an approved source asset with a new render without explicit instruction.

## 7. Manifest and technical metadata

Each NPC folder must contain a `manifest.json` listing:

- NPC ID and name.
- Design approval status and approval date.
- Asset filename and relative path.
- Asset category, pose, direction and outfit/state.
- Pixel width and height.
- Image format and alpha/transparency status.
- Animation frame count, frame order, frame duration and loop setting where relevant.
- Source/master reference and version.
- Production and QA status.

Do not mark an asset as transparent until its alpha channel has been checked. Do not mark an animation as complete until every frame has been inspected.

## 8. QA and acceptance checklist

### Per-file QA
- [ ] Correct registered canvas dimensions.
- [ ] Correct PNG format and real alpha channel.
- [ ] No unintended crop or clipping.
- [ ] Correct palette, style and rendering.
- [ ] Correct character identity and outfit.
- [ ] Correct foot baseline and alignment.
- [ ] No labels, borders or checkerboard baked into the image.

### Animation QA
- [ ] All required frames exist separately.
- [ ] Frame dimensions match.
- [ ] Frame order and timing recorded.
- [ ] Movement is coherent and loop seam is clean.
- [ ] No flickering identity, clothing or accessories.
- [ ] Combined sheet is made from the individual source frames.
- [ ] Preview animation matches the source frames.

### Game-readiness QA
- [ ] Paths and manifest verified.
- [ ] Assets load in the existing game architecture.
- [ ] Character scale and foot placement checked at relevant scene depths.
- [ ] Portrait and dialogue speaker switching checked where applicable.
- [ ] Desktop and mobile presentation checked where relevant.
- [ ] No regression to Juan or previously approved characters.
- [ ] User has reviewed the in-game result before it is marked visually approved.

## 9. Delivery and approval report

For every approved NPC, report:

- Which asset categories were produced.
- Exact canvas dimensions for each category.
- Frame counts and animation timing.
- Which files passed technical checks.
- Which items are intentionally omitted and why.
- What is integrated, what remains integration-ready and what has been tested.
- Any remaining visual approval required from the user.

Never call a character “complete” based only on a presentation sheet or a successful image-generation response.

## 10. Trigger rule

The phrase **“Akkoord op deze NPC”**, or an unambiguous equivalent, triggers this complete procedure automatically.

The user does not need to repeat the asset checklist. Start with the approved character master, establish/verify the exact canvas dimensions against Juan and the current renderer, then produce and QA the complete applicable asset package.

A style-sheet approval is not permission to change unrelated game code, replace Juan's approved assets, publish a deployment or alter story canon. Those actions retain their own approval requirements.


## 8. Production quality gate: clean alpha, native detail and frame integrity

This section is mandatory for every NPC production package and supplements the existing canvas, animation and QA rules.

### 8.1 Source and rendering fidelity
- Inspect the original source files and the current game renderer before creating replacement assets.
- Preserve the approved character design. Improve rendering quality without changing identity, age, silhouette, body proportions, facial features, outfit, accessories or established story states.
- Match the project's approved late-1990s illustrated adventure-game rendering direction and calibrate against the current Juan production assets. Do not substitute generic pixel art, photorealism, vector art or a materially different illustration style.
- Do not describe an enlarged or sharpened low-resolution source as native high resolution. If source detail is insufficient, create a faithful new production rendering from the approved design reference and clearly record that it is a re-render, not a restoration of missing original pixels.
- Never use a contact sheet, presentation sheet or generated multi-frame board as a source to crop production frames from.

### 8.2 Alpha and edge quality
- Every production sprite must be an RGBA PNG with genuine transparency outside the character.
- No baked white, grey, coloured or scene-coloured matte may remain around the silhouette.
- No checkerboard, presentation background, glow, drop shadow or halo may be baked into the transparent region. Character-intrinsic effects (for example cigar smoke) are allowed only when part of the approved design and must themselves have clean alpha.
- Inspect RGB values along semi-transparent and boundary pixels against both light and dark test backgrounds. Remove matte contamination without erasing legitimate highlights, pale clothing, skin highlights or fine accessories.
- Prefer clean anti-aliased alpha edges where consistent with the approved art treatment. Do not force binary transparency if it creates visible jagged edges.
- Alpha QA must include a light-background preview and a dark-background preview at native size and intended in-game scale.

### 8.3 Frame-by-frame production integrity
- Generate and deliver every frame as an independent PNG at the registered canvas size. A sprite sheet or contact sheet is preview-only.
- Maintain exact identity, outfit, accessories, body proportions, camera angle, lighting direction, outline treatment and relative scale across all frames.
- For walk cycles, verify planted-foot contact, alternating gait, body bob, frame registration and loop seam. Do not accept duplicated or near-identical frames as a substitute for meaningful motion.
- For idle and talk cycles, motion must be subtle and coherent. Keep mouth movement and gestures consistent with the approved face and body.
- Re-open and inspect every exported frame. Verify dimensions, RGBA mode, alpha bounds, no clipping, no accidental background pixels and stable alignment.
- Produce a manifest listing every frame filename, dimensions, animation group, frame order, duration, loop behaviour and QA status.

### 8.4 Approval and integration gates
1. Inspect source assets and record their dimensions, alpha mode and visible bounds.
2. Produce one representative full-resolution frame for visual approval before rendering the complete batch when a substantial quality re-render is required.
3. After approval, create the full set of individual frames and variants required by the approved brief.
4. Run frame, alpha, registration and visual consistency QA.
5. Keep original assets untouched. Store replacements in a separate versioned production folder until approved.
6. Integrate only after the complete asset package passes QA; then test at actual game scale and against both light and dark scene regions.
7. Do not call assets game-ready or in-game approved until the relevant technical checks and user visual approval have occurred.

### 8.5 Sergio as the first quality-control case
Sergio's existing ZIP package is a legacy source set containing 13 PNG frames (3 idle, 4 talk and 6 walk). Its low-resolution source frames and baked light edge contamination are the motivating example for this quality gate. Treat the approved Sergio stylesheet in the Library as the character-design authority; the ZIP is an existing animation/source package, not permission to redesign him.

For Sergio's re-production:
- Preserve his approved identity, heavyset build, face, moustache/goatee, cigar, jewellery and the five approved outfit states recorded in the NPC Bible. Do not invent new outfits or states.
- Re-render from the approved stylesheet rather than merely enlarging the legacy PNGs.
- Treat the first full-body idle frame as the representative quality approval frame.
- After that frame is approved, produce the complete applicable animation set as separate transparent PNGs, not a single combined sheet.
- Do not replace the live Sergio assets until all required frames, alpha checks, manifest and in-game scale QA are complete.


## 8.6 Source-locked animation: never invent a second version of the character

This rule was added after the José walk-cycle review on 27 December 2026.

- The approved master image is the identity authority. A generated walk frame that merely resembles the character is not acceptable if the face, head shape, expression, body build, proportions, outfit details or accessories drift.
- Do not generate a fresh character from a text description and call it an animation of the approved master. Text prompts alone do not lock identity.
- Use the actual approved master image as the visual source/reference for image-to-image animation work. The task is to change pose and limb placement, not redesign or reinterpret the character.
- If the image tool cannot reliably preserve the exact character identity while changing the pose, stop. Do not deliver a plausible substitute. Use a controlled manual pose/paint-over workflow or ask for a suitable layered source.
- Keep the approved idle master byte-for-byte unchanged. It may be used as the first and final animation pose when the user requests that, but do not synthesize or regenerate those endpoint frames.
- Before producing a full cycle, create one representative walking pose and compare it side-by-side with the approved master at the same display height. Check face, hairline, facial hair, expression, silhouette, build, uniform cut, badges, pocket placement, belt, trousers, shoes and accessories.
- The user must approve this identity-match frame before the remaining cycle is produced.
- Only after identity approval should the complete walk cycle be created as individual RGBA PNG frames on one registered canvas, with planted-foot alignment and a manifest.
- A generated sprite sheet is for review only. Never crop a multi-character reinterpretation or a presentation sheet into game assets.
- If a review reveals identity drift, reject the entire set, do not integrate it, and record the reason. Do not attempt to conceal the mismatch by resizing or mirroring.

### José case note — 27 December 2026

The first generated walk set was rejected by the user because it depicted a different man from the approved José master. The mismatch was clear when the full-body idle master and walk frame were compared side-by-side: face, expression, head shape and body proportions had changed. A subsequent text-prompted walk sheet also cannot be considered source-locked merely because it repeats José's description. The approved master must be used directly as the image reference for every pose-generation/editing step. No walk frames are approved or integrated yet.


## 8.7 Locked-head compositing for animation

When a character's approved front/three-quarter idle head is the strongest identity reference, preserve that exact head artwork instead of asking image generation to redraw it in every body pose.

- Treat the approved idle head as a reusable, unmodified visual layer. Do not regenerate, repaint or stylize the face between animation frames.
- Produce or prepare the animated body poses as a separate layer. The body layer must include a clean neck/shoulder transition area suitable for receiving the approved head.
- Register the head to the body using a documented neck/shoulder anchor. Keep head scale, angle and placement consistent across the cycle unless a deliberate head movement is specifically required.
- Composite the exact approved head layer over each animated body frame in the shared character rendering path, using the same transform and anchor rules in the game and Scene Lab.
- Keep the original complete idle master as the idle pose. Do not replace or destructively split it. Store any extracted head layer as a separate derived asset with provenance and alpha QA.
- Check the seam at the collar, neck, hairline and shoulders on every frame. The composite must not show a cut-out edge, double collar, floating head, inconsistent neck width or lighting mismatch.
- If the body animation requires a different camera angle or head orientation that the approved head cannot support, do not force the composite. Produce a separately approved head view or use a source-referenced full-pose workflow.
- This is a preferred identity-preservation technique for suitable characters, not a universal requirement. Use it only when the idle head angle and body animation camera angle are compatible.

For José, investigate a locked-head composite first: preserve the approved idle head exactly, animate the body separately, then test one composite frame for visual approval before building the full walk cycle. No such composite has yet been produced or integrated.


## 9. Repeatable animation production pipeline

The operational, gate-by-gate procedure for all NPC animation work is maintained in `docs/NPC_ANIMATION_PRODUCTION_PIPELINE.md`. Follow it for every animation set, including source verification, renderer calibration, one-frame visual proof, explicit user approval, batch production, frame QA, manifest and integration. The pipeline is mandatory and supplements the identity and locked-head rules above; it does not relax them.

## 10. Image-only ZIP delivery standard

**Mandatory user rule:** every ZIP created for delivery of game artwork or image assets must contain images only. This is a hard packaging rule, not a preference.

### ZIP contents

- Include only the actual image files intended for the game, normally individual transparent PNGs.
- Do not include `README.txt`, `*.txt`, `*.md`, `*.json`, manifests, metadata files, instructions, contact sheets in text form, source code, scripts, or any other non-image file.
- Do not add a wrapper folder such as `Jose_Walk_Animation_v01/`. Store each image under its exact project-relative path, for example `assets/characters/jose/walk/right/jose-walk-right-01.png`.
- Do not add preview GIFs, sprite sheets, contact sheets or reference images unless they are explicitly requested as image deliverables. If included, they must still be image files and must have an approved destination. The default game-ready frame package contains only the individual production PNGs.
- Never rename, flatten or otherwise alter the approved project-relative asset paths just to make the ZIP look tidy.

### Creation procedure

1. Select only the final, approved image files for this delivery. Exclude drafts, rejected frames, temporary renders and unrelated artwork.
2. Build the ZIP using the exact project-relative paths beginning with `assets/`.
3. Before delivery, reopen the finished ZIP and enumerate every archive member.
4. Validate that every file member has an image extension from the approved set (`.png`, `.jpg`, `.jpeg`, `.webp`, or `.gif`). For character production assets, use PNG unless another image format was explicitly approved.
5. Reject and rebuild the ZIP if even one non-image file is present. Do not rely on the filename or on the packaging script's intent; inspect the actual archive contents.
6. Verify the expected image count, filenames, directory paths, image dimensions and alpha channel where transparency is required. Confirm that each PNG can be opened and has a non-empty image payload.
7. Reopen the rebuilt ZIP and repeat the image-only check before sharing it with the user.

### Delivery and reporting

- A direct download link in this chat is an approved delivery method. Dropbox may be used when useful, but is not mandatory.
- Preserve the exact `assets/...` paths inside the archive so the Production Upload Manager can place the files at their intended destinations.
- State the exact image count and confirm that the archive was inspected and contains images only.
- Never claim the images are in the game's asset store or runtime merely because the ZIP was created or downloaded. Upload Manager import, asset URL verification, runtime wiring and in-game QA remain separate checkpoints.
- If the user asks for an image-only ZIP, interpret that literally: no README, TXT, JSON, manifest, notes or other non-image files.
