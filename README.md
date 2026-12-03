# AFTERWORD

**Some stories never really end.** AFTERWORD is a premium, typography-led fiction journal for adults (18+), with a Journal-inspired editorial presentation and a lightweight, seven-part reading experience.

## Product and architecture

- Every story is exactly **7 parts**; the reader remains server-rendered with inline critical CSS, system fonts and minimal JavaScript.
- The publishing and monetisation model is preserved: 41 story ad slots, a capped session interstitial, 3 placement-locked sponsored smartlink buttons (parts 1/6/7), plus sponsored **Meet People** and **Call Me** sections. Every placement remains editable from the built-in admin panel.
- Cloudflare only: one Worker (public site, `/go/` tracked redirects and admin), D1 as the source of truth, and KV as the cache-version mirror.
- No story photography, remote fonts, CSS framework or frontend runtime bundle is required by the core site.
- Light/dark appearance follows the operating-system preference by default; a compact control cycles System → Light → Dark, with manual choice saved locally across public, reader and admin pages.
- Advertising remains disclosed. The system does not use click hijacking, auto-clicks, disguised ads, fake profiles or availability claims.

## Design direction

The uploaded Journal Ghost theme was used as a visual reference for its editorial hierarchy, spacious story feed, restrained navigation, typography-led feature story and sidebar structure. Its Ghost runtime and assets were not copied into the application. AFTERWORD remains on the existing Worker/D1/KV stack.

See `DESIGN_SYSTEM.md` for the paper-white/dark palette, typography, accessibility and low-data decisions, and `BRAND_GUIDELINES.md` for the AFTERWORD identity.

## Deployment compatibility

The public brand is AFTERWORD. The existing Cloudflare resource identifiers remain `velvet` (Worker), `velvet-db` (D1) and `VELVET_CONFIG` (KV) so a deployment continues to target the current backend rather than creating replacement resources. Do not rename these in `wrangler.template.toml` unless you intentionally plan a Cloudflare resource migration.

To deploy, add `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` as repository secrets, then run the **deploy** workflow or `bash scripts/deploy.sh` with those environment variables set.

## Local checks

```sh
node --check src/public.js
node --check src/worker.js
node --check src/admin.js
python3 scripts/gen-seed.py
python3 scripts/seed-stories.py
```

The seed generators write their output relative to this repository, so they also work after extracting the ZIP into a different directory.

## Appearance and first-party transfer sizes

- The public stylesheet, including shared theme tokens and controls, measures **4.01 KiB gzip** (17.1 KB raw) at gzip level 9.
- The theme controller is inline in each HTML page and measures **0.70 KiB gzip** when compressed alone. It adds no separate network request.
- The seven-part reader keeps its critical CSS and controls inline; it also receives the same theme preference without loading an additional asset.
- The stylesheet URL is versioned as `/assets/site.css?v=4` and cached for one year, so repeat visits do not need to download it again unless the UI version changes.
- These first-party measurements exclude story text, optional advertising code and third-party network payloads.
