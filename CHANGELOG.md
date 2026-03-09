# Changelog

## Unreleased

### Added
- `CLAUDE.md` — project context loaded automatically into every new Claude Code session; covers Structured AI background, Ron's positioning, system architecture, directory structure, command reference, and conventions
- `README.md` — project overview for human readers; covers the problem, three-layer architecture, frontend pages, API endpoints, command system, data model, tech stack, setup instructions, and simulated data disclaimer
- `.gitignore` — excludes `node_modules/`, `private/`, `frontend/dist/`, `api/logs/`, `data/outputs/`, `data/edit_requests/`, `.env` files
- `plans/todo/` and `plans/done/` directories — active plans live in `todo/`, move to `done/` automatically when all tasks are complete
- `/create-plan` now writes named plan files (`PLAN-{id}-{slug}.md`) instead of overwriting `PLAN.md`; ID derived from linked issue filename, or auto-numbered by scanning both plan folders
- `/execute` now resolves the plan file by name (if passed as argument) or prompts user to pick from `plans/todo/`; moves plan to `plans/done/` on full completion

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
