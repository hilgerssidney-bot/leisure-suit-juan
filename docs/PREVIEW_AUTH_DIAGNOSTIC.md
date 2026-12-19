# Fresh Upload Manager Preview Diagnostic

Date: 2026-12-19

This branch exists only to trigger a fresh Cloudflare Workers Builds Preview for the Upload Manager.

Purpose:
- Verify whether a newly created branch preview receives the configured Preview Base secret `ASSET_ADMIN_PASSWORD`.
- Verify that its `ASSET_STORE` binding resolves to the isolated preview KV namespace.
- Keep all testing isolated from Production.

No application code or Production configuration is changed by this diagnostic marker.

Acceptance checks:
1. Cloudflare reports a Preview URL for this branch.
2. `/__updates` serves the Upload Manager.
3. Authentication succeeds using the password configured in Preview Base, without disclosing it.
4. The Upload Manager inventory reads from the preview KV namespace.

Current blocker carried forward: existing preview login returns `Unauthorized`; the active preview's secret injection has not been verified.
