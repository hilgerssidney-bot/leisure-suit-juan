# Scene Asset Production & Delivery Procedure

Status: established workflow, validated during Scene 1 (Juan's Bedroom), 19 December 2026.

This document records the repeatable procedure for creating, delivering, importing and verifying scene artwork and other binary game assets.

## 1. Separate artwork from game code

- Scene artwork and other binary assets are delivered as an asset-only package.
- HTML, JavaScript, Worker code, scene logic, configuration and documentation are changed directly in GitHub.
- Never put source code in the Upload Manager ZIP.
- GitHub `main` is the technical source of truth. Cloudflare's production asset store is the runtime destination for uploaded binary assets.

## 2. Prepare the scene asset package

1. Confirm the target scene, intended visual states, required hotspots and the exact asset paths expected by the current game code.
2. Create the artwork and all required state overlays. Keep the visual composition, dimensions, naming and transparency consistent across the set.
3. Include only the files intended for that delivery.
4. Use the canonical project-relative paths, normally under `assets/scenes/<scene-folder>/`.
5. Validate the package before handoff:
   - filenames and destination paths match the consuming code exactly;
   - formats are supported (normally PNG for scene artwork);
   - dimensions and alignment match across base art and overlays;
   - alpha/transparency is correct where required;
   - all referenced state assets are included;
   - no unrelated, duplicate or source-code files are present.
6. Create an asset-only ZIP while preserving the full `assets/...` directory structure.

## 3. Deliver the ZIP to Dropbox

- Destination folder: `/Leisure Suit Juan/Deliverables/`.
- The assistant is responsible for creating the ZIP and placing it in this Dropbox folder.
- After upload, list/check the folder and verify that the exact ZIP filename is present. Do not report the handoff complete until presence is confirmed.
- Tell the user the exact filename and a short description of the contents.
- A local ZIP or a download link is not a completed Dropbox handoff.

## 4. Import through the Production Upload Manager

Production URL:

`https://leisure-suit-juan.hilgerssidney.workers.dev/__updates`

1. Open the Production Upload Manager and authenticate.
2. Select the Dropbox import option and choose the intended ZIP from the fixed Deliverables folder. If Dropbox import is unavailable, use the manager's supported local ZIP selection only after the package has been made available to the user.
3. Inspect the extracted file list and every destination path.
4. Confirm that paths retain the intended `assets/...` prefix and match the manifest.
5. Explicitly confirm applying the update.
6. Check the per-file results and the stored asset listing. Record failures; do not assume a selected or downloaded ZIP has been applied.

The Upload Manager writes binary assets to the Cloudflare Worker asset store. It does not commit binaries to GitHub or deploy source code.

## 5. Update code in GitHub

- Inspect the current `main` source before changing any code.
- Change scene definitions, rendering, hotspot geometry, state handling and asset references directly in GitHub.
- Use the exact paths and filenames from the approved asset package.
- Keep source changes separate from binary asset upload.
- Commit with a clear message. Do not change unrelated working systems.

## 6. Production verification and scene QA

Scene Lab Production URL:

`https://leisure-suit-juan.hilgerssidney.workers.dev/scene-lab.html`

After the asset import and relevant source deployment:

1. Reload the Production Scene Lab and check that the base scene and every referenced overlay load.
2. Test each relevant hotspot and its supported actions, including OPEN/CLOSE state changes.
3. Check that overlays align with the base image and that transparent areas reveal the intended underlying scene.
4. Test scene transitions in both directions and confirm state is correct after returning.
5. Check Juan's spawn/foot position, walking routes, collision boundaries, depth scaling and foreground/background ordering where relevant.
6. Repeat a hard reload to catch stale cached assets. The game may need a refresh because edge asset propagation can be eventually consistent.
7. Record what was actually tested and distinguish successful upload, successful deployment and visual/browser QA. Do not claim one as proof of the others.

## 7. Completion checklist

- [ ] Current GitHub source inspected before code changes.
- [ ] Scene asset manifest and exact destination paths checked.
- [ ] Asset-only ZIP created and validated.
- [ ] ZIP uploaded to `/Leisure Suit Juan/Deliverables/`.
- [ ] Exact ZIP presence verified in Dropbox.
- [ ] User imported ZIP through Production Upload Manager and explicitly applied it.
- [ ] Per-file upload results checked.
- [ ] Source changes committed to GitHub and production deployment checked where applicable.
- [ ] Production Scene Lab tested for loading, hotspots, visual states and scene transitions.
- [ ] QA outcome and any remaining limitations documented.

## 8. Scene 1 reference package

The Scene 1 bedroom artwork package used for the successful first scene pass was:

`SC01_Scene1_Images_assets_v02.zip`

Its scene folder is:

`assets/scenes/scene-01-bedroom/`

The package contains the bedroom base, bump/normal map, walkable mask, depth map, hotspot ID map and supplied dresser, window, wardrobe and door state overlays. The exact manifest and current renderer limitations are documented in `docs/SCENE_ENGINE_1.md`.

## Fixed operating rules

- Production only. Do not use Preview URLs or preview environments for this workflow.
- Vercel is not part of the current deployment workflow.
- Do not ask the user to upload source code or to perform the assistant's Dropbox delivery step.
- Never claim an asset is in Dropbox, applied to Cloudflare, deployed or visually verified without checking that specific stage.
