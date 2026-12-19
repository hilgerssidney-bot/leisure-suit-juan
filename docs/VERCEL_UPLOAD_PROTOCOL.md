# Vercel Upload Protocol

This is the mandatory procedure for every Leisure Suit Juan publish or deployment task. Vercel is the exclusive hosting, preview and production platform.

## Before every change or publish
1. Read `docs/CHAT_HANDOFF.md` and `docs/PRODUCTION_RULEBOOK.md`.
2. Read this file in full.
3. Inspect the existing Vercel project and latest deployment. Do not create or relink a project.
4. Identify the exact source asset and intended canonical path. For approved artwork, verify dimensions, frame count, timing, transparency and file hash.
5. Preserve approved source assets byte-for-byte unless the user explicitly requests an edit.

## Existing Vercel project
- Project: `lsj-upload-test`
- Project ID: `prj_PpOXr2OiXaJFcRgrgg3X81JMh4Gu`
- Team ID: `team_RGJpfzwiZaVVwvLLowjVwpkW`
- Production alias: `https://lsj-upload-test-lsj-76b7.vercel.app`
- Scene Lab: `/scene-lab.html`

Use the existing project only. Never create a new Vercel project, change teams, or relink the project as a workaround.

## Deployment sequence
1. Make the smallest source change that accomplishes the requested task.
2. Run relevant syntax/build checks.
3. Create a Vercel preview deployment.
4. Verify the preview build status and inspect the exact changed page/asset at its deployed URL.
5. Give the user the preview URL and describe what was actually checked.
6. Deploy to production only after the user explicitly approves production publishing.
7. Verify the production deployment is READY and the exact changed page/asset is served correctly. Check file size/hash where available.
8. Update `docs/CHAT_HANDOFF.md` with the deployment ID, URL, verification results, known issues and next action. Update the production rulebook only for durable decisions.

## Approved six-frame walking GIF
- Canonical path: `assets/juan-walk.gif`.
- Exact original: 257,277 bytes; SHA-256 `337e9c89fd68a11fe6d882537777149be8ce4f67b6567ddb18c36b6ed41483db`.
- GIF89a, 508×504, six frames, 180 ms per frame, infinite loop.
- Preserve the original bytes exactly. Do not crop, redraw, resize, re-encode or substitute it.
- Verify the six poses, frame order, sunglasses, frame 5 contralateral stance, full shoes and transparent background in Scene Lab.

## Non-negotiable safeguards
- Vercel is the only hosting/deployment platform. Do not configure or use another host, deployment pipeline, asset host or storage override.
- Never claim an upload or deployment succeeded without a successful tool result and independent verification of the deployed URL.
- Never use an old deployment as proof that a new file was uploaded.
- Never replace the complete application with a single-file deployment.
- If the full source project or required documentation cannot be inspected, stop and identify exactly what is missing. Do not improvise or deploy a partial project.
- Do not ask the user to re-upload an asset already present in the Library/runtime.

## ZIP asset update workflow (separate from game deployment)

There are two distinct workflows:
- **Game/source deployment:** deploy the complete project through the existing Vercel project, preview first, and publish to production only after the user's explicit approval.
- **Incremental asset update:** the intended ZIP workflow replaces only selected image files under `assets/`; files omitted from the ZIP remain unchanged. It does not deploy HTML, JavaScript, Worker code or other application source.

### Intended ZIP package behaviour
- Open the dedicated Update Manager, choose a ZIP, inspect its contents/manifest, then explicitly apply the update.
- Preserve repository-relative paths in the ZIP, for example `assets/juan-walk.gif`.
- Supported image types: PNG, GIF, JPG/JPEG and WebP.
- Limits in the current draft: 25 MiB per file, 100 MiB expanded per ZIP, 100 files.
- Reject paths outside `assets/`, traversal/unsafe paths, duplicate entries, unsupported formats and invalid image signatures. Validate ZIP entry integrity before applying.
- Existing assets not included in the package must remain untouched. Asset overrides must be reversible/replaceable without overwriting the checked-in source files.

### Current implementation status — do not treat as live
- Draft PR: https://github.com/hilgerssidney-bot/leisure-suit-juan/pull/2, branch `feature/zip-update-packages-current`, head commit `f334b3b6484b77dbc262a74a2b5a708f87a3e3f8`.
- The draft adds `update-manager.html`, `/__updates` and isolated `/__updates/api/list` + `/__updates/api/batch` endpoints. It writes image overrides to the existing Cloudflare KV binding `ASSET_STORE`; matching `/assets/*` requests check the KV override before the static asset fallback. The existing `/__admin` interface/API and Character Lab/Scene Lab files are intended to remain intact.
- The Vercel PR preview reported READY, but that is not proof that the ZIP API works.
- Cloudflare Workers build for commit `f334b3b` reported FAILED / Not deployed. Therefore the Worker endpoints and ZIP upload are **not available in production** and must not be described as working.
- **Architecture conflict to resolve before merge:** the current production rulebook says Vercel is the exclusive hosting/deployment platform, while this draft serves the Update Manager and writes asset overrides through a Cloudflare Worker/KV. Do not merge or deploy this draft until this conflict is explicitly resolved and the selected architecture is documented consistently. Do not silently switch hosting or storage architecture.
- After the architecture is resolved: obtain a successful preview build on the selected platform, test login, ZIP inspection, apply, list/refresh, replacement of an existing asset, rejection cases, preservation of omitted assets, and verify the resulting image through the actual game/Scene Lab. Update the handoff with the exact deployment and test evidence.
