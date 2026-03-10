# PLAN-032: Part 3 — Assets Rebuild

**Overall Progress:** `100%`
**Addresses:** `issues/025-part-3-assets-rebuild.md`

## TLDR

Rebuild the Assets page from a broken static-markdown generator into a real deliverable engine. 5 asset types (Client Kickoff Deck, Progress Report, Feature Walkthrough, Investor Update, Weekly Deployment Brief), pulling live data from client/deployment parsers, rendering with the approved branding design system, feedback-and-regenerate workflow, HTML→PDF via Puppeteer, and an Asset Library for all drafts/finals.

## Critical Decisions

- **Clean slate:** Delete old `data/assets/` structure (feature_briefs, client_presentations, product_demos) and old asset parser. Replace with new 5-type template system.
- **HTML-first generation:** Generator produces self-contained HTML using the approved design system CSS from `branding/01-visual-system.html`. No more old cover/content template.
- **Live data pull:** Assets pull from `cache.clients` and `buildDeploymentsResponse()` at generation time — not from static markdown files.
- **Feedback loop (not direct editing):** Ron views HTML draft → gives text feedback → regenerate → approve → PDF. No in-browser HTML editing.
- **Puppeteer for PDF:** Install Puppeteer. Load generated HTML → `page.pdf()` for pixel-perfect PDF matching the HTML draft. Replace PDFKit for asset generation.
- **Both page formats:** Portrait A4 (210mm × 297mm) for reports. Landscape 16:9 (297mm × 167mm) for decks. CSS handles both via `.page` dimensions.
- **Weekly Deployment Brief button:** Wired up on the Deployments page, generates straight to final PDF, appears in Asset Library.

## Tasks

### Group A — Generator Engine

- [x] 🟩 **Step 1: Install Puppeteer**
  - [x] 🟩 `cd api && npm install puppeteer` — add to API dependencies
  - [x] 🟩 Create `api/generators/pdf-puppeteer.js` — exports `htmlToPdf(htmlString, outputPath, format)` where format is `'portrait'` or `'landscape'`. Launches headless Chromium, loads HTML string, calls `page.pdf()` with correct dimensions (A4 for portrait, 297mm×167mm for landscape), saves to `outputPath`

- [x] 🟩 **Step 2: Build the design system CSS module**
  - [x] 🟩 Create `api/generators/design-system.js` — exports `getDesignSystemCss()` that returns the full CSS string extracted from `branding/01-visual-system.html` (all `:root` vars, page structure, cover, content-page, page-header, page-footer, section-label/title/divider, and all component styles)
  - [x] 🟩 Include both page format CSS: `.page--portrait { width: 210mm; min-height: 297mm; }` and `.page--landscape { width: 297mm; min-height: 167mm; }`
  - [x] 🟩 Include the Inter font import via Google Fonts link

- [x] 🟩 **Step 3: Build the HTML block renderer**
  - [x] 🟩 Create `api/generators/blocks.js` — exports `renderBlock(block)` that takes a block object `{ type, ...data }` and returns an HTML string using the design system CSS classes
  - [x] 🟩 Implement all block types from the issue spec, using the exact CSS classes from `branding/01-visual-system.html`:
    - `metric-grid` → `.metrics-grid` + `.metric-card` (supports 2/3/4 column via `--2col`/`--4col` modifier)
    - `table` → `.data-table` with thead/tbody
    - `kv` → `.kv-list` + `.kv-row`
    - `bullets` / `numbered` → `.content-list`
    - `prose` → `.body-text`
    - `callout` → `.callout` (variants: default, `--dark`)
    - `quote` → big quote with top/bottom black borders and attribution
    - `badge` → `.badge` with `.badge--pass/fail/warning/info/neutral`
    - `step-list` → `.step-list` + `.step-list__item`
    - `timeline` → `.timeline` + `.timeline__item` with dot states (`--done/--active/--future`)
    - `progress-list` → items with label, value, `.progress-bar` + `.progress-bar__fill`
    - `two-col` → `.two-col` (variant: `--weighted` for 2fr 1fr)
    - `chart-placeholder` → `.chart-placeholder`
    - `pain-card` → card with red/fail left-border
    - `solution-card` → card with sage left-border
    - `phase-card` → bordered card with phase number, timeline, title, bullet list
    - `next-steps` → numbered action items with big sage number, title, description
    - `status-bar` → horizontal bar with label + badge + description
    - `page-break` → `<div style="page-break-after: always;"></div>`

