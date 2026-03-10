# Changelog

## Unreleased

### Security
- **RBAC deny-by-default** (051-1): unmapped routes now return 403 instead of passing through. All API routes (assets, ingest, intake, inputs, deployments, feedback) added to `routeMap` with per-role scoping in `endpointAccess`
- **Path traversal prevention** (051-2): `isSafeId()` on all `:id`, `:slug`, `:section` params; `isSafeFilename()` on all `:filename` params; `startsWith(safeBase)` guards on all registry-derived file paths (html, pdf, regenerate, approve, delete); upload `destPath` validated against client dir
- **Auth defaults to view_only** (051-3): silent login now authenticates as `view_only` (was `ds`). AccessGate upgrades to `ds` on correct access code via new `loginAs()`. Component tree fixed: `AuthProvider` wraps `AccessGate` (was reversed)
- **Removed /generated static serving** (051-4): generated assets no longer served via `express.static`; all access through `/api/assets/:id/html` and `/api/assets/:id/pdf` routes (public, with path-traversal guards)
- **postMessage cross-origin** (051-4, revised 047): iframe bridge script uses `'*'` for postMessage target — required for cross-port dev setup (API 3001, frontend 8080). Content is non-sensitive page-nav commands only
- **Scoped preview tokens** (051-5): new `GET /api/assets/:id/preview-token` returns a 15-minute, asset-specific JWT. RBAC allows preview tokens only for `asset_html`/`asset_pdf`. Frontend fetches preview token for iframe src instead of session token

### Fixed
- **Asset previews broken after hardening** (047): Three cascading issues. (1) RBAC `resolveEndpointKey()` relied on `req.route.path` which is undefined at app-level middleware — all parameterized routes (assets, inputs, knowledge sections) silently returned 403. Fixed by pre-compiling `routeMap` patterns into regexes matched against `req.path`. (2) Asset HTML/PDF endpoints restored as public routes — they serve generated content with path-traversal guards, not sensitive data. (3) iframe bridge script used `window.location.origin` for postMessage, which blocks cross-origin communication between API (3001) and frontend dev server (8080). Changed to `'*'`.
- **Pages empty until refresh** (048): Auth token race — AuthProvider's auto-login as `view_only` overwrote AccessGate's `ds` token, causing 403s on restricted endpoints. Removed auto-login from AuthProvider; AccessGate now handles all auth. Added `roleRef` so 401 retry re-authenticates with the current role instead of defaulting to `view_only`.
- **Hooks-after-return violations** (051-6): moved `useMemo` calls above conditional loading returns in `Playbook.tsx` (5 hooks) and `Knowledge.tsx` (1 hook). Prevents React rules-of-hooks violations when loading state changes.
- **key={i} anti-pattern** (051-7): replaced index-based keys with content-derived keys across 25+ list renders in Overview, SignalFeed, Playbook, ExampleBox, and all 7 knowledge section components. Skeleton placeholders left as-is.
- **Client slug mismatch** (051-8): `four_creeks` → `4creeks` across Deployments.tsx, Playbook.tsx, and fallbacks.ts (20+ occurrences). Backend uses `4creeks` (derived from `# 4Creeks` title via `toSlug()`); frontend now matches.
- **Lint errors eliminated** (051-9): 43 errors → 0. Replaced all `any` types with proper interfaces (`PlaybookResponse`, `DeploymentPatternRaw`, `ResolutionPatternRaw`) and `Record<string, unknown>` across 12+ knowledge/section files. Fixed empty interfaces in shadcn command.tsx and textarea.tsx. Fixed unquoted `4creeks` numeric keys in fallbacks.ts.
- **Dual property names resolved** (051-12): removed 8 duplicate properties from `client.ts` types — `commStyle`, `type`, `structuredCapability`, standalone `rationale`/`risks`, `name`/`items` on phases, `phase`/`adoption` on deployment state. API parser updated: `parsePhaseHeading` outputs `phase` (was `name`), phase bullet items output as `features` (was `items`). All component fallback patterns (`x || y`) replaced with canonical-only access.

### Changed
- **Single source: API_BASE** (051-10): new `frontend/src/config/api.ts` exports `API_BASE`. Replaced 3 local definitions in AuthContext.tsx, Inputs.tsx, Assets.tsx.
- **Single source: KNOWN_CLIENTS** (051-11): new `api/config/clients.js` exports `KNOWN_CLIENTS`, `clientSlugs`, `validSlugs`. Replaced local definition in `api/parsers/inputs.js`; `server.js` inherits via re-export.
- **Fallback data canonical names** (051-12): `commStyle` → `communicationStyle` in `data/clients.ts` (16 occurrences)
- **Environment-aware logger** (051-13): new `api/lib/logger.js` thin wrapper (`info`, `warn`, `error`). `info` silent in production; `warn` and `error` always print. Replaced all `console.log/warn/error` in `server.js` and `middleware/audit.js`.
- **CORS tightened** (051-14): production without `ALLOWED_ORIGINS` env var now defaults to `origin: false` (deny all). Dev keeps localhost:8080/5173 fallback.
- **General rate limiter** (051-14): 100 req/min on all `/api/*` routes. Existing `aiLimiter` (5 req/min) unchanged on AI endpoints.
- **Stub commands marked** (051-15): all 11 stub command `.md` files now include explicit stub warning as first instruction line. Commands: advance-phase, approve-asset, assign-feature, create-brief, discard-asset, generate-asset, generate-brief, mark-ready, regenerate-asset, reprioritize, update-plan-status.
- **Auth demo fallback commented** (051-15): added clarifying comment on `JWT_SECRET` demo fallback in `auth.js`

