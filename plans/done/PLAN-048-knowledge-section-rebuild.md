# Knowledge Section Rebuild

**Overall Progress:** `100%`

## TLDR

Rebuild the Knowledge page so all 6 sections actually render. The parser currently outputs generic markdown subsections but every renderer expects domain-specific data shapes. Replace the generic parser with 4 dedicated parse functions, enrich the 2 embedded data sections, and fix the landing page grid to 3x2 with bigger icons. Keep title as "Knowledge Base". Keep all 6 sections.

## Critical Decisions

- **Enrich parser, not rewrite renderers** — The renderers already have the right UX (matching scope-dsos-demo). The markdown content has all the data. The parser just needs dedicated extraction functions per section.
- **Markdown stays as-is** — The 4 markdown files (802 lines total) already contain rich structured content (numbered process flows, key-value metadata, tables, worked examples). No markdown rewrites needed.
- **Embedded data gets enriched in-place** — `STAKEHOLDER_PERSONAS` and `DEPLOYMENT_QUESTIONS` arrays in `knowledge.js` get additional fields (icons, frictionPoints, etc.) rather than moving to markdown.
- **No new dependencies** — Parser uses existing `utils.js` helpers (`splitSections`, `parseKeyValueBullets`, `parseTable`).

## Tasks

### Group A — Parser Rewrite (api/parsers/knowledge.js)

- [x] 🟩 **Step 1: Write `parseProduct()` dedicated parser**
  - [x] 🟩 Extract capabilities from "Core Product Capabilities" H2 — each H3 becomes a capability with `name`, `slug`, `features[]` (from bullet lists under "What it does"), `maturity` (from "Status:" line), `disciplines[]` (from "Disciplines" H4/section), `deploymentPattern` (prose from "Deployment pattern")
  - [x] 🟩 Extract `heroMetrics` from "Performance Metrics" H2 — parse key bold-value bullets into `{ totalActiveUsers: 150, avgAdoptionRate: 70, productMaturity: "Live + Beta" }`
  - [x] 🟩 Extract `competitors[]` from "Competitive Landscape" H2 — parse the markdown table into array of objects
  - [x] 🟩 Extract `moat` from "Moat" H2 — concatenate prose from all H3 subsections
  - [x] 🟩 Extract `metrics[]` from "Performance Metrics" — parse bold-prefixed bullet items into `[{ label, value }]`
  - [x] 🟩 Extract `revenue` from "Revenue Model" H2 — prose summary
  - [x] 🟩 Return shape: `{ id, title, icon, description, data: { description, capabilities[], heroMetrics, metrics[], competitors[], moat, revenue, companyFacts: [] } }`

- [x] 🟩 **Step 2: Write `parseBuildingCodes()` dedicated parser**
  - [x] 🟩 Split by H2 headings (each is a numbered code: "1. NEC", "2. ASHRAE 90.1", etc.) — strip number prefix for `name`
  - [x] 🟩 From each code's "Overview" H3: extract `fullName`, `issuedBy`, `governs` from bold key-value bullets; extract intro prose as `subtitle`
  - [x] 🟩 From "Key Sections for Automated Checking" H3: parse as `details[]` array with `{ heading, type: "bullets", data: string[] }`
  - [x] 🟩 From "Classification / Severity" H3: parse bold headings (Critical/Major/Advisory) with their example bullets as a detail block
  - [x] 🟩 From "Report Requirements" H3: concatenate bullet items into `reportRequirements` string
  - [x] 🟩 From "Worked Examples" H3: parse each "Example" sub-block as a string into `workedExamples[]`
  - [x] 🟩 From "Real-World Scenarios" H3: parse each "Scenario" sub-block as a string into `scenarios[]`
  - [x] 🟩 Set `externalLink: null` for all (no links in markdown)
  - [x] 🟩 Return shape: `{ id, title, icon, description, data: Standard[] }` matching `RegulatoryStandardsSection` interface

