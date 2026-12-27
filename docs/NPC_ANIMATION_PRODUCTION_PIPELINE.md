# NPC Animation Production Pipeline

**Version:** 1.0  
**Status:** Production workflow  
**Applies to:** Every NPC animation set in Leisure Suit Juan  
**Owner/source of truth:** GitHub `main`  
**Related standard:** `docs/NPC_ASSET_PRODUCTION_STANDARD.md`

This document turns the identity and asset rules into one repeatable, evidence-based production sequence. It is designed to prevent expensive full-cycle rework and to make every NPC animation package auditable.

## Non-negotiable principle

**One approved source character, one representative proof frame, explicit approval, then batch production.**

A stylesheet is not a sprite source. A text description is not an identity lock. A technically valid PNG is not automatically an approved animation frame. Never skip a gate because a previous NPC passed it.

## 1. Intake and source lock

Create one production record per character and animation set.

Record:
- Character ID and display name.
- Requested animation(s), direction(s), and frame count.
- Approved design/master asset filename and exact source location.
- Master version, dimensions, format, colour mode and alpha mode.
- Any approved alternate views or expressions.
- Renderer/consumer and current on-screen scale.
- Known constraints: outfit state, props, accessories, foot anchor, camera angle, lighting and palette.
- Approval evidence and date.

**Gate A: source asset verified.** Open the actual master file and inspect it. Record its dimensions and alpha bounds. Confirm it is the user's approved master, not a candidate sheet or a lookalike. If the file cannot be found or its approval status is uncertain, stop and request the exact asset. Never substitute another character or infer the master from a text description.

Keep the master immutable. Derived crops, masks and normalized copies get new filenames and provenance records. Never overwrite the source.

## 2. Technical calibration

Before drawing or generating poses:
1. Inspect the current game and Scene Lab renderers that consume this character.
2. Confirm source canvas, displayed height/scale, foot baseline, facing direction and clipping rules from current code.
3. Record the intended production canvas and registration anchors.
4. Confirm transparency and colour/pixel treatment required by the consuming renderer.
5. Define a stable naming convention before creating files.

Do not copy dimensions from a presentation sheet. Do not normalize by stretching. Preserve source pixels unless a documented, approved transformation is required.

**Gate B: calibration recorded.** No pose production until the canvas, anchors and target renderer are known.

## 3. Choose the identity-preservation method

Use the least destructive method that preserves the approved character:

1. **Locked-head composite:** preferred when the approved idle head angle is compatible with the animation camera. Keep the approved head pixels unchanged; animate the body separately.
2. **Source-referenced full-pose edit:** use when head and body pose must move together but the tool can reliably preserve the actual master identity.
3. **Manual/layered pose work:** use when image generation cannot preserve identity or when the angle requires controlled drawing.

Do not force a front-facing head onto a side-view body. Do not hide mismatches with scaling, mirroring, blur or repainting. If the method cannot preserve identity, stop and change method.

## 4. Build the single-frame proof

Create exactly one representative pose before producing a cycle. Choose a pose that exposes the hardest production risks, normally a clear mid-stride or contact pose rather than a near-identical idle frame.

For a locked-head test:
1. Derive a head crop/mask from the approved master. Record its source rectangle and extraction method.
2. Verify that the derived head is faithful to the source and has clean alpha. Keep the complete master untouched.
3. Prepare one body-only pose with a clean neck/collar receiving area.
4. Register the head to the body using documented neck/shoulder anchors.
5. Composite the head and body without altering the approved head pixels.
6. Save the head layer, body-only test, composite and a provenance note as separate files.

The proof must be a **visual review package**, not just a renderer unit test. It contains:
- Approved full-body master, unmodified.
- Extracted head crop on transparency, at native resolution.
- Body-only representative pose.
- Final composite on a checkerboard/neutral background.
- A 2× or 4× seam detail showing hairline, neck, collar and shoulders.
- A same-height side-by-side comparison of the master and composite.
- A short note with canvas size, source crop, anchors and any known limitations.

Use clear labels. Do not put labels, grids or checkerboard pixels inside production PNGs. Keep review layouts separate from game assets.