### Changed
- **Structured AI research moved to data/** — `private/structured_ai/` → `data/structured_ai/`. Publicly sourced research (product, team, clients, competitors, screenshots) is now visible to git, the API, and the frontend. `private/` retains only personal/strategic context.

### Added
- **Auto-compound on issue resolution** (049-D): `PATCH /api/ingest/issue` endpoint — updates an issue's status in the client markdown file. When status is "Resolved" with a `resolution` field, auto-appends a candidate pattern to `resolution_patterns.md` under the matching category section. Pattern includes Source, Type (Do), Root cause, Resolution, and Confidence (Low — single instance). File watcher picks up the change → cache refreshes → frontend shows new pattern on next poll.
- **PlaybookCallout component** (049-C): reusable `PlaybookCallout.tsx` card that surfaces relevant playbook patterns in client tabs. Compact one-liner with expand toggle. Integrated into `ClientIssuesTab` (matched by client name or issue category) and `ClientDeploymentPlanTab` ("Playbook Insights" section matched by client name or `appliesWhen`).
- **Onsite setup commands** (047): Two new slash commands in `.claude/commands/setup/`. `/setup:ingest` — paste any data (product docs, transcripts, meeting notes), classifies and routes to `data/knowledge/` or `data/inputs/{client}/`. `/setup:go-live` — paste real client data, maps to client file sections, replaces simulated content while leaving untouched sections as-is.

### Changed
- **Playbook page redesign** (049-B): Stripped Metrics Benchmarks and Method Registry sections. Pattern cards now show Origin (client + issue ID + date), Learning, Do/Don't Do (green check / red X), and Confidence badge. Deployment + resolution patterns merged into single list grouped by category. Superman blue (`--playbook` CSS var) for card accents and page identity. Summary stat bar at top.
- **Playbook data: Type field + CSS** (049-A): Added `Type: Do/Don't` to every pattern in `deployment_playbook.md` and `resolution_patterns.md`. Parser extracts `type` into pattern objects. Superman blue CSS variables and `.badge-playbook`, `.playbook-callout-positive/negative` classes added.
- **Knowledge panel detail polish** (050): Brain icon sidebar accordion now single-open (only one section expands at a time). Building codes show `governs` text (e.g. "Electrical installations in buildings"). QA/QC workflows show first-sentence value statement + vertical dot-line process flow. AEC domain shows first 2-3 type names instead of "n types". Deployment questions show truncated first question instead of "n questions".
- **Knowledge section rebuild** (048): Replaced generic `parseKnowledgeFile()` with 4 dedicated parsers (`parseProduct`, `parseBuildingCodes`, `parseWorkflows`, `parseDomain`) that extract domain-specific data shapes matching frontend section renderers. Building codes now parse fullName/issuedBy/governs/severity/worked examples from H3 subsections. Workflows parse 6 inspection types with process flow steps, instruments, defects. Domain parses 3 categories (firm type, geography, digital maturity) + 2 insights. Stakeholder personas expanded from 8 to 11 (added Developer, QS, split PM/Contractor) with icons, oneLiner, successCriteria, frictionPoints. Deployment questions enriched with id/name/icon. Landing grid changed to 3x2 with larger icons (h-14). KnowledgePanel getItems() and MiniPreview updated for new shapes.
- **Overview visual hierarchy** (046): Muted sage green (`--sage-glance` CSS var) on "This Week" and "Today" boxes. Contextual Lucide icons next to every list item (rotating priority icons, Bell for notifications, Clock3 for recent changes). Bigger titles (`text-sm font-bold` headings, `text-base font-bold` section headings, `text-3xl` stat values). Brain/Sun icon overlap fixed via `pt-12 md:pt-14` on Layout content wrapper.
- **Signal Feed global** (046): Extracted from Overview into standalone `SignalFeed.tsx` component rendered in `Layout.tsx` — now visible on every page. Popup styled with 75% opacity sage green + backdrop blur.
- **Overview page declutter** (045): Stripped to compact widget-based landing page. Removed header, Pricing Overview, Risks & Mitigations, inline Signal Feed. Week at a Glance split into two boxes (priorities + today/code-box style). Stat cards compacted. Deployment Pipeline merged with Active Deployments into single card (dots on top, trimmed 5-column table below). Priority Queue truncated to name + urgency + one-liner. Feature Adoption slimmed (bars only, no client dots). Signal Feed moved to floating popup button (bottom-right). All sections styled as widget cards.

### Fixed
- **Asset regenerate cache-busting** (044): Regenerating a draft now actually updates the preview. Added `Cache-Control: no-store` on HTML endpoint, cache-busting `?_t=` timestamp on iframe src, and `updatedAt` in regenerate API response.

### Added
- **Client landing page charts** (039): two recharts visualizations above client cards on `/clients` — horizontal bar chart of contract values (colored by health) and line chart of 6-month adoption growth per client (simulated demo data)
- **Risk register "Date Logged" column** (039): new first column in risk register tables; `dateLogged` field added to `DeploymentRisk` type; dates added to all 5 client markdown risk tables; `parseTable` auto-maps the header — no API parser changes needed
- **DS-OS slash commands** (040): 19 CLI commands in `.claude/commands/dsos/` — every frontend write action now has a CLI equivalent. 8 fully written (`add-client`, `log-issue`, `add-interaction`, `capture-signal`, `flag-risk`, `intake`, `intake-push`, `translate`), 11 stubs for later. Commands write directly to markdown files; chokidar picks up changes and frontend updates automatically.
- **`/dsos:add-client`** (040): CLI-only command to create new client files with full 10-section template. No frontend equivalent.

### Changed
- **Client cards compact** (039): `/clients` cards shrunk — `p-5` → `p-4`, font sizes reduced, metrics row uses inline `justify-between` per metric (label left, value right, all mono); grid gap tightened
- **Overview tab reordered** (039): section order changed to Next Action → KPI Indicators → Intervention Triggers → Info Cards → Quick Metrics (KPIs and triggers moved above profile/commercial cards)
- **Deployment State uses InfoCard** (039): replaced custom JSX with shared `InfoCard` component; all info cards now have `min-h-[200px]` for grid alignment
- **KV component simplified** (039): removed conditional stacking (was at 45 chars); always inline `justify-between` with `text-xs` sizing
- **Phase timeline visual** (039): deployment plan phases changed from `grid grid-cols-3` cards to vertical timeline with icon rail, connecting bars, and status coloring (green/amber/grey)
- **Constraint Map Solutions Audit** (039): refactored to use `border-b` header pattern matching User Map and Product Match sections; sub-labels use `uppercase tracking-wider` styling
- **Client markdown shortened** (039): Success Criteria condensed to ~40-char phrases; Features Live changed to count + short list format (e.g. "3 features — 2D checks, code compliance, standards enforcement")
- **Profile fields trimmed** (039): "Founded" and "Date Created" removed from Overview tab Profile card
- **Intake commands renamed** (040): `/intake` → `/dsos:intake`, `/intake-push` → `/dsos:intake-push`, `/intake:create-translation` → `/dsos:translate`. Old `intake/` folder removed.
- **CLAUDE.md command table updated** (040): Intake workflow section replaced with DS-OS Operations table listing all 19 commands with status (Full/Stub)

### Security
- **Rate limiting on AI endpoints** (038-C): `express-rate-limit` added; 5 req/min cap on `/api/inputs/:client/analyse`, `/api/inputs/:client/translations`, `/api/inputs/:client/translations/:filename/polish`, `/api/assets/generate`
- **Anthropic client timeout** (038-C): 30s timeout on all Claude API calls prevents hung requests
- **CORS restricted** (038-C): default origin allowlist changed from `true` (allow all) to `localhost:8080` + `localhost:5173`; override via `ALLOWED_ORIGINS` env var
- **Error response sanitization** (038-C): `details: err.message` hidden in production (`NODE_ENV=production`); still visible in dev for debugging
- **Startup env var warnings** (038-C): missing `ANTHROPIC_API_KEY` or `LINEAR_API_KEY` logged at startup instead of failing silently

### Changed
- **React error boundary** (038-D): `ErrorBoundary` class component wraps `<BrowserRouter>` in `App.tsx`; catches unhandled render errors and shows "Something went wrong" + Reload button instead of a white screen
- **useEffect dependency fixes** (038-D): 3 `fetchData`/`fetchItems` functions in `Inputs.tsx` wrapped in `useCallback` with `[apiFetch]` deps, eslint-disable comments removed; `Assets.tsx` viewingAsset sync converted to ref pattern to avoid infinite loop; `carousel.tsx` cleanup now removes `reInit` listener
- **Sidebar feedback uses apiPost** (038-D): `AppSidebar.tsx` replaced raw `fetch` + `VITE_API_URL` with `apiPost` from auth context (standardizes on `VITE_API_BASE`)
- **Polling jitter** (038-D): `useApiData.ts` refetch interval now includes 0–5s random jitter (30–35s window) to avoid thundering herd on page load
- **File watcher narrowed** (038-D): `api/server.js` chokidar inputs glob changed from `data/inputs/**` (all files) to `data/inputs/**/*.{md,txt}` (text only); prevents spurious reloads from binary files
- **Async writes in route handlers** (038-C): all `writeFileSync`/`appendFileSync` in ingest, upload, capture, brief, translation, and analysis routes converted to `await fs.promises.writeFile`/`appendFile`
- **Asset visual system: re-seeded with new visuals** (PLAN-034, Group C): `seed-demo-assets.js` updated to pass `colorMode`/`density` opts to all template builders (defaults: black + light); all 5 demo assets regenerated with the overhauled design system
- **Asset templates: density-aware rewrite** (PLAN-034, Group B): all 5 template files rewritten with `colorMode`/`density` support; light density uses ITAMA-style split layouts (big statement left, chevron points right); dense uses top-down hierarchy (cards, grids, tables); real subtitles throughout (no filler); one idea per page
  - `kickoff-deck.js` — landscape; 5 pages: The Challenge (quote or split), The Problem (split or metric grid), Structured AI (split or solution cards), Deployment Plan (phases), Next Steps (numbered or 2×2 grid)
  - `progress-report.js` — portrait; data-forward cover; 3 pages: Executive Summary (status bar + bullets), Key Metrics (metric grid + progress bars), Findings & Actions (issues + risks tables)
  - `feature-walkthrough.js` — landscape; 5 pages: What This Is (split or KV), Why It Matters (split or metric grid), How It Works (step list), What It Checks (table), Getting Started (next steps)
  - `investor-update.js` — portrait; data-forward cover; 4 pages: TL;DR (metrics + bullets), Portfolio Snapshot (table), Feature Coverage (table), Risks (table)
  - `weekly-brief.js` — portrait; 4 styles: A Dashboard (metric grid, priority table, feature matrix, risks), B Narrative (per-client callouts + patterns), C Action (action items + schedule), D Full (A+B+C combined)
- **Asset visual system: 4-mode overhaul** (PLAN-034, Group A): `design-system.js`, `compose.js`, `blocks.js` rewritten to support color (black/white) × density (light/dense) modes
  - `design-system.js` — `[data-color="black"|"white"]` selectors set `--bg`, `--text`, `--text-muted`, `--border`, `--border-subtle`; `[data-density="light"]` enables `.split`/`.point`/`.page-label`/`.page-rule` styles; `[data-density="dense"]` enables `.section-label`/`.section-title`/`.section-subtitle`/`.page-header` styles; dotted backgrounds removed; `.cover__title` → weight 700 + `white-space: nowrap` + `.green` sage coloring per color mode; `.metric-card__value` → 40px; new `.metric-card--red`, `.split` grid, `.solution-card` (icon layout), `.phase-card--active`, `.next-step-grid`/`.next-step-card`
  - `compose.js` — `colorMode` + `density` config params flow through all builders; entire document wrapped in `<div data-color data-density>`; covers centered (not bottom-aligned); logo selected per color mode (`brand-logo-icon-dark.png` for black, `brand-logo-structured.png` for white); badge shown only in dense mode; `cover__line` removed; footer pinned via `position: absolute; bottom`; back cover renders uppercased brand name
  - `blocks.js` — new block types: `split` (statement + chevron points), `chevron-points` (standalone vertical list), `next-steps-grid` (2×2 cards); updated: `solution-card` (green checkmark icon + content layout), `phase-card` (`active` flag + `desc` field), `metric-grid` (`alert: true` → `.metric-card--red`); `prose`/`bullets` capped at 13px + 600px max-width via CSS; `quote` density-aware (sage left-border in light, sage top/bottom in dense)
- **Sidebar nav reordered with section grouping** (034): nav items grouped into three sections — Overview (standalone), Workflow (Inputs → Deployments → Assets), Reference (Clients → Playbook → Knowledge); section labels visible on expanded sidebar, subtle dividers on collapsed
- **Inputs: "New Signal" button moved** (035): relocated from page header to sit next to "Compare" in the capture tab content row; passed via `onNewSignal` prop to `AllClientsView`

### Fixed
- **Asset pages: fixed dimensions** (043): all 8 format-specific page classes in `design-system.js` changed from `min-height` to `height` — pages now render at exactly 297mm (portrait) or 167mm (landscape) instead of shrinking/growing with content; `.page` already has `overflow: hidden` so overflowing content clips
- **Duplicate drafts purged from registry**: `asset-registry.json` cleaned — 11 duplicate drafts removed (kept newest per type+client+feature), 16 orphaned generated files deleted
- **console.error → toast.error** (038-D): `ClientIssuesTab` and `ClientInteractionsTab` now show user-visible toast on failure instead of silent console errors
- **TypeScript any casts removed** (038-D): `Overview.tsx` no longer uses `(data as any)` — `totalContractValue` and `featureAdoptionRates` properly typed via fallback; `c.percent` → `c.adoption` to match data shape; `(d: any)` in Pricing Overview removed by adding `renewalDate`/`expansionPotential` to `FALLBACK_OVERVIEW`
- **Keyboard accessibility on Overview** (038-D): pipeline rows, deployment table rows, and risk panel items now have `role="button"`, `tabIndex={0}`, and `onKeyDown` handlers for Enter/Space activation
- **Regenerate no longer crashes other assets** (036): null guard in `generateAssetContent()` catches missing client/feature data before it reaches `composeAssetHtml()`; regenerate route backs up existing HTML to `.bak` before overwrite and only updates registry after successful write; generate route pre-computes `htmlPath` and includes it in initial `addEntry()` call (no orphaned registry entries)
- **Asset preview: scale + center complete** (033): pages now fully visible and centered in the preview iframe; each `.page` wrapped in a `.page-frame` flex container (`justify-content:center; align-items:center; 100vw x 100vh`); `transform-origin` changed from `top left` to `center center`; scale recalculates on page change (was stale before); non-paged content also wrapped and centered; fixes clipping on Kickoff Decks, Progress Reports, and Feature Walkthroughs
- **Asset preview: no-scroll + page arrows** (031): iframe preview in DraftViewer no longer scrolls; `scrolling="no"` + `overflow: hidden` on iframe element; arrow navigation always visible (even single-page); cross-origin `postMessage` bridge replaces `contentDocument` access (was silently failing due to different ports)
- **Asset preview: scale-to-fit** (032): page content now scales down to fit the iframe viewport; bridge script calculates `transform: scale()` ratio from natural page size vs viewport; recalculates on resize; both paged and non-paged content supported

### Added
- **Asset format options in generate modal** (037): users can now pick Layout (Default / Landscape / Portrait) and Mode (Dark Dense / Light Clean) when generating assets; two toggle button groups in step 2 of the wizard; `format`, `colorMode`, `density` flow from frontend → API → template builder → compose; stored in registry so regeneration preserves the original choice; `registry.js` `addEntry()` now persists `colorMode` and `density` fields
- **Feedback button → Linear** (034): bug icon in sidebar footer opens a simple text field dialog; submits via `POST /api/feedback` which creates a Linear issue in the "DS-OS Requests" project; supports ⌘+Enter to send; toast confirmation on success/error
- **General Signals + Quick Capture** (PLAN-033, Groups A–B): non-client signal capture and frontend quick-entry
  - `data/inputs/general/` — new input folder for cross-client signals, conference insights, industry observations, field notes
  - `general` added to `KNOWN_CLIENTS` in `api/parsers/inputs.js` — propagates to all upload, translation, and analyse endpoints; `GET /api/inputs` returns General as a client card
  - `POST /api/inputs/capture` — new endpoint for quick signal capture from the frontend; accepts `{ description, type?, discipline?, client? }` (client defaults to `"general"`); generates `YYYY-MM-DD-slugified-desc.md` file; runs same heuristic metadata extraction and summary regeneration as file upload
  - "New Signal" button in Inputs page header — opens a capture modal with description (textarea), type, discipline, and client selectors; defaults to General / note; on submit triggers data refetch and navigates to client input list
  - General / Field Notes card on Inputs page with amber `Lightbulb` icon to distinguish from client cards
- **Intake → Deployments Bridge** (PLAN-033, Group C): intake-push now writes action plans to client markdown and they surface on the Deployments Board
  - `/intake-push` command gains Step 7 — after generating briefs and Linear docs, writes `### Action Plan` blocks to client markdown files for any `product-gap` or `config-fix` items; general (non-client) signals write to `data/general_action_plans.md`
  - `api/parsers/deployments.js` — new `parseGeneralActionPlans()` reads `data/general_action_plans.md` using same heading regex as client parser; merges into `actionPlans` array in `buildDeploymentsResponse()`
  - Deployments page `ActionPlansSection` — action plans with `**Source:** Intake` in body show violet "From Intake" badge (Sparkles icon); general action plans (`clientSlug === "general"`) show amber "General" badge instead of client name
