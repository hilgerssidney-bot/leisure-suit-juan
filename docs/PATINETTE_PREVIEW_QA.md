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

## Follow-up correction — per-frame transparent padding

- User reported the proportional 5.5% offset did not fix the floating.
- Inspected all eight supplied PNG alpha channels. Their visible bounds differ substantially:
  - 01: (0,109)–(271,600)
  - 02: (2,124)–(271,670)
  - 03: (0,39)–(271,705)
  - 04: (0,23)–(272,708)
  - 05: (0,19)–(272,599)
  - 06: (0,25)–(271,600)
  - 07: (0,107)–(271,700)
  - 08: (0,95)–(272,688)
- Preview renderer now crops each current frame to its measured visible alpha bounds and aligns the cropped visible bottom to the scooter deck. This removes variable transparent padding from the anchor calculation.
- Preview cache version: `20261220-patinette-preview-v3`.
- Automated source test added. Browser visual QA remains required; no claim of visual pass until the user confirms.
