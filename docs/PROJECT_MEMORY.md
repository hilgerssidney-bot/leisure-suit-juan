# Leisure Suit Juan — Project Memory

Last reconciled: 2026-12-19
Repository: https://github.com/hilgerssidney-bot/leisure-suit-juan
Default branch: main

## Purpose
Durable, cross-chat index of current project truth. This file is not a replacement for the detailed bibles, rulebook, source code or session log.

## Source-of-truth order
1. Current GitHub source and deployed runtime for what technically exists.
2. Explicit user-approved decisions in the project rulebook and relevant bibles.
3. Latest user-confirmed test/visual result for what has actually been verified.
4. Session log for chronology and handoff context.
5. Unverified assumptions must remain labelled as such.

If sources conflict, do not silently reconcile them. Record the conflict and investigate.

## Current technical workflow
- Application code and gameplay logic are changed directly in GitHub.
- Binary assets and files are handled through the central Upload Manager.
- The Upload Manager implementation is documented in `docs/UPLOAD_MANAGER.md`.
- Current Cloudflare Worker preview URL supplied by the user in a screenshot:
  https://7f437993-leisure-suit-juan.hilgerssidney.workers.dev
- Upload Manager route: https://7f437993-leisure-suit-juan.hilgerssidney.workers.dev/__updates
- Dropbox OAuth callback shown in the same screenshot:
  https://7f437993-leisure-suit-juan.hilgerssidney.workers.dev/__updates/api/dropbox/callback
- The user has confirmed that uploading works. Do not repeat the obsolete claim that the Upload Manager is non-operational.
- The screenshot shows the Cloudflare Preview as “Deployed”. Do not infer production status from that preview label.
- Dropbox redirect URI configuration was shown as a required next step in the screenshot. Its completion has not been confirmed.

## Current GitHub snapshot checked 2026-12-19
- Latest commit observed: `e4895beaa64a0238851fca71fd2ab6b953022959`, “Record approved Juan main-character stylesheet”.
- GitHub Actions deployment workflow for that commit was reported successful, run #186. This is workflow evidence, not by itself proof of a specific Cloudflare production deployment.
- Open PR #5: Dropbox Deliverables ZIP import to Upload Manager.
- Open PR #6: Diagnose missing Dropbox Preview configuration.
- PR #3: central Upload Manager implementation, still open in the observed snapshot.
- Recheck current PR/branch/deployment state at the start of every new session. These are a dated snapshot, not permanent live facts.

## Known documentation conflict
- `docs/PRODUCTION_RULEBOOK.md` section 32 contains an older Vercel-only publishing rule.
- Section 35 explicitly supersedes earlier conflicting hosting/deployment rules and says not to assume Vercel-only, Cloudflare Worker/KV or another architecture.
- Follow the newer section 35 and current implementation evidence. Do not present Vercel as the Upload Manager host.

## Continuity protocol
- Every project chat must read this file and `docs/CHAT_HANDOFF.md` first, then the relevant rulebook/bible and current source.
- Record meaningful decisions, user confirmations, code changes, test results, deployment evidence and unresolved work during the session, not only at the end.
- Append a dated entry to `docs/SESSION_LOG.md` for each substantive session.
- Keep `docs/OPEN_TASKS.md` current.
- Update this memory and the handoff whenever durable facts or project status change.
- Never claim a file was updated or committed until GitHub confirms the write.
- If a session ends unexpectedly, the last committed checkpoint remains the recovery point. Do not invent missing work.

## Confirmed responsibility split — 2026-12-19

- The assistant creates a dedicated asset directory/package, validates filenames, canonical paths, formats, dimensions, transparency/alpha where relevant and completeness, then creates an asset-only ZIP preserving relative paths (normally `assets/...`) and places it in `/Leisure Suit Juan/Deliverables` in Dropbox.
- The assistant reports the exact ZIP name and purpose; the user imports it through the central Upload Manager, reviews the file/path preview and explicitly confirms applying it. Individual-file delivery is allowed when more appropriate; ZIP is the standard package route, not an absolute requirement.
- The assistant changes source code and gameplay logic directly in GitHub.
- Upload Manager is not a code deployment or source-editing path. This division applies across all project chats.



## Juan idle/walk asset source validation — 2026-12-19

- Inspected the user-supplied `Juan-no-sunglasses-assets.zip`: one full-body idle PNG, six separate walk-frame PNGs and a six-frame animated GIF.
- PNGs are RGBA with transparency. Idle canvas 295×816; walk canvases range from 187–228×498–502. GIF canvas 224×502, 6 frames at 180 ms/frame.
- Dropbox Deliverables contains the matching-named ZIP at 1,672,709 bytes. It is the intended Upload Manager source; no binary import has yet been confirmed.
- Scene Lab currently references the canonical idle and GIF paths, but the idle draw routine still uses a split-image renderer. Update it for the supplied full-body image after asset import, then test.


## Production-first workflow decision — 19 Dec 2026

- User approved ending Preview-based development and moving to Production-first development.
- Current integration work is on `production-first-integration`, PR #7, based on the latest `main` rather than stale Dropbox feature branches.
- Central Upload Manager and Dropbox routes are staged; existing `/__admin` functionality and production KV namespace binding are retained.
- No production deployment has occurred. Production Dropbox credentials and exact stable Worker hostname are not verified.

## Bóbi portrait delivery — 19 Dec 2026

- User requires a dedicated lower-left speaker portrait for Bóbi during LOOK AT and TALK TO interactions.
- A 225×145 transparent RGBA PNG has been prepared at canonical path `assets/characters/bobi/bobi-speaker-portrait.png`.
- Asset-only package `Bobi-speaker-portrait-v1.zip` was uploaded successfully to Dropbox Deliverables at `/Leisure Suit Juan/Deliverables/Bobi-speaker-portrait-v1.zip`.
- Upload Manager import/apply by the user is still required. Scene Lab code currently supports only Juan and Barman speakers; Bóbi's NPC hotspot, portrait switch and authored dialogue are not yet implemented.