- **Part 3: Assets — Generator Engine** (PLAN-032, Group A): foundation layer for the new asset generation system; all output is self-contained HTML matching the approved branding design system
  - `api/generators/pdf-puppeteer.js` — HTML→PDF via headless Chromium; `htmlToPdf(htmlString, outputPath, format)` supports portrait A4 (210×297mm) and landscape 16:9 (297×167mm); shared browser instance reused across calls; `closeBrowser()` for graceful shutdown
  - `api/generators/design-system.js` — `getDesignSystemCss()` returns complete CSS extracted from `branding/01-visual-system.html` + cover variants from `02-client-kickoff-deck.html` and `03-progress-report.html`; includes `:root` vars, both page formats, standard + data-forward cover styles, all component classes, print media query
  - `api/generators/blocks.js` — `renderBlock(block)` + `renderBlocks(blocks)` for 19 block types: `metric-grid` (2/3/4 col), `table`, `kv`, `bullets`, `numbered`, `prose`, `callout` (default/dark), `quote`, `badge`, `step-list`, `timeline` (done/active/future dots), `progress-list`, `two-col` (equal/weighted), `chart-placeholder`, `pain-card`, `solution-card`, `phase-card`, `next-steps`, `status-bar`, `page-break`
  - `api/generators/compose.js` — `composeAssetHtml(config)` assembles full HTML documents; standard cover (bottom-aligned, sage badge — for decks) and data-forward cover (top logo + date, snapshot metrics bar — for reports); content pages with header/footer/section structure; back cover with centered logo + tagline; brand logos base64-embedded for fully self-contained output
  - `puppeteer` added to API dependencies
  - `branding/` directory with 3 HTML design prototypes (visual system reference, kickoff deck, progress report) + brand logos (icon dark, structured wordmark, banner)
- **Part 3: Assets — Data Providers & Content Templates** (PLAN-032, Group B): data extraction layer and content template layer that connect live client/deployment data to the generator engine
  - `api/generators/data-providers.js` — 5 data provider functions that pull structured data from `cache.clients` and `buildDeploymentsResponse()`:
    - `getKickoffDeckData(clientSlug, cache)` — profile, commercial, constraint map (pain points, user map, product match), deployment plan (phases, risks), stakeholders, champion quotes
    - `getProgressReportData(clientSlug, timeWindow, cache)` — deployment state, time-windowed issues/interactions (`last-2-weeks`/`last-month`/`last-quarter`), adoption by feature, risks, resolved issues count
    - `getFeatureWalkthroughData(featureId, clientSlug|null, cache)` — feature descriptions (one-liner, problem, how-it-works steps, checks table, disciplines) for all 7 features; client-specific variant adds pain points, user map, deployment status, relevant issues, phases
    - `getInvestorUpdateData(timeWindow, cache)` — cross-client rollup: portfolio metrics (active clients, total ACV, avg adoption, features live), client summaries sorted by priority, feature matrix, all risks, recent issues, champion quotes
    - `getWeeklyBriefData(style, cache)` — priority queue, feature matrix, per-client updates (health, score, open issues, days since contact), urgent/this-week action plans, health counts
  - `api/generators/templates/` directory — 5 content template modules, each exports a builder function that returns a config object for `composeAssetHtml()`:
    - `kickoff-deck.js` — `buildKickoffDeck(data, notes)` → landscape 16:9, standard cover; 5 content pages: The Challenge (champion quote + wedge use case), Cost of Status Quo (metric grid + pain cards), What Structured AI Does (solution cards + product match table), Deployment Plan (timeline + phase cards), Next Steps (4 numbered actions)
    - `progress-report.js` — `buildProgressReport(data, highlights, notes)` → portrait A4, data-forward cover with 4 snapshot metrics; 3 content pages: Executive Summary (status bar + narrative bullets + quote), Key Metrics & Feature Status (4 metric cards + adoption progress bars), Key Findings & Actions (issues table + risks table + next period callout)
    - `feature-walkthrough.js` — `buildFeatureWalkthrough(data, notes)` → landscape 16:9, standard cover; 5 content pages: What This Is (feature KV), Why It Matters (pain cards or industry metrics), How It Works (step list), What It Checks (checks table), Getting Started (next steps + optional client timeline); supports general and client-specific variants
    - `investor-update.js` — `buildInvestorUpdate(data, notes)` → portrait A4, data-forward cover; 4 content pages: TL;DR (metric grid + summary bullets), Portfolio Snapshot (5-client table), Feature Coverage Matrix (7-feature table + champion quote), Portfolio Risks (risks table + recent issues)
    - `weekly-brief.js` — `buildWeeklyBrief(data, style)` → portrait A4, data-forward cover; Style A Dashboard (3pp: health + priority queue, feature matrix, risks), Style B Narrative (2pp: per-client paragraphs, cross-client patterns), Style C Action (2pp: prioritized task list, check-in schedule), Style D Full (7pp: all three combined)
- **Part 3: Assets — Full content definitions** (025): defined page-by-page content structure, data sources, and 1-pager variants for all 5 asset types in `issues/025-part-3-assets-rebuild.md`
  - **Client Kickoff Deck** — 15-page client-facing spec: cover → challenge (quote) → cost of status quo → what we do → product demo → rollout → FDE model → metrics → pricing options (3 tiers) → value created → their team → FDE team → risks → proof points → next steps. 1-pager variant. Reference: Applus UK x ScopeAI deck structure
  - **Progress Report** — 6–8 page spec: data-forward cover → executive summary (Ron writes) → key metrics (with deltas) → highlights (Ron selects) → issues & resolutions → risks → next period → appendix. 1-pager variant. Creation flow: Ron picks client + time window + data points
  - **Feature Walkthrough** — 10–12 page spec with general vs client-specific variants: cover → what this is → why it matters → how it works → what it checks → what changes → what it catches → who it's for → standards → getting started → FAQ → roadmap. Covers all 7 features. 1-pager variant
  - **Investor / Advisory Update** — 8–10 page spec: data-forward cover → TL;DR → portfolio snapshot (5-client table) → wins → losses & challenges → feature coverage matrix → improvements → risks → metrics over time → next update. 1-pager variant. Tone: honest operator-level, not pitch deck
  - **Weekly Deployment Brief** — 4 style options (dropdown at generation): Dashboard (tables/metrics, 3–4pp), Narrative (memo-style, 3–4pp), Action-Oriented (task list, 2–3pp), Full (all combined, 5–7pp). Auto-generated, straight to PDF, no draft cycle