- [x] 🟩 **Step 3: Write `parseWorkflows()` dedicated parser**
  - [x] 🟩 Note: qaqc_workflows.md uses H1 (`#`) for each workflow type, H2 (`##`) for subsections — split by H1 first
  - [x] 🟩 From each workflow's "Process Flow" H2: parse numbered list items into `processFlow[]` with `{ id: number, label: string, detail: string }` — label is the bold text, detail is the text after the dash
  - [x] 🟩 From "Description" H2: extract as `description` string
  - [x] 🟩 From "Key Data Fields" H2: parse bullet list into `keyFields[]` string array
  - [x] 🟩 From "Instruments & Tools" H2: parse bullet list into `instruments[]` string array
  - [x] 🟩 From "Common Defects" H2: parse bullet list into `commonDefects[]` string array
  - [x] 🟩 From "Deployment Notes" H2: parse bullet list into `deploymentNotes[]` string array
  - [x] 🟩 From "Worked Examples" H2: parse each "Example" block into string array, attach as `examples` on the first process step (or spread across steps contextually)
  - [x] 🟩 Return shape: `{ id, title, icon, description, data: InspectionType[] }` matching `InspectionCycleSection` interface

- [x] 🟩 **Step 4: Write `parseDomain()` dedicated parser**
  - [x] 🟩 Note: aec_domain.md uses H1 for major sections. Map to categories + insights structure
  - [x] 🟩 "Firm Type Segmentation" H1 → category `{ name: "By Firm Type", types: [] }` — each H2 becomes a type with `name`, `points[]` from bullet lists, plus key-value fields from content
  - [x] 🟩 "Geographic Markets" H1 → category `{ name: "By Geography", types: [] }` — each H2 (United States, Australia/NZ, UK, Middle East/Asia) becomes a type
  - [x] 🟩 "Digital Maturity Tiers" H1 → category `{ name: "By Digital Maturity", types: [] }` — Leaders/Middle/Laggards
  - [x] 🟩 "Cross-Discipline Pain Points" H1 → insight `{ name: "Coordination Failures", points[] }` from the table rows
  - [x] 🟩 "Where Coordination Breaks Down" H1 → insight with points from each H3 subsection
  - [x] 🟩 Return shape: `{ id, title, icon, description, data: { categories[], insights[] } }` matching `ClientSegmentationSection` interface

- [x] 🟩 **Step 5: Rewrite `STAKEHOLDER_PERSONAS` embedded data (11 personas)**
  - [x] 🟩 Split "Project Manager (Contractor)" into two separate personas: "Project Manager" and "Contractor"
  - [x] 🟩 Add new persona: "Developer" (property developer / client-side — funds the project, defines the brief, cares about budget and programme)
  - [x] 🟩 Add new persona: "Quantity Surveyor" (cost control, value engineering, procurement, measures risk in £/$ terms)
  - [x] 🟩 Full persona list (11): Senior Engineer, Junior Engineer, QA Lead, CTO, Project Manager, Contractor, Estimator, CEO, Architect, Developer, QS
  - [x] 🟩 Each persona gets all fields: `id`, `name`, `icon`, `oneLiner`, `role` (description), `focus`, `successCriteria`, `talkingPoints[]`, `frictionPoints[]`
  - [x] 🟩 Icons: Senior Engineer → "Wrench", Junior Engineer → "PenTool", QA Lead → "ShieldCheck", CTO → "Cpu", Project Manager → "ClipboardList", Contractor → "HardHat", Estimator → "Calculator", CEO → "TrendingUp", Architect → "Compass", Developer → "Building", QS → "Receipt"
  - [x] 🟩 Update the data mapping in `buildKnowledgeResponse()` to pass these fields through directly (remove the current `{ heading, slug, type: 'persona', data: p }` wrapper — return flat `Persona[]` array instead)

- [x] 🟩 **Step 6: Enrich `DEPLOYMENT_QUESTIONS` embedded data**
  - [x] 🟩 Add `id` field (kebab-case of category)
  - [x] 🟩 Add `name` field (same as `category`)
  - [x] 🟩 Add `icon` field per group: Discovery → "Search", Pain Validation → "AlertTriangle", Technical Fit → "Settings", Adoption Readiness → "Rocket", Commercial → "DollarSign"
  - [x] 🟩 Update the data mapping in `buildKnowledgeResponse()` to return flat `QuestionGroup[]` array (remove `{ heading, slug, type: 'questions', data }` wrapper)

- [x] 🟩 **Step 7: Update `buildKnowledgeResponse()` to use new parsers**
  - [x] 🟩 Replace `parseKnowledgeFile(productContent, ...)` with `parseProduct(productContent)`
  - [x] 🟩 Replace `parseKnowledgeFile(codesContent, ...)` with `parseBuildingCodes(codesContent)`
  - [x] 🟩 Replace `parseKnowledgeFile(workflowsContent, ...)` with `parseWorkflows(workflowsContent)`
  - [x] 🟩 Replace `parseKnowledgeFile(domainContent, ...)` with `parseDomain(domainContent)`
  - [x] 🟩 Keep `parseKnowledgeFile` exported for backward compat but it's no longer called internally