- [x] 🟩 **Step 4: Build the page composer**
  - [x] 🟩 Create `api/generators/compose.js` — exports `composeAssetHtml(config)` where config is `{ format, coverType, title, subtitle, meta, pages: [{ label, title, subtitle, blocks }] }`
  - [x] 🟩 Wraps everything in a self-contained HTML document: `<!DOCTYPE html>` + `<style>` (from design-system.js) + cover page + content pages + back cover
  - [x] 🟩 Cover variants: `standard` (black bg, left-aligned, for kickoff decks and feature walkthroughs) and `data-forward` (black bg, snapshot metrics bar at bottom, for progress reports, investor updates, deployment briefs) — use CSS from `branding/02-client-kickoff-deck.html` and `branding/03-progress-report.html`
  - [x] 🟩 Each content page rendered as `<div class="page page--{format}"><div class="content-page">` with page-header, section-label/title/subtitle/divider, blocks, page-footer
  - [x] 🟩 Logo embedding: read `branding/brand-logo-icon-dark.png` and `branding/brand-logo-structured.png`, base64-encode them, embed as `<img src="data:image/png;base64,...">` in covers and page headers so the HTML is fully self-contained
  - [x] 🟩 Back cover: centered logo, brand name, tagline

### Group B — Data Providers & Content Templates

- [x] 🟩 **Step 5: Build data provider layer**
  - [x] 🟩 Create `api/generators/data-providers.js` — functions that extract structured data from parsed client/deployment objects for each asset type
  - [x] 🟩 `getKickoffDeckData(clientSlug, cache)` — pulls from client profile, commercial, constraint map (user map, pain points), deployment plan (phases, method), deployment state (features live, adoption), stakeholder map, champions. Returns structured object with fields matching the 15-page content spec
  - [x] 🟩 `getProgressReportData(clientSlug, timeWindow, cache)` — pulls deployment state, issue log (filtered by time window), interaction history, risk register, adoption by feature. Returns structured object matching the 8-page content spec
  - [x] 🟩 `getFeatureWalkthroughData(featureId, clientSlug|null, cache)` — pulls from knowledge files (structured_product feature briefs), and if client-specific: client's constraint map, deployment state, issue log. Returns structured object matching the 12-page content spec
  - [x] 🟩 `getInvestorUpdateData(timeWindow, cache)` — cross-client rollup: all client summaries, feature matrix, risks, computed portfolio metrics from `buildDeploymentsResponse()`. Returns structured object matching the 10-page content spec
  - [x] 🟩 `getWeeklyBriefData(style, cache)` — pulls from `buildDeploymentsResponse()`: priority queue, feature matrix, risks, action plans, client timelines. Shapes data differently per style (A/B/C/D). Returns structured object matching the style specs

- [x] 🟩 **Step 6: Build content templates**
  - [x] 🟩 Create `api/generators/templates/` directory
  - [x] 🟩 `templates/kickoff-deck.js` — exports `buildKickoffDeck(data, notes)` → returns a `config` object (format: landscape, coverType: standard, pages array with blocks) for the 15-page spec. For demo: implement the 7-page subset (Cover, Challenge, Cost of Status Quo, What Structured AI Does, Deployment Plan, Next Steps, Back Cover)
  - [x] 🟩 `templates/progress-report.js` — exports `buildProgressReport(data, highlights, notes)` → returns config (format: portrait, coverType: data-forward, pages array). For demo: implement the 4-page subset (Cover, Exec Summary, Key Metrics + Feature Status, Key Findings & Actions)
  - [x] 🟩 `templates/feature-walkthrough.js` — exports `buildFeatureWalkthrough(data, notes)` → returns config (format: landscape, coverType: standard, pages array). For demo: implement 6-page subset (Cover, What This Is, Why It Matters, How It Works, What It Checks, Getting Started)
  - [x] 🟩 `templates/investor-update.js` — exports `buildInvestorUpdate(data, notes)` → returns config (format: portrait, coverType: data-forward, pages array). Implement 5-page subset (Cover, TL;DR, Portfolio Snapshot, Wins/Losses, Risks)
  - [x] 🟩 `templates/weekly-brief.js` — exports `buildWeeklyBrief(data, style)` → returns config (format: portrait, coverType: data-forward, pages array). Style A (Dashboard) as default implementation. Styles B/C/D follow same pattern with different page arrangements per issue spec

### Group C — API Layer