- **Part 3: Assets — API Layer** (PLAN-032, Group C): registry-backed asset management endpoints replacing old static markdown asset routes
  - `api/generators/registry.js` — CRUD helpers for `data/asset-registry.json`; `addEntry`, `updateEntry`, `getEntry`, `listEntries(filter)`, `removeEntry`; entries track id, type, clientSlug, featureId, format, status (draft/final), htmlPath, pdfPath, createdAt, feedback history, notes
  - `data/asset-registry.json` — flat JSON array storing metadata for all generated assets; replaces old `cache.assets` Map
  - `generated/assets/` directory — storage for generated HTML drafts and final PDFs
  - New API routes replacing old `/api/assets/:slug` pattern:
    - `POST /api/assets/generate` — accepts `{ type, clientSlug?, featureId?, timeWindow?, style?, notes? }`; validates per type; runs data provider → template → compose pipeline; writes HTML to `generated/assets/{id}.html`; returns `{ id, htmlUrl }`
    - `POST /api/assets/:id/regenerate` — accepts `{ feedback }`; appends to feedback history; re-runs generation with accumulated notes; overwrites HTML
    - `POST /api/assets/:id/approve` — converts draft HTML to PDF via Puppeteer; updates status to "final"; returns `{ id, pdfUrl }`
    - `GET /api/assets` — list all entries (filterable by type, clientSlug, status), newest first
    - `GET /api/assets/:id` — single registry entry
    - `GET /api/assets/:id/html` — serves HTML file for iframe preview
    - `GET /api/assets/:id/pdf` — serves PDF for download
    - `DELETE /api/assets/:id` — deletes HTML + PDF files and removes registry entry
    - `POST /api/assets/generate-brief` — shortcut for Weekly Deployment Brief: generate + approve in one call (straight to PDF, no draft cycle); accepts `{ style }` (A/B/C/D)
  - Deployments page: "Generate Weekly Brief" button now wired to `/api/assets/generate-brief`; style dropdown (Dashboard/Narrative/Action/Full); loading spinner during generation; PDF auto-downloads on success via `apiDownload`
- **Part 3: Assets — Frontend** (PLAN-032, Group D): complete Assets page rebuild with generation workflow, draft viewer, and asset library
  - `frontend/src/pages/Assets.tsx` — full rewrite replacing old 3-tab static asset browser with 2-tab layout:
    - **Generate tab**: suggested assets banner (heuristic: surfaces missing kickoff decks, progress reports for at-risk clients, walkthroughs for upcoming features); "New Asset" button opens 2-step creation wizard dialog (step 1: pick type from 5 cards, step 2: type-specific fields); active drafts area showing all in-progress drafts as cards with type badge, scope name, date, revision count
    - **New Asset Wizard**: Client Kickoff Deck (client dropdown + notes), Progress Report (client + time window + notes), Feature Walkthrough (feature dropdown + audience general/client-specific + notes), Investor Update (time window + notes), Weekly Brief (style A/B/C/D — generates straight to final PDF via `/api/assets/generate-brief`)
    - **Draft Viewer**: 65%-width slide-over panel (right-aligned, backdrop click to close) with iframe loading HTML via `/api/assets/:id/html` (auth-exempt); page-by-page navigation (`< 1/7 >` arrows, one `.page` visible at a time); bottom controls: previous feedback history, "What should change?" textarea + Regenerate (POST `/api/assets/:id/regenerate`, auto-reloads iframe), "Approve & Generate PDF" (POST `/api/assets/:id/approve`), Discard (DELETE `/api/assets/:id`); final assets show PDF download + delete
    - **Library tab**: searchable table of all generated assets; columns: type (colour-coded badge), client/scope, date, status (draft/final badge); search filters by title, client, or type; collapsible rows show metadata (notes, feedback history, file paths, format, ID); inline PDF download and HTML view buttons for final assets
  - `frontend/src/contexts/AuthContext.tsx` — added `apiDelete` method: authenticated DELETE requests with same re-auth-on-401 pattern as `apiFetch`/`apiPost`; exposed on context as `apiDelete<T>(endpoint) → Promise<T | null>`
- **Action Plans with Completion Status** (PLAN-027): action plans generated from risk flagging are now visible as a persistent flat list in the Deployment Board tab with lifecycle management
  - `api/parsers/client.js` — `parseDeploymentPlan` now parses `### Action Plan` headings; supports new format (`Action Plan — {datetime} | Status: {status} | Deadline: {deadline}`) and backward-compat old format (`Action Plan — {date}`, defaults to status "Open", no deadline)
  - `api/parsers/deployments.js` — `buildDeploymentsResponse` flattens action plans cross-client, sorted newest-first; `actionPlans` added to response alongside `clients`, `features`, `priorityQueue`, `risks`
  - `POST /api/deployments/flag-risk` — Claude system prompt now requests `Suggested deadline: YYYY-MM-DD`; deadline extracted from response (falls back to today + 7 days); action plan heading format changed from `### Action Plan — {date}` to `### Action Plan — {datetime} | Status: Open | Deadline: {deadline}` where datetime is `YYYY-MM-DDTHH:mm`; deadline line stripped from body to avoid duplication
  - `POST /api/deployments/action-plans/status` — new endpoint; accepts `{ clientSlug, date, status }` where status is `Open`, `In Progress`, or `Completed`; finds the action plan heading in client markdown and replaces the status segment; returns `{ success, clientSlug, date, status }`; validates fields (400) and heading existence (404)
  - `ActionPlansSection` component in Deployments Board tab — rendered below risk register; section header with count badge; cards show client badge, date, clickable status badge (cycles Open → In Progress → Completed), deadline with urgency coloring (overdue = red, ≤3 days = amber), collapsible plan body; archive fold for completed plans (collapsed by default, green checkmark, non-clickable status)
  - `ActionPlan` interface + `actionPlans` field added to `DeploymentsData`; `FALLBACK_DEPLOYMENTS` updated with `actionPlans: []`
- **Part 3: Assets — Demo Assets** (PLAN-032, Group E): 5 pre-generated assets seeded into the Asset Library for first-load demo content
  - `api/seed-demo-assets.js` — standalone seed script; loads client cache, generates HTML via the full pipeline (data provider → template → compose), approves to PDF via Puppeteer; run with `cd api && node seed-demo-assets.js`
  - 5 demo assets generated and approved to final: Kickoff Deck (Syska Hennessy), Kickoff Deck (GPD Group), Feature Walkthrough (2D Drawing Checks), Feature Walkthrough (Specs Sync), Progress Report (Syska Hennessy)

### Fixed
- **Assets page: auth-blocked iframe previews** (030): HTML/PDF preview in DraftViewer returned 401 because iframes can't send Bearer tokens; added `PUBLIC_ROUTE_PATTERNS` in `api/middleware/auth.js` to exempt `/api/assets/:id/html` and `/api/assets/:id/pdf` from auth (locally-generated files, not sensitive); list/generate/approve endpoints still require auth
- **Assets page: button overlap with header icons** (030): moved "New Asset" button from page header into the tab bar row, right-aligned next to tabs
- **Assets page: tabs not full width** (030): Generate/Library tabs now `flex-1 text-center`, spanning the full content width
- **Assets page: full-screen overlay broken UX** (030): replaced `fixed inset-0` full-screen overlay with a 65%-width slide-over panel from the right (`border-l`, `shadow-xl`); clickable backdrop to close; controls stacked horizontally at bottom
- **Assets page: page navigation for previews** (030): DraftViewer now shows one page at a time with `< 1 / 7 >` navigation instead of scrolling; on iframe load, injects CSS to hide all `.page` elements except the active one; prev/next buttons swap visibility via `.active-page` class
- **Client slug mismatch in Assets page** (038, Group B): `CLIENTS` array in `Assets.tsx` used `syska_hennessy_group` and `auld_white_constructors` which didn't match `KNOWN_CLIENTS` in the API (`syska_hennessy`, `auld_white`); fixed all 3 occurrences (array + `SuggestedAssetsBanner` heuristic); without this fix, client-scoped asset generation and suggestions silently failed
- **Asset feedback type mismatch** (038, Group B): `AssetEntry.feedback` typed as `string[]` but API returns `Array<string | {text, at}>`; fixed type and all 2 render sites to handle object entries (`f.text`); removed dead IIFE after draft generation that made an unused POST to `/api/assets`
- **General action plans now read-only** (038, Group B): clicking status badge on general action plans no longer fires an API call (which would 404); shows `toast.info("General plans are read-only")` instead; badge loses `cursor-pointer` and hover styling for general plans
- **Stale console.log in server.js**: startup route listing still printed old asset routes (`/api/assets/:slug/generate`, `/api/assets/:slug/outputs`); updated to match new routes

### Removed
- **Old asset system** (PLAN-032, Group E): replaced by new generator engine + registry
  - Deleted `data/assets/` directory (13 markdown files: 5 client presentations, 7 feature briefs, 1 product demo)
  - Deleted `api/parsers/asset.js` (`loadAllAssets`, `buildAssetList`)
  - Deleted `api/generators/html.js`, `api/generators/pdf.js`, `api/generators/themes/` (structured.json, default.json)
  - Removed `cache.assets` Map, asset loading in `loadAllData()`, and asset file watcher from `server.js`