### Group B — Frontend Fixes

- [x] 🟩 **Step 8: Fix landing page grid and card sizing**
  - [x] 🟩 In `Knowledge.tsx`: change non-expanded grid from `grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4` to `grid-cols-1 md:grid-cols-2 lg:grid-cols-3` (3 columns max, giving 3+3 = 2 rows)
  - [x] 🟩 In `SectionCard.tsx`: increase icon from `h-10 w-10` to `h-14 w-14`
  - [x] 🟩 In `SectionCard.tsx`: increase card height from `h-48` to `h-52` to accommodate larger icon

- [x] 🟩 **Step 9: Fix `KnowledgePanel.tsx` getItems() for new data shapes**
  - [x] 🟩 Product section: extract from `data.capabilities[]` — map to `{ id: slug, name, detail: first feature }`
  - [x] 🟩 Building codes: extract from `data[]` (Standard array) — map to `{ id: slug, name, detail: fullName }`
  - [x] 🟩 QA/QC workflows: extract from `data[]` (InspectionType array) — map to `{ id: slug, name, detail: description }`
  - [x] 🟩 AEC domain: extract from `data.categories[]` — map categories to items
  - [x] 🟩 Stakeholders: extract from `data[]` (Persona array) — map to `{ id, name, detail: oneLiner }`
  - [x] 🟩 Questions: extract from `data[]` (QuestionGroup array) — map to `{ id, name, detail: questions.length + " questions" }`

- [x] 🟩 **Step 10: Update `MiniPreview.tsx` for new data shapes**
  - [x] 🟩 Verify stat badges still work with new data (e.g. capability count for product, standard count for codes)
  - [x] 🟩 Fix any broken mini preview graphics that depend on old subsection structure

### Group C — Verification

- [x] 🟩 **Step 11: Start API server and verify parser output**
  - [x] 🟩 Run `cd api && npm run dev`
  - [x] 🟩 Curl `GET /api/knowledge` — verify 6 sections return with correct data shapes
  - [x] 🟩 Curl `GET /api/knowledge/structured-product` — verify capabilities array
  - [x] 🟩 Curl `GET /api/knowledge/building-codes` — verify Standard[] array with fullName/issuedBy/governs
  - [x] 🟩 Curl `GET /api/knowledge/qaqc-workflows` — verify InspectionType[] with processFlow steps

- [x] 🟩 **Step 12: Verify frontend renders all 6 sections**
  - [x] 🟩 Start frontend, navigate to Knowledge page
  - [x] 🟩 Verify 3x2 card grid with larger icons
  - [x] 🟩 Click each of the 6 cards — verify expansion panel renders list on left, detail on right
  - [x] 🟩 Verify brain icon panel shows items with inline detail

## Execution Groups

**Group A (Steps 1–7): Parser rewrite** — All parser work in `api/parsers/knowledge.js`. Must complete before Group B since frontend depends on correct data shapes.

```
/dev:execute Group A — Parser Rewrite: Replace generic parseKnowledgeFile() with 4 dedicated parsers (parseProduct, parseBuildingCodes, parseWorkflows, parseDomain) and enrich STAKEHOLDER_PERSONAS + DEPLOYMENT_QUESTIONS embedded data. Steps 1–7 in plans/todo/PLAN-048-knowledge-section-rebuild.md.
```

**Group B (Steps 8–10): Frontend fixes** — Landing page grid, KnowledgePanel getItems(), MiniPreview. Depends on Group A.

```
/dev:execute Group B — Frontend Fixes: Fix Knowledge landing page to 3x2 grid with bigger icons, update KnowledgePanel getItems() and MiniPreview for new parser data shapes. Steps 8–10 in plans/todo/PLAN-048-knowledge-section-rebuild.md.
```

**Group C (Steps 11–12): Verification** — Smoke test parser output and frontend rendering. Depends on A + B.

```
/dev:execute Group C — Verification: Start API and frontend, verify all 6 knowledge sections render correctly with new parser data. Steps 11–12 in plans/todo/PLAN-048-knowledge-section-rebuild.md.
```
