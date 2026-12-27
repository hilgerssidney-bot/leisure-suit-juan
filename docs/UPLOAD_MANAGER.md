# Central Upload Manager

## Purpose

One authenticated page handles ZIP packages and individual binary files. Application code and gameplay logic continue to be changed directly in GitHub, never through this manager.

## Runtime architecture

- UI: `update-manager.html`, served at `/__updates`.
- API: same-origin Cloudflare Worker routes under `/__updates/api/`.
- Authentication: existing Worker secret `ASSET_ADMIN_PASSWORD`, sent in the `x-asset-admin-password` header. The browser keeps it in memory only.
- Storage: existing Cloudflare KV binding `ASSET_STORE`.
- Asset delivery: the Worker checks the KV override for an `/assets/*` request before falling back to the checked-in static asset. A successful upload therefore replaces the requested asset path without changing unrelated files or rewriting the repository.
- This is a runtime asset override. It does not commit uploaded binaries into GitHub and does not upload source code.

## User flow

1. Open `/__updates` and authenticate.
2. Select one ZIP package or one/more individual files.
3. Inspect and validate the files.
4. Review and, if needed, edit the destination path for each file.
5. Explicitly confirm applying the displayed set.
6. Review the per-file result and the stored-file listing.

ZIP entries must retain their project-relative `assets/...` paths. Individual files default to `assets/<filename>`, and their destination paths can be edited before applying. Files not in the update are not touched.

## Supported file types and limits

Images: PNG, GIF, JPG/JPEG, WebP.
Audio: MP3, WAV, OGG.
Video: MP4, WebM.
Fonts: WOFF, WOFF2, TTF, OTF.
Documents: PDF.

- 25 MiB maximum per file.
- 100 MiB maximum expanded total per update.
- 100 files maximum.
- Files must be under `assets/`; HTML, JavaScript, worker code, configuration and arbitrary paths are rejected.
- Path traversal, hidden path segments, duplicate paths, unsupported extensions, corrupt ZIP entries, mismatched signatures and cross-origin writes are rejected.
- ZIP files support standard single-disk ZIP with Store or Deflate compression. ZIP64 and encrypted entries are not supported.
- The browser verifies ZIP CRC32 and decompression size; the Worker repeats path, size and file-signature checks before writing.

## Replacement and rollback

- The storage key is based on the relative asset path, so nested asset paths are preserved.
- The Worker snapshots existing KV values and metadata before applying a batch.
- If a KV write fails, it attempts to restore the previous values and reports rollback failures.
- KV does not provide a multi-key transaction. A rollback is compensating work, not a transactional guarantee.
- KV propagation can be eventually consistent across edge locations. Refresh the game after upload; an edge may briefly serve the prior value.
- The existing `/__admin` character-asset manager remains separate and unchanged.

## Security notes

- The manager is same-origin and password protected.
- The password is not persisted to local/session storage.
- The Worker rejects cross-origin POST requests, unsafe paths, non-allowlisted file extensions and content whose leading signature does not match the declared type.
- Do not expose `ASSET_ADMIN_PASSWORD` in source or frontend code. Keep it configured as a Worker secret.
- KV values are limited to the configured per-file size. Use a future object-storage backend if larger uploads or broader file categories are required.

## Verification status

This document describes the implementation on the `feature/central-upload-manager` branch. It is not yet a production availability claim. Automated tests and a Worker build must pass, the Worker must be deployed to a preview environment, and browser upload/replace/fallback behaviour must be checked before production approval.


## Preview verification note — 19 Dec 2026

- GitHub Actions push and pull-request validation both passed, including Node tests and `wrangler deploy --dry-run`.
- Vercel preview `https://lsj-upload-test-buezd0t2s-lsj-76b7.vercel.app/update-manager.html` returned HTTP 200.
- The same Vercel preview returns HTTP 404 for `/__updates/api/list`, because the Vercel static deployment does not execute the Cloudflare Worker API. This verifies the UI file only, not the manager workflow.
- Safe end-to-end preview requires a separately deployed Worker preview and an isolated KV namespace. Do not run upload tests against the production KV namespace.
- No production deployment or end-to-end browser verification has occurred.