### Added (prior sessions)
- **Deployments page** (PLAN-030, Groups A–D): new `/deployments` page — Part 2 of DS-OS workflow ("What do we do about it?"); two-tab layout: Deployment Board (client-centric operations) and Feature Tracker (product-centric operations); 5 write-back actions that mutate markdown via POST routes
- `api/parsers/deployments.js` — reads all 5 client objects from cache, computes priority scores (weighted: blockers 30 > adoption gap 20 > renewal 15 > risks 10 > stale phase 5), extracts risk registers from client Risk Register tables, builds 7-feature × 5-client deployment matrix from Deployment State sections, generates per-client timelines with auto-generated action items
- `GET /api/deployments` — returns `{ clients, features, priorityQueue, risks }`; served from cache; auto-reloads via chokidar when client files change
- `POST /api/deployments/reprioritize` — writes `## Priority Override` section to client markdown; accepts `{ clientSlug, manualPriority?, reason }`
- `POST /api/deployments/flag-risk` — appends to client Risk Register table + calls Claude (`claude-sonnet-4-6`) to generate action plan with playbook pattern matching; accepts `{ clientSlug, description, severity }`
- `POST /api/deployments/advance-phase` — proof gate checks (adoption ≥ target + zero blockers); if eligible, generates Phase kickoff brief via Claude; accepts `{ clientSlug }`; returns `{ eligible, gaps, brief? }`
- `POST /api/deployments/assign-feature` — writes feature assignment to client deployment plan phase; accepts `{ featureId, clientSlug, targetPhase }`
- `POST /api/deployments/mark-ready` — updates feature status in `structured_product.md` to "Ready to pilot"; returns notification payload; accepts `{ featureId }`
- **Deployment Board tab** (Group B — Actions 1–3):
  - Priority queue: ranked client cards with score bar (stacked colour-weighted segments), factor pills, health dots, auto-generated action items (2–3 per client derived from state); "Override Priority" inline form (optional priority level + reason) → saves via `POST /api/deployments/reprioritize` → shows "Manual override" badge; data refreshes via `queryClient.invalidateQueries`
  - Risk register: table with severity badges (`SeverityBadge` component); per-row "Push to Slack" button (simulated — shows toast with target channel); "Flag New Risk" button opens inline form (client select, severity select, description) → calls `POST /api/deployments/flag-risk` → Claude generates action plan → result renders inline with "Push to Slack" button + channel badge
  - Phase transition: per-client "Advance Phase" button → opens `Dialog` modal; calls `POST /api/deployments/advance-phase`; proof gate UI shows success criteria with current vs target values (green check if met, red X if not); on success shows AI-generated kickoff brief with 3 push buttons: "Push to Slack" (channel badge), "Push to Linear" (Linear badge), "Export" (Part 3 placeholder toast)
  - `SlackBadge` component — Slack icon + channel name, reused across all push-to-Slack buttons
  - `LinearBadge` component — Linear icon + "Create issue" label, reused across all push-to-Linear buttons
  - Loading/generating states for all Claude-powered actions — `Loader2` spinner + "Generating..." text
