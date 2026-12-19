# Dropbox ZIP import integration

Status: integrated on `production-first-integration`; Production credentials and live OAuth verification remain pending.

## Goal

Add Dropbox as a second input source to the central Upload Manager. The existing local ZIP and individual-file flows remain available and unchanged. Dropbox is a source for ZIP packages only; every selected package must pass through the same browser ZIP parser, production, path validation, explicit confirmation and existing batch apply endpoint.

## Fixed source folder

`/Leisure Suit Juan/Deliverables/`

Only ZIP files in this folder are listed. The manager must not recursively browse unrelated Dropbox folders or expose a general Dropbox file browser.

## Required Dropbox app configuration

Create a Dropbox API app with:

- OAuth 2 authorization-code flow.
- Offline access / refresh token.
- Scopes: `files.metadata.read` and `files.content.read`.
- Full Dropbox access is required to read the existing project folder path. Do not request write scopes.

The app key is a public identifier and may be configured as a Worker variable. The app secret must be a Worker secret and must never be committed or placed in frontend code.

## OAuth and token handling

- OAuth is initiated only after Upload Manager admin authentication.
- Use a cryptographically random, one-time OAuth state stored server-side with a short expiry.
- Callback validates and consumes the state before exchanging the authorization code.
- Request offline access and retain the refresh token server-side only.
- Encrypt any refresh token stored in KV using AES-GCM with a separate secret key. Prefer the account-level Cloudflare Secrets Store binding `DROPBOX_ENCRYPTION_KEY_STORE`; retain the legacy `DROPBOX_TOKEN_ENCRYPTION_KEY` Worker secret only as a compatibility fallback. Never return the refresh token or encryption key to the browser or log either value.
- Access tokens are short-lived and must be refreshed server-side.
- Dropbox API calls must be made by the Worker, not directly by browser code.

## Import flow

1. Admin authenticates to Upload Manager.
2. Admin selects **Dropbox verbinden** and completes Dropbox consent.
3. Manager lists ZIP files from the fixed Deliverables folder with filename, modified time and size.
4. Admin selects one ZIP.
5. Worker downloads that ZIP from Dropbox, with strict size and content-type limits.
6. Browser receives the ZIP bytes and passes them into the existing ZIP inspection routine.
7. Existing production shows the extracted paths and intended changes.
8. Admin explicitly confirms.
9. Existing `/__updates/api/batch` route applies only the productioned files.

Do not create a second ZIP parser, validation path or write path for Dropbox.

## Security and limits

- Require existing Upload Manager admin authentication for start, list and download operations.
- Validate OAuth state and enforce same-origin checks on state-changing requests.
- Restrict Dropbox list and download operations to the fixed folder and ZIP extensions.
- Never accept an arbitrary Dropbox path supplied by the browser. Resolve downloads from a server-returned, validated file identifier/path.
- Enforce a maximum compressed ZIP download size of 100 MiB, in addition to the existing expanded-file limits.
- Do not expose app secret, refresh token or access token to the browser.
- Do not use the production KV namespace for production OAuth token storage or upload tests.

## Acceptance checks

- OAuth state is single-use and expires.
- Missing or invalid credentials produce a clear setup error without breaking local uploads.
- Dropbox listing shows only ZIP files in the fixed folder.
- Downloaded ZIP is inspected by the exact same parser as a locally selected ZIP.
- Invalid ZIPs and unsafe paths are rejected before confirmation.
- Cancelled production causes no KV writes.
- Confirmed import uses the existing batch route and reports per-file results.
- Existing local ZIP, individual-file, legacy admin and static asset fallback tests continue to pass.

## Current dependency

The Dropbox app key and app secret have not yet been supplied/configured. The redirect URI must be registered against the stable deployed Worker URL after the OAuth callback route has been implemented and deployed. Do not register a temporary production deployment URL as a permanent redirect URI.


## Implementation checkpoint — 19 Dec 2026

Initial implementation is now present on branch `feature/dropbox-deliverables-import`:

- `dropbox-integration.js` implements server-side OAuth authorization-code flow with offline access, one-time 10-minute state, encrypted refresh-token storage (AES-GCM), token refresh, fixed-folder ZIP listing and ZIP download.
- `worker.js` routes the OAuth callback and authenticated Dropbox API operations.
- `update-manager.html` adds Dropbox connect/list/download controls. A selected Dropbox ZIP is passed to the existing `unzip()` inspection routine and existing production/apply flow. There is no separate extraction or write pipeline.
- The Worker checks Dropbox metadata and restricts downloads to ZIP files whose Dropbox path is under the fixed Deliverables folder. Download size is capped at 100 MiB.
- Automated tests were extended for missing-credential handling, status output and UI/route wiring.

Required Cloudflare Worker configuration (Production first, then Production only after approval):

