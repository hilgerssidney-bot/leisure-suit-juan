## Exact placed-sprite interaction field diagnostics — 2 Jan 2027

- Follow-up inspection confirms current Worker source has a top-level placed-prop unknown-field diagnostic and a separate interaction-object unknown-field rejection. The latter still used a generic message, which could explain why the user's save log remained uninformative after the previous top-level diagnostic.
- Updated `worker.js` to report exact unsupported keys inside `prop.interaction` and list supported interaction fields. Commit `5396cfc`.
- Next: deploy Worker and retry save. The response should now distinguish top-level `prop` keys from nested `interaction` keys. Preserve the existing sprite; don't recreate it.

## Correct resetLabScene IIFE scope — 2 Jan 2027

- User still received `ReferenceError: resetLabScene is not defined`. Previous scope fix had mistakenly placed the handler in the first gameplay IIFE (script ending near line 83780), while Scene Lab selector and callbacks are in the later inline IIFE (starting near line 96657). JavaScript closures make the function inaccessible across these scripts.
- Moved the complete `resetLabScene()` handler into the same inline Scene Lab IIFE as `labSceneSelect.addEventListener('change', ...)`. Verified by comparing nearest `<script>` boundaries in source. Gameplay reset remains separate.
- Added regression test asserting the reset handler and scene selector are in the same inline script scope.
- Code commit `a71417522674fd7c5583cff7594ebde016ce18c4`; test commit `9a46f1c96c522f57c319efcffce6bad4ec2efe1f`.
## Restore resetLabScene in the correct script scope — 2 Jan 2027

- User reported `ENGINE ERROR: Uncaught ReferenceError: resetLabScene is not defined` after the duplicate reset cleanup.
- Root cause: `scene-lab.html` has separate IIFEs. The earlier `resetLabScene` declaration was inside the gameplay IIFE, not visible to the later Scene Lab IIFE. The duplicate removal deleted the Scene Lab-scoped declaration that the selector and navigation callbacks actually call.
- Fixed by renaming the gameplay-scoped function to `resetGameplayScene` and restoring a single `resetLabScene` declaration inside the Scene Lab IIFE. The restored Scene Lab handler resolves stable scene IDs, loads the draft, and selects/hydrates sprite controls after load/render.
- Added regression test checking declaration and draft/hydration path in the same inline script scope.
- Code commit `12b2c728baa253dc77471fb3a64b464c614d506d`; test commit `4a963730131d5764f9cac3fad5fdf72457e5a76a`.
## Remove overriding duplicate resetLabScene — 2 Jan 2027

- Current source inspection confirmed two `function resetLabScene()` declarations remained in `scene-lab.html`. JavaScript's later declaration overrode the first implementation. The first contained the explicit post-draft selected-sprite hydration (`requestAnimationFrame` + next-task refresh); the later implementation did not.
- Removed the later 1,921-character duplicate, leaving the intended single implementation that handles string scene IDs, loads the scene draft, then selects and rehydrates the sprite controls after the render frame.
- Added regression test requiring exactly one resetLabScene definition and checking the authoritative scene-draft/post-render hydration path.
- Code commit `f93b78916ebdeced449c58cc87f9c3c59548d1ca`; test commit `efa27d38f5f9f05625dcfe59f26633681c64070b`.
- This confirms the persistent scene-switch bug was caused by a duplicate declaration overriding the intended fix, not by a missing timer or another refresh delay.
## Post-render Sprite Placer hydration — 2 Jan 2027

- Following the scene-switch draft-load fix, added a second explicit selected-sprite control hydration after the browser render frame and a zero-delay task. Both callbacks verify the same scene is still active and re-fetch the selected prop from the live scene definition before refreshing controls. This addresses controls that remain stale until pointer/wheel interaction forces a refresh.
- Added regression test for post-render refresh path. Code commit `cf2d981243edc6d591c4850cb5fd27a60ec88e81`; test commit `5c5a2ee3e8cec6a65d9dbaa21e9f9345cbc18d69`.
## Fix scene-switch path not loading scene draft — 2 Jan 2027

- Root cause found in current `scene-lab.html`: `resetLabScene()` changed the active scene, refreshed Sprite Placer against canonical defaults, and never called `loadSceneHotspotDraft(activeSceneId)`. Draft loading only happened in the one-time initial-page path. Thus switching scenes left controls at canonical/default geometry until pointer/wheel interaction caused a refresh; it also ignored saved per-scene sprite state.
- Added explicit Cloudflare draft load to every `resetLabScene()` scene switch. After the async load completes and only if that scene remains active, the code selects the restored sprite, refreshes all Sprite Placer controls, refreshes scene mask/scripted route editors and HUD. Added failure log and `SCENE SWITCH SPRITE CONTROLS READY` confirmation.
- Added regression test that inspects the actual resetLabScene body for draft load + final selected sprite control hydration.
- Code commit `c9672eacf2af3d6c987bcf733a3d8a26ae78b9af`; test commit `82f26bb7ec4d7da3b4b23139d3ca24ba337796fa`.
## Force immediate restored sprite selection and control hydration — 2 Jan 2027

- User reports saved geometry/size intermittently appears reset and interaction controls stay blank until scrolling or dragging the sprite. Pointer/wheel handlers call `refreshSpritePlacer(prop.id)`, which repopulates all controls, while the loader's final refresh previously called `refreshSpritePlacer()` without explicitly selecting a restored sprite.
- Updated loader `finally`: select the currently selected restored prop or first restored prop explicitly, call `refreshSpritePlacer(selectedSprite.id)`, and log `SPRITE CONTROLS HYDRATED` with the complete in-memory geometry and interaction object. This makes initial load use the same explicit selected-item path as wheel/drag.
- Added regression test. Code commit `20d1909`; test commit `a0587524514d2c14a5647cdea46da75933f231c3`.
## Normalize sprite interaction fields on load — 2 Jan 2027

- User reports position and size restore, but interaction fields only populate after making a change to the sprite.
- Strengthened draft hydration merge: canonical and saved interaction data now resolve each control field explicitly (`sceneName`, `verbs`, `look`, `use`, response map, inventory item, inventory asset, remove-on-pickup). Missing/undefined saved values fall back to canonical values/defaults; explicit saved empty strings and false values remain respected where intentional.
- Sprite Placer refresh already runs in the loader `finally`; this change ensures its source object contains complete values before controls are populated. Added regression assertions for control hydration.
- Code commit `9859a8ea42cb82750f7586489adadd66cc4ba42d`; test commit `7296059dd3ea5836d759a540713bcab595fe17c8`.
## Sprite interaction fields missing after hydration — 2 Jan 2027

- User confirmed scene sprite returned after cache-bust/canonical fallback, but only position and size restored in Sprite Placer controls.
- Root cause: when a non-empty Cloudflare draft `props` array was loaded, it replaced canonical `def.props` wholesale. Saved placement geometry could be present while canonical `interaction` configuration was absent/partial, so name, verbs, responses and inventory settings fell back to blank UI values.
- Fixed hydration to merge each saved sprite with its canonical scene definition by ID, preserving saved geometry/visibility/rotation while filling/retaining canonical interaction defaults. Saved interaction fields override canonical values when present.
- Added regression assertion in `tests/scene-lab-hotspot-consumer.test.mjs`.
- Code commit `74c52f0d7709b7a7bf5784bf3dcc724f7fd2cfce`; test commit `9b56af17ab730812daabf0ba540e0dadf584ba5c`.
- Verify fresh Scene Lab hydration shows scene name, verbs, LOOK/USE text, inventory item/image and remove-on-pickup for the Polaroid. Do not claim complete until verified.

## Recover Polaroid camera in canonical Living Room scene — 2 Jan 2027

- User confirmed the 15:18 publish for `living-room` had `EDITOR SPRITE JSON · []`, `SAVED SPRITE DRAFT VERIFIED · []`, and `LIVE SPRITES VERIFIED · []`. The sprite was already absent from editor memory before save/publish.
- Recovered last confirmed placement from the user's 09:25 LIVE SPRITES VERIFIED log: `placed-polaroid-camera`, `assets/scene-sprites/polaroid-camera.png`, position x=480 y=270 (later user log), 120×120, rotation 0, flipX false, visible true, layer world.
- Restored as canonical `props` on `data/scenes/scenes.js` Living Room definition, with `interaction.sceneName='Polaroid camera'`, LOOK/USE/PICK UP verbs, inventory item `Polaroid camera`, inventory image `assets/inventory/polaroid-camera.png`, and `removeOnPickup=true`. LOOK/USE response text is provisional because the earlier full custom response strings were not recoverable from logs.
- Fixed draft hydration so an explicit empty `props: []` does not erase canonical scene sprites. Non-empty saved draft props still take priority. Non-empty published props can still recover when draft is empty.
- Code commits: `421c71a` (canonical sprite seed), `5f757fb` (empty-draft preservation), `ec15607` and `14a7200` (regression test updates).
- Next: verify workflow validation/deployment. Then test fresh Scene Lab load of Living Room and verify sprite is visible/selectable. Do not publish until load is confirmed.

## Restore Scene Lab publish log persistence — 2 Jan 2027

- Root cause: a document-level capture-phase click listener on `#scene-publish-now` assigned `status.textContent = ...`, which cleared all previously appended publish log entries and replaced the log contents with a single click message. This made diagnostics appear to disappear when publishing.
- Changed the click listener to append a timestamped log row instead of replacing `textContent`. Added a null guard in `scenePublishStatus()` with `console.warn` fallback if the log element is unexpectedly absent.
- Commit `69fc1b5c188da6b5d6b56476d238fb533f9bcfdd`.
- Next: verify validation and deployment, then check that load diagnostics remain visible after clicking Publish.

## Recover published sprites when draft props is empty — 2 Jan 2027

- User reports Sprite Placer still empty after refresh. Their earlier publish log confirmed `LIVE SPRITES VERIFIED` for `placed-polaroid-camera` in Juan's Living Room.
- Current loader was treating any draft `props` array, including `[]`, as authoritative. This blocked fallback to the known non-empty published gameplay props, leaving the editor empty despite a live published sprite.
- Changed precedence: non-empty draft props remain authoritative; if draft props are empty and published gameplay contains one or more sprites, restore the published sprites into Scene Lab. Commit `fc226ad`.
- This is a recovery path for existing live sprites; it does not overwrite a non-empty editor draft.
## Remove duplicate scene draft loader overriding sprite hydration — 2 Jan 2027

- User supplied logs showing `SPRITE HYDRATION COMPLETE · living-room · []` after the saved Living Room draft loaded.
- Direct source inspection found **two declarations** of `async function loadSceneHotspotDraft(sceneId)` in `scene-lab.html`. JavaScript's later function declaration overrides the earlier one. The later duplicate lacked the placed-sprite hydration and diagnostic logic, so all previous changes to the first loader were effectively dead code.
- Removed the later duplicate, leaving the authoritative loader that restores `result.draft.props`, applies published-vs-draft precedence, and emits sprite load diagnostics. Commit `0126a8b`.
- Added regression test asserting exactly one loader declaration and that it includes the sprite hydration assignment and response diagnostic. Test commit `2678084`.
- Next: deploy latest Scene Lab, check validation and verify `SPRITE LOAD RESPONSE · scene=living-room` returns `placed-polaroid-camera`, followed by `Loaded draft placed sprites` and `SPRITE HYDRATION COMPLETE · living-room · [...]`.

## Trace scene draft hydration early exits — 2 Jan 2027

- User reports sprite still not loading after scene-switch refresh change.
- Current `scene-lab.html` has duplicate `resetLabScene()` declarations (one earlier helper and one later active declaration). The active later declaration does call `loadSceneHotspotDraft()` and refreshes the Sprite Placer after promise completion.
- Added explicit diagnostics to the shared draft loader: `SPRITE LOAD START` (requested vs active scene), `SPRITE LOAD ABORTED` (guard mismatch), and `SPRITE LOAD RESPONSE` (exists + returned sprite IDs/assets). This distinguishes a request/scene mismatch from an empty Cloudflare draft or failed UI hydration. Commit `508babf`.
- Next: deploy and inspect these exact lines when switching to Juan's Living Room. Then fix the proven branch rather than infer.

## Fix Sprite Placer refresh on scene switching — 2 Jan 2027

- User's refresh log showed initial `bedroom` hydration completed with `[]`, then `Juan's Living Room` draft loaded, but no matching `SPRITE HYDRATION COMPLETE` followed.
- Root cause confirmed: `resetLabScene()` (the scene selector path) called `loadSceneHotspotDraft(activeSceneId)` without awaiting it or refreshing Sprite Placer afterward. The explicit refresh existed only in the initial page-load wrapper, not in scene switching.
- Updated scene-switch path to await draft hydration and, if the selected scene is still current, refresh NPC and Sprite Placers and log restored sprite IDs/assets/Scene Names. Commit `1788799`.
- Next: deploy and test switching directly to Juan's Living Room. Expected hydration-complete line should list `placed-polaroid-camera` and its scene sprite path.

## Regression test for placed-sprite draft hydration — 2 Jan 2027

- Added a focused regression test to `tests/scene-lab-hotspot-consumer.test.mjs` asserting Scene Lab hydrates `result.draft.props` into the active scene definition, refreshes the Sprite Placer, uses no-store draft GET, and never lets published props override an explicit draft props array. Also asserts the duplicate initial load call remains absent.
- Test commit `6a49fb0`. This is source-level regression coverage; it does not by itself prove a live Cloudflare draft GET returns the saved props. The new `SPRITE LOAD DIAGNOSTIC` and `Loaded draft placed sprites` log messages remain the runtime proof points.

## Remove duplicate draft hydration and verify sprite restore — 2 Jan 2027

- User reports saved sprite still absent after refresh despite draft-first precedence fix.
- Found two concurrent calls to `loadSceneHotspotDraft()` during initial page setup: `resetLabScene()` launched one, and `loadHotspotDraftForCurrentScene()` launched another. Both raced to hydrate the same scene definition and refresh UI.
- Removed the redundant call from `resetLabScene()`. The initial loader now performs one hydration and explicitly refreshes both NPC and Sprite Placer after completion, with a `SPRITE HYDRATION COMPLETE` log showing restored IDs, assets and Scene Names.
- Commit `75c3e5b`. Deployment and validation required. If the sprite is still absent, the new logs distinguish missing API draft props from a UI/render refresh problem.

## Scene Lab sprite reload precedence fix — 2 Jan 2027

- User reports sprite saves successfully but disappears from Scene Lab after browser refresh.
- Traced `loadSceneHotspotDraft()`: it correctly hydrates `result.draft.props`, then fetches published gameplay data. Existing precedence condition allowed published sprites to overwrite draft sprites whenever `publishedAt >= draft.updatedAt`, even when the draft explicitly contained a `props` array. A newer gameplay publish with stale/empty props could therefore erase the newer editor draft on reload.
- Changed precedence: if the draft response contains a `props` array (including an intentionally empty array), the draft is authoritative for Scene Lab. Published props are used only when the draft has no `props` field at all. Commit `87e2726`.
- Next: deploy, then refresh Scene Lab. Verify log reports `Loaded draft placed sprites` and Polaroid remains in selector/canvas. Gameplay still uses published props, not the editor draft, until publish.

## Read-back mismatch diagnostics — 2 Jan 2027

- User reports save verification still fails after canonical props comparison. Review confirms autosave composite check also compares hotspots, foreground occlusion, layering, NPC placements, scripted routes and scooter. The generic message did not identify which field differed.
- Replaced opaque composite check with per-field read-back checks. Failure now reports exact mismatching field names (hotspots, foregroundOcclusion, layering, characters, scriptedRoutes, props, scooter) and whether the draft is missing. Sprite props remain compared against `placedSpritesForSave(def)` canonical payload. Commit `7d2dd7b`.
- Next: deploy and inspect exact diagnostic. Do not change unrelated geometry until the field is identified.

## Fix false placed-sprite draft read-back mismatch — 2 Jan 2027

- User log confirms Cloudflare accepted the draft and LIVE SPRITES VERIFIED returned the placed Polaroid, but Scene Lab then reported `scene geometry read-back does not match`.
- Root cause: save payload uses `placedSpritesForSave(def)` to normalize/canonicalize placed props, while autosave read-back compared the Worker-normalized `verified.draft.props` against raw `def.props`. Those representations can differ even when the saved sprite is correct. The publish preflight had the same risk by comparing against `payload.props` in one path and raw editor state in another.
- Updated autosave read-back to compare against `placedSpritesForSave(def)`, the exact canonical payload sent to Cloudflare. Publish verification compares against its canonical `payload.props`. Commit `f8205d7`.
- Expected: autosave should now report draft verified when the canonical saved sprite matches. This does not alter sprite data or Worker schema. Deploy and validate before user retries.

## Inventory image path validation and field UX — 2 Jan 2027

- User now receives the specific HTTP 400 response `Placed sprite inventory image must be a safe project asset path`, confirming the Worker is reached and rejecting the current `interaction.inventoryAsset` value.
- The Scene Lab field was a plain untyped input without autocomplete suppression, which allowed browser autofill to put an email address into an asset-path field (as seen in the earlier screenshot). Updated it to a named text field with `type=text`, `autocomplete=off`, and explanatory helper text.
- Users may now enter either a filename (e.g. `polaroid-camera.png`) or a full `assets/inventory/...` path. Bare filenames normalize to `assets/inventory/<filename>` when editing and serializing. The image must already exist in the project asset store; this setting stores the reference alongside the sprite interaction data.
- Commit `0381443`. Next: validate/deploy Scene Lab, then user can replace the autofilled email with the uploaded inventory image filename and save/publish.

## Fix repeated unsupported sprite save error and broken validation — 2 Jan 2027

- Root cause found in `worker.js`: the inventory image path validator contained an over-escaped regular expression (`/^assets\\\\/...`) that made the Worker module fail to parse. The production deployment workflow had succeeded, but the Worker syntax error prevented the intended request handler from running; this explains why the old generic save error continued to appear.
- Replaced the malformed regex with explicit safe-path checks: must start with `assets/`, end in `.png` or `.webp`, contain only safe path characters, and contain no empty or `..` path segments. Worker commit `bee4811`.
- Also fixed a malformed regex in `tests/patinete-game-runtime.test.mjs` that caused the Scene Lab validation suite itself to fail parsing. Replaced it with a literal `includes()` assertion. Test commit `f3059fc`.
- Next: verify current workflow results and Worker module parsing before asking user to retry. Then perform draft save/readback/publish with an assigned inventory image path.

## Identify stale/different save API response — 2 Jan 2027

- User still sees generic `Placed sprite contains an unsupported field` although current Worker source at `b44ed7a` sanitizes props on both draft PUT and publish POST and no longer contains that generic error text. This proves the browser-visible message is not being generated by the current Worker source path, or a different API response is in play.
- Added `workerBuild: sprite-save-diagnostic-20270102-01` to successful scene draft PUT responses (Worker commit `7368d42`). Scene Lab now logs exact HTTP status and JSON body for draft save failures and logs the Worker build marker on success (Scene Lab commit `4c002c1`).
- Next: deploy both; user should retry once. The log will establish whether the canonical Worker handler is reached. If old generic text remains, inspect actual served Scene Lab URL/build and endpoint routing before touching validation again.

## Worker-side placed sprite normalization — 2 Jan 2027

- User still reports `SAVE FAILED · Placed sprite contains an unsupported field` after the Scene Lab payload normalizer shipped.
- Current Worker source showed strict allowlist rejection still occurred before storage. Added `sanitizePlacedSprites()` at the Worker API boundary and invoke it for both scene-draft PUT bodies and publish payloads before validation. It projects each sprite and its interaction object onto the supported schema, preserving ID, asset, geometry, visibility, flip, rotation, layer, Scene Name, verbs, responses, inventory item/image and pickup setting while dropping legacy/unknown keys. Supported values remain validated by `validSceneDraft`; invalid asset paths/geometry/types still fail.
- Commit `4ebeabf`. Next: deploy Worker and test draft save, readback and publish. Verify the saved props retain all supported interaction fields. Do not claim resolution before an actual round-trip.

## Normalize placed-sprite save/publish payloads — 2 Jan 2027

- User continues to see generic `Placed sprite contains an unsupported field` on draft autosave and publish, despite Worker schema update and diagnostic field-name deployment.
- Root cause addressed at the client boundary: Sprite Placer was serializing `def.props` verbatim. Existing/legacy runtime objects could retain extra top-level or nested `interaction` keys because editor updates spread the old interaction object. Strict Worker allowlisting then rejected the entire save.
- Added `placedSpritesForSave(def)` in `scene-lab.html`. Both autosave and publish now serialize a canonical allowlisted object shape and canonical interaction schema, filtering supported verbs/responses and bounding authored strings. This preserves Scene Name, verbs, responses, inventory item/image path and pickup settings while stripping stale/transient unsupported keys. The live editor objects are not mutated by serialization.
- Commit `afa47ee`. Next: deploy Pages, then save and publish the existing placed sprite. If still rejected, use the Worker diagnostic response from commit `394e0da` to identify a remaining server-side branch.

## Placed sprite validation diagnostics — 2 Jan 2027

- User still sees `Placed sprite contains an unsupported field` after Worker schema deployment `a096a09` succeeded.
- Screenshot also shows `sidneyhilgers@gmail.com` entered into Inventory Image Path. This is not a valid asset path; leave blank or enter a project path such as `assets/inventory/polaroid-camera.png`. However, this value should trigger the dedicated unsafe inventory path validation, not the generic unsupported top-level prop field error.
- Updated Worker validator to report exact unknown top-level placed-sprite field names and list supported fields. Commit `394e0da`. Next: deploy, retry save with inventory image path blank, capture the specific unsupported field list if it persists. Do not infer the unknown field before seeing it.

## Worker schema updated for per-sprite interaction settings — 2 Jan 2027

- User reported Scene Lab draft save and publish rejected placed sprites with `Placed sprite contains an unsupported field` after interaction settings were added.
- Root cause: Worker `validSceneDraft()` strict placed-prop allowlist still accepted only geometry fields and rejected the new `interaction` object.
- Updated `worker.js` to allow and validate `interaction` fields: `sceneName`, `verbs`, `look`, `use`, `responses` (OPEN/CLOSE/PUSH/PULL/GIVE), `inventoryItem`, `inventoryAsset`, and `removeOnPickup`. Validation enforces supported unique verbs, string length limits, boolean pickup removal, response keys, safe inventory asset paths, and an interaction size limit. Existing geometry validation and unknown-field rejection remain intact.
- Commit `a096a09`. Required: deploy Worker and test draft save/readback plus publish with the Polaroid camera configuration. Do not claim publish success until live gameplay record is confirmed.

## Sprite interaction system completion pass — 2 Jan 2027

- Follow-up to per-sprite interaction settings: added separate response text fields for each additional enabled verb (OPEN, CLOSE, PUSH, PULL, GIVE) in Scene Lab, stored under `interaction.responses` and read by gameplay. USE retains its dedicated response field; LOOK retains its description field.
- Gameplay inventory rendering now resolves a placed object's configured `interaction.inventoryAsset` for its `interaction.inventoryItem`, with safe `assets/...png|webp` path validation and fallback to the established built-in icon catalogue.
- Pickup is now one-shot even when the sprite is configured to remain visible: a persistent `scenePropTaken_<id>` flag is always written, and PICK UP is removed from its available verbs after collection. `removeOnPickup` only controls visual disappearance.
- Commits: Scene Lab `a364e82`; gameplay `57cb90a`. This completes custom per-verb text and separate inventory-image rendering. It does not yet provide a general-purpose action graph for arbitrary flag mutations, scene transitions, conditional visibility or chained events; those remain explicit follow-up scope rather than being represented as done.

## Per-sprite names, verbs and pickup logic — 2 Jan 2027

- Scene Lab Sprite Placer now exposes per-instance Scene Name (independent of filename), clickable verb checkboxes (LOOK, USE, PICK UP, OPEN, CLOSE, PUSH, PULL, GIVE), custom LOOK/USE responses, optional inventory item name and inventory image asset path, and remove-on-pickup toggle. Defaults are LOOK and USE only; pickup is never enabled implicitly.
- New instances persist an `interaction` object on each `scene.props[]` record. Editing any field updates the draft autosave. The placed-sprite selector displays Scene Name rather than the PNG basename.
- Gameplay hit testing now uses the configured Scene Name and verbs. LOOK and the supported action verbs route through per-sprite configuration. PICK UP is only available when explicitly enabled and an inventory item name is configured. On pickup, the item is added to inventory and a `scenePropTaken_<id>` gameplay flag is saved; remove-on-pickup hides the scene instance and the flag prevents it reappearing after reload. When remove-on-pickup is disabled, the object remains visible.
- Commits: Scene Lab `a542ae2`; gameplay `a6ba697`. Inventory image path is now stored/configurable but its display mapping in the inventory UI is not yet wired. OPEN/CLOSE/PUSH/PULL/GIVE currently use the configured per-verb text response, not a programmable action graph. Further work is required before claiming arbitrary custom logic or separate inventory image rendering is complete.

## Placed scene sprites receive automatic gameplay hotspots — 2 Jan 2027

- User requested that placed sprites have hotspots in gameplay.
- `index.html` now hit-tests visible `scene.props` in reverse draw order after NPC/key pickup checks and before authored scene hotspots. Hit testing accounts for each sprite's rotation by transforming the pointer into the sprite's local rectangle.
- Each placed sprite exposes a hotspot using the same stable prop ID, asset-derived display name, LOOK and USE verbs, and a default approach point below the sprite. The hotspot follows the sprite's exact current position, dimensions and rotation without a separately maintained rectangle.
- Commit `7e18f9c`. Existing renderer, sprite storage and Scene Lab save/publish formats are unchanged. Verify with a published placed sprite in-game after Pages deployment.

## Placed sprites missing in gameplay despite Scene Lab save — 2 Jan 2027

- User reports placed sprite now saves and reloads in Scene Lab but does not appear in the game.
- Traced full data path: Scene Lab writes `props` to scene draft and includes `props` in publish payload; Worker validates/persists `props`; `runtime-scene-visuals.js` already implements `drawPlacedSprites`; `index.html` already calls it in the main game draw loop.
- Root cause: `index.html` published gameplay hydration copied exits, obstacles, depth, world location, scooter, hotspots, foreground occlusion, layering, scripted routes and character placements, but omitted `published.props`. Thus gameplay registry retained canonical `props` (usually empty), despite a successful publish. The game preloader also did not warm placed-sprite images.
- Fixed `index.html`: copy `published.props` into the live scene registry with a deep clone, and include visible placed-prop assets in `collectSceneArtwork()` so they are loaded before rendering. Commit `7c9ed90`.
- Next: validate/deploy Pages automatically, then publish the scene again if the existing published record predates this fix only if necessary. Since the published record already contains props, the new game loader should pick them up on reload without republishing. Verify in the actual game after Pages deploy.

## Restore canonical Scene Lab entry point — 2 Jan 2027

- User correctly requested to keep using `scene-lab.html` as the normal entry point.
- Worker previously intercepted `/scene-lab.html` and internally served a separate `scene-lab-live-20270102j.html` asset, with additional extensionless route handling. This versioned indirection contributed to the redirect/black-screen confusion and made the actual served file differ from the canonical filename.
- Worker now serves the request for `/scene-lab.html` directly from `env.ASSETS.fetch(request)`, with no redirect, URL rewrite, or versioned asset substitution. Response has `cache-control: no-store` and `x-lsj-scene-lab-route: canonical-scene-lab-html` for verification.
- Commit `11b1967`. Next: deploy Worker, then verify the exact `/scene-lab.html` URL returns the canonical asset and renders. Do not direct user to versioned filenames or extensionless routes.

## Scene Lab redirect loop removed — 2 Jan 2027

- User shared Chrome `ERR_TOO_MANY_REDIRECTS` after Worker commit `91aa901` introduced 302 redirects to the versioned `.html` asset.
- Deployment `53280508252` succeeded, confirming the loop is in production routing rather than an incomplete deployment.
- Replaced all Scene Lab entry routing with an internal `env.ASSETS.fetch()` of `scene-lab-live-20270102j.html`, returning the asset response directly. No browser-facing redirect remains for `/scene-lab`, `/scene-lab/`, `/scene-lab.html`, or the extensionless versioned i/j URLs. Commit `1f8bea8da07ed33a26488a3e36812d18582b6c93`.
- Required: deploy Worker production, then open the stable `/scene-lab` URL. Confirm no redirect error and the build marker is visible. Do not ask user to clear cookies; the route itself caused the loop.

## Extensionless versioned Scene Lab URL corrected — 2 Jan 2027

- User identified the actual URL being opened: `/scene-lab-live-20270102i?build=bdba72d`, which omits `.html`.
- Worker previously redirected stable `/scene-lab` to the `.html` asset but did not canonicalize the extensionless versioned URL. The exact browser URL therefore bypassed the explicit versioned asset route. This is the concrete URL mismatch behind the persistent old-page behavior.
- Created `scene-lab-live-20270102j.html` with the exact legacy `window.resetLabScene` compatibility alias in both app scopes; all active calls use `window.resetLabScene`.
- Worker commit `91aa9015b491477211a3f4484d14b3472f524dae` now redirects `/scene-lab`, `/scene-lab/`, `/scene-lab.html`, `/scene-lab-live-20270102i`, and `/scene-lab-live-20270102j` to `/scene-lab-live-20270102j.html?build=bdba72d`. Explicit `.html` route serves the same asset with no-store headers.
- Next: wait for Worker production deployment; verify the extensionless i URL redirects to j.html, and stable `/scene-lab` also lands on j.html. Then test scene switching.

## Explicit global scene reset API — 2 Jan 2027

- User reported the `resetLabScene is not defined` engine error persists after build h deployed.
- Build h contains two full inline application IIFEs (one template/source block and one active app). The prior fix placed a second lexical function declaration in the active app, but runtime still reported the unqualified identifier unavailable. To eliminate reliance on lexical name resolution for callbacks, changed the active app's reset function to `window.LSJResetLabScene = function(...) { ... }` and changed every active-app call site (connection tester navigation, Scene Bible hydration, Reset button, and scene selector) to call `window.LSJResetLabScene(...)` explicitly.
- New asset `scene-lab-live-20270102i.html` (commit `9970637`); Worker routes to it (commit `6fa53d4`). Static source check: one explicit global definition, zero unqualified `resetLabScene(...)` calls, four qualified invocations.
- Required: deploy Worker production, verify diagnostic endpoint reports asset i and reset definition count 1, then reload `/scene-lab` and test scene switch. This change targets the still-reported ReferenceError directly.

## Critical Scene Lab reset scope fix — 2 Jan 2027

- User reported `ENGINE ERROR: Uncaught ReferenceError: resetLabScene is not defined` after the scene-selector fallback build.
- Root cause: the versioned HTML contains two separate inline application IIFEs. The only `resetLabScene()` declaration was in the first IIFE, while the active scene selector and navigation callbacks run in the second IIFE. A function declaration inside the first IIFE is not visible in the second IIFE, so every scene change failed with a ReferenceError.
- Added the same reset implementation inside the second/active IIFE, where the selector, connection tester, and scene draft loader live. There are now two declarations total, one per IIFE scope, rather than duplicate declarations in one scope.
- New asset `scene-lab-live-20270102h.html` (commit `6574c2b`); Worker route updated to it (commit `368e787`).
- Required: deploy Worker production, verify `/__diagnostics/scene-lab-build` reports `20270102h`, then test switching scenes. This directly fixes the reported ReferenceError. If an engine error remains, capture the exact new message.

## Scene picker resilience and change diagnostics — 2 Jan 2027

- User reported that scene switching stopped working after the extensionless `/scene-lab` route was deployed.
- Audited build `20270102f`: the `#lab-scene` select is initially empty and was populated only after `data/scenes/scene-bible.json` resolved. If that request failed, the catch only updated the game status, leaving no options in the picker.
- Updated selector to populate immediately from canonical `LSJSceneData`, then apply Scene Bible active/draft filtering when available. If the Bible request fails or has no matching entries, it falls back to all canonical scenes. Selector disabled state now reflects whether any scenes exist.
- Wrapped scene-change handler in try/catch and added `SCENE SELECTOR READY`, `SCENE CHANGE REQUESTED`, `SCENE CHANGE COMPLETE`, and `SCENE CHANGE FAILED` messages, including stack/error details.
- New asset `scene-lab-live-20270102g.html` (commit `78f32bf`); Worker routes `/scene-lab`, `/scene-lab/`, and `/scene-lab.html` to it (commit `00a7d7e`). Diagnostic endpoint includes booleans for fallback and change-error logging.
- Required: deploy Worker production, verify asset path ends in `20270102g.html`, then test switching scenes. If failure persists, capture `SCENE CHANGE FAILED` or `SCENE BIBLE FALLBACK` log line to isolate next fault.

## Extensionless Scene Lab URL routing fix — 2 Jan 2027

- User supplied the exact browser URL: `https://leisure-suit-juan.hilgerssidney.workers.dev/scene-lab` (no `.html`).
- Current Worker only redirected exact `/scene-lab.html` to `scene-lab-live-20270102f.html`; `/scene-lab` and `/scene-lab/` bypassed that route. This explains why the diagnostic endpoint verified the new asset while the user's editor continued showing old logs. This is a route mismatch, not an authorisation issue.
- Updated the Worker route condition so `/scene-lab`, `/scene-lab/`, and `/scene-lab.html` all redirect to the same versioned editor asset. Commit `5fcf230`.
- Required: deploy Worker production, then open the user's existing `/scene-lab` URL. Confirm it redirects to `/scene-lab-live-20270102f.html?build=bdba72d` and the first publish-log line is `SCENE LAB BUILD ACTIVE · 20270102f`. Draft loading remains public/read-only; password is required only for writes/publish.

## Scene Lab log logic audit and self-identifying build — 2 Jan 2027

- Audited `scene-lab-live-20270102e.html` against the user's latest log. `SPRITE LOADER ENTERED` is the first statement in the sole `loadSceneHotspotDraft(sceneId)` function, before the `try`; `SPRITE DRAFT RESPONSE` is emitted immediately after the draft GET response is parsed. Neither is gated by draft existence. If that function executes from this file, both messages must be logged.
- The user's reported strings `Loaded live gameplay NPC placements` and `Loaded saved scene draft from Cloudflare` do not occur anywhere in the e asset. This indicates the page producing the log is not executing the e asset's loader, despite the separate diagnostic endpoint confirming the asset exists.
- Found duplicate `resetLabScene()` declarations in e, both calling `loadSceneHotspotDraft()`. Removed the earlier duplicate, leaving exactly one declaration.
- Added unconditional `SCENE LAB BUILD ACTIVE · 20270102f` message from the `scenePublishStatus` function after it is defined, including `location.pathname` and `location.search`. Added diagnostic endpoint boolean `hasActiveBuildLogMarker`.
- New asset `scene-lab-live-20270102f.html`; Worker route updated. Commits: `8d952fd` (HTML), `a088d76` (Worker).
- Next: deploy Worker production, verify diagnostic endpoint reports 20270102f and `hasActiveBuildLogMarker:true`; when opening Scene Lab, the first log message must be `SCENE LAB BUILD ACTIVE · 20270102f`. If absent, the user's browser is not loading the Worker route. If present, then test loader entry and API response. Do not treat asset endpoint alone as proof the page navigated to the correct asset.

## Future Cervecería 101 nighttime scene documented — 2 Jan 2027

- Recorded the planned nighttime Cervecería 101 as a distinct future scene at the same physical venue and same existing Cervecería 101 scooter-map location. It must not become a second map pin/destination.
- Story context: after the daytime no-money terrace sequence, Leo mentions the party tonight; his repeat TALK response remains “See you tonight, amigo!”
- Documentation only. No scene ID, assets, map behavior, time switching, unlock logic or runtime implementation was added.
- Commits: `9603d4e` (`SCENE_BIBLE.md`), `a62e99f` (`WORLD_TRAVEL_SYSTEM.md`).

## Visible sprite trace merged into existing Scene Lab load messages — 2 Jan 2027

- User tested build `20270102d`; log still showed the legacy-looking NPC and saved-draft messages, with no standalone `SPRITE LOADER ENTERED` / `SPRITE DRAFT RESPONSE` / `SPRITE LOAD DIAGNOSTIC` lines.
- To make the next test unambiguous even if standalone diagnostic lines are obscured or the user is looking at a different load sequence, the existing NPC hydration and final draft hydration log messages now include a `SPRITE TRACE` prefix, scene ID, build marker, draft props count, selected sprite source and final sprite count.
- New versioned asset `scene-lab-live-20270102e.html`; Worker route and diagnostic endpoint updated. Commits: `5879a17` (HTML), `921ea89` (Worker).
- Next: deploy Worker production, verify `/__diagnostics/scene-lab-build` reports `assetPath` ending `20270102e.html` and `hasSpriteTraceMarker: true`, then test again. The combined trace should be visible in the same lines where NPC placements and draft completion are currently shown.

## Leo terrace farewell remains his repeat response — 2 Jan 2027

- After Begoña's no-money service sequence completes, Leo's aftermath dialogue now sets `leoTerraceFarewellDone` while keeping Leo visible at the table.
- Subsequent TALK interactions with Leo return only: “See you tonight, amigo!” They no longer restart his initial drink request or the Begoña service sequence.
- Commit: `375ce25`.
- Source change committed; deployment and browser QA remain outstanding.

## Unconditional sprite loader execution diagnostics — 2 Jan 2027

- After user tested the single-loader build, their publish log still showed NPC placements followed by saved-draft completion, with no sprite diagnostic lines.
- Inspected deployed `scene-lab-live-20270102c.html`: the single active loader does contain draft/published sprite reconciliation and diagnostic calls before the NPC log. The user log therefore contradicts the expected execution order.
- Added unconditional `SPRITE LOADER ENTERED` at the function entry and `SPRITE DRAFT RESPONSE` immediately after the draft GET, including HTTP status, exists flag, props type and count. Added these markers to the diagnostic endpoint.
- New versioned asset `scene-lab-live-20270102d.html`; Worker route updated to it. Commits: `9791da1` (HTML), `929f48e` (Worker).
- Next: deploy Worker production, confirm endpoint reports both marker booleans true and duplicateLoaderCount 1, then reload scene. If entry marker absent despite endpoint true, the app is not invoking this asset/function; if entry marker appears but response absent, inspect network/API failure; if propsCount=0, compare live publish API data.

## Leo TALK requires Juan to be seated — 2 Jan 2027

- Updated the Leo TALK handler in `index.html` to check `juanSeatedAtTerrace` before starting Leo's conversation.
- If Juan is standing, TALK is blocked with a short in-game prompt telling him to take a seat first. LOOK remains available while standing.
- Commit: `34eabbb`.
- Source change committed; deployment and browser QA remain outstanding.

## Duplicate Scene Lab loader override fixed — 2 Jan 2027

- Root cause of missing sprite diagnostics despite the correct HTML being served: the Scene Lab HTML contained two global `async function loadSceneHotspotDraft(sceneId)` declarations. The later legacy declaration overrides the earlier updated declaration at script evaluation time. It contained no sprite diagnostics or sprite restoration logic.
- Created `scene-lab-live-20270102c.html` with the duplicate loader removed, leaving exactly one declaration containing the sprite draft/published reconciliation and diagnostic logging.
- Worker now serves the new versioned asset and the diagnostic endpoint reports `duplicateLoaderCount` using a simple string count.
- Commits: `e215eda` (single-loader HTML), `d9d7cd2` (Worker route), and follow-up diagnostic count update recorded separately.
- Required: deploy Worker production, call `/__diagnostics/scene-lab-build`, confirm `assetPath` ends in `20270102c.html` and `duplicateLoaderCount` is `1`, then test Scene Lab reload. This is the first fix addressing why the correct HTML was loaded but the old loader function still ran.

## Leo remains seated when Juan stands — 2 Jan 2027

- Fixed the terrace departure callback: finishing Begoña's service beat after Juan stands no longer marks Leo as having left or hides the Leo terrace actor.
- Leo remains visible and available at the table after Juan gets up. His seated two-frame idle and speaker portrait are unchanged.
- Commit: `bdf3f55`.
- Source verification completed. Deployment and browser QA remain outstanding.

## Explicit Scene Lab route and production asset diagnostic endpoint — 2 Jan 2027

- Continued investigation after versioned asset route deployment still did not produce visible diagnostics.
- Worker now responds to `/scene-lab.html` with a no-store 302 redirect to `/scene-lab-live-20270102.html?build=bdba72d`, making the resolved document URL visible in the browser. The versioned asset response is also marked `cache-control: no-store` and `x-lsj-scene-lab-asset: versioned-bdba72d`.
- Added public read-only endpoint `/__diagnostics/scene-lab-build`. It fetches the exact versioned asset through `env.ASSETS` and reports HTTP status, byte count, and booleans for the sprite diagnostics, empty-draft recovery logic, and build marker. This separates static asset delivery from browser/UI execution.
- Commits: `580a0d2` (redirect + no-store asset response), `bccc461` (diagnostic endpoint).
- Required next step: run the Worker production workflow on current `main`. First visit `/__diagnostics/scene-lab-build`; expected all three booleans true and HTTP 200. Then visit `/scene-lab.html`, which should visibly redirect to the versioned URL and show the new load diagnostics when selecting a scene. Do not claim completion until the endpoint confirms the content.

## Leo's Cervecería 101 daytime terrace sequence — 2 Jan 2027

- Added canonical dialogue data for Leo's request, Begoña's Leo-specific terrace order exchange, and Leo's farewell.
- Game Runtime and Scene Lab both use the same dialogue source and the existing Begoña interior-to-terrace walk, Juan seating, and return route. When Begoña returns inside, Leo says he is no longer thirsty, says he will return for the party that night, and leaves the daytime terrace.
- Runtime flags: `leoTerraceOrderRequested` gates the service/farewell branch; `leoLeftCerveceria` records his departure. Leo's daytime actor is hidden after the farewell. The night party and later appearance are not implemented.
- Updated `NPC_BIBLE.md`, `SCENE_BIBLE.md`, and `PUZZLE_PLOT_BIBLE.md`.
- Commits include runtime/dialogue wiring and documentation; latest source commit checked: `f333cebc70d166139f05ee3848c9b4af60de6040`.
- Validation: the canonical dialogue graph test passed. The broader Validate Scene Lab workflow still reports 42 failures across existing Scene Lab/navigation/NPC/patinete tests, so the overall suite is not green and those failures have not been attributed to this dialogue change. The Deploy Leisure Suit Juan workflow completed successfully for the latest source commit.
- Still required: browser QA in both Production and Scene Lab, including the full Leo → Begoña → terrace order → Begoña return → Leo departure path, plus refresh/save-state verification. Do not call the feature fully QA-approved until those checks pass.

---

## Leo speaker portrait wired — 2 Jan 2027

- The uploaded transparent portrait is now the canonical speaker image for Leo: `assets/characters/leo/leo-speaker-portrait.png`.
- Updated the Cervecería 101 exterior seated actor to use the speaker portrait and to identify the dialogue speaker as `LEO` rather than the longer display label. The seated two-frame idle and 1500 ms interval are unchanged.
- Updated the dialogue engine's speaker portrait fallback so `LEO` resolves to the uploaded asset path.
- Commits: `4d77f1a` (scene actor) and `9870579` (dialogue portrait resolver).
- Source wiring is committed. Refresh/deployment and browser QA are still required to confirm the uploaded image resolves, transparency displays correctly, and the portrait appears during LOOK/TALK without affecting other speakers.

## Versioned Scene Lab asset route for Worker production — 2 Jan 2027

- Repeated Worker deployments succeeded but Wrangler only uploaded `worker.js.map`, not the modified `scene-lab.html`. The production URL therefore continued serving stale Scene Lab HTML.
- Added a byte-for-byte versioned copy `scene-lab-live-20270102.html` containing the sprite diagnostics and empty-draft recovery logic. Updated Worker routing so requests to the stable `/scene-lab.html` URL are served from that new versioned asset path.
- Commits: `2eff160` (new versioned HTML asset), `9899251` (Worker route). This avoids relying on Cloudflare detecting a modification to the existing static asset path.
- Required verification: Worker deployment must list `scene-lab-live-20270102.html` as a new/modified uploaded static asset. Then request `/scene-lab.html` and confirm returned HTML contains `SPRITE LOAD DIAGNOSTIC` and the asset refresh marker. Only after both checks should user be asked to reload and test.

## Force-refresh Scene Lab static asset in Worker deployment — 2 Jan 2027

- User confirmed sprite load diagnostics were still absent after Worker production deployment.
- Inspected Cloudflare Wrangler deployment logs for run `53274542516`: Wrangler reported 2264 assets and only one new/modified static asset, `/.wrangler/tmp/deploy-.../worker.js.map`. It did not report `scene-lab.html` being uploaded, despite source containing the new diagnostic code.
- Added a harmless HTML comment marker to `scene-lab.html` (`LSJ Scene Lab asset refresh: sprite-load-diagnostics bdba72d`) to force a new static asset hash. Commit: `0c86667`.
- Next Worker deployment must be inspected to confirm Wrangler uploads the changed `scene-lab.html` asset. Do not claim the diagnostics are live until the deploy log lists that asset and the live page shows the diagnostic lines.

## Sprite reload diagnostics and empty-draft recovery — 2 Jan 2027

- User confirmed Juan's Living Room Scene Lab reload showed no placed sprite and no sprite-specific load log, although publish verification had confirmed `placed-polaroid-camera` in the live gameplay record.
- Root cause in current Scene Lab selection logic: a present but empty `draft.props` array was treated as authoritative whenever the draft timestamp was newer than the published timestamp. An empty array could therefore mask non-empty published props.
- Scene Lab now logs draft props and timestamps before reconciliation, logs the published props/timestamp and selected source, and prefers a non-empty published sprite list when the draft sprite list is empty. A deliberately removed sprite remains removed when both draft and published arrays are empty.
- Code commit: `bdba72d`. Pages validation/deployment and browser reload verification remain required. After deployment, inspect both `SPRITE LOAD DIAGNOSTIC` lines and `Loaded live gameplay placed sprites`.

## Scene Lab restores latest published sprite placements — 2 Jan 2027

- User confirmed the publish log contained the Polaroid in LIVE SPRITES VERIFIED, but the placement did not appear saved when returning to the editor.
- Root cause in Scene Lab hydration: `loadSceneHotspotDraft()` restored `props` from the draft, but unlike scripted routes and NPC placements it never reconciled placed sprites against the latest published gameplay record. A stale/empty draft snapshot could therefore hide a sprite that was already present in the live record.
- Scene Lab now compares the published timestamp with the draft timestamp and restores `published.props` when the live snapshot is at least as new. If no draft exists, it also attempts to restore props from the published record. The load log prints the source and exact placed-sprite geometry for verification.
- Commit: `99defdd`. Validate and deploy Pages, then hard-refresh Scene Lab on `living-room` and confirm `Loaded live gameplay placed sprites` reports the Polaroid and the canvas shows it. Also confirm a subsequent edit/save and refresh preserves it.

## Sprite publish JSON logging and draft persistence — 2 Jan 2027

- Scene Publish now emits an explicit EDITOR SPRITE JSON status line containing the placed scene.props payload, plus readable sprite digests after draft read-back and live gameplay read-back.
- Post-publish draft verification now compares props as well as hotspots, NPC placements and scripted routes. Live mismatch feedback explicitly identifies placed-sprite data.
- Fixed the Worker publish path to copy the published props array back into the saved scene draft. Previously the gameplay record retained sprites, but the publish-time draft snapshot omitted them.
- Production deployment, automated validation and browser log inspection are required before treating the change as live.

## Sprite Placer wheel scaling — 2 Jan 2027

- Removed the four large corner resize hit-targets that could intercept pointer selection and make a placed sprite difficult to grab.
- Placed sprites now move by clicking and dragging anywhere inside the visible sprite bounds.
- Hover over a placed sprite and roll the mouse wheel to scale it proportionally in 8% steps. Scaling keeps the sprite centre fixed (clamped to the 960 × 540 scene), updates the numeric width/height fields and autosaves the scene draft.
- Updated the Sprite Placer help text to explain the new controls.
- Commit: `caad7fc`. Automated validation and production page verification remain pending.

## Sprite draft save isolation — 2 Jan 2027

- Fixed a save-order flaw in `saveSceneDraftNow()`: Scene Lab now PUTs the scene draft (including `props`) and verifies its Cloudflare read-back before attempting the separate scale-draft PUT.
- Previously, both requests ran in `Promise.all` and any unrelated scale endpoint failure aborted the function before it read back the scene draft. That could report the sprite save as failed even when the scene draft PUT had succeeded, leaving the actual sprite persistence unverified.
- A scale save failure is now reported separately and cannot invalidate a verified sprite/scene draft save. A failed scene PUT or mismatched `props` read-back still reports `SAVE FAILED`.
- Commit: `858b2d2`. GitHub Pages deployment and browser refresh round-trip remain to be checked. Cloudflare Worker production deployment is separate and has not been run as part of this change.

## Sprite Library selection fix — 2 Jan 2027

- Fixed a selection-reset bug in the Sprite Library change handler. Rebuilding the dropdown now preserves the selected asset instead of resetting it to the blank option.
- “PLACEABLE SCENE SPRITES” is the asset catalogue (currently the Polaroid camera path). “PLACED SPRITE” is the list of instances already added to the currently selected scene; it is empty until a sprite is dragged onto the canvas or added with the button.
- Commit: `f294f0e`. Deployment and validation are pending.

## Scene Lab placeable sprite library — 2 Jan 2027

- Changed the Sprite Placer library from the five hard-coded character portrait/movement PNGs to a dedicated placeable-scene-sprite catalogue.
- The library now exposes only `assets/scene-sprites/polaroid-camera.png`. Inventory artwork remains under `assets/inventory/` and is not offered as a scene placement; character animation and speaker portraits are likewise excluded.
- Renamed the selector to “PLACEABLE SCENE SPRITES” and clarified the folder separation in its help text. The existing drag-to-place, placement editing, autosave, publish and shared gameplay renderer are unchanged.
- The camera path matches the v04 asset ZIP. The ZIP still needs to be imported through Production Upload Manager before the PNG can load at runtime. The current GitHub tree does not contain binary assets from that ZIP, so this code change does not itself upload the image.
- Automated validation, Pages deployment and browser QA remain to be checked.

## Sprite Library dropdown and drag-to-place — 2 Jan 2027

- Replaced the manual asset-path entry with a Sprite Library dropdown and a draggable source tile. Drag the selected sprite tile onto the scene to create a placed sprite at the drop point; placed sprites remain draggable and resizable on the canvas.
- The initial dropdown is limited to the five character sprite PNG paths currently visible in the repository's recursive Git tree. The repo currently has no dedicated props/sprite asset folder or complete scene-art asset manifest, so the list is not yet a full catalogue of Cloudflare-hosted art. Expand it from the canonical Upload Manager asset catalogue before treating it as complete.
- Commits: `0eafdb4` (dropdown and drag-to-place), `5ed3c56` (limit initial library to character sprite assets).
- Browser QA/deployment still pending.


## Scene Lab Sprite Placer & Scaler — 2 Jan 2027

- Added a reusable placed-sprite data contract (`scene.props`) with safe asset-path and 960×540 geometry validation in the shared Scene Registry and Cloudflare Worker scene-draft/publish pipeline.
- Added `RuntimeSceneVisuals.drawPlacedSprites()` and wired it into both Scene Lab and the playable game, so authored decorative sprites use the same scene data and renderer.
- Added Scene Lab Sprite Placer & Scaler controls: add an asset by project path, select/remove placements, drag on canvas, edit X/Y/width/height/rotation, flip horizontally, toggle visibility, autosave, publish and read back.
- Commits: `e6b45f8` (Worker draft contract), `a4da4e5` (shared sprite renderer), `cd4c48a` (game runtime), `9fc0332` (Scene Lab controls), `9b5c443` (draft persistence), `8c7bf34` (canvas dragging), `5dd0935` (Worker publish), `4440c23` (registry validation), `08c7d19` (publish/readback), `7d5b99d` (sprite-only draft acceptance).
- Not yet browser-tested or deployed. Workflow runs and live Scene Lab/game parity must be checked before calling this complete. No existing scene prop placements were added or changed.

## Begoña conversation approach distance — 1 Jan 2027

- User asked for Juan to stand a little closer to Begoña during conversation, while preserving the established side-on positioning rule.
- Current runtime actor hit testing supplied fixed left/right interaction points 90 px from every NPC. The Begoña interior definition had no per-character override.
- Added canonical Begoña interaction points at (665,410) and (805,410) around her (735,395) spawn. These are 70 px horizontally offset and remain on the walkable floor below the bar counter.
- Extended the shared runtime actor hit test to prefer authored character.interactionPoints; all other NPCs retain the existing 90 px fallback. This keeps Scene Lab and playable runtime on the same actor renderer.
- Added a regression test for authored side-position overrides and retained the default-distance test.
- Source changes are committed on main; automated test execution and browser visual QA remain pending. Do not claim the live game has changed until the GitHub Pages deployment and browser check are confirmed.

## Scene-aware loading and progress UI — 30 Dec 2026

- Replaced the all-game startup preload with scene-aware loading. Startup now warms Juan's core movement sprites, essential interface/portrait/key art, and only the opening scene's background, state layers, bump map, scooter (if present), and enabled NPC sprite sets.
- Scene background images are now created lazily, so the browser does not request every scene background during startup. Other scene artwork and actor sprite objects are created only when that scene is first prepared.
- Scene-to-scene transitions now prepare the destination artwork before activating the destination. A compact purple/gold progress strip appears centred inside the game viewport; the previous scene remains visible underneath while assets load. The strip is hidden again when the destination is ready.
- Destination scene assets are cached after first preparation, so revisiting a scene does not repeat the loading progress. NPC idle, idle-frame, walk, talk and head-overlay images are included in readiness checks.
- Patinete arrival now waits for destination scene readiness before applying the arrival position and continuing the Ferri entrance sequence.
- Commits: `0582d313` (on-demand scene loading), `6b37ec24` (defer ride arrival until ready), `c10fce1f` (lock gameplay input during scene load).
- GitHub Pages deployment and automated validation for the latest commit are pending. Browser cold-cache QA remains outstanding, including slow-network transitions, missing assets, mobile layout and scene revisits.
## Confirmed root cause: Worker route still required password for draft GET — 30 Dec 2026

- Traced the full deployed request path, not just `sceneDraft()`. Although `sceneDraft()` permits read-only GET, the outer `worker.js` router unconditionally called `authorized(request,env)` for every `/__updates/api/scenes/:id` request before invoking it. Thus the passwordless GET added in Scene Lab returned HTTP 401 after refresh and the loader silently fell back to static source geometry with a visible load error.
- Corrected in `worker.js` commit `ebb63031`: GET is now exempt from the admin-password check for this read-only scene draft endpoint; PUT remains password-protected. OPTIONS handling unchanged. This matches the read-only design already implemented in `sceneDraft()`.
- GitHub Pages and validation workflows were triggered by the push. Cloudflare Worker production deployment is separate and explicitly gated by `deploy_production` input defaulting false in `.github/workflows/deploy-worker.yml`. Do not claim production fix until Worker deploy runs with explicit user approval and then test actual GET response + browser refresh.
## Root cause: draft reload was incorrectly gated by publish password — 30 Dec 2026

- User clarified the actual requirement: after editing and saving a hotspot, refreshing the Scene Lab browser page must restore the edited geometry. Password/authentication was a distraction.
- Confirmed `worker.js` scene draft GET is read-only and does not require `sceneLabWrite` or an admin password. However `loadSceneHotspotDraft()` returned immediately when the Scene Publish password input was empty. After a full browser refresh that field is empty, so the saved Cloudflare draft was never fetched and static source hotspots were displayed.
- Fixed in `scene-lab.html` commit `ee842eb6`: removed the password gate and auth header from read-only draft GET; load current scene draft on Scene Lab startup and on scene selector changes. Publish and PUT remain password-protected.
- Pending deployment and true round-trip test: edit Bed → save/publish → hard refresh Scene Lab without entering password → verify loaded draft log and Bed bounds remain edited. This is the first fix that directly addresses reload hydration.
## Shared in-memory Scene Lab authentication state — 30 Dec 2026

- User confirmed password is entered to publish, but hotspot autosave still reports missing password.
- Added `sceneCloudAuthPassword` in the Scene Publish scope and `rememberSceneCloudPassword()` in commit `dda58422`. Both password inputs populate this in-memory auth state; autosave and publish resolve credentials from the same state. The password is not persisted to storage or logged. Autosave can reuse the password entered for publishing during the current page session.
- Pending deployment and user test. User should not need to deploy manually; monitor GitHub Pages workflow and report when successful. Test: enter password once, drag Bed, wait for autosave verification, refresh and confirm geometry.
## Hotspot autosave password hand-off correction — 30 Dec 2026

- User dragged Bed; geometry visibly changed, but autosave log said Upload Manager password was missing.
- Updated both autosave and publish password resolution to trim the shared password inputs and check the existing Scene Lab Upload Manager password field IDs as fallbacks. Shared password sync now normalizes whitespace. Commit `b37984c1`.
- Pending deployment and test: enter password once, drag Bed, verify autosave line appears without requiring Publish. Do not claim persistence until read-back and refresh prove it.
## Bed hotspot drag targeting correction — 30 Dec 2026

- User identified the failing interaction: dragging the Bed hotspot in Villena bedroom.
- Updated `js/scene/hotspot-editor.js` commit `5d02e6e5`: drag now stores the selected hotspot index at pointerdown and uses that stable index throughout pointermove/up. This prevents selection changes during refresh from redirecting the drag. List selection explicitly reports the selected hotspot and drag instruction; pointerdown reports move/resize target; pointerup reports whether geometry actually changed; pointercancel reports cancellation.
- The canvas still supports direct hit selection for overlapping hotspots, but when a hotspot is selected in the list, the geometry handles and drag state remain bound to that selected item.
- Pending deployment and test specifically: select Bed in hotspot list, drag its interior or a corner, confirm X/Y/width/height change, publish, hard refresh, confirm retained.
## Exact hotspot geometry diagnostics — 30 Dec 2026

- User still reports hotspot reverting after refresh despite draft and live record read-back.
- Added chronological Scene Publish diagnostics in commit `40cca7a7`: draft-load line now includes each hotspot ID and bounds; post-publish draft verification logs the complete ID/name/x/y/width/height digest and separately logs the editor publish payload digest.
- Purpose: compare the user's edited geometry at publish time, persisted Cloudflare draft and reload time. This identifies whether the editor is mutating the wrong hotspot, payload is stale, or draft reload/runtime reverts it. Pending deployment and user screenshot of the log after editing one known hotspot and publishing.
## Scene Lab runtime hotspot array sync — 30 Dec 2026

- User reports the hotspot still reverts after refresh even though Cloudflare draft and published gameplay read-backs match the sent 13-hotspot payload.
- Found another separate in-memory consumer: Scene Lab interaction hit areas are materialized once at startup as `const hotspots=LSJSceneData.map(createSceneLabHotspots)`. The editor and publish payload use `SceneRegistry` objects, but the live Scene Lab interaction array remained the original static copy. Draft loading updated registry only, so the editor could show saved geometry while the actual scene hit-area overlay continued using old geometry.
- Added `syncSceneLabHotspotRuntime(sceneId)` in commit `818ce87f`: it copies canonical registry hotspots into the corresponding Scene Lab scene definition and rebuilds that scene's runtime hit-area array in place. Called after every editor change and after loading a Cloudflare draft. This keeps editor, published source and Scene Lab runtime hit areas aligned.
- Pending deployment and verification: edit hotspot, publish, hard refresh, confirm editor geometry and clickable runtime hit area both reflect new coordinates. Do not mark resolved before this round-trip.
## Refresh reversion: verify persisted draft after publish — 30 Dec 2026

- User clarified the edited hotspot remains visible until refresh; only after refreshing Scene Lab does the old hotspot return. This means the editor's in-memory state changes, but persisted draft state is not surviving the round-trip.
- Added a second post-publish read-back of `/__updates/api/scenes/:sceneId` (draft endpoint), authenticated and no-cache, comparing `draft.hotspots` exactly to the payload sent. If it differs, Scene Publish now reports that refresh would restore old data instead of reporting only live gameplay verification. Commit `708ae28c`.
- The existing live gameplay GET remains in place. Together these distinguish draft persistence from published gameplay persistence. Pending deploy and test.
## Single-source hotspot editor correction — 30 Dec 2026

- After the `047a3de2` synchronization patch, user still reports Scene Lab refresh restores old hotspot geometry.
- Removed the dual-copy approach entirely in `scene-lab.html` commit `9acced9b`: `LSJHotspotEditor` now receives the actual `SceneRegistry` scene objects (`sceneIds.map(id=>sceneRegistry.get(id))`) instead of `LSJSceneData` clones. The editor and publish payload therefore mutate/read the same object. Draft loading updates that same object and refreshes the editor. Removed the previous copy-back callback and duplicate LSJSceneData assignment.
- This establishes SceneRegistry as the single source of truth for Scene Lab hotspot edits and publish. Pending Pages deploy and full verification: edit geometry, publish, refresh, confirm geometry retained; check Production runtime.
## Root cause: Scene Lab hotspot editor and publish registry were separate copies — 30 Dec 2026

- User confirmed that publish logs reported `LIVE GAMEPLAY VERIFIED` but refreshing Scene Lab still showed the old hotspot.
- Confirmed root cause in `scene-lab.html`: `LSJHotspotEditor.attach` edits `LSJSceneData`, while `currentSceneDefinition()` and the publish payload read `sceneRegistry.get(sceneId)`. `SceneRegistry.register()` deep-clones each scene, so these are distinct objects. The editor changed one copy, while autosave/publish serialized the untouched registry copy. The read-back comparison passed only because it compared Cloudflare to that same stale publish payload.
- Fixed in commit `047a3de2`: hotspot editor `onChange` now synchronously copies the edited hotspot array from `LSJSceneData` into the matching registry scene before dispatching autosave; draft loading updates both copies before refreshing the editor.
- This is the actual data-flow bug behind stale hotspot publication. Pending deploy and end-to-end verification: edit hotspot → confirm autosave/publish payload changes → publish → refresh Scene Lab → confirm changed geometry persists → open Production and verify.
## Published hotspot live-record verification — 30 Dec 2026

- User reports dogs are now normal after publish, but edited hotspot is still not visible/saved in gameplay.
- Existing Scene Publish flow verified the draft PUT/GET round-trip, then trusted the POST publish response/count without fetching the published gameplay record.
- Added a no-cache GET to `/__updates/api/scenes/:sceneId/publish` after successful POST and exact JSON comparison of `published.hotspots` against the editor payload. Scene Publish now only reports `LIVE GAMEPLAY VERIFIED` if the actual live record matches; otherwise it logs the mismatch or read-back failure. Commit `05457cf5`.
- Pending: Pages deploy and test in Production. If live record verifies but gameplay still shows old hotspot, next investigation is runtime load/cache/scene ID and hit-test rendering, not Worker persistence.
## Scene Publish chronological status log — 30 Dec 2026

- User requested that status messages appear beneath each other rather than replacing the previous message.
- Changed Scene Publish status from a single overwritten paragraph to a scrollable chronological log. Every `scenePublishStatus(...)` call appends a timestamped line, preserving password/draft-load, autosave, click, validation, publish and error stages. Commit `91540544`.
- Pending Pages deployment and user verification. This is diagnostic visibility only; it does not itself fix persistence.
## Hotspot editor handle scope correction — 30 Dec 2026

- User screenshot after entering the Scene Publish password showed `Could not load hotspot draft · hotspotEditor is not defined` before clicking Publish.
- The targeted refresh call referenced a lexical `const hotspotEditor` across Scene Lab code sections. Changed to a window-scoped handle `window.lsjHotspotEditor`, assigned at attach time and invoked with optional chaining. Commit `b56a46b5`.
- Pending deployment and browser verification. The status should return to `Loaded saved hotspot draft…` without error, and draft refresh must not dispatch the main scene selector change or reset actors.
## Scene Lab hotspot refresh / actor twitch regression — 30 Dec 2026

- User clarified that hotspot selection loss and dog/actor twitching occur after changing a hotspot and clicking publish, across scenes.
- Root cause found in `loadSceneHotspotDraft`: after replacing `currentSceneDefinition().hotspots`, it dispatched a synthetic `change` event on the main Scene Lab scene selector. That invokes `resetLabScene`, which resets the entire scene and calls `runtimeSceneActors.reset(sceneId)`. This unnecessarily resets actor positions, animation frames, idle timers and sprite image objects during a hotspot-only draft refresh, explaining the all-scene actor twitch/reset symptom and disturbing hotspot selection.
- Fixed in commits `c9b8dc89` (hotspot editor exposes targeted `refresh()`), `ef777b64` (draft load refreshes only the hotspot editor, not the scene selector), and `732d805d` (Scene Lab retains the hotspot editor handle).
- Pending: deploy latest Pages build and test: select/edit a hotspot → publish or load draft → hotspot list remains selectable → dogs/actors remain stable. Do not mark resolved until browser verification.
## Scene Lab shared Upload Manager password — 30 Dec 2026

- Root cause of the repeated “Hotspot changes are waiting” message: autosave reads `#scene-publish-password`, while the existing Scene Lab cloud credential field is `#scale-cloud-password`. The two fields were independent, so entering the password in the Character Scale/Cloud section left Scene Publish empty.
- Fixed in `scene-lab.html` commit `bd49995c`: both Scene Lab password fields now mirror each other on input, and changing either triggers saved hotspot draft loading. This preserves the existing field and avoids requiring duplicate password entry.
- Pending: verify latest Pages deployment, then edit a hotspot and confirm the Scene Publish status reports a verified Cloudflare read-back after refresh.
## Hotspot draft round-trip and Pages deployment — 30 Dec 2026

- Scene Lab now loads the selected scene's saved Cloudflare hotspot draft after the Upload Manager password is entered and when a scene is opened. Saved draft hotspots replace the in-memory canonical scene hotspot list for that Scene Lab session.
- Commits: `2ec0d076` (load saved hotspot draft) and `aeb65bd5` (load after password entry).
- Pages deployment exposed a workflow issue: rerunning a failed deploy job in the same workflow run can leave multiple artifacts named `github-pages`, causing `actions/deploy-pages` to fail with “Multiple artifacts named github-pages”.
- Fixed `.github/workflows/deploy-pages.yml` to use a unique artifact name per run and attempt, pass that exact name to the deploy action, and avoid cancelling an in-progress Pages deployment when a new commit arrives. Workflow fix commit: `d7d75655`.
- Pending verification: clean Pages deployment from latest `main`, then browser-test hotspot edit → Cloudflare draft autosave → refresh/reopen → draft restored → publish → Production runtime. Do not mark resolved until this round-trip passes.
- The Scene Lab validation workflow currently reports two known unrelated failures concerning the universal 85% scooter ride scale and canonical José dialogue data. Keep these visible; do not silently weaken or rewrite those tests as part of the hotspot fix.
## Hotspot save correction — 30 Dec 2026

- Fixed a scene-index mismatch: the editor had treated the filtered Scene Lab dropdown index as the index into the full canonical scene array. When the scene bible filtered scenes, edits could be applied to a different scene than the one displayed/published. The editor now resolves the selected scene by its stable scene ID.
- Hotspot geometry and interaction definitions are now included in the Cloudflare scene-draft autosave as well as PUBLISH ALL SCENE CHANGES. The Worker draft validator and merge path now validate and persist hotspot arrays.
- Commits: editor `5a809207`; Scene Lab scene-ID binding `844bfea6`; Worker draft validation/persistence `7261f9e6`; autosave payload `4d3ae7ed`.
- Pending: deploy latest GitHub Pages and approved Cloudflare Worker versions, then browser-test autosave, reload, publish, and Production runtime. Do not call this fixed/live until both deployments and persistence round-trip are verified.

## Juan's Garden hibiscus harvest — 30 Dec 2026

- Added a dedicated `Hibiscus flowers` sub-hotspot over the flowers in the terracotta pot. It is separate from the existing `Terracotta flowerpot` hotspot and does not change the Ring-under-pot puzzle.
- LOOK describes the bloom; PICK UP without scissors gives a clear tool hint; using inventory item `Scissors` on the flower hotspot grants `Hibiscus` once.
- Persistent one-time flag: `gardenHibiscusHarvested`. The pickup uses the shared declarative scene action adapter, so the same canonical scene data/action path is available to Production and Scene Lab.
- Implementation commit: `4dd030144d9a4a9db08851b1d54a76a5d6364bcc`. Puzzle bible update follows in the same pass.
- Pending: syntax/automated regression checks and visual placement verification in Scene Lab. The hotspot rectangle is an initial placement and must be checked against the actual Garden background before calling the placement visually approved.

## Ferri theft and Clara cocktail barter — 27 Dec 2026

- Juan has no money. USE on the Ferri counter triggers one randomly selected fake request from a list of ten impossible tools. José walks to the stockroom; the request is one-shot and persisted in `ferriJoseDistractionUsed`.
- While José is away, Juan may PICK UP exactly one of the six real merchandise items. The pickup enters inventory as unpaid stock and sets `ferriToolAttempted`.
- On attempting to leave Ferri, the shop ledger removes unpaid merchandise from inventory and José calls Juan back. The one-shot distraction is not restored.
- José explains the Clara barter: bring him **Rosewater**, the first named ingredient for the special love-potion cocktail, and he will trade one proper tool per ingredient. Rosewater source and remaining ingredients are TBD, not to be invented.
- Critical bug fixed: the action adapter previously received no `setFlags` callback from the main interaction path, so `flagsOnStart` never reached runtime gameplay flags. `index.html` now passes it. This was a likely reason the distraction/pickup gate appeared unchanged.
- Commits: randomized adapter `ba1550c9`, ten requests `6c9ac837`, action flag callback/dialogue `3928fc2d`, one-shot enforcement `df56f1b3` / `3d06bf2b`, plot bible `9317ef85`.
- Tests and deployment pending. Verify in browser: counter USE starts José sequence; request is one of ten; exactly one pickup succeeds; second pickup and second distraction fail; exit confiscates item and shows Rosewater barter; earned tools later must be marked paid.

## NPC interaction and José stockroom test build — 27 Dec 2026

- Character approach candidates now use left/right positions with 104–140px separation at the NPC foot anchor. The existing pathfinder still chooses among reachable side positions; no front/back candidates are offered for NPCs.
- Speaker portrait visibility is explicitly restored for non-system speakers. José LOOK/TALK uses his uploaded idle master artwork as the portrait. LOOK remains in the lower text box; TALK remains in the upper floating dialogue overlay.
- José's scripted sequence now supports multiple outbound waypoints, hides him fully during the five-second stockroom wait, then unhides him for the return to his exact starting position/facing. His authored counter clip remains active during the visible approach, so he is occluded by the counter rather than drawn over it.
- Ferri distraction route test waypoints: (535,405) → (590,405) → (680,405) → (710,365), followed by full hide for 5 seconds and return. This is a first test route, not visually approved; verify it against the actual stockroom doorway. If the route is visibly wrong, adjust authored waypoints and occlusion geometry, not by bypassing the counter clip.
- Commits: actor sequence 3db763d3, hidden timer fix 2476ac1f, Ferri route 8124b507, side spacing/portrait visibility 584593ad, counter occlusion fe28cc0a.
- Test/deploy workflows and live visual QA are pending.

## José Ferri stockroom route visual requirement — 27 Dec 2026

- User clarification: José must leave from behind the counter to enter the stockroom. His scripted route must use the staff-side access, not cross the customer side or pass through the counter.
- He must be fully occluded by the counter/doorway when the artwork says he is behind it. Never show a half-visible/clipped sprite. Do not treat bypassing the counter clip as a finished solution.
- Choreography: start behind counter → move through staff-side stockroom entrance → fully disappear behind the counter/doorway → wait five seconds inside → return via the same staff-side route to original position.
- Scene Bible updated. Runtime visual implementation and in-game QA remain outstanding.

## Interaction presentation fixes — 27 Dec 2026

- User's standing requirements: Juan must stand beside an NPC with a clear gap for LOOK/TALK, never directly in front; all spoken text must appear in the floating top dialogue panel, never the lower status strip; lower-left speaker panel must show the active speaker portrait. These rules apply to every character and every future scene.
- Runtime change: NPC approach candidates now use left/right side positions with a 64–100px gap, at foot level. Character interactions do not use front/back positions.
- Runtime change: `say()` routes spoken lines into the floating dialogue overlay, including Juan and system lines; bottom status is cleared. José is no longer hidden by the Ferri distraction flag during normal rendering.
- Renderer change: depth-sorted NPC drawing now applies horizontal mirroring for left-facing actors and does not apply José's counter clip during his scripted walk sequence.
- José's lower-left speaker portrait currently reuses his approved idle master PNG for both LOOK and TALK. A dedicated portrait can replace it later without changing the interaction contract.
- Commits: dialogue/approach `116238f1`; depth-sorted mirroring `4072ea8e`; side approach foot-level correction `eec5d36c`; José portrait wiring `89872a35`; rulebook `da71de07`.
- Automated tests and live visual QA still need to be run. Confirm in-game that Juan remains beside José with a visible gap, both facing directions mirror, speech is only in the top floating panel, and José's idle image appears in the lower-left panel.

## Ferri automatic entrance approach corrected — 27 Dec 2026

- Replaced the hardcoded post-scooter destination `(245,430)`, which was below the entrance, with a target derived from the authored `exit-ferri-interior` bounds: horizontal centre and 22px beyond the bottom threshold. Current derived point: `(240,387)`.
- Aligned the Ferri entrance object's interaction point and hotspot approach points to `(240,387)` and `(300,387)`.
- The automatic route now only queues the interior transition when a valid path exists. If the entrance bounds are missing or blocked, it reports a system status instead of silently transitioning from the wrong location.
- Source commits: runtime `6a76430c`; scene approach `6b237334`. Regression commits: `57fc7d03`, `177cdadf`, `8da79d67`.
- Validation workflow #628 passed 212/212 tests. Pages deployment #1803 succeeded on commit `177cdadf` (includes the runtime and scene-data changes); test-only follow-up does not alter runtime code.
- Automated geometry/path regression is green. Live visual browser QA of Juan's feet against the entrance artwork remains outstanding.

## Runtime scene synchronization startup gate — 27 Dec 2026

- Found that published-scene GET requests and walkability-mask loads ran asynchronously while gameplay input was already enabled.
- Updated `index.html` so canvas clicks, context actions, interactions and save/load wait until all published scene requests and walkability-mask loads settle. Missing published records still use canonical GitHub scene data; unavailable masks retain polygon fallback.
- Loading feedback is routed through `GAME SYSTEM`, not presented as Juan dialogue.
- Runtime source commit: `e9a3d1f73172a71acc4e7319b68a830af2f26353`; regression test commit: `95c8c82ef06887bdd3d43c3412c2ab09d68acbef`.
- Validation workflow #623 passed 210/210 tests. Pages deployment #1792 succeeded on commit `95c8c82e`. Later documentation-only updates have a separate Pages redeploy.
- This closes the startup race in source; it does not prove the Cloudflare Worker is deployed or that published Garden geometry has been read back and visually tested.

## Latest repository audit — 27 Dec 2026

## José walking animation approved and runtime-configured — 27 Dec 2026
- User approved the four-frame face-swapped José walking proof.
- Created `Jose_Walk_Animation_v01_Upload.zip` with four separate transparent 360×430 RGBA PNG frames under `assets/characters/jose/walk/right/`.
- Updated `data/scenes/scenes.js` so NPC-014 José declares the four `walkFrames` at 180ms per frame. Existing `RuntimeSceneActors` already selects walk frames while the actor is walking and mirrors the right-facing cycle for leftward movement; no renderer code change was needed.
- Runtime configuration commit: `d4da0a5c6f6ac79d40dd8aebcec1a6efd8956641`.
- Remaining gate: upload the ZIP through the game's Upload Manager / asset store, preserving the exact paths. Then verify asset URL availability and browser rendering. José's roaming remains disabled and no stockroom walk choreography was added. Do not claim live animation until the upload and browser QA pass.


- Initial source-audit baseline: `1eb25cff115f7b5fbc07e4e63c2d6ad8be0b20f2`; subsequent runtime and documentation commits are recorded above.
- Pages workflow #1792 succeeded on runtime-fix commit `95c8c82e`. Latest Scene Lab validation workflow #623 passed 210 tests with 0 failures.
- Scene Lab central publisher, draft autosave, Worker snapshot publisher/read endpoint and Game Runtime published-scene reader are implemented in source. Their end-to-end Cloudflare Production behavior is NOT verified.
- No Worker deployment run was found in the current Actions history. Production deployment remains gated by explicit user approval and `deploy_production=true`.
- Ferri scenes are active. Runtime source currently targets exterior approach `(245,430)` after scooter arrival, then transitions to Interior. User-reported entrance overshoot remains open until checked against the actual artwork in a live browser.
- Highest-priority next task: deploy the Worker only after explicit approval, then verify Garden autosave → publish → KV readback → runtime parity and browser collision QA. Do not alter the user's authored avoid polygons.



## Ferri promoted to production + José stylesheet v3 candidate — 27 Dec 2026

- User explicitly requested: “make scene production, no draft. Then go on Jose”. Both Ferri scenes were promoted from draft to active in `data/scenes/scene-bible.json` (commit `636eb52a`). Documentation updated in `docs/SCENE_BIBLE.md` and `docs/OPEN_TASKS.md`.
- User confirmed upload of both replacement scene backgrounds: high-resolution Ferri interior and scooter-free exterior, retaining canonical paths `assets/scenes/ferri-interior/Ferri_Interior_Base.png` and `assets/scenes/ferri-exterior/Ferri_Exterior_Base.png`.
- Production scene status does not mean all geometry/live behavior has passed QA. Remaining: confirm Cloudflare asset overrides, visually inspect floor/obstacles, test scooter arrival, automatic walk into entrance, manual exit and return journey.
- Generated José stylesheet v3 visual candidate: broad/sturdy 45-year-old man, buzzcut, thick stubble, pointed nose with horizontal bridge, white-and-red Ferri uniform. Includes turnarounds, expression row, counter pose, side-view walk-cycle reference and an off-site guitar-performance reference. The guitar reference is not shop decor and is not to be rendered in Ferri interior.
- José v3 is a combined visual candidate, not approved transparent production frames. Await user's visual approval before frame production; preserve transparent RGBA standard and fixed foot anchors.
## Ferri interior, entrance flow and grounded player movement — 27 Dec 2026

- Generated a substantially higher-detail Ferri interior background at 1672×941 source resolution and prepared a 960×540 game-canvas asset. It is an independent background with no José sprite baked in and no guitar/instrument in the shop. Upload package: `Ferri_Interior_HighRes_v02.zip`, canonical asset path `assets/scenes/ferri-interior/Ferri_Interior_Base.png`. Awaiting user upload to Cloudflare asset store.
- Updated Ferri interior walkable floor to begin at y=415, below the counter footprint. Repositioned the exterior entry point to x=270,y=455 and added a dedicated visible open-entrance hotspot in the interior, with a walk-up approach point and an explicit reciprocal exit to Ferri Exterior.
- On successful scooter arrival at Ferri Exterior, Juan now dismounts beside the destination scooter, automatically walks across the forecourt to the left-hand entrance, then transitions into Ferri Interior. The entrance route is authored through the normal navigator and walk animation.
- Fixed a key movement inconsistency: player pathfinding used SceneNavigator (including walkability masks), but per-frame movement used SceneRegistry.isWalkable (polygon-only). This allowed movement through forbidden walkability-mask areas. Per-frame movement now uses the same SceneNavigator.isWalkable authority as pathfinding. Click destinations and scene entry points are normalized to nearest valid walkable floor positions, preventing high clicks from placing Juan's foot anchor in the air.
- Regression tests added for the Ferri entrance/exit, automatic arrival walk, and shared navigation collision authority.
- Commits: scene data `94e730a0`, runtime `1c1406ad`, tests `cbbc507f`.
- Still required: run CI and Pages deploy; user must upload the new interior ZIP through Upload Manager; then live QA the scooter arrival, automatic entrance transition, manual exit, and high-click movement in Garden and all other scenes. Do not claim live QA until performed.

## Scooter arrival choreography fix for Ferri — 27 Dec 2026

- User clarified the ride must continue through both selected intermediate scenery stages, then enter Ferri Exterior on the scooter. The ride animation must not stop at the last transit scene or reuse the departure scene as the arrival background.
- Root cause: PatineteGameRuntime preloaded the source scene background as the final arrival background, and it did not implement the bridge's `onSceneTransition` callback. The bridge therefore had no production callback to advance from the final transit stage into the destination ride-in.
- Fixed `js/scene/patinete-game-runtime.js`: destination scene background is now loaded and awaited in `transitionToDestination` after the final transit stage; the runtime then calls the bridge completion callback, which starts the rightward arrival animation from the left edge across the actual destination background. The old duplicate source-background preload was removed.
- Destination dismount now uses the destination scene's own scooter and approach coordinates, rather than the departure scene's scooter position.
- Fixed `index.html` completion handoff: after the ride/dismount completes, activate the destination scene through `transitionToScene`, then place Juan beside that scene's authored parked scooter. This is required so the overlay cleanup reveals Ferri Exterior, not the source scene.
- Added regression assertions in `tests/patinete-game-runtime.test.mjs` for destination background loading, final transit transition, destination scooter dismount and scene activation.
- Commits: runtime `01ea28f7`, host `d1fc1efa`, tests `f951078f`.
- Still required: CI pass, GitHub Pages deployment, then browser QA of a real scooter journey into Ferri. Do not mark as live/verified before those checks.

## Ferri scene work — 27 Dec 2026

- User approved proceeding with Ferri scenes first, then revising José's stylesheet. Ignore the unrelated Open/Close button issue for now.
- Added draft scene definitions `ferri-exterior` and `ferri-interior` in `data/scenes/scenes.js` and draft catalog records in `data/scenes/scene-bible.json`.
- Ferri is registered as world location `ferri`, outdoor with scooter access. `outside-juans-garden` now has a scooter connection to Ferri; Ferri has a reciprocal return connection. Destination arrival entry is `patinete-arrival` on the right side. Entrance is on the left. The two scenes connect by a walk exit.
- Exterior and interior backgrounds are separate 960×540 blockout PNGs packaged at `Ferri_Scene_Blockout_v01_Upload.zip` with canonical asset paths. Interior excludes José so he can be rendered as an independent NPC. No guitar/music props in shop.
- Initial geometry is provisional and must be reviewed/adjusted in Scene Lab. The scenes remain `draft`, not live/active. User must upload the ZIP via the asset manager before those paths resolve in runtime.
- Next: verify JS syntax and scene/world registry tests; inspect actual Scene Lab selection; revise José stylesheet v2 (buzzcut, thick stubble, pointed nose with horizontal bridge, broad shoulders, Ferri white/red uniform); then create separate transparent sprites and animation frames only after stylesheet approval.

## Repository audit and unified publisher cleanup — 27 Dec 2026

- Re-audited the current `main` branch. Current code now has the single Scene Publish panel and one `PUBLISH ALL SCENE CHANGES` action. Removed the remaining per-editor `SAVE TO GAMEPLAY` button/listener/method from Exit Editor and Avoid/Collision Editor, and removed the orphaned scale publisher function. Per-editor Cloud draft connect/load/save controls remain; they are draft controls, not gameplay publish actions.
- Updated the Scene Lab regression test to assert the central publisher and reject the obsolete per-editor gameplay-publish controls.
- Current source commits: test `85ed545e`, Exit Editor `c376057d`, Avoid Editor `7ea75c15`, Scene Lab scale cleanup `c10e9f38`. Current audited main head before this documentation update: `c10e9f389965119f08ed0403c1d8220b914f3bab`.
- Validation workflow `52102492455`: SUCCESS, 202 tests passed, 0 failed. GitHub Pages deployment workflow `52102492417`: SUCCESS.
- Cloudflare Worker production deployment is still NOT verified. `.github/workflows/deploy-worker.yml` is manual-only and requires `deploy_production=true`; no production deployment was initiated in this audit.
- Live Pages/Worker endpoints could not be independently fetched in this session. No Cloudflare KV readback of `scene-gameplay:v1:juans-garden`, no confirmation of the user's Garden polygon count, and no visual runtime collision QA are claimed.
- Highest-priority remaining work: obtain explicit production-deploy approval, run the Worker dry-run/deploy workflow, then test draft autosave → central publish → GET readback for `juans-garden` and compare the exact polygon data loaded by Game Runtime. Finally browser-test Juan/NPC foot anchors, collision radius, diagonal routing, exits and scaling. Do not invent or replace the user's authored collision geometry.
- Scene Lab initialization/order regression is covered by the current passing suite; user previously confirmed the editor works again. No scene/NPC bible geometry or cast decisions were changed in this cleanup.

## Unified Scene Lab autosave and publish — 27 Dec 2026

- Replaced three separate Save to Gameplay controls (Exit, Collision, Scale) with one Scene Publish panel per selected scene: one password field and `PUBLISH ALL SCENE CHANGES`.
- The publish action gathers the current scene's full Exit Editor array, Avoid Editor polygon array, Juan/NPC scale multipliers, and scene travel metadata; Worker validates and publishes them together as one `lsj-gameplay-scene-v1` record.
- Worker now validates scale multipliers (0.5–1.8), persists the same validated snapshot back into the existing exit/collision and scale Cloudflare draft keys, and returns exit/collision counts plus scale status.
- Added debounced Cloudflare draft autosave (900ms) for scene-canvas edits and scale slider edits when the central publisher password is present. Autosave writes exit+collision draft and scale draft separately; it never changes live gameplay. Publish remains explicit.
- Removed the duplicate per-editor Save to Gameplay buttons. Legacy per-editor Cloud save controls remain for backward compatibility; central panel is the recommended workflow.
- Regression assertions added for unified publisher, collected data, autosave and Worker validation. CI/deploy and live Worker/Pages integration still need confirmation. Do not claim fully working until successful workflows and a live publish/readback test.

## Fix: Scene Lab collision polygons must publish as the exact authored geometry — 27 Dec 2026

- User clarified the planter avoid map was already drawn in Scene Lab; it was not reaching gameplay. The previous Save to Gameplay implementation saved a Cloudflare draft, then POSTed an empty body and relied on re-reading KV. This made the publication dependent on the separate draft save/read path and gave no collision-count confirmation.
- Updated Avoid Editor Save to Gameplay to POST the exact current `obstacles` array in the publish request, after saving its draft. Worker validates this exact payload and prefers it over any stale KV obstacle value before writing `scene-gameplay:v1:<sceneId>`.
- Publish response now includes `obstacleCount`; editor reports how many collision areas were actually published. This makes a zero-polygon publish visible rather than silently successful.
- Removed the guessed hardcoded `raised-tiled-planter` polygon and its test. User-authored Scene Lab geometry is authoritative; do not invent or replace collision coordinates.
- Remaining verification: deploy Worker and Pages, publish user's existing Garden avoid map, GET the published Garden record to confirm nonzero obstacles, then verify runtime loads the same polygon and Juan cannot stand/walk inside it. Until that is done, do not claim the collision is live.

## Raised tiled planter collision — 27 Dec 2026

- Clarified screenshot report: the issue is Juan standing inside a raised tiled planter in Juan's Garden, not portrait framing.
- Canonical `juans-garden` scene was missing a dedicated planter obstacle. Added `raised-tiled-planter` polygon to `data/scenes/scenes.js` around the raised planter footprint.
- Added navigation regression test asserting the planter is blocked for Juan's 12px collision radius and that a route toward it remains outside the polygon.
- Commit: scene data `68b7b9d`; test `f9e27d0`. Need run validation and live visual QA; polygon coordinates are an initial mapping based on the supplied screenshot and should be checked in Scene Lab against the full scene image.

## Juan speaker portrait face framing — 27 Dec 2026

- Clarified user report: speaker portrait was showing Juan's crotch/torso instead of his face. This is separate from the full-body scene sprite and not a Juan/Juan Jr. identity issue.
- Root cause in `setSpeaker()`: all portraits used `object-fit:cover` with `object-position:50% 50%`. Juan's default portrait source is a full-body sprite (`assets/characters/juan-v2/juan-idle-front.png`), so the centre crop selected the torso/crotch.
- Updated Juan-only framing to `object-position:50% 8%` while retaining `cover`; NPC portrait assets remain centred at `50% 50%`. Full-body scene rendering is unchanged.
- Added regression assertion for Juan-specific top framing and unchanged NPC centring.
- Commit: `f9c4a90` runtime; `c00b1fe` test. CI/deployment pending.

## Published gameplay runtime integration and save speaker clarity — 27 Dec 2026

- Added public read-only GET to `GET /__updates/api/scenes/:sceneId/publish`; writes remain authenticated POST with Scene Lab origin allowlist.
- Game runtime now requests the published payload for every canonical scene at startup and merges published exits, obstacles, depth multipliers, worldLocation and scooter metadata into the live SceneRegistry object. Missing/unavailable publications fall back to canonical GitHub scene data. Fetch uses `cache: no-store`.
- Scene Lab Save to Gameplay buttons in Exit, Avoid/Collision and Character Scale first save their respective drafts, then POST the publication endpoint. Worker combines exits/obstacles from scene draft and depth from scale draft into `scene-gameplay:v1:<sceneId>`.
- Save/load notifications now identify as `GAME SYSTEM`, hiding Juan's portrait. This fixes the confusing screenshot where the Juan portrait appeared to be speaking the system message 'Saved game loaded.' NPC dialogue remains in its separate overlay.
- Regression assertions added for public runtime read, runtime merge and system save feedback. CI/deploy not yet verified. Live browser verification of a published collision polygon is still required.

## Save to Gameplay controls across Scene Lab editors — 27 Dec 2026

- Added a consistent `SAVE TO GAMEPLAY` action to Exit Editor, Avoid/Collision Editor and Character Scale.
- Each action first saves that editor's current data to the existing protected Cloudflare scene draft, then calls authenticated `POST /__updates/api/scenes/:sceneId/publish`.
- Worker writes a per-scene `scene-gameplay:v1:<sceneId>` published payload consolidating exits, collision obstacles, depth scaling, world-location and scooter metadata from the saved draft stores. Existing draft keys remain intact.
- Publish requires the existing Upload Manager password/cloud connection. The action reports the result and timestamp; no JSON export or manual file handling is needed.
- Added regression coverage asserting all three editors expose the action and the Worker publication endpoint exists.
- Important limitation: this change creates the gameplay publication record in Cloudflare. The current game runtime has not yet been wired to fetch/apply `scene-gameplay:v1` at scene load, so do not claim that published changes are already visible in gameplay until that runtime reader is implemented and tested.
- Commits: Worker `150fb67`; Exit Editor `1d81cce`; Collision Editor `dfe252b`; Scale editor `f780d2d`; tests `0887f97`. CI/deployment pending.

## All NPC speech uses separate dialogue overlay — 27 Dec 2026

- Expanded the MariCarmen correction to cover every named NPC speech path, not only ambient pools and branching dialogue.
- `say()` routes any non-JUAN speaker through `DialogueEngine.showLine()`; generic actor fallback now passes the actual actor name rather than incorrectly labelling the line JUAN.
- Sergio and MariCarmen branching trees remain on the same overlay. Ambient Nigel/Bóbi lines, LOOK/TALK one-liners and special MariCarmen lines now consistently use the separate overlay. Juan/system feedback remains in the lower status panel.
- Fixed a regression-test bug: the single-line overlay test now uses the shared VM harness and verifies Continue dismisses the overlay and restores JUAN speaker state.
- Added runtime source regression coverage for named NPC fallback routing.
- Commits: `0a01b32` dialogue engine; `388caa5` routing; `4f54b0e` test harness; `62f0cf1` generic NPC speaker routing; `b47f40f` runtime regression test. Latest deployment pending.

## NPC speech overlay consistency — 27 Dec 2026

- User noticed MariCarmen's short TALK line was still rendered in the lower status panel, contrary to the agreed separate dialogue overlay.
- Root cause: branching conversations used `DialogueEngine` overlay, while simple NPC `say(text,speaker,portrait)` calls wrote directly to `#status`.
- Added `DialogueEngine.showLine()` for single-line NPC speech with speaker heading, line and Continue button in the same separate overlay.
- Updated runtime `say()` routing so non-JUAN speakers use the overlay. Lower status panel remains for game status and Juan/system feedback. Branching dialogue behavior remains unchanged.
- Regression test added for overlay creation, speaker/text rendering and dismissal.
- Commits: `0a01b32` dialogue engine, `388caa5` runtime routing, `ebd38cb` test. CI/deployment pending.

## Garden obstacle path enforcement — 27 Dec 2026

- User reports Juan can still walk over avoid areas in Juan's Garden.
- Runtime pathfinding used the navigator's default actor radius when validating A* grid nodes, even when `findPath` was called with an explicit actor radius. Corrected node validation to consistently use the supplied actor radius.
- Added intermediate transition sampling at half-radius intervals, checking the full actor footprint along every grid edge. This prevents diagonal/corner clipping across obstacle boundaries.
- Added regression test using canonical Juan's Garden scene data: high click routes remain valid, flowerbed and left wall are blocked for a 12px player footprint.
- Note: Scene Lab Cloudflare collision drafts are not automatically live runtime data; canonical scene data must be published/committed before game uses edits. The existing Garden base obstacles are canonical already.
- Commits: `19d8e71` navigation; `03d7a8a` tests. CI/deployment pending.

## Outside Garden high-click boundary correction — 27 Dec 2026

- User reports Juan can still walk high in Outside Juan's Garden.
- Found a narrow 20px gap between the authored wall obstacle ending at y=345 and street walkable polygon beginning at y=365. This was smaller than the player collision radius and left the floor/wall transition ambiguous.
- Extended the wall/gate collision polygon to y=385 and moved the street walkable polygon start to y=385. With the 12px actor radius, valid foot anchors begin at approximately y=397.
- Added regression test: high destination resolves to the street floor and every path point remains walkable.
- Commit: `7d089cd` scene boundary; `7e447da` test. CI/deployment pending.

## Freeform polygon collision authoring — 27 Dec 2026

- Extended Scene Lab Avoid / Collision Editor with `DRAW POLYGON` alongside `DRAW RECTANGLE`.
- Polygon workflow: click successive vertices on the scene, preview the outline and numbered points, use UNDO POINT, then FINISH SHAPE (minimum 3 points). Escape or CANCEL POLYGON discards the in-progress shape. The polygon is stored as the same `obstacles[].points` geometry consumed by runtime navigation.
- Existing polygon collision areas remain selectable, movable, resizable by bounding-box handles, renameable and deletable. Cloudflare draft save/load persists the full point arrays.
- Pointer/click capture prevents polygon authoring clicks from triggering scene movement or interactions.
- Tests updated. CI and Pages deployment pending.

## Visual avoid / collision editor — 27 Dec 2026

- Added `js/scene/avoid-editor.js` and integrated it into Scene Lab beside the existing Exit Editor.
- Existing `scene.obstacles` polygons are drawn as red collision overlays. They can be selected, renamed, moved and resized in the scene view; non-rectangular existing polygons retain their shape when transformed by the bounding box.
- New avoid areas are created by dragging rectangles. Delete selected removes them. All changes update the scene's obstacle array, which is the same object consumed by the Scene Lab navigation registry.
- Browser-local drafts are stored per scene. Added authenticated LOAD CLOUD / SAVE TO CLOUD controls using the existing `/__updates/api/scenes/:sceneId` draft endpoint. Worker now validates up to 200 obstacle polygons and merges `obstacles` without replacing exits or travel metadata.
- This is a draft workflow: saving to Cloudflare does not silently rewrite canonical GitHub scene data or publish the collision layout to the production game. Reviewed changes still need to be committed to `data/scenes/scenes.js`.
- Regression tests added to Scene Exit Editor suite; CI run #548 and Pages deploy #1661 pending at time of note. Browser visual QA pending.

## Bedroom bottom-left bedside-table footprint — 27 Dec 2026

- User correctly noted the bottom-left Bedroom table still appeared unmapped. The previous obstacle only covered y=270..465, while the floor polygon continued to the bottom edge, allowing Juan's feet/sprite footprint to overlap the front edge/legs of the table.
- Expanded `bedside-table-footprint` to x=0..145, y=255..540 so the full visible table footprint and its foreground apron/legs are blocked. Existing bedside drawer pickup interaction remains approached from x≈185 and is outside this footprint.
- Extended navigation regression test to check both the upper tabletop and lower/front footprint. CI and deployment pending.

## Bedroom bedside-table collision correction — 27 Dec 2026

- User screenshot confirmed Juan could stand on top of the bedside table despite the earlier global floor-anchor correction.
- Root cause: Bedroom's authored `obstacles` list omitted the bedside table. The walkable floor polygon reaches the lower edge of the table footprint, so navigation treated part of its surface as floor.
- Added `bedside-table-footprint` obstacle polygon (x=0..125, y=270..465) to the Bedroom scene. This blocks the furniture footprint while preserving adjacent floor and existing approach positions.
- Added a navigation regression test asserting the table location is blocked and generated route nodes avoid obstacles.
- Commits: `066348c` scene data; `75d7560` regression test. CI/deployment pending.


## Ground-plane / foot-anchor correction — 27 Dec 2026

- Follow-up to the user's screenshot showing Juan standing on the raised garden wall after clicking high in the scene.
- Navigation now requires BOTH the authored floor polygon and, when loaded, a walkable-mask pixel. A white mask pixel cannot make a wall or background region walkable when it lies outside the authored floor polygon; obstacles remain excluded by the polygon data.
- Added `findNearestWalkable()` to resolve an invalid requested point to the nearest safe floor cell. A high click therefore routes Juan to the nearest valid floor position instead of setting a destination on the wall/background.
- Runtime NPC actors validate their foot anchor before movement/update and are relocated to the nearest safe floor point if a spawn/draft puts them outside the floor. Roaming targets already validate against the same navigator.
- Garden and Outside Garden's authored floor plane starts at y=365; their walls/flower-bed scenery are explicitly outside it. This prevents actors walking up the wall even if a future mask marks those pixels bright.
- Added regression coverage for mask+polygon intersection and nearest-safe-floor resolution. CI run pending at time of note. Browser visual QA still required.

## Walkable-mask collision integration — 27 Dec 2026

- `js/scene/navigation.js` now supports scene-specific walkable-mask pixel data. When a mask is loaded it is authoritative for the actor-footprint samples; the older authored walkable/obstacle polygons are used only when that scene has no usable mask.
- Mask interpretation: opaque pixels with average RGB luminance >= 128 are walkable; transparent or darker pixels are blocked. The mask is sampled in scene-relative coordinates and scaled to the mask's actual dimensions.
- `index.html` and `scene-lab.html` preload each scene's declared `maps.walkable` asset into the shared navigator. Failed/missing map loads are logged and fall back to the existing polygons.
- Worker-served assets now include the allowed Scene Lab/Game origin CORS headers so browser canvas pixel reads can work.
- Saved player positions are checked against the current scene's walkability before restoring; invalid positions are moved to that scene's first authored entry point.
- The current Bedroom and Living Room definitions declare walkable masks. Juan's Garden and Outside Juan's Garden do not yet declare mask assets, so they continue to use their existing polygon walk planes. No missing masks were invented.
- Bump/normal maps remain visual-only. They are never used as collision masks. The current renderer applies the declared bump map as a subtle visual material overlay.
- Tests added for mask authority, blocked/transparent pixels and polygon fallback. Browser verification of actual uploaded mask pixel convention and all route edges remains required; if a supplied mask uses the opposite convention, do not silently invert it without visual inspection.
- Commits: navigation mask `3d2d9ea` / authority correction `03702bd`; runtime loader/save guard `2644560`; Scene Lab loader `0846b23`; Worker asset CORS `c9552bc`; tests `3f14a09`; CI wiring `89d426b`.
## Dialogue Manager verification update — 27 Dec 2026

- Validation workflow #529 passed after correcting the published response envelope in Game Runtime, Scene Lab and the Worker API test.
- GitHub Pages deployment #1621 succeeded. The Scene Lab visual editor is deployed to Pages.
- Cloudflare Worker production deployment has NOT yet been run. The repository's deploy-worker.yml is deliberately workflow_dispatch-only and requires deploy_production=true. Therefore the protected draft/publish API and runtime published-data endpoint are implemented and tested in source, but are not yet confirmed live on the Worker.
- Live browser QA remains outstanding. Do not ask the user to use Save Draft/Publish until the Worker deployment has succeeded and the API has been checked.
## Dialogue Manager automatic publishing — 27 Dec 2026

- User explicitly rejected manual JSON export/import. The target is direct Scene Lab authoring and automatic publishing to the live game.
- Replaced the JSON textarea editor with visual controls: select Sergio/MariCarmen nodes, edit NPC lines, add/delete nodes, add/edit/delete player responses and connect responses to existing nodes. Nigel/Bóbi have editable LOOK/TALK line lists with add/remove/edit.
- Added a dedicated password field and Worker API:
  - GET /api/dialogues/published is public/read-only for the game runtime.
  - GET/PUT /__updates/api/dialogues/draft is protected and stores authoring drafts in Cloudflare KV.
  - POST /__updates/api/dialogues/publish validates and publishes to the runtime KV key, then clears the draft.
- Game Runtime asynchronously loads published data at startup and uses it for Sergio/MariCarmen dialogue and dog response pools. Existing bundled data remains fallback if no published record exists or the API is unavailable. Existing player saves/flags are not rewritten.
- No JSON file download or manual upload is part of the new workflow. Scene Lab offers LOAD LATEST, SAVE DRAFT, PUBLISH TO GAME.
- Current limitation: typed gameplay events, structured conditions, same-engine isolated preview, visual browser QA and production verification remain outstanding. Do not expose events until runtime adapters execute them.
- Validation run #525 failed due to a test/runtime payload-unwrapping mismatch. Fixed the Worker record unwrapping in runtime, Scene Lab and test. Re-run validation and deployment after the latest commits before claiming success.


## Dialogue Manager implementation — 27 Dec 2026

- Shared dialogue source added at data/dialogue/dialogues.js. Existing Sergio and MariCarmen dialogue definitions were extracted without changing their text or branch structure. Game Runtime now loads these shared definitions.
- Added Nigel and Bóbi LOOK/TALK one-liner pools. Game Runtime rotates through the pools using in-memory counters, not persistent story flags.
- Scene Lab now has a Dialogue Manager accordion. It selects Sergio, MariCarmen, Nigel or Bóbi; edits dog line arrays or the full branch-tree JSON; validates; applies changes to the current Scene Lab session; and exports JSON for review.
- CI workflow now runs dialogue data validation and dialogue engine tests. The first run exposed a stale Bedroom exit fixture and a malformed test assertion; both were corrected. Validation run #520 passed on commit 06e4cdb.
- Deployment run #1605 is still being checked. No live browser QA has been performed.
- Important incomplete boundary: current manager edits are session-only and export-only. It does NOT yet save protected Cloudflare drafts, publish automatically to GitHub, provide visual node/choice CRUD, or attach typed gameplay events. Do not describe the manager as feature-complete. Event support must be wired to actual Game Runtime adapters before it is exposed.

## Dialogue Manager scope update — 27 Dec 2026

- User clarified that Nigel and Bóbi should also be editable in the Dialogue Manager. The earlier explicit exclusion from manager integration is superseded.
- Manager must support simple editable LOOK/TALK one-liner pools for both dogs (add/edit/delete/reorder), without forcing branching trees, quest flags or multi-step conversations.
- Sergio and MariCarmen remain full branching conversations. The editor must use the existing dialogue engine and ultimately shared canonical data, not a second dialogue runtime.
- Responses may have typed, validated events. No arbitrary JavaScript. Initial event candidates: set/clear flag, give/remove item, add score, trigger authored animation/action, request scene transition. Route execution through existing game/runtime adapters.
- Scene Lab preview/test uses isolated test state, never player saves.
- Save drafts to protected Cloudflare storage; explicit export/review/publish into canonical GitHub dialogue data. Cloud drafts are not live game content by themselves.
- Implementation has not started yet. Current Scene Lab Sergio/MariCarmen interactions and Game Runtime dialogue remain separate implementations; inspect both before migrating. Existing js/scene/dialogue-engine.js supports setFlags and function-valued when only; typed event support and shared data extraction are still required.
- Do not change their story scope: doggie responses remain concise one-liners, merely editable through the same manager.

## Dialogue scope clarification — Nigel and Bóbi — 27 Dec 2026

- User clarified that Nigel and Bóbi do not need full conversations. They only need a handful of short, varied one-liners.
- Keep their LOOK/TALK reactions lightweight and in-character. Nigel: dry, lazy, fussy/pedantic remarks. Bóbi: playful, bouncy, goofy remarks.
- Explicitly do not build branching dialogue trees, dialogue-manager integration, quest flags or multi-step conversations for these two characters.
- Updated `docs/NPC_BIBLE.md` and `docs/OPEN_TASKS.md` to reflect this scope. No runtime code changed.
- Commits: NPC Bible `41fc9c29`; Open Tasks `58552f3a`.

## Conversation and Cloud Scene Draft audit — 27 Dec 2026

- Audited current `index.html`, `data/scenes/scenes.js`, `data/scenes/scene-bible.json`, `js/scene/runtime-scene-exit-adapter.js`, `worker.js`, `scene-lab.html`, `docs/NPC_BIBLE.md`, `docs/WORLD_TRAVEL_SYSTEM.md` and `docs/OPEN_TASKS.md`.
- Current playable authored dialogue trees are Sergio's branching conversation and MariCarmen's short post-Ring conversation. Bóbi and Nigel currently have short static TALK lines in scene data, not full choice-based conversations. Other cast members do not yet have playable dialogue authored in this runtime. Browser QA of dialogue remains outstanding.
- Sergio's current runtime is further along than the old NPC Bible status claimed: the current code handles Orange trade, card issue, Orange consumption, Sergio walk-off/guard, USE PATINETE handoff to `PatineteGameRuntime.start()`, and remaining-credit display. This is source-level evidence only; full browser and save/load QA remains open. NPC Bible updated to reflect this.
- MariCarmen's current runtime supports the pre-Ring commitment response, Ring handover, `mariCarmenRingGiven`, glamour walk and a short four-node post-gift conversation. This is not a complete dialogue bible; broader LOOK/item/story-state reactions and browser/save QA remain open.
- Confirmed gameplay gap: the Garden flowerpot LOOK clue mentions the ring, but canonical scene data currently has no Crowbar item reaction, no pot-lifting action, and no Ring reveal/pickup action. The Crowbar/Ring puzzle remains a planned follow-up for when Ferri/Crowbar content is authored.
- Confirmed Bedroom lock bypass in current source: the Bedroom exit rectangle overlaps the Bedroom door hotspot. The exit adapter resolves the overlap and the generic USE/OPEN handler transitions before the hotspot's Brass-key-gated `open-bedroom-door` action. This can bypass the intended locked-door requirement. Added a specific fix/regression task to `docs/OPEN_TASKS.md`; no gameplay code changed in this audit.
- Cloud scene exits and scale drafts are separate KV records. `worker.js` stores exits under `scene-exit-draft:v1:<sceneId>` and scale under `scene-scale-draft:v1:<sceneId>`. Scene Lab applies the scale draft to its in-memory scene definition, but the playable game reads canonical GitHub `scenes.js`; Cloudflare drafts are not automatically published into the game runtime.
- The supplied Cloudflare export differs from canonical GitHub depth values: Bedroom actor 0.95 vs 1.0; Garden actor 0.8/NPC 1.0 vs 1.0/1.1; Outside Garden actor 0.9 vs 0.95; Living Room cloud scale absent while canonical actor multiplier is 0.90 (NPC multiplier unspecified). These remain draft-vs-canonical differences, not automatically a live-game defect.
- NPC Bible cleanup commits: `a021daeb` (runtime/dialogue status reconciliation) and `33d9371c` (clarify MariCarmen section structure). Open Tasks commit: `ed0079a8` (audit tasks) and `46e13ac` (confirmed lock bypass).
- No gameplay code, Cloudflare KV data, exits or scale values were changed. No deployment or browser QA was performed as part of this audit.

## Validation repair — 27 Dec 2026

- Resolved all five failures from validation run #506.
- Updated patinete runtime test expectation to match the current implemented `.374 px/ms` travel step (110% speed), rather than an obsolete `TRAVEL_SPEED` constant.
- Updated preview and route-preview assertions to match the approved v05 transparent 321×434 ride frames and their shared visible wheel baseline at row 425. Production artwork/rendering was not changed to satisfy stale tests.
- Fixed a real MariCarmen glamour-walk timing bug: the runtime now treats the fourth argument as the authored duration (760 ms), interpolates the actor to a short presentation target, then returns her to glamour idle. Previously the value 760 was incorrectly treated as an absolute x-coordinate and the generic one-pixel-per-update movement did not complete deterministically.
- Relevant commits: `5257643`, `28da200`, `315e0f7`, `9c56143`, `03d4a01`, `596218f`.
- Validation run #512 (ID `52084310034`) completed **successfully**. Deployment run #1574 (ID `52084310029`) also completed **successfully**.
- Browser QA is still separate and has not been performed in this pass.
- Next: perform live browser QA for MariCarmen's 760 ms glamour walk and patinete visuals. Dialogue Manager is a planned Scene Lab tool: edit/add/remove responses and attach events to a selected response. Do not start implementation until this validation repair is accepted and a separate scoped design pass is made.

## Sergio dialogue quality pass — 27 Dec 2026

- Reworked the Sergio conversation in `index.html` to give the neighbour relationship more warmth and banter before introducing the patinete business.
- Expanded the player-led branches around the rental network, how the access card works, the cost, Sergio's self-important new-entrepreneur persona, and the request for a card.
- The orange clue now escalates in two steps: first fresh/sweet/juicy/sunshine, then a clearer Valencian-fruit hint. Sergio still does not name the orange or tell Juan where to find it; the Living Room bowl remains the intended environmental deduction.
- Preserved the existing `sergioAskedCard` flag, repeatable conversation entry, and ability to trade an Orange even if Juan has not asked for the card first. Card reward and walk-off logic were not changed.
- Source commit: `3a29588c762234004a0410da70ec86602bdef58e`.
- GitHub Actions validation run #506 (ID `52083902455`) completed **failed**: 169/174 tests passed; five unrelated existing patinette/MariCarmen assertions failed (tests 13, 22, 23, 34 and 82). Deploy run #1564 (ID `52083902555`) was cancelled. No deployment or live verification is confirmed.
- Browser dialogue QA remains required, including top-of-scene overlay placement, all choice branches, clue clarity without naming the orange, repeat conversation and direct Orange handover.



## Patinette flow preview correction — 20 Dec 2026

- Fixed `patinete-flow-preview.html` so the two selected transit stages render their actual catalog backgrounds and follow each stage's authored direction, instead of mapping every selection onto the old fixed street/plaza pair.
- Fixed destination arrival rendering to use the canonical Outside Juan's Garden background. Juan now remains in the riding state and is animated from the left edge to the canonical `patinete-arrival` anchor; only after that callback completes does the preview switch to the walking pose.
- This is a source-level correction to the isolated preview. GitHub Pages deployment and visual browser verification remain pending; do not describe the playable runtime as fixed or activated.
- Commits: `68fdc64d` and cache-version follow-up `c7788309`.

---

## Temporary canonical patinete loop — 20 Dec 2026

- Outside Juan's Garden is the sole temporary source and destination until additional scooter locations are authored.
- Added the dedicated `patinete-arrival` entry point at `(800,500)`, matching the authored scooter approach position. The existing `from-juans-garden` entry at `(505,500)` remains unchanged for the physical garden-gate return and is not reused for scooter arrival.
- The canonical world connection now points from `outside-juans-garden` back to itself via `patinete-arrival`. The travel plan therefore uses the same scene for departure and destination, plays two randomly selected transit screens, skips a redundant scene reload, then rides in from the left and stops at the scooter approach anchor.
- Updated `patinete-flow-preview.html` to build its Scene Registry and World Registry from canonical scene data instead of a hard-coded mock. This remains an isolated integration preview, not activation of `USE PATINETE` in the legacy playable runtime. Browser QA and runtime/card/inventory adapters remain outstanding.

---

## Isolated patinette animation preview — 20 Dec 2026

- Added `patinete-preview.html`, linked from the Scene Lab toolbar. It loads the canonical Outside Juan's Garden background and scooter position from `data/scenes/scenes.js`, and the eight canonical ride frames through `LSJPatineteRideAnimation`.
- Preview supports play/pause, left/right mirroring and scale adjustment. Its foot anchor uses the scene's existing scooter position and depth scale; it does not author new coordinates.
- This is a visual test page only. It does not activate `USE PATINETE`, modify the playable runtime, change routes, or access player saves. Ride-out/in lifecycle integration remains blocked on browser QA and later bridge wiring.
- Added a source regression test and included it in Scene Lab CI. Browser confirmation of background/frame delivery, visual scale, facing and frame timing is still required.

## Stable runtime scene identity — 20 Dec 2026

- Added `js/scene/runtime-scene-state.js` to give the legacy canvas runtime stable canonical scene IDs while retaining its current two-scene scope (`bedroom`, `el-pirata`). The adapter validates that IDs exist in Scene Registry and rejects unsupported scene IDs rather than silently loading the wrong scene.
- New saves now include both the existing numeric `scene` field and canonical `sceneId`. Loading prefers the stable ID and falls back to the numeric index for existing saves. The current playable scene list remains only Bedroom and El Pirata; this does not promote or activate Living Room, Garden or Outside Juan's Garden.
- Added unit tests for stable IDs, legacy-save compatibility and invalid scene rejection. The runtime still uses legacy canvas artwork/hotspot adapters; full canonical hotspot/actor rendering migration remains outstanding.
- CI follow-up: the prior runtime-bridge workflow run exposed a stale Living Room cupboard assertion expecting `open`, conflicting with the approved closed default in current scene data. Updated that regression expectation to `closed` and included both new runtime scene-state source/tests in push and pull-request validation.
- Next: migrate legacy runtime hotspot/action consumers to canonical scene data in small tested slices, without changing current Bedroom/El Pirata interactions or activating unapproved scenes.



## Runtime orchestration bridge foundation — 20 Dec 2026

- Added `js/scene/patinete-runtime-bridge.js`, a host-injected coordinator around the existing World Registry, Travel Manager and Mounted Navigation UI.
- The bridge sequences explicit host callbacks for scooter approach, mount completion, destination selection, ride-out, scene transition, arrival and dismount. It exposes the confirmed travel plan and destination to the host; it does not invent animation assets or scene-rendering behaviour.
- Ride credits remain committed by Travel Manager only after the host reports completed dismount. Cancelling mounted destination selection closes the navigation UI and consumes no credit.
- Added lifecycle, cancellation, callback-order and credit-commit regression tests. Loaded the bridge from `index.html` and added the new source/test to Scene Lab CI path filters and test command.
- Important limitation: this is orchestration infrastructure, not a playable travel implementation. The legacy canvas runtime still has no actor animation adapter, no canonical world-location records or route edges, no ride-card Game State/inventory adapter, and no persistent player travel state. No production scene or route data was changed.
- Next: migrate the playable runtime to canonical Scene Registry/World Registry and provide real actor animation, scene transition and save-state adapters. Do not enable USE PATINETE until Sergio's card state, source location, explicit connections and arrival anchors are authored.

## Canonical scene inventory audit for patinete planning — 20 Dec 2026

- Re-read current `data/scenes/scenes.js` on `main`; it contains five canonical scene definitions: `bedroom`, `el-pirata`, `living-room`, `juans-garden` and `outside-juans-garden`.
- Recorded environment/scooter distinctions in `docs/WORLD_TRAVEL_SYSTEM.md`: Bedroom and Living Room are indoor; El Pirata, Juan's Garden and Outside Juan's Garden are outdoor. El Pirata's terrace scooter placement is approved; the Outside Juan's Garden draft definition includes a parked patinete. No scooter placement is approved for Juan's Garden.
- Outside Juan's Garden remains a draft, not an active playable destination. The current five scene definitions have no canonical authored exit connections; legacy transitions are not route approvals.
- No route graph, map markers, scene exits, travel code or assets were changed. Next dependency: approve which outdoor locations are active/selectable travel destinations and explicitly author each connection/arrival anchor. Do not infer this from scene inventory or outdoor classification.
- Source checked: `data/scenes/scenes.js`, blob `bb73ac6971d5aff6a4d47aface41649e82a8ac4c`; documentation update commit recorded in GitHub history.

## Scene Lab scale editor cloud save — 20 Dec 2026

- Juan and NPC scale sliders support 50–180% in 5% increments.
- Replaced clipboard-based patch export with explicit LOAD CLOUD SCALE and SAVE TO CLOUD controls. The user enters the Upload Manager password; it is retained only in the current page session.
- Scale drafts are stored per scene in Cloudflare KV under a separate namespace from uploaded binary assets and exit drafts. Loading applies the saved multipliers to the live Scene Lab scene definition.
- Added authenticated Worker GET/PUT handling, strict 0.5–1.8 multiplier validation, scene-catalog checks, CORS handling and regression tests.
- Important boundary: this saves a Scene Lab cloud draft, not canonical GitHub data and not player save slots. A future reviewed GitHub commit is still required to make the values part of the canonical scene definition.

## Sergio conversation spacing and facing — 20 Dec 2026

- Juan now approaches Sergio from a little farther away (left-side approach points at x=540/560) so their conversation has more breathing room.
- Sergio's talk frames use their authored left-facing orientation toward Juan; idle and walk continue using the normal facing flip logic.
- Scene Lab only. This does not implement the Interaction Manager or change the final dialogue system.

## MariCarmen temporary TALK walk-off test — 20 Dec 2026

- TALK in the Garden Scene Lab now includes a temporary test choice: `TEST: Walk away and return in glamour`.
- Selecting it closes the conversation panel, plays the uploaded bikini walk frames toward the right edge, then the glamour walk frames toward the flower bed, and resumes the gardening animation.
- This is explicitly test-only scaffolding. It is not the final dialogue, correct-answer trigger, persistent outfit state, or playable runtime integration. The sequence is to be replaced/connected in Interaction Lab.
- Bikini walk path used: `assets/characters/maricarmen/walk/bikini/right/`; glamour walk path assumed from the existing Part 01 package: `assets/characters/maricarmen/walk/left/maricarmen-glamour-walk-left-01.png` through `-08.png` (and matching `right/` filenames). These exact names were verified against the local JSON-free Part 01 ZIP.
- Code commit `6901198870841cca1d012cb21ff958cd91b43eec`; regression test commit `2402910cda1819932c2552fa035fc74b9a28ca23`.
- CI/deployment and browser asset QA pending.

### Verification — MariCarmen Garden interaction pause

- Scene Lab validation passed on GitHub Actions run `50599362551` (job `scene-lab-tests`).
- GitHub Pages deployment succeeded on run `50599362545`.
- Automated checks confirm the inline Scene Lab script parses and the MariCarmen frame loading, pause/resume hooks, LOOK/TALK verbs and conversation end control are present.
- Browser QA is not yet performed. In particular, verify all ten gardening image requests resolve from the Cloudflare asset store and visually confirm actor/shrub alignment and the pause/resume experience.
- This remains Scene Lab-only. The playable runtime is not updated.

---

## MariCarmen Garden interaction pause — 20 Dec 2026

- Scene Lab now loads the ten gardening frames from `assets/characters/maricarmen/gardening/frames/garden-water-01.png` through `garden-water-10.png` and renders MariCarmen as a Garden scene actor at the flower bed.
- Scene Lab scene backgrounds are now loaded from canonical scene definitions, including the fourth Garden draft scene, instead of a three-image hard-coded array.
- LOOK freezes the current gardening frame briefly (1.8 seconds), then resumes the loop.
- TALK freezes the current frame and opens a minimal interaction panel. The animation resumes when the user selects End conversation or dismisses the panel. Resetting/changing scenes clears the interaction pause.
- No MariCarmen dialogue branches or portrait were invented. The panel is an interaction placeholder until authored dialogue and portrait assets are integrated.
- This change is Scene Lab authoring/test behavior only. The playable runtime in `index.html` still uses its older two-scene implementation and does not yet include the Garden/NPC actor layer. Runtime integration remains a separate task.
- Commits: Scene Lab `96156fcba2f929ee50316cfecb89fe50d5acd453` and LOOK/TALK hotspot verbs `523fccc3665af080250d3bad6e8caefe25bb597a`; consumer regression assertions `0b95ca33bcd75c00e66bd584f7caf93996c95e3b`.

---

## Juan's Garden cast adjustment — Bóbi only — 20 Dec 2026

- User clarified that only Bóbi should roam in Juan's Garden; Nigel would make the scene too busy.
- Removed Nigel from the Garden's canonical `characters` array. Bóbi remains the sole enabled roaming pet. Nigel's definitions and placements in other scenes are unchanged.
- Updated the scene-schema regression test to require exactly one roaming pet (Bóbi) and assert Nigel is absent.
- Updated Scene Bible, NPC Bible and Open Tasks to match this scene-specific decision.
- MariCarmen remains at the flower bed; Juan remains the player-controlled actor. No other scene composition or gameplay details were changed.
- Commits: scene data `045c5295cb46bdb16b4d8e7a85e8e9de2b37a01e`; regression test `4bc4c7c0fd4833fed31772b0608e3c27deb0525d`.

---

### Verification update — Juan's Garden draft

- Scene Lab validation run `50598837770` (workflow run 78) passed after updating a stale Worker-response assertion in `tests/scene-exit-editor.test.mjs`.
- The deployment workflow for the current main head was still in progress at the time of this note. Do not claim the Production Scene Lab has the new draft until deployment completes and the scene is confirmed in the browser.

## Juan's Garden — blockout artwork v01 prepared — 20 Dec 2026

- User approved the blockout composition and walk-plane.
- Generated a 960×540 painted background plate: left-side house door, central flower bed/flowering shrub, terracotta pot/find location, right-side road gate and open foreground walk plane.
- Prepared `SC03_Juans_Garden_Blockout_assets_v01.zip`, containing only `assets/scenes/scene-03-juans-garden/SC03_Juans_Garden_Base.png`; no JSON or README.
- The ZIP has not been imported into the Cloudflare asset store. Keep the canonical placeholder path until the user confirms import; then update the garden background path and perform browser QA.
- Existing draft scene geometry, hotspots, walkable floor and independent Bóbi/Nigel configurations are already present in `data/scenes/scenes.js`. MariCarmen runtime actor integration remains outstanding.
- Next: user imports the ZIP through Production Upload Manager; then wire the base path and test movement/interaction.

---

## Juan's Garden — approved blockout implemented as Scene Lab draft — 20 Dec 2026

- User approved blockout proposal v01. Added canonical `juans-garden` scene definition to `data/scenes/scenes.js` on the 960×540 canvas.
- Scene Bible status changed from `planned` to `draft`, so the scene is eligible for Scene Lab authoring but is not a playable exit destination.
- First-pass geometry: foreground walk plane y=365..540; flower-bed obstacle; rear house facade and side garden walls; one house-door hotspot and one road-gate hotspot; flower-bed, MariCarmen and terracotta-pot hotspots; one editor entry point.
- Bóbi and Nigel have separate spawn points and retain their distinct roaming tempo settings and existing sprite/portrait paths.
- The terracotta pot hotspot has LOOK, PICK UP and USE verbs and LOOK text hints at its uneven position. No key-fob inventory reward or puzzle purpose has been implemented yet.
- Garden background currently uses the generic Scene Lab draft placeholder. This is geometry/interaction authoring, not final scene art.
- MariCarmen is represented as an authored scene hotspot/object only. Her gardening animation has not yet been connected to the scene renderer. Do not claim she is visible/animated in the draft until that integration is done.
- No exits or destination links were authored. No changes to Bedroom, El Pirata or Living Room definitions.
- Added garden regression coverage for scene registration, walkable spawns, route targets, hotspot verbs and absence of exits. CI result pending at handoff.
- Next: verify CI, open the garden in Scene Lab, visually QA the walk plane/hotspots/actor movement, then prepare and import the garden blockout art asset.

---

## Juan's Garden — blockout proposal v01 — 20 Dec 2026

- Prepared a provisional 960×540 composition: rear house facade, house door toward the left, road gate toward the right, central flower bed with MariCarmen's retained flowering shrub, and a broad foreground walk plane.
- Proposed walk-plane zone is approximately y=360..540, with an unobstructed route between the door and gate.
- The terracotta flowerpot/key-fob find sits beside the flower bed and remains a separate interaction target.
- MariCarmen is staged at the flower bed; Juan enters on the foreground; Bóbi and Nigel have separate roaming zones and retain their distinct movement tempos.
- These are review coordinates only, not canonical geometry. No scene code, hotspots, exits, entry anchors or final art have been authored.
- Next gate: user approval of composition and walk-plane, then author canonical scene geometry and blockout assets.

---

## Juan's Garden hidden find — user approved — 20 Dec 2026

- User approved the proposed discovery: an old metal key fob partly hidden beneath a slightly uneven terracotta flowerpot beside the flower bed.
- LOOK should hint that the pot is not sitting flat. Moving/lifting the pot reveals the find.
- Compose the pot, its small metallic glint and surrounding flowers so the relevant hotspot targets remain legible. The key fob's puzzle/story purpose is intentionally not assigned yet.
- Added this discovery to the planned scene brief and Open Tasks. No scene geometry, hotspot or gameplay code has been authored yet.

---

## Juan's Garden — new planned scene — 20 Dec 2026

- User confirmed a new Spanish/Mediterranean garden scene for Juan in Villena.
- Composition requirements: a flower bed where MariCarmen gardens; retain the flowering shrub included in her gardening animation and account for it in the background artwork; one door leading into the house; one gate leading to the road.
- User explicitly requested Nigel and Bóbi to roam around the garden. They must be independent ambient actors using scene-specific walkable geometry, pauses and pathfinding, and remain individually interactive.
- MariCarmen is assigned to Juan's Garden as her planned first scene. Her existing gardening animation includes the shrub; user confirmed this is acceptable and that the artwork should be composed around it. Do not remove the shrub merely to force character-only frames.
- Added `juans-garden` to `data/scenes/scene-bible.json` with status `planned`, and updated Scene Bible, NPC Bible and Open Tasks.
- No `scenes.js` entry, art, hotspots, walkable/collision polygons, exits or runtime actor placements have been created yet. This is intentional: follow the rulebook sequence, starting with scene brief/blockout and walk-plane approval before final artwork and implementation.
- House-door and road-gate destinations/arrival anchors are not specified; do not infer them or activate exits.
- Next action: prepare the scene blockout proposal and walk-plane layout for user review. Existing scenes remain untouched.

---

## Scene Lab exit direct manipulation

- Added direct on-canvas editing for existing exit rectangles: tap/click inside to select, drag inside to move, and drag any of eight edge/corner handles to resize. Edits are clamped to the 960×540 scene, saved through existing per-scene draft persistence, and cancelled edits restore the original bounds. Selection and drawing remain distinct. Underlying gameplay hotspot clicks are suppressed when an exit is selected so editor gestures cannot accidentally activate scene objects. Automated source regression test added; live desktop/mobile browser QA still required.

# Leisure Suit Juan — Chat Handoff

## Scene Lab exit draft persistence — 20 Dec 2026

- User reported that a previously drawn exit was not saved. Current source inspection confirmed exits existed only in browser memory and the export download; canonical `data/scenes/scenes.js` still had empty exit arrays.
- Added per-scene authoring-draft autosave in `js/scene/exit-editor.js` using the dedicated browser key `lsj-scene-exit-drafts-v1`. Each edit/create/delete saves only the current scene's exit array; switching scenes restores that scene's own draft; reloading the same browser restores drafts. This storage is authoring data, separate from Scene Lab test state and player saves.
- Added unique exit-ID allocation after deletions and fixed selection tracking when an exit ID is edited. Export now emits a versioned project patch and delays Blob URL revocation.
- Important limitation: this is browser-local persistence, not cloud sync and not a GitHub commit. Browser storage clearing or changing devices can still lose drafts. `EXPORT PROJECT DATA` downloads a JSON patch; canonical scene data remains unchanged until reviewed and committed.
- Code commits: `be91105f4f04a9fd1efc482e1bf3f891028f9ddc` and tests `5b50f742c4cbe1d270375e9f793f79895cf624c8`. Automated validation and Pages deployment must be verified before describing the feature as live.
- Next: verify GitHub Actions validation and Pages deployment, then user-test autosave by drawing an exit, switching Bedroom/El Pirata, refreshing, and checking each scene independently. A later cloud-save/GitHub commit integration remains a separate task requiring a secure authenticated backend.


Last updated: 2026-12-19

## Current Scene 1 bedroom integration — 19 Dec 2026

- The user confirms that `SC01_Scene1_Images_assets_v02.zip` has already been uploaded through the Upload Manager to the `assets/` asset store.
- The ZIP manifest was inspected in Dropbox. It contains:
  - `assets/scenes/scene-01-bedroom/SC01_Bedroom_Base.png`
  - `SC01_Bump_Normal_Map.png`
  - `SC01_Walkable_Mask.png`
  - `SC01_Depth_Map.png`
  - `SC01_Hotspot_ID_Map.png`
  - `SC01_Dresser_Drawers_Open_Overlay.png`
  - `SC01_Window_Closed_Overlay.png`
  - `SC01_Window_Open_Overlay.png`
  - `SC01_Wardrobe_Open_Overlay.png`
  - `SC01_Door_Open_Overlay.png`
- `scene-lab.html` and `data/scenes/scenes.js` use the exact v02 asset paths. On 19 Dec the user reported that the live Scene Lab still shows the wrong sunglasses Juan, a sliding/non-animated walk, non-visible cabinet/door state changes and an opaque window. Treat all these as open defects; the scene is not approved.
- Visual state overlays wired in Scene Lab: dresser drawers, wardrobe, window open/closed and bedroom door open. Bedside drawer remains logical-only because no overlay is in the ZIP. No separate shutter overlay or foreground occlusion mask is in the ZIP.
- The bump/normal map is currently composited as a subtle soft-light image. It is not yet a true normal-map lighting shader.
- Walkable, depth and hotspot-ID maps are recorded in scene data, but the current navigation/renderer still uses authored polygons and the depth scale curve. They are not yet sampled as pixel maps.
- The user confirms upload completion. Independent live fetch verification of each R2 asset and browser QA have not yet been performed. Do not confuse GitHub source-file 404s with R2 asset availability. The current renderer draws the supplied overlays, but actual visible state changes remain unverified and are reported broken by the user. The open-window composition still needs a true transparent opening/background treatment; an overlay on top of a closed-window background is insufficient.
- Code commits: `5b948e36ebee859720795c1b46f4af6d6ce5c526` (Scene Lab paths), `da80232a2080e90d2ad49762f032cd7ef657d950` and `35f820a0e452b28a93c0a9a42d3d66065a34fe20` (scene data), `88cd12c5580a8b8afe4dc212607e4c0ea60a3f93` (remove obsolete occlusion hook), `a4a50d856162d1261ed0c995086d5102bad53d36` (scene engine docs).
- Scene Lab source fix on 19 Dec: commits `f60b5a021cffdec2ae5f67842ac06ecf77faa4d1` and `d4259773d52094a78f757d10af0857d9c2db00a7`. It now references the repository's canonical `assets/miami_walk_cycle_1-2-8-5-8-2_uncropped.gif` rather than the alternate `assets/juan-walk.gif`, applies cache-busting query strings to scene assets and reports failed asset/layer loads in the status panel. Worker and Pages deployments for commit `d4259773` are pending at handoff time. This code change is not proof that the right Juan is visually present or that the GIF animates at runtime. Next: verify deployment, live GIF and R2 asset delivery; then repair and browser-test object state overlays and the genuinely transparent open-window view before asking for approval.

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

## Project rules and character references

- `docs/PRODUCTION_RULEBOOK.md` is the authoritative production rulebook. Read it before asset, scene, character, animation or interaction work.
- Approved art direction: polished hand-painted late-1990s point-and-click adventure art, not photorealism.
- Juan: broad shoulders, user's facial likeness, white suit and light-blue shirt, full feet visible, no cropped shoes.
- Scene Lab must remain spoiler-free, allow direct scene selection and reset, and use test-only state.
- User approves scenes and animation visually before they are marked tested/approved.
- The primary consolidated character reference is the Library file **Spelpersonageblad Leisure Suit Juan.png** (Library file ID `libfile_2420f7dbeaf081918eed4abc6142e989`). It contains the overall Juan design, expressions, costume/accessory guidance, animation concepts and sample adult female NPC designs.
- Supporting character sheets: **Juan: Retro Avonturengame Karakterblad.png** (Library file ID `libfile_90994e7e1b24819186d8a676eccc4a97`) and **Juan: Geschilderd Miami-vice personageblad.png** (Library file ID `libfile_3a0f2887a45c8191bc344191900abf0d`).
- These sheets are design references, not ready-to-use production sprite sheets. Follow later explicit approvals in the rulebook if a sheet conflicts with them. Do not regenerate these sheets or crop their tiny animation samples as final assets.
- The female NPC examples are visual design references only; final cast, placement and story roles remain scene-brief decisions.

## Juan speaker portrait integration

- The approved painted Juan head-and-shoulders portrait has been cropped from the primary Library character sheet and committed as `assets/juan-speaker-portrait.png` (225×145 PNG).
- `index.html` now loads this asset for Juan in the lower-left speaker panel. The panel uses a cover crop and non-pixelated rendering. The barman portrait remains unchanged.
- Portrait asset commit: `411a189f29c48087d7d2890441f6aad72111b0c6`.
- Speaker panel integration commit: `d7bf5a5d1b18649b1f01415361293fd04cb53485`.
- Not yet visually checked by the user in the live game. Next check: hard-refresh the game and confirm Juan's face is clearly framed in the lower-left panel and the speaker name remains visible.

## Front-facing idle sprite integration (16 Dec 2026)

- The user approved the hands-in-pockets, full-body standing pose as the direction for Juan's idle. The exact facial likeness still requires the user's visual confirmation.
- The production asset is now `assets/juan-idle-front.png`: a valid transparent 360×540 RGBA PNG. Its PNG signature, dimensions and alpha channel were checked before upload.
- Asset blob SHA: `7c73887501e767a3831ae34f0294d476144e67a6`.
- Asset upload commit: `79e593fc6447a73666d81fbba291c27e9884353e`.
- Scene Lab uses this asset through `idleImage.src='/leisure-suit-juan/assets/juan-idle-front.png'`. `drawFrontIdle` is called when the image loads.
- Layering correction is in commit `26854eb8f052c27dcf6c8370b5b9c93b153fd13f`: the foreground canvas is at z-index 1 and the idle/walking actor layers are at z-index 2, so the bed foreground no longer covers Juan.
- The idle asset was included in a successful hosted build; verify its current state on retired host before treating it as live.
- The existing approved six-frame GIF `assets/miami_walk_cycle_1-2-8-5-8-2_uncropped.gif` remains unchanged and is still used while Juan walks.
- Not yet visually approved by the user in the live Scene Lab. Next: hard-refresh Scene Lab and check that Juan is fully visible in front of the bed, both shoes are visible, idle-to-walk transition works, and the face is close enough. Do not claim visual QA is complete before the user checks it.
- Keep idle as a separate transparent PNG. Do not bake in background, furniture or UI. Do not redraw or replace the approved walking GIF.

## Current Scene Lab / walking animation status

- Scene Lab page: `scene-lab.html`.
- Current prototype scenes: Juan’s Bedroom and El Pirata.
- The user now reports that Juan still appears as the old sunglasses version and slides without visible animation. The 19 Dec source patch switches the walk image reference to the canonical repository GIF, but this remains unverified in the browser. Do not mark walking fixed until the user confirms the correct character and visible frame animation.
- The canonical six-frame GIF exists in the GitHub repository at `assets/miami_walk_cycle_1-2-8-5-8-2_uncropped.gif` (167,349 bytes). The 19 Dec fix points Scene Lab to this exact path. Preserve the original bytes. The rulebook records 360×460, six frames, 180ms each and infinite loop; runtime delivery and visual appearance still require verification.
- A separate six-frame horizontal PNG strip exists in the Library but is not part of the production asset set. Do not reference it unless it is committed and verified.
- Scene Lab idle currently freezes a snapshot of the first GIF frame when not walking. This is a temporary idle pose, not a finished multi-frame idle animation.

## Current scale calibration status

- The scene definitions contain separate depth scale curves:
  - Bedroom: foot Y 352 / scale 0.68 to foot Y 540 / scale 0.98.
  - El Pirata: foot Y 418 / scale 0.72 to foot Y 540 / scale 0.90.
- The Scene Lab applies an overall rendering multiplier of 0.52 to the depth scale. This replaced 0.42 in commit `ae3b460e3744c2d5f9459fedafa350398271715e` to increase Juan's apparent size by about 24%.
- Deployment run `49893850862` completed successfully for that commit.
- The user has not yet visually approved the new size against the bedroom door, bar stools, counter and barman. Treat 0.52 as a first calibration pass, not final approved scale.
- Next visual task: have the user inspect both scenes at far, middle and near depth, then adjust the per-scene scale curves against environmental references rather than making arbitrary global changes.

## Scene production status

- The bedroom concept is a style/composition reference, not a final production asset or playable approved scene.
- The current bedroom and El Pirata backgrounds are prototypes. Final production backgrounds, separated props/foreground layers, detailed hotspots and full scene QA remain outstanding.
- Follow the scene-by-scene sequence in the rulebook: brief, blockout/walk-plane approval, background and separate assets, hotspots, navigation/perspective/depth, testing, user approval.
- Do not begin the next scene before the current scene is tested and approved.

## Recent technical history

- `729d499e6d5710f973478edc9da96cd98a5a34f7`: canvas GIF attempt showed one pose sliding.
- `205c102a9c7e65a24c8bfcf63c28fd21f30babaa`: PNG-strip attempt referenced a strip that was not committed; Juan disappeared.
- `ca9692245f96db550f82f3766ccd7bb3e8140960`: native animated GIF overlay.
- `56cf5fd59fa654f2aa816af3625966b67f7902d5`: fixed duplicate `const view` declaration causing a black screen.
- `5232e581ba7d33380aebd5631f905afda8de0121`: freezes Juan's idle pose while preserving the walking GIF.
- `ae3b460e3744c2d5f9459fedafa350398271715e`: first overall character scale calibration pass, multiplier 0.52. Deployment succeeded.

## Working protocol for all future chats

Before coding:
1. Read this handoff and the production rulebook.
2. Inspect the current project source and latest retired host deployment.
3. Inspect the latest deployment and relevant source/assets.
4. State only the next concrete action if needed; then execute.

After coding:
1. Run relevant syntax/build checks.
2. Commit changes.
3. Verify deployment of the exact commit when a deployable change is made.
4. Update this handoff with the result and next step.
5. Give the user the updated stable test link and ask only for the specific visual approval needed.


## Scene 1 bedroom audit — 2026-12-16

The first source-level audit for bedroom optimisation has been completed. No scene art or gameplay code was changed in this pass.

Findings from the current source:
- The current background is `assets/bedroom.png`, a 960×540 prototype plate.
- The legacy inline hotspot list in `scene-lab.html` contains 16 bedroom targets: bedside table, bedroom door, window, dresser, bed, pillows, bedspread, carpet, landscape painting, wall picture, bedside lamp, bedside drawer, chair, balcony shutters, potted plant and terracotta floor.
- The newer `data/scenes/scenes.js` bedroom definition currently declares only four scene objects (bedside table, bedroom door, window and dresser). Its object inventory is not yet aligned with the live hotspot list.
- The current walkable polygon is a single full-width rectangle from y=352 to y=540. The current obstacles are broad rectangles for left plant/chair, dresser/mirror, bed and right nightstand. Their edges and actor-foot clearances have not yet been visually measured against the actual background.
- The data-driven bedroom entry point is x=470, y=440. Current depth curve runs from y=352 / scale 0.68 to y=540 / scale 0.98.
- Several objects have overlapping legacy hotspot rectangles (notably bed/pillows/bedspread, bedside table/drawer, window/balcony shutters). These need a deliberate visible-target and priority pass rather than simply adding more broad rectangles.

Next step: visually review the current bedroom plate in Scene Lab and prepare a composition/blockout with measured walkable floor boundary, obstacle footprints, actor approach points and a complete object/hotspot inventory. Do not generate or replace the background, props or character art until the composition/blockout is approved. Preserve the confirmed walking GIF implementation.

Deployment note: the latest Pages run for commit `2bb219121a701e13962bfd3d90c478b29e14babe` failed at the Deploy step after the site upload step succeeded. Do not describe that commit as deployed until a later run succeeds. The latest known source branch head at audit time is `2bb219121a701e13962bfd3d90c478b29e14babe`.


## Bedroom blockout approval — 2026-12-16

The user reviewed the first visual blockout overlay based on the full Scene Lab bedroom screenshot and approved its overall layout. The user explicitly confirmed that Juan must also be able to walk through the passage between the bed and the dresser. Treat this as an approved navigation requirement, not proof that the current estimated polygons are accurate.

Next implementation pass:
- Refine the walkable polygon and obstacle footprints against the actual 960×540 bedroom background, preserving a continuous traversable passage between the dresser and bed.
- Keep collision footprints behind the visible furniture boundaries; do not block the front-floor approach area.
- Recheck actor-foot positions and depth scaling throughout the passage so Juan remains grounded and both feet stay visible.
- Keep the blockout geometry provisional until the user checks it in Scene Lab. No final art replacement is approved by this blockout decision.
- The screenshot-based overlay was a visual planning aid only; no gameplay geometry or scene code has yet been changed.


## Bedroom geometry refinement — 2026-12-16

A first geometry refinement has been committed in `data/scenes/scenes.js`:
- Replaced the full-width rectangular bedroom walk plane with a polygon following the visible floor boundary more closely.
- Split the former broad left obstacle into separate plant-pot and chair footprints.
- Split the dresser and bed collision footprints and left a deliberate 70 logical-pixel horizontal gap between their authored bounds, so the navigator can attempt the requested passage instead of treating them as one merged obstacle.
- Kept the right nightstand as a separate obstacle.
- Geometry commit: `bd297839305ffe9955d27954f0a84fc93d7e769f`.

Important: this is still a provisional source-level geometry pass. It has not yet been run through browser interaction testing or visually verified in Scene Lab. The user must test the actual walk route, especially through the dresser-bed gap, and inspect foot grounding at near/middle depth. Do not mark the bedroom blockout as gameplay-tested or final.


## Bedroom obstacle navigation correction — 2026-12-16

User reported that Juan's routes were failing at the bed and he remained pressed against it instead of navigating around obstacles. Source inspection identified two contributing issues:
- The walkable floor boundary beside and below the bed left almost no clearance between the bed collision footprint (bottom y=420) and the walk plane (roughly y=432–440), so a 12px-radius actor could not reliably pass below the bed.
- A* validated grid-cell destinations and diagonal corner rules, but did not sample the full movement segment between cell centres. This could allow the actor to clip an obstacle corner during interpolation.

Changes committed:
- 295604de517b69b54b37fbff243264ad3cb440cd: navigation now samples intermediate points along each candidate grid transition using the actor clearance test, preventing paths that cut across obstacle corners. Destination validity is checked at the actual requested coordinate before snapping to a nearby reachable cell.
- a466c17f0a961d63068c5289c2e55ff7c726e76e: lowered the bedroom walk-plane boundary below the bed to open a usable passage for Juan's collision radius.

These are source changes, not yet browser-verified. Next: verify the latest retired host deployment, then test Juan walking from the bedroom start around the bed, through the dresser-bed passage, and to the bedside drawer/door. Keep the approved six-frame GIF untouched. Do not mark routes visually approved until the user checks them in Scene Lab.


## Bedroom dresser-bed passage follow-up — 2026-12-16

User reported that Juan still could not pass between the bed and dresser. Re-inspection found the previous geometry adjustment had not actually changed the relevant walk-plane vertices: the earlier scripted replacement did not match the source text. Corrected this explicitly in commit `3737ea67e46efc72fc4d4d2dec264a1d467a0ae4` by lowering the walk-plane boundary (expanding walkable floor upward) across x=590–660, creating enough vertical clearance for the actor to travel through the 70px gap between dresser and bed while retaining the obstacle footprints. This is now a real source change, but still requires deployment and browser testing. Do not mark the route fixed until verified in Scene Lab.


## Stateful open/close interactions — 2026-12-16

User requested explicit open/closed status for cupboards, doors and windows. Updated `scene-lab.html`:
- Added separate state flags for dresser cupboard, window, balcony shutters, bedroom door and bar door, alongside the existing bedside drawer state. Resetting a scene returns these fixtures to closed.
- LOOK responses now report each fixture's current open/closed state.
- OPEN and CLOSE now toggle state, report already-open/already-closed conditions, and support bedside cabinet/drawer, dresser, window, balcony shutters, bedroom door and bar door.
- Context menus now expose OPEN and CLOSE for these fixtures.

Commits: `09bca5ceabd31b67ffd73f7bb1b388cd8d22aa7d` (state/actions) and `f14b5af3bf02fa7c221934e4a44875d6b2fd2296` (context menu). These are logical state changes and response text; current prototype background artwork does not yet have separate animated/open-state art for each fixture. Browser QA and deployment still need confirmation.


## Open/closed fixture visual production decision — 2026-12-16

User confirmed the split: implement and maintain logical OPEN/CLOSE/LOOK state now; create the matching visible open/closed artwork during the high-quality scene regeneration. This avoids spending time painting temporary states into the prototype background. Added permanent rulebook section 31: state logic remains independent from art; regeneration must provide separate state-specific transparent PNG/layer assets and wire them to the flags; do not describe an object as visually open until the visual state is implemented and tested. Scene reset and eventual save/load must initialize/restore fixture state deliberately.

The logical implementation is committed in `scene-lab.html` (commits `09bca5ceabd31b67ffd73f7bb1b388cd8d22aa7d` and `f14b5af3bf02fa7c221934e4a44875d6b2fd2296`). Deployment/browser QA remains unconfirmed. Next practical Scene 1 work remains the visible-object/hotspot inventory and blockout verification; do not start HQ background regeneration until the blockout is approved and navigation is tested.


## Bedroom hotspot audit — 2026-12-16

Created `docs/SCENE1_HOTSPOT_AUDIT.md` with the 17 currently authored bedroom hotspots, their present interaction coverage, and the next implementation sequence. Key confirmed bug: Window and Balcony shutters use exactly identical rectangles; the smallest-area hit test resolves ties to the earlier Window entry, making Balcony shutters unreachable as a separate target. Other intentional overlaps (bed/pillows/bedspread; bedside table/drawer/lamp) need pixel-accurate boundary review. `data/scenes/scenes.js` still lists only four bedroom objects while Scene Lab uses a separate inline hotspot array. Do not guess new coordinates without inspecting the actual 960×540 plate. Next: obtain/inspect the bedroom plate, map exact object contours, consolidate hotspot metadata into one source of truth, then sync the Scene Engine and test. No gameplay geometry changed in this audit pass.


## Scene 1 screenshot calibration update

- User supplied a full Scene Lab screenshot of Juan's Bedroom. It clearly shows the entire 960×540 scene plate.
- Recalibrated legacy bedroom hotspot rectangles to the visible scene objects in commit `8bbf9525fa7635312282b11818a920d56ac8275e`.
- Added multi-region hotspot hit testing. The balcony shutters now have separate left/right panel regions while the window opening is its own target, resolving the former identical-bound overlap.
- Applied one shared hotspot resolver to hover, click and context-menu selection.
- Corrected the audit inventory count: there are 16 authored bedroom hotspots, not 17.
- Updated audit document: `docs/SCENE1_HOTSPOT_AUDIT.md`.
- Not yet browser-tested or visually approved. Treat this as a first screenshot-calibrated pass. Next: verify all targets in Scene Lab on desktop/Android, refine any overlap issues, then synchronize Scene Engine object metadata so one authored object definition drives hit-testing and interactions.


## Juan-to-room scale correction (16 December 2026)

- User reviewed the full bedroom screenshot and correctly identified Juan as severely undersized relative to the bedroom door and furniture.
- Updated the Scene Lab global character render multiplier from 0.52 to 0.90 in commit `7b982fa5000850b89b20fa45216b4e12f222c586`. Depth curves remain unchanged, so the character still scales with foot position.
- This is a substantial first correction (about 73% larger than the prior render), not yet visually approved. Do not treat 0.90 as final until the user checks Juan against the door, chair, dresser and bed at back/middle/foreground positions.
- No changes were made to the approved walking GIF or the background artwork.
- Next: verify the new proportions in the live Scene Lab once deployment succeeds. If the character becomes too large at the front or too small at the back, tune the bedroom depth curve separately rather than reverting to an arbitrary global multiplier.


## Earlier front-facing idle attempt and black-screen rollback (historical)

- The first attempt used an 82×189 crop from the character sheet and was rolled back after a failed Pages Deploy step. At that point the front-facing idle was temporarily unwired.
- That rollback was superseded on 16 December 2026 by the full-body transparent sprite and layering integration documented in the current section above.
- The idle asset and Scene Lab layering changes are in the project source; verify the current retired host deployment before treating them as live.
- Keep this section as historical context only. For current status, use “Front-facing idle sprite integration” above.


## Idle sprite follow-up (16 Dec 2026)
- User confirms idle is now visible in Scene Lab.
- Idle should not be enlarged beyond the walking GIF. Keep idle scale at `characterScale(y)*0.90`.
- User requests a noticeably redder/warm cream suit tone; current idle canvas filter is `brightness(0.94) sepia(0.52) saturate(1.45) hue-rotate(-18deg)`.
- Preserve the direct canvas drawing approach and left-facing mirrored positioning fix. Do not change the walking GIF.
- Latest code commit: `7ad4031a4f2020cd2ab29df65334285c2826dfac`. Its earlier hosting deployment failed. Rebuild and verify through retired host; do not rely on an older deployment. Visual confirmation of the latest red tint is still pending.


## Walking GIF publication — 2026-12-16

- User selected the side-view Juan walk cycle and requested shorter steps, flatter foot contact, and a slightly faster cadence.
- Published asset: `assets/juan-walk-shorter-faster.gif`. It is six frames at 130 ms/frame (about 7.7 fps), with a reduced stride. The original source GIF remains in the repository unchanged.
- Scene Lab actor image source now points to the new asset. Commit: `e52ca543048ed221a545b0627705a6ef3e89718b`.
- The previous hosted deployment completed successfully. User visual QA of the live Scene Lab version is still pending. Do not mark the animation approved until the user checks it.
- Test URL: current retired host production alias at `/scene-lab.html`; verify before sharing.


## retired host-only hosting and publishing workflow (authoritative, 17 Dec 2026)

- retired host is the sole approved platform for previews, hosting and production deployments. Do not configure, deploy to, reference, or fall back to another hosting provider.
- Existing retired host project: `lsj-upload-test`.
- Project ID: `prj_PpOXr2OiXaJFcRgrgg3X81JMh4Gu`.
- Team ID: `team_RGJpfzwiZaVVwvLLowjVwpkW`.
- Production alias: `https://lsj-upload-test-lsj-76b7.retired host.app`.
- Scene Lab path: `/scene-lab.html`. Confirm the live alias and deployed content before sharing the URL.
- Use only the existing linked retired host project. Do not create a replacement project or relink it to another project.
- Before any publish or source change, read this handoff, `docs/PRODUCTION_RULEBOOK.md` and `docs/retired host_UPLOAD_PROTOCOL.md`. Inspect the current source, exact asset and latest retired host deployment.
- Preview first and inspect the deployed preview. Production deployment requires explicit user approval.
- A deployment is complete only when retired host reports READY and the exact changed page/asset is verified at the deployed URL. Build success alone is not visual approval.
- After every completed change, update this handoff with the actual retired host deployment ID/URL, checks performed, outstanding issues and next action. Never claim an upload, deployment or visual check that has not happened.

## Approved white-suit GIF: current integration status (17 Dec 2026)

- The exact user-approved original is `24628.gif`, intended canonical path `assets/juan-walk.gif`.
- Verified original: 257,277 bytes; SHA-256 `337e9c89fd68a11fe6d882537777149be8ce4f67b6567ddb18c36b6ed41483db`; GIF89a; 508×504; six frames; 180 ms/frame; infinite loop.
- Preserve the original bytes exactly. Do not redraw, crop, resize, re-encode or substitute another animation.
- The current project source refers to `assets/juan-walk.gif?v=asset-manager`; the original file was not yet present at that canonical source path at the last verified inspection.
- The original GIF is available in the user's Library/runtime. Do not ask the user to upload it again.
- Do not claim the GIF is committed, deployed or live until it is present at the canonical path, the retired host deployment is READY, and the deployed asset is verified.
- After deployment, verify the Scene Lab on desktop and Android: both scenes load, scene switching works, the exact six poses play in order, sunglasses remain visible, frame 5 is contralateral, and both shoes remain fully visible.
- Current next action: use the retired host-only upload protocol to integrate the exact original GIF into the existing project, preview it, verify the asset, then request production approval if production publishing is needed.

## Latest working state (17 Dec 2026)

- The user confirmed that walking/navigation is fixed. Preserve the current working walk implementation unless the user reports a new problem.
- The Scene Lab has Juan's Bedroom and El Pirata.
- The current scale calibration and bedroom passage geometry remain subject to visual inspection in Scene Lab. Do not mark them finally approved without the user's visual check.
- Keep the project spoiler-free and work scene by scene. Do not begin the next scene before the current scene is tested and approved.

## NPC Bible created (19 Dec 2026)

- Created the canonical NPC register at `docs/NPC_BIBLE.md` in commit `67a76357b3550256d4d964dd3781d1e16167b99a`.
- The document defines stable sequential IDs (`NPC-001`, etc.), a reusable NPC record, production statuses, dialogue/gameplay/visual/implementation fields, and the relevant NPC safety and offline-play rules.
- No NPCs have been invented or entered. The register is intentionally empty until characters are actually conceived and accepted.
- Next action: add the first NPC only when the user supplies or approves the character concept; capture the character in the relevant scene brief as well.

## ZIP asset update workflow — status checked 19 Dec 2026

- Keep incremental ZIP asset updates distinct from full game/source deployment. A ZIP should replace only selected image files under `assets/`; files omitted from the ZIP remain untouched. It does not publish HTML/JS/Worker code.
- Intended manager flow: open Update Manager, select ZIP, inspect the manifest, explicitly apply, then refresh/list the live asset overrides. Preserve paths such as `assets/juan-walk.gif` in the archive. Draft limits: PNG/GIF/JPG/JPEG/WebP, 25 MiB/file, 100 MiB expanded/package, 100 files; unsafe paths, duplicates and invalid image signatures are rejected.
- Draft implementation is PR #2: https://github.com/hilgerssidney-bot/leisure-suit-juan/pull/2, branch `feature/zip-update-packages-current`, head `f334b3b6484b77dbc262a74a2b5a708f87a3e3f8`. It adds `update-manager.html`, `/__updates` and isolated `/__updates/api/*` routes, storing overrides in existing Cloudflare KV `ASSET_STORE`; KV overrides take precedence for matching static `/assets/*` paths. Existing `/__admin`, Character Lab and Scene Lab are intended to remain intact.
- Status: PR remains draft/open. retired host PR preview reported READY, but Cloudflare Workers build for `f334b3b` reported FAILED / Not deployed. No working production ZIP endpoint is available. Do not merge, deploy or claim it works.
- Blocking inconsistency: the production rulebook says retired host is the exclusive hosting/deployment platform, but PR #2 implements the manager/API on a Cloudflare Worker and KV. Resolve and document this architecture decision before proceeding; do not silently change the approved hosting/storage arrangement.
- Next action: reconcile the ZIP manager architecture with the retired host-only production rule, then repair/build/test the selected implementation end-to-end before any production approval.


## NEW CROSS-PROJECT UPDATE AGREEMENT — 19 Dec 2026 (supersedes previous upload/hosting workflow rules)

This is the current agreed workflow for every project chat. It supersedes earlier conflicting instructions in this handoff and older upload/deployment protocol text. Do not revive the old retired host-only or Cloudflare-specific workflow as an assumed rule.

### Two update routes
1. **Code and application logic:** make code changes directly in the GitHub project source. Do not route source-code changes through the file Upload Manager.
2. **Binary files and other uploaded files:** use one central **Upload Manager page**. This includes ZIP packages, individual assets, and file types or transfer cases that previously caused upload/transfer problems. Do not use ad hoc/manual upload workarounds outside this page.

### Upload Manager behaviour
- Accept both a ZIP package and individual files through the same page.
- Before applying, inspect and validate the upload and show the user a clear preview of files and intended changes.
- Require explicit user confirmation before applying changes.
- Apply only the files supplied; files not included in an upload remain unchanged.
- Report per-file success/failure and verify the resulting files are actually available to the project.
- Preserve canonical paths and approved binary assets. Validate file type, integrity, path safety and relevant asset properties before applying.
- A ZIP is a convenient package format, not a separate workflow or a requirement for every upload.

### Status and boundaries
- This is the newly agreed workflow, not a claim that the Upload Manager page is already implemented or operational.
- Existing draft PR #2 remains historical implementation work and must be reassessed against this new agreement before reuse. Do not assume its Cloudflare Worker/KV design or its retired host preview represents the approved solution.
- The previous retired host-only hosting rule and previous separate ZIP-only upload process are superseded. Do not treat either as current policy.
- The technical implementation, storage backend and deployment details for the central Upload Manager are not yet established by this agreement. Inspect current source and propose/implement the smallest compatible solution; do not invent an architecture or claim it is live.
- This agreement applies across 00 Project HQ, 01 Development, 02 Scene Lab, 03 Character Lab, 04 NPC & Dialogue Bible and 05 Story & Gameplay.

At the start of every new project chat, read this section and the current rulebook. If an older document conflicts with this section, this section wins until the user explicitly changes it.


## Central Upload Manager technical status — 19 Dec 2026

- Implementation PR: https://github.com/hilgerssidney-bot/leisure-suit-juan/pull/3, branch `feature/central-upload-manager`, current head `3fcaeb4e970ec0c1016d3586dfff5768aee2d290`.
- Old draft PR #2 has been closed as superseded.
- The manager handles ZIP packages and individual binary files through one page; it previews and validates paths before explicit apply. Code/source uploads are excluded.
- Technical design and limits: `docs/UPLOAD_MANAGER.md`.
- Automated checks: push run `50464437895` and pull-request run `50464441244` both passed all 10 Node tests and Wrangler dry-run bundling.
- retired host preview is READY at `https://lsj-upload-test-pq9f6qfak-lsj-76b7.retired host.app/update-manager.html`; the static page returns HTTP 200.
- Important: retired host preview returns HTTP 404 for `/__updates/api/list`. It serves the static page but does not execute the Cloudflare Worker API. The Upload Manager is therefore **not yet operational**.
- Required next gate: deploy a separate Cloudflare Worker preview with an isolated KV namespace and admin secret, then test login, ZIP upload, individual upload, replacement of an existing asset, omitted-file preservation, rollback behaviour and asset delivery. Never test writes against the production KV namespace.
- No production deployment has occurred. PR #3 must not be merged or treated as complete until end-to-end Worker preview tests pass. Production deployment requires explicit approval.

## NPC asset production standard — 2026-12-19

- Added `docs/NPC_ASSET_PRODUCTION_STANDARD.md` as the mandatory procedure triggered by explicit NPC design approval.
- The standard requires individual transparent pose/frame PNGs, directional walk cycles, idle/talk frames, facial portraits, applicable interaction animations and complete outfit/state variants, plus a per-NPC manifest and QA.
- Current Juan asset-class references recorded for calibration: `assets/juan-idle-front.png` 360×540; `assets/miami_walk_cycle_1-2-8-5-8-2_uncropped.gif` 360×460, six frames; `assets/juan-speaker-portrait.png` 225×145. Verify current files and renderer before locking dimensions for a new asset class.
- All female NPCs wear nylons in every outfit and appearance state.
- Design approval, asset production complete, game-ready and in-game visual approval remain separate statuses.



## New Juan no-sunglasses reference set inspected — 19 Dec 2026

- User confirmed the supplied ZIP is the new visual reference for Juan's front idle pose and side-view walk cycle only. The rest of Juan's pose/animation library still needs to be produced.
- ZIP contents inspected visually and technically:
  - `juan-idle-front.png`: 295×816 RGBA; visible alpha bounds (8,8)–(287,808).
  - `juan-walk-01.png` through `juan-walk-06.png`: six separate RGBA frames, widths 187–228 px and heights 498–502 px; visible alpha bottom bounds y=490–494.
  - `juan-walk.gif`: 224×502, six frames, 180 ms/frame, infinite loop.
- The walk PNGs have inconsistent canvas sizes. Normalize to one common transparent canvas before treating them as a production-ready frame set; preserve pixels and foot alignment, do not stretch.
- The idle PNG's 295×816 canvas does not directly match the current Scene Lab idle renderer, which draws to a 460-unit height and uses a source split at y=260 based on the former 540px reference. Do not replace the live idle asset or alter the renderer until the mapping/crop is tested.
- Current repository runtime assets were not replaced or published. The ZIP is a new visual reference set, not an approved runtime asset update.
- The new set is limited to front idle and side walk. Remaining Juan poses, directions, idle animation, talk frames, portraits and interaction assets remain to be made.
- The full calibration details are recorded in `docs/NPC_ASSET_PRODUCTION_STANDARD.md`.


## Reproducible Juan/NPC sprite calibration profile — 19 Dec 2026

- Added a deterministic normalization profile to `docs/NPC_ASSET_PRODUCTION_STANDARD.md` (commit `0d6df25dde562d0f4057162b083c293e4e893264`).
- Registered first-pass normalized canvases: Juan front idle 320×832; side walk frames 256×512. The procedure preserves source pixels at 1:1, centres alpha bounds horizontally, and registers the lower alpha edge to a fixed ground margin. Per-frame support-foot alignment still requires visual QA because the lowest opaque pixel may be a lifted shoe.
- The profile includes source alpha bounds for all seven PNGs, exact placement rules, PNG verification, GIF assembly settings (six frames, 180 ms, infinite loop), contact-sheet review and a reusable per-NPC calibration method.
- Important: this is a documented reproducible calibration profile, not a claim that normalized output binaries have been generated, committed or integrated. Original ZIP source files remain untouched; runtime assets and renderer remain unchanged.
- The current Scene Lab idle renderer still contains a legacy two-part crop at source y=260. That crop is not compatible with the new 295×816 reference. Do not integrate the new idle asset until a separate renderer mapping is implemented and tested. Preserve the existing working walk implementation.
- Next: generate normalized reference outputs from the original PNGs using the documented placement algorithm, inspect the walk overlay/support-foot alignment, then use the accepted profile as the template for future NPCs.

## NPC style-sheet review workflow clarified — 19 Dec 2026

- The user clarified the required sequence: first create one medium-resolution style sheet based only on the supplied input, with all poses present in that input on the same sheet.
- The user reviews it and gives feedback; produce a revised sheet for the next feedback round. Repeat until the user is satisfied.
- Only an explicit user **GO** starts the full NPC asset production procedure. Style-sheet feedback or design approval alone does not authorize full production.
- Before GO, do not create missing/unprovided poses, full-resolution individual sprites, animation packages, variants, manifests or implementation assets. Do not crop production sprites from the review sheet.
- The NPC production standard was updated to make this staged workflow and the explicit GO gate authoritative.
- Current Juan input package contains only front idle and six side-walk poses. The first review sheet must therefore show only those supplied poses; remaining poses are not to be invented at this stage.
- No new style sheet or normalized production assets have been generated in this documentation update; no runtime assets or game code were changed.

## Style-sheet input clarification — 19 Dec 2026

- The user supplies a written character description; do not assume they will provide image references.
- Use the written description as the authoritative input for the first medium-resolution style sheet. Ask only for essential clarification when needed to make a coherent proposal.
- The user reviews the sheet and gives feedback; revise and repeat. Full production starts only after explicit GO.
- Optional images, if supplied, are supplementary references and not a prerequisite.

## Juan main-character stylesheet approved — 19 Dec 2026

- User approved the current Juan Main Character Sheet concept after reviewing the no-sunglasses idle/walk reference basis and the updated optional-underwear gag.
- Status: **Design approved**. This approval applies to the stylesheet/design direction only; it is not the explicit **GO** required to start full asset production.
- Keep the supplied no-sunglasses front idle and six side-walk poses as the source references for the approved direction.
- The sports sock gag is part of Juan's intended design: in the optional underwear presentation, a recognizable piece of athletic sports sock should visibly protrude from the front waistband. The current review rendering is not sufficiently recognizable; refine this detail in final production rendering.
- Do not infer that the other outfit states, extra poses, animation frames or interaction assets are production-approved merely because they appear as concepts on the sheet.
- No production sprites, animation packages or runtime assets were created or changed by this approval.


## Cross-chat continuity system (19 Dec 2026)

- The durable cross-chat project index is `docs/PROJECT_MEMORY.md`. Read it at the start of every project chat, followed by this handoff and the relevant rulebook/bible/source files.
- Append substantive session outcomes to `docs/SESSION_LOG.md`; keep `docs/OPEN_TASKS.md` current. Record important facts and decisions during the session rather than relying on a final chat summary.
- Update the memory, relevant project document and handoff whenever status or decisions change. Commit the checkpoint to GitHub so an unexpected chat end does not erase the last saved state.
- Never claim a change was saved unless GitHub confirms the commit. At session start, recheck current repository and deployment state; dated memory/log entries are checkpoints, not substitutes for live verification.
- This protocol applies to every future Leisure Suit Juan project chat and all six project work areas.

## Fixed implementation and asset-transfer workflow — 2026-12-19

- **Code and gameplay logic:** the assistant edits these directly in GitHub. The user does not upload code through the Upload Manager.
- **Binary assets:** the assistant creates a dedicated asset directory/package, validates filenames, formats, dimensions, transparency/alpha where relevant, completeness and canonical destination paths, then creates an asset-only ZIP preserving project-relative paths (normally `assets/...`). The assistant places that ZIP in Dropbox at `/Leisure Suit Juan/Deliverables` and tells the user its exact name and purpose. The user then imports it through the central Upload Manager, reviews the file/path preview and explicitly confirms applying it. Use individual files only when more appropriate; do not make ZIP mandatory in every case.
- The Upload Manager is for assets/files only, not source code. Preserve this division in every project chat and handoff.
- Standard sequence: asset directory → validation → asset-only ZIP with preserved relative paths → Dropbox Deliverables → user import and confirmation in Upload Manager. Report each stage only after it has actually been verified.
- For the current Juan animation task, prepare the new front idle and six walk-frame PNGs as an asset-only package in Dropbox. The user imports that package through Upload Manager; the assistant separately updates the Scene Lab renderer in GitHub.
- Do not claim that a package has been prepared, placed in Dropbox, imported, or applied until that exact step is confirmed. Do not overwrite existing assets before validation and the user's explicit apply confirmation.



## Juan idle and walk assets — source package inspected (19 Dec 2026)

- The user supplied `Juan-no-sunglasses-assets.zip` directly in the conversation, making the exact source bytes available for inspection.
- ZIP contents: `juan-idle-front.png`, `juan-walk-01.png` through `juan-walk-06.png`, and `juan-walk.gif`.
- Idle PNG: 295×816 RGBA. Walk PNGs: 187–228 px wide × 498–502 px high, RGBA. GIF: 224×502, six frames, 180 ms per frame.
- Visual contact-sheet inspection confirms a consistent Juan design: white suit, light-blue shirt, no sunglasses; full figure and shoes visible.
- Dropbox Deliverables currently contains `/Leisure Suit Juan/Deliverables/Juan-no-sunglasses-assets.zip` (1,672,709 bytes), alongside other unrelated packages. The user-supplied ZIP has the same filename and byte size. The Dropbox file remains the intended Upload Manager source.
- The six PNGs and GIF are source assets; no binary has yet been applied to the live project through Upload Manager.
- Current `scene-lab.html` still loads `assets/juan-idle-front.png` and `assets/juan-walk.gif?v=asset-manager`. Its idle renderer currently splits the image at y=260 and must be reviewed/adjusted for the supplied single full-body idle PNG before visual approval.
- Next: user imports the existing ZIP through Upload Manager; then update Scene Lab renderer in GitHub and test asset loading, scale, foot anchor, frame order and transitions. Browser visual approval remains pending.

## Juan idle/walk Preview integration — 19 Dec 2026

- User confirmed the Upload Manager was run against **Preview**. Screenshot shows successful processing of all eight paths under `assets/`: `juan-idle-front.png`, `juan-walk-01.png` through `juan-walk-06.png` and `juan-walk.gif`. This confirms Preview KV application, not Production.
- GitHub `main` source update `a24e8ad9e59d596d2c22e97a78c0f1efa3e792bb` changes the idle renderer to draw the new 295×816 full-body PNG as one image, anchored at Juan's feet and using the walk GIF's 502px source-height scale basis. It removes the old split-image crop and tint filter.
- Walking continues to use `assets/juan-walk.gif?v=asset-manager`; the six separate PNG frames are retained in Preview as source/alternate assets and are not currently animated individually.
- Source inspection confirms the renderer references the canonical paths. Browser visual QA, actual Preview KV fetch verification and idle/walk appearance approval remain pending.
- Next: open the **Preview game deployment** (not Production), hard-refresh Scene Lab, check asset loading, Juan's size/feet and idle-to-walk transition in both scenes. Do not copy/apply to Production until Preview is visually approved.


## Scene Lab scale and walk rendering correction — 19 Dec 2026

- User tested the Preview Scene Lab and supplied screenshots showing Juan's idle pose was oversized and the walking animation did not appear to run.
- Re-inspection found a concrete renderer defect: the draw loop updated the walking state and GIF frame timing, but never drew the loaded walk GIF onto the scene canvas.
- Updated `scene-lab.html` in commit `e862a612cf25863f8485f9cb471695ebb28578a6`: draw the animated GIF element while walking, retain the idle PNG when stationary, and use the prior renderer's shared height formula (`460 * characterScale(y) * 0.81`) for both states to avoid the larger scale introduced in the previous change.
- This is a source-level correction only. Preview visual confirmation, GIF fetch/playback and the resulting scale remain to be tested after a hard refresh. Production remains untouched.


## Production-first workflow decision — 19 Dec 2026

- User approved ending Preview-based development and moving to a Production-first workflow.
- `main` remains the canonical branch. Changes are developed against current `main`; no stale feature branch is blindly merged.
- Integration work is staged in PR #7 from `production-first-integration`; this PR is not merged and no Production deployment has been triggered.
- Worker routes for the central Upload Manager and Dropbox have been transplanted onto current `main`, retaining the legacy `/__admin` route and existing production KV namespace ID.
- Dropbox app credentials, production Worker secrets and the exact stable Production Worker hostname remain to be verified/configured. Do not invent callback hostnames or secret values.
- Production deployment and writes to production KV require a separate explicit confirmation immediately before execution.
- Next: pass automated tests and Wrangler dry-run, port the Scene Lab walk-frame integration without overwriting current main changes, verify Cloudflare Production bindings/secrets, then request final deployment confirmation.

## Bóbi speaker portrait asset — 19 Dec 2026

- User confirmed that Bóbi must have a dedicated portrait in the lower-left speaker panel whenever the player uses LOOK AT or TALK TO on him. The portrait remains visible throughout the response/dialogue; the speaker panel is not part of his ambient roaming presentation.
- Generated and validated a standalone RGBA PNG at 225×145 with real alpha transparency. Canonical project path inside the package: `assets/characters/bobi/bobi-speaker-portrait.png`.
- Asset-only ZIP: `Bobi-speaker-portrait-v1.zip`, uploaded to Dropbox at `/Leisure Suit Juan/Deliverables/Bobi-speaker-portrait-v1.zip` (26,957 bytes; Dropbox upload completed 19 Dec 2026).
- User must import/apply the ZIP through Upload Manager before runtime code can load the portrait from the asset store.
- Current `scene-lab.html` speaker switch only supports JUAN and BARMAN. Bóbi has no Scene 1 hotspot, NPC sprite, LOOK/TALK implementation or portrait wiring yet. These remain code/integration tasks; do not claim the portrait is live.
- Next: after the user applies the portrait ZIP, update Scene Lab to register Bóbi as a Scene 1 character, switch the speaker panel to Bóbi for LOOK/TALK, author offline responses, and test the portrait path and dialogue behaviour. Roaming and walk/idle sprite integration remain separate pending work.


## Bóbi Scene 1 roaming and speaker integration — 19 Dec 2026

- User confirmed that Bóbi should autonomously roam around Scene 1 bedroom via the authored walkable paths, choosing varied random reachable destinations and pausing between walks.
- User also confirmed Bóbi needs a dedicated lower-left speaker portrait whenever LOOK AT or TALK TO Bóbi is used. Hide/replace the portrait only when another speaker/action takes over; ambient roaming does not open the dialogue panel.
- Source change in `scene-lab.html` adds an independent Bóbi actor state, destination sampling from the bedroom walkable polygon, path calculation through the existing `LSJNavigation.SceneNavigator`, movement/idle timing, dynamic click/context-menu hit target and LOOK/TALK speaker selection.
- Bóbi runtime asset paths expected by the code: `assets/characters/bobi/bobi-speaker-portrait.png`, `bobi-idle.png`, and `bobi-walk-01.png` through `bobi-walk-06.png`. The user is importing the speaker portrait package through Upload Manager. The body idle/walk frame assets are not yet present/verified, so the roaming actor will remain hidden/inactive until those files are available.
- The speaker portrait is loaded from the canonical path and will appear only after the Upload Manager applies it. No binary asset has been applied by the assistant.
- Code commits: `641180c3a62705f79c7321f9a261c4ad070896eb` (initial roaming and portrait wiring), `afab4b49397b6968866b46c7bd2680c75ce3c106` (asset-load guards, facing and interaction resume), `6bec745ac48bb0e1b26084c2a47ce923bcda1eeb` (restrict Bóbi context menu to LOOK/TALK).
- GitHub Actions for the latest code commit `6bec745a` (Worker run `50538799263`, Pages run `50538799244`) were both cancelled shortly after starting, likely because subsequent commits superseded the runs. Deployment and automated validation are therefore not confirmed. No browser QA or visual approval has been completed.
- Next: verify current commit's Actions and deployment, wait for the user to apply the portrait, then validate the live speaker panel. Produce and import the separate transparent Bóbi idle and six walk PNG assets before enabling visible roaming. Test route validity, obstacle avoidance, idle/walk transitions and Juan interaction coexistence in browser.


## Shared operating procedure for every project chat — 19 Dec 2026

This section is mandatory for every chat in the Leisure Suit Juan project. It supersedes older workflow notes in this file that describe retired host-only deployment, Preview-first development, or obsolete Upload Manager status.

### Source of truth and start-of-chat checklist
1. GitHub repository: `hilgerssidney-bot/leisure-suit-juan`, canonical branch: `main`.
2. Read `docs/PROJECT_MEMORY.md` and `docs/CHAT_HANDOFF.md`, then `docs/PRODUCTION_RULEBOOK.md` and the relevant scene/character/NPC/gameplay/upload documentation.
3. Inspect the current `main` source before changing anything. Do not rely on old chat summaries or stale deployment snapshots.
4. Preserve working code and approved assets. Make the smallest necessary change; never replace or regenerate approved work without a reason and approval.
5. Distinguish committed, deployed, user-tested and visually approved. They are four different states.

### Editing and committing source code
- All HTML, CSS, JavaScript, JSON, Worker code, scene definitions, dialogue, configuration and documentation changes are made directly in GitHub on `main` using the connected GitHub repository tools.
- Never send source code through Dropbox or the Upload Manager. The Upload Manager is not a code editor or Git commit path.
- Before editing, fetch the current file from `main` and retain its current SHA. Make a targeted edit, then commit with a descriptive message. Never overwrite a file from an old local copy.
- After editing, fetch the committed file again and verify the resulting content/commit. Run the relevant tests or validation workflow where available. Report the exact commit and actual test result.
- Do not claim that a change is live until the corresponding deployment is verified. Do not claim visual correctness until the user checks it in the browser.

### Asset creation, packaging and upload
- Binary game assets (PNG, GIF, audio, video, fonts and other supported files) are delivered through the central Upload Manager, not committed as source-code changes.
- Prepare a dedicated asset-only package. Validate file names, formats, dimensions, transparency/alpha where relevant, completeness, canonical destination paths and compatibility with the consuming source.
- Preserve project-relative paths, normally `assets/...`, in the ZIP. Exclude source code, HTML, JavaScript, configuration, documentation and unrelated files.
- Place the ZIP in Dropbox folder `/Leisure Suit Juan/Deliverables/`. State the exact ZIP filename and intended contents. Never claim it is there unless the Dropbox operation confirms it.
- Production Upload Manager: https://leisure-suit-juan.hilgerssidney.workers.dev/__updates
- User authenticates, selects the ZIP (or individual files), reviews the file/path preview and explicitly confirms applying it. Report the result separately from packaging or Dropbox upload.
- Runtime asset overrides are stored in the Cloudflare KV binding `ASSET_STORE`; an Upload Manager import does not create a Git commit. Verify the asset is served and the game uses the expected path.
- Never include secrets or credentials in asset packages, GitHub files, chat messages or logs.

### Production deployment
- Cloudflare Worker is deployed from `main` using `.github/workflows/deploy-worker.yml`.
- The workflow is manually triggered. First run/keep `deploy_production=false` for dry-run validation. A real Production deploy requires explicit user approval for that deployment and `deploy_production=true`.
- Never change the workflow to deploy automatically on every push unless the user explicitly approves that policy.
- GitHub Actions secrets are `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`. Never request their values in chat or expose them.
- Production Worker host: https://leisure-suit-juan.hilgerssidney.workers.dev
- Successful workflow status must be checked in GitHub Actions, including the actual Worker deploy step and published URL. A GitHub Pages run or Wrangler dry-run alone is not a Worker deployment.
- After deployment, smoke-test the relevant production routes and user-facing flow. Avoid unnecessary redeploys when a runtime feature already works.

### Cross-chat handoff
- These rules apply in all six project chats: Project HQ, Development, Scene Lab, Character Lab, NPC & Dialogue Bible, and Story & Gameplay.
- At the end of substantial work, update `docs/CHAT_HANDOFF.md`, `docs/PROJECT_MEMORY.md` and `docs/OPEN_TASKS.md` as appropriate, plus the relevant bible. Record commit IDs, tests, deployment evidence, user-confirmed behaviour and remaining work.
- Keep this operating procedure in sync. If a chat cannot access GitHub or Dropbox tools, it must say so and must not invent a commit, upload or deployment.


## Reusable Bóbi scene-placement rule — 19 Dec 2026

- User approved a reusable natural-language workflow: saying **“Bóbi loopt hier rond”** for a selected/discussed scene means Bóbi should be added to that scene as a roaming character, using the established Bóbi design and shared sprite/portrait assets.
- This is an explicit per-scene placement instruction, not a global instruction to put Bóbi in every scene automatically. Preserve already approved placements.
- Every placement requires a scene-appropriate spawn point, walkable roaming area/patrol destinations, obstacle avoidance, foot anchoring, perspective scaling and dynamic depth sorting against Juan and foreground layers. Bóbi must not obstruct Juan's navigation or hotspots, and the two characters must be able to pass one another.
- LOOK AT/TALK TO Bóbi must show the dedicated Bóbi portrait and Bóbi dialogue.
- Durable rule recorded in docs/PRODUCTION_RULEBOOK.md, section “Bóbi: reusable scene placement and roaming”, commit 20023de.
- **Implementation status:** Scene Lab currently has Bóbi's actor logic specifically gated to Scene 1 (scene===0). The reusable, data-driven scene actor/roaming integration has not yet been implemented for all scenes. Do not claim the natural-language workflow is technically available in every scene until that engine work is complete and tested.
- Next technical step: generalise Bóbi from the Scene 1-only actor to a reusable scene actor configuration in the scene data/registry, then add him only to scenes explicitly requested by the user. Test roaming, collisions, depth crossing and portrait/dialogue in each target scene.


## Reusable Bóbi actor foundation — 19 Dec 2026

- Scene definitions now support an optional `characters` array. The bedroom declares Bóbi's enabled state, spawn/facing, roaming parameters, canonical idle/walk/portrait paths and height scale in `data/scenes/scenes.js` (commit `bc6cd6b`).
- Scene Lab now resolves Bóbi from the active scene definition for roaming, rendering and hit-testing rather than hard-coding the bedroom scene index (commit `4d3c8bd`). A scene without an enabled Bóbi character does not render or activate him. Existing bedroom placement remains enabled; El Pirata remains unchanged until explicitly requested.
- This implements the reusable data-driven foundation, not automatic natural-language parsing inside the game. In project collaboration, the instruction “Bóbi loopt hier rond” means author an enabled Bóbi character config for the selected scene with appropriate spawn/roaming geometry. Do not add him to every scene by default.
- Deployment and browser QA for commits `bc6cd6b` and `4d3c8bd` are pending. Verify both GitHub Actions workflows and then test current bedroom; test another scene only after user requests Bóbi there.


## Nigel bedroom integration — 19 Dec 2026

- User approved Nigel in Juan's Bedroom together with Bóbi. User explicitly deferred El Pirata until tomorrow; do not add Nigel to El Pirata or change that scene.
- Nigel is defined in `data/scenes/scenes.js` as an enabled bedroom-only character with spawn (690,500), slower roaming and scale height 64. Commit `40b2aab`.
- `scene-lab.html` now loads Nigel idle/walk sprites and dedicated speaker portrait, updates his independent roaming actor, hit test, hotspot, LOOK/TALK dialogue and includes him in shared foot-Y depth sorting. Commit `0c461ce`.
- Asset package created as `Nigel-bedroom-assets-v1.zip` with canonical `assets/characters/nigel/` paths: idle frame, six walk frames, four talk frames and 225x145 speaker portrait. Assets were extracted from the approved Nigel & Bóbi stylesheet and portrait artwork. User still needs to import/apply the ZIP through Upload Manager before live actor/portrait can be verified.
- Nigel's personality: lazy, slightly effeminate in the original NPC notes, easily irritated, Bóbi's best friend. His ambient roaming is slower with longer pauses. LOOK/TALK use his own portrait.
- Deployment and browser QA are pending. El Pirata remains unchanged.


## Nigel bedroom scene completed — 19 Dec 2026

- User confirmed: “Ok scene completed”. Treat Nigel's placement in Juan's Bedroom as completed and user-approved.
- Nigel is 150% of the original configured size; both rendering and hit-test bounds use the same scaled dimensions. Normal canvas click selection now resolves Nigel before the static scene hotspots. Fix committed as `ad928ba`; GitHub Pages and Cloudflare Worker deployments both succeeded.
- User has uploaded/applied Nigel bedroom assets. Nigel and Bóbi coexist in Juan's Bedroom.
- Do not modify El Pirata; user explicitly deferred that scene until tomorrow.
- `docs/OPEN_TASKS.md` marks the bedroom scene complete. Future scene placements remain opt-in and should follow the reusable actor rule.

## Scene Lab authority migration — architecture checkpoint, 19 Dec 2026

User's explicit architecture decision: **Scene Lab is leidend.** Scene Lab is the authoritative scene editor and scene-definition source. The game runtime must consume the same scene data, not maintain a second manually-authored version.

### Current-main inventory
- Both `scene-lab.html` and `index.html` load `js/scene/scene-registry.js`, `js/scene/navigation.js` and `data/scenes/scenes.js`.
- The registry validates and stores scene definitions; navigation provides polygon-based A* paths.
- `data/scenes/scenes.js` currently contains two scene records, geometry, some actors, entry points, four bedroom object records, limited state asset paths and depth configuration.
- Scene Lab still owns a separate hardcoded array of bedroom/bar hotspots and interaction functions. It consumes shared scene data for navigation, depth and actor configurations, but not for all scene content.
- Game `index.html` independently owns its own hardcoded hotspot array and separate interaction/rendering logic. It uses the shared scene data only for a subset of navigation/depth behaviour.
- Thus the architecture decision is not yet implemented. No source code or deployment changed in this checkpoint.

### Migration contract
1. Extend the canonical scene schema to cover all scene-authored visual and interaction content: backgrounds/layers, object/hotspot geometry and priority, verbs/responses, visual state definitions/overlays, animations, walkable/obstacle geometry, depth, actor placements and approach points.
2. Scene Lab edits/previews/tests this canonical definition. Remove its duplicate hotspot/scene-content definitions only after data parity is achieved.
3. Game Runtime consumes the same canonical definitions. General game systems and player progression remain runtime-owned, but may not duplicate scene-authored content.
4. Keep player Game State separate from scene definitions. Scene Lab test state must be isolated from player saves.
5. Migrate SC01 Juan's Bedroom first. Keep El Pirata as a regression/compatibility scene.
6. Validate schema and interaction parity, then run automated checks and browser QA. Do not mark the scene production-ready until user visual approval.

Next implementation step: define and validate the expanded scene schema, then migrate Bedroom hotspots/states/interactions into it and switch Scene Lab to consume it before switching Game Runtime. Preserve existing source until parity is proven.

## Shared scene schema milestone — 19 Dec 2026

Implemented the first code slice of the Scene Lab authority migration on GitHub `main`.

- `data/scenes/scenes.js` now contains canonical `hotspots` for Bedroom (13) and El Pirata (12). Each record has a stable ID, display name, 960×540 bounds, authored LOOK text and supported verbs. Optional metadata covers approach points, sub-regions, state keys and action IDs.
- Existing `objects`, geometry, actors, depth and state definitions were retained for compatibility.
- `js/scene/scene-registry.js` now validates unique hotspot IDs, positive hotspot/region bounds, LOOK text, allowed verbs, finite approach points and state initial values/asset paths.
- Added `tests/scene-schema.test.mjs` for registration, scene coverage and invalid schema cases.
- Commits: data `33eda20b50e5d7098ec47147ed0d47573af50f53`; registry `7a3ea66e5b461940795a7dc64bebf4e2f54ece04`; tests `44d9be15afdb52be06115cce2c0c86a87ed46198`.
- GitHub read-back verified all three files. A local test run could not fetch the raw source because the runtime had no DNS/network access to GitHub. Tests are written but not yet executed.
- Not yet done: Scene Lab and Game Runtime still consume their old hardcoded hotspot arrays. No deployment or browser QA occurred.

Next: connect Scene Lab's hit-testing, hover labels, context-menu verb choices, approach points and LOOK responses to canonical scene data, while retaining the current actor-specific Bóbi/Nigel interactions. Then run tests and regression-check both scenes before migrating Game Runtime.



## Scene Lab canonical hotspot consumer — 19 Dec 2026

Implemented the first consumer migration on `main`:

- Removed the duplicate hardcoded static hotspot arrays from `scene-lab.html`; Bedroom and El Pirata hotspot lists now come from `LSJSceneData` through a compatibility adapter.
- Canonical bounds/regions drive hit-testing and hover labels. Canonical LOOK text, supported verbs and approach points feed the existing interaction pipeline and context menu.
- Kept the existing action outcomes through small ID-based adapters for the bedside drawer, bedroom/bar door transitions and barman dialogue. Bóbi/Nigel actor-specific hit testing and LOOK/TALK remain preserved.
- Removed all Scene Lab `localStorage`/`sessionStorage` access. Test/reset state is temporary in-memory state, separate from player saves. Hidden legacy save/load controls now report that player saves are unavailable.
- Added `tests/scene-lab-hotspot-consumer.test.mjs` and `.github/workflows/validate-scene-lab.yml` to check inline script syntax, canonical data consumption and save-storage isolation.
- Commits: `bbb3d39eb3800d12a2ba1bbd7bc2b06a2cef4273` (consumer migration), `d5cec0f996b9a4a91ce9403e0110f9b4bbb94100` (save isolation), `72d902258b4068bf885ab550255296075ab9cbcb` (cleanup), `c6fbf9ec613a0bf6615e50160907bd01aa474177` (test), `6dd8dc841181e60b9e804ab716e942b6e2be227f` (workflow), `f3d02cfe9ccd9ca807cec86237101cd6b9fb291a` (test assertion correction).
- GitHub read-back verified the source and test files. The new Actions workflow succeeded (run #2, `50546757861`); its `scene-lab-tests` job and validation step both completed successfully. No browser QA or production deployment has been performed.

Next: verify the CI run, correct any failures, then browser-test Scene Lab in Bedroom and El Pirata. After that migrate Game Runtime to the canonical hotspot data and run gameplay regression tests.

## World Map & Patinete Travel System — design checkpoint, 20 Dec 2026

User approved the following direction:
- The game world is Villena and El Morrón. Scooters are optional and explicitly placed per outdoor scene; not every outdoor scene automatically has one.
- Travel is possible only when Juan owns a valid Sergio ride card with credits remaining.
- Choosing USE PATINETE makes Juan walk to the scooter and play the mount animation first. Once he is standing on it in riding pose, a separate navigation window opens, presented as the scooter's own navigation system.
- The player selects an available, discovered/unlocked outdoor destination. Cancelling before confirming returns to the scene without consuming a credit.
- Confirming a destination closes the navigation window. Juan rides fully out of the source frame; only then does the destination scene load. He rides into the destination, brakes and dismounts using the reverse of the mount animation, then returns to normal idle/input.
- One credit is charged per completed journey. Sergio's card has 25 credits, received in exchange for one orange. With two or more credits, all otherwise valid unlocked outdoor destinations are available. With exactly one credit, only the designated location where Sergio issued the card is selectable. Completing that return ride empties the card; zero credits means no travel.
- This is a connected scene graph, not an open-world driving simulator or teleport menu.

Architecture contract:
- Scene Lab remains authoritative for local scooter object/hotspot/approach point, scene exits and arrival anchors.
- World Registry owns cross-scene location identity, map placement, route edges and optional travel metadata only.
- Travel Manager executes selection, transition and arrival. Player Game State owns current location and discovery/unlock progress. Scene Lab travel tests remain isolated from player saves.
- Do not invent destination names, roads, route graph, distances or travel times. Only Villena and El Morrón are confirmed world scope at this point.
- Detailed approved design is in `docs/WORLD_TRAVEL_SYSTEM.md`, commit `22442228dd7ef106d52fc334448fc5d891e46bd0`.

Design/documentation only: no feature implementation, scooter/travel animation assets, tests, browser QA or deployment occurred in this design checkpoint.

Next: inventory the actual canonical scene IDs and classify each as indoor/outdoor, then agree the initial location list and connections. Continue to honour the existing Scene Lab authority migration and its regression requirements.


## Scene Lab exit destination rule — 20 Dec 2026

User requirement: when authoring a scene in Scene Lab, the author must be able to specify exactly where each physical exit (door, gate, stairs, window, passage, etc.) leads. This includes selecting the destination world location/canonical scene and the target entry point in that scene. Directionality, exit type/travel mode, availability conditions and unavailable feedback are authored explicitly. Reverse links are not automatic. No destination may be inferred or defaulted. Indoor door connections are distinct from the outdoor scooter travel system. The existing prototype Bedroom → El Pirata transition is not approved world canon and must not be assumed as the intended connection. See docs/WORLD_TRAVEL_SYSTEM.md and docs/PRODUCTION_RULEBOOK.md section 16. Design requirement documented; no editor/code implementation yet.


## Scene inventory update — El Pirata outdoor classification, 20 Dec 2026

- User confirmed `el-pirata` is an **outdoor** location for the world/travel system.
- Place its electric rental scooter (*patinete eléctrico*) **at the terrace**. This must be authored in Scene Lab; it is not yet implemented as a scene object/hotspot.
- Current canonical scene inventory contains `bedroom` and `el-pirata`. Bedroom is now user-confirmed **indoor**. Its exit destination remains unassigned.
- This does not approve any route from Bedroom to El Pirata. The legacy transition adapter remains compatibility behavior only, not world canon.


## Scene inventory update — Bedroom indoor classification, 20 Dec 2026

- User confirmed `bedroom` (Villena bedroom) is an **indoor** location. No scooter is assigned there.
- Its physical exit destination and target entry point still need explicit authoring in Scene Lab. The destination may be another indoor or an outdoor location, but it has not yet been chosen.
- Do not infer Bedroom → El Pirata from the legacy prototype transition. It is not approved world canon.
- Inventory now confirmed: `bedroom` = indoor; `el-pirata` = outdoor with scooter at the terrace. Scooter presence is optional at other outdoor locations; walking exits can connect scenes via left/right scene edges.



## Bedroom exit source audit — 20 Dec 2026

- Current canonical source has one physical-exit candidate: `bedroom-door`, hotspot bounds x=845, y=35, width=115, height=335 on the right side of the Bedroom canvas.
- Scene Lab still contains a legacy USE adapter that switches to El Pirata at (120,510) when `flags.roomkey` is true. This is not approved world connectivity; do not carry it into the new World Registry or canonical exit destination.
- The Bedroom door object's anchor is `{x:40,y:350}` and its interaction points are near the left side, inconsistent with the right-side hotspot bounds. Reconcile against the actual artwork before using these values for exit geometry.
- Window and balcony shutters are interaction/state hotspots only, not defined as exits. No canonical exit record/destination/target entry binding exists yet.
- Bedroom destination remains unassigned. No code was changed during this audit.


## Scene Lab uploaded-asset routing fix — 20 Dec 2026

- User screenshot showed the Scene Lab UI and Exit Editor loading, but the Bedroom canvas remained on LOADING SCENE ART and the status panel reported windowClosed failed to load from assets/scenes/scene-01-bedroom/SC01_Window_Closed_Overlay.png.
- Root cause in current source: Scene Lab is hosted on GitHub Pages, while Upload Manager stores uploaded assets in Cloudflare KV behind the Worker /assets/* route. The Scene Lab assetUrl() helper incorrectly used relative GitHub Pages URLs, bypassing the Worker KV lookup.
- Fixed scene-lab.html so all Scene Lab image requests use the production Worker asset endpoint and a new cache-busting version token. Commits: 2e01f8d and b2c6f27 (path normalization).
- Added regression coverage to tests/scene-exit-editor.test.mjs. The first CI attempt exposed a malformed test assertion; it was corrected. Commits: 53c05a3, fca0c45 and 38267d1.
- Cleaned .github/workflows/validate-scene-lab.yml: removed duplicate paths/test invocation and included Exit Editor source/test files in push path filters. Commit: f579b0f.
- Pages deployment and validation for f579b0f were queued at handoff time. Earlier validation on b2c6f27 failed because of the malformed test assertion; do not report final validation as passed until run 50586741672 completes.
- No Worker code changed and no Worker deployment was triggered. Pages code now points to the existing Worker asset endpoint; live image delivery and browser rendering still require verification after Pages deployment.
- Next: confirm validation and Pages run 50586741781; open Scene Lab on Android with hard refresh; confirm Bedroom background, overlays, Juan/other actors and El Pirata render. If Worker asset endpoint returns missing assets, inspect KV listing and exact paths before re-uploading anything. Preserve existing uploaded files.
- Exit Editor is visible in the screenshot and its panel loads. It remains separate from actual runtime navigation; no exit destinations have been authored.

## Scene Lab exit draft save and project patch — 20 Dec 2026

- Scene Lab stores exit-authoring drafts separately per scene in the dedicated `lsj-scene-exit-drafts-v1` browser-local key. Drafts restore after reload in the same browser profile. This is authoring data only, not player Game State or canonical GitHub scene data.
- Added one-click **COPY PROJECT PATCH**. It copies a scene-scoped JSON patch to the clipboard. Paste that patch into this project chat for review and application to canonical GitHub scene data.
- **DOWNLOAD BACKUP** is the fallback if clipboard access is unavailable.
- Copy/export is not a GitHub publish. Canonical `data/scenes/scenes.js` changes only after review and a separate GitHub commit. Direct in-page publishing requires a separately authenticated GitHub integration; never expose credentials in client code.
- Browser-local drafts do not sync between devices or browser profiles. Worker-backed cross-device persistence is a separate future task requiring Worker deployment.
- Never infer exit destinations or reverse links.

## Scene Lab cloud draft sync — implementation staged, not deployed

- User approved proceeding with the next task: secure cloud persistence for Exit Editor drafts.
- Implementation adds per-scene Worker KV draft endpoints using the existing Upload Manager admin password, exact GitHub Pages origin allow-list, bounded JSON payloads and server-side validation. Browser holds the password in tab memory only.
- Cloud drafts are separate from player Game State and canonical scene definitions. The feature does not publish to GitHub; project patches remain explicitly reviewed and applied separately.
- Worker changes require a manual Production deployment through `.github/workflows/deploy-worker.yml` with `deploy_production=true`. Do not claim cloud sync is live until deployment and browser verification succeed.

## Scene Lab cloud draft sync — 20 Dec 2026

- User said “Go” to proceed with the next Exit Editor task: secure cloud persistence.
- Implemented in Worker `worker.js` and Scene Lab `js/scene/exit-editor.js` / `scene-lab.html`. Cloud drafts are keyed per canonical scene (`bedroom`, `el-pirata`) in the existing `ASSET_STORE` KV namespace under `scene-exit-draft:v1:`.
- API uses existing `ASSET_ADMIN_PASSWORD` authentication. Scene Lab sends it only in the request header; the password field is cleared after connection and the value is held in tab memory only. Browser-local drafts remain available and are not player saves.
- CORS allow-list is exact `https://hilgerssidney-bot.github.io` and scoped to the scene draft endpoint only. Worker validates scene IDs, payload size, unique exit IDs, 960×540 bounds and supported exit/travel/direction enums. No direct GitHub token is exposed to the browser.
- Local drafts are preserved if present; cloud drafts restore when no local draft exists for that scene. Cloud saves are debounced.
- Commits include Worker `f59d741`, editor `4f983cf`, UI `26cc89b`, tests `63c1ce4`, test syntax correction `1382609`, local/cloud conflict handling `667aae8`, CI path filter `12febcf`, password field cleanup `cc4d95d`, syntax fixes `2ebfdbd` and `be0f9f9`, CORS scope `09cc7c9`, and payload hardening `a5ef4d9`.
- GitHub Actions Scene Lab validation succeeded for commit `a5ef4d9` (run `50588971047`). Upload Manager validation including Wrangler Worker bundle dry-run was still in progress at handoff (`50588971050`). Pages deployment and Worker Production deployment must be verified separately.
- No Cloudflare Worker Production deployment has been run. The Worker workflow is manual-only; Production deploy requires explicit user approval with `deploy_production=true`.
- Direct in-page GitHub publishing is intentionally not implemented: no GitHub token is exposed to browser code. The current review path is COPY PROJECT PATCH into project chat, review the complete exit data, then commit the canonical scene change separately. A dedicated publish integration remains a separate task.

## Juan's home in Villena — scene inventory clarification, 2026-12-20

- User clarified that Juan's home scene group is in Villena, not El Morrón.
- It comprises three separate locations: existing Bedroom (indoor), planned Living Room (indoor) and planned Garden (outdoor).
- The phrase “3 binnenlocaties in Villena” means three locations within Villena / the home group; do not mark the garden as an indoor environment.
- Living Room and Garden are not yet canonical scene records. No IDs, assets, hotspots, exits, arrival anchors or connections have been authored.


## Scene 2 — Juan's Living Room added to Scene Lab — 20 Dec 2026

- User said “run het naar Scene Lab” after approving the Concept B living-room direction and specified that Bóbi and Nigel also roam in this room.
- Generated a clean background plate without baked-in interface elements, then prepared SC02 v02 at 960×540. The asset-only ZIP contains the base image, procedural first-pass bump/normal map, walkable mask, depth map, hotspot-ID map, annotated floorplan and JSON manifest.
- Dropbox upload completed and verified: `/Leisure Suit Juan/Deliverables/SC02_LivingRoom_assets_v02.zip`, 1,057,266 bytes. The earlier v01 package contains the first mockup with UI baked into the image; use v02 only.
- Added canonical `living-room` scene data with 13 hotspots, bathroom and garden door interaction points, authored polygons, an entry point and depth scaling. Both doors are hotspots only, not connected exits; destination scenes and entry anchors do not yet exist.
- Added Bóbi and Nigel to the Living Room's scene-specific actor configuration using their existing idle/walk sprite paths, separate spawn points and roaming settings. No sprite assets were replaced.
- Added Living Room to the Scene Lab scene selector, background loader and bump-map compositing. Updated the asset cache token and added informative USE responses for both doors.
- Regression tests now assert three registered scenes, Living Room maps, enabled roaming NPCs, walkable actor spawns and a route toward the garden doors.
- Commits: `a2653e22` (scene definition), `51499f3c` (Scene Lab), `8f52f7fb` (scene schema tests), `a5169ec9` (Nigel spawn), `ff898568` (asset cache and door feedback), `d1ec2e34` (navigation regression assertion).
- Scene Lab CI passed on run `50593066061`. Pages deployment run `50593066065` was in progress at last check. User import through Production Upload Manager is still required. Browser QA and visual approval are pending.
- Important technical limits: the bump/normal map is composited as an image, not sampled by a normal-lighting shader; walkable/depth/hotspot-ID PNG maps are not consumed by current runtime systems; the authored polygon geometry and hotspot rectangles currently drive behaviour.
- Next: confirm Pages deployment, import v02 ZIP in Production Upload Manager, then browser-test Juan/Bóbi/Nigel movement and the bathroom/garden door hotspots. Do not assign either door a destination until its destination scene and entry point are explicitly authored.


## Living Room gameplay additions — 20 Dec 2026

- Canonical hotspots added for the bowl of oranges and the small metal lockbox inside the bookcase cupboard. The orange supports PICK UP; the lockbox supports LOOK, OPEN and USE.
- Scene Lab PICK UP adds a single `Orange` inventory item (5 temporary test points). The lockbox remains locked and provides the father-related narrative clue. No unlock solution or contents are implemented yet.
- Changes are committed in `data/scenes/scenes.js` (`e2f2045`) and `scene-lab.html` (`cdfd0df`). CI/browser QA status must be checked separately.


## New NPC: MariCarmen — 20 Dec 2026

- User introduced MariCarmen as a new NPC. Record as NPC-004 in `docs/NPC_BIBLE.md`.
- Dutch woman, age 45, petite, blonde. Juan's friend with benefits.
- Two visual states: bikini while working in the garden; glamorous outfit for a night out. Preserve recognisable identity between states; keep presentation non-explicit.
- Personality, dialogue, exact garden scene placement, puzzle/gameplay role and detailed outfit design remain unspecified. Do not invent these details.
- Character brief recorded in NPC Bible and continuity rules in Production Rulebook. Visual character sheet and sprite production have not yet started and require user approval.


## MariCarmen visual sheet draft — 20 Dec 2026

- Generated the first MariCarmen character-sheet concept in VGA-style pixel art. Image file: `/mnt/data/a_detailed_pixel_art_character_sprite_sheet_for_m.png` (conversation-generated attachment).
- Sheet depicts adult Dutch blonde woman, 45, petite, with garden bikini and glamorous night-out states; portrait expressions, turnaround, and example idle/talk/walk poses.
- This is a visual concept sheet only, not production-ready sprite assets. Await user review/approval before extracting or generating final transparent frames. Then create consistent frame sizes, test silhouette readability at scene scale, and build runtime asset package.
- `docs/NPC_BIBLE.md` updated to record this draft and its approval gate.

## Living Room revised artwork and scene geometry — 20 Dec 2026

- User confirmed the revised Living Room asset package was uploaded/imported. Package actually generated as SC02_LivingRoom_assets_v04.zip with seven PNG files; an earlier assistant message called it v05 by mistake. Do not repeat v05.
- Current canonical scene data has been aligned to the new artwork: full red sofa; no coffee table, separate armchair or sideboard; open bookcase cupboard with father's lockbox; orange bowl; visible left wooden door back to Bedroom; garden French doors.
- Removed obsolete coffee-table/armchair/sideboard hotspots and collision polygons. Moved Juan entry and Bóbi/Nigel spawns to the open right-hand floor area. Added a narrow authored corridor behind the sofa and a Bedroom-door approach.
- Bedroom door and garden doors remain local hotspots only; no exit destinations/arrival anchors have been bound.
- Cabinet is recorded as initially open. The supplied cabinet overlay is not a complete closed/open replacement pair; do not claim a working close animation.
- Commits: 4bdcde9 (scene data), a89282f (schema regression assertions).
- CI status and browser navigation/visual QA are pending. Do not claim production code deployment or visual approval.
- Next: check Scene Lab validation run; then hard-refresh Production Scene Lab, inspect the imported background and walk Juan from the entry around the sofa toward the Bedroom door and garden doors. Adjust geometry only from observed QA.

- Verification update: Scene Lab CI run 50595206634 passed; GitHub Pages deployment run 50595206613 passed for the revised source. This does not verify live browser visuals, Cloudflare asset presence or production runtime movement. User browser QA is still required.


## MariCarmen — master approved and full production authorized — 20 Dec 2026

- User approved revised character sheet v02, specifically the glamorous night-out outfit with sheer pantyhose. The garden bikini state remains unchanged.
- Master reference saved and verified in Dropbox: `/Leisure Suit Juan/Deliverables/MariCarmen_NPC-004_Character-Sheet_v02.png` (2,521,184 bytes; 1536×1024 PNG).
- User explicitly authorized full-resolution production: complete applicable asset set including transparent individual poses/frames, directional walk cycles, idle, talk, facial expression portraits and relevant interactions, across both approved outfit states.
- Design status: approved; full production authorized. Do not call assets complete or game-ready until all individual files, dimensions, alpha, frame alignment, previews and manifest have passed QA. Game integration and in-game approval remain separate.
- MariCarmen-specific wardrobe rule: sheer pantyhose are part of the glamour/night-out outfit; keep the garden bikini state as approved on master sheet v02.
- Production must follow `docs/NPC_ASSET_PRODUCTION_STANDARD.md`; inspect actual Juan assets and renderer before locking canvases. No unrelated scene/code changes authorized.

## Living Room bookcase cupboard open/close animation — 20 Dec 2026

- Implemented a 220 ms smooth crossfade between the base artwork's open cupboard and a transparent closed-cupboard overlay. LOOK reports open/closed state; OPEN and CLOSE toggle it; Scene Lab reset returns it to open.
- The closed overlay hides the father's lockbox while the doors are shut. This is a state crossfade, not a frame-by-frame hinge swing animation.
- Dropbox asset ZIP `SC02_Bookcase_Cabinet_Animation_v01.zip` uploaded and verified in `/Leisure Suit Juan/Deliverables/` (49,646 bytes). User import/apply through Production Upload Manager remains required before runtime image requests resolve.
- Commits: `a41176a` scene data; `2cdbea3` Scene Lab renderer; `8b4c7c2` schema tests; `0842af4` Scene Lab tests.
- CI and Pages deployment pending verification. Browser QA pending after asset import.


## Living Room Juan spawn correction — 20 Dec 2026

- User reported Juan did not move and appeared standing on the sofa in Production Scene Lab.
- Source audit found `resetLabScene()` hard-coded the Living Room start to `(500,505)`, inside the sofa obstacle polygon (`x=175..610`, `y=395..540`). This placed Juan inside a blocked region, preventing normal pathfinding.
- Fixed Scene Lab reset to read the first canonical `entryPoints` record for the active scene, including its facing direction. The Living Room entry point is `(690,500)`, on the open floor to the right of the sofa.
- Added regression checks that the Living Room entry point is walkable and that Scene Lab reset uses the canonical entry point rather than a scene-specific hard-coded coordinate.
- Commits: Scene Lab `d3ecdd3`; schema test and consumer test commits recorded in GitHub history after this handoff update.
- Automated validation and Pages deployment must be checked. Then hard-refresh Production Scene Lab, reset Living Room, and verify Juan starts on the floor and can walk to both the Bedroom door approach and garden-door approach. No browser QA or user visual approval is claimed yet.


## Living Room Juan scale calibration — 20 Dec 2026

- User approved Juan's corrected Living Room start position and requested Juan be reduced to 90% size for this scene only.
- Added `depth.actorScaleMultiplier: 0.90` to the canonical Living Room scene. Scene Lab applies this multiplier to Juan's existing depth-based scale; Bedroom and El Pirata retain their existing scale. Bóbi and Nigel are unchanged.
- Added a schema regression assertion for the Living Room multiplier and bumped the Scene Lab asset cache token.
- Commits: scene data `ba36ec9`, Scene Lab renderer `82c86a8`, test and cache-token commits follow in GitHub history.
- CI and Production Pages deployment must be verified. User visual check remains required to confirm the new apparent size in the actual scene.


## Scene Lab character scale controls — 20 Dec 2026

- Added a Character Scale panel to Scene Lab with separate 50–150% sliders for Juan and all NPCs in the selected scene, in 5% increments.
- Changes apply immediately to the active scene. Juan scale uses `depth.actorScaleMultiplier`; NPC scale uses `depth.npcScaleMultiplier` and applies to Bóbi and Nigel rendering and hit areas.
- Current Living Room Juan scale remains 90%; NPC scale defaults to 100%. Other scenes default to 100% unless authored otherwise.
- `COPY SCALE PATCH` copies the selected scene's two scale values as JSON for promotion into canonical `data/scenes/scenes.js`. Slider changes are session-only until that patch is committed to source; they do not silently alter player saves or canonical GitHub data.
- Tests cover presence of the editor controls and scene NPC scale defaults. Production deployment and visual QA remain pending.


## Living Room cloud draft connection fix — 20 Dec 2026

- User reported `Unknown scene` when connecting Scene Lab cloud drafts from Juan's Living Room.
- Root cause in `worker.js`: both the scene-draft route allowlist and PUT draft validation only accepted `bedroom` and `el-pirata`. The Living Room editor correctly requested `/__updates/api/scenes/living-room`, but the Worker rejected it before storage access.
- Added `living-room` to the route allowlist and to the destination-scene validation allowlist. Existing KV key namespace remains per scene (`scene-exit-draft:v1:<sceneId>`), so Living Room drafts are stored separately.
- The first validation run exposed that the route allowlist was updated but the destination validator still used a single-quoted list. Corrected that second allowlist as well in commit `9124b1d`.
- Added regression assertions for both allowlists in `tests/scene-exit-editor.test.mjs`.
- Worker commit `ddb37d9`; test commit `2e384dc`. Production Worker deployment and a live authenticated GET/PUT check are still required before calling this fixed in production.


## Central Scene Bible and dynamic cloud scene registry — 20 Dec 2026

- Added machine-readable catalog `data/scenes/scene-bible.json` and human-readable `docs/SCENE_BIBLE.md`.
- Active scene catalog currently lists Bedroom, El Pirata and Living Room. Scene Lab now builds its scene selector from the catalog, intersected with fully authored definitions in `data/scenes/scenes.js`; it preserves canonical scene-data ordering so hotspot arrays remain aligned.
- Cloudflare Worker now reads the same catalog through the static asset binding for scene draft GET/PUT validation and destination-scene validation. Removed hard-coded scene allowlists. Missing catalog returns a service-unavailable error rather than accepting an unverified ID.
- Existing per-scene KV namespace `scene-exit-draft:v1:<sceneId>` is unchanged, so existing draft keys are preserved.
- New scene procedure: add an active entry to `scene-bible.json` and a complete canonical scene definition to `data/scenes/scenes.js`. No Worker allowlist edit is needed. The catalog does not invent exits or approve world connectivity.
- Commits: catalog `7f956c3`, Worker `1216d41`, Scene Lab selector `8f5a258` and ordering correction `92ce050`, cloud regression tests `f5bf36d`, Scene Bible docs `3799238`.
- Remaining verification: automated CI, production Worker deployment, and live cloud GET/PUT checks against all three active scene IDs.


## MariCarmen production — first animation batch — 20 Dec 2026

- User said GO for full production. Master design v02 remains approved; garden bikini and glamour outfit are the two canonical appearance states. Pantyhose are part of the glamour look only.
- Inspected current GitHub Juan asset assets/juan-idle-front.png: 360×540 PNG. Used this as the registered full-body canvas reference for the first MariCarmen batch; do not assume this proves every renderer path uses this source.
- Generated an 8-frame glamour walk-right source strip, separated into eight individual PNG frames. Removed the generated checkerboard background and verified each PNG is RGBA, 360×540, with non-empty alpha bounds. Common foot baseline y=530.
- Created 8 mirrored walk-left PNGs from the right-facing sequence. This is a technical mirrored fallback, not an independently authored left-facing animation; clutch/handedness should be reviewed before final approval.
- Created 180 ms looping preview GIFs, contact sheet and assets/characters/maricarmen/manifest.json recording completed and pending categories.
- Asset-only ZIP: MariCarmen_NPC-004_Production_Part01_GlamourWalk.zip; uploaded and verified at /Leisure Suit Juan/Deliverables/MariCarmen_NPC-004_Production_Part01_GlamourWalk.zip (2,005,832 bytes).
- Batch status: technically packaged; not yet imported through Upload Manager or visually approved in game. Full NPC package remains in progress. Pending: garden walk, directional views, both outfit idle/talk cycles, individual expressions and speaker portraits, turnarounds, interaction poses, runtime integration and QA.


## Scene lifecycle: planned, draft and active — 20 Dec 2026

- Scene Bible entries now use four statuses: `planned` (catalogue only), `draft` (Scene Lab authoring), `active` (eligible playable scene and exit destination), and `archived` (hidden/blocked).
- Scene Lab lists only `draft` and `active` entries that also have a full canonical definition in `data/scenes/scenes.js`. A catalog entry alone does not fabricate a scene definition.
- Draft scenes without final artwork can point their background at `assets/scenes/scene-draft-placeholder.svg`. They still require valid geometry, walkable area and an entry point.
- Worker cloud drafts are allowed for draft/active scenes. Exit destinations must be active. Planned and archived IDs cannot be used for cloud authoring.
- Important limitation: changing a scene to `active` in the catalog is currently a GitHub catalog edit, not yet a one-click Publish action inside Scene Lab. Automated publish workflow remains open.
- Commits: Worker status handling `862a7cb`, placeholder art `4f902ac`, Worker authoring guard `3087b65`, Scene Lab filter `07343c9`, tests `756ddee`.


## MariCarmen production — Part 02 gardening action — 20 Dec 2026

- Created 10 fixed-cell RGBA PNG frames (307×512) from a two-row watering/gardening sequence, 180 ms loop preview, contact sheet and manifest.
- The current frames include both MariCarmen and the flower bush in each cell. Treat as a combined scene-action animation reference; split the character and scene prop into independent layers before production runtime integration.
- ZIP uploaded and verified: /Leisure Suit Juan/Deliverables/MariCarmen_NPC-004_Production_Part02_Gardening.zip (2,294,156 bytes).
- Not imported or tested in-game. Preserve this status; further QA needed for alpha edges, frame registration and separation of reusable scene props.


## MariCarmen water-pour timing — 20 Dec 2026

- Scene Lab now holds gardening frame 06, the clearest sustained water-pour moment in the approved ten-frame sequence, for 5 seconds; all other frames retain the 180 ms cadence.
- Added a source regression assertion for the five-second hold.
- Commit: `b6979fa95562a9c1bfbaf50dff182b9fe09e9832`; test update: `a76330dff1050abed7c5618fe7f9f6cb36bd700d1`.
- User confirmed Garden blockout ZIP import through Production Upload Manager. `data/scenes/scenes.js` now points to `assets/scenes/scene-03-juans-garden/SC03_Juans_Garden_Base.png` (commit `311607e1bf585e9cdd2c0ae0befbdb23e2126aa0`). Scene schema regression now asserts this exact asset path (commit `45ae6b66cfe8d74c392de182ef0ff8aa77bda8b5`).


## Garden blockout background connected — 20 Dec 2026

- User confirmed the Garden blockout ZIP was imported through Production Upload Manager.
- Canonical Garden background now uses `assets/scenes/scene-03-juans-garden/SC03_Juans_Garden_Base.png`.
- Scene Bible updated to reflect imported status. Automated schema assertion updated to require the exact asset path.
- Browser verification of the deployed Scene Lab image request and visual alignment remains outstanding.


## MariCarmen facial expression integration (20 December 2026)
- Added three expression portrait asset paths for Scene Lab: `assets/characters/maricarmen/portraits/maricarmen-look.png`, `maricarmen-talk.png`, and `maricarmen-return.png`.
- Scene Lab now selects the LOOK portrait on LOOK, TALK portrait during the conversation, and return portrait is prepared for the gardening state; Juan's speaker portrait returns when the interaction ends.
- Code commit: `a6d00f9eddef21e525f807cf0e221df42bad341e`.
- Facial PNGs are packaged in `MariCarmen_NPC-004_Facial_Expressions_ASSETS_NO_JSON.zip`; the package still needs importing through Production Upload Manager before browser QA. Do not mark the feature live or tested until import and mobile/desktop checks pass.


## MariCarmen TALK placeholder greeting (20 December 2026)
- User confirmed full dialogue content will be designed later in a dedicated Interaction Lab.
- For Scene Lab testing only, TALK now pauses the gardening animation, selects MariCarmen's TALK portrait, and displays the temporary greeting: “Hola, Juan! Even een pauze van het tuinieren.” with an End conversation control.
- This is explicitly a temporary test interaction, not approved story dialogue. Do not expand it into dialogue branches or canon until the Interaction Lab work.
- Regression assertions added for the greeting.
- Code commit: `25eede973b4c7ac88e3d022bff4ee2c0bf7b4117`; test commit: `7dc47db7e3cbbbc06d0e4dc75071d217e1c66e20`.
- Await CI and GitHub Pages deployment, then browser QA.


## MariCarmen door outfit-change test sequence (20 December 2026)
- Updated the temporary TALK test choice: MariCarmen now walks left in her bikini toward the house door and disappears at the doorway.
- She remains off-screen for exactly four seconds, then reappears at that doorway in her glamour outfit and walks right toward Juan.
- At the end she remains in glamour state; the gardening/watering loop does not resume and she does not change back to bikini. Scene reset restores the initial gardening state for another test.
- The glamour walk's first right-facing frame is currently held as a temporary idle pose because no dedicated glamour idle asset has been approved/imported yet.
- Scene Lab and regression test commits: `45de9c341cddf28931be19e4be251d5c3a63b150`, `cf005102658faa4a8781e24defc02590a9f748ef`.
- Browser QA and CI/deployment verification still required before calling this tested/live.


## MariCarmen glamour return asset path correction — 20 Dec 2026
- User reported that MariCarmen walked away in the bikini but did not reappear after the four-second doorway pause.
- Compared the current Scene Lab loader against the established walk-pack folder/file convention. The glamour loader requested a non-existent prefixed filename (maricarmen-glamour-walk-...) instead of the packaged frame filename (walk-01.png through walk-08.png) in the directional folders. The phase logic was already advancing, but the glamour frames could not load, leaving the return invisible.
- Corrected the glamour loader to use assets/characters/maricarmen/walk/<direction>/walk-01.png through walk-08.png. Also corrected the toolbar test trigger to start the same bikini-to-door phase as the TALK-menu test.
- Added regression assertions for the canonical glamour frame path and shared test phase.
- Commits: Scene Lab cf2af62964efce22b0d55ec0154001a22297a67f; regression test 7aec80f931d6e30b677e53325d5ef4f7a67dbcb6.
- Automated validation and Pages deployment, followed by browser QA of the full 4-second wait and return-to-Juan sequence, are still required. Do not mark the user-visible fix complete until those checks pass.


## Interaction Manager: event-triggered responses (future requirement) — 20 Dec 2026
- User requests that the future Interaction Manager allow a dialogue/interact response to be triggered by a named game event, not only directly by a hotspot, verb, or player action.
- Example event: `maricarmen_walkoff` (MariCarmen completes the walk-off/outfit-change sequence). A response could be linked to this event and triggered when it fires.
- Design generically: support reusable named events and event-to-response bindings so more characters, scenes, animations, puzzle states, and gameplay events can trigger appropriate interaction responses later.
- Keep event production and response content separate: game/runtime emits an event; Interaction Manager listens for configured event IDs and selects the linked response. Consider one-shot/repeat behavior, conditions, and priority when the Interaction Manager is designed, but do not implement or invent these semantics yet.
- Status: requirement noted for future Interaction Manager / Interaction Lab design. No implementation authorized or started.


## MariCarmen glamour return asset-path correction — 20 Dec 2026

- User reported that MariCarmen still did not reappear after the bikini walk-off and four-second hidden interval.
- Re-inspected the actual imported source ZIP `MariCarmen_NPC-004_Production_Part01_GlamourWalk_NO_JSON.zip`. Its eight glamour frames are named `maricarmen-glamour-walk-right-01.png` through `-08.png` and corresponding `left` files. The earlier code incorrectly requested generic `walk-01.png` filenames, so the glamour frames could not load. The ZIP paths are the authoritative filenames.
- Corrected the Scene Lab loader to request the exact prefixed filenames in both directions and bumped the asset cache token. Bikini paths and choreography remain unchanged.
- Added regression coverage for the exact canonical glamour filename pattern and cache token.
- Code commit: `faf5f88e3b2155900fa5af207dcfe9581fd615db`; regression-test commit: `ca9b0821cbae72b2871b8ea384a208fac7c1752a`.
- This fixes the confirmed filename mismatch in source. Still required: CI validation, Pages deployment, then user browser QA of the complete bikini-to-door, four-second hidden wait, glamour return and walk-to-Juan sequence.


## MariCarmen glamour return path follow-up — 20 Dec 2026

- User reports that MariCarmen still does not walk back into view after the previous deployment.
- Revisited the canonical asset manifest recorded for the imported glamour ZIP: directional folders contain generic `walk-01.png` through `walk-08.png`. The prefixed filename assumption in the previous correction was incorrect and has been reverted.
- Scene Lab now requests `assets/characters/maricarmen/walk/<direction>/walk-01.png` through `walk-08.png`, with cache token `20261220-maricarmen-glamour-path-correction-v3`. Bikini paths and the 4-second choreography are unchanged.
- Code commit: `c7cb2dc67a9581608fd7f0d29188dfb39ef75140`; regression-test commit: `79ab8c0554f140192fedc2529e56b0bbb94d7f07`.
- Previous prefixed-name test commit `ca9b0821...` passed, but validated the wrong filename assumption. The current generic-name correction is the intended canonical path based on the recorded ZIP manifest; fresh CI and deployment must complete before asking for another browser test.


## MariCarmen glamour walk filename correction — 20 Dec 2026

- Browser QA still failed after the generic walk-01.png correction. Reopened the original local production ZIP MariCarmen_NPC-004_Production_Part01_GlamourWalk_NO_JSON.zip and inspected its actual archive entries.
- Confirmed the real filenames are maricarmen-glamour-walk-right-01.png through -08.png in assets/characters/maricarmen/walk/right/, and maricarmen-glamour-walk-left-01.png through -08.png in the matching left/ folder. The generic filenames documented in the previous handoff were incorrect.
- Correct Scene Lab loader must construct assets/characters/maricarmen/walk/<direction>/maricarmen-glamour-walk-<direction>-<NN>.png. Bikini walk paths remain .../walk/bikini/<direction>/walk-<NN>.png.
- Updated regression assertion and cache token to 20261220-maricarmen-glamour-filename-fix-v4.
- This is a Scene Lab asset-loader correction only. Await CI and Pages deployment before asking for another browser test. Then verify glamour frames visibly load; do not infer Cloudflare asset availability from code deployment.


## MariCarmen glamour return frame fallback — 20 Dec 2026

- User confirmed the bikini walk-off works, but the glamour return animation is invisible in Scene Lab; user recalls the glamour walk visibly working in the first Scene Lab version.
- Compared the first visible implementation (commit 7a4e3551d12a614e343ac82e22b1a441831004d5) with current main. The first implementation displayed the verified glamour LEFT frame sequence during its return leg. Current choreography moves MariCarmen right from the doorway toward Juan and had switched to the RIGHT asset folder.
- To reuse the frame set known to have rendered in Scene Lab while preserving rightward movement, current return phase now draws the verified LEFT glamour frames with a horizontal canvas flip. Bikini walk-off, 4-second hidden interval, return path, and persistent glamour state are unchanged. Cache token: 20261220-maricarmen-glamour-left-frame-return-v5.
- Code commit: 3715b97e3fe8b52871d6bf6f19092130e9315711. Workflow run lookup immediately after commit returned no runs; deployment and browser QA are not yet confirmed. Do not call this fixed/live until CI/deployment succeeds and the user verifies the Scene Lab.


## MariCarmen glamour idle anchor fix — 20 Dec 2026

- User tested the Scene Manager and reported MariCarmen disappears when she reaches Juan; she must remain visible in an idle pose.
- Root cause in Scene Lab draw code: after walkPreview was cleared, the draw path reset the actor x-coordinate to MARICARMEN_X (gardening start position) and selected the RIGHT glamour idle frame, despite the return animation using the known-visible LEFT frame set. This could place her away from the arrival point and select an unavailable frame.
- Updated glamour idle to use the same known-visible LEFT glamour frame 01, horizontally flipped, and retain maricarmen.walkX as the idle anchor after the return. Bikini walk-off and 4-second hidden interval remain unchanged. Cache token: 20261220-maricarmen-glamour-idle-anchor-v6.
- Code commit: 8e7e191cae5805ecbe0a832d4d1956b72a99d566. CI/deployment and browser verification pending; do not mark complete until user confirms she stays visible beside Juan.


## Outside Juan's Garden — scene scaffold — 20 Dec 2026

- User confirmed SC04 background package imported through Production Upload Manager: `SC04_Outside_Juans_Garden_assets_v03.zip`.
- Canonical scene ID: `outside-juans-garden`; user-approved for production on 2026-12-20 and included in the approved outdoor destination pool. Scene-level approval does not yet author its gate route, patinete route edge or travel anchors.
- Scene Lab scene definition added with 960×540 background, street walk plane, gate/Sergio/patinete interaction targets and an arrival anchor from the garden.
- Sergio and Juan character sprite paths are not wired yet. Sergio's approved Library stylesheet remains the visual source; Juan remains the player character.
- Patinete is a separate future sprite/animation, not part of the background.
- Sergio has no rental signage or kiosk. The player discovers the rental business through optional TALK dialogue and follow-up questions.
- Gate is reconstructed from the Scene Lab screenshot, not yet pixel-identical. Garden-to-street exit remains unconnected until both sides are visually and geometrically verified.


## MariCarmen separate glamour idle endpoint — 20 Dec 2026
- Added a dedicated front-facing glamour idle image loader at `assets/characters/maricarmen/idle/maricarmen-glamour-idle-front.png` in Scene Lab.
- The existing eight-frame glamour walk remains unchanged. Once the return walk completes, Scene Lab now holds the separate front-facing idle image at the arrival position; it is not inserted into or looped with the walk frames.
- Scene Lab source commit: `fdbf44efbfc1e76d83d4ac38560762b37b556da9`.
- The idle PNG has been prepared as a separate transparent asset ZIP for import through Production Upload Manager. It is not yet imported into Cloudflare KV or runtime-verified. After import, verify the walk-to-idle transition in Scene Lab and check foot anchoring/scale.


## Sergio sprites — handoff 20 Dec 2026

- Asset ZIP: `Sergio_NPC_Assets_v01.zip`, Dropbox `/Leisure Suit Juan/Deliverables/`, verified present (1,168,040 bytes).
- Contains exactly 13 PNGs, no TXT/README: 6 walk, 3 idle, 4 talk frames under `assets/characters/sergio/`.
- Production Upload Manager import required before sprites can render.
- Scene definition references idle, walkFrames and talkFrames. Juan remains the player character; Sergio is a stationary NPC.
- First-pass extraction from generated sprite sheet; production QA still required for transparent edges, baseline, scale and animation timing.


## Sergio behavior handoff — 20 Dec 2026

Approved behavior:
1. Three idle poses cycle with varied pauses while Sergio is waiting.
2. Four talk frames play while Juan is conversing with him.
3. Immediately after the card is successfully handed over, fire Interaction Manager event `SERGIO_WALKOFF`.
4. Sergio walks right with his six walk frames and exits fully beyond the scene edge, then remains absent.
5. Sergio returns only when Juan has consumed the final ride/credit and returns to the designated card-issuing location.

Implementation note: the current production `index.html` runtime is still a legacy two-scene loop (Bedroom and El Pirata); it does not yet contain the Interaction Manager or the world-travel/credit runtime. The scene registry contains the draft Outside Juan's Garden definition, but that alone does not make the scene playable. Implement this behavior against the real manager/travel state when that architecture is built. Do not simulate it with a timer.


## Sergio scene scale — 20 Dec 2026
- Set the Outside Juan's Garden scene NPC scale multiplier to `1.8` (180%). Sergio is currently the only NPC in this scene, so this sets his Scene Lab scale to 180% while preserving his authored base height of 190.
- Applied directly to canonical `data/scenes/scenes.js`; no manual scale patch is needed.


## Outside Juan's Garden production approval — 20 Dec 2026

- User explicitly confirmed the scene is fully acceptable and may go into production.
- Treat `outside-juans-garden` as production-approved and include it in the approved outdoor destination pool for world-map planning.
- Do not treat this as route implementation: garden-gate connection, explicit route edges, scooter departure/arrival trajectories and target entry anchors remain to be authored. Preserve the existing scene and do not rebuild it unnecessarily.


## Patinete travel screen direction — 20 Dec 2026

- Universal rule confirmed: Juan always rides left to exit the source frame.
- At every destination he always rides in from the left edge, moving into the scene.
- Scene-specific arrival/braking/dismount/standing anchors remain authored per destination; the entry/exit side is not configurable per scene.
- This does not change ordinary walking exits or Sergio's independent NPC walk-off sequence.


## Patinete direction contract implementation — 20 Dec 2026

- Added and loaded the shared `js/scene/patinete-travel.js` contract. It exposes universal left-edge departure/arrival metadata and a travel-plan builder that validates a destination-local arrival anchor.
- Added regression tests and wired them into the Scene Lab GitHub Actions validation workflow.
- This does not implement a playable scooter journey. Mount/dismount animation, mounted navigation UI, Travel Manager, credit handling, scene transition choreography and authored route edges remain outstanding.


## Scene connection validation foundation — 20 Dec 2026

- Rechecked the latest `main` source before continuing the patinete work. Canonical scene definitions still have empty `exits` arrays; the legacy Bedroom-to-El Pirata adapter is not approved world connectivity.
- Added `SceneRegistry.validateConnections()` to verify that each authored exit points to a registered destination scene and an entry-point ID actually authored by that destination.
- The validator is deliberately non-authoring: it never creates exits, destinations or reverse links.
- Added `tests/scene-connection-validation.test.mjs` and wired it into Scene Lab CI, including push path filters.
- Deployment run `50619839882` completed successfully (GitHub Pages). No Cloudflare production deployment was performed.
- Not yet verified: CI result for the new connection-validation commit series. Do not mark the tests as passed until the latest workflow run is checked.
- Next: verify CI, then continue only with explicit user-approved route/entry authoring. Do not invent a Bedroom destination, route graph or Sergio return location.


## Dynamic World Registry foundation — 20 Dec 2026

- User clarified the destination list must remain editable as new scenes are invented. The design is a dynamic data-driven catalogue, not a hard-coded five-scene list.
- Added `js/scene/world-registry.js`: dynamic location registration, explicit location-to-scene references, authored directed connections, target entry-point validation, discovery/story-flag filtering and ride-credit filtering including Sergio's reserved final return ride.
- Added `tests/world-registry.test.mjs`; wired it into Scene Lab CI.
- Added the World Registry script to `index.html`. While doing so, corrected malformed adjacent script tags around `js/scene/navigation.js` and `js/scene/patinete-travel.js` so each external module loads as a separate script.
- No current scene definitions, exits, destinations, map coordinates or route edges were changed. No World Registry location data has yet been populated.
- This is not a playable travel feature: no mounted navigation UI, Travel Manager transition sequence, card inventory integration, mount/dismount animation or save-state integration exists yet.
- Verified: Scene Lab CI run 50620476048 (run #140) completed successfully, including World Registry and existing scene/patinete tests. The preceding run #138 exposed one remaining cross-realm assertion; it was corrected before run #140.
- GitHub Pages deploy run 50620476101 was cancelled during subsequent commits. No Cloudflare production deployment has been performed.


## Travel Manager foundation — 20 Dec 2026

- Added js/scene/travel-manager.js, a scene-agnostic travel state machine using World Registry for dynamic destination availability and Scene Registry for the authored target entry point.
- Lifecycle: approaching-scooter → selecting-destination → confirmed → departing → in-transit → dismounting → idle. Cancel is allowed before destination confirmation only.
- Requires an outdoor source with explicitly authored scooter access and a valid ride card with positive integer credits. Applies discovery/story filtering and reserved final-return rule through World Registry. Builds the shared left-edge departure/arrival plan.
- Credit is deducted only when the caller signals completed dismount. Cancelled selection consumes no credit. The manager does not animate actors, switch scenes, persist card state or render UI; those are integration responsibilities.
- Added tests/travel-manager.test.mjs and loaded the module from index.html. Run #141 (50620710784) passed, but a post-run workflow audit found that its test command omitted the new Travel Manager test. The push path filters and command are corrected in commit 9f73653337aea84e7f151122e21e8a0739478811; the first full run #142 (50620812097) exposed two cross-realm array assertions in the new test. These were corrected; full Scene Lab CI run #143 (50620895826), job 156198066146, completed successfully.
- The playable game code still uses a legacy Bedroom/El Pirata two-scene adapter. The manager is loaded but is not wired into the old interaction loop. Patinete travel is not playable.
- Corrected the CI workflow push path filter to include world-registry.js and world-registry.test.mjs.
- Next: build a reusable illustrated mounted navigation selector, then connect it to the manager and future canonical runtime. Do not author location records/routes or invent Sergio's return location.


## Mounted patinete navigation UI — 20 Dec 2026

- Added `js/scene/patinete-navigation.js` and `assets/css/patinete-navigation.css`. The reusable `MountedNavigation` component is loaded from `index.html`.
- It accepts a source location, dynamically supplied destination records and optional remaining ride count. It has no fixed destinations list.
- Only authored normalized map coordinates (`x/y` from 0–100) become map markers. Missing/invalid/out-of-range coordinates leave a destination in the selectable text list rather than inventing a position.
- Includes marker/list selection, confirm, cancel and Escape cancellation. Confirm callback returns the selected destination ID; Travel Manager must still validate it.
- Added `tests/patinete-navigation.test.mjs`; wired it into Scene Lab CI and push filters. Run #146 (`50621189179`), job `156198998079`, passed: 47 tests, 47 passed, 0 failed.
- This is a reusable interface foundation, not a playable travel flow. The UI is loaded but not yet opened by the legacy runtime; no location records/routes, mount/ride/dismount animation or player inventory/save integration has been added.
- Next: verify CI, then integrate the UI and Travel Manager with a canonical playable runtime and authored actor animations. Do not invent map coordinates or routes.


## Canonical runtime hotspot geometry — 20 Dec 2026

- Added `js/scene/runtime-hotspot-adapter.js` to bridge the legacy Bedroom/El Pirata interaction handlers to canonical Scene Registry hotspot geometry.
- Explicit ID mappings now use canonical geometry and LOOK text for Bedroom: Bedside table, Bedroom door, Window, Dresser; El Pirata: Barman, Bar door, Menu board, Counter.
- Legacy-only decorative targets remain available with their existing rectangles and behavior. Existing custom `use()` and `talk()` handlers are preserved on mapped targets.
- Canonical authored approach points are preferred when present; legacy approach behavior remains the fallback for targets without canonical approach points.
- The player runtime still contains the legacy two-scene scope and old gameplay handlers. This is a geometry-source migration, not a full interaction/action migration or travel feature.
- Added adapter regression tests and wired the module/test into Scene Lab CI.
- Previous runtime scene identity CI run #153 passed. The associated GitHub Pages deploy workflow #735 passed; this does not establish a Cloudflare production deployment.
- Current adapter change is awaiting its own CI result. No production deployment or browser QA is claimed.


### Runtime hotspot migration expanded — 20 Dec 2026

- Expanded explicit canonical hotspot mappings across the existing playable Bedroom and El Pirata scenes.
- Bedroom now maps ten runtime targets to canonical geometry; El Pirata maps all twelve runtime targets. Remaining Bedroom-only decorative targets without a canonical equivalent retain legacy geometry and descriptions.
- Updated regression tests to cover the expanded mapping set. Runtime hit-testing continues to use the adapter-produced views, preserving legacy action handlers.
- This still does not migrate all action logic, save-state flags or scene transitions into canonical data, and does not add scenes to the playable runtime.


### CI regression repair — 20 Dec 2026

- Expanded adapter CI run #156 exposed a stale adapter assertion after Bed was added to the canonical map. Updated the assertion to expect canonical Bedroom bed bounds.
- The same full suite caught a pre-existing scene-data regression: Nigel had reappeared in Juan's Garden despite the approved one-pet composition. Removed Nigel from the Garden character list; Bóbi remains the sole roaming pet. This restores the documented scene decision without changing Nigel in other scenes.
- Re-run the full Scene Lab suite before proceeding to further runtime migration.


### Canonical hotspot action IDs — 20 Dec 2026

- Scene Registry now validates each hotspot `actions` declaration: action keys must be verbs declared by that hotspot, and each action ID must be a non-empty string.
- Runtime hotspot adapter now carries canonical `actions` and `stateKey` metadata into the playable hotspot view without discarding legacy handlers.
- The playable runtime now resolves the bedroom-door lock gate using canonical action ID `bedroom-door-transition`; the existing Barman dialogue, bedside drawer PULL, and legacy `use()` handlers remain intact. Canonical IDs are also preserved for `open-bedside-drawer`, `barman-dialogue`, and `bar-door-transition`.
- Added schema and adapter tests. CI path filters now include `index.html`, so changes to the playable interaction dispatcher trigger Scene Lab validation.
- Scope remains deliberately narrow: this does not migrate all legacy verb branches, object-state persistence, inventory logic or scene transitions. The legacy Bedroom/El Pirata prototype transition remains unapproved world canon and must not be used as a travel connection.


### Canonical Bedroom drawer state — 20 Dec 2026

- Added `js/scene/runtime-scene-object-state.js`. It initializes logical object states from each registered scene's canonical `states` definitions, validates transitions, and serializes/restores per-scene values.
- The playable Bedroom runtime now uses canonical `bedroom.drawer` for OPEN/USE, PULL, CLOSE, key visibility and key hit-testing. The old `flags.drawer` value is retained only as a compatibility mirror for existing code and legacy saves; it is no longer the state authority.
- New saves include `objectStates`. Loading older saves without that field migrates the former boolean `flags.drawer` into the canonical open/closed state. If both are present, the canonical saved value wins. `keyTaken` remains a separate player puzzle flag/inventory state.
- Scene Registry now validates that hotspot `stateKey` references exist in the scene's declared `states`. Tests cover initial values, transitions, serialization, legacy migration and invalid references.
- Scope is limited to the logical Bedroom drawer state. Other Bedroom object states/assets (dresser, wardrobe, window, shutters, door) are not migrated or visually wired by this slice.
- No production deployment or browser QA is claimed. Next: verify CI, then migrate another object state only after its visual open/closed assets and interaction semantics are checked.


### Visual QA and next-state asset check — 20 Dec 2026

- Scene Lab CI run #169 (`50625778250`) passed: 64 tests, 0 failures. The companion GitHub Pages deployment run #778 (`50625778234`) also succeeded; this is GitHub Pages, not Cloudflare production.
- Checked the currently declared Bedroom overlay assets directly in the repository. `SC01_Dresser_Drawers_Open_Overlay.png`, `SC01_Wardrobe_Open_Overlay.png`, `SC01_Window_Open_Overlay.png`, `SC01_Window_Closed_Overlay.png`, and `SC01_Door_Open_Overlay.png` are not present at their declared paths (404). Do not wire visual state changes to missing assets or silently substitute another image.
- The current canvas renderer draws the legacy Bedroom background and the drawer key sprite; it does not yet render canonical state overlays. The drawer migration is therefore logically/save-state tested, but not visually browser-QA verified.
- Next blocker: import/confirm the authored open/closed overlay assets and then implement a tested state-overlay renderer before migrating another visually stateful object. Browser QA of drawer open/close, key pickup, save/load and legacy-save migration remains open.


### Runtime Bedroom state overlays reused from Scene Lab — 20 Dec 2026

- Corrected the earlier asset audit: Scene Lab loads game artwork through the Cloudflare Worker asset store (`https://leisure-suit-juan.hilgerssidney.workers.dev/<asset-path>`), not GitHub's repository file tree. A GitHub Contents 404 is not proof that the uploaded Worker KV asset is missing. The user confirmed the four Scene Lab object overlays visually work.
- Added `js/scene/runtime-scene-state-layers.js` to resolve canonical Bedroom states to the same layer names used by Scene Lab. Playable runtime now loads the existing five layer paths through the Worker asset endpoint and draws active layers over the background.
- Wired canonical OPEN/CLOSE states for dresser, wardrobe, window and bedroom door. Added the missing playable Wardrobe hotspot, mapped to canonical Scene Registry bounds. Bedroom door OPEN still respects the key lock; USE retains its existing transition behavior. Drawer remains logical-only as authored.
- Added resolver tests and expanded hotspot mapping tests; Scene Lab CI workflow now includes the new test file/module. Browser QA and successful CI are still pending. No Cloudflare production deployment was requested or performed.


## Scene catalog status correction — 20 Dec 2026

- User clarified the intended Scene Lab catalog: four active scenes are Juan’s Bedroom (`bedroom`), Juan’s Living Room (`living-room`), Juan’s Garden (`juans-garden`) and Outside Juan’s Garden (`outside-juans-garden`).
- El Pirata (`el-pirata`) is a draft and must not be offered as an active exit destination.
- The Scene Bible catalog is the source used by the Worker to validate scene authoring and active exit destinations. Scene status does not create route connections or promote the legacy runtime.


### All-scene Cloudflare draft export — 20 Dec 2026

- Added **EXPORT ALL CLOUD DRAFTS** to the Scene Lab Character Scale panel.
- It performs read-only GET requests for both exits and scaling across every scene definition, then downloads `leisure-suit-juan-cloud-scene-drafts.json`.
- No cloud records are modified. Export contents still need review and a controlled merge into canonical `data/scenes/scenes.js`; publishing is not automatic.
- User supplied the Upload Manager password in chat. Do not copy it into source, docs, logs or exported JSON. Recommend rotating it after the export.
- Source commit: `70c27d0fed1810969e2735d80190b93af2b5361b`.
- GitHub Pages deployment is automatic on push to `main`; production Cloudflare Worker deployment is a separate manual workflow and is not required for this static Scene Lab UI change.
- Next: user opens Scene Lab, enters the password in Character Scale, downloads the export, and attaches the JSON here. Then inspect all drafts, merge valid exit/scaling data into canonical scene definitions, run tests, update docs and publish.


## Scene Lab → World Registry automation foundation — 20 Dec 2026

- Added `js/scene/scene-world-index.js`: `LSJSceneWorldIndex.buildWorldRegistry(sceneRegistry)` builds the World Registry from canonical Scene Registry scenes with explicit `worldLocation` metadata.
- Scene-local exits become cross-location connections only when the source and target both have explicit world metadata and the exit contains an explicit travel mode and target entry-point ID. Existing World Registry validation checks the target entry point and scooter constraints.
- Added `tests/scene-world-index.test.mjs` and included source/test in Scene Lab CI.
- No world metadata or route records were added to `data/scenes/scenes.js`; no new destination becomes selectable. This is an indexing foundation, not live Scene Lab cloud-draft integration or playable patinete travel.
- CI pending at handoff. No deployment requested or performed.


## Scene Lab travel authoring controls — 20 Dec 2026

- Integrated `js/scene/scene-travel-editor.js` into Scene Lab. Per-scene fields: world-location ID/name, environment, map X/Y, scooter present/access, scooter ID, scene position and approach point. Validates outdoor + physically present scooter for departure access.
- Travel metadata browser autosaves separately and supports copy/export patch `lsj-scene-travel-patch-v1`. It does NOT sync to Cloudflare yet and does not change canonical GitHub scene definitions or player saves.
- Exit Editor now exposes `requiresDiscovery` and `requiresFlags` in addition to the existing destination, entry point, mode and direction fields.
- Added `tests/scene-travel-editor.test.mjs` and CI coverage. CI pending after latest push.
- No existing scene was assigned world metadata or scooter presence; no route or destination was activated. Next: extend Cloudflare scene draft API to round-trip all metadata safely, preserving current exit drafts, then build review/import to canonical scene data.


## Cloudflare all-scene exit and scaling drafts published — 20 Dec 2026

- User uploaded `leisure-suit-juan-cloud-scene-drafts.json`, exported from Cloudflare ASSET_STORE at `2026-12-20T13:10:58.283Z`.
- The export contained five scene records:
  - Bedroom: one exit to Living Room; scale 1.0 actor / 1.0 NPC.
  - El Pirata: no cloud exit or scale draft; remains draft and unchanged.
  - Living Room: exits to Garden and Bedroom; no cloud scale draft, so canonical actor multiplier 0.90 was retained.
  - Garden: exits to Living Room and Outside; scale 1.0 actor / 1.1 NPC.
  - Outside Juan's Garden: return gate to Garden; scale 0.95 actor / 1.8 NPC.
- Bedroom's latest cloud draft superseded the earlier manually authored version: bounds y=111 and directionality one-way (earlier canonical patch had y=108 and two-way-explicit).
- All four scenes' destinations and target entry points were checked against the current Scene Bible and canonical entry points. All are valid; no reciprocal exits were invented.
- Empty `availability` values were preserved as exported, not converted to assumptions.
- Canonical source commit: `1f542d91fb6059d27940582c905703dc9f982200`.
- Regression coverage updated to assert all four exit lists, valid connections and imported scale values. Test commit: `1b8dc19348add834af38976986602663514eb590`.
- Follow-up: verify CI, deploy the current intended production target, and browser-test exit bounds/scene navigation. The data merge itself does not make these transitions playable in the legacy runtime.

## Cloud scene draft travel metadata sync — 20 Dec 2026

- Extended the existing authenticated per-scene Cloudflare draft record to hold `exits`, `worldLocation` and `scooter` together under the existing scene key. Existing exit-only records remain readable; each PUT merges only the fields supplied and preserves the other stored fields.
- Added Worker validation for world-location IDs/names/environment, optional 0–100 map coordinates, scooter IDs and 960×540 placement/approach points. Scooter departure access is rejected unless the location is outdoor and a physical scooter is present.
- Added authenticated Cloud Save connect/restore/save controls to Scene Lab's World Location & Patinete panel. It uses the same Upload Manager password header and saves only travel metadata, leaving exits intact. Local browser drafts remain available and take precedence when already present.
- Added regression assertions for Worker merge semantics, validation and the travel editor cloud flow. No scene values, routes, scooter placements or canonical scene definitions were added.
- Cloudflare Worker source is updated in GitHub, but the Worker has NOT been deployed to Cloudflare production. The new cloud sync will become available only after the authorized Worker deployment.
- Follow-up: run Scene Lab CI, then deploy the Worker through the approved Cloudflare process and browser-test round-trip persistence for exits plus travel metadata.


## Cloudflare Worker production deployment — 20 Dec 2026

- User triggered approved GitHub Actions workflow #121, run `50630834498`, on `main` at commit `2afb9cdd9647298d9b6c5d324e105043a5dceb81`.
- Workflow completed with `success`. Both `Validate Worker deployment bundle` (Wrangler dry-run) and `Deploy Worker to Cloudflare Production` completed successfully.
- Production deployment is confirmed by the workflow result. Browser QA of Scene Lab cloud restore/save and preservation of exits plus travel metadata remains outstanding.
- Next: open Scene Lab, connect Cloud Save using the Upload Manager password locally (never share it in chat), restore a scene draft, save travel metadata, then verify existing exits remain intact and vice versa.


## Scene Lab connection tester — 20 Dec 2026

- Added a standalone read-only connection tester to Scene Lab, loading `js/scene/scene-connection-tester.js` after the scene registry.
- It tests individual authored exits and validates all canonical exit destinations/entry points, showing arrival coordinates and facing. It does not transition the live canvas scene or touch player saves.
- Existing `index.html` and legacy Bedroom/El Pirata transition logic were not modified.
- Commits: tester module `1be81d2`, Scene Lab integration `086a7d7`, tests `b22b6c1`. Browser QA and CI status pending.


## Initial canonical travel metadata — 20 Dec 2026

- Added explicit `worldLocation` IDs and environment classifications to all five canonical scene definitions.
- Added Outside Juan's Garden's existing parked patinete to canonical travel metadata, reusing its authored position (790,465) and approach point (730,500). It is the only scene currently flagged for scooter departure access.
- El Pirata is outdoor but not yet flagged for scooter access because the approved terrace placement is not yet a physical scooter record with authored coordinates. Map coordinates remain unset.
- No route edges, exits, Sergio return location or playable travel behavior were added. Existing exits are unchanged.
- Commit: `352d73bf47f79c234d12a39bacd91ba41bbd1c3d`. Regression assertion added; CI verification pending.
- Cloudflare draft save was not performed: this environment has no authenticated browser session or Upload Manager credential. Canonical GitHub data now contains the reviewed known values, so no user action is required to preserve this metadata.


## Scene Lab transition simulator — 20 Dec 2026

- User clarified they want to actually test scene transitions in Scene Lab, not only validate destination IDs.
- Connection Tester now provides LOAD SOURCE SCENE, CHECK CONNECTION and TRAVEL THROUGH EXIT. Travel switches the Scene Lab canvas to the destination and places Juan at the exact authored target entry point (x/y/facing).
- This is temporary Scene Lab test behavior only. It deliberately does not modify the existing playable runtime, player save data, Cloudflare drafts or canonical scene definitions.
- Remaining QA: validate in the deployed Scene Lab browser that each authored exit visibly transitions and Juan appears at the correct entry point. This does not yet test clicking the exit rectangle in the scene itself.

## Door-aware Scene Lab transition testing — 20 Dec 2026

- User clarified that the tester must know which door Juan used, without requiring an artificial two-way exit declaration.
- Updated `js/scene/scene-connection-tester.js` to match a destination-side reverse exit by its `destinationSceneId`. Current authored connections have one unambiguous reverse exit per scene pair.
- On arrival, the tester finds the nearest walkable point beside that reverse exit using canonical walkable/obstacle polygons. It stores the departure scene and exact departure exit rectangle in an in-memory history stack.
- Returning through the route restores Juan beside the exact door he originally left. The stack supports backtracking through multiple scenes.
- If multiple or no reverse exits exist, it deliberately falls back to the authored `targetEntryPointId` instead of guessing.
- `scene-lab.html` now accepts explicit arrival coordinates/facing in its reset path. The playable runtime (`index.html`) is untouched.
- Added regression tests for all current paired door arrivals, walkability, and a multi-scene return sequence. CI result pending. Cloudflare Worker production deployment and browser QA are not yet confirmed.


## El Pirata removal — 20 Dec 2026

- User explicitly confirmed: remove El Pirata completely, not merely stop developing it.
- Canonical scene registry and Scene Bible now exclude `el-pirata`; legacy playable runtime is reduced to Bedroom only, and the bedroom door no longer attempts to load a removed scene.
- Scene Lab El Pirata portrait/dialogue and bar-specific adapters removed. `assets/el-pirata.png` deleted from the repository.
- Remaining canonical scenes are Bedroom, Living Room, Juan's Garden and Outside Juan's Garden. Historical log references to El Pirata are retained as history, not active configuration.
- CI/browser verification is pending.

## El Pirata draft scene retained — 20 Dec 2026

- A source cleanup commit had removed the El Pirata scene definition even though the agreed status is `draft`, not deleted. Restored its existing scene definition from the preceding canonical source while preserving the four active scenes and current garden character composition.
- Added regression coverage that the canonical scene catalog contains five definitions: four active scenes plus El Pirata as an editable draft with no authored exits.
- El Pirata remains non-playable as an exit destination while still available for Scene Lab authoring. No runtime behavior was changed by this restoration.
- After arrival, the tester now switches its source selector to the destination scene and preselects the unique exit back to the scene Juan just left. The travel-history stack is preserved, so the next click can test the return immediately.


## Patinete travel continuation — 20 Dec 2026

- Rechecked the current GitHub travel design and implementation before continuing.
- Fixed a route-filtering gap: walking exits can no longer appear in the mounted patinete destination selector; only explicit scooter edges are eligible.
- The final single-credit return location now also requires an explicit scooter connection.
- Added regression tests in `tests/world-registry.test.mjs` and `tests/travel-manager.test.mjs`. CI pending at handoff.
- Still not playable: canonical world locations/routes and Sergio's return anchor/card Game State are not yet authored; runtime animation/scene/save adapters remain outstanding.


## Patinete return anchor and El Pirata removal — 20 Dec 2026

- User confirmed Sergio's card-issuing and final-return location is Outside Juan's Garden, street side of the gate.
- Exact existing arrival anchor reused: `from-juans-garden` at `(505, 500)`, facing `down`. No new anchor or route edge was invented.
- `returnLocationId` for Sergio's last ride is `outside-juans-garden`.
- User reconfirmed full El Pirata removal. It is removed from canonical scene definitions and therefore the Scene Lab's dynamic scene list. Runtime-state and scene-schema tests now assert its absence. Historical mentions in dated docs are retained as history only.
- Patinete remains infrastructure, not yet playable; explicit source-to-return scooter route edges, card Game State, animations and runtime transition adapters remain outstanding.


### Verification — El Pirata removal and Sergio return anchor — 20 Dec 2026

- Scene Lab CI run #233 (`50635364914`) passed on commit `c23c650c7198c6fe72b1be34b18fbd41cc6ee92a`.
- GitHub Pages deployment run #917 (`50635364946`) succeeded for the same commit.
- Automated validation covers four canonical scenes, absence of El Pirata from Scene Lab data, the existing Sergio return entry point, and the runtime/exit-editor test updates.
- Browser visual QA remains outstanding. The final-return route edges, ride-card Game State and playable patinete animation/transition sequence are still not implemented.


## Current canonical patinete boundary — reconciled 20 Dec 2026

- Re-read current GitHub `main` and reconciled the world-travel inventory: four canonical scenes remain; El Pirata is fully removed.
- Only `outside-juans-garden` currently has an explicitly authored scooter. `juans-garden` has no scooter placement; do not infer one from its outdoor status.
- Sergio's card return destination is `outside-juans-garden`, arrival anchor `from-juans-garden` at `(505, 500)`, facing `down`.
- No scooter route edges exist yet. With only one scooter-enabled location, there is no distinct approved scooter departure location for the final return journey. Another placement/route must be explicitly approved before graph authoring.
- The tested World Registry, Travel Manager, navigation UI and runtime bridge are not yet integrated into the Bedroom-only production runtime. No ride card is yet issued or persisted in player Game State.
- CI #233 passed (84 tests) and Pages deployment #917 succeeded after the scene removal. The subsequent documentation-only reconciliation is committed as `cf2dd1d`.


## User-confirmed world location inventory — 20 Dec 2026

User's intended location list:
- Indoor: Juan's Bedroom; Juan's Living Room; Supermercado Olandi; Ferri; Bar Luis, Avenida de la Constitución; Baraca, Plaza de Santiago.
- Outdoor: Juan's Garden; Castillo de la Atalaya; Plaza de Santiago; Teatro Chapí; Cabezo Redondo.

Bedroom, Living Room and Garden already exist canonically. Supermercado Olandi, Ferri, Bar Luis, Baraca, Castillo de la Atalaya, Plaza de Santiago, Teatro Chapí and Cabezo Redondo are planning entries only. Preserve the exact supplied names/spelling, especially Ferri. Do not create scene definitions, IDs, exits, scooter positions, map coordinates or route edges until separately designed and approved. Existing `outside-juans-garden` remains a fourth canonical scene and Sergio's street-side arrival/return location; it is not being removed because it was not repeated in the user's grouped list. El Pirata remains removed.


## Scooter locations — user-confirmed selection, 20 Dec 2026

User means outdoor-list items 2, 3 and 5: **Castillo de la Atalaya**, **Plaza de Santiago** and **Cabezo Redondo** are designated scooter locations. **Juan's Garden** and **Teatro Chapí** are not designated scooter locations by this selection. The existing separate **Outside Juan's Garden** scene retains its existing patinete. The three selected destinations remain planned scene entries; record scooter presence as approved in principle, but do not invent scene IDs, placement/approach coordinates, map positions or route edges. Scene creation and local scooter placement still need to be authored and reviewed.


## Patinete bridge dismount correction — 20 Dec 2026
- `js/scene/patinete-runtime-bridge.js` now separates destination ride-in/braking from the dismount animation. The host's `onArrival(...).complete()` starts `onDismount`; only `onDismount(...).complete()` commits the ride credit and fires `onComplete`.
- Confirming a destination explicitly closes the navigation UI. Cancellation still consumes no credit.
- Regression test updated in `tests/patinete-runtime-bridge.test.mjs` for navigation closure, separate dismount callback and credit timing.
- Commits: bridge `2a07921d21fc6b22e0ab6b1f4f62448c1b61da81`; tests `942b6d292e1cfccda3c93bb2636f437c57b2bae0`; travel docs `d78d52754dcf714f8bc031af380b90c1686b829c`.
- CI/deployment runs were queued at handoff; validation is not yet confirmed. This remains infrastructure only, not playable runtime travel.


## Patinete ride-cycle animation adapter — 20 Dec 2026

- Added `js/scene/patinete-ride-animation.js` and loaded it from `index.html`. The adapter loads the eight canonical PNG paths `assets/patinette/juan-patinete-ride-01.png` through `-08.png`, advances a looping frame cycle at 100 ms per frame, and draws a frame preserving source aspect ratio with the actor's feet anchored to a supplied floor coordinate.
- Added `tests/patinete-ride-animation.test.mjs` covering canonical path order, elapsed-time looping/reset, aspect-ratio/foot anchoring, unloaded frames and invalid input.
- Local Node test run: 5/5 passing after correcting one timing expectation. GitHub Actions did not report a workflow run for the final commit at handoff; CI status remains unverified.
- Important boundary: this is a standalone animation adapter, not yet connected to the legacy canvas `draw()` loop or to the patinete runtime bridge. It does not activate USE PATINETE, create route edges, add a ride-card state, or perform scene transitions. No production Worker deployment was triggered.
- Next: verify all eight PNGs are delivered from Cloudflare at their canonical paths; then add a controlled runtime state hook that can switch between walk and ride rendering without altering existing walk behaviour. Keep travel gameplay disabled until route/card/arrival prerequisites are authored.


## Temporary patinete same-location loop — 20 Dec 2026
- User-approved test route: outside-juans-garden to outside-juans-garden until more locations are ready.
- Canonical metadata now contains an explicit scooter self-connection to existing entry point from-juans-garden at (505,500), facing down.
- scene-world-index.js now reads explicit worldLocation.connections in addition to scene exits; regression test added for same-scene scooter destination.
- The Travel Manager and runtime bridge already model same-scene travel without a scene reload. Actual actor animation hooks, renderer integration, mounted selector/runtime wiring and browser QA remain outstanding. This does not yet make the patinette playable.


## Patinete actor renderer hookup — 20 Dec 2026
- Added `js/scene/patinete-actor-renderer.js`. It delegates the existing walk draw callback unchanged in `walking` mode and advances/draws `LSJPatineteRideAnimation` in opt-in `riding` mode.
- Loaded the adapter in `index.html` and routed the legacy canvas actor draw through it. The default mode remains `walking`; `window.LSJGameActor.setRenderMode('walking'|'riding')` is a narrow integration seam, not a player-facing control.
- Ride height currently uses the existing walk sprite's frame height and scene depth scale, retaining the current actor floor anchor. Ride rendering waits for the walk sprite to load. No approach/mount/departure/dismount hooks or navigation bridge are activated.
- Added `tests/patinete-actor-renderer.test.mjs` and added both actor-renderer and ride-animation tests to Scene Lab CI.
- Scope boundary: canonical playable runtime remains Bedroom-only; Outside Juan's Garden is not yet a playable runtime scene. This change does not enable USE PATINETE, alter saves/inventory, or deploy Cloudflare Production. GitHub Actions Scene Lab CI run #247 passed (96 tests, 0 failures). Browser visual QA remains pending.


## Patinette sprite baseline normalization — 20 Dec 2026

- User approved normalizing the eight ride PNGs by adding transparent top padding to frames whose scooter sat higher in the original 272×724 canvas.
- Prepared asset-only ZIP `Juan_Patinette_Ride_Animation_v02_normalized_assets.zip` with eight normalized 272×685 RGBA frames, rebuilt 2176×685 sheet and looping GIF. Source artwork is translated only, never scaled or deformed. Original v01 assets remain unchanged in their earlier package.
- Per-frame vertical offsets (source frames 01–08): +85, +15, −20, −23, +86, +85, −15, −3 px. All visible wheel baselines now align to the bottom row.
- Updated `patinete-preview.html` to use the canonical `RideAnimation.draw()` bottom anchor again, with height multiplier 685/724 to retain visual scale. Cache version v5. Tests and QA docs updated.
- GitHub commits: preview `5c06e31775f64d0225c19189c34731a28363dd14`; tests `932a987df08d91c76153b810adafdb2d91daed0c`; QA `5e4d96be1ee91cc7bc1d7a65902750586b962b7c`; task list `4de4cc8aff9f4474cc8d751ee8bd3b4bee021de7`.
- Pending user action: import v02 ZIP via Upload Manager to replace canonical binary assets. Then hard-refresh Patinette Preview and browser-test playback at several scales. No Cloudflare Worker deployment, playable runtime integration, route change or save-state change performed.

## Patinette preview rollback — 20 Dec 2026
- User rejected v02 normalized assets: first frame feet clipped and ride cycle appeared to jump more.
- v02 package incorrectly reduced frame canvas from 724 to 685 px while applying vertical shifts, cropping source artwork.
- Prepared `Juan_Patinette_Ride_Animation_v03_original_frames.zip` with exact original v01 PNGs/sheet/GIF; eight frames are 272×724.
- Preview page restored to original full-height draw, removed 685/724 scale multiplier, cache v6-original. Re-import v03 via Upload Manager is still required to replace imported v02 assets.
- Original artwork's wheel silhouette baseline is consistent near y=582–583, but Juan's torso pose intentionally changes height. Do not claim that padding alone resolves torso bob. Next art fix must preserve entire frame and align rider upper body relative to scooter, or revise sprite artwork.
- No production Worker deployment and no playable runtime integration.

## Villena patinette transit interstitials — 20 Dec 2026
- User approved Villena as the setting for two non-interactive travel interstitial screens.
- Created two separate 960×540, 256-colour scenery assets with no baked-in Juan: old-town street (ride right-to-left), then plaza/fountain (ride left-to-right). Asset paths are under `assets/scenes/patinette-transit/`.
- Asset-only package: `LSJ_Villena_Patinette_Transit_Scenery_v01.zip`. Awaiting user import via Upload Manager.
- Added ordered `transitStages` to patinette travel plans and sequential `onTransitScene` callbacks to PatineteRuntimeBridge. Host must animate Juan across each transit screen and complete each stage only after he exits the proper edge.
- Existing runtime is still not wired to invoke the bridge in the playable game. No destination locations, routes, or walkable scenes were added. No Cloudflare Worker production deployment.
- Automated regression tests were updated but have not yet been run in GitHub Actions. Browser QA awaits asset import and a route-preview/host-renderer implementation.

## Expanded Villena patinette route preview — 20 Dec 2026

- Added `patinete-route-preview.html` and linked it from `patinete-preview.html`.
- Four-phase isolated test: source departure left → transit 1 Villena Old Town right-to-left → transit 2 Villena Plaza left-to-right → destination arrival from left to the existing Outside Juan's Garden scooter anchor.
- Uses canonical transit stage metadata from `js/scene/patinete-travel.js`, original 8 ride frames, canonical source-scene depth scaling and approved default scale 140%.
- Controls: full route, pause, reset, individual transit 1/2 and arrival tests, scale and speed.
- Regression test `tests/patinete-route-preview.test.mjs` added to Scene Lab CI.
- Transit plates are 960×540, indexed 256-color PNGs. Asset-only ZIP `LSJ_Villena_Patinette_Transit_Scenery_v01.zip` still requires Upload Manager import to `assets/scenes/patinette-transit/` before visual browser QA.
- This remains a test harness. No production Worker deployment, no player-save change, no activation of playable scooter travel. The arrival test stops at the current same-location scooter anchor; dismount and destination-specific anchors remain future runtime work.

## Route preview transition fix — 20 Dec 2026
- User reported route test showed Juan leaving the source scene, then only scenery.
- Root cause was strict-mode ReferenceError in `startPhase()`: stale assignment to undeclared `phaseStarted` stopped requestAnimationFrame at first phase transition.
- Removed stale assignment; regression test added in `tests/patinete-route-preview.test.mjs`.
- Retest at `patinete-route-preview.html`; no Cloudflare changes needed.

## Patinette mount/dismount first — 20 Dec 2026

- User chose to implement mount and dismount before expanding the six-landmark random transit scenery library.
- Re-read current GitHub main: `patinete-runtime-bridge.js` already exposed approach, departure, arrival and dismount hooks, but approach completion immediately opened destination selection. There were no dedicated approved mount/dismount animation frames in the repository; do not fake these using ride frames.
- Added explicit asynchronous `onMountAnimation({complete})` hook. Flow is now approach → mount animation callback → mounted state/destination selector. Default callback completes immediately for backward compatibility with existing hosts.
- Added regression test proving destination selection remains closed until mount callback completes.
- Dismount callback already exists and still gates ride-credit commit; commit occurs only after its `complete()`.
- Next: author/approve separate mount and dismount pixel-art sequences, then build isolated visual preview using original character/scooter references at 140% scale. Preserve full feet/deck silhouette and scene ground anchor. Only then connect real renderer callbacks. No Production deployment or playable `USE PATINETE` activation.

## Single reversible mount/dismount animation — 20 Dec 2026

- User approved reusing one authored animation: mount plays forward, dismount plays the exact same frames in reverse.
- Added `js/scene/patinete-boarding-animation.js` with tested frame-order helper and `tests/patinete-boarding-animation.test.mjs`.
- Runtime bridge mount hook receives `direction:'forward'`. Dismount callback exposes `playReverse(complete)`, which invokes the injected dismount animation hook with `direction:'reverse'`; the host must call its completion callback after playback.
- CI includes the helper/test.
- This is sequencing infrastructure, not finished animation art. No mount/dismount frames have been authored or connected to the game renderer yet. Next: create one high-quality boarding sequence, test forward/reverse at 140%, then wire the same frames to both lifecycle hooks.

## Complete patinette interaction flow preview — 20 Dec 2026

- Added `patinete-flow-preview.html`, an isolated browser test that instantiates the real canonical Scene Registry/World Index, World Registry, Travel Manager, Runtime Bridge and MountedNavigation selector.
- Uses the approved temporary same-location test connection at Outside Juan's Garden, the real two Villena transit stages and canonical eight-frame ride animation. Includes scale/speed controls and journey log.
- Flow: start → explicit mount-art placeholder pause → real CITY RIDES destination selector → animated departure → Villena Old Town → Villena Plaza → animated arrival at the temporary scooter anchor → explicit reverse-dismount-art placeholder pause → completion/credit commit.
- Mount/dismount artwork is not authored, so the preview pauses for manual confirmation rather than inventing animation. It is an isolated harness, not a playable runtime integration. No production deployment or save/inventory changes.
- Linked from `patinete-route-preview.html`. GitHub Pages deployment workflow queued at run #1039 for initial page commit; later link/docs commits may trigger a subsequent run. Browser QA still required.


## Handoff — parked patinete Scene Lab rendering (20 Dec 2026)

- User approved a best-effort parked scooter concept after noting the scooter-only crop could not be recovered completely from Juan's ride frames.
- Concept asset: `assets/patinette/juan-patinette-parked.png` (RGBA, standalone transparent PNG), uploaded by user through Production Upload Manager. This is a concept visual, not yet confirmed pixel-identical to the canonical ride scooter.
- Existing Outside Juan's Garden scene data already declares `scooter:{id:'rental-patinete',present:true,position:{x:790,y:465},approach:{x:730,y:500}}`, plus the `rental-patinete` object and hotspot. No scene-data coordinates were changed.
- `scene-lab.html` now loads the parked asset and draws it in the actor depth-sort using the scene scale curve and scooter position. Cache token: `20261220-parked-patinette-render-v1`.
- Commits: `415248bc4fa8fa8b64a356e6b38ccfaf0adf692c` renderer; `e828a66327552324dff495f5adc17ce548fefc11` regression test.
- Pages workflow run `50665590048` was queued at handoff; check its result before browser testing. No visual browser QA is claimed yet. No Cloudflare Worker deployment, playable runtime integration, or `USE PATINETTE` activation was performed.
- Next: after Pages deployment completes, reload Scene Lab (hard refresh), select Outside Juan's Garden, inspect parked scooter size, wheel baseline, and depth overlap with Juan/Sergio. Ask user for screenshot feedback before further changes.


## Handoff — scooter placement and single-vehicle rule (20 Dec 2026)

- User asked to make the parked patinette easier to reach. Outside Juan's Garden temporary placement changed to `(755,465)`; approach point `(700,500)`. Object anchor, interaction points, hotspot bounds and hotspot approach points were updated together. Sergio remains unchanged at `(675,470)`.
- User established a permanent world rule: there is exactly one patinette. When Juan rides away, it is no longer left behind; at arrival it is parked at the destination. Scooter destinations must not contain a second pre-placed vehicle. This must guide future location-specific scooter state and runtime work.


## Latest placement revision — 20 Dec 2026

- User rejected the scooter beside Sergio because Sergio obstructed access. Moved the parked patinette to the right, in front of the right-side tree: `(850,465)`. Juan's approach point is now `(800,500)`. Object anchor, interaction points, hotspot bounds, and hotspot approach points were updated. Sergio remains unchanged at `(675,470)`.
- This is a new visual placement proposal awaiting browser screenshot QA; check clearance from the tree trunk and room to ride away before treating it as final.


## Handoff — scooter ground contact and future scene artwork

- Current Outside Juan's Garden test anchor is `(875,500)`, placed beside the right-side tree with approach `(800,500)`. This is a revised proposal to correct the floating appearance; browser screenshot confirmation is pending.
- New permanent art direction: all future scooter-enabled scene backgrounds must reserve a dedicated parking footprint with convincing ground contact, sufficient approach room, and a clear departure lane. Plan this during scene composition, not as a later overlay. One scooter exists globally and appears only at its current parked location.


## Walk-to-scooter cut test — 20 Dec 2026

- Updated isolated `patinete-flow-preview.html`: Juan now walks from the Outside Juan's Garden entry area `(505,500)` to the parked scooter approach point `(800,500)` using the existing six Juan v2 walk frames. The parked scooter is rendered at `(875,500)`.
- Mount animation is intentionally skipped in this test: when Juan reaches the approach point, the bridge's mount-animation callback completes immediately and the preview shows the first canonical ride frame at the parked scooter. Departure then rides away from `(875,500)`.
- This is an isolated preview only. It does not activate `USE PATINETTE`, alter the playable runtime, change travel credits or deploy the Cloudflare Worker. Visual browser QA remains pending.
- Added regression assertions to `tests/patinete-route-preview.test.mjs` and added the flow-preview file to Scene Lab validation workflow path filters.


## Juan scale match and 3-second mount pause — 20 Dec 2026

- Updated isolated `patinete-flow-preview.html` so the mounted pose appears immediately after Juan reaches the scooter, then holds for exactly 3000 ms before the destination navigation opens.
- Reset cancels the pending delay, preventing a stale timer from opening navigation after reset.
- Matched the visible riding-Juan height to the existing walking sprite height: walking render height is `460 * 0.98 * 0.81 * scale`; ride canvas height compensates for its transparent lower padding using `724 / 596`, keeping the visible wheel baseline anchored. Both use the same scale control.
- This is still isolated preview behavior, not a change to the playable game runtime. Visual browser QA is pending.
- Regression assertions added to `tests/patinete-route-preview.test.mjs`.


## Patinette arrival braking and dismount handoff — 20 Dec 2026

- User observed Juan rode off-screen at the destination instead of stopping and dismounting.
- Updated `patinete-flow-preview.html` so `animate()` accepts an optional explicit endpoint; arrival now ends at `scooterPosition.x` (`875`), matching the original parking anchor `(875,500)`. The ride-in completes there and only then invokes the bridge dismount phase.
- Dismount remains a clearly labeled manual placeholder until the approved boarding sequence art exists. The bridge's reverse-animation callback path is present; no fake ride frames are used.
- Added a regression test. No production runtime, saves, inventory, assets or Cloudflare Worker were changed. Browser visual QA is still needed after Pages publication.


## Patinette no-boarding decision — 20 Dec 2026

- User clarified that the flow should proceed without any boarding/dismount animation. Do not author or wait for reversible boarding frames for this interaction.
- `patinete-flow-preview.html` now brakes at `(875,500)`, then changes directly from the riding animation to the existing idle/walking Juan sprite positioned beside the parked patinette (`x = scooterPosition.x - 55`). The parked scooter remains visible. The bridge dismount phase completes immediately after this state change.
- The mounted pause is now 2 seconds before the CITY RIDES selector opens. Regression test updated to assert arrival stop, direct walking-state switch and no reverse-boarding UI/hooks. Preview-only change; no production runtime or Cloudflare Worker deployment.


## Approved Outside Juan's Garden patinette parking reference — 20 Dec 2026

- User visually confirmed the parked patinette placement beside the right-side tree in Scene Lab. Treat the current placement as approved, not provisional.
- Canonical scene anchor remains `(875,500)` with approach point `(800,500)`. The approved screenshot shows both wheels grounded on the paving, clear access from the street, and separation from Sergio.
- Use this as the visual placement/ground-contact reference when composing future scooter-enabled scenes. Preserve the one-patinette world rule; do not pre-place duplicates at destinations.
- No coordinate or artwork change was needed for this approval.


## Five-screen transit scenery — 20 Dec 2026

- User confirmed v03 transit ZIP import via Upload Manager. It contains three new 960×540, 256-color PNGs: Avenida de la Constitución, Spanish campo, and Estadio La Solana.
- Shared transit catalog now has five stages total: original Old Town left, original Plaza right, Avenida left, campo right, La Solana left. All are scenery-only, not walkable scenes.
- Isolated `patinete-route-preview.html` now loads the source scene + five transit backgrounds + temporary destination, with separate test controls for each transit screen. Wheel baselines are provisionally 510 for all transit stages and need visual QA.
- No playable runtime integration or Cloudflare Worker deployment. User should test the updated Pages route preview after publication; verify all five assets render and wheel contact before calling art/route QA complete.


## Patinette transit visibility correction — 20 Dec 2026

The user reported that departure and arrival looked correct, but Juan disappeared on the two intermediate scenery screens. Root cause was the draw-phase guard in `patinete-flow-preview.html`: the transit callback animated phase `transit`, but the ride renderer's phase allowlist omitted `transit`. The renderer now draws the canonical ride cycle during that phase. The selected stage's authored direction and entry edge continue to control orientation and entry position. Departure and arrival behavior were not changed; walking remains 100% and riding remains 140%.

A regression assertion was added to `tests/patinete-route-preview.test.mjs`. GitHub Pages deployment run #1140 completed successfully for commit `77d1a3b2315007258cf23b08e35366a74153219b`. Browser visual confirmation of both transit plates remains the next QA item. This is still an isolated flow preview and does not enable patinette travel in the playable runtime or deploy the Cloudflare Worker.


## Canonical hotspot hit-test migration — 21 Dec 2026

- Read the current Scene Lab architecture, production rulebook, open tasks, canonical scene data, runtime consumers and existing hotspot adapter/tests before changing code.
- Migrated the playable runtime's static hotspot selection to the shared runtime adapter. Canonical `regions` now define the actual clickable areas when supplied; ordinary hotspots continue to use their canonical bounds. The smallest matching target still wins.
- This specifically prevents the Balcony Shutters bounding rectangle from stealing clicks over the centre Window hotspot. Actor hit testing and the conditional Brass Key pickup remain unchanged.
- Added regression coverage for left/right shutter regions, the intervening window area, misses and nested target priority.
- Commits: `43b7404c9c7af84f99d5fc61b62100f90116da1d`, `2fcaa8e41e12eb69cb53cbba6acef9145b8e1bab`, `4b4b60c864b7cc793b74f3f1218a064af8615b02`.
- GitHub Actions validation run #367 and deployment run #1269 were queued at handoff. Do not claim browser verification or full runtime parity until those complete and the deployed Bedroom interaction is visually tested.


## Validation correction — 21 Dec 2026

- Validation run #367 reported two assertion failures: the new miss-test point (900,500) was actually inside the Bedroom chair hotspot, and the existing Brass Key fixture assertion compared a VM-created object directly with a host-realm object.
- Corrected the hotspot test to use an off-scene coordinate and normalized the fixture with JSON round-tripping. Run #368 was for the earlier commit and did not include both corrections.
- Latest test correction commit: 7f136c9b20a1f8a296f77f2c89a446ee6e9fed7d. Fresh CI confirmation is pending. The deployment run was cancelled during rapid successive commits; no live deployment or browser QA is claimed.


## Final validation result — 21 Dec 2026

- Scene Lab validation run #370 passed for corrected source/test commit 7f136c9b20a1f8a296f77f2c89a446ee6e9fed7d.
- Deployment run #1275 was cancelled during the rapid commit sequence. The code and documentation are committed on main, but no live deployment or browser QA is claimed.


## Runtime approach-point migration — 21 Dec 2026

- Removed the runtime's hardcoded approach-point choices based on hotspot names and scene-specific labels.
- Shared adapter now prioritizes actor interactionPoints, then canonical approach data, and only then computes generic candidates from target bounds.
- Added the Bedroom Brass Key's approach points to its canonical pickup record.
- Added regression coverage; Scene Lab validation run #375 passed on ad72254da75748a1229863bc2d05319299d0e21a.
- Deployment run #1287 was triggered automatically. Browser QA remains outstanding.
- Next: migrate action outcomes from scene===0, object-name and state-key branches into explicit canonical action IDs and small runtime action adapters.


## Canonical runtime action and inventory transition migration — 21 Dec 2026

- Game Runtime now executes OPEN, CLOSE, USE, PULL and PUSH through scene-authored action IDs and definitions in `data/scenes/scenes.js`.
- The Brass key combination is authored on the Bedroom door as an item action. Its transition targets `living-room` and entry point `start` by stable IDs, not by object-name pair or fixed scene index.
- Scene Registry validates action IDs and item action references. Runtime hotspot adapter preserves itemActions.
- Validation run #390 passed all 153 tests. GitHub Pages deployment run #1315 succeeded for commit `40df72fee597362b25b079b0501cc5f07523738e`.
- No browser interaction QA is claimed yet. Next align Scene Lab's preview action handlers with the same shared adapter, then visually test the Bedroom puzzle and Living Room cupboard.


## Shared Scene Lab and Game Runtime action adapter — 21 Dec 2026

- Scene Lab and playable Game Runtime now execute the same canonical OPEN/CLOSE/USE/PULL/PUSH action definitions.
- Scene Lab preserves canonical itemActions and uses the same Brass key transition to the Living Room's authored `start` entry point. Its preview-only legacy drawer/door callbacks and name-based state lookup were removed.
- Scene Lab destination arrival now uses canonical entry-point coordinates and resets NPCs to their authored destination spawns.
- Validation run #397 passed all 154 tests. GitHub Pages deployment run #1325 succeeded for commit `83ac1a0c62be906e6e570734683095e9d129dbfa`.
- Browser interaction QA is still needed. Next verify the Bedroom puzzle and Living Room bookcase state in both published surfaces, then continue removing remaining name-based PICK UP/LOOK outcomes.


## Handoff — canonical LOOK and PICK UP migration (21 Dec 2026)

- Shared action adapter resolves authored LOOK state suffixes and executes pickup actions.
- Canonical scene data owns character LOOK text, Bedroom state descriptions, Brass Key pickup availability/effects, orange pickup and flowerpot pickup refusal.
- Both Scene Lab and Game Runtime consume the same adapter methods. Pickup state, inventory, score and puzzle flags are supplied through callbacks so Scene Lab remains isolated from player saves.
- Scene Lab actor LOOK and approach routing now use canonical IDs and the shared hotspot adapter. Automated validation run #416 passed (160 tests, 160 passed, 0 failed). GitHub Pages deployment run #1352 completed successfully. Browser interaction QA remains outstanding.


## Living Room foreground visibility bug — 21 Dec 2026

- User reported that Juan could not visibly walk in scenes beyond the Bedroom and that a large part of the Living Room was masked, with objects disappearing behind it.
- Current GitHub source showed an oversized Living Room `foregroundOcclusion` quadrilateral spanning x=355..960 and y=365..455. `RuntimeSceneVisuals.drawForeground()` redraws the entire background clipped to each occlusion polygon after the actor render, so this region covered Juan/NPCs and any scene content in its area. Removed this broad region from `data/scenes/scenes.js`.
- Kept Living Room walkable/obstacle geometry and the authored start point unchanged. Existing automated scene-schema checks already assert a walkable start and routes toward both the garden doors and bedroom side; added a regression assertion that the broad occlusion region stays absent.
- Pending: run validation, deploy the Cloudflare Worker through its actual workflow, then browser-test movement and visibility across the full Living Room. Do not report the live issue resolved until those checks pass.


## Playable Living Room ↔ Garden door wiring — 21 Dec 2026

- Corrected the stale runtime-scope statement: current index.html builds sceneIds from all canonical LSJSceneData records, so Living Room and Garden are loaded into the playable runtime.
- The actual missing behavior was exit dispatch. Hotspot USE/OPEN did not resolve the canonical scene.exits entry, so the Garden doors only produced generic feedback.
- Added js/scene/runtime-scene-exit-adapter.js and wired it into index.html. Once Juan reaches the hotspot approach point, the adapter resolves the overlapping authored exit and calls the existing transitionToScene.
- Both authored directions are wired: Living Room garden doors → Garden start; Garden house door → Living Room start.
- Added tests/runtime-scene-exit-adapter.test.mjs and added it to the Scene Lab CI workflow.
- Commits: c7317d6, 0114b8e, 75af58b, 7a61df6.
- Still pending: GitHub Actions validation, GitHub Pages deployment, and actual browser QA in the playable game. No live gameplay verification is claimed yet.


## NPC roaming clearance and Sergio sprite quality — 21 Dec 2026

- Found a runtime bug: character roaming.collisionRadius was authored in scene data but ignored. RuntimeSceneActors called the shared navigator without passing the actor's radius, so all roaming NPCs used the navigator default.
- Updated SceneNavigator.isWalkable/findPath to accept actorRadius options and updated RuntimeSceneActors to pass each character's authored collisionRadius. Bóbi is now authored at 18 px and Nigel at 22 px in all scene definitions.
- Added tests/navigation.test.mjs and an actor-runtime regression test; included navigation tests in Scene Lab CI.
- Commits: d52b6e5, e08188e, f83fa53, eff9384, a68f15e, 0ba3bcb, 6547c09, 5daae11.
- GitHub Actions validation and deployment for the final source commit are pending; visual gameplay QA remains outstanding.
- Sergio source package located in Dropbox: /Leisure Suit Juan/Deliverables/Sergio_NPC_Assets_v01.zip. Current runtime references the idle PNG plus walk/talk frames. The low resolution and white halo are not yet fixed: inspect the actual PNG dimensions/alpha edges before editing or replacing any frames. Avoid a blur/sharpen filter or canvas halo mask as a blind workaround.


## NPC asset quality standard and Sergio production GO — 21 Dec 2026

- Re-read the current GitHub NPC production standard, Production Rulebook and NPC Bible before continuing.
- The existing `docs/NPC_ASSET_PRODUCTION_STANDARD.md` is the canonical workflow. It already defines staged design approval, explicit GO, Juan calibration, separate transparent source frames, registered canvases, animation groups, manifests and QA. Do not create a competing standard.
- Added mandatory quality requirements for genuine clean RGBA alpha, no baked matte/halo, no fake upscaling, visual consistency, frame-by-frame inspection against light and dark backgrounds, and separation of source assets from replacements.
- Added the same project-wide rule to `docs/PRODUCTION_RULEBOOK.md`.
- Sergio: existing design is approved; the user explicitly gave GO for full production on 21 Dec 2026. The ZIP source set contains 13 legacy PNGs (3 idle, 4 talk, 6 walk), but these are not approved replacement production assets. Keep them untouched.
- Sergio's approved Library stylesheet remains the visual authority. Preserve the NPC Bible's approved character details and five outfit states; do not redesign him or invent variants.
- Next production gate: create one representative high-quality full-body idle frame for user approval. Only then produce the complete applicable animation set as individual RGBA PNGs. Do not crop production frames from the generated contact sheet/sprite board. Do not integrate or overwrite live assets until per-frame QA and in-game scale verification pass.
- Status: production authorized and underway; representative frame not yet approved; full asset package not complete; not game-ready or in-game approved.


### Sergio representative-frame render check — 21 Dec 2026

- A generated full-body concept was reviewed as a visual exploration only. The output included a checkerboard pattern in the RGB image rather than a clean alpha channel, so it is **not** a production sprite and must not be uploaded or integrated.
- The earlier generated portrait/sprite board is also presentation material only. Do not crop it into individual animation assets.
- The Library stylesheet `NPC-004 Sergio - Stylesheet.png` was located and is the authoritative approved character reference. Use its five outfit states and expression/pose information; do not rely on the generated concept to redefine Sergio.
- The representative idle production frame remains pending. It must pass actual RGBA/alpha inspection and match the approved stylesheet and Juan's current visual direction before the user is asked to approve it.


### Sergio idle representative candidate — 21 Dec 2026

- Generated a new full-body idle candidate at 1024 × 1536 RGBA. This is a review candidate only, not a registered production canvas and not integrated into the game.
- Pixel inspection confirmed a real alpha channel and transparent outer corners. A light-background composite was inspected; the previous dark vignette/white-checkerboard failure is not present in this candidate.
- The candidate still requires explicit visual comparison/approval against the canonical Library stylesheet and Juan's approved current art direction. Do not mark the asset approved, game-ready or in-game approved yet.
- Next gate: user review of this single representative frame. After approval, define its registered production canvas/anchor and create the rest of the approved outfit's individual frames. Preserve the generated original and all legacy Sergio source files.


### Sergio representative idle visual approval — 21 Dec 2026

- User approved the representative Sergio idle candidate visually ("Perfect"). This approves the visual direction of the red-shirt standard-outfit idle candidate only; it does not approve the complete animation package or runtime integration.
- Candidate: 1024 × 1536 RGBA. Technical follow-up found the non-transparent alpha bounds touch the left canvas edge (x=0). Inspect for stray edge pixels/clipping and add registered transparent padding without scaling or changing the approved character artwork before designating a final source frame.
- Next: complete the alpha-edge/canvas registration check, then produce the remaining applicable individual idle/talk/walk frames and other required assets under `docs/NPC_ASSET_PRODUCTION_STANDARD.md`. Keep all originals untouched. No game asset replacement until full package QA passes.
- Status: representative visual direction approved; production package still in progress; not yet game-ready or in-game approved.


### Sergio full-set production attempt — 21 Dec 2026

- Continued production after the user's GO. Several full-set visual boards were generated to explore idle, talk and walk continuity.
- These boards contain multiple poses/frames on one background/layout. They are **reference previews only**, not individual production PNGs. They must not be cropped and presented as final frames.
- The latest board shows the intended three idle, four talk and six walk concepts, but the frames have not been independently rendered, registered, alpha-cleaned or checked for frame-to-frame consistency.
- No production assets have been added to the repository and no live game asset has been replaced.
- Next valid production step: render individual source frames against the approved Sergio master, one frame per output, then verify RGBA alpha, transparent bounds, canvas registration, scale and continuity. Only after each frame passes QA may a preview sheet/GIF be assembled from those approved source PNGs.
- Status remains: visual direction approved; full production authorized and underway; production frame package incomplete; not game-ready or integrated.


### Sergio individual-frame extraction gate — 21 Dec 2026

- Further visual generation attempts again returned combined sprite sheets/boards rather than one isolated production frame per image.
- These outputs are rejected for production. Their background, layout and frame-to-frame inconsistencies mean they cannot be cropped into game assets under the approved standard.
- No new Sergio PNG has been integrated or uploaded to the game's asset paths. The approved idle master and legacy ZIP remain untouched.
- Do not continue generating combined boards as a substitute for individual source frames. Resume only with a workflow that can reliably create one isolated full-body frame per output (or a manually authored/edited frame), then inspect actual RGBA alpha, transparent bounds and registered canvas before advancing to the next frame.
- Current status: visual master approved; animation concepts explored; individual production frames not yet delivered; no game integration.


### Sergio idle master cleaned export — 21 Dec 2026

- Took the user-approved full-body idle artwork and exported an individual RGBA PNG with 32 px transparent safety padding on every side. No artwork scaling or redraw was applied.
- Removed only alpha=1 stray speckles; retained all alpha >=2 for antialiased silhouette edges.
- Verified export: 1088 × 1600 RGBA; alpha bounds above threshold 1 are x=203..888, y=50..1535; all four outer canvas edges are fully transparent.
- This is the cleaned/padded idle master candidate, not yet a registered runtime asset. Anchor, intended in-game scale and actual scene QA remain outstanding.
- Further generated single-character images so far repeat essentially the same idle pose; they are not accepted as talk frames. Do not count them as animation progress.
- No live asset replacement. Talk and walk source frames still need genuine distinct poses and per-frame RGBA QA.


### Sergio animation completion request — 21 Dec 2026

- User requested that the full Sergio animation package be completed before further handoff.
- Deliver one ZIP containing only PNG and GIF files. No JSON, TXT, README, metadata files or other formats in the ZIP.
- Required base-outfit frames: idle 3, talk 4, walk 6. Individual PNGs are authoritative; optional GIF previews must be built from those approved individual PNGs.
- Do not claim completion until all 13 frames exist as separate files, have real alpha, identical registered canvases per animation, frame continuity/registration QA and the ZIP has been inspected to confirm only PNG/GIF entries.


### Sergio controlled pose-production attempt — 21 Dec 2026

- User approved proceeding with a controlled pose workflow based on the approved Sergio idle master, rather than accepting repeated independent re-generations as animation frames.
- Preserve the approved master as the identity/design source. Each new pose must be a distinct pose, not a near-duplicate idle. Keep the existing live assets untouched.
- The next practical test is one isolated talk pose derived from the approved master. Inspect silhouette, face, outfit, hands and alpha before counting it as a production frame.
- Only proceed to the remaining talk and walk poses after a genuinely distinct, consistent pose is obtained. Full 13-frame package and PNG/GIF-only ZIP remain incomplete.


### Sergio controlled talk-frame candidate — 21 Dec 2026

- Produced one isolated talk-pose candidate (right hand raised, left hand in pocket, mouth open) rather than a combined sheet.
- Exported as `sergio_talk_01_rgba_candidate.png`, 1024 × 1536 RGBA. Alpha extrema 0–255; non-empty bounds (130,48)–(893,1472). The white source matte was removed using edge-connected near-white background extraction; the exported image has real transparency and was composited for light/dark preview checks.
- This is a technical candidate, not yet a final approved animation frame. Review silhouette and edge quality before counting it toward the final package. Keep it separate from live game assets.
- Current confirmed package count remains 1 approved idle master plus 1 talk candidate pending review. Remaining idle, talk and walk frames are still outstanding. Do not claim all 13 are complete.


### Sergio talk 02 candidate — 21 Dec 2026

- Generated a distinct full-body two-handed explanatory gesture as a single image, then removed the baked checkerboard using edge-connected neutral-background segmentation.
- Export: `sergio_talk_02_rgba_candidate.png`, 1024 × 1536 RGBA, alpha 0–255, visible bounds x=63..859, y=24..1443. Light and dark composite previews inspected.
- This is a technical candidate only. It has not yet been accepted as a final animation frame or integrated into the game. Compare with talk 01 and the approved Sergio master for identity, scale and edge consistency before approval.
- Confirmed status: idle master 01 approved; talk 01 candidate pending; talk 02 candidate pending; other required frames outstanding. No complete animation package or ZIP yet.


### Sergio talk 03 candidate — 21 Dec 2026

- Generated a single full-body teaching/lecturing pose: right index finger raised, left palm open, mouth open around cigar. This is a distinct pose, not a combined sheet.
- Exported `sergio_talk_03_rgba_candidate.png`, 1024 × 1536 RGBA. Retained the generated alpha channel and antialiased edge values; removed only isolated alpha<=1 noise. Alpha bounds (threshold >1): x=125..877, y=18..1444. Canvas outer edges are transparent (maximum alpha 0 top/bottom/right, 1 left).
- Light and dark compositing previews were created for edge inspection. Candidate is not yet user-approved and has not been integrated into the game.
- Talk candidates now: talk 01 and talk 02 pending review, talk 03 pending review. Remaining talk frame 04 and all walk frames plus idle completion remain outstanding. Full package and PNG/GIF-only ZIP are not complete.


### Sergio talk 04 candidate — 21 Dec 2026

- Produced one isolated full-body speaking/emphatic pose with both fists raised, mouth open and cigar retained. Not a sprite sheet.
- Export: `sergio_talk_04_rgba_candidate.png`, 1024 × 1536 RGBA. Kept the generated alpha channel and removed only alpha values <=10 to clear very faint background residue; antialiased edge alpha above 10 retained. Light and dark composite previews exported.
- Candidate remains pending visual approval and comparative consistency QA. No game integration.
- Talk set now has four distinct candidate frames, but none of talk 01–04 should be treated as final approved until visual review/registration. Idle 01 remains the only approved master. Walk cycle still outstanding. Full 13-frame ZIP is not complete.


### Sergio interim upload package — 21 Dec 2026

- Prepared `Sergio_Interim_Assets_PNG_ONLY.zip` for the user's interim Upload Manager upload before continuing the walk cycle.
- ZIP was inspected after creation: exactly six entries, all PNG, no JSON/TXT/README/metadata or other file types.
- Included: `sergio_idle_01_rgba_candidate.png` (1088×1600 RGBA), `sergio_idle_02_rgba_candidate.png` (1088×1600 RGBA), and `sergio_talk_01_rgba_candidate.png` through `sergio_talk_04_rgba_candidate.png` (each 1024×1536 RGBA).
- Package is explicitly interim/staging only. Talk frames and idle 02 remain candidates; canvas sizes differ between idle and talk groups. Do not treat this ZIP as a complete animation set or integrate it as final runtime assets without the Upload Manager's staging semantics and later registration/QA.
- Next: user uploads this six-PNG package to Upload Manager; then produce six walk frames as individual PNGs, align/QA registered canvases and prepare the final PNG/GIF-only package.


### Sergio interim package handoff — user reports Done, 21 Dec 2026

- User confirmed completion after being given the corrected ZIP `Sergio_Interim_Assets_PNG_ONLY_assets_paths.zip`, whose entries use `assets/characters/sergio/` paths and PNG-only contents.
- Record as user-reported Upload Manager step completed. The assistant has not independently inspected the Upload Manager per-file result or verified runtime delivery; do not claim those checkpoints as independently confirmed.
- Next: proceed with the six distinct Sergio walk frames, keeping the approved identity/master and separate-frame RGBA QA. Prepare a final PNG/GIF-only ZIP with canonical `assets/characters/sergio/` paths after all required frames pass checks.


### Sergio walk-cycle package — user reports Done, 21 Dec 2026

- User confirmed completion after receiving `Sergio_Walk_Cycle_PNG_ONLY.zip` for the Upload Manager.
- Record the Upload Manager step as user-reported completed. The assistant has not independently verified the per-file Cloudflare asset delivery, the live runtime references, or in-game playback.
- The package was prepared with six separate walk PNGs under `assets/characters/sergio/`; the user's confirmation does not by itself establish that the game is using them.
- Next: verify the uploaded asset paths and browser playback in the game before marking Sergio's walk animation integrated. Keep existing idle/talk approval and staging caveats intact.


## Sergio uploaded animation paths wired to runtime — 21 Dec 2026

- User confirmed the interim idle/talk package and the walk-cycle package have been imported through Upload Manager.
- Re-read the exact ZIP entry paths. Idle/talk package provides two idle candidates (`sergio-idle-01-candidate.png`, `sergio-idle-02-candidate.png`) and four talk candidates (`sergio-talk-01-candidate.png` through `-04-candidate.png`). Walk package provides six files named `sergio_walk_01.png` through `sergio_walk_06.png`.
- Updated the canonical Sergio sprite definition in `data/scenes/scenes.js` to reference those exact uploaded filenames. Runtime now uses two idle frames, four talk frames and six walk frames. Existing actor renderer already consumes these arrays and uses the configured frame timing; no renderer rewrite was needed.
- Commit: `7418d71e8935d4002548679387505849e2500ff7`.
- User-reported Upload Manager import is recorded; Cloudflare KV per-file delivery and live browser playback have not been independently verified. Next: verify all twelve asset requests resolve and visually test idle/talk/walk in Outside Juan's Garden. Do not mark in-game approved until browser QA.


## Orange inventory icon — 21 Dec 2026
- Fixed the legacy runtime inventory renderer so the `Orange` item displays `assets/orange-inventory.png`, alongside the existing Brass Key icon mapping.
- Added a new transparent 256×256 pixel-art orange icon. The Upload Manager package is `Orange_Inventory_Icon_v01.zip` and contains only `assets/orange-inventory.png`.
- Runtime source change committed in `index.html` at `fe5a538c2e2906169cd1f09093180c7d9e70e695`. Asset import and live browser verification remain pending until the ZIP is applied through Upload Manager.


## Orange inventory icon follow-up — 21 Dec 2026
- User reported the orange name appeared but its icon still did not render after asset import and the first runtime mapping.
- Root cause addressed: inventory icon images were assigned relative paths directly, bypassing the runtime asset URL helper used for Worker-served assets. Inventory icon `src` now uses `assetUrl(inventoryIcon)`.
- Fix committed in `index.html` at `23bdddfc219d46ba245b49b0c96cc68fa16f3ca4`. Live deployment and browser verification are pending.


## Sergio idle-frame registration correction — 21 Dec 2026
- User clarified the two supplied garden screenshots show the two alternating idle frames, not idle versus talk.
- Inspected the actual source PNGs from the current interim package. Both canvases are 1088×1600, but alpha bounds differed: idle 01 = (203,50)-(889,1536), idle 02 = (194,143)-(893,1568). This produced a 61 px visible-height difference and a 32 px foot-baseline difference.
- Prepared `Sergio_Idle_Frames_Registered_v02.zip`: both frames remain 1088×1600, transparent RGBA, with matched visible height and common bottom/foot anchor. Idle 02 artwork was enlarged by 4.28% using nearest-neighbour scaling to match idle 01; idle 01 was repositioned without resampling. ZIP contains only the two PNGs under `assets/characters/sergio/`.
- No runtime code or per-scene scale settings changed. Upload Manager import and in-game idle-cycle verification remain pending.


## Orange inventory icon: Scene Lab renderer fix — 21 Dec 2026
- User confirmed the orange still had no image after the legacy game renderer fix. Inspection found the user was testing Scene Lab, which has its own independent `renderInventory()` implementation in `scene-lab.html`.
- Root cause: Scene Lab rendered an icon only for `Brass key`; there was no `Orange` mapping. Added `assets/orange-inventory.png` through the existing Worker `assetUrl()` helper.
- Change committed in `scene-lab.html` at `fd18020179e8cbce4b392c58c2e800842b381780`. Main game inventory mapping remains in place. Need verify the Pages deployment and then test orange pickup in Scene Lab.


## Inventory compact icon-only layout — 21 Dec 2026
- User requested removing item names from the inventory to save space, with names available on hover.
- Both `index.html` and `scene-lab.html` inventory renderers now omit visible text labels. Existing `title` and `aria-label` retain the item name for hover tooltip and accessibility. Inventory icons use more of the slot area.
- Commits: main game `e39fec8158e0937e94a0654f7835bfd20dd7ee43`; Scene Lab `0f1987bbd26a00d03d9cffe2b294f0d64b8b542b`. Deployment/browser verification pending.


## Inventory icon sizing — 21 Dec 2026
- User requested inventory images at 80% because the previous 94% sizing exceeded the container.
- Set `.item-btn img` width and height to 80% in both `index.html` and `scene-lab.html`. Existing icon-only layout and hover labels remain unchanged.
- Commits: `17fd2e5392fd06ae33de4a2034c4a2007a951502` and `1442014e6c007ec698ec1c54cc8ae6dc0d8203b1`.


## Nigel added to Juan's Garden and pet collision margins — 21 Dec 2026

- User confirmed Nigel should also roam in Juan's Garden. Added Nigel as a garden NPC using the existing canonical Nigel idle, six walk-frame and speaker-portrait paths; spawn x=720, y=485, facing left. Roaming is enabled with the garden's existing walkable polygon and obstacle polygons, using a 28px collision radius.
- In Juan's Bedroom and Juan's Living Room, increased Bóbi's roaming collision radius from 18px to 24px and Nigel's from 22px to 28px so their path clearance around authored furniture obstacles is more conservative. Existing furniture obstacle polygons and Juan's navigation are unchanged.
- Scene Bible updated to supersede the earlier Nigel-excluded garden instruction.
- Automated syntax/scene validation and live visual roaming QA still required; do not mark as visually verified until tested in the game.


## 2026-12-21 · Sergio speaker portrait
- Sergio was the only NPC missing a dedicated LOOK/TALK speaker portrait; the other NPC portraits remain unchanged.
- Added `assets/characters/sergio/sergio-speaker-portrait.png` to Sergio's scene character sprite config. Scene Lab and the main game speaker panel now select Sergio's portrait during LOOK/TALK and restore Juan on return.
- Portrait asset is prepared separately for Upload Manager import as a PNG-only ZIP. Runtime display still requires the user to import the ZIP; visual QA is pending.


## 2026-12-21 · Sergio portrait visual correction
- The first generated Sergio portrait did not follow the approved Library stylesheet and was rejected by the user. Do not use/import that version.
- Recreated the portrait using Sergio's approved standard outfit: red shirt with black-and-gold flamenco embroidery, gold chain/medallion, thick moustache and goatee, slick dark hair, cigar, and heavyset face/build.
- Replacement file keeps the already-wired runtime path `assets/characters/sergio/sergio-speaker-portrait.png`; no code change is needed for this asset replacement. PNG-only Upload Manager package: `Sergio_Speaker_Portrait_v02.zip`. Await user import and visual QA.


## 2026-12-21 · Sergio speaker portrait v03 imported
- User confirmed Upload Manager import of `Sergio_Speaker_Portrait_v03_PURPLE_MATTE.zip` is done.
- v03 replaces v02 at the existing asset path `assets/characters/sergio/sergio-speaker-portrait.png`. The portrait edge pixels were matted against the dark-purple speaker-panel background before the outer background was made transparent, reducing visible fringe pixels against the panel.
- Main game and Scene Lab already point to this asset path. User import confirmed; visual browser QA of the final matte is still pending.


## 2026-12-21 · Sergio patinete-card quest authored
- Authored the first Sergio quest in `docs/NPC_BIBLE.md`: repeatable neighbourly smalltalk, several player responses, indirect hunger/fruit clue, Orange trade, 25-credit card reward, Sergio's post-trade departure and scooter unlock.
- Expanded `docs/WORLD_TRAVEL_SYSTEM.md` with the trade, credit, reserved final return ride, persistence and implementation boundaries.
- Existing Living Room pickup currently adds display item `Orange`; canonical inventory ID and GIVE adapter still need verification. Existing scooter/travel systems are not yet connected to this quest in the playable runtime. This is authored design/documentation, not a completed playable implementation.


## 2026-12-21 · Sergio orange-for-card quest runtime slice
- Main `index.html` now includes repeatable Sergio smalltalk choices, the indirect fresh/juicy fruit clue, and GIVE Orange trade. Orange is consumed, `Patinete card` is added with 25 credits, and other items are refused without consumption.
- Quest flags (`sergioCardIssued`, `sergioDeparted`, `patineteCredits`, optional `sergioAskedCard`) are stored through the existing gameplay-state save snapshot. The inventory card currently uses a text `25 CREDITS` treatment, not final card artwork.
- `js/scene/runtime-scene-actors.js` adds scripted rightward walk-off plus hidden actor support; the departed flag restores Sergio as hidden on save/load and scene re-entry.
- Commits: runtime actor support `37ae552cae2667ff0bdfd79e6728cbcb5828e535`; main game integration `1563041b7504b6045bed3ace9b179d55454054d0`.
- Not done: scooter USE gate, Travel Manager adapter using the saved credits, decrement/save synchronization, final reserved return ride and Sergio reappearance. Validation workflows were queued; browser visual/gameplay QA remains outstanding.


## 2026-12-21 · Sergio quest validation follow-up
- First `Validate Scene Lab` run on quest integration commit `1563041b7504b6045bed3ace9b179d55454054d0` failed at an unrelated stale assertion in `tests/scene-schema.test.mjs`: it expected only Bóbi to roam in Juan's Garden and asserted Nigel was absent, contradicting the already-approved change that Nigel also roams there.
- Updated that regression test to expect both Bóbi and Nigel as roaming Garden pets (test-only correction, no scene behavior changed). Test correction commit: `dc927a66a4b1063005a0cabab1e8386b2f541dec`.
- The validation workflow has not yet been observed passing on the corrected head. The deploy workflow for the original quest commit was cancelled after validation failure. Do not claim live deployment or browser QA.


## 2026-12-21 · Sergio talk animation slowed
- User reported Sergio's talk poses changing too rapidly. Runtime now reads a dedicated `talkFrameMs` cadence, separate from walking's `frameMs`.
- Sergio is configured at 1500 ms per talk pose across four frames (6000 ms total); walking cadence remains unchanged. The talk duration is configurable per character via `talkDurationMs`.
- Added/updated runtime timing coverage to verify the first pose holds through 1.5 seconds and advances afterward. Validation workflow still needs to be checked after these commits; no live visual QA claimed.
- Commits: runtime `3768690edb3f96c43e7f119e8c8f217bb1a82acb`, Sergio config `ac9bbe227c77775907d70e5c97576f078210b769`, test `b273247cbcc31d0083f1675865763f0e0d1e3002`.


## 2026-12-21 · Patinete card inventory artwork
- Corrected the temporary text-only inventory treatment. Main game and Scene Lab now map `Patinete card` to `assets/characters/sergio/sergio-patinete-card.png`; the visible inventory renderer creates an image only, with the item name retained as hover/accessibility text.
- Created `Sergio_Patinete_Card_v01.zip` containing exactly one transparent PNG at the canonical asset path. User must import it through Upload Manager before the icon can render in the live game.
- The card artwork depicts Sergio's Patinete Rental card with 25 rides. Dynamic remaining-credit display/update still needs implementation when ride credits are connected to Travel Manager.
- Code commits: main game `40323256a7b7555e1777ebd9dac7587843ef17f2`; Scene Lab `c1b60ca774a0aded167d076d17ac1199344f2bb7`.


## 2026-12-21 · Sergio LOOK speaker portrait fix
- User confirmed Sergio's existing speaker portrait already appears during TALK but not LOOK. No new portrait asset is needed.
- Updated the main runtime LOOK branch to explicitly set the active speaker to Sergio before and after rendering the LOOK response, matching the existing TALK behavior. The condition accepts either Sergio's canonical actor ID or display name.
- Commit: `faa9b2fe86c297cac04fc33c2ff49d10702cd381`. Browser verification and deployment remain pending.


## Patinete card inventory visibility fix — 21 Dec 2026

- Inspected the user's uploaded `Sergio_Patinete_Card_v01.zip`: it contains exactly one PNG at the canonical path `assets/characters/sergio/sergio-patinete-card.png`. The image is 384×303 RGBA and its opaque artwork bounds nearly fill the canvas, so excessive transparent padding is not the cause of the one-pixel display.
- The inventory renderer already gives icons 80% of the slot. The card URL was using the same long-lived asset query version as before the user imported the PNG, so a previously cached missing/old response is a plausible cause.
- Added a card-only cache-busting query parameter to the image URL in both `index.html` and `scene-lab.html`; no shared icon sizing was changed.
- Commits: `4068a7de` (main game), `2feaf2c8` (Scene Lab). Deployment and browser verification remain pending.


## NPC speaker portraits on LOOK and TALK — 21 Dec 2026

- Fixed the main game speaker panel to use each targeted character's configured `sprite.portrait` for LOOK and TALK, rather than a hard-coded Juan/Sergio switch.
- TALK now checks whether a custom `hit.talk` is actually a function; actor dialogue text is handled as text, while the runtime actor talk animation is started for character actors.
- Portrait assets remain the existing scene-configured assets; no new portraits were created.
- Source commit: `58620bcb96a748baa6f3831758211eb3f641738c`.
- GitHub Actions run association and browser QA are not yet available; do not claim deployed or visually verified.


## NPC TALK interaction and spacing fix — 21 Dec 2026

- Fixed TALK to read the canonical dialogue from `hit.interaction.talk` when the actor hit-test returns a scene character definition. Previously the branch checked only top-level `hit.talk`, so canonical NPC TALK text was missed.
- Increased actor interaction points from 28 px to 90 px left/right of the NPC anchor so Juan stops with a clear conversational gap instead of nearly overlapping the character.
- Added a runtime actor test asserting the 90 px interaction spacing.
- Commits: `8f757e15` (TALK dialogue), `10a358e0` (spacing), `93e75cbb` (test).
- Automated workflow validation and in-browser QA remain pending.


## Patinete production integration — first player-state slice — 21 Dec 2026

- Rechecked the canonical main branch before implementation. The active runtime registers all canonical scenes from `LSJSceneData`; Outside Juan's Garden and its explicitly authored same-scene scooter return connection are present. The prior handoff note describing a two-scene runtime was stale and is superseded by current source.
- Added `PatinetePlayerState`, which validates Sergio's card against inventory + saved flags and commits exactly one credit only after a completed trip. The final zero-credit state is persisted and surfaced to the host callback.
- Loaded and instantiated the adapter in the main game runtime. Added its test file to the Scene Lab validation workflow and documented the implementation status in `WORLD_TRAVEL_SYSTEM.md`.
- Commits: `63b15cc6`, `a4d3de24`, `a0272c95`, `41e9f2a2`, docs `6674f2b3` / status correction `6379d687`.
- Remaining production work: connect the authored garden scooter hotspot to the bridge, implement actual approach/mount/ride-out/two transit stages/arrival/dismount hooks in the main renderer, connect navigation callbacks and scene transitions, then verify credit persistence and the reserved final return ride in browser QA.


## Patinete player-state test follow-up — 21 Dec 2026

- CI run `50834532807` executed 169 tests: 165 passed, 4 failed. Two failures were in the new player-state tests because Node strict deep equality compared objects crossing the VM realm; assertions now compare the returned fields directly (commit `8ba83436`).
- Two other failures in that same run are pre-existing/outside this slice: runtime actor talk-frame timing expected frame 1 but got frame 2, and Scene Lab canonical hotspot test reported hardcoded NPC/player art paths. These remain unresolved and validation is not green.
- Deployment run `50834532887` was cancelled after validation failure. No live patinete integration is claimed.


## Production patinete demo integration — 21 Dec 2026

- User approved the existing patinete demo as the production presentation. Do not redesign its visuals or substitute another travel flow.
- Added a production host module, `js/scene/patinete-game-runtime.js`, and connected it to the main game `USE` action for the canonical `rental-patinete` hotspot. It uses the actual scene/world registry, Sergio card inventory + saved credits, existing navigation overlay, eight ride frames, two transit screens and 140% riding scale.
- The normal point-and-click approach walk brings Juan to the authored scooter approach point; the demo-style mounted sequence then opens CITY RIDES. Confirmed travel runs ride-out, two transit scenes and the authored same-scene ride-in. Cancelled destination selection consumes no credit.
- Credit decrement is committed after completed travel only. Fixed the card adapter so the final credit can be decremented to zero. Inventory remains image-only; hover text reports the remaining credits.
- Added `tests/patinete-game-runtime.test.mjs` and included the module/test in Scene Lab CI filters and test command.
- Commits: `f804011a` (runtime host), `7c723098` (main-game wiring), `58e5bbbb` (overlay/ride-out tuning), `7f7286ce` (asset cache + hover credits), `e5beb611` (CI), `e8577197` (integration test), `750f7280` (final-credit persistence).
- Still required before calling this done: inspect CI results, run browser QA in the deployed game, confirm all demo images load, verify cancel and 25-to-0 persistence, and confirm the deployment. No deployment or browser QA is claimed here.


- Follow-up: after ride completion, the production host now writes Juan's walking position to the authored arrival anchor (offset to the same standing position used by the demo) before removing the overlay. Main-game asset cache version was bumped. Commits: `78fe357e`, `6878f157`, `1be6b46b`.
- Latest CI for main-game wiring commit `6878f157`: new patinete integration tests pass; overall Validate Scene Lab remains failed at 170/172 because of two unrelated existing assertions: runtime actor idle/talk frame expectation (test 76) and Scene Lab hardcoded NPC/player art path audit (test 135). Deploy job was cancelled by the validation gate. Do not claim production deployment or browser QA.


- Final CI/deploy checkpoint: commit `b5740a9836712ce2fe4d212210c361f9ac88b7f7` passed Validate Scene Lab (run 468) and deployed successfully through Deploy Leisure Suit Juan (run 1482). The previous test failures were resolved with focused test corrections. The live game now contains the production patinete integration; visual/browser QA and an actual player journey still need confirmation.


## Juan patinette ride animation v05 integrated in source — 21 Dec 2026

- User reviewed the v05 ride cycle in Patinette Preview and approved it for processing into the game.
- The eight canonical asset filenames remain unchanged. The v05 frames are 321×434 RGBA with binary transparency; inspection confirms the shared visible wheel/deck baseline at row 425.
- Updated `js/scene/patinete-game-runtime.js` to anchor the approved v05 frames using `(434-425)/434`, preserving the existing 140% ride scale and travel flow.
- Updated `patinete-preview.html` and `patinete-route-preview.html` to use the same v05 baseline and new cache versions.
- Source commits: `cda8f35c` (production runtime), `1eea7429` (ride preview), `e4fc52e0` (route preview).
- Automated regression coverage for the production v05 anchor has been added. Deployment and in-game browser QA remain to be verified. No changes were made to card credits, route rules, saves, or transit stages.


## Compact dialogue overlay and shared engine — 21 Dec 2026

- User approved the compact in-scene dialogue mockup and clarified that the lower speaker/status panel must remain: it is reserved for cues, clues and all game information.
- Added js/scene/dialogue-engine.js, a reusable data-driven turn-based dialogue controller. Each node displays an NPC line and its contextual choices; selecting a choice immediately advances to the next NPC node; no extra confirmation click is required. Conditional choices evaluate current game flags. End conversation is always available.
- Integrated the compact purple/gold overlay into the playable index.html, over the top of the scenery without resizing the 960×540 canvas. The lower information panel and speaker portrait remain in place.
- Migrated the existing Sergio conversation into node data without adding new story facts. Sergio is the first integrated conversation; other NPCs need their authored dialogue data connected to this shared engine before their conversations use branching choices.
- While dialogue is active, scene clicks, verb changes and save/load are blocked. Inventory selection is also guarded.
- Added tests/dialogue-engine.test.mjs for initial NPC line/choice rendering, Juan reply then NPC continuation, live flag conditions and conversation ending.
- Commits: engine b8fea87e, tests 40f7a63a, initial runtime integration b4829385, newline correction cfad4ea3, input lock e93be917.
- Source checks confirm the overlay CSS, script load, engine initialization, Sergio engine entry and input guards are present. Automated test execution and browser/mobile visual QA have not yet been confirmed. No deployment was performed.
- Next: execute the dialogue tests in CI, verify mobile/desktop in browser, then connect authored NPC dialogue data one character at a time. Do not imply all NPC scripts are already authored.


## Patinette runtime corrections — 21 Dec 2026

- Fixed first-use disappearance by preloading the source/transit backgrounds, parked scooter, walking frames and all eight ride frames before the runtime locks the scene or mounts its overlay. Failed asset loading now aborts cleanly and reports the error.
- Reduced Juan's riding animation scale from 100% to 85%; this applies only to the combined Juan + moving patinete frames. The parked scooter and walking sprite remain unchanged.
- Increased movement speed from 0.34 to 0.374 logical pixels per millisecond, exactly 110% of the previous speed. This applies consistently to approach/departure, transit and destination arrival.
- Hardened repeated-use cleanup: remove any stale patinete overlay before mounting, close and release navigation, remove the canvas, clear animation/image references and reset animation handles on finish.
- Updated the main-game USE handler for asynchronous startup and expanded runtime regression assertions.
- Source commits: runtime `86b30ecc`, main-game handler `f49362db`, tests `207d3cdc`, test formatting correction `02fa6527`.
- Automated CI and in-game browser verification are still pending. In particular, repeat the first-use and second-use sequence in the live game to confirm Juan stays visible and no duplicate scooter remains.


- Follow-up scale adjustment: user clarified that only the moving Juan + patinete animation should be 85%. Runtime and regression assertion updated; parked scooter and walking scale are untouched. Commit: 8b8db97d.


## Patinette duplicate parked scooter correction — 21 Dec 2026

- Root cause found in `PatineteGameRuntime.draw()`: the parked scooter asset was still drawn during the `mounted` phase, behind the combined Juan + moving scooter ride frames.
- Changed parked-scooter rendering to `approach` and `dismounted` only. It disappears as soon as Juan mounts; the moving ride animation remains the only scooter shown during departure, transit and arrival. Walking and parked-scooter scale are unchanged.
- Added regression assertions for the parked-scooter phase condition.
- Commits: runtime `7eefee6bdb38e78be9154552f1ace2e3bc6fdb45`, test `6cad9bf94d30434678e3a47325bb8a24e3054f0a`.
- Deployment and in-game visual verification still pending.


## Sergio patinete inventory card asset — 21 Dec 2026

- Created a new 256×256 RGBA transparent inventory icon at `assets/characters/sergio/sergio-patinete-card.png`.
- The inventory already references this exact asset path. Updated the per-card cache token to `20261221-sergio-card-v2` so the replacement is fetched rather than the old transparent/incorrect cached image.
- Packaged the PNG and exact target path in `Sergio_Patinete_Card_Upload.zip` for Upload Manager. The Cloudflare asset itself is not uploaded yet; it must be applied at the exact path above before the icon can appear in the live game.
- GitHub commit: 89e219255eb5de20344ce76cc7572f2640c9a141.


## Inventory strip redesign — 21 Dec 2026

- Replaced the visually compartmentalized inventory presentation with one continuous, horizontally scrollable purple bar. An opaque bar surface covers the vertical separators baked into the interface background in the inventory region.
- Reduced item button width from 22% to 17%, item height to 78%, image size from 80% to 68%, and inter-item gap to 1.5%. Items remain individually clickable and selectable.
- Scroll direction remains horizontal; no inventory data or item behaviour changed.
- GitHub commit: `3fb76c7d8b9e7d68de2fc76a36501b35ddd72b23`.
- Requires live visual QA at desktop and mobile widths; no deployment or visual verification claimed yet.


## Inventory sizing refinement — 21 Dec 2026

- Restored the inventory bar geometry to its prior placement and height (`top: 8%`, `height: 62%`).
- Set item image dimensions to 75% of each item button. Item buttons again fill the bar height; item width remains 17%.
- Set horizontal gap to 3% as requested.
- GitHub commit: `a2415c9f137f000ed567a2174b0dc99d6577ada5`. Visual verification remains pending.


- Position correction after visual feedback: inventory strip moved down to `top: 13%` while retaining the original `height: 62%`. Item size remains 75%, gap remains 3%. Commit: `7943b49223322c213438df144bada84919f264dd`.


## Inventory dimensions clarified — 21 Dec 2026

- Restored the inventory bar itself to the exact pre-redesign geometry: `top: 8%` and `height: 62%` (not a taller/shorter bar).
- Set each inventory item button to `height: 75%` of the original item height. Item artwork remains 75% within the item button; horizontal gap remains 3%; continuous scroll strip remains.
- GitHub commit: `d15a4df1f2cca85e63163251f0502c3b4d72175e`.


## Inventory visual refinement after screenshot — 21 Dec 2026

- Kept the inventory container at original geometry (`top: 8%`, `height: 62%`) and item buttons at 75% height, with 3% gap.
- Removed the conspicuous dark-blue gradient panel, gold top/bottom borders and shadow from the scroll strip. Replaced with a flat purple fill to blend into the existing interface while masking baked-in vertical dividers.
- Fixed double scaling: inventory image now fills its 75%-height item button (`100%` of button), rather than being scaled to 75% a second time.
- GitHub commit: `d4afcb068dc674cafb115539550997548207153b`. Awaiting live visual QA.


## Inventory strip vertical fit correction — 21 Dec 2026

- User confirmed the scroll strip should match the vertical height of the gold triangular side scroll controls and must not overlap SAVE/LOAD.
- Adjusted inventory overlay geometry to `top: 18%`, `height: 48%` within `#controls`, aligning the strip to the arrow zone rather than the previous oversized 62% region.
- Item button height remains 75%, image fills the item button, horizontal gap remains 3%. Continuous flat scroll strip retained.
- GitHub commit: `b863b6ee3bf0887ee96caf1483ab1765d2c3ba60`. Awaiting live visual confirmation.


## Inventory arrow scrolling — 21 Dec 2026

- User approved clickable left/right gold arrow controls.
- Added transparent hit areas over the existing gold triangle artwork; left/right buttons scroll the inventory horizontally by 72% of its visible width with smooth motion.
- Removed the CSS fill from the inventory viewport so the underlying interface artwork shows through; items remain individually clickable. Existing item dimensions and 3% gap unchanged.
- GitHub commit: `dbe88284c3545d629c47fcb0112e7a6680ea56f2`. Verify arrow hit targets against live screenshot and test with overflow content.


## Inventory arrows conditional visibility — 21 Dec 2026

- Left/right arrow hit areas are hidden and disabled while all inventory items fit in the visible strip.
- They become visible and active only when `scrollWidth` exceeds `clientWidth`; overflow state is recalculated after inventory rendering and browser resize.
- Existing smooth scroll action and item dimensions remain unchanged.
- GitHub commit: `b8d34180ffda53249571f7f36acf1e9dfd81b9d4`.


## Compact HUD relocation — 21 Dec 2026

- Removed the top title/score/action header from the game layout.
- Moved SCORE and ACTION into two stacked compact blocks in the former left portrait area of `interface-panel.png`, overlaying the portrait. The verbs remain in their existing grid to the right.
- Kept the scene/location ribbon above the game view.
- HUD element IDs (`score-value`, `current-action`) are unchanged, preserving `updateHud()` behavior.
- GitHub commit: `6c958dadf9c3d4a7376966fdb73fe9485dcbe49d`.
- Note: the portrait is visually covered by the new HUD overlay; the underlying PNG is not yet destructively edited. Inventory artwork cleanup remains a separate asset task.

- Follow-up visual masking: added a dedicated opaque purple `#portrait-mask` across the full former portrait area (preserving the lower gold frame) so no part of Juan's old portrait remains visible around the SCORE/ACTION blocks. Commit: `f02b890b88f99fb8c23f6941765b6b5959beaabd`.


## Speaker portrait simplified — 21 Dec 2026

- Removed the separate border, panel gradient and drop shadow around Juan's speaker portrait in the lower status area.
- The portrait now sits directly on the existing status-bar background, using contain sizing and bottom alignment; the speaker name remains directly beneath it.
- No speaker/status element IDs, dialogue behavior, or outer status-panel geometry changed.
- GitHub commit: `67dab3c2df40a5c314e84c5ece796071483a9531`.
- Browser/visual verification remains pending.


## Full-width interface v06 integration — 27 Dec 2026

- Integrated the approved eight-button visual layout into the playable runtime's HTML controls. The grid now matches the artwork's four-column × two-row layout and occupies the left 57.2% of the 1672×237 interface strip.
- Visible actions: LOOK AT, USE, PICK UP, TALK TO, OPEN / CLOSE, WALK TO, GIVE, PUSH / PULL. WALK TO maps to the existing WALK engine command.
- OPEN / CLOSE and PUSH / PULL each remain separate engine verbs. Their shared visual buttons alternate between the two underlying commands on successive clicks; the ACTION selection/status text continues to use the exact engine verb.
- Removed the old SCORE/ACTION HUD overlay from the artwork area. Inventory and SAVE/LOAD hit areas were repositioned to match the v06 artwork; the speaker/status area below the strip remains a separate HTML/CSS layer.
- Source commit: `18a43fd4b1da5106735d49a9b36430cdf63d3a84`.
- Artwork package: `LSJ_interface_panel_v06_upload.zip`, containing `assets/interface-panel.png` at 1672×237. It still needs to be imported through the Upload Manager to replace the Cloudflare asset. Do not claim the new artwork is live until that import and browser QA are complete.
- Automated CI and visual browser QA pending.


## Garden hidden ring item and Ferri dependency — 27 Dec 2026

- Created a 128×128 transparent VGA-style inventory icon for the hidden ring: `assets/ring-inventory.png`. Upload package: `LSJ_Ring_Item_v01_upload.zip` (contains that exact asset path). The asset still needs importing through Upload Manager / Cloudflare KV before it can render in the live game.
- Added inventory icon mappings for `Ring` and future `Crowbar` items in `index.html`. The Crowbar mapping is reserved; no Crowbar asset or item has been created yet.
- Updated the Juan's Garden terracotta-pot description to identify the ring tucked beneath the heavy pot. Updated the failed pickup feedback to explain that Juan needs a tool to lever the pot up.
- The ring is not granted to inventory yet. The intended puzzle remains: find Crowbar in the future Ferri scene, use it on the flowerpot, reveal the ring, then pick up Ring.
- Important future task: when creating the Ferri scene, place a Crowbar pickup there and add its inventory icon/asset. Then implement the Crowbar + flowerpot interaction, pot-revealed state, and Ring pickup. Do not make the ring collectible before that sequence.
- Commits: inventory icon mappings `e828c03e3be53f3a7e49003ab4bc20f01581916e`; garden text/feedback `55093392e4772153fdb72b7cc82b233d525078bc`.
- Browser/CI verification pending; no claim that the ring asset is live until Upload Manager import and visual check.


## MariCarmen Garden commitment dialogue — 27 Dec 2026

- MariCarmen now refuses casual TALK before the Ring is given, explaining she wants Juan to show meaningful commitment.
- Giving the Ring to her consumes the inventory item, sets persistent gameplay flag `mariCarmenRingGiven`, starts her authored dialogue, and triggers her prepared glamour walk cycle. The prepared glamour idle is used afterward.
- No Ferri scene or Crowbar placement was invented or created. This dialogue beat does not declare an engagement or marriage.
- Commits: dialogue/use flow `52492489cce6236ffc3d6a1a9502c9a6e71b01e4`; actor glamour animation `9100d92f624e55220b26ddfcc13d964fa96bb60d` and renderer follow-up `34b34095beee5aaeebb170c89912c8b2fa90fc91`; actor regression test added separately.
- Automated validation and live browser QA pending. Verify that giving the Ring removes it, MariCarmen completes the glamour walk, and the flag survives save/load.


## Garden hidden-ring LOOK clues — 27 Dec 2026

- Updated the Terracotta flowerpot LOOK description: confirms the ring is trapped beneath the base, Juan can see the band and a glint from its setting, cannot reach it through the narrow gap, and the heavy pot barely shifts when nudged. The clue explicitly suggests a sturdy, narrow lever without naming the Crowbar or Ferri.
- Scene data commit: `1366020bf87707bad6af6c4d2a91b340d5af9531`.
- No puzzle state or pickup logic changed. Live browser QA pending.


## Scene Lab interface sync — 27 Dec 2026

- Scene Lab control strip now mirrors the approved eight-button game layout: LOOK AT, USE, PICK UP, TALK TO, OPEN / CLOSE, WALK TO, GIVE, PUSH / PULL.
- OPEN/CLOSE and PUSH/PULL retain their separate underlying verbs and toggle through the paired visible buttons, matching the game runtime.
- Verb hit-grid now uses four columns × two rows at the game positions. Inventory overlay is repositioned and narrowed to the approved right-side footprint, with 17% item slots and 75% item height. Save/load hit areas match the new artwork positions.
- Speaker/status section remains a separate area below the strip. Scene Lab's independent editing tools and scene interactions were not otherwise changed.
- Commit: `7b13379b0bdedadb0d8bba8d9c8acae6de5ee870`.
- Browser visual QA pending.


## Character LOOK portraits — 27 Dec 2026

- Main game LOOK action now selects `sprite.portraits.look` for character hotspots, falling back to `sprite.portrait`. TALK selects `sprite.portraits.talk`, falling back to `sprite.portrait`.
- This fixes MariCarmen's Garden LOOK portrait specifically: it now uses `assets/characters/maricarmen/portraits/maricarmen-look.png`; TALK uses the corresponding `maricarmen-talk.png` face.
- Scene description text and interaction flow are unchanged. Commit: `417ba2f65ef242b4a930ed9dfc3dde9d326cd057`.
- Automated validation/deployment and live visual QA pending.

## Sergio walk-off screen-edge snap fix — 27 Dec 2026

- Root cause: `RuntimeSceneActors.update()` applied normal walkable-floor correction before processing `walkingOff`. As Sergio crossed the right screen boundary, navigation treated his intentional off-screen position as invalid and snapped him back to the nearest walkable point. The walk-off step then moved him right again, producing the visible side-screen twitch.
- Moved the scripted walk-off branch ahead of floor correction. Sergio can now leave the authored walkable area, and once his full sprite clears the scene boundary he is marked hidden and all movement state is cleared.
- Added a regression test that simulates a floor boundary at the screen edge and verifies monotonic departure, no nearest-walkable snap, hidden state, and no subsequent drawing or hit-testing.
- Commits: runtime fix `52b5bdab6699a270770b520d7d1cb764ab8f0bfa`; regression test `32fcea7bbaa764b271c96b694a02e0ceeab2eacd`.
- Scene Lab validation workflow is configured to run for both changed paths on push to `main`. CI result and live browser verification are pending. Do not mark the visual bug closed until Sergio's Orange handover walk-off is observed in the deployed game.

## Scene Lab published scale restore — 27 Dec 2026

- Fixed Scene Lab reload behavior: when a scene is reset/selected, the editor now performs a read-only GET of that scene's published gameplay snapshot and restores the published Juan/NPC depth multipliers into the editor's in-memory scene definition.
- This addresses the mismatch where publishing reported “scale included” but refreshing Scene Lab displayed the static GitHub scene defaults because the editor never hydrated its scale controls from the published snapshot.
- No scale values, collision polygons, exits, or canonical scene data were changed by this code fix. It only reads the published snapshot and applies its depth multipliers to the current editor session.
- Commit: `02acff0feb7590e04a579d736a92872f8e183a13`.
- Automated validation and deployed browser refresh test are pending. Verify Juan/NPC percentages remain after refreshing Juan's Garden Scene Lab; also verify the published runtime uses the same multipliers.

## State-aware OPEN / CLOSE action — 27 Dec 2026

- Main game and Scene Lab now resolve OPEN/CLOSE against the clicked hotspot's current object state at interaction time. Closed objects execute OPEN; open objects execute CLOSE, regardless of which half of the paired toolbar button was last selected.
- The active toolbar verb and HUD are synchronized to the resolved action before dispatch, so existing per-hotspot action mappings and feedback remain in use.
- Only hotspots with a declared `stateKey` use this resolution; unrelated actions and objects remain unchanged.
- Commits: main runtime `1993298d126e24d16ad219d4d523430d02f27815`; Scene Lab `b49bdd5e3778c22129677c6058912b40610b7add`.
- Automated validation and live interaction QA pending. Test both directions on the bedroom drawer, window/shutters, dresser and wardrobe, and confirm locked bedroom door still reports its locked feedback when OPEN is requested.


## Puzzle & Plot Bible created — 27 Dec 2026

- Added `docs/PUZZLE_PLOT_BIBLE.md` as the canonical continuity ledger for puzzle dependencies, clues, inventory chains, object states, persistent flags, NPC knowledge, dialogue gates, consequences and plot chronology.
- Seeded it only from current documented facts: MariCarmen's Ring commitment beat and Clara's special drink state change. Unknown ingredients, item IDs, chronology and outcomes remain explicitly TBD.
- Logged a continuity conflict (C-001): older project history says Ring under the Garden pot with Crowbar prerequisite; current Scene Bible says key fob under the pot, purpose unassigned. No assumption made and no implementation changed.
- Commit: `a67281d61b1269c42e8e0d56789a93316046e3e1`.
- Going forward, record every approved puzzle/plot decision in this bible and cross-update affected scene/NPC docs, OPEN_TASKS and handoff. This is documentation only, not a gameplay code change.


## Puzzle & Plot Bible expanded — 27 Dec 2026

- Expanded `docs/PUZZLE_PLOT_BIBLE.md` using current NPC Bible, Scene Bible, World Travel System and 27 Dec session audit.
- Added PZ-003 Sergio's Orange-for-25-ride-card quest, the full travel-card constraints, PZ-004 Bedroom Brass-key gate, SYS-001 world/patinete continuity, cast notes and inventory/state reference table.
- Recorded Sergio's hint chain: he describes something fresh/sweet/juicy without naming the orange or its Living Room location; the player should infer the orange bowl. Giving the Orange consumes it and issues the card; other items are refused. Card issuance/departure and credit count must persist.
- Recorded the Bedroom door's Brass-key gate and the known exit/hotspot bypass bug as a defect, not an intended solution. Door destination and Brass-key acquisition remain TBD.
- Garden pot ambiguity remains unresolved. Current audit says the pot only gives a LOOK clue and blocks PICK UP; no pot-lift, Crowbar use, Ring reveal or pickup logic is implemented in canonical scene data/runtime.
- No gameplay code changed. Browser QA and save/load verification remain outstanding where stated.
- Bible commit: `e96ac26b3afaeb96c980289bdb7a4d68a5c42424`.


## Scenic landmark variety rule — 27 Dec 2026

- Added the approved art-direction rule to `docs/PRODUCTION_RULEBOOK.md`: the castle is not a mandatory background element in every scene. Choose distant landmarks per scene viewpoint; some scenes show the castle, others a different relevant landmark or no prominent landmark. Record approved scene-specific views; do not infer geography/routes from background imagery.
- Rulebook commit: `836dd7f80ec1f1115e5ea5460a5ca5e4c156667e`.


## Sergio departed-character hotspot cleanup — 27 Dec 2026

- Root cause: the animated Sergio actor was correctly hidden after his walk-off, but the Garden's separate canonical scene hotspot (`sergio`) remained in the static runtime hotspot array. Once the actor disappeared, clicks still hit that stale rectangle.
- Runtime hotspot hit testing now supports excluding IDs; `hitAt()` excludes only Sergio's static hotspot in Juan's Garden when persistent flag `sergioDeparted` is true. Other Garden hotspots and Sergio's normal pre-departure interaction remain unchanged. The flag is already restored on save/load.
- Added regression coverage for excluded character hotspots while preserving canonical scene data.
- Code/test commits: pending CI and deployment.


## Exit Editor hotspot synchronization fix — 27 Dec 2026

- Root cause: Game Runtime loaded published scene snapshots asynchronously, but constructed `runtimeHotspots` immediately from the pre-publication Scene Registry. The startup input gate waited for scene loading, yet the hotspot array was never rebuilt. Exit rectangles could therefore be current while clickable hotspot geometry remained stale.
- `js/scene/runtime-hotspot-adapter.js` now matches each authored exit rectangle to its overlapping hotspot and copies the exact `bounds` geometry into that hotspot (including clearing stale sub-regions for the matched doorway rectangle). This makes the Exit Editor rectangle authoritative for the clickable exit target without changing the authored approach points.
- `index.html` rebuilds all runtime hotspots after published scene data has settled, before gameplay input is enabled.
- Added regression coverage in `tests/runtime-hotspot-adapter.test.mjs`: a simulated published Ferri interior exit with changed bounds must move the clickable hotspot exactly and stop clicks in the stale area.
- Commits: adapter `2b712523e959bca105e83aaf35df7b754d62ea5c`; runtime `2ee2724d76235ef7656ce312b4a6a798a1aff638`; test `a5a60df2755ba156c067508c71ba63d952a772de`.
- Validation workflow #630 and Pages deployment #1811 were triggered by the test commit and were still running at the time of this note. Do not mark the fix deployed or verified until their results are checked.
- Live Cloudflare published Ferri snapshots could not be fetched from this environment, so their current authored coordinates and the live doorway appearance still need browser verification. No existing Exit Editor rectangles were changed.


### Validation and deployment result — 27 Dec 2026

- Follow-up refinement: exit-bound synchronization is explicitly enabled only for scenes whose published Cloudflare snapshot was successfully loaded. Canonical fallback scenes and local/unpublished drafts retain their existing canonical hotspot rectangles. This prevents unpublished draft geometry from leaking into gameplay.
- Added regression coverage for both cases: published exit bounds override the matching hotspot; fallback scene geometry remains unchanged.
- Final validation workflow #633 passed on commit `68d31d91cb84e1948ff97d9407e55fc805072579`.
- GitHub Pages deployment workflow #1820 succeeded on the same commit. The fix is deployed to Pages; live Cloudflare snapshot readback and in-browser Ferri interaction QA are still outstanding because the Worker endpoints were not reachable from this session.


## Ferri Exterior ground-plane correction — 27 Dec 2026

- Visual report: Juan appeared to air-walk in front of Ferri when the player clicked high on the storefront.
- Root cause in canonical scene geometry: Ferri Exterior's walkable forecourt began at `y=365`, while the rendered pavement begins much lower. The storefront obstacle ended at the same incorrect boundary, allowing the display/storefront to be treated as floor.
- Corrected `ferri-exterior-forecourt` top edge and `ferri-storefront-and-window-wall` bottom edge to `y=430` (logical 960x540 scene coordinates).
- Moved Ferri entrance object and hotspot approach points to `(240,455)` and `(300,455)`, safely on the forecourt. The authored exit rectangle remains unchanged. Automatic scooter arrival still derives its threshold from Exit Editor bounds; `makePath` now resolves that threshold to the nearest valid forecourt point.
- Regression test verifies storefront points are not walkable, high clicks resolve only to the actual forecourt, the path remains walkable, and entrance approach points are valid.
- Code commits: scene `106f6ea17be5a469fceeeb0d0651a51c0553258c`; navigation test `f845889745d165843db9ef17689deb647a8cc128`.
- Validation workflow #638 passed. Pages deployment workflow #1828 succeeded with the scene and runtime changes; workflow #1829 was triggered for the final test-only commit.
- Browser visual QA remains to be done on the actual mobile viewport. Do not adjust other scenes' ground planes based on this Ferri-specific correction.


## Ferri Interior exit hotspot reliability — 27 Dec 2026

- User reports Ferri Interior doorway/stockroom hotspot alignment is wrong and the scene cannot be exited.
- Current canonical geometry still contains provisional hotspot rectangles: shop entrance `(125,95,160,315)` and stockroom door `(625,145,150,240)`. Do not claim these match the artwork. Visual alignment remains pending inspection of the actual Ferri Interior base artwork.
- Runtime root cause: `syncExitBounds()` previously only resized an existing hotspot when an Exit Editor rectangle overlapped it. A published exit moved away from its old hotspot could therefore have no clickable hotspot at all.
- Runtime hotspot adapter now creates an independent actionable `LOOK`/`USE` hotspot directly from any authored exit rectangle that has no overlapping hotspot. Existing matching hotspots continue to be synchronized to the published exit bounds.
- Added regression test for a published Ferri exit rectangle that is disjoint from the old canonical hotspot.
- Commits: adapter `1aa91b368bed4d5b12f0d62a05dcca9ab1b215d8`; test `2bcb2e20496127d6ef09c7a9591d388ab61ed9c1`.
- Pending: validation workflow #639 and Pages deployment #1835; verify both before calling the runtime fix live. Also obtain/inspect the actual Ferri Interior base image and align the entrance, stockroom door, counter and walkable approaches to visible artwork. Do not invent coordinates without that image.


### Follow-up refinement: exit-to-hotspot matching

- Regression initially exposed that a moved Ferri exit rectangle could overlap an adjacent Tool Wall hotspot and incorrectly resize that unrelated hotspot. Matching now requires the exit rectangle's centre to lie inside the candidate hotspot, not merely any overlap.
- If no containing hotspot exists, runtime generates a separate `authored-<exitId>` hotspot from the exact published exit bounds with `LOOK` and `USE` verbs. This keeps the exit reachable without hijacking neighbouring hotspots.
- Final runtime adapter commit: `9c08a7a61863ffde6eea116734884b25200f7bf7`. Deployment #1840 pending at handoff. Visual artwork alignment for Ferri Interior remains blocked on access to its actual base image/screenshot.


## Ferri Interior artwork alignment and interaction pass — 27 Dec 2026

- Used the user-supplied full-resolution Ferri Interior screenshot as the visual coordinate reference (1099×622, mapped to the 960×540 scene canvas).
- Replaced provisional Ferri interior geometry with a floor plane beginning at y=405, collision footprints aligned to the left/right shelving and front counter, and a clear walkable aisle to the stockroom doorway. Juan's entry and interaction approaches are placed on grid-aligned reachable floor points.
- Repositioned the front entrance hotspot to the actual left-hand open doorway and added an explicit `hotspotId` binding from `exit-ferri-exterior` to `ferri-interior-exit`. Runtime exit sync now only resizes an explicitly bound hotspot. If the authored exit rectangle is elsewhere, it receives its own independent clickable hotspot instead of hijacking a nearby fixture.
- Aligned the stockroom doorway hotspot to the visible door and added OPEN/CLOSE state actions.
- Added LOOK/USE hotspots for the counter, cash register, tool wall, shelving, Villena calendar, Los Vicentes poster, fire extinguisher and ceiling lights.
- Added six pick-ups to the Ferri inventory: Adjustable Wrench, Pliers, Screwdriver, Red Paint, Metal Bucket and Utility Rope. Each pickup has its own action, score and one-time flag.
- Added regression coverage for geometry, walkable approaches, independent exits, inventory pickup and stockroom door state.
- Current implementation commits include scene data `4d819e8a59cb43ed44a5355cab9d2382f5100987`, hotspot adapter `a5619c0b8b49d9d343f2e645722bad1fc74a1ce2`, and current test changes through `116fe0b22ee9d9358430d6631bb54c94c7b8de44`.
- Validation workflow #655 and deployment #1859 are queued/running at handoff. Do not claim final live status until those complete and browser QA confirms that the exit and pickups work in-game.
- Future puzzle continuity: these six items are available inventory ingredients, but no larger Ferri puzzle chain or story dependency is declared yet. Do not invent puzzle solutions without adding them deliberately to the story/puzzle bible.


### Verification update — 27 Dec 2026

- Scene Lab validation workflow #656 passed: 218 tests passed, 0 failed.
- GitHub Pages deployment #1864 completed successfully for commit `28f9b16d5731448d29f964acbca3a732418e340b`.
- Remaining QA: open the live Ferri Interior in a browser and manually verify exit transition, stockroom door actions, pickup verb visibility, inventory collection and collision feel. Automated CI is green; live gameplay QA has not yet been performed.


## Project-wide puzzle and interaction standard — 27 Dec 2026

- User requested a higher creative/design bar: goose eggs, dummies, item-on-item combinations that create new items, and richer adventure-game interactions.
- Added `docs/PUZZLE_DESIGN_STANDARD.md` as the required project-wide playbook. It covers interaction coverage, inventory categories, item-on-object use, item-on-item crafting, eccentric objects, fair clue layers, contextual wrong-use responses, puzzle-chain architecture, persistence and anti-softlock rules.
- Updated `docs/PUZZLE_PLOT_BIBLE.md` to adopt the standard and record the six Ferri pickups as implemented but not yet assigned to a canonical puzzle chain.
- Goose eggs, dummies/mannequins/decoys, costume pieces, animal-related objects and local curiosities are creative prompts, not yet canon items or approved puzzle solutions.
- Next: audit every active scene; establish a canonical item registry; design one fully documented multi-step crafting puzzle; then inspect current inventory/runtime architecture before implementing generic item-combination support. Test persistence, duplicate prevention, wrong combinations and softlock safety.
- Do not silently decide the Garden pot item conflict, Clara's drink recipe, Brass-key acquisition or Ferri item uses as part of this broader strategy.


## Ferri exit return position — 27 Dec 2026

- User supplied the updated Ferri exterior artwork and requested Juan to appear in front of the exit when leaving Ferri.
- Moved exterior entry point `from-interior` from the old left display-window location `(245,455)` to the pavement in front of the central double doors `(690,455)`, facing up.
- Moved the exterior Ferri entrance hotspot, object anchor/approaches and `exit-ferri-interior` bounds to the central double-door artwork. Door bounds `(480,135,410,290)`; approach points `(650,455)` and `(730,455)`.
- Updated `tests/navigation.test.mjs` to assert the authored entry is on the pavement in front of the door and reachable via the scene navigator.
- Source commit `4fe8e8f0`; regression test commit `2118e7fd`. Validation workflow #658 and Pages deployment #1876 were queued at handoff. Verify both before claiming deployment. Browser visual QA remains required.


## José's Ferri stock / Clara drink barter — 27 Dec 2026

- User clarified that the six Ferri pickups are shop stock, not free starter tools. If Juan tries to leave with unpaid stock, José stops him, tells him to return the goods and they are removed from inventory.
- User also established José's quest: he knows a magic drink that makes Clara a wild romantic beast; Juan must bring José the ingredients, and José rewards one tool per ingredient. Exact ingredients, source scenes and tool mapping are intentionally TBD, not invented.
- Added js/scene/ferri-shop-ledger.js with the six Ferri merchandise entries and an idempotent unpaid-stock confiscation helper. Confiscation resets the pickup flag so the item can be found again. Paid tools are protected by per-item flags named ferriPaid_<pickupFlag>.
- Updated index.html to load the ledger, show text labels for inventory items without dedicated icon art, and run José's confiscation dialogue before the Ferri exit transition.
- Added tests/ferri-shop-ledger.test.mjs covering unpaid confiscation, paid-item retention, repeat attempts and pickup reavailability.
- Updated PUZZLE_PLOT_BIBLE.md (PZ-002), NPC_BIBLE.md (José), SCENE_BIBLE.md, OPEN_TASKS.md and PROJECT_MEMORY.md.
- Validation workflow #659 passed: 218 tests, 0 failures. Deployment #1888 was in progress at handoff; verify completion before claiming live.
- Remaining: José's visible production actor and full conversation, exact ingredient list and source scenes, one-tool-per-ingredient reward exchange and paid flags, item-on-NPC GIVE, drink crafting and Clara state activation.


## Ferri first-tool test clarification — 27 Dec 2026
- Juan chooses any one Ferri tool as his target, then one fake customer request sends José to the stockroom. There is only one distraction opportunity across all tools.
- It is not a per-tool or repeatable distraction system. The one-time opportunity persists across scene revisits and save/load.
- The unpaid chosen tool must be returned before Juan can exit Ferri. Returning it does not reset the distraction or permit another attempt.
- Other Ferri tools remain governed by the approved ingredient-for-tool barter quest.


## Implementation handoff — Ferri one-shot distraction and ride scale (27 Dec 2026)
- `data/scenes/scenes.js`: Ferri counter USE action is the fake customer request. It sets persistent `ferriJoseDistractionUsed` and `ferriStockroomDoorOpen` flags. All six merchandise pickup actions require the distraction-used flag and set `ferriToolAttempted` on pickup.
- `js/scene/runtime-scene-action-adapter.js`: `say` actions can set flags; pickup actions support `requiresFlag`, and block a second Ferri merchandise pickup after `ferriToolAttempted`.
- `index.html`: repeated counter request is blocked; attempting to pick another stock item is blocked; unpaid stock is still confiscated at the exit.
- `js/scene/patinete-ride-animation.js`: ride render height is multiplied by 0.9; normal walking renderer is untouched.
- Artwork generated in this work session is a José + six Ferri tools concept sheet. It is not yet split into transparent production assets or wired into the runtime. José's visible sprite/animation remains an explicit follow-up, not a completed feature.
- Validation/deployment workflow was triggered for commit `717ecb6fb0594f3296be9c67dd2aeda456e1c134`; check latest run status before claiming it passed. Later `index.html` update `59cc8e7703040ca0a366174d2bd4ceb6a4eefe4e` may have triggered a newer run.


## PZ-005 handoff — Estudiantes-inspired parade outfit (27 Dec 2026)

- Current approved costume: black outfit, large white gola, black cape and oversized white wooden spoon painted white. This replaces the earlier knight/bucket/hammer concept.
- Reyes owns the black outfit and wants scratch lottery tickets in exchange because he is feeling lucky.
- On receiving the tickets, Reyes immediately gives Juan the outfit. It is dirty: Juan may carry it but cannot wear it until it has been washed.
- Compact remaining requirements: white fabric for the gola, black fabric for the cape, large wooden spoon and white paint.
- Crafting: white fabric -> gola; black fabric -> cape; wooden spoon + white paint -> white spoon. Dirty outfit -> washing -> clean wearable outfit.
- Creative leads only: Reyes may need replacement clothing, potentially a lingerie item Juan acquires elsewhere as a comic follow-up. Also consider a kayak paddle or similar oversized implement as the base for the giant spoon. Neither lead has a confirmed source, interaction or implementation.
- Still TBD: ticket source, washing location/method, sources for the four remaining materials, exact crafting interactions and IDs, final assembly, dialogue/clues and parade mission payoff.
- Do not add separate buttons/thread/scissors/etc. as inventory items. Keep this quest separate from José's Clara-drink barter.
- Superseded: knight helmet, Ferri bucket and hammer are not part of this costume quest.


## José v3 production checkpoint — 27 Dec 2026

- User approved José v3 visual design and explicitly authorised production (`agreed`, then `go`).
- Re-checked current `main` and the production standard. Project art direction is polished, hand-painted late-1990s point-and-click artwork, not pixel art. Juan front-idle reference is 360×540; this is a calibration reference, not a forced NPC canvas.
- Produced a standalone José full-body master pose as RGBA PNG. Source render 1024×1536; visible alpha bounds `(179,12)-(802,1525)`. Registered output `jose-idle-master-v01.png` is 720×1560, preserves source pixels 1:1, with 12px bottom margin and centred silhouette. Light/dark QA previews and manifest are included in `Jose_v3_master_pose_package.zip` supplied in chat.
- The master has clean transparent alpha and passed basic dimensions/alpha-bounds inspection. This is one static pose only, not a completed idle loop or animation package.
- Rejected generated multi-frame boards: backgrounds/labels/edge contamination and inconsistent frames make them unsuitable as production sprites. Do not crop them.
- Next: produce individual idle/talk frames, walking cycles needed by Ferri movement, counter/work interaction and speaker portrait. Each needs fixed canvas, stable foot anchor, genuine RGBA, frame-by-frame inspection and manifest. Integrate José into Ferri only after assets pass QA and inspect current actor/scene definitions again.
- No game runtime code changed and nothing deployed. Ferri currently has no José actor in `scene.characters`.


## José first Ferri runtime integration — 27 Dec 2026

- Added José as a stationary NPC in Ferri Interior, using the confirmed Upload Manager destination path for his approved static master pose.
- Added actor clipping so the visible upper body appears behind the counter and the clickable region follows the clipped area.
- The existing `ferriJoseDistractionUsed` flag now hides José, preserving the existing one-time stock access gate.
- GitHub commits: scene `3b16564f`, actor clipping `6c41d236`, runtime visibility `1a4c1287`.
- Static integration only. The Upload Manager KV asset itself has not been independently read back, and live browser rendering is not yet verified. Idle/talk/walk animation, portrait, stockroom walk path/return, and authored dialogue remain next steps.

## Unified NPC rendering in Scene Lab — 27 Dec 2026

- Corrected the José preview architecture: Scene Lab now loads `js/scene/runtime-scene-actors.js`, the same actor-rendering module used by the playable game, instead of drawing José with editor-only canvas code.
- Added an optional `actorFilter` to the shared runtime so Scene Lab can render José through the shared implementation without duplicating its existing specialized preview actors (Sergio, MariCarmen, Bóbi and Nigel).
- Scene Lab now updates and draws José using canonical `characters`, `spawn`, `sprite`, `scale` and `clip` data from `data/scenes/scenes.js`. The temporary standalone José image/draw code has been removed.
- Commits: runtime filter `ad0c61a2`; regression test `6fbb9332`; Scene Lab integration `8c73a779`.
- Validation workflow #52140492466 / #52140486124 and Pages deployment #52140499899 were queued/in progress at handoff. Do not claim passing or deployed until checked. Browser visual QA remains required.

## Smooth character rendering correction — 27 Dec 2026

- Enabled Canvas 2D image smoothing and `imageSmoothingQuality='high'` in the playable game and Scene Lab.
- Changed the game and Scene Lab canvas CSS from `image-rendering:pixelated` to `image-rendering:auto`. This avoids nearest-neighbour scaling of the complete painted scene when the 960×540 canvas is resized by the browser.
- Scene Lab's foreground overlay canvas uses the same high-quality smoothing settings.
- Added `tests/canvas-rendering-quality.test.mjs` to guard the main game canvas CSS and 2D context settings.
- Commits: test `dec70716`; game runtime `3b6a634f`; Scene Lab `d8444bcf`.
- This changes resampling only. It does not change character dimensions, world scale, foot anchors, collision geometry or source assets. Visual browser QA is still required on Juan and José after deployment.


## José animation source-lock lesson — 27 Dec 2026

- User explicitly rejected the first walking frames: they depicted a different person from the approved idle master. Face, expression, head shape and body proportions drifted. Do not use either generated walk set; do not upload or integrate them.
- Root cause: generating a character from a written description, even with repeated costume/appearance details, does not preserve exact identity. The actual approved idle master must be the image reference/source for pose changes.
- Future method: keep the idle master untouched; create one walking-pose proof using the actual master as image input; compare side-by-side at equal display height; obtain user approval; only then make the remaining individual frames.
- If source-referenced generation cannot maintain identity, stop and use a controlled manual pose/paint-over workflow or request a layered source. Never pass off a similar-looking replacement as the same NPC.
- José's idle master remains the only approved production sprite. Walk animation is still pending and no generated walk frame is approved or integrated.
- User's preferred economical animation spec remains: static idle, brief mirrored idle variation if visually acceptable, one side-facing walk cycle mirrored for the opposite direction, no talk animation. Mirroring may reverse shirt lettering, accepted by user because the patch is too small to read at game scale.


## Interaction reachability and bedroom key correction — 27 Dec 2026

- `index.html` interaction routing now tries authored approach points, then generated positions around the target at increasing offsets (24–90 scene units). It chooses the lowest-cost reachable route.
- `makePath` now searches a larger 120-unit radius for a walkable target. If Juan's current foot position is marginally outside walkable space, it attempts recovery to a nearby walkable start (up to 72 units) before pathfinding.
- Brass key use on the bedroom door now has an explicit fallback dispatch to the canonical `bedroom-door-transition` action. The transition still requires the exact Brass key and `roomkey` flag.
- Bedroom door OPEN remains separately gated by `roomkey` and updates the `bedroomDoor` object state. No lock bypass was introduced.
- Regression coverage added for canonical bedroom door OPEN/key metadata and navigation fallback expectations.
- Commits: `084d77cf` (approach routing), `604de78a` (key action fallback), `c879ace4` (door metadata test), `f553e91e` (navigation test expectation).
- Deployment workflow for `f553e91e` succeeded. Validation suite remains red on two unrelated existing tests: patinete ride-animation foot-anchor expectation and Ferri hardware-store pickup/stockroom state test. The changed interaction-specific tests pass within that run; manual browser QA is still required.


## New-chat handoff — José animation + interaction fixes — 27 Dec 2026

### Current user-confirmed status
- User confirmed the bedroom Brass-key interaction is fixed.
- User requested animation status and a handoff to a new chat. Before technical edits, inspect current GitHub main and relevant docs. GitHub is source of truth.

### José animation: current truth
- Approved José idle master: assets/characters/jose/jose-idle-master-clean-alpha-v02.png. User confirmed Upload Manager processing. KV readback was not independently verified earlier.
- Master is 720×1560 RGBA. User agreed future character assets should target about 180% of average rendered display size, applied intelligently after auditing each character.
- Preferred economical animation: exact idle master for idle; optional brief horizontal mirror of idle every few seconds; one side-facing walk cycle mirrored for opposite direction; no talk animation. Mirrored shirt patch lettering is acceptable at game scale.
- Previous generated walk sets were rejected because they depicted a different person. Do not use/upload/integrate them. Text-only prompts do not lock identity.
- User proposed compositing the approved idle head over animated body frames. This is the preferred first experiment if camera angle/neck/collar compatibility permits.
- Shared actor renderer has generic head-overlay compositing support in js/scene/runtime-scene-actors.js. Body is drawn first; optional sprite.headOverlay then crops from source:'idle' (or separately loaded image) using sourceRect and places using destRect. Coordinates are native source/body-frame pixels and scaled to actor render size.
- Regression test added in tests/runtime-scene-actors.test.mjs for body-first, approved-idle-head-second compositing.
- Renderer capability only. José scene definition does NOT yet configure headOverlay; no actual José head crop/anchor calibration or body-only walk frames exist. No animation has been visually approved, deployed or integrated.
- Previous manual composite tests were poor and are not production assets. Keep them out of the game.
- Next: derive clean head crop with alpha from actual approved master and document crop bounds; prepare genuinely headless body walk-pose via source-referenced/controlled paint-over; configure one test headOverlay with calibrated sourceRect/destRect; render in shared runtime and inspect seam/identity at actual game scale; show one composite proof. If angle/neck cannot fit exact idle head, stop and request suitable layered source rather than forcing it. Only after user approval create remaining frames and integrate.
- Never alter approved idle master. Idle first/last frame must be exact original file if used as endpoints.

### Shared rendering quality
- Game and Scene Lab canvas use browser image smoothing and imageSmoothingQuality='high'; CSS uses image-rendering:auto. User confirmed it looks much better.
- Benefits Juan, José, Nigel, Bóbi and all characters on shared canvas. Changes resampling only, not sprite dimensions/world scale.
- Future character assets target approx. 180% of average on-screen height; audit existing assets before replacing. Avoid excessive source-to-display downscaling.

### Recent interaction bug fix
- User reported repeated 'Juan cannot find a clear way to get close enough' and wrong Brass key response on Bedroom door.
- Approach routing in index.html tries authored points, then generated surrounding points at offsets; target search radius 120; recover slightly invalid player start using nearest walkable position up to radius 72.
- Brass key dispatch recognizes bedroom door by runtime id, canonical id or exact name. Commit 3d89b5bd. User confirmed fixed.
- Earlier approach change 084d77cf; tests c879ace4 and f553e91e.
- Latest interaction deployment run #52147031031 succeeded. User verified key interaction manually.
- Validation run #52147031132 failed. Earlier known failures: patinete ride-animation foot-anchor expectation and Ferri hardware-store pickup/stockroom state test. Read current logs before attributing failures.

### Important open work
1. Continue José animation using locked-head compositing proof. No approved walk frames exist.
2. Finish José runtime behavior: static counter actor currently; animate walk into stockroom when distraction flag fires, hide only after reaching stockroom, define return behavior if required. Portrait and conversation remain outstanding.
3. Reconcile stale OPEN_TASKS/NPC_BIBLE lines that still say José is not integrated, preserving historical entries.
4. Investigate validation failures only after reading current CI logs and source.
5. Keep docs/handoff current after substantive changes.


## Empty-scene click defaults to walking — 27 Dec 2026

- Updated the gameplay canvas click handler: when a click lands outside every hotspot and pickup, the active verb switches to WALK TO and Juan attempts to pathfind to the clicked floor position. This works even if LOOK, TALK, USE or another verb was selected.
- The WALK TO button state and HUD are synchronized without showing a “WALK selected” dialogue line on every empty-space click. Changing to WALK clears any selected inventory item, matching the existing manual verb-switch behavior.
- Hotspot and pickup clicks retain their existing interaction routing. If the clicked point has no valid route, the existing “Juan cannot find a clear route there” feedback is shown.
- Runtime source commit: 2649a2ef9faa37457e2be60965ae6d9dca8eeddb.
- Automated validation has not yet been confirmed for this commit. Live browser QA remains outstanding.


## NPC animation production and asset handoff correction — 27 Dec 2026

- `docs/NPC_ANIMATION_PRODUCTION_PIPELINE.md` defines the repeatable, gate-based production workflow for every NPC animation.
- **Mandatory binary-asset handoff:** prepare and validate an asset-only ZIP with exact project-relative `assets/...` paths; upload that ZIP to Dropbox `/Leisure Suit Juan/Deliverables/`; give the user the exact Dropbox file/path; the user imports it through the Production Upload Manager at https://leisure-suit-juan.hilgerssidney.workers.dev/__updates and explicitly confirms the listed destinations. Then verify per-file success in the manager and independently check the final asset URL/game rendering. A local sandbox download link is not a substitute for Dropbox delivery. A ZIP merely created in ChatGPT is NOT in the game asset store.
- **Never ask the user to rebuild or re-explain this workflow.** Apply it automatically to every future character, scene, UI, audio or other binary game asset. Keep source-code changes in GitHub; never put code into the Upload Manager.
- Distinguish these states in every handoff: `PACKAGE_CREATED`, `DROPBOX_DELIVERED`, `UPLOAD_MANAGER_IMPORTED`, `ASSET_URL_VERIFIED`, `IN_GAME_QA_PASSED`. Do not collapse them into “uploaded” or “done”.
- **Correction to the previous chat response:** it claimed José's walk frames had been configured in `data/scenes/scenes.js` at commit `d4da0a5c...`. The current GitHub `main` source does not contain that claimed walk-frame configuration; the Ferri José definition still declares only the idle master. Treat that claimed runtime commit/integration as unverified and do not tell the user José's walk animation is wired into the game.
- The ZIP `Jose_Walk_Animation_v01_Upload.zip` was generated as a local ChatGPT artifact, but it was not placed in Dropbox Deliverables and was not imported into the game's Cloudflare asset store. It is not in the live asset folder. Do not ask the user to import it until Dropbox delivery is actually completed.
- The Upload Manager's actual storage is the Cloudflare Worker asset override store; GitHub source assets are fallback assets. Importing through the manager is a distinct step from placing the ZIP in Dropbox.
- Current next action: deliver the ZIP to Dropbox Deliverables using the connected Dropbox upload action, then hand the user the manager import step. After import, add the runtime `walkFrames` mapping in GitHub, test, deploy and visually verify. Do not change runtime code ahead of the actual asset paths being available.
- Pipeline and Upload Manager protocols: `docs/NPC_ANIMATION_PRODUCTION_PIPELINE.md`, `docs/UPLOAD_MANAGER.md`, and `docs/retired host_UPLOAD_PROTOCOL.md`.

## Image-only ZIP packaging rule — 27 Dec 2026

- User explicitly requires every image-asset ZIP to contain images only. This is mandatory and must not be re-explained or re-negotiated.
- Never include README, TXT, Markdown, JSON, manifest, notes, source code, scripts or any other non-image file inside an image ZIP.
- For character production frames, package individual transparent PNGs only unless the user explicitly approves another image format or additional image deliverables.
- Preserve exact project-relative paths beginning with `assets/...`.
- After building a ZIP, reopen it and inspect every archive member. Verify that every file is an image, and check the exact image count, filenames, paths, dimensions and alpha channel where transparency is required. Rebuild if any non-image file is present.
- A direct download link in the current chat is an approved delivery method. Dropbox is optional, not mandatory.
- Keep manifests, notes and production documentation in GitHub, outside the image ZIP.
- The corrected José package is `Jose_Walk_Animation_v01_IMAGES_ONLY.zip`: four PNG frames under `assets/characters/jose/walk/right/`, verified to contain no other files. This is a package/download checkpoint only, not proof of Upload Manager import, asset URL availability or runtime integration.
- Canonical rules: `docs/NPC_ASSET_PRODUCTION_STANDARD.md` §10, `docs/UPLOAD_MANAGER.md`, and `docs/retired host_UPLOAD_PROTOCOL.md`.

## José Ferri shirt logo removal — 27 Dec 2026

- Clarification from user: remove the Ferri logo from José's shirt artwork itself. Keep normal horizontal mirroring enabled.
- Reverted the earlier no-mirroring experiment. The shared renderer is back to its standard left-facing horizontal flip behaviour; José's scene definition no longer sets `mirror:false`; the temporary no-mirror regression test was removed.
- Revert commits: renderer `2fa201d3538ce3ec1ca187451972bd679f930a60`; Ferri scene `e61b3e82c54f375dc250cee00a3295657d31b3d6`; test cleanup `8d39579ef7be03cd0278f26ba6ea54863da5d1e0`.
- Remaining art task: edit the José shirt artwork to remove the Ferri logo while preserving the red-and-white shirt design, character identity, pose, proportions, transparency, and image dimensions. Apply consistently to the approved idle master and all four walk frames. Do not alter the mirroring renderer.
- Do not mark the art task complete until the edited PNGs are checked and imported, and José is visually verified walking in both directions in Ferri.

## José new walk-cycle package v03 — 27 Dec 2026

- User approved the newly rerendered José design direction and four-frame walking sequence.
- Split the approved 2172×724 RGBA sprite sheet into four individual PNG frames using the four visible character silhouettes. Each output uses a consistent 543×724 transparent canvas and aligns the feet to a common baseline.
- Output ZIP: `Jose_Walk_Animation_v03_IMAGES_ONLY.zip`.
- Archive verified: exactly four PNG files, no README/manifest/other files, using the existing project-relative paths:
  - `assets/characters/jose/walk/right/jose-walk-right-01.png`
  - `assets/characters/jose/walk/right/jose-walk-right-02.png`
  - `assets/characters/jose/walk/right/jose-walk-right-03.png`
  - `assets/characters/jose/walk/right/jose-walk-right-04.png`
- Frame size: 543×724 RGBA; alpha transparency retained. The source sheet is a newly rerendered sequence, not a pixel-perfect edit of the prior v02 faces.
- Existing Ferri scene mapping already points at these four paths and uses `frameMs:180`. Normal horizontal mirroring remains enabled.
- Status: package created and validated locally. Not yet imported through Upload Manager; live asset URL readback, deployed runtime and in-game visual QA remain outstanding. The new idle master is not yet integrated.


## José interaction position and exit-only confiscation line — 27 Dec 2026

- Ferri José LOOK/TALK now uses one fixed customer-side approach point `(635,435)`, directly in front of the cash register. This is intentionally José-specific and bypasses generated approach candidates.
- If Juan has already taken an item and tries to distract José again, José only says he has no time for another stockroom trip. He does **not** say “put that back” at the counter.
- The “put them back” confiscation dialogue remains tied to Juan's attempt to leave Ferri with unpaid merchandise.
- Implementation is committed to `main`; automated tests, deployment and in-game visual QA still need confirmation.


## José Ferri LOOK/TALK presentation correction — 27 Dec 2026

- Latest user QA found the previous fixed customer-side staging was still not the requested position. Superseding the earlier (635,435) cash-register point, José LOOK/TALK now targets (430,435), directly in front of José across the counter.
- José TALK now explicitly routes his authored interaction line through say(speaker, portraitPath), which opens the floating dialogue overlay and keeps the José portrait identity attached. This avoids the actor hit-test callback shadowing the authored TALK string and dropping the portrait argument.
- Speaker portraits now use object-fit: contain, not cover, so José's full-body transparent master artwork is not cropped out of the small lower-left speaker frame.
- Source commit: ecf2accf7b0b660bc980ad0446428c41edfb5ead; regression test commit: 9ae01df90bbc538e673f084334222c5e7b5daf34.
- Deployment and live browser QA are still pending. Verify José LOOK text in the lower description strip with José's portrait visible; verify José TALK text only in the upper floating overlay with José's portrait visible; verify Juan reaches the customer-side position directly in front of José. Do not mark the fix complete until those three checks pass in the live Worker.


## Correction: José approach target clarified — 27 Dec 2026

The immediately preceding handoff note had the wrong staging instruction. The user's explicit requirement is that Juan walks to the CUSTOMER SIDE OF THE CASH REGISTER when he LOOKs at or TALKs to José. The target is now (600,432), matching the authored cash-register interaction point, not directly in front of José and not (430,435). Both LOOK and TALK use the same character approach selection in beginInteraction. LOOK remains in the lower description strip; TALK is routed through say() to the upper floating dialogue overlay. Both pass José's portrait path into setSpeaker. Source commit: 1a9d59a4feeacab45ffb8e567bc6bf685347cd69. Regression assertion commit: 1ec2db042d693ef97cefd4803bed44c7be13f21f. Validation, Cloudflare production deployment and visual QA remain outstanding.


## Consolidated fix and validation — 27 Dec 2026

- Corrected the José Ferri LOOK/TALK staging to the customer-side cash-register approach point (600,432), matching the authored cash-register interaction point. The earlier (430,435) position directly in front of José was incorrect and is superseded.
- LOOK at José keeps the description in the lower status strip and sets José's speaker portrait. TALK to José passes the authored José dialogue and portrait through say(), which displays speech in the upper floating dialogue overlay. say() now clears the lower status strip before opening the floating panel so TALK text cannot remain in the bottom container.
- Speaker portraits use contain so the supplied portrait artwork is not cropped.
- Restored MariCarmen's canonical gardening pause to 5000 ms, matching the scene schema regression expectation.
- Corrected stale regression fixtures: the Ferri pickup test now models José having been distracted before merchandise can be taken, and checks the one-attempt block on a repeat pickup. The bedroom pickup test remains independent of Ferri flags. The patinete ride renderer test now verifies its authored 90% height scale and source aspect ratio rather than old full-height coordinates. Dialogue tests now match the current speaker renderer and portrait fit.
- Latest GitHub validation run 52156176960 completed successfully: 229 tests passed, 0 failed. Source head tested: 2b90ae13d0707f06397b54bd7d6ba43489a4b825.
- Cloudflare Production deployment and visual in-game QA are still pending. Do not mark the live game fixed until the user approves deployment and confirms the live José interaction staging, speaker portrait, lower LOOK text and upper TALK panel.

## Scene Lab José interaction repair — 27 Dec 2026

- Scene Lab's José sprite was already instantiated through the shared RuntimeSceneActors module, but Scene Lab's local performAction path did not handle José. LOOK/TALK therefore fell through generic player-speaker/status handling. The counter USE path also called the shared action adapter without its required actor-sequence callback and flag setter, so José's stockroom distraction could not run correctly in Scene Lab.
- Scene Lab now handles José LOOK using the canonical character description and shows José's portrait in the lower-left speaker panel. TALK uses the canonical joseDef.interaction.talk, displays José's portrait, and routes the spoken line to a dedicated upper floating dialogue overlay.
- Scene Lab now passes runActorSequence to the shared action adapter, routing the authored Ferri stockroom route through RuntimeSceneActors.roundTrip; it also passes the shared flag setter so the one-shot distraction flags are applied.
- Canonical José hotspot approach is the customer-side cash-register point (600,432).
- Regression coverage added in tests/scene-lab-jose-interaction.test.mjs and wired into .github/workflows/validate-scene-lab.yml.
- Commits: Scene Lab interaction fba8a8fc / ab57611d; canonical approach ad2b5e94; José dialogue source and handler cleanup d50512d4; overlay syntax repair 77bf1e96; test 7c7715f8; workflow/test inclusion d5900ed5.
- Initial validation attempts caught inline JavaScript syntax errors from escaped newlines and a stray numeric insertion token in the José handler. Both were corrected; the inline script was independently parsed with V8.
- Not yet visually browser-QA'd. Confirm Scene Lab Ferri: Juan reaches the customer-side till position; LOOK leaves text in the lower description strip and shows José portrait; TALK appears only in the upper floating overlay with José portrait; USE on counter triggers José's authored stockroom route and five-second hide/wait/return sequence. José walk frames still depend on the four PNG asset paths resolving from the Upload Manager or GitHub fallback.

- Final Scene Lab validation workflow #749 passed on commit `c9defe71f5bd53024b5f4a6d65db8695fb1c0dc3`; Pages deployment workflow #2057 also succeeded on that commit. This confirms CI and static-site deployment, not visual browser QA or successful José walk-frame asset loading.

## José conversation choices in Scene Lab — 27 Dec 2026

- User reported that TALK TO José showed only his greeting and no response choices. Root cause: Scene Lab's José handler displayed a single line in the floating dialogue panel and never opened a conversation-choice UI.
- Scene Lab now opens a choice menu alongside the upper floating dialogue line. First-pass authored topics: “I need a tool”, “Tell me about Clara”, “What do you need?”, and “Goodbye”. Replies use only established canon: José's interest in Clara, his plan for a special cocktail, and the Rosewater-for-one-proper-tool barter.
- This is an initial playable conversation entry, not the complete finalized José/Clara branching quest. Remaining cocktail ingredients, the complete emotional branch and final crowbar/lending details remain unresolved in the bibles. Do not invent them.
- Regression test added for the choice menu and Rosewater barter. Source commit: `4f1b646ce0742d387893494c0094e8f527c2118a`; test commit: `6171262a714de866a4dc6d1db4fbd9ec8437f3af`.
- Browser QA and deployment confirmation pending.

## José/ Juan dialogue speaker separation — 27 Dec 2026

- User caught a serious presentation error in the first José choice menu: José's reply remained in the top dialogue panel while Juan's response options were displayed, and the speaker portrait/name could imply the wrong person was speaking.
- Reworked the conversation into explicit turns: José's line with José speaker identity; Juan's selected response with Juan speaker identity and a Continue action; José's reply with José identity and a separate Choose a reply action; only then are Juan's next choices shown. The dialogue overlay is hidden while Juan is choosing, and the speaker portrait is switched to Juan.
- Goodbye is now also a proper Juan line followed by José's farewell, rather than silently ending without showing Juan's line.
- Regression tests assert sequential presentation and matching speaker identities. Commits: `17187db7`, `ca32b5aa`, `5be6c49c`, `8e0f104c`.
- CI/deployment for this correction must pass before calling it delivered. Browser visual QA remains outstanding.

## José conversation presentation and stockroom request — 27 Dec 2026

- Corrected the dialogue UI after user feedback that speaker ownership remained unclear. The conversation now uses one upper floater containing separate dialogue-turn rows. Every row includes the matching speaker portrait, explicit JUAN/JOSÉ label and that speaker's line. Juan's response choices are embedded in the same floater rather than a detached context menu.
- The exotic/impossible tool request now triggers the existing shared `fake-request-jose` actor-sequence action from the TALK conversation. The shared action adapter selects one of the ten authored absurd tool requests, splits Juan's request and José's response into separate speaker turns, and returns both lines to Scene Lab. José then walks the authored stockroom route, disappears during the five-second wait and returns via the shared actor runtime.
- José's action remains gated by the existing one-time flags and one-attempt theft logic. No new quest facts or inventory rewards are invented.
- Implementation commits: adapter `6cc03c61` then regex correction `5d6c6528`; Scene Lab floater and stockroom trigger `0e41a9fe` then request line presentation `46940a34`; regression tests `2941d97e`.
- Inline Scene Lab JavaScript parsed successfully with V8. Full CI, deployment and visual browser QA remain to be confirmed.

## José stockroom walk-off correction — 27 Dec 2026

- User reported José still did not visibly walk off after accepting the exotic-tool request.
- Root cause: the shared actor update loop applied normal floor/obstacle correction to an actor during a scripted sequence. José's authored route crossed the counter's collision boundary; the correction could snap him to a nearest walkable point and clear his path while leaving the scripted sequence stuck in its outbound phase.
- Shared actor runtime now skips ordinary walkability correction while an explicit scripted sequence is active. This is scoped to scripted sequences; normal NPC movement still uses the navigation constraints.
- José's route is now along the rear aisle at y=415, then x=1000, so he visibly walks to the right and fully off-screen before the five-second hidden wait. The shared runtime then brings him back to his original position.
- Added regression coverage for scripted movement despite the ordinary walkability check rejecting the actor's current position, and a Scene Lab assertion for the authored off-screen route.
- Commits: runtime d1b27ce0, scene route eed7b524, actor regression 9a304216, Scene Lab regression 80eaaa12.
- This correction still needs CI and Scene Lab visual QA before it can be called finished.

## Ferri narrative order and delayed Clara reveal — 27 Dec 2026

- User approved strict sequence: Juan's private narration says he has no money and must keep José from seeing him take a tool; Juan can ask José to check storage for an exotic tool; José walks away; Juan takes exactly one merchandise item; José refuses a second storage trip; when Juan tries to leave, José calls him back and retrieves the item; only then does Juan explain that he wanted a tool for a plan involving Clara; José then makes the Rosewater barter offer.
- Clara, cocktail and Rosewater are removed from the pre-theft Scene Lab conversation. Scene Lab opens with Juan's no-money narration, José's greeting and only the exotic-stockroom request or leave option. If `ferriToolAttempted` is set, José refuses another trip.
- Main game exit confiscation now routes José visibly to Juan before starting a turn-based dialogue sequence: José catches him and takes the item; Juan explains his Clara plan; José then offers the Rosewater barter. Each line uses the matching speaker identity/portrait.
- Shared actor runtime `roundTrip` supports `onArrive` and `onComplete` callbacks so retrieval dialogue can begin when José reaches Juan. Commits: Scene Lab `d0798b24`, actor callbacks `5a9e6e1e` and `9334fffe`, main game sequence `e4ab747d`, tests `62497366` and `f232a102`, plot bible `5fb5e165`, NPC bible `bc495b39`.
- CI, deployment and visual QA remain outstanding. Verify José physically reaches Juan at the exit and Clara dialogue remains gated until then.

## José's four-ingredient note and tool rewards — 27 Dec 2026

- User established that after the bust and Juan's Clara explanation, José gives Juan a note listing four ingredients described cryptically.
- Each ingredient is delivered separately and earns one tool, in this order: Crowbar, Rope, Scissors, Carving tool.
- Four clue texts, ingredient identities and locations remain undefined. Do not invent them.
- This supersedes the earlier Rosewater-for-one-tool draft. Rosewater is not confirmed as one of the four ingredients.
- Plot/NPC bibles updated. Implementation of note UI, clue content, ingredient pickups/turn-ins and individual reward flags remains pending until the four clues and ingredient identities are authored.

## Story canon update — Clara love potion / José payoff — 27 Dec 2026

User approved the love-potion story direction. Juan gathers four ingredients to make a potion intended to make Clara passionately interested in him. Current ingredient concepts: orange-blossom essence (“tears of a bitter sun”), aged wine vinegar (“the blood of a grape that has grown old”), coarse sea salt (“the bones of the sleeping sea”), honey (“the golden sweat of a thousand workers”). José accepts them individually and rewards them in order with Crowbar, Rope, Scissors and Carving tool. Payoff: Clara unexpectedly turns her enthusiastic romantic attention toward José in a cheeky, non-explicit slapstick cutscene while Juan watches. Juan secretly skims a little of each of the four ingredients and keeps the remainder for a second serving; José does not keep them. The second serving's recipient and purpose remain open. Exact pickup locations, puzzle solutions, inventory IDs, crafting location, dialogue and cutscene choreography remain TBD. This supersedes the Rosewater-only barter draft. Story approval is not implementation or visual QA.

## Confirmed tool uses — 27 Dec 2026

- Crowbar: lift the Garden flowerpot to reveal the Ring underneath. The flowerpot find is the Ring, not the previously documented old metal key fob.
- Carving tool: use on the Kayak Paddle to turn it into the Moros Spoon.
- Both links are approved puzzle canon. Exact item IDs, interaction wording and the Moros Spoon's later purpose remain TBD. Add implementation and test coverage when these item-use chains are built.

## Bucket + Rope ingredient use approved — 27 Dec 2026

Juan will use the Bucket and Rope together to lower the bucket into a water source and collect saltwater. An aquarium is one possibility, but exact location/source is intentionally undecided. The ingredient is saltwater, not dry salt. Do not implement or assign a scene until the user chooses the location.

## Salt ingredient clarification — 27 Dec 2026

Correction to the previous note: Juan needs **salt** for the potion, not seawater. Bucket + Rope are used to collect seawater from a location still TBD (aquarium was only an example). He must then extract the salt from that seawater in a separate puzzle step. Extraction method/setup remains undecided. Seawater is an intermediate material, not the finished ingredient.

## Dialogue UX and Ferri timing — 29 Dec 2026

- Dialogue UI must show only the current speaker's line/question and the available response choices. It must not accumulate a scrollable transcript. Advance by replacing the current turn.
- Do not reveal Juan's “I have no money / José must not see me take a tool” private thought when TALKing to José. Trigger it only when Juan LOOKs at or attempts to PICK UP Ferri merchandise/tool stock.
- The initial José conversation should begin with José's greeting and current response options. Clara/potion story details remain gated until the established theft-bust sequence.

## José stockroom route and return dialogue update — 29 Dec 2026

- Replaced the overshooting Ferri stockroom route ending at x=1000 with the staff-side doorway route (535,405) → (590,405) → (680,405) → (710,365). José should only disappear when he reaches the stockroom doorway, then wait five seconds.
- Shared `roundTrip` now retraces outbound waypoints in reverse on the return leg, rather than taking a direct path through the counter, and returns José to his original position/facing.
- On return, José says: “No luck finding that, I’m afraid. Anything else?” Production routes this through NPC dialogue; Scene Lab updates the current dialogue turn and restores the response choices.
- Commits: route `54483c6d`, adapter `f3d19dc0`, production callback `a65cc777`, runtime return path `8e5e0595`, Scene Lab return turn `60d05d78` / follow-up `aba4b60c`.
- Still requires automated workflow verification and in-game visual QA against the actual doorway/counter art.

## Ferri theft timing bug fix — 29 Dec 2026

- Root cause: production render loop forced José hidden whenever `ferriJoseDistractionUsed` was true, even during his return leg. Pickup actions only checked that persistent flag, not his current position/sequence phase.
- Removed permanent hide override. Runtime visibility now controls the actor: visible while walking out, hidden only during the stockroom wait, visible again while returning.
- Added `requiresActorAway` to all six Ferri merchandise pickup actions. Shared adapter now permits the pickup only when José is actually hidden in scripted phase `wait`; the distraction flag by itself is insufficient.
- Production and Scene Lab pass the live actor-state predicate. Regression tests cover both rejection when José is back and success only during the hidden wait.
- Commits: adapter `7b4b333d`, scene data `aed92e05`, production `a81955d7`, Scene Lab `55857ca8`, tests `eb2615fe`.
- Automated validation/deployment and in-game visual QA still required.

## Ferri follow-up and startup repair — 29 Dec 2026

- Root cause of black screen: final inline script in `index.html` had a malformed `img.onerror` callback (`sayLook(...,'SYSTEM').pop()...`), producing `SyntaxError: Unexpected token ')'`. Corrected it to report the failing asset filename through `sayLook`. All 27 inline scripts now pass syntax parsing.
- Repeat stockroom requests are now allowed while Juan has not stolen merchandise. José's refusal remains tied to `ferriToolAttempted`, not merely to the fact that he has already made one trip.
- Inventory icon audit: only Brass key, Orange, Ring, Crowbar and Patinete card currently have dedicated registered icons. Adjustable Wrench and other Ferri merchandise fall back to text labels. Artwork still needs to be produced and registered.
- Commits: startup fix `dcd07b90`, repeat request `4b0068aa`, regression tests `0b1d3574`.
- Syntax parsing passed for all 27 production inline scripts. CI validation is queued; Cloudflare Worker production deployment has not been run/confirmed from this commit.

## José's stockroom persuasion — 29 Dec 2026

- José's opening TALK no longer offers a blunt button asking him to search the stockroom. Juan first compliments the shop and hints that José keeps unusual stock; José explains that unusual items are kept off the shelves; Juan then asks whether those things are in the stockroom and finally makes a modest request for help.
- The player can back out at either earlier stage. The actual randomized impossible-tool request and José's stockroom route only trigger at the final conversational beat.
- The existing one-trip-after-theft restriction remains. This conversation is a persuasion sequence, not a new free-standing action.
- Scene Lab implementation and regression assertions committed in `192064ed`, `6be15d8`, `e5c47f0`, `e7fd067` and `87c4ced`.

## Production / Scene Lab dialogue parity — 29 Dec 2026

- Root cause of José conversation mismatch: production TALK TO José returned a generic one-line greeting, while Scene Lab ran its own staged persuasion choices. Production now starts the shared `LSJJoseDialogue` graph and invokes the same `fake-request-jose` action only after the final persuasion choice.
- Added `js/scene/jose-dialogue.js` as the canonical source for José's greeting, Juan's shop compliment, José's unusual-stock reply, the stockroom question, final request and exit choices. Both `index.html` and `scene-lab.html` load this source. Scene Lab's visible staged UI is kept aligned with those exact authored lines and choices.
- Production's dialogue completion callback starts the shared actor-sequence action, shows the randomized Juan/José request lines and runs José's stockroom route. The stockroom return line is handled on the actor sequence completion callback.
- Syntax parsing passed: 28 production inline scripts and 14 Scene Lab inline scripts.
- Commits: shared dialogue `d9e339b7` / corrected graph `f40ba6bf`; production `f379108f` / return alignment `fc41ede3`; Scene Lab `dcceaea4`; parity tests `49bae135`.
- Automated validation and deployment are queued; browser gameplay parity QA remains outstanding.

## José sprite pop-in prevention — 29 Dec 2026

- Root cause: runtime actor images were created on first scene draw and rendered only after the browser completed loading the idle image. The background and Juan could therefore appear first, with José popping in later.
- `RuntimeSceneActors.preload(sceneId)` now warms each spawned actor's idle, idle-frame, walk and talk images and resolves when those image requests complete or error. Production eagerly preloads the Ferri scene actor set at startup; Scene Lab eagerly preloads José before the Ferri scene is shown.
- Added runtime actor preload regression coverage. Production and Scene Lab inline script syntax checks pass (28 and 14 scripts respectively). CI validation and Worker deployment are queued; visual timing QA on mobile/browser remains outstanding.
- Commits: runtime preload `83c6b993`; production eager preload `f379108f` followed by subsequent scene changes; Scene Lab eager preload `4560d7ae`; test `ab12a495`.

## Dialogue speaker portraits and presentation parity — 29 Dec 2026

- Production's shared dialogue overlay previously rendered only a text speaker heading, while Scene Lab rendered a portrait beside each conversation turn. The dialogue engine now supports a speaker portrait image in the upper floating panel, next to the active speaker name.
- Production resolves the active speaker portrait from the scene actor's `sprite.portrait`, with explicit fallbacks for Juan and José. The same portrait remains reflected in the lower-left speaker panel through the existing `onSpeaker` callback.
- Added regression coverage for the dialogue overlay portrait element and production portrait resolver. Production (28 inline scripts) and Scene Lab (14 inline scripts) both pass syntax parsing. CI and deployment are queued; visual comparison in browser remains outstanding.
- Commits: engine `f5d3731c`; production portrait UI `0b3d0a8c` / fallback `09671dc3`; tests `a1d73081`.

## Ferri exit bust → Clara barter conversation — 29 Dec 2026

- After José has physically returned, confiscated the unpaid merchandise and the item has been removed from inventory, the caught dialogue begins. Juan then explains that he wanted a proper tool to do something special for Clara.
- José's response is now: “Clara, eh? If you want something, I need something in return.” He gives Juan a note and asks him to bring four ingredients individually, rewarding one proper tool per accepted ingredient.
- The note's four approved cryptic clues are: “Tears of a bitter sun” (orange-blossom essence); “The blood of a grape that has grown old” (aged wine vinegar); “The bones of the sleeping sea” (coarse sea salt); “The golden sweat of a thousand workers” (honey). Ingredient identities are established as design concepts in the puzzle bible; world pickup placements and item IDs remain to be authored/verified.
- Note-received gate: `joseIngredientNoteReceived`. The old Rosewater barter line is removed from this production dialogue; the four-item note addendum remains authoritative.
- Shared post-bust dialogue source: `js/scene/jose-bust-dialogue.js`. Production starts it only from the Ferri exit confiscation branch, after inventory/flags are updated. Regression test added in `tests/dialogue-engine.test.mjs`.
- Commits: dialogue `3651dd26`; production integration `14bd662d`; test `9c4d66a8`. Production inline syntax check passed (29 scripts). CI, deployment and in-game visual QA remain outstanding.

## Ingredient note inventory item and grabbable icons — 29 Dec 2026

- After Juan accepts José's four-clue note, the dialogue engine sets `joseIngredientNoteReceived`; production's dialogue completion handler now grants a single `Ingredient note` inventory item and persists the updated inventory/flags. The note uses its own inventory icon and is not granted merely when the dialogue opens.
- Added pixel-art SVG inventory icons for: Ingredient note, Adjustable Wrench, Pliers, Screwdriver, Red Paint, Metal Bucket, Utility Rope, orange-blossom essence, aged wine vinegar, coarse sea salt and honey. Registered each exact item label in the production inventory icon map. Existing Brass key, Orange, Ring, Crowbar and Patinete card mappings are preserved.
- Added a regression test for note gating and the registered icon set. Production inline syntax check passed (29 scripts). Item pickup scene placements / inventory IDs for the four ingredients still need their own authored gameplay integration; icons alone do not create pickup interactions.
- Commits: icons `26e3cd4f`, `4c7ab840`, `952c4ac5`, `3ffc909a`, `49b07e84`, `9508a123`, `6d63fd35`, `79d9ec4b`, `5a6af397`, `fa3331de`, `e088d978`; inventory integration `8e3e6088`; test `4acedb05`.
- Automated validation, deployment and in-game visual QA remain outstanding.

## José stockroom conversation one-time lock — 29 Dec 2026

- Once `ferriJoseDistractionUsed` is set when José starts his first stockroom trip, TALK TO José no longer opens the persuasion tree in either Production or Scene Lab. Juan instead says: “I think we have all the information we need from José.” Scene Lab displays the same line in its conversation panel and offers only Close.
- Regression assertion added to `tests/scene-lab-jose-interaction.test.mjs` for both runtime entry points. Production and Scene Lab source remain separate presentation surfaces but share the same one-time flag gate.
- Ingredient pickup placements are still deliberately not implemented: the Puzzle Plot Bible explicitly records exact world locations as TBD, and the canonical scene set has no Supermercado Olandi or aquarium scene. Do not silently add invented locations. Ask the user to assign the four ingredients to existing scenes or approve a new scene/placement plan before authoring pickup hotspots.

## Reward tools, speaker portrait crop and first-person thoughts — 29 Dec 2026

- Per user instruction, ingredient pickup implementation is on hold until proper world locations are decided. Do not create ingredient pickups or scene placements yet.
- Added and registered inventory icons for the remaining José reward tools: Rope, Scissors and Carving tool. Crowbar already had a registered icon. No ingredient pickup or reward chain has been introduced by this change.
- Production speaker portraits previously used `object-fit:contain`, showing full-body source art. Updated lower-left speaker portrait and floating dialogue speaker portrait to crop with `object-fit:cover` and head-focused positioning, matching Scene Lab's head-and-shoulders treatment.
- Changed Juan's internal thought/status phrasing from third person to first person where encountered (e.g. “I can't…”). Keep internal thoughts in Juan's first-person voice in future dialogue.
- Production (29 inline scripts) and Scene Lab (14 inline scripts) pass syntax parsing after the changes. Regression tests added for portrait crop and reward tool icon registration. Visual/browser QA and current deployment verification remain outstanding.
- Commits: Rope icon `1a5b4c7a`; Scissors icon `56a7fc61`; Carving tool icon `d9f61de0`; production UI/icons `8e621c75` then syntax correction `ed142e27`; Scene Lab first-person `e8defed6` then syntax correction `351c3521`; tests `166eeef4`.


## José second-look / theft lock — 29 Dec 2026

- After José's first stockroom trip, if Juan took no merchandise (`ferriToolAttempted` false), TALK TO José opens only a short second-look exchange: Juan asks whether José is sure and requests one more look. It does not replay the original staged persuasion conversation.
- If Juan has taken any Ferri merchandise (`ferriToolAttempted` true), José refuses to be sent away again. Production and Scene Lab both show Juan's first-person thought that José has already helped once and cannot be asked to leave again.
- The shared `fake-request-jose` actor-sequence action continues to enforce its `blockedByFlag: ferriToolAttempted` rule, so even a direct repeat action cannot bypass the theft gate. The one additional stockroom trip is available only if Juan took nothing on the first visit.
- Added `js/scene/jose-retry-dialogue.js` for the canonical short retry lines; Scene Lab mirrors the same content and action. Added regression coverage.

## José confiscation approach position — 29 Dec 2026

- When José retrieves unpaid Ferri merchandise from Juan, his approach destination is now fixed at `(300,415)`, immediately to the right of the Ferri bucket (hotspot bounds x225–277, ground approach x300,444). This replaces the player-relative `x-70` / `x-45` route that could send José too far left depending on Juan's exit position.
- The caught dialogue still starts on José's arrival at the destination. Production syntax and visual route QA need confirmation in-game.

## Inventory note LOOK text and PNG icon package — 29 Dec 2026

- LOOK AT the `Ingredient note` inventory item now displays all four cryptic clues in Juan's first-person voice: Tears of a bitter sun; The blood of a grape that has grown old; The bones of the sleeping sea; The golden sweat of a thousand workers.
- Production inventory icon mappings now use `.png` paths for the newly authored item/reward icons rather than `.svg` paths.
- Created a 15-icon transparent PNG ZIP package with `assets/inventory/` archive paths: note, adjustable wrench, pliers, screwdriver, red paint, metal bucket, utility rope, orange-blossom essence, aged wine vinegar, coarse sea salt, honey, crowbar, rope, scissors and carving tool. Package is supplied to user for import; PNG binaries have not yet been committed into the repository because GitHub text-file actions cannot write binary PNG blobs. Import the ZIP through the project's asset/upload workflow before expecting these mapped paths to resolve in production.
- Production inline syntax check passed. ZIP is available as a generated conversation file.

## José dialogue timing and Clara motivation correction — 29 Dec 2026

- Before Juan attempts to pick up Ferri merchandise, TALK TO José is limited to his greeting and Juan's polite “Hi, José. No, just browsing for now.” response. No storage/stockroom references or persuasion options appear at this stage.
- The first PICK UP attempt on a Ferri merchandise item sets `ferriPickupAttempted` and triggers Juan's first-person private thought about having no money and needing to keep José from seeing him take a tool. Only after this flag is set does TALK TO José open the persuasion dialogue that can send him to the stockroom.
- Scene Lab mirrors the same gate: greeting/browsing only before the pickup attempt, persuasion after it.
- Story correction: Juan does not want to do anything for Clara and does not bring her up. After José confiscates the stolen item, Juan only says he wanted the tool. José himself suggests it might be for Clara because he has eyes for her, then offers the ingredient-for-tools exchange partly to get Juan to put in a good word.
- Shared dialogue source updated; regression test added. Ingredient world placements remain deliberately on hold.

## Corrected José introduction and Clara motive — 29 Dec 2026

- Before Juan attempts to pick up any Ferri merchandise, José TALK is deliberately minimal: José greets Juan; Juan can only reply, “Hi, José. No, just browsing for now.” There is no storage/stockroom mention or persuasion tree before a pickup attempt.
- The first PICK UP attempt on Ferri merchandise sets `ferriPickupAttempted` and displays Juan's private first-person thought about having no money and needing to keep José from seeing him take a tool. After that trigger, TALK to José opens the staged persuasion sequence and can lead to the stockroom distraction.
- Production and Scene Lab both implement the same gate. Both pass inline JavaScript syntax parsing (30 and 15 scripts respectively).
- Corrected the post-confiscation Clara beat: Juan does not want to do something for Clara and never volunteers that motive. He only says he wanted the tool. José is the one who suggests Clara because he has eyes for her, then offers the ingredient-for-tools deal and asks Juan to put in a good word.
- Shared dialogue sources: `js/scene/jose-dialogue.js`, `js/scene/jose-bust-dialogue.js`. Regression test updated. Ingredient world placements remain on hold.

## Defer José's Clara motive and fix production speaker portrait framing — 29 Dec 2026

- Post-confiscation, Juan only says he wanted a tool. José now gives the straightforward exchange: bring four ingredients one at a time and receive one tool for each. No Clara mention, no hints about José's romantic interest and no request to put in a good word at this stage. José's Clara motive is held back until after all four ingredients have been delivered, when that later scene/dialogue is authored.
- Root cause of full-body portraits persisting in Production: CSS declared `object-fit:cover`, but `setSpeaker()` overrode it at runtime with `portrait.style.objectFit='contain'`. Removed that override and set runtime framing to `cover`; Juan and José use top-focused `50% 8%` positioning so their full-body source sprites crop to head-and-shoulders. Scene Lab already applies `cover` and José's top framing.
- Regression test added. Syntax and browser visual QA still need to be run; do not claim visual confirmation until checked in-game.

## Ferri pickup attempt hotspot detection fix — 29 Dec 2026

- Root cause: the pickup-attempt gate compared `hit.name` (e.g. scene display label `Adjustable wrench`) to the ledger merchandise labels (`Adjustable Wrench`, etc.). Case/wording mismatch meant `ferriPickupAttempted` never became true, so TALK to José stayed on the greeting/browsing dialogue instead of opening the persuasion route.
- Production and Scene Lab now detect the Ferri merchandise pickup attempt by stable hotspot IDs: `ferri-adjustable-wrench`, `ferri-pliers`, `ferri-screwdrivers`, `ferri-paint-tin`, `ferri-bucket`, and `ferri-rope`. The gate runs before the pickup action adapter, so Juan's private thought and the later José persuasion dialogue unlock reliably regardless of display-name capitalization.
- Regression test added. Production and Scene Lab inline JavaScript syntax parsing passed. Browser gameplay QA and deployment verification remain outstanding.

## José dialogue speaker correction — 29 Dec 2026

- Fixed the persuasion conversation data: dialogue nodes now display José's prompts as the current spoken line, while Juan's lines appear only as selectable response choices. Previously the persuasion node was marked `speaker:'JUAN'` and contained Juan's own line, making him appear to answer himself.
- Added regression coverage for José speaker ownership across the persuasion, compliment and request nodes.

## Live dialogue asset and PNG inventory build correction — 29 Dec 2026

- Root cause of live `LSJJoseBustDialogue is not defined`: the latest Worker deployment run was cancelled, so Production did not receive the new `js/scene/jose-bust-dialogue.js` asset. The script file and script tag both exist on `main`; the live deployment is stale.
- Root cause of inventory still being SVG: the repository's `assets/inventory/` directory contains SVG source artwork only. The Production icon map already points to PNG filenames, but no PNG files had been added to the deploy bundle. This is now addressed in `.github/workflows/deploy-worker.yml`: before the Worker dry-run/deploy, the workflow installs `sharp`, converts every inventory SVG to a 128×128 PNG, and verifies the José bust dialogue script and note PNG build input exist.
- The deployment workflow is `workflow_dispatch` only and the most recent run was cancelled. A new Production deploy must be manually dispatched with `deploy_production=true`; until then, the live Worker will continue serving the previous bundle.

## José dedicated speaker portrait asset — 29 Dec 2026

- Created `assets/characters/jose/jose-speaker-portrait.png` from the user-supplied José master artwork. It is a transparent 64×64 head-and-shoulders crop, preserving the established character design.
- Updated the Ferri José actor's `sprite.portrait`, `sprite.portraits.look`, and `sprite.portraits.talk` in `data/scenes/scenes.js` to use the dedicated portrait. Updated the Production dialogue-engine fallback in `index.html` to the same asset. Full-body scene sprite reference remains unchanged.
- Verified the committed asset exists in GitHub and has a PNG signature. All 30 Production inline scripts pass syntax parsing. Deployment workflow run 52559005329 is queued; live visual QA remains pending.

## José bust runtime guard and inventory PNG correction — 29 Dec 2026

- Production `index.html` now resolves the José bust dialogue through `window.LSJJoseBustDialogue` with an inline fallback. This prevents an uncaught ReferenceError if the external `js/scene/jose-bust-dialogue.js` global is unavailable at runtime. The external canonical dialogue file remains included in the script sequence.
- Inventory references for Ferri tools and José's reward tools point to `.png` paths. The Worker deployment workflow `.github/workflows/deploy-worker.yml` already converts every `assets/inventory/*.svg` source into a 128×128 PNG using Sharp before the Worker dry-run/deploy. Keep the `.png` references; do not switch them back to SVG. Source SVGs remain authoring inputs only.
- Inline JavaScript syntax check: all 30 scripts in `index.html` parse successfully. GitHub Pages push workflows were queued for the code commits, but the game in the user's screenshot is the Cloudflare Worker. Worker deployment is manual (`workflow_dispatch`, `deploy_production` defaults false) and has NOT been run from this session. Production Worker visual QA remains pending.
- Some older non-Ferri inventory entries still reference PNG paths not present in the repository (Orange, Ring, Crowbar, Patinete card); inventory artwork coverage needs a separate asset audit. Do not claim every inventory item has a valid PNG until those are supplied/created and checked.

## Ferri confiscation → ingredient exchange — 29 Dec 2026

- After José completes his retrieval walk and reaches Juan, `onArrive` starts the canonical bust dialogue automatically. The stolen merchandise is removed from inventory before the walk. The runtime keeps both actors visible during this retrieval (`hideDuringWait:false`); the previously reported disappearance was caused by the dialogue ReferenceError and is considered resolved.
- The exchange now stays Clara-free at this stage. José says he wants something in return and gives Juan the four-ingredient note. The four cryptic clue lines match the existing inventory note LOOK description. Ingredient identities/locations remain undecided; do not add location/puzzle solutions yet.
- The final note acknowledgement sets `joseIngredientNoteReceived`; the Production dialogue engine `onEnd` hook adds `Ingredient note` to inventory once, persists flags, and refreshes the HUD. The note can then be LOOKed at to read all four clue lines. Tool reward sequence remains Crowbar, Rope, Scissors, Carving tool, pending ingredients and locations.
- Updated both canonical `js/scene/jose-bust-dialogue.js` and the inline fallback in `index.html` to keep wording aligned. Regression test added in `tests/scene-lab-jose-interaction.test.mjs`. Production inline scripts pass syntax parsing (30 scripts). CI runs queued; live Worker deployment and in-game visual QA are still pending.

## Current handoff checkpoint — 29 Dec 2026, Ferri bust follow-through

### Latest implementation commits
- `js/scene/jose-bust-dialogue.js`: `b5b6245986861212526c8b1f51a7ad3429492c90` first removed the premature Clara reference; subsequent wording alignment commit `bf4aa956291c33920c7f9e75c17771ef68fb499e` restored the four cryptic clue lines so the spoken note matches the existing inventory LOOK description.
- `index.html`: `ddd342bb59e6a2c83b4b1c8b0f39732e6790e9c1` aligned the inline fallback dialogue; `b59cedb0551f80253cd335807523aada82b4788b` aligned the four spoken clue lines.
- `tests/scene-lab-jose-interaction.test.mjs`: `14070068d154fbff6ef7199e91cc5fd0f5c9746c` adds a regression test for the confiscation-to-note sequence. It currently has at least one assertion mismatch because the clue lines were restored after the test was authored; update the test to assert the exact four clue lines and no Clara mention.
- Docs updated: `docs/NPC_BIBLE.md` commit `de2f66726c394b2083b0521a62eeea4fc359c833`; `docs/PUZZLE_PLOT_BIBLE.md` commit `cc23a3053d38d857d50fc4aca2f23b22d1417e54`; this handoff is being updated now.

### Confirmed current code path
- Production exit handling removes unpaid Ferri merchandise from inventory, refreshes inventory/HUD, then routes José toward Juan using `runtimeSceneActors.roundTrip(..., hideDuringWait:false, ..., onArrive)`. The arrival callback starts the bust dialogue. Do not alter José's retrieval route to address the earlier disappearance: the user confirmed that disappearance was fixed by resolving the JavaScript dialogue error.
- The dialogue engine's `onEnd` handler checks `joseIngredientNoteReceived`, adds `Ingredient note` once, persists flags and refreshes the HUD. The final note acknowledgement choice sets that flag.
- The note LOOK description already contains four cryptic clues. Ingredient identities and locations are deliberately undecided. Do not author ingredient pickup locations or puzzle solutions yet.
- Tool reward order remains Crowbar → Rope → Scissors → Carving tool. The actual four ingredient-to-tool delivery implementation is not yet complete.
- Clara is intentionally absent from this early exchange. The later reveal belongs after all four ingredients have been delivered, not during the initial confiscation conversation.

### Validation / deployment state (important)
- Production `index.html`: all 30 inline scripts passed `new Function` syntax parsing after the recent edits. This is syntax-only, not browser QA.
- GitHub Actions validation run `52561250836` failed. The job reports 262 tests, 245 pass, 17 fail. Failures include numerous older assertions in dialogue portrait, inventory icon, Scene Lab route, and runtime tests, plus the new test's clue wording mismatch. Fetch the complete job log and triage each failure; do not assume all 17 are caused by this change.
- Worker deployment run `52561250945` was cancelled. No claim that these latest changes are live. The Worker deployment is manual via `workflow_dispatch` with `deploy_production=true` (see prior deployment notes above).
- No visual browser QA has been performed for the complete live sequence. User should not be asked to test until validation is green and the intended Worker version is deployed.

### Immediate next steps for the next chat
1. Fetch current `main` versions of `index.html`, `js/scene/jose-bust-dialogue.js`, `tests/scene-lab-jose-interaction.test.mjs`, and the deploy workflow before editing.
2. Fix the new regression assertion to expect the four clue lines exactly and assert Clara is absent. Re-run the workflow and diagnose all remaining failures rather than masking them.
3. Inspect workflow trigger/configuration. Confirm whether a new validation run has been started by the latest documentation commit; if not, trigger the supported validation path.
4. Only after validation passes, manually dispatch Worker deployment with production confirmation. Verify the deployed Worker version/commit.
5. Perform browser QA of the exact user-facing sequence: take one Ferri item while José is away; attempt a second trip and confirm refusal; leave with the unpaid item; José retrieves it; both characters remain visible; bust dialogue begins automatically; Juan accepts the note; note appears once in inventory with PNG icon; LOOK at note shows the same four clues. Also verify the tool inventory PNG assets are actually emitted by the Worker build.
6. Update this handoff again with exact test/deploy run IDs and visual QA results.

### Do not regress
- José must not be sent to storage again after a tool has been stolen.
- If Juan fails to take an item on the first stockroom trip, use the short second-look retry; do not restart the persuasion dialogue.
- Do not show the Clara motive during the initial shop conversation or bust exchange.
- Keep conversation in the upper floating dialogue overlay; LOOK descriptions remain in the lower text/status area.
- Keep Juan's first-person thoughts and responses. Do not let Juan appear to speak José's lines.
- Keep PNG inventory references and the build-time SVG→PNG conversion. Audit actual generated assets before claiming complete coverage.

## Ferri free lottery-ticket coupon — 29 Dec 2026

- Added a one-time `Crumpled coupon` pickup hotspot in Ferri Interior beside the existing bucket/counter waste area. It grants the inventory item `Lottery Ticket Coupon`, score 1, guarded by `ferriLotteryCouponTaken`.
- LOOK at the inventory coupon reads: “A crumpled coupon from Ferri. It promises one free lottery ticket. I should find somewhere that sells lottery tickets.” No redemption location or lottery-ticket gameplay has been invented; those remain TBD.
- Implementation commits: scene hotspot/action `dd13c41db8339571e95eeb5ba0220879492bfae4`; inventory LOOK description `1b031228244472d88ce42305ec28dc296a628c5d`; regression test `276ecf14d4cba7cd009f7c642d2ce77d57d350d5`.
- Validation: `data/scenes/scenes.js` parses successfully; all 30 inline scripts in `index.html` pass syntax parsing. Regression test added but full CI and in-game visual QA are pending. Hotspot coordinates were placed adjacent to the existing bucket hotspot and must be checked against the actual background in Scene Lab before calling placement final.
- New-chat reading order: `docs/MASTER_PROJECT.md` is not present at this path in the current repository (404). Start with `docs/PRODUCTION_RULEBOOK.md`, `docs/CHAT_HANDOFF.md`, then `docs/SCENE_BIBLE.md`, `docs/NPC_BIBLE.md`, `docs/CHARACTER_BIBLE.md`, and `docs/PUZZLE_PLOT_BIBLE.md`; fetch current `main` source for any code task. Do not rely on old conversation summaries as technical truth.

## Ferri bin/coupon interaction correction — 29 Dec 2026

- User supplied the actual Ferri interior background and clarified that the waste bin itself must not be picked up and must not invoke José's stockroom/theft flow. The bin hotspot is now LOOK-only scenery. Removed the `pickup-ferri-bucket` scene action for this prop.
- The only collectible at the bin is `Lottery Ticket Coupon`. Its hotspot was moved inside the visible bin area (scene coordinates x=239, y=342, w=30, h=22) and uses the independent `pickup-ferri-lottery-coupon` action. This action has no José actor-away requirement, no José flags and no stockroom interaction.
- Scene source commit: `07815d5c4aa6892f6bdfff33eafde0104eeaf72a`. Regression test commit: `943e57beb0341f83ea1a6098881aae38e705103b`.
- `data/scenes/scenes.js` passes JavaScript syntax parsing. CI and in-game Scene Lab visual QA are pending. Confirm the coupon hitbox visually aligns with the bin in Scene Lab before marking final.

## Lottery coupon discovery gate and uploaded PNG — 29 Dec 2026

- User confirmed upload completed for `assets/lottery-ticket-coupon.png` (20,090 bytes). Production inventory icon map now registers `Lottery Ticket Coupon` to that exact PNG path.
- Coupon hotspot is excluded from hit-testing until `flags.ferriWasteBinInspected` is true. LOOK on the Ferri waste-bin hotspot sets and persists that flag. After inspection the coupon becomes independently clickable/pickable. The bin itself remains LOOK-only and has no bucket pickup action, José-away condition, stockroom action, or theft flags.
- Production code commits: discovery gate `03cab11cdb6a19fe0da66033bac7d91d00afbc8a`; inventory PNG registration `ddb01fb3141ef7771f73456cbb1bc513c7b909c5`; regression test `800fb164a68f927bdd5da94729a9cede2053cb15`.
- QA needed: verify uploaded asset is present at the exact repo path and is served by Worker; verify in-game sequence LOOK bin → coupon hotspot appears → PICK UP coupon → PNG icon appears. Tests and deployment not yet verified.

## Ferri coupon gate + José stockroom doorway visibility — 29 Dec 2026

- Rechecked the actual Ferri scene source and actor renderer against the user's screenshot. José's normal clip was `{x:215,y:0,width:430,height:265}`, so the scripted route was clipped at x=645 (calendar/wall) and at y=265, before he reached the stockroom doorway. Added a separate `scriptedClip` `{x:215,y:0,width:550,height:420}` to the José scene definition. Actor renderer uses `scriptedClip` only while `scriptedSequence` is active, then returns to the original normal clip. This keeps him occluded behind the counter when standing, but visible as he walks through the stockroom doorway at the authored route endpoint x=710,y=365. The existing route and hide-during-wait behaviour are preserved.
- Reconfirmed coupon gating in Production `hitAt`: coupon is excluded from hit-testing until LOOK on `ferri-bucket` sets `ferriWasteBinInspected`; after that it becomes available. The bin remains LOOK-only.
- Commits: actor renderer `ffeec2686a2e3380822fa95ef601d652ee3a68e7`; Ferri José scripted clip `bc4109defce32e948f75ca12f1a02cbf97391211`; regression test `307965def48b5c72bcfee1505e1277682d3ec78b`.
- Syntax checks: all 30 inline scripts in `index.html`, `runtime-scene-actors.js`, and `scenes.js` parse successfully. GitHub Actions validation run `52565067212` and deployment workflow run `52565067651` were queued on commit `307965d`; deployment not yet confirmed. Browser/Scene Lab visual QA still required.
- Next chat: read project docs and current `main` before edits. Specifically inspect José at normal idle (should remain clipped behind counter), stockroom route (should stay visible until the doorway, then hide during wait), and return route. Test coupon unavailable before LOOK and collectible after LOOK. Do not claim visual QA or live deployment without checking.

## Scene Lab / Production gameplay parity — 29 Dec 2026

- User explicitly requires Scene Lab and Production to be exactly the same gameplay-wise. This is now a mandatory rule in `docs/PRODUCTION_RULEBOOK.md`.
- Current-main implementation branch: `fix/gameplay-parity-current-main-2026-12-29`; PR will be created after the branch validation run is confirmed.
- Scene Lab's private José conversation/choice renderer has been replaced with the shared Dialogue Engine and canonical `LSJJoseDialogue` / `LSJJoseRetryDialogue` / `LSJJoseBustDialogue` data.
- Scene Lab now loads the same runtime scene-exit adapter and Ferri shop ledger as Production, and executes the same unpaid-merchandise confiscation + José bust sequence when leaving Ferri with unpaid stock.
- Scene Lab stockroom requests use the same canonical `fake-request-jose` action, shared actor sequence and progression flags as Production.
- Regression tests assert module parity, shared dialogue data, retry flags, stockroom action, exit confiscation and note reward. Tests also preserve the latest approved Ferri waste-bin rule: the bin is LOOK-only; only the loose lottery coupon is a pickup.
- This is a focused José/Ferri parity slice. It is not yet proof that every NPC, scene, puzzle, save-state and travel mechanic across the entire game has been unified. Continue auditing all gameplay paths and migrate remaining duplicated Lab-only interactions into shared modules.
- Do not deploy or tell the user the change is live until the current-main branch's validation is green and the deployed build is verified.

## Gameplay parity implementation status — 29 Dec 2026

- Merged PR #11: https://github.com/hilgerssidney-bot/leisure-suit-juan/pull/11
- Merge commit: `73b96796506fa4f7921ea35424fbdf10f753ba05`.
- Production and Scene Lab now share the José Dialogue Engine, canonical persuasion/retry/bust dialogue modules, stockroom action, Ferri scene-exit adapter and shop ledger.
- Scene Lab now applies the same Ferri unpaid-stock confiscation and José bust flow on exit, and awards the ingredient note only after the accepted final note response.
- Removed Scene Lab's separate hand-authored José conversation/choice renderer. The Ferri waste bin remains LOOK-only and the loose lottery coupon remains the pickup.
- Validation run `52565920411`: **254 tests passed, 0 failed**.
- GitHub Pages deployment run `52566004963`: completed successfully. The follow-up callback cleanup commit is `a5c53a58458f647a082ae4f12ee02775f4ea2675`.
- The Cloudflare Worker production deployment has **not** been run or verified. The Worker workflow is manual; do not claim the live game has this update until that deployment is performed and its version is checked.
- Scope warning: this closes the José/Ferri gameplay divergence. It does not yet prove total parity across every NPC, puzzle, travel system, scene interaction and state transition. The next development task is a full Scene Lab vs Production parity audit, moving remaining Lab-only gameplay/dialogue into shared modules.

## Shared NPC dialogue runtime — 29 Dec 2026

- Added `js/scene/npc-dialogue-runtime.js`, now loaded by both Production and Scene Lab.
- Both hosts now use the same published dialogue loader and the same Sergio/MariCarmen dialogue gate implementation.
- Sergio uses the canonical Sergio dialogue tree and is blocked after `sergioCardIssued` in both hosts.
- MariCarmen uses the same refusal line until `mariCarmenRingGiven`, then starts the canonical branching dialogue tree in both hosts.
- Removed the Scene Lab bespoke Sergio and MariCarmen TALK menu/test-dialogue handlers. Editor-only MariCarmen animation preview remains a separate preview control; it is not the TALK response.
- Production's Ring reward retains control of the glamour actor sequence and explicitly tells the shared dialogue runtime not to interrupt that choreography.
- Added `tests/npc-dialogue-runtime.test.mjs` for shared gates, canonical dialogue starts, published data loading and host wiring; added it to the Scene Lab validation workflow.
- This is the first runtime parity slice after the audit, not global gameplay parity. The Ring reward transaction, Orange-for-card transaction, actor state/choreography, inventory/state provider and broader interaction pipeline still need to move into shared runtime modules. Scene Lab currently does not yet execute the complete Production reward paths.
- CI must pass before this slice is considered validated. No deployment claim until the relevant Pages/Worker deployment is verified.

- Validation result: GitHub Actions run `52589032005` completed successfully. The Scene Lab validation suite reports **260 tests passed, 0 failed** after correcting the initial syntax/test-expectation failures.

## Shared NPC dialogue runtime deployment confirmation — 29 Dec 2026

- PR #13 merged to `main` as `f4901109e696a8a4169034bdeb7706320b55c306`.
- Post-merge Scene Lab validation run `52589210591`: **260 tests passed, 0 failed**.
- GitHub Pages deployment run `52589210692`: completed successfully, deploy job green.
- This confirms the Pages build containing the shared NPC dialogue runtime was deployed. It does not complete global gameplay parity. The audit and remaining transaction/actor/state/travel work remain open.

## Inventory PNG renderer alignment — 29 Dec 2026

- User confirmed Upload Manager processed 15 inventory PNGs, including `assets/inventory/crowbar.png`. Production had PNG mappings for most items but Crowbar still pointed to legacy `assets/crowbar-inventory.png`; fixed it to `assets/inventory/crowbar.png`.
- Scene Lab had a separate inventory renderer whose icon map only covered Brass key, Orange and Patinete card. Other items fell back to text labels. Updated Scene Lab to use uploaded PNGs for Lottery Ticket Coupon, Crowbar, Rope, Scissors, Carving tool, Ingredient note, Adjustable Wrench, Pliers, Screwdriver, Red Paint, Metal Bucket, Utility Rope, Orange-blossom essence, Aged wine vinegar, Coarse sea salt and Honey.
- Scene Lab commit `05d444e40a778e100ac2a82cfcea4f76ee237994`; Production Crowbar mapping commit `3cf074cf0e5bed09ffd72f500b5bcc171d238e30`.
- Syntax check: all 20 Scene Lab and 31 Production inline scripts parse successfully. Refresh Scene Lab and Production separately to verify loaded PNGs. If still SVG, inspect actual image request URLs and cache/network response. Do not claim assets are committed to GitHub; Upload Manager processing is reported by user, while GitHub tree lookup did not expose those binary files.

## José confiscation dialogue trigger reliability — 29 Dec 2026

- User reported that when José confiscated the screwdriver, the follow-up ingredient conversation did not start. Root cause found: `runtimeSceneActors.roundTrip()` refuses to start when the actor is already walking. José has ambient autonomous movement, so the confiscation handler could get `started=false`; the code's fallback started dialogue immediately, before the intended retrieval movement, and could race/interrupt the interaction.
- Fix: explicitly call `runtimeSceneActors.talk('ferri-interior','jose',performance.now())` immediately before starting the scripted retrieval route. `talk()` clears ambient walking/path, then `roundTrip()` can reliably start. The `onArrive` callback still starts the canonical `LSJJoseBustDialogue`; if route start unexpectedly fails, existing immediate fallback remains.
- Production commit `bbccb3742aa75ffde2a19f6f031f3398aff2db43`; regression test commit `a86bd099f17f50cfec1300ef0198fe7a827f58ec`.
- All 31 inline scripts in `index.html` pass syntax parsing. Browser/Scene Lab QA and Worker deployment are pending. Test exact scenario: carry unpaid screwdriver, attempt Ferri exit, José walks over and retrieves it, then the dialogue starts automatically with the ingredient exchange and note.

## New NPC: Reyes — 29 Dec 2026

- Reyes is a newly approved NPC concept, documented in docs/NPC_BIBLE.md.
- Canon: 65 years old, short, glasses, exactly one tooth, black clothing, grey stubble. Constantly begs for money, claiming it is for food, but actually wants to gamble.
- No scene location, backstory beyond this, dialogue, quest function, sprite or implementation has been decided. Do not invent these. Next chat should preserve this canon and ask before expanding the character or creating assets.


## Reyes update — coupon and clothes trade (29 Dec 2026)

- New canon is recorded in NPC_BIBLE and PUZZLE_PLOT_BIBLE.
- Reyes refuses food. Keep his gambling motive understated with indirect references to luck, numbers, a little stake or an opportunity. Do not make him openly confess immediately.
- The Ferri coupon is not a ticket. It must be converted into a real lottery ticket before Reyes will accept it.
- Reyes trades his black outer clothes for the real ticket, then leaves wearing the lingerie and suspenders he had underneath.
- Redemption location/process, Reyes's scene location, and later use of the black clothes are still TBD. Do not implement invented locations or puzzle dependencies.

## Reyes — Ferri exterior staging (29 Dec 2026)

- User supplied Ferri exterior reference and placed Reyes directly in front of the yellow garden hose in the left display window, approximate logical position (270,425) on 960×540 scene.
- Reyes must NOT appear when Juan first arrives by scooter. He appears when Juan first exits Ferri on foot after entering the shop, then remains on later visits until the lottery-ticket clothing exchange.
- Not implemented yet: current Ferri exterior has no Reyes character definition or sprite. Need create approved Reyes sprite/portrait, add actor definition, hide him on initial scooter arrival, and activate him on the first `transitionToScene('ferri-exterior',...)` whose source scene is `ferri-interior`. Keep the activation one-time and persistent. Verify actual sprite feet align with the hose/window ground plane.


## Shared NPC actor choreography and progression transactions — 29 Dec 2026

- Scene Lab now loads the same RuntimeSceneActors runtime used by Production for canonical scene actors, including José, MariCarmen and Sergio. Bóbi and Nigel remain on their existing dedicated Scene Lab movement/render pipelines and are excluded from this runtime to avoid duplicate rendering.
- Added drawActor() for per-actor depth sorting in Scene Lab and reset() for repeatable editor test resets. Scene Lab now uses shared actor runtime update, talk, hit testing, glamour walk and walk-off behaviours. MariCarmen's bikini-to-glamour editor preview remains a separate editor-only preview; it is not used as gameplay choreography.
- Added js/scene/progression-transactions.js, used by both Production and Scene Lab, for the Ring gift and Orange-for-Patinete-card transaction. The shared transaction owns inventory consumption and quest/reward flags. Both hosts then call the same actor runtime for MariCarmen's 760ms glamour walk and Sergio's talk/walk-off sequence.
- Added transaction tests and actor runtime reset/per-actor draw tests. Cross-host wiring assertions are in tests/scene-lab-hotspot-consumer.test.mjs.
- Validation and deployment are pending. Do not mark the changes live until CI and the relevant Pages deployment have been confirmed.
- Remaining parity work: other NPCs, Bóbi/Nigel runtime unification, interaction coordination, travel and full outcome-based cross-host regression coverage. Global Scene Lab/Production parity is not complete.


## Deployment confirmation — shared NPC actor/progression slice — 29 Dec 2026

- PR #15 merged to main as 532c9ef1cddbb69cecea03a96be1d91c9a0512b2.
- Post-merge Scene Lab validation run 52593837576 passed: 270 tests, 270 passed, 0 failed.
- GitHub Pages deployment run 52593837600 completed successfully. Published site: https://hilgerssidney-bot.github.io/leisure-suit-juan/
- PR #14 was closed as superseded by PR #15; its transaction changes were reimplemented on the current main base and merged as part of PR #15.
- No Cloudflare Worker code or bindings were changed by this slice. retired host reported its known build-rate-limit status, but that did not prevent the successful GitHub Pages deployment.
- Global Scene Lab/Production gameplay parity remains incomplete. Continue with the remaining NPCs, Bóbi/Nigel runtime, shared interaction coordination, travel and cross-host outcome tests.

## Reyes master idle assets + José wrong-gift response — 29 Dec 2026

- Generated two transparent full-body Reyes master idle PNGs from the approved style sheet, no hat and with messy grey hair: `assets/characters/reyes/reyes-idle-clothed-master-v01.png` and `assets/characters/reyes/reyes-idle-lingerie-master-v01.png`. Both are 292×724 RGBA, matching the 724px source-height class used by existing character masters (José master is 543×724; game actor render target height is 260 logical px). ZIP `Reyes_Master_Idle_Sprites_v01.zip` contains exactly these two paths. These are source/master poses, not animated walk frames. Not yet uploaded to GitHub/Upload Manager or integrated into a scene.
- José wrong-gift response added in Production `index.html`: after `flags.joseIngredientNoteReceived`, giving José an item routes to “Hombre, can’t you read a simple note?” Until the note has been received, existing gift behaviour is unchanged. Current ingredient identities are still TBD, so all offered items currently receive this reminder after note receipt until valid ingredient delivery rules are authored.
- Production commit: `4eb1c1c2c3e9030dc71c72cd292e7ae8d7a9a97d`. Need regression test and Scene Lab parity before considering complete. No live QA/deployment claim.


## Bóbi and Nigel shared actor runtime — 29 Dec 2026

- Started parity slice on branch `feat/shared-bobi-nigel-runtime-2026-12-29`.
- Scene Lab's bespoke Bóbi/Nigel actor objects, roaming/path loops, frame selection, drawing and hit tests were removed. Both are now loaded through the same canonical `RuntimeSceneActors` module used by Production.
- Added shared actor pause/resume support so an NPC can stop while Juan approaches or during LOOK. TALK resumes the shared actor runtime. Failed approach attempts release the temporary pause.
- Scene Lab now uses the same left/right side approach spacing as Production (104–140 logical pixels at the actor foot anchor).
- Automated regression updates are included. CI, full suite result, deployment and browser visual QA are pending. Do not treat this slice as complete until CI passes and the deployed Scene Lab and Production interactions are checked.
- This slice does not establish global gameplay parity. The shared interaction coordinator, other NPC divergences and travel parity remain outstanding.


## Deployment confirmation — Bóbi and Nigel shared actor runtime — 29 Dec 2026

- PR #16 merged to main as `61c1968f724a924ebaf1683da86f670f62728cfd`.
- Validation workflow #922 succeeded: 271 tests passed, 0 failed.
- Scene Lab's independent Bóbi/Nigel movement, animation, drawing and hit-test pipelines are removed. Both hosts now consume the shared canonical actor runtime and the same pause/resume and side-approach behaviour.
- No Cloudflare Worker code or bindings changed. retired host continues to report its known build-rate-limit failure. GitHub Pages deployment runs #2339 (merge commit) and #2340 (handoff-doc follow-up) were both cancelled before deployment. Do not claim the live site contains this slice; a successful Pages deployment and browser QA are still required.
- Browser-level visual QA of Bóbi and Nigel in Bedroom, Living Room and Garden remains outstanding. Global Scene Lab/Production parity remains incomplete; next migration work is the shared interaction coordinator and remaining gameplay divergences.

## Reyes Ferri reference placement + José stockroom line — 29 Dec 2026

- Added Reyes to `ferri-exterior` at logical spawn `(270,425)`, facing right, height 245, using uploaded `assets/characters/reyes/reyes-idle-clothed-master-v01.png`. This is a reference idle only; mirroring is supported by the shared actor renderer. Current `index.html` hides him on initial load and reveals him on the first transition from `ferri-interior` to `ferri-exterior`, so he is absent on first scooter arrival and appears after Juan exits the shop on foot. `flags.reyesAppeared` prevents retriggering. Scene Lab scene data shows him for visual reference.
- Added José's cheeky stockroom-door line to `open-stockroom-door`: “You can go in, amigo... but mind where you put your hands. Some things back there are very delicate, and I don’t want you getting into a tight spot.” This triggers on opening the stockroom door, not on unrelated inventory use.
- Commits: scene data `8c5522e962a8a9e46604d716ef929876dcf83511`; Production reveal `67d1cf621fdf46ff8866bde1b83afc470932bc4d`.
- Syntax checks pass: scene data (0 script syntax errors) and index.html inline scripts (0 syntax errors). Need visual QA for Reyes scale/grounding and stockroom line trigger. The uploaded sprite paths were confirmed by Upload Manager but were not present in the GitHub tree listing at the time of this update; verify the runtime asset resolver serves them.

## Reyes first conversation implementation — 29 Dec 2026

- Production now routes TALK on Reyes in `ferri-exterior` to `startReyesConversation()` instead of the generic one-line NPC response.
- Added a branching conversation with several player responses at each turn. Reyes claims he needs money for food, refuses the offer of actual food, and indirectly hints at numbers, luck, a little opportunity and a better week without explicitly confessing to gambling. Added comic character beats about his one tooth, empty pockets and luck taking the wrong bus.
- The real lottery ticket exchange is deliberately not implemented in this conversation yet. The Ferri coupon still needs a separately defined conversion route; do not treat the coupon as a valid ticket.
- Production commit `d6bf2ada7d641db08f8b1fe916374d3b1cf4e400`. All 32 inline scripts in `index.html` pass syntax parsing. Scene Lab has not yet been aligned to this branching Reyes conversation; next step should add the same dialogue flow there or route both environments through shared dialogue data.


## Shared interaction coordinator, approach planning — 29 Dec 2026

- New module: `js/scene/runtime-interaction-coordinator.js`, loaded by both `index.html` and `scene-lab.html`.
- Both hosts now call the same `InteractionCoordinator.plan()` to choose a reachable interaction position, compare route costs, apply the 22px arrival tolerance and determine Juan's facing at the destination.
- Character approach candidates are shared, side-only and anchored to the NPC foot line at 104/116/128/140 logical-pixel gaps. José's Ferri customer-side exception remains at (600,432).
- Generic object approaches preserve authored approach points and use the same generated perimeter fallback in both hosts. This removes the prior difference where Production generated fallback candidates but Scene Lab relied on the adapter's smaller default set.
- Existing action handlers, dialogue/puzzle outcomes and host movement/render loops are deliberately unchanged. This slice centralizes approach planning only; it does not yet unify pending-interaction cancellation or action dispatch.
- The latest main-branch Reyes dialogue syntax fixes are preserved; no Reyes content or behaviour is changed by this slice.
- Added coordinator unit tests and wired them into the Scene Lab validation workflow. CI and browser QA are pending. Do not claim global gameplay parity or live deployment until verified.


## Shared interaction coordinator merge and deployment — 29 Dec 2026

- PR #20 merged into main as `aff765f19ed1ae8b47215196a9c434ea749baea5`.
- GitHub Actions validation run #954 succeeded: **277 tests passed, 0 failed**.
- GitHub Pages deployment run #2359 succeeded. Published game: https://hilgerssidney-bot.github.io/leisure-suit-juan/.
- Production and Scene Lab now call the same `InteractionCoordinator.plan()` for object/NPC approach candidate generation, route-cost selection, 22px arrival tolerance and final facing.
- NPC interaction candidates are side-only at the NPC foot line with shared 104/116/128/140px gaps. José retains his Ferri customer-side exception at (600,432). Object approaches retain authored points and use a shared generated perimeter fallback.
- Reyes dialogue syntax and speaker-portrait path fixes from the latest main were preserved. No Reyes content was changed in this parity slice.
- Existing action handlers, dialogue/puzzle outcomes, host movement loops and rendering remain host-specific. This slice does not yet unify pending-interaction cancellation or shared action dispatch. Global Scene Lab/Production gameplay parity is not complete.
- No Cloudflare Worker code or bindings changed. Browser-level side-by-side QA is still required, particularly character side approach, gap, facing and object approach in both Production and Scene Lab.

## Reyes dialogue speaker correction — 29 Dec 2026

- User screenshots showed the `food` and `plan` nodes repeating Juan's selected prompt as Juan dialogue, making Juan appear to answer himself. Rewrote both nodes as Reyes replies, retaining Juan's follow-up options.
- Production commit `4ca71a614782682b36922e238ffffa733ff8f42c`. All 33 inline scripts pass syntax parsing. Verify in browser that the main dialogue portrait/name is Reyes for these nodes and choices remain Juan.

## Patinete mount/ride frame size stability — 29 Dec 2026

- User reported Juan appears much larger on a few frames while mounting/riding the scooter. `LSJPatineteRideAnimation.draw()` previously derived destination width independently from each frame's source aspect ratio, so inconsistent PNG canvas dimensions could change visible scale between frames.
- Updated `js/scene/patinete-ride-animation.js` to use one consistent destination bounding box based on the maximum loaded frame aspect ratio, keeping the rider's displayed height and width stable across the eight-frame cycle. Ride scale remains 90% of the supplied base height.
- Commit `2ebcc1060ce4da39a2f21798c91e248ccf24f7cc`. Syntax check passed. Need browser QA of mounting transition and all eight ride frames; source PNG dimensions were not independently accessible through GitHub in this check.

## Scooter ride scale preview loading fix — 29 Dec 2026

- User reported the Scene Lab scooter ride preview canvas was blank. Replaced its manually reconstructed frame filenames with `LSJPatineteRideAnimation.CANONICAL_FRAME_PATHS`, exactly matching the production ride runtime, and retained the shared `assetUrl()` Cloudflare asset-store resolver.
- Added visible loading status with loaded-frame count and explicit failing asset path on image error. Slider continues to control preview scale only; production scale remains independently set.
- Commit `1240df539c47476957fb2e9b2b28b000c40e499a`. All 22 inline scripts pass syntax parsing. Browser image loading and visual playback still require user QA.

## Scene Lab scooter preview blank-canvas root cause — 29 Dec 2026

- Inspection of `scene-lab.html` showed it referenced `LSJPatineteRideAnimation.CANONICAL_FRAME_PATHS` but did not load `js/scene/patinete-ride-animation.js`. The preview therefore had no canonical frame-path provider, explaining the blank canvas.
- Added the missing script include with a cache-busting version before Scene Lab's inline initialization. All 23 inline scripts pass syntax parsing.
- Commit `f0a5b7683b113dabf84c0a0f526c35176f8e1c2a`. Still needs browser QA to confirm the renderer loads and the Cloudflare Worker returns all eight PNGs.

## Scooter ride scale persistence/export fix — 29 Dec 2026

- User reported the Scene Lab scooter ride scale was not saved when exporting. Root cause: slider only changed preview and was not included in the scene depth draft/publish payload; renderScaleEditor also reset it to hardcoded preview default.
- `depth.scooterRideScale` now stores the selected value per scene, defaults to 0.9, updates the preview and schedules Cloudflare draft autosave, is included in scene publish payload, and is restored when the scale editor renders. The existing all-cloud-drafts export includes the full `depth` object, so it now exports the ride scale as well.
- Commit `19eee3ba2dff311949dd022612fe89ded08a7a7c`. 23 inline scripts pass syntax checks. Verify cloud save/export and confirm production runtime consumes the published field before treating it as a live game setting.

## Production scooter ride scale connection — 29 Dec 2026

- `index.html` now applies the active scene's published `depth.scooterRideScale` to `patineteRideAnimation.setScale()` during rendering, defaulting to 0.9 when absent. Standing/walking Juan continues using the independent actor scale.
- `worker.js` now validates optional scooter ride scale in the 0.5–1.3 range and persists it in both scale draft and published depth. Scene Lab manual cloud save/load now includes the value, in addition to the autosave, publish and all-drafts export paths.
- Commits: gameplay `0ad22ec3d6c6bd3496de41912f34068264f5d566`; Worker `47782dc5177abbdfc1ff27f0043c56e89f5a099f`; Scene Lab `68ed4c8a27fc00c0c425785f5021aa84dad011ea`.
- Index inline scripts (33) and Scene Lab inline scripts (23) pass syntax checks. Worker deployment/CI and in-game browser QA are not yet confirmed. Worker change must deploy before Scene Lab's scale API accepts and persists `scooterRideScale`.

## Mounted scooter ride scale fix — 29 Dec 2026

- User screenshot showed mounted Juan on the scooter still too large although Scene Lab scale saved/published. Root cause: actual patinete travel overlay (`js/scene/patinete-game-runtime.js`) creates a separate `RideAnimation` instance and never passed the published scene's `depth.scooterRideScale`; it therefore always used constructor default 0.9. The regular scene renderer's scale connection did not control this overlay.
- `PatineteGameRuntime.start()` now reads `scene.depth.scooterRideScale` (fallback 0.9) and passes it as `scale` when constructing the mounted ride animation. Commit `eb7deef524ba6461fdc29e21f882d00dce4c8688`. Runtime file passes syntax parse. Deployment and in-game visual QA pending.

## Scooter mounted rider visual scale correction — 29 Dec 2026

- User confirmed mounted rider still too large. Inspection found `patinete-game-runtime.js` was still passing a hardcoded base height `460*.98*.81` (~365px) into RideAnimation; the Scene Lab multiplier was then applied on top, so 90% still yielded ~329px. Changed base mounted ride height to 300px; slider now applies proportionally (90% => 270px). This is separate from the standing sprite and from the per-scene multiplier. Commit `5c658ec44144e7dcddba127a800833883db3709a`. Syntax parse passed; deploy and visual QA pending.


## Shared pending-interaction lifecycle — 30 Dec 2026

- Added `InteractionSession` to `js/scene/runtime-interaction-coordinator.js`. Both Production and Scene Lab now use the same session for pending interaction scheduling, one-shot completion and cancellation.
- A new interaction replaces any older pending callback. Route completion consumes the callback before running it, so it cannot execute twice. Route replacement, failed Production movement, scene transitions, Scene Lab resets and patinete input locking cancel pending work.
- Added `tests/runtime-interaction-session.test.mjs` and included it in the Scene Lab validation workflow.
- This is lifecycle parity, not full interaction parity. Action dispatch, movement/path validation, host-specific actor pause behaviour and dialogue presentation are still separate. Validation workflow #991 passed 282/282 tests; browser QA and Pages deployment remain pending.


## Shared interaction action dispatch — 30 Dec 2026

- Added `js/scene/runtime-interaction-dispatcher.js`, loaded by Production and Scene Lab.
- Both hosts now use the same dispatcher to resolve and invoke canonical declarative actions for PICK UP, USE/OPEN/CLOSE/PUSH/PULL and inventory-item actions. Explicit action IDs remain supported for authored special cases such as the bedroom brass-key transition.
- The dispatcher resolves pickup IDs, per-item action IDs and verb-to-action mappings, then delegates to the existing shared `RuntimeSceneActionAdapter`. Host callbacks still supply state, inventory, dialogue and actor presentation.
- Added `tests/runtime-interaction-dispatcher.test.mjs` for verb, pickup, item and explicit action resolution plus adapter invocation and cross-host wiring. Validation workflow includes the new test.
- Remaining direct adapter calls are intentional explicit José fake-request special cases. LOOK/TALK presentation, exit handling, bespoke story handlers and host-specific choreography are not yet unified. Do not claim full verb or gameplay parity.
- Validation workflow #996 passed **289 tests, 289 passed, 0 failed**. Post-merge Pages deployment and browser QA remain pending.


## Shared declarative interaction action dispatch merged — 30 Dec 2026

- PR #23 merged into main as `d679ad58a0253f05ff207aebf102be1c4e3e99dc`.
- Production and Scene Lab use the same `InteractionDispatcher` for canonical verb actions, PICK UP, inventory-item actions and explicit authored action IDs. The dispatcher delegates to the existing shared `RuntimeSceneActionAdapter`.
- Validation workflow #996 passed **289 tests, 289 passed, 0 failed** before merge.
- Explicit José fake-request special cases remain direct adapter calls. LOOK/TALK presentation, exit handling, bespoke story handlers and host-specific choreography are not unified. Global gameplay parity remains incomplete.
- Post-merge main validation and GitHub Pages deployment are not yet confirmed. Browser QA remains outstanding. Do not claim this slice is live until deployment is verified.


## Hosting architecture cleanup — 30 Dec 2026

- User confirmed retired host is no longer used. All retired host project names, aliases, preview URLs, rate-limit notes and deployment instructions in earlier handoff entries are historical and must not be used for current work.
- Current architecture: the game website is published through GitHub Pages; the Upload Manager API and asset override use the Cloudflare Worker and Cloudflare KV; the Worker production deployment is controlled by `.github/workflows/deploy-worker.yml` and requires explicit production approval.
- Scene Lab is a page in the project website, not a separately hosted retired host application. Verify it through the current GitHub Pages site.
- Never infer deployment success from an old retired host status. Verify the relevant current GitHub Pages deployment or Cloudflare Worker deployment independently.


## Vercel Git disconnect verification — 30 Dec 2026

- User reports that the Git repository connection for the retired `lsj-upload-test` Vercel project has been disconnected in project settings.
- A harmless documentation-only commit is being used to verify that a push to `main` no longer triggers a Vercel deployment. GitHub Pages and Cloudflare workflows must remain unaffected.
- Do not treat the disconnect as verified until the resulting GitHub push has no corresponding new Vercel deployment record.


## No-preview workflow clarification — 30 Dec 2026

- User reconfirmed that Leisure Suit Juan has not used preview deployments as part of its established workflow for a long time.
- PR/branch previews are not an expected validation or delivery stage. If a hosting integration creates one automatically, treat it as an unwanted side effect and do not direct the user to test or approve work there.
- Use source review and automated checks, then the agreed production deployment path and production smoke tests. Never call a change live until production is verified.
- Existing explicit production approval safeguards remain in force unless the user explicitly changes them. This clarification does not authorize an automatic deployment policy change.


## Reyes patinete anchor fix applied directly to main — 30 Dec 2026

- User asked to bypass the blocked PR merge and apply the Reyes fix directly to main. The focused fix was reapplied to current main without merging PR #21 or copying its unrelated branch history.
- Production wiring now supplies Reyes' live RuntimeSceneActors x/y and the renderer's state-dependent vertical offset to PatineteGameRuntime. The runtime snapshots after all overlay assets load, uses the frozen position during approach/mounted/departure, keeps depth scaling tied to the raw foot anchor, and hides source-scene Reyes during transit. Facing/mirroring and character/scooter scales are unchanged.
- Added regression assertions for live-position capture timing, render offset, and transit visibility.
- Main commits: runtime `6197294d`; Production wiring `4d698bf7`; tests `2d349ab2`.
- Automated workflow results were not yet returned at handoff. Browser visual QA and production deployment are still outstanding. Do not call the issue definitively fixed/live until tests pass and the production flow is visually verified.
- PR #21 remains separate and unmerged; its preview-only Wrangler configuration was not copied to main.


## Shared LOOK/TALK runtime — 30 Dec 2026

- Added `js/scene/runtime-character-interaction.js` and loaded it in both Production and Scene Lab.
- Both hosts route generic LOOK and TALK through the same runtime for ambient line rotation, canonical speaker/portrait selection, authored talk text/callbacks and fallback responses.
- Production keeps the Ferri bucket inspection side effect and existing José/Sergio/MariCarmen/Reyes special conversation handlers. Scene Lab keeps MariCarmen and Bóbi/Nigel actor pause behaviour plus José/Sergio/MariCarmen special dialogue starts. Special handlers are invoked before generic actor talk, and actor callbacks remain host-supplied.
- Scene Lab reads the same `LSJDialogueData.ambient` entries for generic LOOK/TALK.
- Added `tests/runtime-character-interaction.test.mjs` and validation workflow wiring.
- CI, merge, Pages deployment and browser QA are pending. Do not claim parity or live deployment until verified.


### Shared LOOK/TALK merge confirmation — 30 Dec 2026

- PR #25 merged into main as `ac0cf308413830cffc2ac968e8d73366096a04ab` after CI passed: **297 tests passed, 0 failed** (run #1010).
- PR #24 was closed as superseded; its stale branch was not merged.
- Shared generic LOOK/TALK runtime is now in main. Browser side-by-side QA and Pages deployment confirmation remain outstanding. Do not claim global parity.


## Reyes coupon rejection response — 30 Dec 2026

- Production `useInventoryItem()` now special-cases `Lottery Ticket Coupon` used on Reyes in `ferri-exterior` and displays: “Close, but no cigar, amigo. This is only a coupon. I need the actual ticket.”
- The coupon is not consumed. This implements only the response beat; the tabacos stand, coupon redemption, real ticket and black-clothes exchange remain future work.


## Universal scooter ride scale — 30 Dec 2026

- User set the mounted patinete ride scale to **65%** and requested removal of the per-scene scaler from Scene Lab and the Interaction Manager.
- Production's normal scene ride renderer and the separate patinete journey overlay now both use a fixed universal 0.65 scale. Departure, transit and arrival no longer read scene depth for ride scale.
- Scene Lab's scooter ride slider and animated preview were removed. Scene autosave/publish and Worker scene-scale records now carry only Juan and NPC character multipliers. Standing/walking character scales remain scene-specific.
- `update-manager.html` was inspected and contains no scooter ride scale control; no unrelated UI was changed there. If “Interaction Manager” refers to a different editor surface, identify its file/URL before altering it.
- Automated regression assertion updated for the universal scale. Browser QA and production deployment remain pending.


## Universal scooter ride scale increased — 30 Dec 2026

- User requested the mounted scooter ride size to increase from 65% to **85%**.
- Both production ride render paths now use a fixed universal 0.85 scale: the separate patinete journey overlay and the regular scene ride renderer. This applies across departure, transit and arrival, independent of scene.
- Scene Lab remains without a per-scene ride scale control; standing/walking character scale is unchanged.
- Regression test updated to enforce the universal 85% setting. Browser visual QA remains necessary to confirm the new size in the live game.


## Reyes absent on first scooter arrival — 30 Dec 2026

- User reported Reyes was already visible on Juan's first arrival at Ferri by scooter, contrary to the approved staging rule.
- Root cause: the main scene actor was correctly marked hidden at startup, but the separate scooter journey overlay independently loaded the destination scene's Reyes definition and rendered him without checking the live actor's hidden state.
- The overlay now reads the destination actor's live hidden state and only renders Reyes when that actor is visible. The first scooter arrival therefore keeps him hidden; after the first on-foot exit from Ferri Interior, the existing `reyesAppeared` story flag reveals him and later scooter arrivals can show him.
- Regression test added. Verify first scooter arrival, enter Ferri, exit on foot, then revisit by scooter to confirm the one-time appearance persists.


## José stockroom return response — 30 Dec 2026

- User noticed that after taking merchandise and José returns from the stockroom, José asks “No luck finding that, I’m afraid. Anything else?” but Juan has no reply.
- Both production stockroom-return callbacks now present José's line as a dialogue turn with Juan's response choice: “No, thanks. I’m good.” Selecting it ends the exchange naturally.
- Added regression coverage for the return line and Juan's response. Scene Lab parity and live browser QA remain to be checked separately.


## José's post-confiscation barter wording polish — 30 Dec 2026

- User requested a more natural explanation after José catches Juan leaving with unpaid merchandise and confiscates it.
- Canonical `js/scene/jose-bust-dialogue.js` now has José acknowledge that Juan wants something but has no money, offer to work something out, hand him a note listing four ingredients, and ask him to bring them one at a time in exchange for a tool each.
- Existing four cryptic clue lines, note-received flag, ingredient identities and tool reward order are unchanged. Production and Scene Lab share this canonical dialogue module.
- Regression test added for the new barter wording.


## Inventory artwork registry and packaging rule — 30 Dec 2026

- User requires an authoritative, reusable register of existing inventory item names and their asset references. Use exact in-game names from the Production renderer; do not rename items or invent names.
- Canonical names/paths were audited from `index.html` on current `main`: Lottery Ticket Coupon → `assets/lottery-ticket-coupon.png`; Brass key → `assets/brass-key-inventory.png`; Orange → `assets/orange-inventory.png`; Ring → `assets/ring-inventory.png`; Crowbar → `assets/inventory/crowbar.png`; Rope → `assets/inventory/rope.png`; Scissors → `assets/inventory/scissors.png`; Carving tool → `assets/inventory/carving-tool.png`; Patinete card → `assets/characters/sergio/sergio-patinete-card.png`; Ingredient note → `assets/inventory/ingredient-note.png`; Adjustable Wrench → `assets/inventory/adjustable-wrench.png`; Pliers → `assets/inventory/pliers.png`; Screwdriver → `assets/inventory/screwdriver.png`; Red Paint → `assets/inventory/red-paint.png`; Metal Bucket → `assets/inventory/metal-bucket.png`; Utility Rope → `assets/inventory/utility-rope.png`; Orange-blossom essence → `assets/inventory/orange-blossom-essence.png`; Aged wine vinegar → `assets/inventory/aged-wine-vinegar.png`; Coarse sea salt → `assets/inventory/coarse-sea-salt.png`; Honey → `assets/inventory/honey.png`.
- 30 Dec artwork package filenames recorded: lottery-ticket-coupon.png, brass-key.png, orange.png, ring.png, crowbar.png, utility-rope.png, scissors.png, carving-tool.png, adjustable-wrench.png, pliers.png, screwdriver.png, ingredient-note.png, red-paint.png, metal-bucket.png, coarse-sea-salt.png, oregano.png, garlic.png, red-chilies.png, lime.png, lemon.png, hibiscus.png, parsley.png. These are package filenames only, not proof of installation on the live site. Keep them distinct from canonical runtime mappings until deliberately reconciled.
- Remaining original artwork requests: Orange-blossom essence, Aged wine vinegar, Honey and Patinete card. Patinete card already has a canonical character asset path; inspect/reuse it rather than creating a duplicate.
- Mandatory ZIP rule: PNG files only, correct canonical paths preserved inside the archive, normally under `assets/inventory/`. No README, previews, source sheets or other files. Inspect archive contents and paths before delivery. Never deliver root-level loose filenames when the game expects `assets/inventory/...`.
- Artwork must be original, high-detail, transparent PNG cutouts matching the approved hand-painted game style. No SVG conversions, sprite-sheet crops, or checkerboard backgrounds passed off as finished icons.


## Standalone Scene Lab hotspot editor — 30 Dec 2026

- Added `js/scene/hotspot-editor.js` and integrated it into `scene-lab.html` on main.
- The editor is a separate accordion/overlay from Avoid and Exit authoring. It selects hotspot rectangles, supports drag-move and corner resize, create/delete, and editing ID display, name, LOOK text, verbs, and numeric bounds.
- It edits the in-memory canonical scene definition in the Scene Lab session and exports the selected scene's hotspot definitions as JSON. It does not automatically commit or publish changes; exported JSON is a handoff for deliberate canonical integration.
- First-version limitations: no approach-point editor, no actions/itemActions editor, no multi-region editor, no automatic save/publish. These must be added before treating it as a complete authoring pipeline.
- Browser interaction QA and GitHub Pages deployment are pending. Avoid and Exit tools were not merged into the hotspot editor.


### Hotspot editor publishing integration — 30 Dec 2026

- Scene Lab's standalone Hotspot Editor edits the canonical `LSJSceneData` hotspot definitions for the selected scene. Its geometry, name, LOOK text and verbs are included in the existing **PUBLISH ALL SCENE CHANGES** request; JSON export is no longer the required handoff step.
- The Worker validates hotspot IDs, names, bounds, verbs and payload size, then stores the validated hotspot snapshot in the published gameplay scene record alongside exits, collision geometry, travel metadata and scaling.
- Production runtime reads published hotspot snapshots and rebuilds runtime hotspot adapters from the published canonical definitions. Scenes without a published hotspot snapshot continue to use GitHub canonical scene data.
- This integration is committed to GitHub `main`. The GitHub Pages interface and Cloudflare Worker are separate deployments. Pages deployment can publish the editor UI; the Worker code change still requires the approved `deploy-worker.yml` production deployment before the new hotspot publish API is available. Do not claim Worker deployment until its workflow succeeds.
- Browser QA is still required: edit a hotspot in Scene Lab, publish the scene, then verify the same hotspot geometry and interaction in Production. Confirm existing puzzle actions/itemActions remain intact through the round trip.


## Hotspot autosave trigger correction — 30 Dec 2026

- Follow-up testing showed that the previous persistence fix only added hotspot data to the autosave request. The hotspot editor did not schedule that request when fields changed, hotspots were created/deleted, or geometry was dragged.
- Added an explicit editor change callback for field edits, create/delete and drag completion; Scene Lab routes it to the existing debounced Cloudflare scene-draft autosave.
- Entering/changing the Upload Manager password also schedules a save, so edits made before entering the password are not silently left unsaved.
- Commits: editor callback `fa512470`; Scene Lab autosave wiring `8f4eda58`.
- Pending: successful Pages deployment and browser round-trip test (edit → wait for autosave status → reload → verify hotspot). Production publish remains a separate explicit action.


## Startup loader 0% diagnostic — 30 Dec 2026

- User confirmed that the startup loader remains at 0% after the Worker production deployment succeeded. The Worker deployment is not evidence that the browser loader is fixed; the loader is part of the Pages-served `index.html`.
- Current `index.html` starts the loader but previously routed uncaught `error` and `unhandledrejection` messages only to the game status element behind the full-screen loader. This concealed the most useful startup diagnostic.
- Commit `513f3ab2` mirrors uncaught engine errors and unhandled promise rejections into the visible loader status line. This is diagnostic only; it does not claim to fix the underlying startup failure.
- Next: verify the GitHub Pages workflow for `513f3ab2`, hard-refresh the game, and report the exact loader status text if an engine error appears. If it still only says “Preparing … assets…” at 0%, inspect the live browser console/network and instrument image readiness; do not mask the issue by faking progress.


## Loader percentage rounding correction — 30 Dec 2026

- User screenshot shows the startup status has advanced to “Polishing the sunglasses…” while the numeric progress remains 0%. This proves at least one asset completion callback ran; it is not the same symptom as a startup script failing before the loader begins.
- Root cause in the visible percentage calculation: `Math.round(completed / images.length * 100)` can display 0% after the first completed asset when the startup image set is large. Status phrase changes on the first completion, while the rounded percent remains zero.
- Commit `479c9c7f` changes the percentage to a clamped ceiling, so the first completed asset is shown as at least 1%. It preserves actual completed/total progress rather than faking a timer.
- Verify Pages deployment and mobile hard-refresh. If the bar still stalls at a small nonzero percentage, investigate individual image waits and total startup asset count separately.


## Startup loader null-image crash fix — 30 Dec 2026

- User provided the visible startup error: `Uncaught TypeError: Cannot set properties of null (setting 'onload')`.
- Root cause confirmed in current `index.html`: scene backgrounds are now lazy-loaded, so the `bg` array intentionally contains `null` for scenes not yet requested. The legacy startup handler spread all `bg` entries and assigned `img.onload` without filtering null entries.
- Fixed the handler to operate only on actual `HTMLImageElement` instances and made the error filename fallback safe. This preserves lazy per-scene loading and does not eagerly recreate every background image.
- Fix commit: `c04d44fe`. Verify Pages deployment and mobile hard-refresh. If another engine error appears, diagnose that exact error rather than altering the progress calculation again.


## Cervecería 101 exterior art modes prepared — 31 Dec 2026

- User approved two exterior visual states for the new Cervecería 101 location in Villena: `day` (normal terrace) and `performance-night` (Vicente's band event).
- Prepared both backgrounds in one Production Upload Manager package: `Cerveceria_101_Both_Modes_assets_v01.zip`.
- Canonical asset paths inside the ZIP:
  - `assets/scenes/scene-07-cerveceria-101/SC07_Cerveceria_101_Exterior_Day.png`
  - `assets/scenes/scene-07-cerveceria-101/SC07_Cerveceria_101_Exterior_Performance_Night.png`
- Both PNGs are 1920×1080. Day mode retains the left meeting table and the two decorative seated Spaniards at their separate table; performance-night mode removes all tables/chairs and those daytime background patrons, changes the scene to night, and adds party string lighting. The scooter bay remains on the right in both modes.
- The table and chairs intended for Juan's meeting must be implemented as a removable furniture group/state, not permanently baked into the normal background. Performance mode must hide all furniture and use separate band/audience sprites. The scooter bay must remain clear.
- The ZIP is prepared but has NOT yet been imported through Production Upload Manager. Do not claim assets are published/live until the user imports the package and the exact paths are verified in the project.
- This is exterior artwork only. No `cerveceria-101-exterior`/interior scene definitions, walk polygons, collision geometry, entry/exit anchors, hotspots, scooter route, or runtime mode switching have been authored yet. Do not mark the scene active or playable. Next: import the ZIP, then author the exterior draft and its two background states in Scene Lab; build the interior as a separate scene after its artwork is approved.


## Cervecería 101 mode trigger clarified — 31 Dec 2026

- User clarified that the daytime/basic exterior is the default scene state during normal gameplay.
- The performance-night exterior is conditional and must only be activated when the player reaches a future, currently undetermined game level/meeting milestone. Do not trigger it merely by entering Cervecería 101, by time of day, or by an arbitrary scene flag.
- The exact level/meeting condition is intentionally TBD. Keep the performance background and furniture/crowd/band state switch available as a future gated event, but do not invent the trigger or activate performance mode until the user defines the milestone.
- Default entry, scooter arrival/parking, NPC meeting table and normal daytime terrace all remain in the basic mode.


## Cervecería 101 exterior first integration — 31 Dec 2026

- User confirmed the two exterior PNGs were uploaded. Added canonical Scene Lab draft `cerveceria-101-exterior` in `data/scenes/scenes.js` and registered it as `draft` in `data/scenes/scene-bible.json`.
- Default background path: `assets/scenes/scene-07-cerveceria-101/SC07_Cerveceria_101_Exterior_Day.png`.
- Reserved performance-night asset path: `assets/scenes/scene-07-cerveceria-101/SC07_Cerveceria_101_Exterior_Performance_Night.png`; intended trigger remains a future meeting/game milestone TBD. The scene definition records this as `performanceBackground` metadata, but the current runtime does not yet implement a background-state switch. Do not claim performance mode is playable until renderer/state handling is added and tested.
- Added provisional 960x540 walk plane, building/planter/bollard obstacles, left-side patinete arrival entry point, right-side parked patinete anchor, meeting-table hotspot/approach points, decorative two-locals hotspot, and visible entrance hotspot. No interior destination/exit has been assigned because no Cervecería 101 interior scene definition/artwork exists yet.
- Scene source commit `8ca3781c`; Scene Bible registration commit `73e7bd00`.
- Status remains `draft`, not active/playable. Need verify uploaded asset URLs resolve in Scene Lab, review geometry against actual 1920x1080 artwork at 960x540 logical scale, refine collision/approach points, add removable furniture layer/state handling (day table is baked into day background; performance-night background has no furniture), create the interior scene and reciprocal door exits, then implement the milestone-gated performance background switch and band/audience sprites. Only after visual/gameplay QA promote the scene to active.


## Cervecería 101 interior scene draft — 31 Dec 2026

- User approved adding tasteful interior foreground dressing while preserving a broad central walking corridor to the bar.
- Prepared `Cerveceria_101_Interior_assets_v01.zip` containing `assets/scenes/scene-08-cerveceria-101-interior/SC08_Cerveceria_101_Interior_Base.png` at 1920x1080. Artwork includes a small barrel/checkered-cloth/olives/lantern vignette at lower left and a narrow ceramic-jug/lemons/flowers side table at lower right. The central tiled floor remains clear. Interior art is prepared but not yet confirmed uploaded to Production Upload Manager.
- Added `cerveceria-101-interior` as a draft in `data/scenes/scenes.js` and `data/scenes/scene-bible.json`. It has an open floor walk plane, counter/stool obstacles and interaction points, side décor obstacles, an entry point from exterior, and a reciprocal door exit to the exterior. Exterior now has the matching entrance exit to interior.
- Commits: scene source `ac770645`, scene bible `80f817c2`.
- Both scenes remain drafts. Need upload interior ZIP, confirm asset resolution, test walk paths/door transitions and collision in Scene Lab and game. Existing exterior furniture is currently baked into daytime background and performance-night art has no furniture; removable furniture state still needs separate prop/layer handling. Performance night remains gated by the future meeting milestone TBD.


## Cervecería 101 interior upload confirmation and scene regression test — 31 Dec 2026

- User confirmed the interior ZIP was uploaded through Production Upload Manager. Its canonical image path is `assets/scenes/scene-08-cerveceria-101-interior/SC08_Cerveceria_101_Interior_Base.png`; exterior day and performance paths remain under `assets/scenes/scene-07-cerveceria-101/`.
- Both Cervecería scene definitions and reciprocal door exits are present in `data/scenes/scenes.js`; both catalog entries remain `draft` in `data/scenes/scene-bible.json`.
- Scene Lab validation run for the initial interior integration failed 5 tests: 4 unrelated existing assertion failures in runtime/patinete/José tests, and one stale canonical scene-count assertion expecting 6. Updated `tests/scene-schema.test.mjs` to expect 8 canonical scenes and added Cervecería-specific checks for both scene definitions, asset paths, left-side arrival/right-side parking, milestone-gated performance background, reciprocal exits, walkable entry points and a reachable bar approach.
- Regression-test commit: `c8378e25`. CI is running; inspect results before claiming validation passes.
- Uploaded binary availability has not been independently checked via authenticated Upload Manager listing in this chat. User confirmation is recorded, but a successful public asset fetch could not be established through the available GitHub fetch interface. Verify in Scene Lab/browser before promoting scenes to active.
- Do not activate scenes yet. Need visual browser QA for collision geometry, entry/exit placement, approach to both bar stools/counter and correct rendered asset. Performance mode remains inactive until the future meeting milestone is defined.


## Cervecería 101 activation — 31 Dec 2026

- User explicitly requested activation of both Cervecería 101 scenes. Updated `data/scenes/scene-bible.json`: `cerveceria-101-exterior` and `cerveceria-101-interior` are now `active`.
- The two scene definitions, reciprocal walking exits, scooter arrival/parking setup and interior bar approach remain as authored in `data/scenes/scenes.js`.
- Activation commit: `9957d586`.
- Important QA qualification: GitHub Pages deploy succeeded for the preceding code/test commits, but the latest Scene Lab validation run for `c8378e25` still failed 5 tests (4 existing unrelated runtime/patinete/José assertions plus the stale scene count assertion, which was corrected in that commit). The activation itself is a catalog status change; it is not evidence that visual/browser path testing or uploaded-asset readback has passed. Verify actual scene rendering and walk routes in Scene Lab/game next.
- Performance-night background remains reserved for the future meeting/game milestone TBD; activation does not enable performance mode.


## Draggable Cervecería 101 scooter placement in Scene Lab — 31 Dec 2026

- Added direct canvas drag placement for the parked patinete on `cerveceria-101-exterior` in Scene Lab (`scene-lab.html`, commit `6b5773dd`). Drag the visible parked scooter to move it. Its authored `scooter.position` updates in 960x540 scene coordinates; the `scooter.approach` point moves by the same delta so Juan's parking approach remains aligned.
- Added a gold dashed selection outline while rendering the scooter in the Cervecería exterior Scene Lab preview.
- Cloudflare scene draft autosave now includes `worldLocation` and `scooter`, verifies scooter read-back, and reloads saved scooter coordinates after scene refresh. PUBLISH ALL SCENE CHANGES sends the same scooter metadata into the published gameplay record.
- Added a Scene Lab regression test for drag, approach-point movement, autosave/readback and reload hydration (`c5af80e5`).
- Needs user browser QA: open Cervecería 101 Exterior in Scene Lab, drag the scooter to the desired parking location, confirm the status reports Cloudflare verification, refresh, and confirm the scooter remains there. Then use PUBLISH ALL SCENE CHANGES to publish the final placement. Do not claim browser-tested until user confirms.


## Cervecería 101 blocked walking routes fixed — 31 Dec 2026

- User reported Juan could not find a clear path in both the exterior and interior.
- Root cause confirmed in canonical `data/scenes/scenes.js`: exterior scooter arrival spawn `(40,485)` was inside the left planter obstacle (`x=0..105`); interior entry spawn `(150,455)` overlapped the barrel/decor obstacle (`x=0..170`). With actor radius 12, both starts failed `SceneNavigator.isWalkable`, so pathfinding immediately returned no route.
- Moved exterior arrival spawn to `(120,485)` (still left-side arrival, now clear of planter) and interior `from-exterior` spawn to `(200,455)` (clear of barrel obstacle). Kept scooter parking at right and other scene layout unchanged.
- Added regression checks for both spawn points and paths to exterior entrance, meeting table and scooter, plus left/centre/right bar approach points.
- Commits: `bb732515` (spawn correction), `ef2ed100` (navigation regression tests).
- Awaiting CI result and browser confirmation. No unrelated scene geometry changed.


## Scooter dragging enabled for Outside Juan's Garden — 31 Dec 2026

- User reported the scooter could be dragged in Cervecería 101 Exterior but not in Outside Juan's Garden patio.
- Root cause in `scene-lab.html`: the shared pointerdown handler explicitly returned unless `sceneIds[scene] === 'cerveceria-101-exterior'`, despite Outside Juan's Garden having a canonical `scooter.present: true` definition.
- Removed the scene-ID restriction. Any scene with a present scooter can now drag the parked scooter, and its approach point moves with it. Existing Cloudflare draft autosave/readback and publish payload apply across scenes.
- Commits: `663bf3d6` (fix), `04a66956` (regression test).
- Awaiting CI and Pages deployment. User should open Outside Juan's Garden in Scene Lab, drag the scooter, then refresh to confirm Cloudflare persistence. Do not claim browser QA until confirmed.


## Ferri exterior scooter drag target follow-up — 31 Dec 2026

- User reports the parked scooter outside Ferri still cannot be dragged, although the scene-agnostic pointer handler is present.
- Confirmed `ferri-exterior` has `scooter.present: true` and a valid parked patinete definition. The generic handler now permits it, so there is no remaining scene-ID restriction.
- Hardened hit testing for the visible sprite: `parkedScooterBounds()` now adds a generous 22% horizontal / 16% vertical (minimum 24/20 scene px) drag margin. Added `touch-action:none` to the scene canvas to prevent mobile browser panning from cancelling pointer drags.
- Commits: `e6e3283b` (hit target/touch handling), `b4ead70f` (regression test).
- Needs deployment and user QA specifically on Ferri exterior. The earlier generic drag commit did not establish the Ferry fix from browser testing; confirm user can grab the scooter body/wheels and drag it, then refresh to confirm save.

## Patinete mount-position continuity — 31 Dec 2026

- Fixed the mount transition in `js/scene/patinete-game-runtime.js` (commit `5554014`). After Juan reaches the authored `scooter.approach` point, the mounting sequence now animates him with the existing walking movement to the authored `scooter.position` before switching to the mounted ride frames. The mounted ride therefore starts from the same scene-authored position as the parked scooter instead of snapping Juan there at mount-animation start.
- The two-second mounted pose hold remains unchanged. The approach point remains independently authored; changing the scooter position in Scene Lab changes the destination of the mount movement when that scene data is published.
- Automated/browser validation has not yet been confirmed. Check the commit's CI and perform visual QA in the game before calling the transition fully verified.


## Cervecería 101 world-registry startup error — 31 Dec 2026

- User screenshot showed startup stopping at 0% with `ENGINE ERROR: Uncaught Error: Patinete world data: cerveceria-101-interior.worldLocation.connections[0] references unknown target location cerveceria-101-exterior`.
- Root cause confirmed: `scene-world-index.js` resolves `worldLocation.connections[].to` against `worldLocation.id` values, not scene IDs. The exterior scene ID is `cerveceria-101-exterior`, but its actual world location ID is `cerveceria-101`. The interior return connection incorrectly used the scene ID.
- Corrected `data/scenes/scenes.js` so the interior connection targets world location `cerveceria-101`, retaining target entry point `from-interior` and walk travel mode. Commit: `a633bdae`.
- This fixes the invalid world-registry reference at source. Verify the Pages deployment and reload the game to confirm the startup error is gone and the interior-to-exterior walking exit works. No Cloudflare Worker production deployment is required for this static source correction.

## Saved-game scene loading animation — 31 Dec 2026

- Updated `loadGame()` in `index.html` (commit `b56ab3e`) so loading a save from a different scene uses the same in-viewport purple/gold `scene-load-panel` and `ensureSceneAssetsReady()` pipeline as normal scene transitions. The saved scene's artwork is prepared before the save state and Juan's saved position are activated; gameplay input is locked during preparation and the panel is hidden/unlocked in `finally` on success or failure.
- Loading a save within the already active scene remains immediate because no scene transition or new scene artwork preparation is required. Automated/browser validation and Pages deployment are not yet confirmed.

## Per-scene patinete rider scale — 31 Dec 2026

- Added `scooter.riderScale` as a scene-authored multiplier, defaulting to `0.9` (90%). Scene Lab now exposes a dedicated `SCOOTER RIDER` percentage slider for each scene with a present scooter; it updates the same scooter metadata already included in scene draft autosave and PUBLISH ALL.
- Production patinete runtime reads the source scene's riderScale for approach/mount/departure and switches to the destination scene's riderScale for arrival/dismount. Intermediate transit stages explicitly use 90%, independent of either endpoint.
- Commits: `9323c81` and `8056cc9` runtime; `4904116` Scene Lab. Automated syntax/browser testing and Pages deployment still need confirmation. Existing scene data without riderScale uses 90% fallback.

 
## Cervecería 101 added to the scooter service area — 31 Dec 2026

- Added reciprocal scooter destination links among the three currently authored outdoor scooter locations: `outside-juans-garden`, `ferri`, and `cerveceria-101`.
- Each direction targets the destination scene's existing `patinete-arrival` entry point. The existing Outside Juan's Garden ↔ Ferri route remains intact; both now also connect to Cervecería 101.
- Cervecería 101 Exterior remains scooter-enabled and retains its current parking position (835,465) and approach (790,470). Cervecería 101 Interior remains scooter-disabled and connected to the exterior by walking only.
- Added canonical scene-schema assertions for all reciprocal links and the indoor exclusion. No extra scooter object was created; the one-world-scooter rule remains unchanged.
- Pending: automated workflow results and Pages deployment check, then in-game QA of each route direction, arrival landing and the ride-card/credit destination filters. No Cloudflare Worker production deployment was requested or performed.


## Cervecería 101 scooter mount identity fix — 31 Dec 2026

- User reported Juan could not mount the scooter at the service-area exterior after Cervecería 101 was connected to the scooter service network.
- Root cause in current `main`: `cerveceria-101-exterior` declared `scooter.id: "cerveceria-patinete"`, while the existing shared scooter at Outside Juan's Garden and Ferri uses the canonical `rental-patinete` identity. The venue was connected in the world graph, but its local scooter record incorrectly represented a separate scooter identity, conflicting with the one-world-scooter design.
- Changed Cervecería 101 Exterior to use `rental-patinete`. Its authored parking `(835,465)`, approach `(790,470)`, arrival anchor, service-area connections and interior walking-only status are unchanged.
- Added regression assertions that Cervecería uses `rental-patinete` and every present scooter across the canonical scene set shares that identity.
- Browser QA still required: load Cervecería 101 Exterior, use the scooter, confirm Juan walks to it and completes the mount/navigation sequence. No Cloudflare Worker production deployment is needed or authorized for this static source correction.


## Cervecería 101 scooter arrival walkability fix — 31 Dec 2026

- Follow-up user report: Juan could not walk after arrival at Cervecería 101. Root cause in `index.html` scooter completion handler: it placed Juan at `destinationScene.scooter.approach.x - 55`. Cervecería's approach is `(790,470)`, making the player position `(735,470)`, exactly on the left edge of the bollard obstacle spanning x=700..735. With the 12 px actor collision radius, that spawn is not walkable.
- Updated scooter arrival completion to ask the destination `SceneNavigator` for the nearest walkable point around the preferred dismount position, using actorRadius 12. The destination arrival anchor is the fallback search origin; if neither yields a safe position, the callback raises a clear error instead of silently trapping Juan.
- Added regression assertions proving the old Cervecería position is blocked and the resolved dismount position is walkable. No obstacle, scooter, approach or scene artwork coordinates changed.
- Commit/CI/Pages deployment and live browser QA pending. No Cloudflare Worker production deployment is needed or authorized for this static runtime correction.


## Scooter arrival and dismount continuity — 31 Dec 2026

- User reported that scooter arrival animation stopped at the left side then Juan snapped to the right, and dismount left him stuck/twitching.
- Root cause: arrival animated only to the destination arrival anchor. The dismount handler then teleported the overlay to scooter approach x minus 55, and completion reset the normal player to arrival anchor x minus 55. The index completion callback subsequently resolved another safe parking position. These competing placements caused the visible snap and the blocked Cervecería dismount coordinate.
- Runtime now receives getSafeDismountPosition from the main scene navigator. Arrival animation travels to the same collision-aware safe point used by dismount and normal player placement. This keeps the final visual position and gameplay coordinates aligned.
- Runtime changes: 2e3e47432782c2af1c12ffce2169780a35235233; index integration: 06f72987e7cae64c54475b3deb79712cd52f2424; regression test and documentation commits follow.
- Automated workflow and hosted browser QA pending. No Cloudflare Worker production deployment was requested or performed.


## Cervecería 101 scooter interaction ID fix — 31 Dec 2026

- User reported the patinete is visible at Cervecería 101 Exterior, but USE does not mount Juan or start the travel sequence.
- Root cause: `performAction()` in `index.html` starts the scooter runtime only when the clicked hotspot ID is `rental-patinete`. Cervecería's scooter scene object and hotspot still used `cerveceria-patinete`, despite the scooter data itself already using the canonical `rental-patinete` identity.
- Updated both the Cervecería scooter scene object and hotspot IDs to `rental-patinete`; LOOK/USE verbs, hotspot bounds and approach points remain unchanged. Added regression assertions for the canonical ID across scooter record, scene object and USE hotspot.
- Scene data commit: f79e2c4eee21c7cf83eb85bf45daccecd01c4961; regression test commit: ccc4919233b04aebe9faa240a122049d693b3b42; documentation commit follows. Hosted browser QA and Pages workflow confirmation pending. No Cloudflare Worker production deployment was requested or performed.


## Cervecería 101 scooter boarding route fix — 31 Dec 2026

- Follow-up to the hotspot ID correction: USE could still fail before the patinete runtime started because beginInteraction() first asked the generic interaction coordinator to find a route to one of the hotspot approach candidates. Cervecería's bollards divide the arrival side from the authored scooter approach, and the scooter runtime already owns the boarding animation.
- Production now hands USE on rental-patinete directly to PatineteGameRuntime. The runtime uses SceneNavigator.findPath for both the walk from Juan's current position to scooter.approach and the final walk to scooter.position, rather than a straight-line animation through scene obstacles.
- Added tests for direct USE dispatch, navigator injection and both Cervecería path segments. Scene coordinates and artwork were not changed.
- Pending automated workflow and hosted browser validation. No Cloudflare Worker production deployment was requested or performed.


## Cervecería 101 removed-bollard collision sync — 31 Dec 2026

- User corrected the earlier boarding diagnosis: the bollards had already been removed from the exterior artwork. Current `data/scenes/scenes.js` still contained the stale invisible collision polygon `cerveceria-right-scooter-bollards` spanning x=700..735.
- Removed that obsolete polygon so scene collision data matches the current artwork. Kept the building/wall and left planter obstacles, scooter coordinates, approach point, entry point and hotspot unchanged.
- Updated scene-schema regression coverage: no bollard collision polygon may remain, and the preferred dismount point (735,470) must be walkable with actorRadius 12.
- The patinete USE bypass and path-based approach/mount logic remain. CI and Pages deployment need confirmation; hosted browser QA is still required. No Cloudflare Worker production deployment was requested or performed.


## Patinete runtime cache-bust after Cervecería boarding fix — 31 Dec 2026

- User reported the hosted game still did not mount at Cervecería 101 after the bollard collision sync was deployed.
- Inspection found `index.html` still referenced `js/scene/patinete-game-runtime.js?v=20261229-scale-fix2`, even though the runtime file had since changed to use navigator-based boarding paths. A browser cache could therefore keep serving the older runtime under the unchanged URL.
- Updated the script URL to `?v=20261231-cerveceria-boarding-fix` and added a regression assertion that the current cache key is present. No gameplay logic or scene geometry changed in this cache-bust pass.
- Pages deployment and user-side browser verification are pending. The current canonical Cervecería scene has no scooter-bollard collision polygon; its route and dismount positions should be walkable.


## Cervecería patinete OPEN verb dispatch — 31 Dec 2026

- User clarified the failed interaction displays the generic “does not seem to open” response rather than Juan moving towards the scooter.
- Root cause in the current production source: the scooter runtime handoff was guarded by `verb === 'USE'` only. If OPEN was the active action, the scooter hotspot fell through to the generic interaction/action handler and never reached the patinete runtime.
- Updated both `beginInteraction()` and `performAction()` so OPEN and USE on the canonical `rental-patinete` hotspot enter the same patinete runtime. This is a scooter-specific alias; other scene objects retain their existing OPEN/USE behaviour.
- Added regression assertions for both dispatch points. Automated validation and Pages deployment must be checked before hosted behaviour is considered verified. No Cloudflare Worker production deployment was requested or performed.


## Cervecería published scooter hotspot identity normalization — 31 Dec 2026

- Compared the Cervecería 101 exterior scooter path against Ferri Exterior. Both canonical GitHub scene definitions use `rental-patinete`, and both route USE through the same patinete runtime. Cervecería also loads published Scene Lab hotspot snapshots at runtime, replacing canonical hotspot definitions.
- Root cause of the remaining live mismatch: an older published Cervecería hotspot snapshot can still carry the former `cerveceria-patinete` ID. The canonical GitHub hotspot fix alone does not rewrite an already-published Worker snapshot, so `hitAt()` returns an ID the USE dispatcher does not recognise.
- Updated gameplay snapshot hydration to normalize the legacy Cervecería hotspot ID to the canonical ID from `live.scooter.id` when a present scooter exists. This keeps the current published geometry/text/verbs while repairing only its stale identity.
- Removed the temporary OPEN alias: only USE on `rental-patinete` starts the scooter runtime, matching the intended gameplay interaction. Regression coverage checks the snapshot normalization and USE-only dispatch.
- Pages deployment and automated validation must be checked. This is a Pages/gameplay client fix; no Cloudflare Worker production deployment was requested or performed.


## Cervecería scooter dispatch hardening after hosted retest — 31 Dec 2026

- User retested the deployed published-hotspot normalization and reported the scooter still did nothing.
- Re-examined hydration order: published scooter data was assigned after the first hotspot-ID normalization, so a stale published scooter ID could re-enter the live scene record. The earlier normalization also only recognised one old hotspot ID.
- Hydration now restores the canonical scooter ID from the GitHub scene definition after applying published scooter data, and normalizes the published Cervecería hotspot when its ID matches either the legacy ID, the published scooter ID, or its Patinete name.
- Added `canonicalPatineteHit()` at both `beginInteraction()` and `performAction()` so a stale Cervecería scooter hotspot ID is normalized immediately before USE dispatch. Only USE starts the runtime; no OPEN alias.
- Regression assertions updated. Await Pages deployment and validation, then retest the hosted game. This still does not constitute a confirmed in-game fix until user retest.


## Closer approach before walking exits — 31 Dec 2026

- User requested that Juan walk a little closer to an exit before using it.
- Added `walkCloserToExit(exit, complete)` in `index.html`. It evaluates four nearby positions around the exit bounds, resolves each to a walkable point with actor radius 12, calculates a route from Juan's current position, and selects the nearest reachable candidate. Juan walks there before `transitionToScene()` is called. If already close enough, transition proceeds without an extra step.
- Applies to the existing generic walking-exit path, so authored door/gate exits share the behaviour. Existing exit availability checks and Ferri confiscation flow remain in place.
- Added a regression assertion and documented the rule in `docs/PRODUCTION_RULEBOOK.md`. Pages deployment and automated validation must be checked; in-game QA remains outstanding.


## Scene Lab playable game launcher — 31 Dec 2026

- Added `PLAY THIS SCENE` to the Scene Lab toolbar. It opens the real `index.html` game in a new tab for the currently selected Scene Lab scene, passing `sceneLabTest=1` and the selected scene ID.
- The game recognises this explicit test-only URL mode, starts Juan at the selected scene's authored `patinete-arrival` entry point when present (otherwise its first authored entry point), and grants a temporary Patinete card with 25 credits only when the selected scene has a present scooter.
- Test setup exists only in the new tab's in-memory game state. It does not write or overwrite normal save slots, story progress, or inventory persistence. Normal game launches without the query parameters are unchanged.
- Added regression coverage for the Scene Lab button, URL parameters, scene spawn and temporary card access. Await validation and Pages deployment before use.


## Scene Lab game launcher fully stocked inventory — 31 Dec 2026

- User confirmed the PLAY THIS SCENE launcher should provide a stacked/full inventory.
- In explicit `sceneLabTest=1` launcher mode, the playable game now grants every canonical item currently mapped by the Production inventory renderer: Lottery Ticket Coupon, Brass key, Orange, Ring, Crowbar, Rope, Scissors, Carving tool, Patinete card, Ingredient note, Adjustable Wrench, Pliers, Screwdriver, Red Paint, Metal Bucket, Utility Rope, Orange-blossom essence, Aged wine vinegar, Coarse sea salt and Honey.
- Patinete card test state is also enabled with 25 credits. Items are added uniquely; normal launches and saved inventory are unchanged because this only runs in the isolated launcher URL mode.
- Regression test updated to assert the complete canonical inventory list and card flags. Await validation and Pages deployment.


## Scene Lab launcher startup ReferenceError fix — 31 Dec 2026

- User screenshot showed launcher startup failed with `ReferenceError: Cannot access 'sceneIds' before initialization`.
- Root cause: test-mode setup read `sceneIds` immediately after navigator construction, but the `const sceneIds` declaration appeared later in the script. This triggered the temporal-dead-zone ReferenceError before gameplay startup.
- Moved the complete Scene Lab test-mode setup block to immediately after the `sceneIds` declaration. It still runs before gameplay input and renderer startup, and retains selected-scene spawn plus full temporary inventory/card setup.
- Added regression assertion that the `sceneIds` declaration precedes `sceneLabTestParams` initialization. Pages deployment and validation must be checked before launcher retest.


## Scooter action normalization and inventory tray height — 31 Dec 2026

- User reports that tapping the Cervecería scooter still produces the generic “That does not seem to open” response after the first Worker production deployment.
- Hardened the interaction entry point: when the canonical patinete hotspot is clicked with USE, OPEN or CLOSE active, the handler normalizes the action to USE, updates the action HUD/highlight, and immediately dispatches to the patinete runtime before generic object handling. The performAction guard also accepts the normalized scooter action. Other objects' OPEN/CLOSE behaviour is unchanged.
- Reduced the inventory tray (`#inventory`) height by exactly 10 CSS pixels using `calc(53% - 10px)`; its top, width, horizontal scroll and item sizing remain unchanged.
- Added regression assertions for scooter action normalization and inventory tray height. This commit is newer than the last Cloudflare Worker production deployment and must be deployed to the Worker before the live game reflects it. No claim of live fix until a new Worker deployment succeeds and user retests.


## Cervecería scooter canonical hit-test priority — 31 Dec 2026

- User reports that after Worker deployment of action normalization, clicking the scooter still falls through to the generic “That does not seem to open” response.
- Source trace confirms that message is emitted only by the generic `performAction()` fallback when the hit is not routed to the patinete runtime. The previous action normalization still depended on the returned published hotspot having an ID/name recognisable as the scooter.
- Added a higher-priority hit test in `hitAt()` for Cervecería 101 exterior. It checks the click coordinates against the canonical scooter hotspot bounds in `LSJSceneData` and returns a canonical `rental-patinete` hit before actor or published-hotspot hit testing. This prevents stale published hotspot IDs or overlapping generic hit targets from intercepting scooter clicks.
- Added a regression assertion for canonical scene hotspot priority. Must deploy this newer commit to the production Cloudflare Worker before retesting. No deployment claim until workflow succeeds.


## Patinete walk-path recovery after scooter hit fix — 31 Dec 2026

- User confirmed the scooter action is attached to the parking-bay hotspot rather than the rendered patinete itself, and the next runtime error was `No walkable route to the patinette`.
- Root cause: `getWalkPath` passed Juan's exact current coordinates straight into `SceneNavigator.findPath()`. That API returns no path when the exact start is blocked by the walkability mask, even if a nearby valid start exists. Updated the production adapter to resolve both start and target to nearest walkable points (actorRadius 12, maxRadius 96) before pathfinding, and accept a near-zero route only when points are within 12px.
- Added regression assertions for safe start/target resolution. Must deploy this commit to Cloudflare Worker and retest actual mounting. No production deployment performed by this commit.


## Cervecería patinete hotspot is now sprite-sized and data-authored — 31 Dec 2026

- Removed the Cervecería-only hardcoded branch from production `hitAt()`. Production no longer manufactures a scooter hit from the old parking-bay bounds.
- Changed the canonical Cervecería scene object and hotspot name from “patinete parking spot/bay” to “Juan's patinete”. The hotspot bounds now cover the visible scooter sprite (authored rect x=585, y=350, width=305, height=185) rather than the parking sign/bay region; approach candidates remain on the walkable terrace.
- The ordinary shared runtime hotspot adapter now resolves this authored hotspot just like other scene objects. Scene Lab's data view and production use the same scene definition, removing the hidden special-case discrepancy.
- Existing safe-start/safe-target path recovery remains in the current production adapter. Tests updated to assert the hardcoded hit branch is absent and the scene-authored sprite bounds are present.
- Commits: `ed81f16` (remove hardcoded branch), `41236c0` (scene hotspot bounds/name), `e872820` and `ac16a81` (tests).
- Must deploy the final `main` commit to Cloudflare Worker and verify in the hosted game. No production deployment has been triggered by these changes.


## Cervecería patinete hotspot overlap refinement — 31 Dec 2026

- User screenshot still showed generic “That does not seem to open.” after the rectangular hotspot change. Current canonical hit-test sorts overlapping hotspots by area; the broad scooter rectangle overlapped the background guests' table hotspot, which is smaller and therefore won hit-test priority in the shared adapter.
- Refined the patinete hotspot with two regions matching the visible scooter silhouette: deck/rear+front wheel area `{x:720,y:435,width:190,height:100}` and stem/handlebar area `{x:785,y:350,width:65,height:100}`. Combined region area is smaller than the overlapping guest hotspot area, so it wins when clicking the scooter itself while leaving the guest/table hit area intact elsewhere.
- Added regression assertion for the two authored regions. Hardcoded Cervecería hit-test remains removed. Deploy latest main to Worker and retest after successful workflow.


## Scene Lab custom Parked Patinette hotspot canonicalization — 31 Dec 2026

- User screenshot shows Scene Lab Hotspot Editor has a custom hotspot named `Parked Patinette`, ID `hotspot-mybd...`, with its own editable bounds. This is not a hidden hotspot absent from Scene Lab; it is an authored/published custom hotspot.
- Root cause of generic OPEN response: `canonicalPatineteHit()` only recognized hotspot names matching `/patinete/i` (single `t`), while the actual Scene Lab hotspot is spelled `Patinette` (double `t`). Its custom ID is not the canonical `rental-patinete`, so it passed through as a generic object.
- Updated canonicalization to recognize both `patinete` and `patinette` using `/patinet{1,2}e/i`, then remap that custom hotspot to the canonical scooter ID before the USE action dispatch. Added a regression test for the Scene Lab spelling.
- This fixes the actual authored Scene Lab hotspot identity path; no hidden parking-bay injection is required. Deploy current `main` to the production Worker before retesting. Route recovery remains a separate runtime concern if it still reports no walkable route.


## Automatic scooter hotspot generation from World Location & Patinete — 31 Dec 2026

- User removed the manual Scene Lab hotspot and confirmed the scene's World Location & Patinete panel already contains the required scooter configuration: `present`, canonical object ID, position X/Y and approach X/Y.
- `js/scene/runtime-hotspot-adapter.js` now calls `ensureScooterHotspot()` while building canonical runtime hotspots. When `sceneDefinition.scooter.present` is true, it generates/replaces a hotspot using the scooter's canonical ID, position, default 300×170 hit bounds centred on its configured position, LOOK/USE verbs, and approach points derived from the configured approach plus a safe opposite-side fallback. It uses `source:'scene-scooter'` and `canonicalId` equal to the scooter ID.
- When the scooter is absent, no generated scooter hotspot is added. A manually authored duplicate is no longer required. The normal adapter hit test and existing patinete canonical dispatch consume this generated hotspot.
- Updated `tests/runtime-hotspot-adapter.test.mjs`: tests auto-generation when the manual hotspot is removed, checks hit testing/approach/verbs/canonical ID, and checks no generated hotspot when `present:false`. Updated all-scene count expectation to account for generated scooter targets.
- GitHub commits: adapter `01bd582`, tests `2217469`. Pending final documentation commit, workflow validation, and production Worker deployment. Do not claim hosted fix until Worker deploy succeeds.


## City Rides destination-only header — 31 Dec 2026

- User clarified the mounted scooter navigation should show only locations Juan can travel to. The current location must not be shown in the navigation header or repeated in the destination list.
- `js/scene/patinete-navigation.js` now always labels the header `CHOOSE YOUR DESTINATION` and no longer renders `CURRENT LOCATION · <name>`. The source location remains in the navigation model for internal context only; the destination list is still populated by `TravelManager.destinations()` / `WorldRegistry.getAvailableDestinations()` and therefore remains limited to authored available connections.
- Added regression test confirming the current-location label is absent. Commits: `62d0b1a` (navigation UI), `687188f` (test).

## Scooter destination preload overlaps transit animation — 31 Dec 2026

- User requested destination preloading to happen while the scooter transit scene is playing, rather than waiting until transit ends and then loading the destination.
- `PatineteRuntimeBridge.runTransitStage()` now supplies the selected destination to the transit callback. At the start of the transit animation, `PatineteGameRuntime.transit()` begins a single shared preload promise for destination background and enabled Reyes idle sprite; it also resolves destination rider scale metadata.
- `transitionToDestination()` awaits/reuses the same preload promise and no longer starts a fresh load after transit. Transit visuals continue while assets load; final scene switch occurs once ready. No transit-stage path is changed.
- Regression test added in `tests/patinete-game-runtime.test.mjs`; implementation and world-travel documentation updated. Commits: `5a664c9` bridge, `44f5dd0` runtime, `2be4580` test, `a56d425` world travel docs. Pending handoff commit, workflow validation and deployment.


## City Rides self-destination filtered — 31 Dec 2026

- User reported Outside Juan's Garden appears in its own City Rides available destination list. Root cause: an intentionally retained same-location scooter test-loop connection was being returned by `WorldRegistry.getAvailableDestinations()`.
- `js/scene/world-registry.js` now filters `target.id===source.id` before discovery/flag/ride checks. Other authored destinations and last-credit return logic remain unchanged.
- Added regression test in `tests/world-registry.test.mjs` asserting a self-link is omitted while a real destination remains.
- Commits: `fb3178d` implementation, `1457653` test, `04ba3a8` world travel documentation. Await workflow validation and deployment.


## Inventory tray geometry correction — 31 Dec 2026

- User clarified inventory item icon size was correct and must not change. The inventory tray container was positioned too high, causing item art to overlap Save/Load controls, and its right edge intruded into the next/scroll button lane.
- Updated only `#inventory` geometry in `index.html`: top moved down 20px (`calc(24% + 20px)`), width reduced from 30.3% to 27.5%, and container height adjusted from `calc(53% - 10px)` to `calc(53% - 20px)`. Individual `.item-btn` sizing and icon rendering are unchanged. Existing arrow positions unchanged, now have a clear right-side lane.
- Commit: `d3d2305e3a28997d5fd714b5f2c4df7faa79988c`. Visual QA at desktop/mobile still required.


## Inventory icon smoothing — 31 Dec 2026

- User reports inventory item art appears jagged/not smoothly rendered. Item size and position are correct and must remain unchanged.
- Root cause in `index.html`: `.item-btn img` explicitly forced `image-rendering:pixelated`, which preserves hard pixel edges when the inventory source art is scaled to its CSS box.
- Changed only this property to `image-rendering:auto`; retained width, height, object-fit, filter and all layout geometry. Commit `1ae5c38ecb4a7321b332580af2e6d2e9197ce4fe`.
- Visual QA still required after Pages deployment, particularly on mobile high-DPI screens.


## Inventory tray width adjustment — 31 Dec 2026

- User requested inventory container width 28.5%. Updated `#inventory` width from 27.5% to 28.5%; retained its lowered top position, height, item sizing and smooth image rendering. Commit `01563352091e753e6dfbe52520aa8019ae53fce9`.


## Inventory tray fixed-pixel geometry — 31 Dec 2026

- User rejected percentage sizing for the inventory tray. Replaced its percentage geometry with equivalent fixed pixel values in the 1672×237 authored controls-panel coordinate space: left 1074px, top 77px (includes 20px downward adjustment), width 476px (equivalent to 28.5% of 1672px), height 105px. Item sizing and smooth image rendering are unchanged. Commit `a2c43dc54c94b7de208028dd7ebdd322d080d49f`.
- Note: because `#controls` itself is responsive, verify that fixed CSS pixels align with the rendered panel at the target game size; if scaling is required, use a transform/scale-aware coordinate layer rather than reverting to independent percentage placement.

## Begoña assigned as Cervecería 101 bartender — 31 Dec 2026

- User decision: Begoña (NPC-013) is the bartender at Cervecería 101.
- Canonical placement: `cerveceria-101-interior`, behind the existing bar counter. Her first appearance is inside the bar, not on the terrace.
- Keep her existing Library stylesheet `NPC-005 Begona - Stylesheet.png` as the visual reference. The legacy NPC-005 label on that file does not change her canonical NPC-013 ID; Sergio retains NPC-005.
- Do not invent Begoña's personality, dialogue, backstory, relationships, menu/service mechanics or puzzle role. These remain to be authored.
- This assignment is documented in NPC_BIBLE.md and SCENE_BIBLE.md. It does not mean Begoña is already rendered or interactive in the game.
- Next implementation work: inspect the actor/runtime schema and actual available Begoña sprite assets; then plan actor placement behind the counter, foot/depth anchoring and counter occlusion, speaker portrait, LOOK/TALK interactions and QA. Do not wire placeholder art or fabricate asset paths.


## Begoña expanded bartender brief — 31 Dec 2026

- Begoña (NPC-013) stands behind the bar counter in Cervecería 101 Interior as her normal work position.
- Visual brief: high heels, nylon stockings and pronounced/full bust. Keep her clearly adult and faithful to the existing Begoña stylesheet identity.
- Terrace service: she walks out of the bar and crosses the exterior terrace to take orders. The interior/exterior movement must be visibly continuous through the authored doorway/scene transition, not a teleport or unexplained pop-in/out. Preserve walk-cycle foot anchoring, scene depth and counter occlusion while she is behind the bar.
- Exact dialogue, service timing, menu, customers, payment and puzzle mechanics have not been defined. Do not invent them.
- Current GitHub scene definitions contain the Cervecería interior/exterior and their reciprocal door exits; Begoña actor/animation integration remains pending. Before coding, inspect the current actor runtime and verify actual Begoña assets. Add regression tests for cross-scene actor continuity and correct bar/terrace placement.

## Begoña placed in Cervecería 101 interior — 31 Dec 2026

- Added NPC-013 Begoña to the canonical `cerveceria-101-interior` scene definition in `data/scenes/scenes.js` (commit `d28f57bf`).
- Spawn is behind the bar counter at (615,405), with a counter-aligned clip so the counter occludes her lower body. Scale height is 260, matching José's Ferri NPC setup.
- Added Begoña LOOK/TALK hotspot and approach points on the customer side of the counter.
- Mirrored idle facing uses the existing runtime `idleFacingIntervalMs` mechanism at 3000 ms, matching José's cadence. Her single approved master image is used as the idle source; no walking animation has been added.
- User confirmed Upload Manager processed `assets/characters/begona/reference/begona-idle-master-v01.png` (1,788,581 bytes). A direct GitHub contents lookup for that exact path returned 404 during this check, so the asset's availability from the published game's asset origin still requires verification after deployment/refresh.
- Pages workflow run 2688 was queued for commit `d28f57bf`; do not mark in-game verified until deployment succeeds and Begoña is visually checked in the actual scene.

- Placement adjustment after in-game screenshot: Begoña spawn raised 30 scene pixels from y=405 to y=375; x=615, scale and 3-second mirrored idle cadence unchanged. Commit `cd9097cc`. Await Pages deployment and visual confirmation.

- Corrected Begoña bar placement after screenshot feedback: restored her foot anchor to y=405 (not raised) and removed the actor-level crop. Added a foreground occlusion polygon over the bar counter face (x350–875, y250–390) so the authored background counter is redrawn over her lower body. This keeps her behind the bar visually rather than moving her upward. Commit `8ead10a0`; pending deployed visual check.

- Follow-up visual correction: Begoña's foot anchor adjusted from y=405 to y=390, aligning it exactly with the lower edge of the bar-counter foreground occlusion polygon. This prevents her feet rendering below the bar while retaining her behind-counter placement and unchanged scale. Commit `9eccb7cb`; verify in deployed game.

- Screenshot follow-up revealed the previous foreground occlusion ended at y=390, so Begoña's lower legs/feet below that line remained visible and the bar front was not fully redrawn over her. Fixed by restoring her foot anchor to y=405 and extending the bar foreground occlusion polygon from y=250 through the bottom of the scene (y=540), covering the complete counter face and lower body. This should also remove the apparent gap at the bar lip by using the actual background bar pixels as foreground. Commit `5b6dd968`; deployment and visual confirmation pending.

- User requested Begoña be positioned in front of the coffee machine so she remains visible when two seated bar NPCs are later added. Moved her spawn horizontally from x=615 to x=735 (y=405 unchanged) and moved her LOOK/TALK hotspot and approach points to match. Existing bar foreground occlusion and 3-second mirrored idle are unchanged. Commit `f68b2794`; deployment/visual verification pending.

- Screenshot review with two bar NPCs confirms Begoña is visible at the coffee machine, but a small vertical gap remains between her lower torso and the bar top. Shifted her spawn down 10 scene pixels (x=735, y=415) so her body meets/overlaps the bar-top edge; existing full bar foreground occlusion redraws the bar over her lower body and continues hiding her feet. No scale or idle cadence change. Commit `8ff0e68b`; pending visual confirmation.

- User reported Juan rendering behind the Cervecería bar. Scoped render-order change in `index.html`: on `cerveceria-101-interior`, redraw the bar foreground before depth-sorted actors/player, so Juan is rendered on the top layer; other scenes retain their existing foreground order. To preserve Begoña behind the bar, added an actor clip ending at y=250 to her scene definition, so only her upper body renders above the bar foreground. Commits `9ab90f39` and `a0932fdb`. Needs visual QA with Juan walking across the scene and Begoña visible behind the counter.

- Latest Cervecería screenshot shows Juan correctly on top but Begoña also appearing in front of the bar. Corrected render pipeline in `index.html`: render depth-sorted actors/player first, redraw the bar foreground over them, then redraw Juan alone on top for this scene. This gives Begoña the bar occlusion while preserving Juan as top layer. Other scenes retain their existing render order. Commit `835806ed`; visual QA pending.

## Shared scene layering system — 1 Jan 2027

- Replaced Cervecería's special-case Juan redraw with scene-authored ordered render passes. `js/scene/runtime-scene-actors.js` now filters depth-sorted actors/player/props by an optional layer ID while preserving footY sorting.
- Cervecería 101 Interior declares three passes: `behind-counter` actors, `counter-foreground` background occlusion redraw, then `customer-side` actors. Begoña is assigned to `behind-counter`; Juan and future stool customers default to `customer-side`.
- Removed Begoña's individual clip. Her full sprite is rendered behind the foreground counter mask, so the actual background bar pixels determine the visible top edge and hide her lower body. This should eliminate the artificial crop/gap caused by matching a character clip to an approximate counter coordinate.
- Production and Scene Lab now read the same scene pass definitions. Scenes without authored passes retain their existing render path.
- Added `tests/scene-layering.test.mjs` and wired it into `.github/workflows/validate-scene-lab.yml`.
- Commits in this layering slice: actor layer filtering `b79e4928`; scene definition `76d70325`; Production passes `7d5ce22e`; Scene Lab passes `1716eb91` and surface correction `50be3df9`; regression test `b8b6e6ac`; CI wiring `3492320e`. Runtime/browser QA and workflow results still need confirmation.

## Begoña movement and speaker presentation correction — 1 Jan 2027

- Begoña must not remain permanently assigned to the behind-counter layer. Runtime actor-layer selection now supports scene-authored position zones (`layering.actorLayerZones`); Cervecería 101 Interior assigns Begoña to `behind-counter` only while her actor position is inside the bar zone. Outside that zone she falls back to `customer-side`, so her legs/body are fully visible when she leaves the counter.
- The behind-counter foreground redraw remains responsible for counter occlusion. Dynamic zone membership controls which side of that foreground pass Begoña is drawn on.
- This is the rendering foundation only. Begoña's actual walk route around the counter, through the café door and onto the terrace, continuous cross-scene actor state/animation and return route remain open implementation tasks. Do not claim she can already perform the route.
- Speaker portrait is explicitly required: a dedicated transparent Begoña portrait in the existing lower-left speaker panel for LOOK/TALK/dialogue. Verify or produce the actual portrait asset; do not use her full-body master as a substitute.
- Commits: dynamic actor zone resolver `be04f80e`; Cervecería zone authoring `9a4da771`; regression expectation `a6d9f8d6`; Begoña movement/portrait tasks `cb6ac467`.

- Bartop-gap correction: replaced the generic rectangular foreground region with a named counter-front occlusion polygon and moved its top edge 12 scene pixels upward (y=250 to y=238), keeping the full lower counter face covered. This makes the background bartop redraw overlap Begoña slightly instead of leaving a seam. The source scene background PNG is not present in the GitHub `assets/scenes` directory (only a placeholder is present), so exact pixel-by-pixel contour tracing against the original artwork remains unverified; this is a controlled alignment adjustment based on the in-game screenshot and scene geometry. Commit `ceb6bf11`; test assertion added in `c5df647a`; visual confirmation after deployment required.

- Correction after user pointed out the large visible gap: previous y=238 mask edge was too high and cut Begoña off above the actual counter line. Reverted the foreground occlusion top edge to y=250, matching the canonical bar-counter obstacle top in `data/scenes/scenes.js`. Updated regression assertion accordingly. This is a geometry-aligned correction, not yet a pixel-traced contour: the actual interior background PNG is still absent from the GitHub asset tree, so visual final verification remains required. Commits `8903ea95` (scene) and `c2c79b0b` (test).

- User clarified exact fixture order: Begoña must render **in front of the coffee machine but behind the beer-draft tower**. Implemented in Cervecería 101 Interior by extending her behind-counter actor zone leftwards across the backbar (x=80–875, foot-zone y=250–430), keeping her actor pass before foreground redraw. Added a dedicated beer-draft foreground occlusion polygon (x=105–205, y=65–220) before the existing bar-front occlusion. The coffee machine remains part of the background and is not included in an occlusion polygon, so Begoña renders in front of it. Scene-specific only; Ferri unchanged. Coordinates are screenshot-based approximations pending verification against the missing source background PNG. Commit `061d46ac`; test assertion `fbe51669`.

## New requirement: Scene Lab visual mask editor — 1 Jan 2027

- User identified need for an interactive visual mask editor in Scene Lab to fine-tune foreground occlusion and actor-layer boundaries directly over scene artwork.
- Added to docs/OPEN_TASKS.md. Required capabilities: polygon creation/editing, vertex manipulation, naming, duplication, ordering, deletion, zoom/pan, optional snapping, live sprite/depth preview, visible mask/layer overlays, named fixture occlusion, validation, and shared Production/Scene Lab parity.
- Central PUBLISH ALL SCENE CHANGES workflow must publish masks as part of the same canonical scene snapshot. Do not create a separate divergent mask data path.
- First acceptance scene is Cervecería 101 Interior: Begoña behind beer-draft tower, in front of coffee machine, behind bar front, then fully visible when she leaves the counter zone. Ferri Interior must remain unchanged.
- This is recorded as an open task only; the editor has not yet been implemented.

## Scene Lab mask editor implementation — 1 Jan 2027

- Implemented `js/scene/scene-mask-editor.js` and integrated it into `scene-lab.html`. The editor inserts a MASK & OCCLUSION EDITOR panel below the scene toolbar.
- Features: switch between foreground occlusion and actor layer zones; select/create/rename/duplicate/delete/reorder polygons; drag vertices; add a vertex by clicking an edge; remove a vertex by clicking its handle; snap to 1/2/5/10 scene pixels; zoom in/out/reset with viewport scrollbars for pan; visible translucent polygon/vertex overlays while edit mode is enabled.
- Editor changes update canonical in-memory scene definitions and schedule the existing Cloudflare scene draft autosave. The central PUBLISH ALL SCENE CHANGES payload now includes foregroundOcclusion and layering, verifies both in the saved draft and published gameplay record, and Worker validates polygon geometry and actor zone metadata.
- Production runtime now merges published foregroundOcclusion and layering from the same gameplay snapshot. Scene Lab preview and Production therefore use the same scene data fields and renderer.
- Regression tests in `tests/scene-mask-editor.test.mjs` cover editor wiring, polygon editing controls, Worker persistence and Production consumption. Added to Validate Scene Lab CI.
- Important: CI run #1185 on an earlier implementation commit failed with nine pre-existing/unrelated failures, including dialogue publishing and scene travel/Scene Lab consumer expectations. The new mask editor test cases themselves passed in that run. Recheck newest run after current commits; do not describe the whole suite as green until all failures are resolved.
- Browser QA remains open: desktop/mobile pointer hit testing, zoom/pan, autosave, publish/read-back, visual Begoña mask tuning and Ferri unaffected check. This is implemented but not yet browser-verified.


## NPC layer assignment controls and Scene Lab preview parity — 1 Jan 2027

- Updated the Mask & Occlusion Editor actor-zone controls from free-text IDs to scene-aware dropdowns. The NPC list comes from the current scene's `characters` definitions; the render-order list comes from actor-type entries in `layering.passes`.
- Render-order options are labelled relative to the foreground pass as **BEHIND FOREGROUND** or **IN FRONT OF FOREGROUND**, followed by the actual pass ID. The stored schema remains unchanged: actor zones still store `actorId`, `layerId` and polygon points.
- Scene Lab's local actor preview now resolves `layering.actorLayerZones` using each NPC's current foot position, matching the Production actor-layer resolver. This closes the previous preview mismatch where the editor changed zone data but Scene Lab continued using only the NPC's fixed renderLayer/default layer.
- Regression assertions added for dropdown population, relative layer labels and Scene Lab actor-zone preview. Browser interaction and visual acceptance remain unverified; do not claim final visual QA complete.
- Cervecería 101 Interior already has Begoña's zone and the `behind-counter` / `customer-side` actor passes. The editor now exposes these as readable options without requiring the user to type IDs. To assign: select **Actor layer zone**, choose Begoña, choose the desired pass, then edit the zone polygon around the floor area where that assignment should apply.


## Handoff — per-mask NPC ordering replaces actor zones — 1 Jan 2027

- User decision: remove Actor Layer Zone from Mask & Occlusion Editor. Each foreground mask now lists the scene NPCs and lets the user assign each one BEHIND or IN FRONT of that specific mask.
- Assignment data is stored on the foreground mask as actorOrder: { npcId: behind | front }. Polygon geometry remains independent and must not be changed unless the user asks.
- Editor now has foreground-mask selection plus per-NPC order controls. Shared renderer drawMaskOrderedActors topologically orders NPCs and masks so multiple masks can define independent depth relationships. Conflicting cyclic assignments log a warning and fall back to NPCs behind all masks.
- Production and Scene Lab call the shared renderer. Juan is drawn after the mask stack where foreground masks exist.
- Cervecería 101 Interior assigns Begoña behind cerveceria-beer-draft and cerveceria-bar-front; original polygon points are preserved. Legacy actorLayerZones and Cervecería pass config removed.
- Code commits in this implementation slice: editor c8f093c7, selected actor rendering 8d305ecb, individual mask rendering 7294cc01, shared ordering 90c042fe, Production c3df0ed1, Scene Lab 97499326, scene assignments 39c4361f, legacy zone removal 609cabda, tests 592f9d39 and 14aac4e2. CI/deployment/browser QA pending.


## Begoña speaker portrait wired — 1 Jan 2027

- User confirmed Upload Manager processed `assets/characters/begona/portraits/begona-speaker-portrait.png` (43,342 bytes).
- Added this exact path to `cerveceria-101-interior` Begoña `sprite.portrait` in `data/scenes/scenes.js` (commit 8e90ad38). The existing character interaction runtime already forwards `sprite.portrait` for LOOK and TALK, and the shared speaker panel loads it via `assetUrl`; no special-case UI changes were needed.
- Added a regression assertion in `tests/scene-layering.test.mjs` (commit eaf75a98).
- Upload Manager reports the asset processed. GitHub contents lookup for the path returns 404 because uploaded assets are supplied by the separate asset pipeline, so do not claim a GitHub-tracked binary. User should refresh the game to load the updated scene data and portrait.



## Handoff — Begoña animation production ready to begin — 1 Jan 2027

Read this section together with the Begoña entries in NPC_BIBLE.md, SCENE_BIBLE.md, OPEN_TASKS.md, PRODUCTION_RULEBOOK.md, PUZZLE_PLOT_BIBLE.md and NPC_ANIMATION_PRODUCTION_PIPELINE.md.

- User asked to begin animating Begoña and explicitly required all documentation to be updated first so work can continue safely across chats. These documents were updated before any animation asset/code production.
- Begoña is NPC-013, bartender at Cervecería 101 Interior. Preserve her approved identity/master and stylesheet. No redesign.
- Approved standalone master is intended as a mirrored idle source using runtime mirroring. It is one master pose, not a completed multi-frame idle cycle. Walking animation has not yet been produced.
- Speaker portrait is separately uploaded and wired: assets/characters/begona/portraits/begona-speaker-portrait.png. Do not mix it into body animation production.
- Agreed source-detail target: approximately 180% of average rendered on-screen character height. This is not a fixed canvas size. Audit the actual Begoña source and renderer, then register canvas and foot baseline per animation class.
- Follow docs/NPC_ANIMATION_PRODUCTION_PIPELINE.md. Verify uploaded source files/paths/dimensions/alpha and live asset URLs; inspect current GitHub renderer; confirm animation type/specification; create one source-locked proof frame; obtain explicit user approval; only then batch-produce frames. Package image-only ZIP with exact assets paths and verify each delivery/integration gate separately.
- The user has not yet specified which animation to produce first, its action, frame count, timing or choreography. Do not invent these. Ask one focused question before frame production.
- Keep Cervecería foreground masks, polygon geometry and per-mask actorOrder unchanged. Begoña remains behind the beer-draft and bar-front masks as currently authored. Scene Lab and Production must stay gameplay-identical.
- Do not invent Begoña dialogue, customers, menu, order/payment mechanics, service timing or puzzle dependencies.
- Docs updated in this documentation-first pass: PRODUCTION_RULEBOOK.md commit 012e0b48; OPEN_TASKS.md c173db5d; NPC_BIBLE.md a8e40a97; SCENE_BIBLE.md 8ce3738d; PUZZLE_PLOT_BIBLE.md 966e328a; NPC_ANIMATION_PRODUCTION_PIPELINE.md 9093fae1; CHAT_HANDOFF.md update follows this entry.
- Repository audit still shows docs/MASTER_PROJECT.md and docs/CHARACTER_BIBLE.md absent (404). Do not pretend they were updated or create replacements without checking project history/intent.
- No animation frames or runtime code were changed in this pass. This is the documented production baseline only.


## Begoña walk animation wired to uploaded assets — 1 Jan 2027

- Upload Manager confirmed six imported PNG assets under `assets/characters/begona/walk/` (all six paths acknowledged as processed).
- Updated `data/scenes/scenes.js` commit `f649bf421bccf7da88fc8ba81f813da77fe6d219`: Begoña's existing idle master is preserved; `walkFrames` now references 01–06 in order and loops with `frameMs:170`.
- Existing shared `RuntimeSceneActors` already switches to walk frames while the actor is walking and falls back to the existing idle image when she stops. No renderer change was required.
- Next QA: hard-refresh game, open Cervecería 101 interior, trigger Begoña movement, inspect foot baseline/scale/facing/frame continuity, confirm idle return, then repeat in Scene Lab and verify asset requests return successfully. Animation is wired but not yet browser-verified.


## Begoña continuous bar-to-terrace movement test — 1 Jan 2027

- Implemented a temporary TALK-triggered sequence in both Production (`index.html`) and Scene Lab (`scene-lab.html`). Juan says: “My friend outside wants to order a drink.” Begoña walks from her interior bar position to the doorway, transfers to a hidden exterior actor instance at the matching doorway-side position, then walks to the terrace meeting-table approach.
- Added shared runtime APIs `walkTo` (one-way scripted path) and `setPosition` (scene handoff positioning); authored hidden actor defaults are preserved on reset. Runtime source: `js/scene/runtime-scene-actors.js`.
- Added a hidden Begoña actor definition to `cerveceria-101-exterior`, reusing the existing idle, six walk frames, portrait and scale. No scene geometry or occlusion polygons were changed.
- Added regression test coverage in `tests/runtime-scene-actors.test.mjs` for one-way movement and hidden actor state.
- This is a movement test, not a finished order/service feature. No new persistent flags, menu, payment, inventory or puzzle logic. No return-to-bar behaviour yet.
- Next: run the full Node test suite/CI, then hard-refresh and browser-test the exact sequence in Production and Scene Lab. Verify door handoff is visually continuous, feet stay grounded, walk frames loop, Begoña stops at the table, and scene re-entry/save-load does not duplicate or strand her.
- Commits: runtime `4dc19dba`, scene data `e658e551`, Production/Scene Lab handlers `ed4ee135` / `42cd06cd`, follow-up parity/dialogue scope `39e9f347` / `f3c01013`, runtime hidden-reset fix `56e90c25`, test `1f02b89f`.


## Begoña TALK handler correction — 1 Jan 2027

- Post-deployment review found stale duplicated code left behind in both TALK handlers after an earlier targeted edit. This produced invalid JavaScript syntax and explains the opening loader remaining at 0%.
- Removed the duplicate block, restored the existing José/Sergio/MariCarmen TALK conditionals, and syntax-compiled all JavaScript script blocks in `index.html` and `scene-lab.html` plus `runtime-scene-actors.js` and `scenes.js` using the JavaScript parser. All actual JavaScript blocks passed; Scene Lab's HTML-template script was excluded from JS parsing as expected.
- Fix commits: Production `163e5edb`, Scene Lab `e10954fa`. A fresh validation and Pages deployment are running for `e10954fa` at time of handoff.
- The earlier validation failures were caused by this malformed TALK handler. Do not treat the original movement-test commit as verified. Once the new validation/deployment completes, hard-refresh and confirm the loader advances beyond 0%, then test Begoña's route.


## Begoña dialogue pacing update — 1 Jan 2027

- The Begoña interaction now uses the existing dialogue overlay in both Production and Scene Lab. First Juan's line appears with Continue: “My friend outside wants to order a drink.” After Continue, Begoña replies: “All right. I'll go and take his order.” Her walk does not begin until the player clicks Continue on her reply.
- The previous automatic timeout has been removed. The same interior doorway → exterior terrace table movement remains unchanged after the second Continue.
- JavaScript syntax validation passed for all Production script blocks. Scene Lab contains a non-JavaScript/template script block; its executable JavaScript blocks other than that template were previously syntax checked, and the dialogue branch has matching structure. Deployment verification is pending.


## Begoña position and Scene Lab background selection — 1 Jan 2027

- Moved Begoña's interior bar spawn from `(735,415)` to `(735,405)`, exactly 10 scene pixels higher. No bar mask or geometry changed.
- Fixed Scene Lab background lookup to use canonical scene IDs rather than assuming the filtered Scene Bible selector index matches the original `LSJSceneData` array index. Background cache is now a Map keyed by scene ID, and the canvas draws the image for the selected scene ID. This addresses scene changes showing the wrong/missing background when the selectable scene list is filtered/reordered.
- Updated both background-cache declarations present in Scene Lab so the two editor script contexts remain consistent.
- Commits: scene data `a4c48b45`; Scene Lab `d25d694b`. Browser verification of switching several scenes and Begoña's visual bar placement remains required.


## Begoña counter position adjustment — 1 Jan 2027

- Adjusted the interior Begoña spawn foot anchor from Y=405 to Y=395, a further 10 scene pixels upward. X remains 735 and facing remains left. This is the current authored position behind the counter.
- Commit: `1c8a8b0f`.


## Begoña live-game / Scene Lab position sync — 1 Jan 2027

- Canonical interior spawn remains `x:735, y:395, facing:left`. The game and Scene Lab both use the same actor runtime and depth scaling for this NPC.
- The production game loaded `data/scenes/scenes.js` without a cache-busting version, while Scene Lab retained an old `20261220` query string. Bumped both hosts to `20270101-begona-placement-sync` so stale cached scene data cannot leave Begoña at an older spawn position.
- No extra coordinate compensation was applied; avoid shifting Begoña again until the refreshed production and Scene Lab renderings are compared.


## Production / Scene Lab NPC scale parity correction — 1 Jan 2027

- Root cause found in `js/scene/runtime-scene-actors.js`: Scene Lab calls `drawActor()`, which honored `scale.useSceneNpcScale === false`; Production calls `drawDepthSorted()`, which ignored that override and always multiplied by `scene.depth.npcScaleMultiplier`. This meant an authored NPC scale override could render differently between the two hosts even with identical canonical scene coordinates and sprite assets.
- Fixed `drawDepthSorted()` and `hitTest()` to use the same override rule as `drawActor()`. This aligns visible actor size and clickable bounds across both render paths. Shared foreground mask ordering remains handled by `drawMaskOrderedActors()` in both hosts.
- Added regression test proving the direct Scene Lab renderer, Production depth-sorted renderer and hit-test bounds use the same authored scale when a scene multiplier is present.
- Begoña remains at canonical `(735,395)` with authored height `260` and `useSceneNpcScale:false`. No further positional compensation was made.
- Runtime fix commit `75fdc471`; regression test commit `2b27d156`. Browser visual QA and deployment confirmation remain required.


## Scene Lab NPC Placer — 1 Jan 2027

- Added a dedicated NPC PLACER panel to Scene Lab. It lists enabled NPCs in the selected scene, supports exact X/Y foot-anchor editing, facing selection, preview visibility and optional direct canvas dragging. Drag mode is opt-in so ordinary Scene Lab gameplay clicks remain unchanged when disabled.
- Canvas dragging uses the shared runtime actor hit-test and moves the selected NPC by its feet anchor. Numeric edits and drags update the canonical scene definition and schedule cloud draft autosave.
- Scene draft format now supports validated `characters` placements (stable NPC ID + spawn x/y/facing); publish snapshots include these placements. Production applies published NPC spawns by matching stable IDs to canonical scene characters. Sprite, interaction, scale, roaming and other authored data are never overwritten by the placer.
- Worker code updated but production Worker deployment is a separate explicitly gated operation. GitHub Pages deployment alone will not make draft save/publish accept NPC placements until the Worker is deployed. Request explicit approval before deploying Worker.
- GitHub commits: Worker `929e3800`, Scene Lab UI `92101a04` and `739caf70`, Production published-placement consumer `6871f589`. Scene Lab browser QA, Worker tests and end-to-end draft/publish verification remain outstanding.


## NPC Placer deployment status — 1 Jan 2027

- Scene Lab GitHub Pages deployment #2863 succeeded for commit `752ed3785d6edd4470fa669fe7b42f7d95358482`.
- Added `tests/npc-placer.test.mjs` and included it in `validate-scene-lab.yml`. All four NPC Placer regression tests passed in validation run #1249: foot-anchor controls/drag/facing/visibility, draft save/read-back/publish wiring, Worker placement validation, and Production consumption by stable NPC ID.
- The full validation workflow still fails on pre-existing unrelated cases (published-scene startup timing, patinete runtime/travel, canonical hotspot and scene assertions, José dialogue content, bar mask footprint, world index). Do not report the full suite as green.
- Cloudflare Worker source now validates/stores NPC placements and includes them in published snapshots. Production Worker deployment remains gated by the workflow's explicit `deploy_production` boolean and has not been run. Until the Worker is deployed, the live Scene Lab UI is present but cloud save/publish of NPC placements will be rejected by the currently deployed Worker. Obtain explicit user approval before production Worker deployment.


## NPC Placer production deployment and render parity — 1 Jan 2027

- Cloudflare Worker production deployment succeeded in workflow run #137, commit `a90b5459c59c16fc977934c78449d22373ffb82d`. The deploy job completed its Wrangler dry-run and production deploy successfully. NPC placement draft save/read-back/publish is now enabled by the live Worker.
- The one-time push trigger used for the user-approved deployment was removed immediately afterward. `.github/workflows/deploy-worker.yml` is back to manual `workflow_dispatch` with `deploy_production` default false.
- User supplied comparison screenshots showing Begoña at different apparent positions between Production and Scene Lab. Root cause to eliminate: the Production depth-sorted renderer duplicated NPC draw math separately from the shared `drawActor` renderer used in Scene Lab. Updated `drawDepthSorted` to call `drawActor` for each sorted NPC, so both hosts use one image selection, foot-anchor, scaling, facing, clip and overlay implementation. Commit `1f97c9f`.
- Added a renderer parity regression test in `tests/runtime-scene-actors.test.mjs`, commit `3f4eb9d`. Scene Lab validation run #1252 is in progress at handoff; check its result. Full validation has unrelated existing failures in patinete/world-index/startup tests and should not be described as fully green.
- Next: refresh both Production and Scene Lab with cache cleared, load the same published scene snapshot, compare Begoña's foot anchor and scale at the bar counter. If they still differ, inspect the exact live `characters` snapshot versus canonical `scenes.js` spawn and the `depth.npcScaleMultiplier`/`scaleByFootY` values. Do not compensate by moving Begoña in only one host.

- Follow-up parity fix: the first shared-renderer patch had a bad local variable reference; corrected in commit `211f5f9`. Validation run #1253 confirms the new direct-render vs depth-sorted-render parity test passes. The overall workflow still fails on unrelated pre-existing regression cases (including patinete, startup gating, authored scale override, scene-layer filtering and world-index assertions); inspect those separately.


## NPC Placer scene-scoping correction — 1 Jan 2027

- Fixed Scene Lab NPC Placer to rebuild its list from `sceneRegistry.get(activeSceneId).characters` only, with an explicit scene ID passed through scene transitions. It no longer relies on whichever scene index happened to be current when a UI event fired.
- Removed obsolete calls to the deleted `placeBobiForScene()` / `placeNigelForScene()` helpers during scene transitions. These were stale pre-shared-runtime references and could interrupt a transition before the editor state refreshed.
- Scene changes through the scene selector still refresh after `resetLabScene` updates the active scene; doorway transitions now refresh the NPC list too. Added regression coverage asserting scene-scoped choices and absence of the stale global helper calls.
- Bóbi and Nigel remain authored in the bedroom, living room and garden where the scene definitions explicitly include them. They should not appear in the NPC Placer for scenes whose `characters` arrays do not include them. No canonical scene NPC roster was altered.
- Code commit `a3a90061`; regression test commit `2576fa11`. Syntax check passed; validation and Pages deployment pending.


## NPC Placer empty-list fix — 1 Jan 2027

- Root cause: the placer was resolving its active scene through the SceneRegistry and filtering out any character without a truthy sprite object. The first implementation also did not run an initial refresh during page startup, so the list could remain empty until a scene reset.
- Fixed lookup to use the canonical `LSJSceneData` record for the active scene ID, list all enabled characters with a spawn (sprite availability is not a criterion for placement), and run an initial refresh on startup. Scene changes continue to refresh via `resetLabScene`.
- Added regression assertions for initial population and direct canonical scene lookup. Scene Lab inline JavaScript syntax check passed; automated test and Pages deployment pending.


## NPC Placer post-load refresh correction — 1 Jan 2027

- Added a second, scene-ID-guarded NPC Placer refresh after the asynchronous Cloudflare scene-draft GET completes. The scene selector handler now awaits draft hydration and refreshes again only if that scene remains active. Draft hydration also refreshes in `finally`, including when no draft exists or the request fails.
- This prevents the dropdown retaining the previous scene's NPC list while scene-specific placements are being hydrated. Added regression coverage for post-hydration refresh. Commit `bdefb0f6` plus test commit above. Deployment pending.


## NPC Placer stale-scene selection race — 1 Jan 2027

- Root cause confirmed: two `change` listeners were registered on the scene selector. The first started draft hydration using the old `scene` index; the later listener called `resetLabScene()` and only then changed the active index. The earlier async request could therefore repopulate the dropdown from the previously selected scene.
- Removed the premature listener. The single scene selector handler now calls `resetLabScene(requestedScene)` first. `resetLabScene` updates the active scene index, starts the matching scene draft load, and the draft loader's `finally` refreshes the NPC list only if that scene remains active.
- Added regression test asserting the ordering and absence of the stale listener. Code commit `dc31d65e`; test commit `5d64b565`. Deployment pending.


## Scene selector recovery — 1 Jan 2027

- Root cause of the scene selector becoming unusable: selector options still stored numeric indexes while the change handler/reset path had been changed to expect stable scene IDs. Reset also wrote the numeric index back into the selector, leaving the selected value and active scene ID out of sync.
- Changed Scene Bible option values to stable scene IDs, changed the selector handler to pass that ID directly, and made reset synchronize the control to `sceneIds[scene]`. Added a regression test for stable option values and synchronization.
- Commit `17238e39`. Browser validation and deployment pending.


## Scene Lab scene-aware loading parity — 1 Jan 2027

- Scene Lab previously instantiated every scene background image at startup and launched walkability-mask loads for every scene concurrently. This diverged from Production's `collectSceneArtwork()` / `ensureSceneAssetsReady()` strategy.
- Replaced eager background creation with a lazy per-scene background cache. Added `ensureLabSceneReady(sceneId)` with in-flight request deduplication and a ready cache; it prepares only the selected scene background, its walkability mask, enabled NPC sprite assets and scene-specific bump/scooter/state visual layers. Scene changes and initial selection call the same preparation path. Revisits reuse cached assets.
- The active Scene Lab reset implementation now invokes scene preparation. Existing static authored polygon navigation remains the fallback if a scene has no mask or mask loading fails, matching Production behaviour.
- Regression test added in `tests/npc-placer.test.mjs`. Commits: `d8e0f26d` and `3d9c99af`; latest Scene Lab script syntax check passed. Pages deployment and browser cold-cache performance verification pending.


## NPC Placer vertical movement correction — 1 Jan 2027

- Root cause: while dragging Begoña upward behind the counter, `RuntimeSceneActors.update()` immediately ran its normal walkable-floor correction and snapped her back down to the nearest walkable point. Horizontal and downward moves stayed within the walkable polygon, which made the fault appear direction-specific.
- Added a temporary `placementEditing` state during NPC Placer pointer capture. Runtime actor updates now skip floor correction and roaming while this state is active. Pointer-up clears the state before saving; pointer-cancel clears it and restores the original position.
- This deliberately allows authored NPC foot anchors to be placed behind counters/foreground scenery even when those coordinates are outside Juan's walkable navigation plane. Normal runtime floor correction resumes after drag.
- Added regression test in `tests/runtime-scene-actors.test.mjs`. Commits: runtime `293bb161`, Scene Lab `454a2c9e`, test `aea8f775`. Syntax and runtime test execution pending.


## NPC Placer snap-back root cause corrected — 1 Jan 2027

- Previous fix only suppressed floor correction during the pointer drag. On pointer-up, normal runtime updates resumed and immediately snapped stationary Begoña back to the walkable polygon. The regression test inadvertently encoded that incorrect post-release snap.
- Corrected the underlying runtime rule: automatic floor correction now applies only to NPCs with roaming enabled. Non-roaming NPCs retain their authored spawn/placement coordinates, including positions behind counters and other scenery outside Juan's walkable navigation plane. Scripted sequences remain exempt as before.
- Updated regression test to assert the stationary NPC remains at its authored off-floor coordinate after placement editing ends. Runtime commit `011ff367`; test commit `be08cc0d`. Deployment and validation pending.


## NPC placement save correction — 1 Jan 2027

- Root cause: NPC drag updated the actor's spawn in the dragged scene but scheduled the generic autosave, which resolved `currentSceneDefinition()` later when the 900ms debounce fired. This could save a different active scene or report a save without clearly confirming the NPC coordinates.
- Autosave now accepts an explicit scene ID, resolves the scene from the registry using that ID, and NPC pointer-up passes the dragged scene ID through. Missing credentials now explicitly report `NPC placement NOT SAVED`. Successful draft read-back reports the exact NPC ID and saved foot-anchor coordinates.
- Regression test added. Code commit `9d8c5539`; test commit `0f79854e`. Syntax check passed; automated validation and deployment pending.


## Explicit NPC coordinate publish verification — 1 Jan 2027

- Scene Lab publish log now emits exact NPC placement digests (stable NPC ID, X, Y, facing and hidden state) after Cloudflare draft read-back and after live gameplay snapshot read-back.
- Draft and live verification compare normalized NPC placement records separately from hotspot/foreground checks. A mismatch now fails with a specific `NPC DRAFT SAVE MISMATCH` or `LIVE NPC PLACEMENT MISMATCH` message and includes both editor and Cloudflare values. The final live confirmation reports the number of NPC placements.
- Added regression test in `tests/npc-placer.test.mjs`. Code commit `65d23b6d`; test commit `711aa71e`. Syntax check passed; automated validation and Pages deployment pending.


## NPC Placer drag hit-area correction — 1 Jan 2027

- Sergio and Reyes were not draggable because the placer relied on `RuntimeSceneActors.hitTest()`. That runtime hit test depends on the loaded idle image's natural dimensions and runtime clipping. This can reject valid visible NPC placement clicks when the sprite is still loading or when its interaction clip excludes the clicked area.
- Replaced the placer-only hit test with a direct selection-aware rectangle derived from the selected NPC's authored scale, current scene depth scale, foot anchor, and loaded image aspect ratio (falling back to 0.8 width/height before image dimensions are available). It still only drags the NPC selected in the dropdown and respects hidden state.
- Added regression test. Scene Lab commit `2f3f1ffc`; test commit `71e76fa4`. Syntax check passed; Pages deployment pending.


## NPC save confirmation and queue correction — 1 Jan 2027

- Replaced the single global busy/queued autosave state with independent serialized save queues keyed by scene ID. A pending save for one scene can no longer cause a later NPC drag save to be silently re-targeted to whichever scene happens to be active.
- Split the actual PUT/read-back operation into `saveSceneDraftNow(sceneId)` and a per-scene queue wrapper. The selected NPC's expected placement is compared directly with its Cloudflare read-back record before the UI reports success.
- Success now says `NPC PLACEMENT SAVED & READ BACK` and prints all NPC IDs and X/Y/facing values returned by Cloudflare. A mismatch explicitly throws `coordinates were not persisted` with editor and Cloudflare values. The NPC Placer status only says Cloudflare verified after this comparison.
- Added regression test. Scene Lab commit `3df01e26`; test commit `69e830a1`. Syntax check passed; deployment pending.


## NPC drag save trigger correction — 1 Jan 2027

- Further inspection found the generic canvas `pointerup` and `pointercancel` listeners passed the PointerEvent object directly to `scheduleSceneDraftAutosave`, whose argument is a scene ID. These listeners were redundant for NPC dragging and could schedule invalid scene lookups. The NPC drag completion handler already captures the correct `drag.sceneId`.
- Removed the generic canvas pointer listeners and now call `autosaveSceneDrafts(drag.sceneId)` directly on successful NPC drag completion, avoiding debounce and ensuring the save starts immediately against the captured scene. Pointer-cancel does not save.
- Added regression test. Scene Lab commit `f5c9190d`; test commit `b366c1a2`. Syntax check passed; deployment pending.


## Production NPC placement refresh after browser reload — 1 Jan 2027

- Root cause: published NPC coordinates were correctly read and merged into `sceneRegistry` asynchronously, but `RuntimeSceneActors` caches actor instances by scene ID. If an actor had already been instantiated before the publish fetch completed, its cached `x/y` remained at the old spawn even though `def.spawn` had been updated. A browser refresh therefore could still render the stale cached actor.
- Production now resets the runtime actor cache for every scene whose published snapshot loaded successfully, after the async published data merge completes. Subsequent actor loads are rebuilt from the updated canonical scene definitions. The existing gameplay-ready barrier already waits for `gameplaySceneDataLoad`, so player input is not enabled before this cache refresh.
- Added regression assertion in `tests/npc-placer.test.mjs`. Production commit `c36d894c`; test commit `9685bcd1`. Syntax check passed; deployment and browser refresh verification pending.


## Scene Lab NPC placement reload rollback correction — 1 Jan 2027

- Scene Lab previously hydrated NPC positions only from the authoring draft endpoint. A live gameplay publish could contain a newer verified NPC placement than the draft record; on refresh the editor then restored the older draft/canonical spawn and appeared to lose the saved placement.
- Scene Lab now reads both the saved draft and published gameplay snapshot and compares their timestamps. It hydrates NPC spawn/facing/hidden state from whichever persisted record is newer, then resets the runtime actor cache and refreshes the NPC Placer. The status log identifies whether the draft or published snapshot supplied the restored NPC positions and prints their coordinates.
- Added regression test in `tests/npc-placer.test.mjs`. Scene Lab commit `53b9f2c4`; test commit `2ac91078`. Syntax check passed; deployment pending.


## Begoña bar exit path adjustment — 1 Jan 2027

- Updated the Begoña service sequence in both Production and Scene Lab identically. Her interior walk now uses two explicit waypoints: first horizontally left to x=205 while preserving her current foot-anchor Y, then vertically down to y=415 at the terrace entrance. This keeps her behind the bar for the horizontal section and turns her down only at the left end of the counter before the cross-scene handoff.
- Added a parity regression test in `tests/npc-placer.test.mjs`. Commits: Production `3e5af0d0`, Scene Lab `ca2388da`, test `2348ea22`. Both host scripts passed syntax checks. Deployment pending.


## Begoña NPC placement clarification — 1 Jan 2027

- User clarified the requested 10px X adjustment was to Begoña's NPC placement, not her walking route. Reverted the unintended walk waypoint change from x=195 to the original x=205 in both Production and Scene Lab.
- Shifted the authored interior Begoña spawn 10px left from x=735 to x=725, preserving y=395 and facing left. Note: the currently persisted Cloudflare draft/published record may override this source default; the last confirmed live record in chat was x=748.1147540983607, y=374.8907103825137. That persisted record has not been mutated in this code-only change and must be adjusted/published through Scene Lab if it remains authoritative.
- Added regression test to distinguish NPC placement from walk route. Scene data commit `a7956df0`; Production route revert `5c7cd0eb`; Scene Lab route revert `c3989cf5`; test commit `82a77a5a`. Deployment pending.


## Begoña turn point clarified — 1 Jan 2027

- User clarified the request: move the downward turn in Begoña's interior walk 100px earlier toward the exit, not change her NPC spawn position.
- Restored Begoña's authored interior spawn to x=735,y=395. Changed the two walk waypoints in both Production and Scene Lab from x=205 to x=105, preserving her current Y on the horizontal leg and turning down at y=415. This is exactly 100px earlier along her leftward walk.
- Regression test updated to assert x=105 route parity and the restored x=735 NPC spawn. Commits: scene data `850ceb06`, Production `e5f70d83`, Scene Lab `c25fbdc3`, test `fa62d8e5`. Deployment pending.


## NPC placement draft/publish sync and Begoña route correction — 1 Jan 2027

- Root cause of Scene Lab reverting to old NPC coordinates: the publish worker wrote the new NPC coordinates to the live `scene-gameplay` snapshot but built the synchronized `scene-exit-draft` record without copying `published.characters`. Production therefore loaded the new published positions while Scene Lab draft GET still returned old NPC positions. Timestamp-based selection was not sufficient because the draft timestamp was advanced to the publish time even though its `characters` field remained stale.
- Fixed `worker.js` so publishing copies `published.characters` into the saved Scene Lab draft record as well as the live gameplay snapshot. This makes both surfaces persist the same NPC placements and removes the split-brain source of truth.
- Separately corrected Begoña's requested downward-turn waypoint from x=105 to x=305 in both Production and Scene Lab. Her horizontal leg preserves her current Y; the downward leg remains y=415. This is the requested 100px later relative to x=205, as clarified in the latest message.
- Added regression test. Commits: worker `fbe95d7a`, Production `8ebbb8d3`, Scene Lab `37fb8b9d`, test `ad274987`. Deployment/validation pending.


## Begoña doorway approach refinement — 1 Jan 2027

- Begoña now completes an additional interior approach leg after the horizontal bar walk and downward turn: she walks from (305,415) to (170,455), closer to the terrace doorway, before the scene transition.
- On the exterior, her transferred actor position is now (510,455), moved from (535,455) to start immediately beside the entrance rather than farther across the terrace. She then continues toward the table at (395,465).
- Applied identically in Production and Scene Lab. Both host scripts passed syntax checks. Added parity regression test. Commits: Production `2122b03e`, Scene Lab `2d78ff8b`, test `623494a3`. Deployment pending.


## Scene Lab must mirror Production NPC coordinates — 1 Jan 2027

- Root cause of the remaining mismatch: Scene Lab chose between draft and published NPC coordinates by timestamp and only selected published data when `publishedAt > draft.updatedAt`. The worker now synchronizes these timestamps during publish, so equal timestamps caused Scene Lab to select the draft even though Production always uses the published snapshot. This made the editor display old coordinates while the game displayed the correct live values.
- Scene Lab now always prefers `published.characters` whenever the published gameplay snapshot exists, exactly matching Production's source of truth. Draft characters remain a fallback only for scenes without a published character snapshot. On hydration it applies the placements to canonical actor definitions, resets the runtime actor cache and refreshes the NPC Placer.
- Added regression test. Scene Lab commit `6019eb02`; test commit `50460636`. Syntax check passed; Pages deployment pending.


## Scene Lab async NPC hydration race correction — 1 Jan 2027

- Scene Lab fetched the draft first, captured `currentSceneDefinition()`, then awaited a second request for the published gameplay snapshot. If the selected scene changed during that second request, the continuation could apply published NPC coordinates to the newly selected scene rather than the scene ID whose data was fetched. This is a real async scene-selection race.
- Hydration now always resolves the target definition with `sceneRegistry.get(sceneId)`, resets that scene's actor cache, and only refreshes the visible NPC Placer/status when that same scene is still selected. Thus a delayed response cannot overwrite another scene's NPC positions or display stale data in the current scene.
- Added regression test. Scene Lab commit `8c8d6200`; test commit `27e1ac2a`. Syntax check passed. Prior validation #1318 failed 15 existing assertions, including unrelated hotspot, scooter, dialogue and scene tests; this correction is not yet validated. Deployment pending.


## Scene Lab shadowed NPC hydration loader correction — 1 Jan 2027

- The screenshot showed the NPC Placer still displaying the canonical default `(735,395)`. Investigation found two `loadSceneHotspotDraft(sceneId)` definitions in `scene-lab.html`. The later definition shadowed the earlier corrected function and did not load or apply published NPC coordinates at all. This is why prior fixes to the first definition had no effect.
- Copied the corrected published-snapshot hydration into the later active definition as well. Both definitions now resolve the requested scene by ID, prefer `published.characters`, apply spawn/facing/hidden values, reset that scene's actor cache, and refresh the NPC Placer only if the scene remains selected.
- Added regression coverage that inspects every loader definition. Scene Lab commit `68d58587`; test commit `da541aaa`. Syntax check passed. Deployment pending.


## NPC Placer drag hitbox correction — 1 Jan 2027

- Sergio uses animated idle frames, while Reyes uses a single idle master. The NPC Placer's pointer-down hit test previously measured both using only `actor.idle`, which does not necessarily match the currently rendered frame dimensions (and may not have loaded yet). This made visible NPC sprites fail to start a drag.
- Hit testing now uses the first successfully loaded idle frame, falling back to the idle master, and adds a small 12px / 12%-of-height forgiving margin around the rendered sprite bounds. The optional authored clip is still respected. Dragging continues to use the NPC foot anchor.
- Applied to the shared Scene Lab placer, so Sergio and Reyes and other NPCs use the same robust hit test. Added regression test. Scene Lab commit `956d6f59`; test commit `601aa43f`. Syntax check passed; deployment pending.


## NPC drag hitbox follow-up — 1 Jan 2027

- User confirmed the previous drag fix did not work live. Removed the fragile dependency on successfully loaded idle-image dimensions and `selected.clip` bounds from NPC pointer-down hit testing. The drag target now uses the authored NPC scale/scene scale and a generous padded box centred on the NPC foot anchor, so sprite loading state and decorative/render clipping cannot prevent selecting Sergio or Reyes.
- Pointer capture and movement still use the same actor ID and foot-anchor coordinate system. Added regression test. Scene Lab commit `145fc497`; test commit `1b0cc467`. Syntax check passed; deployment pending. Do not mark as live-fixed until user verifies.


## NPC Placer canvas selection for non-selected actors — 1 Jan 2027

- Sergio was draggable but Reyes still was not. The previous pointer handler only ever tested the NPC currently selected in the dropdown. If the user clicked another visible NPC without first changing the dropdown, the handler ignored that sprite entirely. This was especially confusing because drag selection was not automatic.
- Pointer-down now hit-tests all visible actors in the current scene using the robust padded foot-anchor hitbox, prioritizes the currently selected actor if hitboxes overlap, and otherwise selects the NPC under the pointer in the dropdown before starting the drag. This makes the canvas itself select the actor being dragged.
- Added regression test. Scene Lab commit `2caac39d`; test commit `2d9e3642`. Syntax check passed; deployment pending. User verification required.


## Reyes NPC Placer selection zone follow-up — 1 Jan 2027

- Sergio became draggable after the previous hitbox change, but Reyes remained unselectable. The prior zone still derived its vertical extent from authored sprite height and could miss differently framed/tall source artwork. Replaced that with a generous foot-anchor zone: at least 150px wide, 360px tall above the foot anchor, plus 35px padding; the zone scales up for larger NPCs. Overlaps are resolved by nearest foot anchor, with selected NPC priority.
- Applied to all visible NPCs, not just Reyes. Added regression test. Scene Lab commit `b47b98d1`; test commit `fcd07c13`. Syntax check passed; deployment pending. User verification still required.


## Begoña dream-look interaction — 1 Jan 2027

- Corrected the image-only production ZIP. Canonical member: `assets/characters/begona/begona-dream-look.png`; source image is 724 × 2172 PNG. The package intentionally contains only this image. The asset production standard and Upload Manager protocol require project-relative `assets/...` paths; they do not require a `reference/` subfolder for this runtime image.
- Added a dedicated LOOK AT Begoña interaction in `cerveceria-101-interior`. It opens a full-view overlay with a black-to-pink gradient, a 60% black overlay over the image, width-responsive image sizing with intrinsic aspect ratio, and a vertical scroll container.
- The image loads before scroll measurements are taken. The reveal starts at the bottom (feet), animates smoothly to the top (face) over 10 seconds, holds there for 2 seconds, then enables manual scrolling. Wheel/touch input during the animation interrupts the automatic movement. CLOSE dismisses the overlay.
- GitHub commits: `7dd8117`, `099e1c8`, `7b65cfc`. Browser QA and production runtime verification remain pending. Do not mark the interaction live-approved until checked in the game.


## MariCarmen garden bikini dream-look — 1 Jan 2027

- Created native photorealistic full-length MariCarmen Outfit A image from the user's NPC-004 stylesheet: 724 × 2172 PNG, RGB, black-to-plum-to-pink gradient background.
- Canonical asset path in the image-only package: `assets/characters/maricarmen/maricarmen-dream-look.png`.
- Package: `MariCarmen_Dream_Look_Bikini_v01.zip`; verified ZIP contains only the one PNG image (plus directory entries), with the exact canonical project-relative path.
- Dropbox upload completed: `/Leisure Suit Juan/Deliverables/MariCarmen_Dream_Look_Bikini_v01.zip`.
- Runtime source commit: `1a986d7cc37142b3e77bbeec35cfc2f0af4b4c91`. LOOK AT MariCarmen in `juans-garden` now opens the same reveal overlay behaviour as Begoña: 80% dim, fade-in, feet-first, scroll begins 0.7s after fade-in, 8.5s upward reveal, 2s final hold, manual wheel/touch and CLOSE.
- NPC Bible updated with the asset path and separate production states.
- Pending: user imports/applies the ZIP in Production Upload Manager; then verify the asset URL and test the Garden LOOK interaction in the live game. Source deployment and binary asset import are separate checkpoints.
- Latest automated validation has historically failed on existing Scene Lab tests; do not describe the overall test suite as passing without a fresh successful run.


## Clara at Cervecería 101 — seated idle implementation — 1 Jan 2027

- Current GitHub scene data confirms `cerveceria-101-interior`; the older Scene Bible documentation had omitted the two Cervecería 101 catalog entries. Updated `docs/SCENE_BIBLE.md` to match `data/scenes/scene-bible.json`.
- Added Clara as a non-roaming seated actor at the left stool, spawn `{x:485,y:535}`, height 340, no scene NPC scale. Her idle alternates `assets/characters/clara/101/clara-101-seated-01.png` and `...02.png` at 850 ms, and a LOOK/TALK hotspot is added. Commit `af86f0fc8c03442ca742c1a6603e803df57c5be1`.
- Corrected ZIP v02: one file per frame, both 1024×1536 RGBA with alpha; paths `assets/characters/clara/101/clara-101-seated-01.png` and `clara-101-seated-02.png`. The earlier v01 second frame had an opaque checkerboard and should not be used. User needs to import corrected v02 before runtime asset verification.
- GitHub Pages deployment is queued. After deployment and asset import, verify actual browser rendering, scale, left-stool alignment, foot-dangle cadence, transparency, hit target, and second-stool clearance. Do not mark visually complete before QA.


## Juan seated at Cervecería 101 right stool — 1 Jan 2027

- Confirmed the uploaded image package contains the image-only asset at `assets/characters/juan/cerveceria-101/juan-101-seated-right-stool-v01.png`.
- Added `juan-right-stool` as an enabled, hidden-by-default scene actor in `cerveceria-101-interior`. Because it is a canonical scene actor with a spawn foot anchor and scale, it appears in the existing Scene Lab NPC Placer and can be positioned with the same X/Y/facing/visibility controls as NPCs.
- Added USE to the bar-stools hotspot. Using the stools walks Juan to the right-stool approach point, hides the normal player rendering, and shows the seated actor at its authored spawn. Using the stools again stands Juan up.
- Source commits: scene actor `5174e7c9b599a9bf478713811a5ce161f4e53f00`; gameplay sit/stand `1a4508039f45617a567e3bce43b9f09af790b582`; stool USE hotspot `5f696efbc1eb343aac50868e50c1ea84c43acc21`.
- Pending: verify uploaded asset URL resolves in Production, run syntax/CI validation, deploy directly to production, then browser-test USE → walk → sit, stand-up, and Scene Lab NPC Placer draft/publish/reload. The seated actor placement default is a first pass and needs visual alignment against the right stool.


## Foldable masking editor — 1 Jan 2027

- Made the Mask & Occlusion Editor in Scene Lab collapsible using a compact header. It starts folded to keep the authoring workspace clear and expands to reveal all existing polygon, vertex, actor-order and zoom controls. Folding does not disable editing or change mask data; the existing enable-editing control remains authoritative.
- Updated the Scene Lab script cache version so browsers load the new editor module.
- Commits: `a319a7f0` (collapsible editor), `61be06eb` (asset cache refresh).
- QA still required in the production Scene Lab: confirm the panel opens/closes and that polygon selection, vertex dragging and autosave remain unchanged.


## Per-NPC scene scaling persistence — 1 Jan 2027

- Scene Lab NPC Placer already serializes each placement's `scale` object (height, multiplier and scene-scale inheritance) alongside ID, spawn and hidden state.
- The Cloudflare Worker previously rejected the `scale` property in NPC placement payloads. Updated `worker.js` to validate and accept it:
  - height: 40–600 pixels
  - multiplier: 0.1–3
  - useSceneNpcScale: boolean
  - unknown scale properties remain rejected.
- Draft merge and gameplay publish already preserve the complete validated `characters` array, so allowing the field makes per-NPC scale persist in both draft and published gameplay snapshots.
- Added `tests/worker-npc-scale.test.mjs` covering draft save/reload, publish persistence, and invalid-height rejection; wired it into the Scene Lab validation workflow.
- Commits:
  - Worker validation: `7c03704736ade4963587ff3c13bf97d533ee39d8`
  - Regression tests: `d5d6ad11cb3a0ff3632f0dcf307ed88fc753c025`
  - Workflow test registration: `75225929202e9b67abe236233fc66c2e1673a3aa`
- Deployment status: GitHub's configured Cloudflare Worker workflow is manual and defaults to validation-only; its production deployment input must be explicitly enabled. No workflow dispatch/deploy action is available in this session, and no production deployment has been confirmed. Do not treat this as live until the Worker deployment run succeeds and draft/publish round-trip is verified against production.


## Dreamquest procedure documented — 1 Jan 2027

- Created `docs/DREAMQUEST_PRODUCTION_AND_GAMEPLAY_PROCEDURE.md`, covering both the visual/asset production workflow and the in-game Dreamquest sequence workflow.
- Cross-referenced the procedure from `docs/PUZZLE_PLOT_BIBLE.md`.
- Added an explicit default visual/image-generation contract: polished hand-painted late-1990s illustrated adventure art; no pixel-art or photorealistic default; background, character, prop and portrait handling; approved-master identity lock; exact consumer dimensions/transparency; and post-generation QA. A request such as “make the Dreamquest image of …” now invokes these defaults without asking the user to repeat them.
- Dreamquest-specific story and implementation facts remain TBD. No premise, trigger, scene order, characters, dialogue, puzzle, flags, outcomes or runtime behaviour were invented.
- This was a documentation-only change. Dreamquest implementation, deployment and in-game QA are not claimed.

## Scene Lab mask-editor missing-global cache fix — 1 Jan 2027

- User reported a black Scene Lab screen with `Uncaught ReferenceError: LSJSceneMaskEditor is not defined`.
- Confirmed the mask editor source exists and exports `window.LSJSceneMaskEditor`; the active Scene Lab script reference used a stale cache-busting query.
- Updated the active script URL in `scene-lab.html` to `js/scene/scene-mask-editor.js?v=20270101-mask-editor-fix1` so production browsers fetch the current editor module.
- Commit: `24a1240b03719dadee57f39e63aae583e7cc71e1`.
- GitHub Pages production deployment #3019 completed successfully.
- Validation workflow #1356 failed on 15 existing test failures; one surfaced example is `tests/world-registry.test.mjs` test 314 (deepStrictEqual mismatch despite identical displayed array values). The mask editor test itself was not the reported failure. Do not mark the full suite green.
- User should hard-refresh Scene Lab to load the cache-busted module. Live browser verification of the user's screen remains outstanding.

## Repeated Scene Lab mask-editor global error — 1 Jan 2027

- User again reported `ENGINE ERROR: Uncaught ReferenceError: LSJSceneMaskEditor is not defined` under the JUAN game header.
- Re-inspected current GitHub source. `index.html` does not reference `LSJSceneMaskEditor`; the failing reference is in `scene-lab.html`.
- Found two duplicated Scene Lab document/script sections: one still referenced the old mask-editor cache query while the other had the first cache-bust. Updated both references to `js/scene/scene-mask-editor.js?v=20270101-mask-editor-fix2`.
- Commit: `e2ae61ff50efb9f3dca7a4bd7811ba0e97360819`.
- GitHub Pages production deployment #3021 completed successfully.
- Validate Scene Lab workflow #1357 failed; full suite remains not green and needs separate diagnosis. Browser verification of the user's session is outstanding.
- Ask user to hard-refresh the Scene Lab page, not the normal game page. If the error persists, capture the page URL and console network result for `scene-mask-editor.js?v=20270101-mask-editor-fix2`.

## Rosa Dreamquest ZIP path correction — 1 Jan 2027

- User flagged the unsafe ZIP member path `NPC-009_Rosa_Dreamquest_v6.png`.
- Root cause: the delivered ZIP stored the PNG at the archive root. This violates `docs/NPC_ASSET_PRODUCTION_STANDARD.md` §10, which requires every ZIP member to retain its exact project-relative path beginning with `assets/`, with no wrapper folder and no flattened root-level filename.
- Correct path for this asset in future/rebuilt ZIPs: `assets/characters/rosa/dreamquest/NPC-009_Rosa_Dreamquest_v6.png`.
- Rebuild ZIPs with the full project-relative path, then reopen and inspect every archive member before delivery. Keep the image-only rule: one PNG, no manifest/readme/metadata.
- Do not repeat root-level PNG packaging for Dreamquest or other NPC assets. Follow §6 and §10 of `docs/NPC_ASSET_PRODUCTION_STANDARD.md`.


## Seated Juan transparent half-resolution asset — 1 Jan 2027

- User uploaded the corrected asset package containing `assets/characters/juan/cerveceria-101/juan-101-seated-right-stool-v03.png` (512×768 RGBA, transparent).
- Updated the canonical `juan-right-stool` scene actor to reference v03 and retained its in-game render height at 260px. The prior 130px edit was a misunderstanding: the user intended the source image dimensions to be halved, not the in-game actor scale.
- Source commit: `ebee02d760cc86e89b68e3ff04564eef8b4087dd`.
- Pending: verify the uploaded asset is served at the canonical path in Production, deploy the source change directly to Production, then visually test the seated sprite's scale, alpha edges and stool alignment in Cervecería 101.


## Juan seated-state exclusivity across scenes — 1 Jan 2027

- Fixed a scene-transition state leak in `index.html`: `transitionToScene()` now calls `standJuanFromBar()` before activating the destination scene.
- This resets the interior bar-stool seated flag and hides the `juan-right-stool` actor in its source scene before Juan appears in another scene. Juan therefore cannot remain represented by the seated bar-stool actor while also appearing in a destination scene or taking the terrace meeting-table seat.
- The bar-stool actor remains hidden by default and can only be shown by the explicit sit-down interaction in the interior.
- Commit: `39e3acbba9c9a745e056701eb30a464c5077c97f`.
- Production deployment and in-browser regression verification are pending.


## NPC Placer height persistence — root cause and correction — 1 Jan 2027

- The previous change to the height input event did not address the actual persistence defect.
- Root cause: Scene Lab reload hydration unconditionally preferred the published NPC snapshot whenever one existed, even when the editable Cloudflare draft had a newer `updatedAt`. A saved per-NPC `scale.height` was therefore written to the draft correctly, then overwritten in the editor on reload by stale published character data. This made a valid save appear not to persist.
- Corrected both copies of `loadSceneHotspotDraft()` to compare draft `updatedAt` with published `publishedAt`: the newest NPC snapshot wins. A newer draft remains visible in Scene Lab; a later publish becomes authoritative.
- Height is committed on the numeric field's `change` event (not intermediate keystrokes). Save read-back status includes the verified height in pixels.
- Added regression coverage for draft-vs-published timestamp precedence.
- Commits: `1316a1bce76a007ed74d5d81a5ce3a4f184811aa` and `91ae2a41d82289106c5ad2547b9fed8db3df0470`.
- Deployment and automated validation pending; do not report as fixed until tests and production reload confirm it.


## Scene Lab: drag initially hidden NPCs — 1 Jan 2027

- Root cause: NPC canvas drag candidates were filtered with `!item.hidden`, so actors authored hidden (including Juan's terrace-seat actor) could not be selected or dragged until made visible via the separate visibility checkbox.
- Scene Lab now includes the currently selected actor in drag hit-testing even when hidden. Clicking/dragging its authored hit region reveals it in the editor and enables normal drag/save behaviour; runtime and scene definition visibility are both updated.
- Regression test added in `tests/npc-placer.test.mjs`.
- Commits: `66be3e7a725a006bef2f65d7f24a7c693fdda548`, test `0672b4f0f9815892995dddb98b9849368e167851`.
- Validation/deployment pending at time of handoff.


## Terrace seating follows Scene Lab position — 1 Jan 2027

- Root cause: the exterior meeting-table USE handler in `index.html` hardcoded Juan's walk-to and seated position to `{x:395,y:465}`, ignoring the `juan-terrace-seat` actor spawn edited in Scene Lab.
- Updated the handler to use `seated.def.spawn.x/y/facing` for both the walk destination and seated actor/player position. If the actor is missing, it now reports the missing chair instead of silently using a fallback coordinate.
- Added regression test asserting the terrace USE handler consumes the Scene Lab actor spawn and contains no hardcoded terrace coordinate.
- Commits: `04347a068dda91b12ab321ee40c7ac7b5685be4c`; test `5bb7fcc940734969ec7e191c1175e294ed69e3ac`.
- Validation/deployment pending.


## Begoña terrace service: Juan follows and sits — 1 Jan 2027

- On the existing interior TALK Begoña service sequence, after her dialogue she walks the established interior route to the doorway and transitions to the exterior.
- Fixed destination handoff to explicitly reveal the exterior Begoña runtime actor before movement; she now walks to the left-side order position `(300,465)` and signals that she is ready to take the terrace order.
- Juan follows from the exterior entry point to the right-hand terrace chair using the live `juan-terrace-seat` actor's Scene Lab-authored `spawn.x/y/facing`, then hides the walking player representation and reveals the seated actor. No hardcoded seat coordinate was introduced.
- Added regression coverage for Begoña visibility and route, Juan's authored chair destination, scheduled sit-down and seated actor reveal.
- Runtime commit: `f93d653cbb888c1762a3b6521295b663214ae766`; test commit: `7fa0da6a674c3241c44348f2249405ad60087999`.
- Validate and deploy to production; browser test required to confirm continuous movement, timing, layering and final seating.


## Scripted Routes editor foundation — 1 Jan 2027

- Added canonical `scriptedRoutes` scene data for Begoña's two-scene terrace service choreography: `begona-terrace-exit` in the interior and `begona-terrace-service` in the exterior.
- Production TALK-to-Begoña now reads the authored route waypoint arrays from the scene definitions. The existing dialogue, scene transition, actor identity and Juan chair logic remain separate and unchanged.
- Added a Scene Lab SCRIPTED ROUTES panel. It selects a route and waypoint, edits X/Y foot-anchor coordinates, adds/deletes waypoints, and supports adding a waypoint by clicking the scene canvas. Changes autosave through the existing scene draft API and are included in PUBLISH ALL SCENE CHANGES.
- Cloudflare Worker now validates route IDs, actor IDs, trigger, waypoint count and 960×540 coordinates; routes are persisted in scene drafts and published gameplay snapshots.
- Regression test added for canonical route data, Scene Lab editing/save path, Worker persistence and Production runtime consumption.
- Commits: canonical scene data `f4e6079b` and `d251d6ed`; Worker `4e773641` and `0bd74ee1`; Scene Lab `01ded1b2`; Production `540ad3d4`; tests `57cf3b5e`.
- Current editor is the first functional foundation: waypoint coordinate editing and canvas-click insertion are available. Direct drag handles, multi-scene route grouping/transition authoring and an in-canvas route overlay remain follow-up work. Do not describe those features as implemented yet.
- Automated validation, direct production deployment and live browser QA remain pending.


## Begoña returns inside when Juan stands up — 1 Jan 2027

- Added editable exterior scripted route `begona-terrace-return` with trigger `juan-stands-up`; initial waypoint returns her to the terrace entrance.
- When Juan uses the terrace meeting table to stand, the game hides his seated-chair actor, starts Begoña's return walk using that authored route, then hides her exterior actor and restores her interior actor at the canonical bar spawn/facing. Juan remains outside.
- If Begoña is not currently visible outside, the interior bar actor is restored directly. This avoids leaving her absent or duplicated.
- Added regression test for the return route, runtime walk callback and restoration at the interior spawn.
- Commits: route data `1f29e3e5`; runtime `d70fd1f1`; test `1960dda9`.
- Validation, production deployment and live browser verification pending.


## Scripted Routes editor completion pass — 1 Jan 2027

- Expanded the Scene Lab route editor from coordinate-only editing to a canvas-first waypoint editor: selected route is drawn over the scene as a dashed gold polyline; numbered waypoint handles show travel order and can be dragged directly. Dragging updates X/Y fields and autosaves the scene draft.
- Added create/delete route controls with actor ID, route ID and trigger metadata; per-scene route selection means connected scenes can author their own legs of a cross-scene choreography. Existing add/delete waypoint and click-to-add controls remain.
- Scene Lab refreshes the route editor when switching scenes and after draft hydration. Draft and published route arrays are compared/read back as part of save/publish. Production now hydrates published.scriptedRoutes into the canonical runtime scene registry before gameplay uses the route definitions.
- Regression coverage added for draggable route points, route overlay, route management and Production hydration.
- Commits: Scene Lab `05496059`, scene-switch refresh `ce415531`, Production published-route hydration `37a061ce`, regression tests `10623071`, draft/published hydration `f24bf58d`.
- Automated Scene Lab validation run #1404 is queued; production deployment run #3079 is waiting. Do not mark complete/live until validation passes and production deployment succeeds. Browser QA still needs confirmation for pointer dragging, autosave, publish and an actual Begoña route playback.


## Begoña terrace departure and exterior LOOK fixes — 1 Jan 2027

- Fixed the seated-state exit path so any normal Juan departure from the terrace chair (walking away, selecting another interaction, or transitioning away) hides the terrace seat and starts Begoña's return choreography. The helper uses the editable exterior `begona-terrace-return` route, then hides her exterior actor and restores her interior actor at the canonical behind-the-bar spawn. The existing meeting-table stand-up path remains compatible.
- Extended the dedicated Begoña dream-look interaction to both `cerveceria-101-interior` and `cerveceria-101-exterior`; LOOK now invokes the same full-view dream animation from either scene.
- Added regression tests for both behaviours. Commit: `27c7e3ac` (runtime), `c3dac013` (tests). Awaiting automated validation and production deployment confirmation.


## Scripted Routes drag usability — 1 Jan 2027

- Increased waypoint grab radius from 14px to 34px in scene coordinates, and made the visible waypoint target a 20px halo around a 13px numbered handle with a contrasting outline. This makes the drag target much easier to acquire without changing authored waypoint coordinates or route geometry.
- Added pointer-cancel and lost-pointer-capture cleanup so interrupted drags do not leave the editor stuck in dragging mode. Touch action is disabled only during an active drag.
- Added regression coverage for hit radius, target size and pointer cleanup. Commits: `91cfa9f8` (Scene Lab), `bc5dfa4a` (test). Awaiting automated validation and production deployment.


## Cervecería 101 missing exterior entry point — 1 Jan 2027

- Investigated the screenshot error `Begoña cannot get through the entrance right now.` The transition failed because `transitionToScene('cerveceria-101-exterior','from-interior')` requires a destination entry point, but the exterior scene definition had no `from-interior` entryPoint at all. The failure was not caused by Begoña's waypoint path.
- Added canonical exterior entry point `from-interior` at (510,455), facing left. This matches Begoña's authored exterior arrival anchor and is inside the exterior walk plane.
- Added regression test confirming the entry point exists in the exterior scene definition. Commits: scene data `12f42bcb`; test `2603a774`.
- Production deployment and live transition QA pending. Check CI/deploy before reporting fixed.


## Scene overlay selector includes exits — 1 Jan 2027

- Added `EXITS` to the Scene Lab SCENE OVERLAY selector.
- Selecting EXITS displays the current scene's authored exit rectangles; selecting NONE or another overlay hides them. Exit Editor authoring, selection, editing and persistence remain unchanged.
- Added regression coverage for the selector option, visibility wiring and status label.
- Source/test commits are recorded in GitHub history. Production deployment and browser QA remain to be confirmed; do not describe the change as live until Pages deployment succeeds and the selector is checked in Scene Lab.


## Cervecería 101 exterior waypoint drag priority fix — 1 Jan 2027

- Fixed scripted-route waypoint dragging in Scene Lab by moving route pointer handling to window capture phase. A waypoint press on the scene canvas is now claimed before NPC/scooter/exit/mask/hotspot canvas handlers can intercept it; pointer movement and release are also captured for the active drag.
- Route data and gameplay behaviour are unchanged.
- Added regression coverage for capture-phase pointerdown/move/up, event propagation blocking and canvas-target guard.
- Browser QA and successful Pages deployment still need confirmation. Test both Begoña exterior route handles, then confirm NPC and scooter dragging still work away from route handles.

## Begoña terrace transition failure recovery — 1 Jan 2027

- Traced Begoña's interior-to-exterior scripted walk in `index.html`. The source actor was hidden as soon as the route completed, before the destination scene's artwork had finished loading. If destination preparation failed, the transition catch reported the load error but had no actor rollback, leaving Begoña hidden in the interior while the terrace never appeared.
- Added an optional failure callback to `transitionToScene()`. Follow-up testing clarified that the retry loop was capped at 80 attempts (12 seconds) and silently gave up whenever another scene load held `sceneTransitionLocked`; because the transition UI is only shown after the lock is acquired, Begoña appeared to walk out, show no loading bar, then return.
- Fixed in commit `d579dd4f`: after reaching the doorway, Begoña now waits for an already-running scene load to release its lock, then starts the terrace transition. The previous 12-second retry cap is removed. If the transition is still rejected when no other load is active, she is restored with a clear message.
- Follow-up clarification: the loading bar must appear while Begoña is still walking, not only after she reaches the doorway. Commit `a39ef074` starts `ensureSceneAssetsReady('cerveceria-101-exterior')` as soon as her scripted walk begins and feeds progress into the existing scene-load panel. Once she reaches the exit, the transition waits for that preparation (and any other active scene lock), then activates the already-prepared exterior immediately. The panel is hidden after activation or on a real failure.
- Added regression coverage that asserts preload starts before the scripted walk and the transition waits for readiness. Validate CI and Pages deployment, then test the full walk with both fast and slow asset loading.


## Juan input lock after Cervecería 101 scene activation — 1 Jan 2027

- Screenshot and reproduction clarification: Juan is already standing at the Cervecería 101 interior entry point immediately after scene load, but player clicks do not move him.
- Traced the scene activation callback in `index.html`. The destination activation set Juan's position and cleared his path, but did not itself release `sceneTransitionLocked` and `patineteInputLocked`. The async loading branch normally clears these in `finally`, while the already-prepared-scene branch returns directly from activation. A stale lock could therefore leave the player immobile after an already-prepared scene activation.
- Updated the shared activation callback to release both input locks whenever the destination scene is actually activated. This covers both prepared and newly-loaded scene paths; the existing `finally` cleanup remains as a second safeguard.
- Added regression test: `Scene activation always releases Juan input locks, including already-prepared scenes`.
- Runtime commit: `4f658c86ce750a08914577a2f1136f11c8dcf534`; test commit: `4f264636b68624319e03636bcfc024b9dc38bad7`.
- Automated validation and production deployment must pass before live status is claimed. Verify Juan can walk immediately after entering the interior, then verify the Begoña scripted terrace sequence remains intact.


## Juan cannot move immediately after Cervecería 101 scene load — follow-up, 1 Jan 2027

- User confirmed Juan remains unable to move immediately after the previous input-lock fix. Do not treat the lock fix as sufficient.
- Inspected the shared A* navigation implementation. It returns an empty route when the player's start and destination map to the same 12px navigation cell, even when the exact click point is several pixels away. The path helper also discarded the recovery route when an actor's starting point was just outside the walkable boundary and the recovery point and target occupied the same cell.
- Updated `makePath` in `index.html`: when A* returns no route for a same-cell click, it now creates a short direct route only after checking the entire segment against the scene's walkable polygons and obstacles. The same collision-checked fallback is used after nearest-walkable recovery.
- Added regression test: `Player movement supports exact click targets within the same navigation grid cell`.
- Runtime commit: `93e06358ee2fc24d2050686667a64826dd3c0d8b`; test commit: `96a00df0254301eeae1e590639c720375bc0beb7`.
- The earlier input-lock release remains in place. Validate the new movement path and confirm Juan can move from the interior entry point before considering this resolved.


## Production-only Juan movement diagnostic — 1 Jan 2027

- User clarified Scene Lab movement works, while the actual game remains stuck at the Cervecería 101 interior entrance. This isolates the failure to the production gameplay host/input/runtime path rather than authored scene geometry alone.
- Added temporary, explicit diagnostics to the production canvas click handler in `index.html`. If input is blocked, the status area now identifies whether `sceneTransitionLocked` or `patineteInputLocked` is active. If gameplay scene data is not ready, it says so. If the click is accepted but pathfinding returns no route, it reports Juan's current coordinates, clicked coordinates and whether the start point is walkable.
- Added regression coverage for all three diagnostic branches.
- Runtime commit: `fbb7bbaef09b7338e72a30e9a65efc6e46f21f8a`; test commit: `180ae10e50082dd8081c04e80991ed475e71fbc3`.
- Next verification: open the live game, click an empty floor location once, and capture the exact MOVEMENT DIAGNOSTIC status. That identifies the failing production branch without further speculative movement changes.


## Begoña terrace transition refusal diagnosis — 1 Jan 2027

- User screenshot confirms the generic “terrace entrance is unavailable” message, which is emitted only when `transitionToScene(...)` returns false.
- The transition helper can return false for an invalid destination/entry, a destination entry with no walkable recovery point, or an active transition lock. Begoña's caller already checks the lock before invoking it, so the exact failing precondition needs to be surfaced.
- Updated the Begoña failure branch to retry if a lock is observed after the attempted transition, and otherwise log/report the precise refusal reason: missing destination, missing `from-interior` entry, non-walkable entry, or refusal without an active lock. It logs the entry/safe-entry and both lock states for diagnosis.
- Added regression coverage for lock retry and refusal-reason reporting.
- Runtime commit: `8a2d1a1aa78600967cd99b0bcf62830d9924ae1f`; test commit: `62c456d980853a247ef6972cbf15a5e419b3ba73`.
- Verify the new on-screen reason before changing entry geometry or pathfinding. The previous generic error is not enough to justify another speculative fix.


## Cervecería 101 exterior entry point is not walkable — 1 Jan 2027

- User provided the exact diagnostic: `Terrace transition refused: from-interior entry point is not walkable.`
- Inspected the canonical exterior scene. It declared `entryPoints` twice in the same object. JavaScript silently discarded the first declaration, leaving the later list as the effective one. The effective `from-interior` point was `{x:485,y:455,facing:"down"}`.
- Moved the interior arrival point deeper onto the terrace floor to `{x:485,y:495,facing:"down"}`, removed the duplicate declaration, and expanded `transitionToScene`'s nearest-walkable recovery search from 48px to 120px. This also accommodates published obstacle overlays that may make the authored doorway coordinate unavailable.
- Added regression coverage asserting a single exterior entryPoints declaration, the revised arrival anchor, and the wider safe-entry recovery search.
- Scene data commit: `1ab42a843273265c1752805cef5fbf276cb0fe12`; runtime commit: `c4ab6a7bd3feeb2e74bef6a4c149354e238ab134`; test commit: `2f0b3bf7537fb8989f9ea6e81be13be2e50009a6`.
- Must verify production deployment and actual Begoña transition. If still refused, inspect published exterior obstacles because production overlays `published.obstacles` onto canonical scene geometry.


## Follow-up: Cervecería exterior arrival still rejected — 1 Jan 2027

- User confirmed the exact refusal persists after the first entry-point correction: `from-interior entry point is not walkable`.
- Moved the exterior arrival anchor further into the open terrace floor, from `(485,495)` to `(600,500)`, away from the doorway/wall boundary and left-side planter. The transition still uses the shared safe-entry recovery search, now with a 120px search radius.
- Updated the regression expectation accordingly. The remaining possible cause is a published Scene Lab obstacle snapshot overlaying the canonical exterior obstacles; if the new anchor is still rejected, inspect the published obstacle snapshot rather than continuing to move the entry point blindly.
- Runtime scene data commit: `f3b7155cfdd88a538150d1012b7c5790e386d413`; test commit: `668e074a8ccd50ea52c996c8b235440e9866f8ff`.


## Juan cannot get through Cervecería 101 exit — 1 Jan 2027

- User reports the production game now says: `JUAN: Juan cannot get through that exit right now.`
- Traced this to the shared exit handler. It calls `transitionToScene` immediately after Juan approaches the exit; that helper can refuse when the destination's authored entry point cannot be resolved to a walkable arrival position under the 12px actor footprint, or when another transition still holds the scene lock.
- Updated arrival resolution to try actor radii 12, 10, 8 and 6 pixels, each with a 180px search radius, choosing the first safe candidate. This accommodates narrow doorways and published obstacle overlays while retaining collision checks.
- Updated the generic exit handler to wait/retry if a scene transition lock is active rather than showing a false unavailable message. If a transition still fails, console diagnostics now report destination, entry point, safe arrival, lock state and asset readiness, and the player receives a more specific status.
- Added regression test: `Scene exits retry active transition locks and search safe arrivals with smaller actor footprints`.
- Runtime commit: `481adbfab9d4e459dff682de3b75f4eba9e0b83f`; test commit: `b66af17e2d57f06bcfb0abcf73f01d4ab7b4d01a`.
- Verify the live build, then test both directions between Cervecería 101 interior and exterior. Do not mark resolved until both directions work in production.

## Cervecería 101 arrival collision guard — 1 Jan 2027

- Root cause isolated in the gameplay loader: published Scene Lab obstacle polygons replace canonical scene obstacles before navigation. A stale/oversized published obstacle snapshot can therefore make a valid authored entry point fail `findNearestWalkable`, producing “Juan cannot find a walkable arrival point.”
- Gameplay now accepts published obstacle geometry only when every canonical authored entry point remains walkable for Juan's 12px collision radius. If a published snapshot blocks any entry, it is rejected for that scene and canonical obstacle geometry remains active. This retains canonical walkable polygons and entry-point coordinates, and avoids disabling collision globally.
- Added a Scene Lab/gameplay consumer regression assertion for the guard.
- Commits: `9313559c` (runtime guard), `26e76b1f` (regression assertion).
- Verification still required: run focused tests and check the new GitHub Actions validation + Pages deployment. Previous validation had 40 failures (367 total, 327 passing); the previous Pages run failed while retrieving the uploaded artifact. Do not claim this fix is live until both workflows succeed. Then inspect the live published Cervecería obstacle snapshot and verify interior ↔ terrace transitions in production gameplay.

## Universal dream reveal duration — 1 Jan 2027

- All character dream-look reveals now use the shared `DREAM_REVEAL_DURATION_MS` setting in `index.html`, set to `7000` milliseconds.
- Applied to Begoña, MariCarmen and Clara. Their existing fade-in, initial delay, easing, close delay and overlay behavior remain unchanged.
- Runtime commit: `14f326871612586d34167ce03d34470dc543771a`.
- GitHub Actions runs were not yet returned when this handoff was updated; verify validation and Pages deployment before claiming the change is live.

## Begoña terrace order and unpaid-drink beat — 1 Jan 2027
- Replaced the temporary “ready to take the terrace order” status with an automatic dialogue that starts only after both Juan is seated and Begoña has completed her table approach. This avoids starting the conversation while either character is still walking.
- Dialogue: Begoña asks what Juan wants; Juan orders a horchata in a champagne glass with a tiny umbrella; Begoña quotes €4.50 and requires payment first; Juan admits he has no money; Begoña says, “Then you have successfully ordered yourself absolutely nothing.”
- Closing the final line restores the previous dialogue end handler and calls the existing `returnBegonaToBar()` helper, which uses the editable `begona-terrace-return` route before restoring her interior bar actor.
- No drink, currency, inventory or progression flag is changed. Dialogue is canonical in `data/dialogue/dialogues.js`; the arrival synchronization and return choreography are in `index.html`.
- Commits: runtime `e406462c`; dialogue `af3c1729`.
- Validation and Pages deployment must pass before calling this live. Browser QA should confirm the order begins after both characters arrive, the final line closes cleanly, and Begoña returns behind the bar in Production and Scene Lab.


## Begoña terrace drink choice expansion — 1 Jan 2027

- Expanded Juan's opening order choice from one silly drink to three: horchata in a champagne glass with a tiny umbrella; a gazpacho martini with extra olives; or café con leche served in a coconut.
- Each choice has its own Begoña reaction and Juan response, then converges on the existing €4.50 prepayment beat and the established no-money punchline.
- The existing arrival synchronization and Begoña return-to-bar choreography are unchanged. No drink, currency, inventory or progression state is changed.
- Dialogue commit: `0eb50a7a`.
- Deployment and browser QA are pending; verify all three choices reach the same payment/no-money ending and Begoña returns behind the bar.


## Scene Lab Sprite Placer mouse resizing — 2 Jan 2027

- Added a visible selection outline and four corner handles to the currently selected visible placed sprite.
- Dragging a corner resizes the sprite proportionally while keeping the opposite corner anchored. Dragging inside the sprite continues to move it. Numeric X/Y/width/height controls remain available.
- Resize completion uses the existing scene-draft autosave path; no gameplay renderer or scene prop data format was changed.
- Runtime commit: `49df088877a1fad45e7092009709a6365cf5f33f`.
- GitHub Actions workflow runs were not returned for this commit at handoff time. Verify validation/deployment and browser-test all four handles before treating mouse resizing as live.


## Scene Lab Sprite Placer larger mouse targets — 2 Jan 2027

- Enlarged the four visible corner handles from 12px to 16px and their mouse hit radius from 12 to 32 scene pixels.
- Expanded the sprite body hit area by 28 scene pixels on every side, so small placed props can be grabbed without landing precisely on the image.
- Resize still preserves aspect ratio; dragging inside the expanded body region moves the sprite.
- Runtime commit: `739cc009f6985488243de659e9a1b1351d5609ac`.
- Deployment and browser QA remain to be checked. Test with a small placed prop and verify handle selection versus body dragging.


## Scene Lab sprite autosave feedback — 2 Jan 2027

- The previous autosave path required an Upload Manager password but showed the missing-password warning only in the general publish log and NPC status, leaving the Sprite Placer saying “saving…” with no clear outcome.
- Autosave now reports missing credentials and failures directly in the Sprite Placer status, and reports a successful Cloudflare draft read-back with the placed-sprite count.
- Runtime commit: `59829509c33559bc002c3aad2898b23d81ce8877`.
- This improves feedback; it does not bypass the Upload Manager password requirement. Confirm autosave with a valid password and refresh/reload read-back before considering the save path verified.


## Scene Lab hidden geometry interaction guard — 2 Jan 2027

- Exit editor previously continued hit-testing and allowing drag edits while its overlay was hidden. It now ignores pointer input unless the Exits overlay is active; hiding it cancels any in-progress exit draw/edit.
- Avoid/collision editor likewise previously selected and moved existing polygons even with its overlay hidden. It now ignores pointer input while hidden and cancels/restores in-progress edits when hidden.
- This prevents invisible exit and collision geometry from intercepting ordinary scene interactions or being moved accidentally. Visible overlay behavior and publish data structures are unchanged.
- Commits: exit editor `cf4a4ddd0402a64f77f05536de96ad4edbbcfcfe`; avoid editor `5b982c075390284dcfcd6d90aac08d19e31eb816`.
- Verify both GitHub Actions validation and deployment, then browser-test hidden and visible overlays: hidden must not capture pointer input; visible must still allow intentional selection and movement.

## Leo seated at Cervecería 101 exterior — 2 Jan 2027

- Added Leo (`leo-terrace-seat`) to the canonical `cerveceria-101-exterior` scene beside Juan at the meeting table. Juan remains at the right-hand seat (x=395); Leo is authored at the left-hand seat (x=300), both on the same foot baseline and target height (230).
- Leo uses the two Production Upload Manager-confirmed assets:
  - `assets/characters/leo/idle/seated/leo-seated-idle-01.png`
  - `assets/characters/leo/idle/seated/leo-seated-idle-02.png`
- The seated idle alternates at 1500 ms (1.5 seconds) using the existing `idleFrames` scene character contract. Leo is visible by default; Juan's existing seated actor remains hidden until its existing gameplay flow enables it.
- Added basic LOOK/TALK interaction text for Leo. No quest flags, story triggers, furniture, background art or performance-night behavior changed.
- Commit: `f4194956ac3b8f4cce903ba59505de99d2d4fdaf`.
- Deployment, refreshed browser visual QA, exact seating alignment and animation timing verification remain pending. Do not mark live/in-game approved until checked.


## Leo's Cervecería 101 daytime terrace sequence — 2 Jan 2027

- Added canonical Leo dialogue: he asks Juan to get Begoña to come out and take his order, but has not decided what he wants yet.
- Connected TALK on `leo-terrace-seat` in Production and Scene Lab to the same authored dialogue data.
- Reused the existing Begoña interior request and terrace-service flow. After the unpaid-order exchange ends and Begoña returns inside, the new Leo aftermath dialogue plays: he says he is not thirsty anyway, says he will return for the party tonight, and leaves.
- Leo's daytime terrace actor is hidden after the farewell. Flags: `leoTerraceOrderRequested` and `leoLeftCerveceria`.
- Updated dialogue graph tests and NPC/scene/plot documentation. The cause of Leo and Begoña's bad blood and the party/night appearance remain un-authored.
- Commits: dialogue `d07f6cae`; Production runtime `70dc83da`; Scene Lab `cd34ac29`; dialogue tests `92cee8ad`; documentation updates `ab919d8b`, `ac03c100`, `4f9a966b`.
- Validation and browser QA have not yet been run. Verify the complete sequence in both Production and Scene Lab, including Begoña's return, Leo's final dialogue, and Leo's departure. Confirm the daytime actor stays absent on revisit and that the flags survive the intended game save/load path.


## Begoña terrace request gated by Leo's conversation — 2 Jan 2027

- Juan can no longer TALK to Begoña inside Cervecería 101 to trigger the terrace order/service sequence before first completing Leo's request on the exterior terrace.
- The Begoña TALK handler now checks `flags.leoTerraceOrderRequested` before starting her walk outside. If the flag is not set, Juan receives a short in-character response and Begoña stays behind the bar.
- The flag is set by the final choice in Leo's request dialogue, so the existing order flow remains available after that conversation. The generic Begoña terrace-order path is therefore no longer reachable prematurely.
- Runtime commit: `8baca3d4a8063e97b3e49d501d9566dc10169bd2`.
- Validation, deployment and browser QA remain pending. Test both cases: TALK to Begoña before speaking to Leo must not move her or change scenes; after completing Leo's request, TALK to Begoña must retain the existing terrace-service sequence. Check Production and Scene Lab parity.


## Leo aftermath is tied specifically to Begoña leaving after the unpaid Leo order — 2 Jan 2027

- Leo's party/tonight aftermath must not be triggered merely because Juan stands up from the terrace table or Begoña returns to the bar for another reason.
- The shared `returnBegonaToBar()` helper now accepts an optional completion callback and no longer starts Leo's aftermath itself.
- The Leo-specific order completion path passes `finishLeoTerraceVisit` only when `flags.leoTerraceOrderRequested` is set. Therefore, after Begoña delivers the unpaid-order punchline and walks away from the terrace, Leo's aftermath starts when her return route completes. Juan standing up independently does not trigger it.
- Runtime commit: `9ca5ddaaa16ef675389a8d48238dfd807a431199`.
- Validation, deployment and browser QA remain pending. Test the exact sequence: complete Leo's request, ask Begoña to come out, reach the no-money punchline, close it, watch Begoña walk away, then confirm Leo delivers the aftermath. Also test that standing up without this unpaid Leo-order departure does not trigger the party dialogue. Check Production and Scene Lab parity.


## Scooter journey preserves the full visible NPC cast — 2 Jan 2027

- User reported that Leo disappears when Juan mounts the scooter. Root cause in `js/scene/patinete-game-runtime.js`: the full-screen scooter animation preserved only Reyes as a special-case NPC, so all other scene actors were omitted while the ride layer covered the game scene.
- Replaced the Reyes-only handling with a general visible-NPC snapshot for the source scene and destination scene. Every enabled actor with an idle sprite is considered; actors currently hidden/departed are excluded, and visible actors retain their live position and facing while the scooter overlay is active. The same renderer now draws the full preserved cast during boarding, mounted selection, departure and destination arrival.
- Runtime source commit: `3d1b0c6feaa0281dfc32d966991f72f8d82b1093`.
- Static source checks confirmed the all-actor source snapshot, hidden-actor exclusion, all-actor destination preload and multi-NPC render loop, with no remaining Reyes-only/single-NPC fields.
- Still required: deploy the updated game runtime and browser-test scooter mounting in Cervecería 101 with Leo, plus other scenes with multiple NPCs. Confirm NPCs that have legitimately departed or are hidden remain absent, and confirm destination NPCs appear correctly during arrival. Production browser QA is not yet complete.


## Polaroid camera inventory icon scaled to match other items — 2 Jan 2027

- User compared the Polaroid camera inventory icon with the orange and reported the camera rendered much smaller despite occupying the same inventory slot.
- Root cause: the camera artwork has substantial internal whitespace, so the shared `object-fit:contain` rule made its visible object appear undersized. Added a camera-only visual scale of `1.65` to the inventory image. Slot geometry, other inventory icons and source artwork remain unchanged.
- Runtime UI commit: `e6a19017303cb2b0ba1f7d3533b7a3e393a4c378`.
- Deployment and browser visual QA pending. Check the camera against the orange at normal inventory size and ensure the camera remains fully visible without clipping.
