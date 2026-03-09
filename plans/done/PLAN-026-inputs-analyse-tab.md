# PLAN-026 — Inputs Analyse Tab

**Overall Progress:** `100%`

---

## TLDR

Add a fourth "Analyse" tab to the Inputs page (alongside Capture / Translate / Brief). The tab runs a deep AEC analysis on raw input files via Claude — applying 3-axis tags (discipline + intent + action), building code references, failure mode analysis, and product coverage status. Output lives in `data/inputs/{client}/signals/`. Pre-populated with simulated Syska Hennessy and Auld & White data so the tab is never empty at demo time.

---

## Critical Decisions

- **Data location:** `data/inputs/{client}/signals/` — stays inside the Inputs data model, parallel to `data/inputs/{client}/translations/`. The legacy `data/signals/` location (used by `/intake`) is not touched.
- **Pre-populated data:** Convert existing `data/signals/parsed/` content for Syska + Auld & White into the new signal file format. `Source:` fields map to real filenames in `data/inputs/{client}/`.
- **Analysis file format:** Same markdown structure as old `/intake` parsed output — YAML-style front-matter + `## Summary` counts + `## Items` with 3-axis tags + full context blocks. No new format to define.
- **Cross-client aggregation:** Grouped by action tag (product-gap / config-fix / already-covered). Most actionable framing for a deployment conversation.
- **Trigger UX:** Only in the Analyse tab's "Unanalysed Files" section — mirrors the Translate tab's "Untranslated Files" window exactly. Not added to the per-client Capture drilldown (keeps it clean).
- **Analysis Claude call:** Reads source files + all four knowledge base files injected into the prompt. Produces the full 3-axis tagged structure. Uses `claude-sonnet-4-6`.
- **`/intake` command:** Left completely untouched. Terminal backup; no changes or deletion.

---

## Tasks

- [x] 🟩 **Step 1: Create pre-populated signal data files**
  - [x] 🟩 Create directory `data/inputs/syska_hennessy/signals/`
  - [x] 🟩 Write `data/inputs/syska_hennessy/signals/2026-03-09-120000-analysis.md` — convert all 15 items from `data/signals/parsed/2026-03-09-syska-hennessy-group-checklist-parsed.md`; set front-matter `Source: 2026-01-14-syska-mep-checklist.md`; preserve all tags, context blocks, and summary counts
  - [x] 🟩 Create directory `data/inputs/auld_white/signals/`
  - [x] 🟩 Write `data/inputs/auld_white/signals/2026-03-09-120000-analysis.md` — convert all 15 items from `data/signals/parsed/2026-03-09-auld-white-constructors-checklist-parsed.md`; set front-matter `Source: 2026-02-03-aw-requirements.md`; preserve all tags, context blocks, and summary counts

- [x] 🟩 **Step 2: Add analysis parsers to `api/parsers/inputs.js`**
  - [x] 🟩 Add `listClientAnalyses(clientSlug, inputsDir)` — reads `data/inputs/{client}/signals/*.md`, returns `[{ filename, date, status }]` sorted newest-first by filename prefix (same shape as `listClientTranslations`)
  - [x] 🟩 Add `readAnalysis(clientSlug, filename, inputsDir)` — validates filename is a safe `.md` basename (no path separators), reads content; returns string or null (mirrors `readTranslation` exactly)
  - [x] 🟩 Add `parseAnalysisItems(content)` — parses the `## Items` section; for each `### Item N: {title}` block extracts `title`, `disciplineTag`, `intentTag`, `actionTag` (from the `**Tags:**` line), `inPractice`, `codeStandard`, `failureMode`, `productCoverage`; returns typed array
  - [x] 🟩 Add `parseAnalysisSummary(content)` — parses the `## Summary` bullet block; returns `{ itemCount, alreadyCovered, productGap, configFix }`
  - [x] 🟩 Export all four new functions in `module.exports`