**Gate C: visual proof approved.** The user must explicitly approve the identity, pose, seam, scale and overall style. A passing code test is supporting evidence only; it is not visual approval. If rejected, record the reason, revise only the proof, and repeat Gate C.

## 5. Batch production

Only after Gate C:
1. Lock the approved proof composite and its registration values as the animation reference.
2. Produce the remaining required poses as separate transparent RGBA PNGs.
3. Reuse the locked head layer and exact anchor transform where the chosen method allows it.
4. Keep camera angle, head scale, body proportions, outfit details, palette, lighting and foot baseline consistent.
5. Do not generate a complete sheet and crop it into final assets.
6. Do not silently add poses, outfit states, props or directions not requested.
7. Preserve the approved master as the designated idle frame unless the user approves a different idle treatment.

If a frame needs a different head angle, stop and request/produce a separately approved view. Do not distort the locked head to fit.

## 6. Frame and animation QA

Check every frame individually and as a sequence.

### Identity and drawing
- Face, hairline, facial hair, expression and head shape match the approved master.
- Body build, proportions and silhouette remain consistent.
- Outfit cut, seams, badges, pockets, buttons, belt, trousers, shoes and accessories remain correct.
- No new or missing design details.
- No doubled collar, floating head, neck seam, cut-out fringe or halo.

### Technical integrity
- PNG, RGBA, transparent background.
- Correct common canvas dimensions.
- No clipping or accidental opaque background.
- No unintended resampling, colour shifts or edge contamination.
- Documented source and derived-file provenance.
- Feet contact the same ground baseline; no floating or sliding.
- Correct facing direction and frame order.
- Loop seam is smooth and timing is recorded.

### Runtime
- Preview at the actual game display scale.
- Confirm anchor, depth scaling, clipping and shared renderer parity.
- Verify in both Scene Lab and playable runtime where both consume the asset.
- Keep the existing live asset unchanged until the replacement passes QA and the user authorizes integration.

**Gate D: asset package passes QA.** Technical checks and visual sequence review must both pass.

## 7. Package, manifest and integration

Deliver:
- Individual production PNG frames.
- Immutable approved master reference.
- Derived head layer/mask if used.
- Body-only source frames if used.
- Preview GIF or video for motion review.
- Contact sheet for review only.
- Manifest and QA report.
- Integration mapping to the consuming renderer.

Suggested naming:
```
assets/characters/<character-id>/<animation>/
  master/
    <character-id>-idle-master.png
  derived/
    <character-id>-head-lock-v01.png
  source/
    <character-id>-walk-body-01.png
  frames/
    <character-id>-walk-01.png
    <character-id>-walk-02.png
  review/
    <character-id>-walk-proof-v01.png
    <character-id>-walk-contact-v01.png
    <character-id>-walk-preview-v01.gif
  manifest.json
```

Adapt paths to the repository's existing asset conventions; do not move or rename live assets without need and approval.

Minimum manifest fields:
- character_id, animation_id, version, status
- master_source_path, master_source_sha256, master_dimensions
- derived_assets and their source provenance
- frame filenames, order, dimensions, alpha bounds
- canvas dimensions, frame duration and loop setting
- facing, foot baseline and registration anchors
- renderer/consumer and displayed scale
- QA results, rejected-frame notes and approval references

**Gate E: integration approved.** Only replace or publish live assets after explicit authorization. Record commit, deployment and in-game visual approval separately.

## 8. Required status vocabulary

Use these statuses consistently:
1. `SOURCE_NEEDED`
2. `SOURCE_VERIFIED`
3. `CALIBRATED`
4. `PROOF_IN_PROGRESS`
5. `PROOF_AWAITING_APPROVAL`
6. `PROOF_APPROVED`
7. `BATCH_IN_PROGRESS`
8. `QA_FAILED` or `QA_PASSED`
9. `INTEGRATION_READY`
10. `INTEGRATED`
11. `IN_GAME_APPROVED`

Never use “done” as a substitute for a specific status. Record why a gate failed and what must change before retrying.

## 9. Reusable production record

Copy this block for each NPC animation:

