# Upload Manager and Code Update Protocol

This document records the current cross-project update workflow. It supersedes the former Vercel-only publishing protocol and the former separate ZIP-only asset update procedure.

## 1. Route every change correctly

### Code and application logic
- Make code changes directly in the GitHub project source.
- Do not upload source code through the Upload Manager.
- Inspect the current repository source and relevant project documentation before changing code.
- Run relevant checks and report precisely what was changed and verified.

### Binary files and other files
- Use the single central **Upload Manager page** for binary files and other uploaded files.
- The Upload Manager accepts both ZIP packages and individual files.
- This route covers assets and file types or transfer cases that previously caused upload/transfer problems.
- Do not create parallel manual upload procedures or ask the user to repeat a transfer that can be handled through the manager.

## 2. Required Upload Manager experience

1. User opens the central Upload Manager page.
2. User selects a ZIP package or one/more individual files.
3. Manager inspects and validates the package/files.
4. Manager previews the paths, filenames, file types and intended replacements/additions.
5. User explicitly confirms the changes.
6. Manager applies only the supplied files.
7. Manager reports per-file results and verifies the resulting files are available to the project.

### Safeguards
- Files omitted from an upload remain unchanged.
- Preserve canonical repository/project paths.
- Reject unsafe paths, traversal, duplicate archive entries, unsupported formats and corrupt files.
- Validate file signatures/integrity and relevant asset-specific properties.
- Preserve approved assets byte-for-byte unless the user explicitly requests a transformation.
- Do not report success until the resulting files have been independently checked.
- ZIP is an optional packaging format, not a separate workflow and not required for individual uploads.

## 3. Architecture and implementation status

The workflow above is the approved user-facing agreement. It does not by itself select a hosting provider, storage backend, API architecture or deployment mechanism. Those technical choices remain open and must be based on inspection of the current source and a deliberate implementation decision. Do not silently restore the old Vercel-only rule or assume the earlier Cloudflare Worker/KV draft is approved.

### Historical ZIP draft, not operational
- Draft PR: https://github.com/hilgerssidney-bot/leisure-suit-juan/pull/2
- Branch: `feature/zip-update-packages-current`
- Head recorded in the earlier handoff: `f334b3b6484b77dbc262a74a2b5a708f87a3e3f8`
- It proposed `update-manager.html`, `/__updates` and `/__updates/api/*`, with asset overrides in Cloudflare KV `ASSET_STORE`.
- Its Vercel PR preview reported READY, but the Cloudflare Worker build was reported FAILED / Not deployed.
- Treat this as historical draft work only. It is not proof of a functioning Upload Manager and must be reassessed against the new central-manager agreement before reuse.

## 4. Approved asset preservation reference

The approved six-frame white-suit walking GIF has a recorded reference:
- Intended canonical path: `assets/juan-walk.gif`
- Original size: 257,277 bytes
- SHA-256: `337e9c89fd68a11fe6d882537777149be8ce4f67b6567ddb18c36b6ed41483db`
- GIF89a, 508×504, six frames, 180 ms/frame, infinite loop
- Preserve the original bytes unless the user explicitly approves a change.

## 5. Verification and handoff

For each completed update:
- State whether it was a direct GitHub code change or a file update through the Upload Manager.
- Record the exact files and paths affected.
- Record validation and test results, including failures.
- Verify the updated code/files through the actual project path where possible.
- Update `docs/CHAT_HANDOFF.md` and durable rules in `docs/PRODUCTION_RULEBOOK.md` when the status or agreement changes.
- Never describe a draft, preview build or untested endpoint as live or operational.

This protocol applies across all project chats: Project HQ, Development, Scene Lab, Character Lab, NPC & Dialogue Bible, and Story & Gameplay.


## 6. Dropbox connection inside Upload Manager

Dropbox is an optional ZIP source within the central Upload Manager, not a separate update or publishing route.

- The authenticated manager connects to Dropbox through Worker-side OAuth.
- Only ZIP files in `/Leisure Suit Juan/Deliverables/` are listed and downloaded.
- A Dropbox ZIP is passed to the existing browser ZIP inspector. It must show the same path/file preview and require the same explicit confirmation as a local ZIP.
- Do not expose Dropbox app secrets, refresh tokens or encryption keys to the browser or commit them to GitHub.
- Configure `DROPBOX_APP_KEY` as a Worker variable and `DROPBOX_APP_SECRET` plus `DROPBOX_TOKEN_ENCRYPTION_KEY` as Worker secrets in the appropriate environment.
- Runtime diagnostics must report all bindings present and `encryptionKeyDecodedBytes: 32` before OAuth can start.
- When Preview secrets change, trigger a fresh branch Preview deployment. Existing Preview deployments may retain their prior secret values. Verify the new deployment and runtime diagnostic before asking the user to retry.
- Never repeat key rotation if the user has already done it; investigate the effective Preview secret and deployment configuration instead.
- Dropbox connection, listing, download, ZIP preview and apply are separate acceptance checks. Do not describe the integration as working until each relevant step has been tested.
- Preview testing uses the isolated Preview KV namespace. Production configuration and deployment require explicit user approval.
