# Leisure Suit Juan — Chat Handoff

Last updated: 2026-12-16 20:04 UTC
Repository: https://github.com/hilgerssidney-bot/leisure-suit-juan
Branch: main
Stable Scene Lab: https://hilgerssidney-bot.github.io/leisure-suit-juan/scene-lab.html

## How to resume in a new chat

Read this file first, then read `docs/PRODUCTION_RULEBOOK.md`. Treat both as project source of truth. Do not ask the user to repeat decisions already recorded here. Inspect the live repository and latest deployment before making claims about status.

At the end of every work session:
1. Update this handoff with the current state, latest commit/deployment, what was tested, known bugs and the exact next action.
2. Update `docs/PRODUCTION_RULEBOOK.md` only for durable production rules and approved decisions, not temporary task status.
3. Commit both updates with the code/assets they describe.
4. Never mark something tested or approved unless the user has actually checked it.

## User workflow and expectations

- The user uses “Go” to mean continue the agreed work and execute the next practical step.
- Communicate in Dutch, briefly and directly.
- Do not repeatedly ask for decisions or files already supplied and recorded.
- Do not redraw or regenerate an already approved asset when the task is to integrate the existing one.
- Be explicit about what is actually committed, deployed and verified. A successful build alone does not prove visual correctness in the browser.
- The user expects continuity between chats. This file is the handover mechanism; update it as part of the work, not as an optional extra.

## Project rules

- `docs/PRODUCTION_RULEBOOK.md` is the authoritative production rulebook. Read it before asset, scene, character, animation or interaction work.
- Approved art direction: polished hand-painted late-1990s point-and-click adventure art, not photorealism.
- Juan: broad shoulders, user's facial likeness, white suit and light-blue shirt, full feet visible, no cropped shoes.
- Scene Lab must remain spoiler-free, allow direct scene selection and reset, and use test-only state.
- User approves scenes and animation visually before they are marked tested/approved.

## Current Scene Lab / walking animation status

- Scene Lab page: `scene-lab.html`.
- Current prototype scenes: Juan’s Bedroom and El Pirata.
- Exact approved six-frame walking GIF from the user's existing assets:
  - Library source file: `miami_walk_cycle_1-2-8-5-8-2_uncropped.gif`
  - It is the uncropped 360×460, six-frame GIF, 180ms per frame, infinite loop.
  - The corrected fifth frame has the contralateral pose: left leg forward, right leg back, right arm forward, left arm back.
  - Use this existing GIF. Do not redraw it or substitute another walk cycle.
- A six-frame horizontal PNG strip also exists in the Library, but it was not present in the GitHub repository when checked on 2026-12-16. Do not reference that PNG path unless it is actually committed and verified.
- The previous canvas-based GIF implementation showed only one pose sliding. It was replaced with a native animated GIF image overlay so the browser plays the actual GIF frames.
- Latest Scene Lab integration commit: `ca9692245f96db550f82f3766ccd7bb3e8140960`.
- Latest deployment run: https://github.com/hilgerssidney-bot/leisure-suit-juan/actions/runs/49892171918
- Deployment status at handoff: completed successfully for commit `ca9692245f96db550f82f3766ccd7bb3e8140960`.
- Important: deployment success confirms publication, NOT that the user has visually verified the animation. Scene Lab still needs a hard refresh and visual check by the user.
- Next action: ask the user to refresh the Scene Lab and check whether Juan is visible and whether all six frames animate while walking. If missing or wrong, inspect browser layout/asset loading and fix; do not assume.

## Recent technical history

- Commit `729d499e6d5710f973478edc9da96cd98a5a34f7`: added the original GIF asset and attempted canvas rendering. This displayed a single pose sliding.
- Commit `205c102a9c7e65a24c8bfcf63c28fd21f30babaa`: changed the renderer to use a PNG strip, but that strip was not actually committed, so Juan disappeared.
- Commit `ca9692245f96db550f82f3766ccd7bb3e8140960`: changed Scene Lab to use the original GIF as a native animated image overlay. Deployment succeeded.
- Do not repeat the two failed approaches: GIF drawn into canvas, or reference to a missing PNG strip.

## Working protocol for all future chats

Before coding:
1. Read this handoff and the production rulebook.
2. Inspect current GitHub branch and latest commit.
3. Inspect the latest deployment and relevant source/assets.
4. State only the next concrete action if needed; then execute.

After coding:
1. Run relevant syntax/build checks.
2. Commit changes.
3. Verify deployment of the exact commit.
4. Update this handoff with the result and next step.
5. Give the user the updated stable test link and ask only for the specific visual approval needed.
