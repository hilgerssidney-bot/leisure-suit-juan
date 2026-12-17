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