- [x] 🟩 **Step 7: New asset storage model**
  - [x] 🟩 Create `generated/assets/` directory (mkdir -p)
  - [x] 🟩 Create `data/asset-registry.json` — stores metadata for all generated assets: `[{ id, type, clientSlug, featureId, format, status ("draft"|"final"), htmlPath, pdfPath, createdAt, feedback, notes }]`. Starts as empty array `[]`
  - [x] 🟩 Create `api/generators/registry.js` — exports `loadRegistry()`, `saveRegistry(entries)`, `addEntry(entry)`, `updateEntry(id, updates)`, `getEntry(id)`, `listEntries(filter)`. Reads/writes `data/asset-registry.json`

- [x] 🟩 **Step 8: New API routes**
  - [x] 🟩 Delete old asset routes from `server.js` (lines 590-675: GET /api/assets, GET /api/assets/:slug, POST /api/assets/:slug/generate, GET /api/assets/:slug/outputs)
  - [x] 🟩 Delete old asset parser import and `cache.assets` references in server.js (parser import kept — will be fully removed in Step 13)
  - [x] 🟩 `POST /api/assets/generate` — body: `{ type, clientSlug?, featureId?, timeWindow?, style?, notes? }`. Validates params per type. Calls data provider → template → compose → write HTML to `generated/assets/{id}.html`. Adds registry entry with status "draft". Returns `{ id, htmlUrl }`
  - [x] 🟩 `POST /api/assets/:id/regenerate` — body: `{ feedback }`. Stores feedback on registry entry. Re-runs the same generation with feedback appended to notes. Overwrites HTML. Returns `{ id, htmlUrl }`
  - [x] 🟩 `POST /api/assets/:id/approve` — calls Puppeteer `htmlToPdf()` on the draft HTML. Saves PDF to `generated/assets/{id}.pdf`. Updates registry entry status to "final", adds pdfPath. Returns `{ id, pdfUrl }`
  - [x] 🟩 `GET /api/assets` — returns `listEntries()` from registry (all assets, newest first)
  - [x] 🟩 `GET /api/assets/:id` — returns single registry entry
  - [x] 🟩 `GET /api/assets/:id/html` — serves the generated HTML file (for preview in iframe)
  - [x] 🟩 `GET /api/assets/:id/pdf` — serves the generated PDF file (for download)
  - [x] 🟩 `DELETE /api/assets/:id` — deletes HTML + PDF files from `generated/assets/` and removes registry entry. For discarding drafts
  - [x] 🟩 Serve `generated/` as static files: `app.use('/generated', express.static(path.resolve(__dirname, '..', 'generated')))` (already existed)

- [x] 🟩 **Step 9: Weekly Deployment Brief button on Deployments page**
  - [x] 🟩 Add `POST /api/assets/generate-brief` route — shortcut that calls generate with `{ type: 'weekly-brief', style }` + immediately calls approve (straight to PDF, no draft cycle). Returns `{ id, pdfUrl }`
  - [x] 🟩 Wire button on Deployments frontend page (in `Deployments.tsx`) — "Generate Weekly Brief" button with style dropdown (Dashboard/Narrative/Action/Full). Calls the endpoint, shows download link on success

### Group D — Frontend

- [x] 🟩 **Step 10: Rebuild Assets.tsx — Generate tab**
  - [x] 🟩 Replace the entire current Assets.tsx with new 2-tab layout: **Generate** and **Library**
  - [x] 🟩 Generate tab top section: compact suggested assets banner (based on deployment state — e.g., "GPD Group has a blocking issue — consider a Progress Report") + "New Asset" button
  - [x] 🟩 "New Asset" button opens a creation modal/panel: step 1 — pick type (5 options as cards), step 2 — type-specific fields:
    - Kickoff Deck: pick client (dropdown), optional notes textarea
    - Progress Report: pick client, pick time window (dropdown: Last 2 weeks / Last month / Custom range), optional notes
    - Feature Walkthrough: pick feature (dropdown of 7 features), pick audience (General or specific client), optional notes
    - Investor Update: pick time window, optional notes
    - Weekly Brief: pick style (A/B/C/D dropdown), generate button (straight to final)
  - [x] 🟩 On generate: POST to `/api/assets/generate`, receive `id`, show draft in the active drafts area
  - [x] 🟩 Active drafts area: cards for each asset with status "draft". Each card shows: type badge, client/feature name, created date. Click opens the draft viewer

- [x] 🟩 **Step 11: Draft viewer and feedback flow**
  - [x] 🟩 Draft viewer: full-width panel (or modal) that loads the HTML draft in an iframe via `/api/assets/:id/html`
  - [x] 🟩 Below the iframe: feedback textarea ("What should change?") + "Regenerate" button → POST to `/api/assets/:id/regenerate` → reloads iframe with new HTML
  - [x] 🟩 "Approve" button → POST to `/api/assets/:id/approve` → shows success state with PDF download link
  - [x] 🟩 "Discard" option to remove draft (deletes files + registry entry)

