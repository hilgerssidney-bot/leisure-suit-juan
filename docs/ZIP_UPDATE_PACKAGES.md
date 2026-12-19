# ZIP update package implementation

## Status — 2026-12-19

- User approved a manual ZIP workflow: assistant prepares one ZIP; user uploads it once on the Cloudflare admin page; Cloudflare processes only files included in that ZIP.
- Implemented on branch feature/zip-update-packages-current for review. Production main has not been changed or deployed.
- admin.html provides ZIP inspection and upload. The browser validates archive paths, supported image types, expanded sizes and CRC32 before sending one multipart request.
- worker.js validates each uploaded path and image signature, limits each KV value to 25 MiB, expanded package to 100 MiB and package to 100 files. It stages prior values and attempts rollback if a KV write fails.
- KV asset overrides now take precedence over static files for supported assets/* image paths; unlisted files remain unchanged. The admin list displays stored overrides.
- Supported package layout: retain repository paths inside the ZIP, e.g. assets/juan-walk.gif. Only PNG, GIF, JPG, JPEG and WebP are accepted.
- This is an asset-update mechanism, not a full-site source-code deployment mechanism. HTML/JS/Worker changes remain GitHub commits and Workers Builds deployments. GitHub remains the source history; ZIP asset overrides live in Cloudflare KV.
- Next: verify a Cloudflare Workers Builds preview for this branch and confirm no Vercel deployment is used, test with a harmless disposable PNG in KV, verify overwrite precedence and rollback behaviour, then merge only after successful checks. Do not claim production-ready or visually approved before those checks.