- [x] 🟩 **Step 3: Add API routes to `api/server.js`**
  - [x] 🟩 Add `generateAnalysis(clientName, sourceFilenames, sourceContents)` async function — reads all four knowledge base files from `data/knowledge/`; calls `claude-sonnet-4-6` with AEC-expert system prompt + knowledge base + source file contents; outputs full intake-style markdown (front-matter + Summary + Items with 3-axis tags + context blocks)
  - [x] 🟩 Register `GET /api/inputs/analyse` **before** `/:client` routes — iterates all five clients, calls `listClientAnalyses` + `parseAnalysisItems` per file; responds `{ analyses: [{ client, clientName, filename, date, items: [{ title, disciplineTag, intentTag, actionTag, inPractice, codeStandard, productCoverage }] }] }` sorted newest-first
  - [x] 🟩 Register `GET /api/inputs/analyse/coverage` **before** `/:client` routes — for each client reads all `Source:` front-matter lines from signal files (use same logic as translation coverage); partitions input files into `analysed` / `unanalysed`; responds `{ clients: [{ slug, name, unanalysed: string[], analysed: string[] }] }`
  - [x] 🟩 Register `POST /api/inputs/:client/analyse` — validates client slug and `sourceFiles` body; reads file contents from `data/inputs/{client}/` (skips binary); calls `generateAnalysis`; writes result to `data/inputs/{client}/signals/{YYYY-MM-DD-HHmmss}-analysis.md`; responds `{ ok: true, filename, content }`
  - [x] 🟩 Register `GET /api/inputs/:client/analyse` — calls `listClientAnalyses` for the client; responds `{ analyses: [{ filename, date, status }] }`
  - [x] 🟩 Register `GET /api/inputs/:client/analyse/:filename` — calls `readAnalysis`; 404 if not found; responds `{ filename, content }`
  - [x] 🟩 Add all new routes to the startup log in the server's listen callback

- [x] 🟩 **Step 4: Add AnalyseView to `frontend/src/pages/Inputs.tsx`**
  - [x] 🟩 Add TypeScript interfaces: `AnalysisItem` (`title, disciplineTag, intentTag, actionTag, inPractice, codeStandard, failureMode, productCoverage, clientName, date`), `AnalysisRow` (`client, clientName, filename, date, items: AnalysisItem[]`), `AnalysisCoverageClient` (`slug, name, unanalysed: string[], analysed: string[]`)
  - [x] 🟩 Extend `activeLayer` union from `"capture" | "translate" | "brief"` to include `"analyse"`; add "Analyse" button to the top-level tab bar map
  - [x] 🟩 Add `AnalyseView` function component — on mount fetches `/api/inputs/analyse` + `/api/inputs/analyse/coverage` in parallel; holds state: `analyses`, `coverage`, `loadingData`, `generating` (per-client slug), `activeItem` (for Sheet), `selectedUnanalysed` (per-client Set)
  - [x] 🟩 **Section 1 — Coverage Snapshot:** four stat boxes computed from all items across all analyses — Total Items, Product Gaps, Config Fixes, Already Covered; each box shows count + label
  - [x] 🟩 **Section 2 — Items:** active-tag filter row (All / Product Gap / Config Fix / Already Covered / Other); filtered flat table with columns Client · Discipline · Title · Coverage; clicking a row sets `activeItem` and opens `AnalyseItemSheet`
  - [x] 🟩 **Section 3 — Unanalysed Files:** per-client cards identical in structure to Translate's "Untranslated Files" window — checkboxes for unanalysed files, greyed-out already-analysed files, "Run Analysis (N)" button that calls `POST /api/inputs/:client/analyse`; on success refreshes data + opens the new analysis item in the Sheet
  - [x] 🟩 Add `AnalyseItemSheet` component — renders inside a `Sheet` (right side, same width as `BriefItemDetail` sheet); displays: tags as mono badges (`discipline` · `intent` · `action`), title as heading, then four labelled fields: In Practice / Code & Standard / Typical Failure Mode / Product Coverage
  - [x] 🟩 Wire `AnalyseView` into the top-level render switch in `Inputs()` with `activeLayer === "analyse"`