- Latest validation runs: push `50464437895` and pull request `50464441244`, both successful. Each passed all 10 Node tests and Wrangler dry-run bundling.
- Latest static Vercel preview: `https://lsj-upload-test-pq9f6qfak-lsj-76b7.vercel.app/update-manager.html`, deployment `dpl_37BrdJyVkJyXBNB156BuSVAK6mcQ`, READY.
- The API remains unavailable on this Vercel preview (HTTP 404). End-to-end Worker preview is still a separate required gate.

## Agreed division of responsibilities — 19 Dec 2026

The Upload Manager is exclusively the binary-asset/file transfer path in the agreed project workflow.

### Standard preparation and handoff before Upload Manager

1. The assistant creates a dedicated package containing only the intended image deliverables.
2. Validate filenames, canonical destination paths, image formats, dimensions, transparency/alpha where relevant, completeness and consistency with the consuming game code.
3. Create an **image-only ZIP** when a ZIP is requested or is the most convenient handoff. Preserve project-relative paths (normally `assets/...`). The archive must contain image files only. No README, TXT, Markdown, JSON, manifest, notes, source code, scripts or other non-image files.
4. Inspect the finished archive itself and verify every file member is an image. Check the expected image count, filenames, paths, dimensions and alpha channel where required. Rebuild if any non-image file is present.
5. Give the user a direct download link in this chat. This is an approved delivery method. Dropbox `/Leisure Suit Juan/Deliverables` is optional, not mandatory.
6. The user opens the relevant Upload Manager environment, imports the downloaded ZIP or individual image files, reviews the listed files and destination paths, and explicitly confirms applying the update.
7. Verify/report the per-file result separately. Downloading a package is not the same as Upload Manager import; import is not the same as asset URL or browser/runtime verification; Preview is not Production.

Individual image files may be handed off instead of a ZIP when that is the better fit, with the same validation, explicit user confirmation and truthful status reporting.

1. The assistant prepares and validates the image-only ZIP, then provides the direct chat download link. Dropbox may be used if useful, but is optional.
2. The user selects/imports that ZIP through the central Upload Manager and reviews/confirms the displayed changes.
3. The assistant makes all HTML, JavaScript, gameplay and other source-code changes directly in GitHub.
4. The assistant tests the code and integration separately. Downloading or importing images does not imply that code has been changed or that visual QA is complete.

Never route source code through Upload Manager. Never ask the user to upload code. Never claim an asset package is imported or live until that exact stage has been verified.

### Image-only ZIP rule

For game artwork deliveries, a ZIP means image files only. Use individual transparent PNGs for production sprites/animation frames unless another image format is explicitly approved. Do not include a JSON manifest or any explanatory/readme file inside the archive. Keep manifests and production notes in GitHub documentation, outside the ZIP.



## Production-first status — 19 Dec 2026

The Upload Manager and Dropbox Worker integration have been rebuilt against current `main` on `production-first-integration` and are proposed in PR #7. The existing production `ASSET_STORE` binding is retained. Preview-only KV and Secrets Store configuration is not copied into production configuration. Production Dropbox credentials and the stable callback hostname are not yet verified. No Production deployment has occurred. Automated checks and live binding verification remain outstanding.


## Cross-chat asset handoff and source-code boundary — 19 Dec 2026

This procedure applies in every Leisure Suit Juan project chat.

- Source code (HTML, CSS, JavaScript, Worker code, scene definitions, configuration and docs) is edited and committed directly to GitHub `main`. Never upload source code through this manager.
- Binary assets are prepared as a validated, asset-only ZIP with canonical project paths such as `assets/scenes/...`. Do not include source files, secrets or unrelated files.
- Place the ZIP in Dropbox `/Leisure Suit Juan/Deliverables/`, then identify the exact filename and purpose to the user.
- The user opens the Production manager at https://leisure-suit-juan.hilgerssidney.workers.dev/__updates, authenticates, imports the ZIP, reviews paths and contents, and explicitly confirms applying it.
- Dropbox upload, Upload Manager import, KV storage and successful browser/game rendering are separate checkpoints. Verify and report each accurately.
- Production Worker code deployment is separate from asset import. Use `.github/workflows/deploy-worker.yml`; dry-run first, and require explicit approval before a real Production deploy.
- All project chats must read the current handoff and project memory before work and preserve this workflow.