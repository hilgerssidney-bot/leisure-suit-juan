# Leisure Suit Juan — Session Log

Append-only chronology. New entries go at the top, below this instruction.

## 2026-12-19 — Continuity system established
- User requested a system so all project chats preserve handoffs and important information when a chat ends.
- User approved applying the system to all future chats in the project.
- Created a central project-memory approach: `PROJECT_MEMORY.md`, `SESSION_LOG.md`, `OPEN_TASKS.md`, plus the existing handoff and bibles.
- Re-read `docs/CHAT_HANDOFF.md`, `docs/PRODUCTION_RULEBOOK.md` and `docs/UPLOAD_MANAGER.md`.
- Confirmed the handoff and Upload Manager document contain stale Vercel-era status statements; rulebook section 35 supersedes the older section 32 hosting rule.
- User-provided screenshot shows a deployed Cloudflare Worker preview at `https://7f437993-leisure-suit-juan.hilgerssidney.workers.dev`, Upload Manager at `/__updates`, and Dropbox callback at `/__updates/api/dropbox/callback`.
- User has confirmed upload works. Dropbox redirect URI setup was presented in the screenshot; completion remains unconfirmed.
- Latest GitHub snapshot previously observed: commit `e4895be`; open PRs #5 and #6, with PR #3 also open. Recheck before relying on these statuses.
- No claim is made here that the Dropbox callback configuration or production deployment is complete.

## 2026-12-19 — Confirmed code and asset workflow

- User clarified the responsibility split: the assistant prepares and places the asset ZIP in Dropbox; the user imports the binary assets through the central Upload Manager.
- All source code and gameplay logic are edited directly by the assistant in GitHub. Code is never routed through Upload Manager and the user is not asked to upload code.
- Recorded this workflow in the handoff, Upload Manager documentation, project memory and active task list.
- No asset package was created or transferred in this documentation-only pass; no code or binary assets were changed.

