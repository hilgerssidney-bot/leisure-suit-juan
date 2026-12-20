# Patinette preview ground-anchor correction

Date: 2026-12-20

- User browser QA found that increasing the preview scale made Juan appear to rise away from the patinette deck.
- Updated only `patinete-preview.html`. The preview now applies a proportional vertical compensation (`5.5% of rendered frame height`) for the transparent lower margin in the supplied ride artwork.
- This keeps the visible feet/deck contact point stable as the scale slider changes. The value is a provisional visual calibration and must be confirmed in the browser at both low and high scale.
- Bumped the preview asset cache version to `20261220-patinette-preview-v2`.
- Added a source regression test for the scale compensation.
- No changes to the ride animation adapter, canonical scene data, playable runtime, player saves, route logic, or Cloudflare Worker. No production deployment performed.

## Verification status

Automated source regression is added and will run in Scene Lab CI. Browser visual QA is still required: compare 50%, 100%, and 140%, both facing directions, and confirm the feet remain planted on the deck throughout the ride cycle.