```yaml
character_id:
character_name:
animation_id:
requested_direction:
requested_frame_count:
approved_master_path:
approved_master_version:
master_dimensions:
master_sha256:
source_status: SOURCE_NEEDED
renderer_consumer:
display_scale:
production_canvas:
foot_baseline:
head_method: locked-head | source-referenced | manual-layered
head_source_rect:
neck_anchor:
shoulder_anchor:
proof_asset_paths: []
proof_status: PROOF_IN_PROGRESS
user_approval_reference:
batch_status:
frame_paths: []
preview_path:
manifest_path:
qa_status:
integration_commit:
deployment_status:
in_game_approval:
notes: []
```

## 10. Binary asset delivery is mandatory for every NPC

Creating a ZIP or giving the user a sandbox link is only local artifact delivery. It does not place files in the game asset folder. Follow the project-wide route in `docs/UPLOAD_MANAGER.md`:

1. Validate the asset-only package and canonical `assets/...` paths.
2. Upload the package to Dropbox `/Leisure Suit Juan/Deliverables/` using the connected Dropbox upload action.
3. Confirm Dropbox returned a completed file record and report its exact path.
4. Have the user import it through the Production Upload Manager at `https://leisure-suit-juan.hilgerssidney.workers.dev/__updates`, inspect the destination list and explicitly apply it.
5. Verify the per-file import result, then fetch/check the resulting production asset URL.
6. Only after asset availability is confirmed, configure the GitHub runtime mapping, test, deploy and perform in-game visual QA.

Record the separate statuses `PACKAGE_CREATED`, `DROPBOX_DELIVERED`, `UPLOAD_MANAGER_IMPORTED`, `ASSET_URL_VERIFIED`, and `IN_GAME_QA_PASSED`. Never describe one stage as another. Never leave the user with only a sandbox ZIP when the documented Dropbox handoff is available. If Dropbox upload cannot be performed, state the blocker and do not imply the package is in Deliverables or the game.

## 11. Current case: José

### Confirmed production and integration state — 27 Dec 2026

- José's approved idle master remains `assets/characters/jose/jose-idle-master-clean-alpha-v02.png`.
- The four walking PNGs are delivered in `Jose_Walk_Animation_v01_IMAGES_ONLY.zip`. The user has now confirmed that the images were uploaded through the Upload Manager.
- The ZIP packaging rule was verified: exactly four PNG files, no README, TXT, JSON, manifest or other non-image files. Archive paths:
  - `assets/characters/jose/walk/right/jose-walk-right-01.png`
  - `assets/characters/jose/walk/right/jose-walk-right-02.png`
  - `assets/characters/jose/walk/right/jose-walk-right-03.png`
  - `assets/characters/jose/walk/right/jose-walk-right-04.png`
- Current GitHub `main` scene definition has since been re-checked. Ferri Interior José now declares the four paths in `sprite.walkFrames` and `frameMs:180`. The earlier statement that the scene definition had no walk-frame mapping is stale and superseded.
- The shared actor renderer already supports `walkFrames` and uses the configured frame timing. No renderer change was required for this mapping.
- User confirmation establishes Upload Manager import, but an independent readback of all four live asset URLs and visual in-game animation QA have not yet been recorded. Do not claim those gates passed until checked.
- José's roaming remains disabled. This configuration makes the frames available when the actor is walking; it does not by itself author a stockroom walk route, trigger, or return choreography.
- Next verification: request/read the four exact asset URLs from the live Production asset path, then test José walking in Ferri at actual game scale. Check frame order, 180 ms timing, transparency, foot contact, scale and left-facing mirror behaviour. Only then mark asset URL verification and in-game QA complete.

### Current gate status

- `SOURCE_VERIFIED`: approved idle master is recorded; original source bytes/readback should still be confirmed before deriving further poses.
- `PROOF_APPROVED`: user approved the four-frame walking result.
- `BATCH_PRODUCED`: four individual PNG frames packaged.
- `PACKAGE_CREATED`: verified image-only ZIP.
- `UPLOAD_MANAGER_IMPORTED`: user confirmed upload.
- `ASSET_URL_VERIFIED`: pending independent live URL/readback.
- `RUNTIME_CONFIGURED`: scene definition on GitHub `main` references all four walk frames at 180 ms.
- `IN_GAME_QA_PASSED`: pending visual browser test.

José remains the first full case through this standardized pipeline. After the live asset and in-game checks pass, reuse the same gates and handoff discipline for every subsequent NPC animation.