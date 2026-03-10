# Fix: Asset pages render at inconsistent sizes across formats

**Overall Progress:** `100%`

Addresses [issues/043-landscape-pages-inconsistent-size.md](../../issues/043-landscape-pages-inconsistent-size.md)

## TLDR
All page container classes in `design-system.js` use `min-height` instead of fixed `height`, letting pages shrink or grow to fit their content. This causes pages in the same deck to render at different aspect ratios. Fix by switching to `height` on all 8 format-specific classes.

## Critical Decisions
- **`height` not `min-height`** — pages must be exactly 297mm (portrait) or 167mm (landscape), never more or less
- **No changes to `compose.js` or `pdf-puppeteer.js`** — the `.page` base class already has `overflow: hidden` (line 270), and Puppeteer already sets explicit dimensions with `preferCSSPageSize: true`. The only problem is the CSS.
- **Both formats fixed together** — portrait has the same `min-height` pattern and will exhibit the same bug with tall content

## Tasks

- [x] 🟩 **Step 1: Change `min-height` to `height` on all format-specific page classes in `design-system.js`**
  - [x] 🟩 `.page--portrait` (line 276): `min-height: 297mm` → `height: 297mm`
  - [x] 🟩 `.page--landscape` (line 282): `min-height: 167mm` → `height: 167mm`
  - [x] 🟩 `.cover--portrait` (line 312): `min-height: 297mm` → `height: 297mm`
  - [x] 🟩 `.cover--landscape` (line 313): `min-height: 167mm` → `height: 167mm`
  - [x] 🟩 `.content-page--portrait` (line 503): `min-height: 297mm` → `height: 297mm`
  - [x] 🟩 `.content-page--landscape` (line 504): `min-height: 167mm` → `height: 167mm`
  - [x] 🟩 `.back-page--portrait` (line 1282): `min-height: 297mm` → `height: 297mm`
  - [x] 🟩 `.back-page--landscape` (line 1283): `min-height: 167mm` → `height: 167mm`

- [x] 🟩 **Step 2: Verify fix by regenerating SJB kickoff deck and checking all pages are uniform 297×167mm**
  - [x] 🟩 Generated SJB kickoff deck — 7 landscape pages, all using fixed `height: 167mm`. CSS contains zero `min-height` references.