- [x] 🟩 **Step 12: Library tab**
  - [x] 🟩 Database-style table of all generated assets from `GET /api/assets`
  - [x] 🟩 Columns: type (badge), client/scope, date, status (draft/final badge)
  - [x] 🟩 Searchable by title/client/type
  - [x] 🟩 Click row: if draft → opens draft viewer, if final → shows download link for PDF + option to view HTML
  - [x] 🟩 Collapsible rows to show metadata (notes, feedback history, file paths)

### Group E — Clean Up & Demo Assets

- [x] 🟩 **Step 13: Remove old asset system**
  - [x] 🟩 Delete `data/assets/` directory (all 13 old markdown files + subdirectories)
  - [x] 🟩 Delete `api/parsers/asset.js`
  - [x] 🟩 Delete old generators: `api/generators/html.js`, `api/generators/pdf.js`, `api/generators/themes/structured.json` (replaced by new system)
  - [x] 🟩 Remove `loadAllAssets` and `buildAssetList` imports from server.js
  - [x] 🟩 Remove `cache.assets` from the cache initialization and file watcher in server.js
  - [x] 🟩 Update `frontend/src/data/fallbacks.ts` if it references old asset types (confirmed: no old asset references present)

- [x] 🟩 **Step 14: Generate demo assets**
  - [x] 🟩 Generate via seed script (`api/seed-demo-assets.js`): 2 Client Kickoff Decks (Syska Hennessy, GPD Group)
  - [x] 🟩 Generate: 2 Feature Walkthroughs (2D Drawing Checks, Specs Sync)
  - [x] 🟩 Generate: 1 Progress Report (Syska Hennessy)
  - [x] 🟩 Approve all 5 to final PDF so the Library tab has content on first load
  - [x] 🟩 Verify: HTML drafts use full design system CSS (`:root` vars, Inter font, brand colors, page structure, component classes) — matches branding prototype quality

## Execution Groups

### Group A — Generator Engine (Steps 1-4)
Foundation. Puppeteer, design system CSS, block renderer, page composer. Everything else builds on this.

```
/dev:execute Group A — Generator Engine: Install Puppeteer, extract design system CSS module, build HTML block renderer for all 18+ block types, build page composer that wraps blocks into self-contained HTML documents with cover pages and page structure. Steps 1–4 in plans/todo/PLAN-032-assets-rebuild.md.
```

### Group B — Data Providers & Content Templates (Steps 5-6)
Functions that extract live data from client/deployment parsers and shape it into page configs per asset type.

```
/dev:execute Group B — Data Providers & Content Templates: Build data provider functions that pull from cache.clients and buildDeploymentsResponse() for each of the 5 asset types, and content template functions that convert that data into page configs (format, cover type, pages array with blocks). Steps 5–6 in plans/todo/PLAN-032-assets-rebuild.md.
```

### Group C — API Layer (Steps 7-9)
New routes, registry, storage, and the Weekly Brief button on Deployments page.

```
/dev:execute Group C — API Layer: Create asset registry (JSON file + CRUD helpers), replace old asset routes with new generate/regenerate/approve/list/serve endpoints, add Weekly Brief shortcut route, wire Generate Weekly Brief button on Deployments.tsx. Steps 7–9 in plans/todo/PLAN-032-assets-rebuild.md.
```

### Group D — Frontend (Steps 10-12)
Full Assets.tsx rebuild: Generate tab with creation wizard, draft viewer with feedback loop, Library tab.

```
/dev:execute Group D — Frontend: Rebuild Assets.tsx with 2-tab layout (Generate + Library). Generate tab: suggested assets banner, New Asset creation wizard per type, active drafts area. Draft viewer: iframe preview, feedback textarea + regenerate, approve + PDF download. Library tab: searchable table of all assets with status badges. Steps 10–12 in plans/todo/PLAN-032-assets-rebuild.md.
```

### Group E — Clean Up & Demo Assets (Steps 13-14)
Remove old system, generate 5 demo assets, verify visual quality.

```
/dev:execute Group E — Clean Up & Demo Assets: Delete old data/assets/ directory, old asset parser, old cache references. Generate 5 demo assets (2 kickoff decks, 2 feature walkthroughs, 1 progress report) and approve to final PDF. Verify HTML output matches branding prototype quality. Steps 13–14 in plans/todo/PLAN-032-assets-rebuild.md.
```
