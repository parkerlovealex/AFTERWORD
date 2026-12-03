# AFTERWORD design system

This release ports the visual language of the supplied Journal Ghost theme into the existing Cloudflare Worker application. It borrows the theme's editorial hierarchy and homepage composition, not its Ghost templates, runtime, or remote asset assumptions.

## Visual direction

- **Style:** Minimal editorial / Swiss-inspired publishing layout, with a long-form reading column and a compact editorial sidebar.
- **Palette:** Light mode uses paper white `#FCFBF9`, white `#FFFFFF`, ink `#191716`, body text `#302C29`, muted text `#625B56`, hairline border `#E5E0DA`, and restrained burgundy `#782633`. Dark mode uses charcoal `#171615`, raised surfaces `#211F1D` / `#24211F`, soft ivory text `#F1ECE5`, muted rose accents and low-contrast rules.
- **Typography:** Georgia / Times for display headlines and story prose; the operating-system sans-serif stack for navigation, metadata, forms and controls. No remote font requests.
- **Composition:** Editorial lead story, generous whitespace, fine rules, a text-first latest-story feed, a small about/editorial sidebar and measured reading width. No decorative imagery, gradients, blur or heavy shadows.
- **Motion:** Small hover feedback only. Motion is disabled when `prefers-reduced-motion: reduce` is set.

The supplied UI/UX Pro Max search identified **Minimalism & Swiss Style** as a low-cost, low-complexity style with high contrast, whitespace and subtle hover states. Its typography search identified **Editorial Classic** (Cormorant Garamond / Libre Baskerville) as a literary publishing pairing. AFTERWORD deliberately uses local system serif fallbacks instead of downloading those fonts, prioritising the user's low-data requirement over exact font matching.

## Accessibility and responsive behavior

- Semantic header, navigation, main, aside, article and footer landmarks.
- Skip-to-content links, visible keyboard focus, labeled form fields and accessible seven-part reading progress.
- 44px minimum navigation and reader text-size controls; 46–48px primary actions and form controls.
- Responsive layout collapses the Journal-style two-column homepage into one column on narrow screens; navigation wraps instead of forcing horizontal page overflow.
- Story copy uses a readable measure, scalable type and content-driven height.
- Reader font-size controls persist locally without third-party scripts.
- Appearance defaults to `prefers-color-scheme`; a small inline controller provides System → Light → Dark selection and stores only the manual override in `localStorage` (`afterword-theme`). System mode continues to follow OS changes without a reload. The same control and preference apply to public pages, the seven-part reader, age gate and admin.
- `prefers-reduced-motion` is respected.

## Data and performance choices

- No image requests, remote font files, icon packages, CSS frameworks or frontend runtime bundles.
- Public pages use one versioned stylesheet (`/assets/site.css?v=4`) with a one-year immutable browser cache; the complete shared stylesheet measures **4.01 KiB gzip** (17.1 KB raw).
- The shared theme controller is inline in the page head and measures **0.70 KiB gzip** when compressed alone. The theme control adds no network request.
- Story pages keep reader CSS inline and use the same small theme controller alongside the existing reader-size control; no font or JavaScript asset is downloaded.
- Ads and sponsored smartlinks retain their existing placement IDs and disclosure copy. Their third-party payloads are separate from the first-party page budget and are not included in these core asset measurements.
- Story-page edge-cache keys include UI release version `v=4` so a deployment does not keep serving the previous reader shell.

## Backend and migration safety

- Worker route structure, D1 schema, D1 binding, KV binding, admin authentication, publishing tools, age gate, sponsored redirect tracking, and all seven reader parts remain in place.
- Cloudflare's existing resource identifiers (`velvet`, `velvet-db`, `VELVET_CONFIG`) intentionally remain unchanged. AFTERWORD is the public-facing brand, not a new Worker or database migration.
- Default site name and tagline are updated in the seed data. No schema migration is required.

## Maintenance rules

1. Keep the public reading experience text-first; do not add hero photography, video, remote font loading or a frontend framework without revisiting the data budget.
2. Use the semantic CSS variables defined at the top of `SITE_CSS` and `READER_CSS`.
3. Keep third-party ad code clearly disclosed and treat its network payload separately from the core site.
4. Keep System as the default appearance; verify System, Light and Dark on homepage, reader, age gate and admin after UI edits.
5. Re-run `node --check src/public.js`, `node --check src/worker.js`, `node --check src/admin.js` and `node --check src/lib.js` after UI edits.
