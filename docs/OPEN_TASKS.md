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

- [x] Correct Scene Lab renderer so the loaded walk GIF is actually drawn while Juan is walking; restore shared idle/walk character-height formula. GitHub commit: `e862a612cf25863f8485f9cb471695ebb28578a6`.
- [ ] Hard-refresh Preview Scene Lab and verify idle scale, walk animation playback, foot anchor and transition in both scenes. User visual confirmation remains required.

- [x] Inspect and validate the user-supplied asset-only ZIP: front idle PNG, six walk-frame PNGs and six-frame GIF.
- [x] User applied all eight `assets/juan-*` files through Upload Manager Preview; confirmed by screenshot. Production import is not confirmed and must remain separate.
- [x] Update Scene Lab idle renderer in GitHub commit `a24e8ad9e59d596d2c22e97a78c0f1efa3e792bb` to draw the new full-body idle PNG without the legacy split crop/tint.
- [ ] Visually test Preview after hard refresh: asset fetch, idle scale, foot anchor, idle/walk transition and both scenes.
- [ ] If Preview is approved, apply the same eight-file package to Production and verify live Production separately.
- [ ] Run/record automated source checks and visual QA separately; do not mark user visual approval complete prematurely.


## Production-first migration
- [ ] Validate PR #7: Upload Manager and Dropbox integration on current main.
- [ ] Port the six-frame Juan walk PNG animation change onto current main without replacing unrelated Scene Lab changes.
- [ ] Verify Cloudflare Production Worker hostname and configured bindings without exposing secrets.
- [ ] Configure/verify Dropbox app key, app secret and 32-byte token encryption key in Cloudflare Production.
- [ ] Register the exact Production OAuth callback URI.
- [ ] Obtain final deployment confirmation, deploy to Production, and verify Upload Manager, Dropbox listing/download and asset delivery.