- Plain Worker variable: `DROPBOX_APP_KEY`
- Worker secret: `DROPBOX_APP_SECRET`
- Worker secret: `DROPBOX_TOKEN_ENCRYPTION_KEY`, a base64-encoded random 32-byte key (generate with `openssl rand -base64 32`).

Dropbox app must have Full Dropbox access and only `files.metadata.read` plus `files.content.read` scopes. Register the exact redirect URI:
`https://<stable-worker-host>/__updates/api/dropbox/callback`.
Do not use a temporary branch-production host as the permanent redirect URI.

The Production app key and secret are configured well enough for the authorization-code exchange to complete: Dropbox redirected back to the Upload Manager after consent. The following `files/list_folder` call returned HTTP 401, so API authorization and ZIP listing remain unverified. Do not claim Dropbox import is complete until listing and download tests pass. No production deployment has been made.


## Production configuration refresh — 19 Dec 2026

After changing any Cloudflare Production Worker variable or secret, trigger a fresh branch Production deployment before retesting OAuth. The diagnostic deployment reports whether each required binding is present and whether the encryption key decodes to exactly 32 bytes. This refresh is Production-only; do not merge or deploy to Production as part of this check.


## Fresh Production rollout — 19 Dec 2026

A new Cloudflare Production deployment was requested after the Production secret configuration was refreshed. This deployment is intended to pick up the latest Production base secret values. Verify the runtime diagnostic reports `encryptionKeyDecodedBytes: 32` before attempting Dropbox OAuth. Never commit the encryption key itself.

## Cloudflare Secrets Store migration — 19 Dec 2026

The repeated Production Worker-secret mismatch is being bypassed without hardcoding the key or storing it alongside the encrypted token.

- Worker code now supports the account-level Secrets Store binding `DROPBOX_ENCRYPTION_KEY_STORE`, read asynchronously with `await binding.get()`.
- The existing per-Worker secret `DROPBOX_TOKEN_ENCRYPTION_KEY` remains as a compatibility fallback when the Secrets Store binding is absent. If the binding exists but cannot return a value, the code fails closed rather than silently using the legacy value.
- Runtime status reports only the source and decoded byte count, never the secret value.
- Production-only Wrangler configuration still needs the actual account Secrets Store ID and secret name. Add the binding under `productions.secrets_store_secrets`; do not add it to the production top-level configuration.
- Required next steps: create/choose the account Secrets Store, create the 32-byte key secret with Workers scope, provide its store ID, add the Production-only binding, run tests/Worker production, then verify the diagnostic reports 32 bytes from `secrets-store`.
- The user shared the key in chat. Treat it as exposed and rotate it after this Production migration is working. Do not copy it into GitHub, KV, logs or documentation.

## Dropbox Production 401 follow-up — 19 Dec 2026

- The fixed source folder `/Leisure Suit Juan/Deliverables` was independently confirmed to exist in the user's connected Dropbox account. The separate Worker app token still must be authorized for it.
- After the user registered the exact temporary Production callback URI, OAuth returned to the Upload Manager successfully. The next `files/list_folder` call returned 401.
- The Worker now explicitly requests only `files.metadata.read files.content.read` and safely surfaces Dropbox's sanitized `error_summary` / error tag and request ID for debugging. It never includes bearer tokens or secrets in the response.
- Verify the Dropbox app uses Full Dropbox content access plus the two read scopes above. Retry only after the newest Production has deployed; a 401 should not be retried repeatedly with an unchanged authorization.


## Stable branch Production callback

Cloudflare Workers Git integration provides a stable branch Production URL that always serves the latest deployment, alongside immutable deployment-specific URLs. The Dropbox callback is already derived from the request origin, so opening the manager on the stable branch Production host keeps the OAuth redirect URI stable without a production relay. `production_urls: true` is enabled in `wrangler.jsonc`. Confirm the exact generated branch hostname from Cloudflare before registering it. Do not use deployment-specific URLs as permanent Dropbox redirect URIs. Production remains unchanged.

## Preventing repeated Production app-key loss — 19 Dec 2026

Root cause identified in the deployment configuration: `DROPBOX_APP_KEY` is a Cloudflare dashboard Worker variable, while `wrangler.jsonc` did not declare `keep_vars`. Wrangler deployments can overwrite dashboard-managed variables when they are absent from Wrangler configuration.

- Added top-level `"keep_vars": true` to `wrangler.jsonc` so dashboard-managed Worker variables are retained by subsequent deployments.
- This setting does not create or populate `DROPBOX_APP_KEY`; the variable must already exist in the active Cloudflare Worker environment.
- After deployment, verify the live Dropbox status endpoint reports no missing `DROPBOX_APP_KEY`. Do not recreate OAuth credentials or refresh tokens as a response to this configuration symptom.
- If the variable is still absent, inspect the exact Cloudflare Worker/environment and confirm the key was added there; do not assume the variable can be recovered from GitHub Actions or the repository.
