# ZIP Update Manager (additive)

- The ZIP manager is served at /__updates and its API is isolated under /__updates/api/.
- The existing /__admin page and API remain unchanged.
- Existing Character Lab and Scene Lab files and routes are untouched.
- The Worker retains its existing routing and character asset upload support; ZIP KV overrides are checked first only for matching /assets/* paths.
- Only images inside assets/ are accepted. PNG, GIF, JPG/JPEG, WebP; 25 MiB per file, 100 MiB expanded per ZIP, 100 files.
- This remains a preview branch. Verify Cloudflare Workers Builds before merge; main and production are not changed.
