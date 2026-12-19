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


## Isolated Cloudflare preview KV configured — 19 Dec 2026

- Cloudflare preview namespace `lsj-upload-manager-preview` was created by the user; namespace ID: `23c945c80d93495a90e1b72443e6926c`.
- `wrangler.jsonc` now keeps production `ASSET_STORE` bound to the existing production namespace and adds a separate `previews.kv_namespaces` binding to the preview namespace.
- Configuration commit: `7943ccadecfbe6438907817960db14da66ff57f5`.
- The configuration was fetched back from GitHub and verified. Cloudflare preview rebuild and end-to-end browser tests are still pending. Configure/verify a preview-specific `ASSET_ADMIN_PASSWORD` before attempting authenticated upload tests. Never test writes against production KV.


## Cloudflare Worker preview deployed — 19 Dec 2026

- Cloudflare PR bot reports commit `11c13bc6bff6c2ac58b7621e1a18b125a86d99bb` deployed to the isolated branch preview.
- Preview URL: `https://aae9d164-leisure-suit-juan.hilgerssidney.workers.dev`.
- Manager page: `https://aae9d164-leisure-suit-juan.hilgerssidney.workers.dev/__updates`.
- Deployment report: [Cloudflare PR preview deployment](https://dash.cloudflare.com/?to=/e0ba1bb4bc71f0effc3caf767937cd00/workers/services/view/leisure-suit-juan/production/previews/feature-central-upload-manager/deployments/aae9d164-f7f4-4bb6-b345-51b7d42bba33).
- This establishes that Cloudflare built and deployed the Worker preview. It does not establish successful browser login, authenticated API behaviour, upload persistence or asset delivery. Those still require isolated preview-secret configuration and browser tests.
- A direct runtime probe could not be completed from the current execution environment because DNS resolution was unavailable. Do not mark runtime tests passed on that basis.
- No production deployment has been made.


## Preview authentication troubleshooting — 19 Dec 2026

- The current Worker authorizes requests only when `env.ASSET_ADMIN_PASSWORD` is present and exactly matches the `x-asset-admin-password` header sent by the Upload Manager UI.
- A visible login page with an `Unauthorized` response confirms the UI is served, but does not prove that the active preview has received the expected secret.
- Preview secrets and preview KV bindings must be configured under the Cloudflare Preview settings, not Production.
- After changing Preview Base settings, verify a newly created branch preview before attempting authentication again. Existing preview deployments may retain the configuration they were created with.
- Do not ask the user to disclose the secret. Never test or change Production secrets or the Production KV namespace.
- Current user-reported status: Cloudflare preview page loads, but login still returns `Unauthorized`. End-to-end authentication remains unverified and is a blocker for upload testing.


## Preview URL host diagnosis — 19 Dec 2026

- Cloudflare deployment details for build `#070a8b08` show the Preview command `npx wrangler preview` and a successful build, but the Cloudflare PR bot reports deployment state `Preview URL unavailable`.
- Cloudflare's current troubleshooting documentation identifies two causes to check: no Preview host is enabled, or the Preview command does not report URLs to Workers Builds (Wrangler 4.135.0+ is required).
- The dashboard's Build Details show the Preview command is already `npx wrangler preview`. The next non-production check is therefore the Worker Domains tab: under Worker URL, enable the Preview toggle for `workers.dev` Preview URLs.
- Cloudflare documents that Production and Preview `workers.dev` URLs are configured separately. Enabling the Preview toggle does not require changing Production routing.
- Do not infer a working preview URL from a green build alone. Confirm that Cloudflare reports a Preview URL before asking the user to test the manager.
- After a Preview URL is available, resume the separate authentication check for `ASSET_ADMIN_PASSWORD`; the login issue is not yet resolved.