- **Feature Tracker tab** (Group C — Actions 4–5):
  - Feature cards: 7 features with status badge, discipline tags (MEP/Structural/Architectural/Civil), deployment count, readiness assessment panel per feature (shows what's needed before piloting — e.g., "NCC code mapping for SJB", "Tolerance tuning for GPD structural models"); "Assign to Client" and "Mark Ready to Pilot" buttons
  - `AssignFeatureDialog` — client select + target phase select; compatibility gate checks discipline match (per `FEATURE_DISCIPLINES` and `CLIENT_DISCIPLINES` maps) and current deployment status; shows amber warning if incompatible; calls `POST /api/deployments/assign-feature`
  - `CellDetail` popover — clicking any cell in the deployment matrix shows feature + client status detail with phase info
  - "Mark Ready to Pilot" button per feature — calls `POST /api/deployments/mark-ready`; fires cross-tab notification
  - Cross-tab notification banner: when a feature is marked ready on the Feature Tracker tab, a notification slides in at the top of the Deployment Board tab: "[Feature] is now ready to pilot → Assign to a Client"; dismiss or click through to assign
  - Request queue: fetches `GET /api/inputs/translations`; filters for Feature-type items; table shows client, request text, date, and "Link to Feature" action per row (select dropdown to associate a request with a feature); sorted by date descending
- "Deployments" nav item in sidebar (`Rocket` icon from lucide, positioned after Clients and before Assets)
- `/deployments` route registered in `App.tsx`
- `FALLBACK_DEPLOYMENTS` in `fallbacks.ts` — realistic fallback data for all 5 clients, 7 features, priority queue, and risk register
- `cache.deployments` entry + `reloadDeployments()` in server.js; wired into `loadAllData()` and triggered on client file changes in `reloadFile()`
- **Deployments — Group D** (PLAN-030, Steps 9–11): UI polish, guide system, Part 3 placeholder
  - `ActionGuide` popover component — reusable "?" button using Radix Popover; accepts `actionKey`, renders numbered step-by-step guide (3–5 bullets); guide content defined for all 5 actions (Override Priority, Flag Risk, Advance Phase, Assign to Client, Mark Ready to Pilot); placed next to every action button on both tabs *(subsequently replaced by `TabGuide` in PLAN-031 Group B)*
  - "Generate Weekly Deployment Brief" button — top-right of page header; `FileDown` icon + label; toasts "Coming in Part 3 — Assets" on click; styled and positioned, non-functional; Part 3 note added to `CLAUDE.md`
  - Visual hierarchy pass — all 5 primary action buttons upgraded from `variant="outline"` to default (primary color); border-top spacing increased on action button rows; section headers, data panels, borders consistent with Inputs page design language
  - `SlackBadge` / `LinearBadge` components now used consistently everywhere — risk table push column, action plan display, and phase modal push buttons all use the shared badge components instead of inline SVGs; Linear push button added to action plan display (was Slack-only)
  - Loading/generating states unified — all Claude-powered actions (risk flagging, phase check, mark-ready) show `Loader2` spinner + "Generating..." text; same pattern as Inputs translation generation
  - Notification banner (cross-tab feature-ready event) and loading skeleton already present from Group C

### Changed
- **Deployments — PLAN-031, Group A** (layout fixes):
  - Tab bar: `px-4` fixed-width buttons → `flex-1 text-center py-3 font-mono uppercase tracking-widest` full-width tabs, matching Inputs layer tab pattern
  - Toolbar row: new `flex items-center gap-3` bar between tab bar and content; left: search input with `Search` icon (same styling as Inputs search); right: "Generate Weekly Deployment Brief" button (moved from page header, only shown on Deployment Board tab)
  - Search filtering: `searchQuery` state passed to both `DeploymentBoard` and `FeatureTracker`; Board filters priority queue by client name and risks by client name or risk text; Tracker filters features by name and request queue by client name or request text; all case-insensitive
- **Deployments — PLAN-031, Group B** (help icon consolidation):
  - All per-button `ActionGuide` "?" popovers removed (5 instances across both tabs)
  - `ActionGuide` component and `ACTION_GUIDES` constant removed
  - New `TabGuide` component — single "?" button per tab that opens a popover listing all actions for that tab (3 items each); `TAB_GUIDES` constant defines board actions (Override Priority, Flag Risk, Advance Phase) and tracker actions (Assign to Client, Mark Ready to Pilot, Link to Feature)
  - Board guide positioned top-right of Priority Queue header; Tracker guide positioned top-right of Features header
- **Deployments — PLAN-031, Group C** (score bar + priority queue):
  - `ScoreBar` now normalizes against a fixed max of 100 (was relative to total); a score of 20 fills 20% of the bar; visual cap at 100% if total exceeds 100; added `compact` prop for inline use (thinner bar, fixed `w-28`)
  - Priority queue defaults to compact mode — single row per client: rank, health dot, name, phase badge, inline compact score bar, top action item preview (hidden on small screens), icon-only action buttons (Override Priority, Advance Phase), expand chevron
  - Click any row to toggle expanded view: full score bar, factor pills, adoption + contract metadata, all action items, full action buttons, inline override form
  - "Expand all" / "Compact view" toggle button in section header; section-level toggle expands/collapses all rows; individual row expansion tracked independently via `Set<string>` state
- **Deployments — PLAN-031, Group D** (features as expandable table):
  - Feature cards grid (`grid-cols-1 md:grid-cols-2 lg:grid-cols-3`) replaced with a single-column table; collapsed row shows: Feature name, Status badge, Deployed count (e.g. "3/5" with "+N" in-progress indicator), Discipline tags, expand chevron
  - Click row to expand: readiness gaps (Sparkles icon + bullet list or green "Ready to pilot" indicator), per-client status row (inline `FeatureStatusBadge` per client), action buttons (Assign to Client, Mark Ready to Pilot with loading state)
  - Expanded feature IDs tracked via `Set<string>` state
- **Deployments — PLAN-031, Group E** (action plan persistence):
  - `POST /api/deployments/flag-risk` now persists the Claude-generated action plan to the client's markdown file; appended under the Risk Register section as `### Action Plan — {YYYY-MM-DD}\n{action plan text}`; frontend unchanged — `ActionPlanDisplay` still shows the plan inline, but dismissing it is safe because it's now persisted to disk

### Fixed
- **Sidebar logo**: now swaps between dark (`brand-logo-icon-dark.png`) and light (`brand-logo-structured.png`) variants based on active theme

### Changed
- **Sidebar profile**: "DS" initials → "RZ", display name → "Ron Zaum", removed "Deployment Strategist" role badge

### Removed
- **Intake nav item**: removed "Intake" entry from sidebar navigation; Intake functionality now accessed via the Inputs section; `/intake` route and API endpoints remain functional if accessed directly

### Changed
- **Access gate**: restyled from plain centered card to full-screen sage green background with dotted grid overlay; DS-OS wordmark + "Deployment Strategy Operating System" subtitle above a white card with shadow; tagline "Deployment runs through here."; same access code flow, visual upgrade only

### Changed
- **Client detail — tab count**: 7 tabs → 6; "Stakeholders" and "Champions" merged into a single "People" tab (`ClientPeopleTab.tsx`); tab order: Overview, Constraint Map, Deployment Plan, Issues, Interactions, People
- **Client detail — People tab**: unified stakeholder + champion view; stakeholder cards show name, role, priority badge (first word only), 5-segment trust bar (red ≤2, amber 3, green ≥4), single Communication field (`communicationStyle` preferred, falls back to `commStyle`), notes; champion cards use same structure with star icon and green "Champion" badge instead of priority; Playbook Contributions section retained at bottom if present; placeholder shown if both arrays empty
- **Client detail — Interactions**: timeline now grouped by month; each month group has a divider label ("March 2026") in `text-xs font-mono uppercase text-muted-foreground`; timeline line, icon nodes, and Add Interaction modal unchanged
- **Client detail — Overview**: "Next Action" pill added at top of tab — derived client-side from first in-progress or planned deployment phase; falls back to first open blocking issue title; only renders if a value is derivable; no new API field
- **Client detail — Overview**: duplicate "Adoption %" progress bar removed from Deployment State card; duplicate "Open Issues" KPI row removed from Lagging Indicators (already shown in Quick Metrics number tiles)
- **Client detail — Overview**: Intervention Triggers enriched with upcoming milestones from `deploymentPlan.phases` (status "planned" or "in-progress"); each becomes an "Upcoming" entry with phase timeline as action; all entries sorted past → upcoming; capped at 6; "Upcoming" badge uses `badge-phase1` colour
- **Client detail — InfoCard**: long values (> 45 chars) now render stacked (label above, value below) instead of inline `justify-between`; short values unchanged; no truncation — full text preserved in both layouts
- **Client detail — Deployment Plan**: PhaseTimeline Gantt chart removed; Phase Detail cards are the sole phase display

### Removed
- `ClientStakeholdersTab.tsx` — replaced by `ClientPeopleTab.tsx`
- `ClientChampionsTab.tsx` — replaced by `ClientPeopleTab.tsx`

### Changed
- **Inputs — page header**: `h1 "Inputs"` + subtitle "Raw document pipeline · five clients" added above the tab bar; removes duplicate heading that existed inside `AllClientsView`
- **Inputs — tab bar**: tabs now span full page width (`flex-1`) with taller hit area (`py-3`); labels uppercased + mono-spaced (`font-mono uppercase tracking-widest`); active state: `border-primary` underline; inactive: `text-muted-foreground`
- **Inputs — section dividers**: `TranslationsView` and `BriefView` sections switched from `space-y-10` to `divide-y divide-border` with `pb-8` / `pt-8` padding on each section
- **Signal Board**: per-item colored dot (`w-1.5 h-1.5 rounded-full`) replaces card-level border — Feature=`bg-emerald-400`, Bug=`bg-red-400`, Question=`bg-amber-400`; cards remain neutral; descriptor line "aggregated from all client translations" added under heading
- **Signal Board — scrollable columns**: each column list capped at `max-h-56 overflow-y-auto` so the board never pushes the rest of the page out of view
- **"+ Brief" button**: changed from ghost to `variant="outline"` with `text-primary border-primary/40 hover:bg-primary/5` — visually distinct without breaking layout; reverts to ghost + `text-muted-foreground` after item is added
- **Brief item detail**: opens as a slide-in `Sheet` from the right (`w-[520px] sm:w-[600px]`) instead of replacing the entire `BriefView`; list remains visible in background; `← Brief` back button removed (sheet X handles close)
- **Capture — client cards**: input count badge (`{client.inputCount} inputs`) removed from card header; client name is now the sole heading
- **Capture — search bar**: repositioned above the client summary panel (was below)
- **Capture — recent inputs panel**: "All-clients summary" (API-fetched markdown from `GET /api/inputs/_summary`) replaced with a client-side "Recent inputs" collapsible panel; derives 5 latest items from already-loaded `data.index` sorted by date desc; renders date, client, filename (with file-type icon), and type; no additional API call

### Fixed
- **Stale server prevention** (issue 024): `CLAUDE.md` now has an explicit "Dev Setup" section — always use `cd api && npm run dev` (`node --watch`), never `node server.js`; explains why (process loads code once, ignores subsequent file changes)
- Fixed misleading `Usage: node server.js` comment at top of `api/server.js`; now shows correct dev vs prod start commands

### Added
- **Analyse layer** (PLAN-026): Fourth tab in the Inputs section — full AEC analysis of raw input files with 3-axis tagging (discipline + intent + action), code references, failure mode analysis, and product coverage status
- `AnalyseView` component — rendered when `activeLayer === "analyse"`; three sections: Coverage Snapshot (4 stat boxes: Total Items / Product Gaps / Config Fixes / Already Covered), Items flat table with action-tag filter row (All / Product Gap / Config Fix / Already Covered / Other), and Unanalysed Files per-client cards (checkbox-selectable, "Run Analysis (N)" button); fetches `GET /api/inputs/analyse` + `GET /api/inputs/analyse/coverage` in parallel on mount
- `AnalyseItemSheet` component — right-side `Sheet` (same width as `BriefItemDetail`); shows 3-axis tag badges (`discipline · intent · action`), title, and four labelled fields: In Practice / Code & Standard / Typical Failure Mode / Product Coverage
- `AnalysisItem`, `AnalysisRow`, `AnalysisCoverageClient` interfaces added to `Inputs.tsx` types block; `activeLayer` union extended to include `"analyse"`; tab bar extended to four tabs
- `generateAnalysis()` helper in `server.js` — reads all four knowledge base files from `data/knowledge/` as context; calls `claude-sonnet-4-6` with AEC-expert system prompt; outputs full intake-style markdown (Source header + Summary counts + Items with 3-axis tags + four context blocks); `max_tokens: 8192`
- `GET /api/inputs/analyse` — cross-client list of all analyses with parsed items; responds `{ analyses: [{ client, clientName, filename, date, items }] }` newest-first; registered before `/:client` wildcard
- `GET /api/inputs/analyse/coverage` — per-client analysed/unanalysed file partitioning; reuses `parseTranslationSources()` Source:-scanning logic; responds `{ clients: [{ slug, name, unanalysed, analysed }] }`
- `POST /api/inputs/:client/analyse` — validates client + source files, reads text content (.md/.txt only), calls `generateAnalysis`, writes `{YYYY-MM-DD-HHmmss}-analysis.md` to `data/inputs/{client}/signals/`; responds `{ ok, filename, content }`
- `GET /api/inputs/:client/analyse` — per-client analysis list; responds `{ analyses: [{ filename, date, status }] }`
- `GET /api/inputs/:client/analyse/:filename` — raw content of one analysis file; 404 if not found
- `listClientAnalyses(clientSlug, inputsDir)` in `api/parsers/inputs.js` — reads `signals/*.md`, parses date from filename prefix, returns `[{ filename, date, status }]` sorted newest-first; mirrors `listClientTranslations`
- `readAnalysis(clientSlug, filename, inputsDir)` in `api/parsers/inputs.js` — safe basename validation + file read; mirrors `readTranslation`
- `parseAnalysisItems(content)` in `api/parsers/inputs.js` — parses `## Items` section; extracts `### Item N: {title}` blocks with `**Tags:**` (3-axis), `**In practice:**`, `**Code / standard:**`, `**Typical failure mode:**`, `**Product coverage:**`; returns typed array
- `parseAnalysisSummary(content)` in `api/parsers/inputs.js` — parses `## Summary` bullet block; returns `{ itemCount, alreadyCovered, productGap, configFix }`
- Pre-populated signal files: `data/inputs/syska_hennessy/signals/2026-03-09-120000-analysis.md` (15 MEP items, Source: `2026-01-14-syska-mep-checklist.md`) and `data/inputs/auld_white/signals/2026-03-09-120000-analysis.md` (15 coordination items, Source: `2026-02-03-aw-requirements.md`); converted from `data/signals/parsed/` with all tags, context blocks, and summary counts preserved
- **Brief layer — frontend** (PLAN-025, Group B): Layer 3 of the Inputs section fully wired in the frontend
- Top-level tab bar renamed: "Raw Inputs / Summaries" → `Capture`, "Translations" → `Translate`; `Brief` tab added as third option; `activeLayer` type updated to `"capture" | "translate" | "brief"` in `Inputs()`
- `BriefView` component — rendered when `activeLayer === "brief"`; fetches `GET /api/inputs/brief` on mount; **Open** section: table (Type | Description | Clients | Push to Linear) with per-row "Push to Linear" button calling `POST /api/inputs/brief/:id/push`, refetches list on success; **In Linear** section: same table, Action column shows clickable `LIN-xx` badge linking to `linearUrl` (plain text badge if `linearUrl` absent); clicking any row opens `BriefItemDetail`; type badge colours: Feature=blue, Bug=red, Ask=yellow
- `BriefItemDetail` component — full view of a single brief item; fetches `GET /api/inputs/brief/:id` on mount; header: `← Brief` back + Edit Notes + Push to Linear (or Open in Linear `LIN-xx ↗` link); body: type badge, title (h1), Clients/Sources/Created metadata, Description card, Ron's Notes card; Ron's Notes editable via inline textarea → `PUT /api/inputs/brief/:id` (raw fetch + JWT, same pattern as `TranslationDetail`); Push to Linear calls `POST /api/inputs/brief/:id/push`, updates local item state with returned `linearId`/`linearUrl`/`status` on success; toast messages for all actions
- "Add to Brief" button per item in Signal Board (`TranslationsView`): `addedToBrief: Set<string>` and `addingToBrief: Set<string>` state keyed by `${clientName}||${text}`; ghost button shows `+ Brief` → `Adding…` → `Added`; calls `POST /api/inputs/brief` with `{ type, text, clients, sources }`; disabled once added
- `BriefItem` interface added to `Inputs.tsx` types block: `id`, `filename`, `title`, `type`, `status`, `clients[]`, `sources[]`, `created`, `linearId`, `linearUrl`, `description`, `ronsNotes`
- **Brief layer — data + backend** (PLAN-025, Group A): Layer 3 of the Inputs section; Brief holds curated product items promoted from the Signal Board, each stored as a markdown file in `data/inputs/brief/`
- 6 simulated brief items pre-seeded in `data/inputs/brief/` — 3 `Status: New` (PDF export with QA overlay, Revit auto-sync, MEP clash false positives) and 3 `Status: In Linear` with fake Linear IDs (Revit version support timeline, SharePoint integration, SJB symbol false positives); each has `## Description` and `## Ron's Notes` sections
- `parseBriefItem(content)` in `api/parsers/inputs.js` — scans first 20 lines for `Type:`, `Status:`, `Clients:`, `Sources:`, `Created:`, `LinearId:`, `LinearUrl:`; extracts `# ` heading as `title`; extracts `## Description` and `## Ron's Notes` section bodies; returns typed object
- `listBriefItems(briefDir)` in `api/parsers/inputs.js` — reads all `.md` files from `BRIEF_DIR`, calls `parseBriefItem` on each, returns array sorted ascending by filename (001- < 002-)
- `BRIEF_DIR` constant (`INPUTS_DIR/brief`) in `server.js`
- `GET /api/inputs/brief` — lists all brief items; responds `{ items: [...] }`; auth-gated; registered before `/:client` wildcard
- `GET /api/inputs/brief/:id` — single item by ID (filename minus `.md`); 404 if not found; auth-gated
- `PUT /api/inputs/brief/:id` — updates Ron's Notes in place; finds `## Ron's Notes` marker, replaces everything after it; responds `{ id, ronsNotes }`; auth-gated
- `POST /api/inputs/brief` — creates new brief item from Signal Board promotion; body `{ type, text, clients, sources }`; derives next zero-padded ID from file count; generates slug from text; writes markdown file; responds `{ id, filename }`; auth-gated
- `POST /api/inputs/brief/:id/push` — pushes item to Linear via `issueCreate` GraphQL mutation using `LINEAR_API_KEY/TEAM_ID/PROJECT_ID/ASSIGNEE_ID`; on success writes `LinearId`, `LinearUrl`, `Status: In Linear` back to markdown file; responds `{ linearId, linearUrl }`; 502 on Linear API error; auth-gated
- **Inputs layer navigation** (PLAN-024, Group B): top-level "Raw Inputs / Summaries" / "Translations" tab bar added to the `Inputs` page root; switching tabs happens at page level, not inside per-client cards; existing `AllClientsView` / `PerClientView` / `ClientDetail` views are untouched
- `TranslationsView` component — rendered when "Translations" tab is active; three sections in order: Signal Board (all Items from all translations grouped into Feature / Bug / Question columns with client + date attribution), cross-client Translations table (Date | Client | File | Status, clickable to `TranslationDetail`), and Untranslated Files window (per-client cards with checkbox-selectable untranslated files, greyed translated files labelled "Translated", "Create Translation (N)" button per client group); fetches `GET /api/inputs/translations` and `GET /api/inputs/coverage` in parallel on mount; refreshes both after each creation; navigates into `TranslationDetail` on row click or after creation
- `ItemEntry`, `CrossClientTranslationRow`, `CoverageClient` interfaces added to `Inputs.tsx` types block
- **Cross-client translations + coverage API** (PLAN-024, Group A): two new auth-gated endpoints; `parseTranslationItems()` and `parseTranslationSources()` added to `api/parsers/inputs.js` and exported
- `GET /api/inputs/translations` — loops all five clients, reads every translation file fresh from disk, calls `parseTranslationItems()` to extract typed items; responds `{ translations: [{ filename, date, status, client, clientName, items }] }` sorted newest-first; registered before `/:client` wildcard to prevent slug collision
- `GET /api/inputs/coverage` — per-client translated/untranslated file lists; calls `buildClientInputsResponse()` for input filenames, `parseTranslationSources()` to accumulate covered filenames from all translations, partitions result; responds `{ clients: [{ slug, name, untranslated, translated }] }`
- `parseTranslationItems(content)` in `api/parsers/inputs.js` — finds `## Items` section; tracks current type from `**Feature**` / `**Bug**` / `**Question**` bold headers; collects `- ` bullets as `{ type, text }`; returns `[]` if section missing
- `parseTranslationSources(content)` in `api/parsers/inputs.js` — scans first 15 lines for `Source:` field; splits on `,`; returns trimmed filename array or `[]`
- **Translation layer — frontend + command** (issue 022, Group B): Translations tab added to per-client Inputs view; checkbox column on inputs table; "Create Translation (N)" button calls `POST /api/inputs/:client/translations`; auto-navigates to new translation on success; `TranslationsTab` lists all translations (date, filename, Draft/Reviewed badge); `TranslationDetail` renders view / edit (full-height textarea + Save/Cancel via PUT) / polish (Wand2 button → `POST /polish`) modes; `← Translations` back link; `/intake:create-translation` slash command wraps the same POST route via curl with guided prompts for client slug + file selection
- **Translation layer — backend** (issue 022, Group A): `@anthropic-ai/sdk` added to API; five `data/inputs/{client}/translations/` directories created; seed translation at `data/inputs/syska_hennessy/translations/2026-01-14-120000-translation.md` (Status: Reviewed)
- `listClientTranslations(clientSlug, inputsDir)` in `api/parsers/inputs.js` — reads `translations/` dir, parses date from filename prefix, scans first 10 lines for `Status:` field, returns `[{ filename, date, status }]` sorted newest-first
- `readTranslation(clientSlug, filename, inputsDir)` in `api/parsers/inputs.js` — safe basename validation (no path separators, must end in `.md`), returns content string or `null`
- `generateTranslation()` helper in `server.js` — calls `claude-sonnet-4-6` with product-expert system prompt; builds fixed doc structure (Summary / Items / Ron's Notes); `max_tokens: 1024`
- `polishTranslation()` helper in `server.js` — rewrites existing translation for clarity without changing section headings; same model and token limit
- `POST /api/inputs/:client/translations` — validates client + source files, reads text content (.md/.txt only, binary skipped), calls Claude, writes `{YYYY-MM-DD-HHmmss}-translation.md`; responds `{ ok, filename, content }`
- `GET /api/inputs/:client/translations` — lists all translations for a client; responds `{ translations: [{ filename, date, status }] }`
- `GET /api/inputs/:client/translations/:filename` — returns raw content of one translation; responds `{ filename, content }`
- `PUT /api/inputs/:client/translations/:filename` — saves edited content to disk; responds `{ ok: true }`
- `POST /api/inputs/:client/translations/:filename/polish` — calls Claude to rewrite existing file, overwrites on disk; responds `{ ok, content }`
- **Root inputs summary** (`data/inputs/_summary.md`): `buildAndWriteRootSummary()` regenerates an all-clients aggregate summary on server start and after each upload
- **Inputs section** (issue 016): new `data/inputs/` directory — per-client subdirs each with `_summary.md` (running top-level log) and individual raw input files; `index.md` master table (date, client, file, type, people, key points)
- `api/parsers/inputs.js` — parses `data/inputs/index.md` and client `_summary.md` files; exports `buildInputsResponse()` (all-clients), `buildClientInputsResponse()` (single client), `KNOWN_CLIENTS` map
- `POST /api/inputs/upload` — multipart file upload; saves to `data/inputs/{client}/`, runs heuristic metadata extraction (people from Attendees/Participants/From lines; key points from first 3 bullets or first 2 sentences), appends to index.md and client `_summary.md`; 50 MB cap via multer memory storage
- `GET /api/inputs` — all-clients index + summary cards from cache
- `GET /api/inputs/:client` — single-client summary + input table, read live from disk
- `GET /api/inputs/:client/:filename` — raw file content for text files; `{ binary: true }` response for PDF/DOCX/etc
- `frontend/src/pages/Inputs.tsx` — new Inputs page: all-clients grid, per-client drilldown with summary + input table, drag-and-drop upload zone with client selector modal
- **Search bar + scope toggle** (issue 021): cross-client search across `data.index`; "Summarised" scope matches filename/type/client/people/key-points; "Raw" scope matches filename/date/type/client only; results table rows are clickable (opens file viewer)
- **Compare mode** (issue 020): "Compare" button below header activates card-select mode (up to 3 clients); selected clients load their summaries via `GET /api/inputs/:client`; side-by-side summary panels rendered below grid; "Exit compare" resets state
- **Collapsible all-clients summary**: fetches `GET /api/inputs/_summary` on load; rendered as a collapsed accordion above the client grid; hidden in compare mode
- **File viewer modal**: clicking any row in the per-client inputs table fetches `GET /api/inputs/:client/:filename` and opens a Dialog with raw content; binary files show "preview not available" message
- "Inputs" nav link added to sidebar (`FolderInput` icon); `/inputs` route registered in `App.tsx`
- `frontend/src/data/fallbacks.ts` — `FALLBACK_INPUTS` added (`{ index: [], clients: [] }`)
- `multer` added to API dependencies (memoryStorage; routes control final write path after client validation)
- Chokidar watch extended to `data/inputs/**` (all file types, not just `.md`) to catch uploaded PDFs, DOCX, etc
- `cache.inputs` entry and `reloadInputs()` function in server.js; wired into `loadAllData()` and `reloadFile()` dispatch
- `/dev:jump_thread` command — generates a copy-paste handoff prompt inline so the user can continue a conversation in a new thread; asks "what do you want next?" then outputs a fenced prompt block with current task context; no files written
- `CLAUDE.md` — project context loaded automatically into every new Claude Code session; covers Structured AI background, Ron's positioning, system architecture, directory structure, command reference, and conventions
- `README.md` — project overview for human readers; covers the problem, three-layer architecture, frontend pages, API endpoints, command system, data model, tech stack, setup instructions, and simulated data disclaimer
- `.gitignore` — excludes `node_modules/`, `private/`, `frontend/dist/`, `api/logs/`, `data/outputs/`, `data/edit_requests/`, `.env` files
- `plans/todo/` and `plans/done/` directories — active plans live in `todo/`, move to `done/` automatically when all tasks are complete
- `/create-plan` now writes named plan files (`PLAN-{id}-{slug}.md`) instead of overwriting `PLAN.md`; ID derived from linked issue filename, or auto-numbered by scanning both plan folders
- `/execute` now resolves the plan file by name (if passed as argument) or prompts user to pick from `plans/todo/`; moves plan to `plans/done/` on full completion

### Fixed
- **"Create Translation" generation failed** (issue 023): root cause was a stale API server process (started before translation routes existed) + depleted Anthropic API key; fixed by restarting server and rotating `ANTHROPIC_API_KEY` in `api/.env` to a new key with active credits; translation generation now works end-to-end
- **Drag-and-drop enter/leave flickering**: `dragCountRef` counter tracks nested `dragenter`/`dragleave` events — visual feedback now only clears when cursor truly leaves the drop zone, not when entering a child element
- **Compare button overlap**: moved below header description text; was overlapping top-right brain/theme buttons at `absolute top-4 right-4`
- **Search results no-op clicks**: search result rows had no onClick handler; now calls `openFile(slug, row.file)` with slug resolved via `KNOWN_CLIENTS` reverse lookup
- **`.env.production` VITE_API_BASE**: was empty string; set to `http://localhost:3001` so production build API calls resolve correctly
- **apiFetch error distinction** (issue 015): non-2xx API responses now throw a typed `httpError` instead of returning null — `setConnected(true)` is preserved when the API is reachable but the endpoint fails (e.g. 503 cache-not-loaded); network failures still return null and set `setConnected(false)`
- `useApiData` now surfaces a non-null `error` string when the API is reachable but an endpoint returns an error; `retry: false` added to prevent react-query from swallowing the error on retries; callers receive `{ data, loading, error }` instead of `{ data, loading }`
- Cache loaders in `server.js` (`loadAllData`, `reloadFile`, `reloadIntake`, `reloadKnowledge`) now emit `console.warn` with specific missing file path when bailing early — previously silent

### Changed
- **ISSUE-002 rewritten**: "Client checklist parser" → "Client signal ingestion" — expanded scope from QA/QC checklists only to all client input types (meeting transcripts, conversations, workshop notes, deployment observations, feature explorations). Discipline-only tagging replaced with three candidate tagging approaches (intent-based, action-based, hybrid) pending decision. Added feedback loop concept — parsed signals retained across clients and deployments to surface patterns over time. 5 open questions logged for next exploration session.

---

## Initial Build

### Added

#### Data Layer (Group B)
- 5 AEC client profiles: Syska Hennessy, Auld & White, GPD Group, 4Creeks, SJB — each with 10 sections (profile, commercial, deployment state, constraint map, deployment plan, issue log, interaction history, stakeholder map, playbook contributions, champions)
- 3 playbook files: `deployment_playbook.md` (4 methods, 8 patterns, benchmarks), `resolution_patterns.md` (11 patterns across 4 categories), `client_type_definitions.md` (5 firm types, 4 disciplines, 6 geographies)
- 4 knowledge base files: `structured_product.md`, `building_codes.md`, `qaqc_workflows.md`, `aec_domain.md`
- 13 asset definition files: 7 feature briefs, 5 client presentations, 1 product demo — each with sales/internal/deployment output variants

#### API Layer (Group C)
- `api/parsers/asset.js` — new parser for asset definition markdown files; scans `data/assets/` tree, parses 3 asset types, supports 3 output types per asset
- `api/generators/html.js` — new self-contained HTML generator; inline CSS, responsive layout, print-friendly, Structured AI branded
- `api/generators/themes/structured.json` — brand theme config: sage green palette, RAG status colors (pass/fail/checking/na), brand metadata, layout constants
- 4 new API endpoints:
  - `GET /api/assets` — list all assets with metadata
  - `GET /api/assets/:slug` — single asset detail with all output types
  - `POST /api/assets/:slug/generate` — generate PDF or HTML for asset + output type
  - `GET /api/assets/:slug/outputs` — list previously generated files
- `computeTotalContractValue()` and `computeFeatureAdoptionRates()` in commercial parser
- `totalContractValue` and `featureAdoptionRates` in `/api/overview` response
- Static serving of `/generated/` directory for downloadable asset outputs
- Assets cache in server with file watcher on `data/assets/`

#### Foundation (Group A)
- Full project codebase forked from scope-dsos-demo (React/TypeScript frontend, Node/Express API)
- Structured AI brand assets: S icon, wordmark PNG, banner, OG image in `frontend/public/`
- `--checking` CSS variable and Tailwind `checking` color for QA/QC check states
- Sage green color palette (light + dark mode) across all CSS custom properties
- `render.yaml` configured for Structured AI DS-OS deployment

### Fixed
- **API serving wrong data**: Killed stale `scope-dsos-demo` server process; API now runs from correct project directory and returns Structured AI clients (Syska Hennessy, GPD Group, Auld & White, 4Creeks, SJB)
- **Product match column not rendering**: `scopeCapability` field on `ProductMatchEntry` renamed to `structuredCapability` to match API parser output; updated `ClientConstraintMapTab` references

### Changed

#### Frontend Naming Cleanup
- `ScopeProductSection.tsx` → `ProductSection.tsx`; component `ScopeProductSection` → `ProductSection`, interfaces `ScopeProductData` → `ProductData`, `ScopeProductSectionProps` → `ProductSectionProps`
- `SectionExpansion.tsx` import updated
- `scope-product` section ID replaced with `structured-product` in `SectionExpansion.tsx`, `SectionCard.tsx`, and `MiniPreview.tsx`
- `LOVABLE_PROMPT.md` schema example updated (`scopeCapability` → `structuredCapability`)

#### API Parsers (Group C)
- **Client parser** (`api/parsers/client.js`):
  - Added 10th section: Champions (table of internal advocates)
  - `adoptionByType` → `adoptionByFeature` (feature-level adoption tracking with flexible detail parsing)
  - `buildClientSummary()`: user parsing rewritten for AEC format (`"28 engineers (22 active), 4 QA leads (all active)"`), supports both `$` and `£` currency, sector extracted from `—` delimiter, adds `featuresLive` count
  - `parseCommercial()`: expansion potential supports `$`; adoption target regex broadened beyond "inspector adoption"
- **Playbook parser** (`api/parsers/playbook.js`):
  - `parseMetricsBenchmarks()` returns `{ main, onboardingTime, featureAdoption }` sub-tables instead of flat array
  - Removed `clientTypeInsights` from response (data now in `client_type_definitions.md`)
  - Flexible section heading matching (finds "Metrics Benchmarks" regardless of suffix)
- **Knowledge parser** (`api/parsers/knowledge.js`): complete rewrite
  - Parses 4 AEC domain files instead of 4 TIC files (structured_product, building_codes, qaqc_workflows, aec_domain)
  - Generic `parseKnowledgeFile()` → auto-detects tables, KV bullets, plain bullets, prose per subsection
  - Embeds 8 AEC stakeholder personas and 5 deployment conversation question categories
  - Returns 6 sections total (4 parsed + 2 embedded)
- **Commercial parser** (`api/parsers/commercial.js`):
  - `parseMoneyValue()` supports `$` in addition to `£`
  - `computePendingAdoption()` rewritten for AEC user format (comma-separated groups with active counts)
  - `computeUrgencyScore()` adds degrading issue scoring (+8 per issue) and feature adoption gap scoring (+5)
- **PDF generator** (`api/generators/pdf.js`): complete rewrite
  - Removed all inspection-specific sections (thickness survey, CUI, injection points, safety devices, FFS, declarations)
  - New Structured AI branded cover page: black background, sage green "S" logo mark, accent line
  - Generic content renderer handles KV, table, numbered, bullets, prose blocks
  - Page footers: "Structured" left, page numbers center, watermark right
- **Server** (`api/server.js`):
  - Knowledge loading updated: reads 4 new files (`structured_product.md`, `building_codes.md`, `qaqc_workflows.md`, `aec_domain.md`)
  - Overview response adds `totalContractValue`, `featureAdoptionRates`; `adoptionByType` signals → `adoptionByFeature` with 15% gap threshold
  - File watcher includes `data/assets/` directory
- **RBAC** (`api/config/roles.js`):
  - Template endpoint keys (`templates`, `template_detail`, `template_patterns`, `template_generate`, `template_output`, `core_blocks`, `core_blocks_write`) → asset endpoint keys (`assets`, `asset_detail`, `asset_generate`, `asset_outputs`)
  - `champions` added to FDE field visibility
  - Route map updated for new asset paths

#### Branding (Group A)
- **Branding**: All UI chrome rebranded from Scope to Structured AI
  - Sidebar: "S" icon + "STRUCTURED" wordmark + "DS-OS" subtitle
  - Page title, favicon, and OG meta tags → "Structured AI DS-OS"
  - Primary color: blue → sage green (`#B8CDB8`)
  - Secondary/accent/border colors carry subtle sage green tint
- **Navigation**: Restructured to Overview | Clients | Playbook | Knowledge
  - "Field Notes" → "Playbook" (route: `/playbook`)
  - "TIC Playbook" → "Knowledge Base"
  - Templates nav item and route removed

### Removed
- Template system entirely:
  - `frontend/src/pages/Templates.tsx` and template-specific components (`CoreBlockManager`, `PatternDetection`, `PatternGrid`, `TemplateRevenueContext`)
  - `api/parsers/template.js`
  - `api/generators/pptx.js` and `api/generators/sample-data/`
  - All `/api/templates/*` routes (list, patterns, core-blocks CRUD, generate, output, request-edit)
  - Linear integration for template edit requests
- `pptxgenjs` dependency from API
- Scope logo (`logo_scope.png`) and Scope-specific HTML presentation from `frontend/public/`
- All TIC/inspection domain knowledge (inspection types, regulatory standards, report anatomy)
- `PROCESS_STEP_EXAMPLES`, `STANDARD_EXAMPLES`, `REPORT_SECTION_EXAMPLES` embedded data from knowledge parser
- `buildTemplateRevenueContext()` from commercial parser
- `enrichTmlRow` import from PDF generator (was TIC-specific)
