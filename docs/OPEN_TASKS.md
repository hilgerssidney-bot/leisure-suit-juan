# Leisure Suit Juan — Open Tasks

Last reconciled: 2026-12-19

## Active
- [ ] Verify whether the Dropbox OAuth redirect URI shown in the setup screen has been added to the Dropbox App Console.
- [ ] Inspect current PR #6 Preview diagnostics and determine the exact remaining Cloudflare Preview configuration requirements. Do not expose secret values.
- [ ] Reconcile `docs/UPLOAD_MANAGER.md` verification section with the user-confirmed working upload flow and the deployed Cloudflare Worker preview. Distinguish user-confirmed upload behaviour from independently verified technical details.
- [ ] Reconcile `docs/CHAT_HANDOFF.md` old Vercel/Scene Lab deployment references with the current architecture and latest verified deployment evidence, without deleting still-valid historical notes.
- [ ] Recheck PRs #3, #5 and #6, current branch heads and Cloudflare deployment status before deciding merge/deployment steps.

## Rules
- Do not mark an item complete without evidence.
- Keep production deployment separate from preview deployment.
- Do not merge or deploy production without the required approval.
- Move completed items to a dated completed section rather than silently deleting their history.

## Completed
- 2026-12-19: User confirmed that uploading works.

## Juan idle and walk asset integration — active

- [ ] Obtain/prepare the validated asset-only ZIP containing the new Juan front idle and six walk frames, and place it in Dropbox Deliverables.
- [ ] User imports/applies the asset package through the central Upload Manager.
- [ ] Assistant updates the Scene Lab code directly in GitHub to use the new idle and walk animation.
- [ ] Run source checks and verify asset loading, transparency, frame order, scale, foot anchor and idle/walk transitions. Record browser/visual QA separately; do not mark user visual approval complete prematurely.

