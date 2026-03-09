# Changelog

## Unreleased

### Added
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
