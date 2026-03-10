# 025 — Part 3: Assets — Rebuild as deployment deliverable generator

**Type:** Feature (rebuild)
**Priority:** Normal
**Effort:** Large
**References:** CLAUDE.md "Part 3: Assets" (lines 98-103)

## TL;DR

Part 3 is the output layer of DS-OS. It answers: **"How do we deliver it?"**

Inputs come in (Part 1), deployments are tracked (Part 2), assets go out (Part 3). This is
where work becomes output — the deployment lead producing artifacts that move clients forward.

The current implementation has broken generation plumbing and the wrong asset categories.
Full rebuild around the deliverable types a deployment lead actually produces, with a
value-driven workflow: trigger → generate → review → approve → send.

---

## Workflow — A to Z

### The flow

1. **Trigger** — System suggests assets based on deployment state, OR Ron manually creates one
2. **Generate** — System pulls data from Parts 1 & 2, produces an **HTML draft** (not PDF yet)
3. **Review / Edit** — Ron sees the HTML draft, can edit text and comment on layout
4. **Approve** — Ron hits Approve → HTML converts to **final PDF**
5. **Download** — PDF is downloadable
6. **Archive** — Every asset (draft and final) lands in the **Asset Library**

### Trigger model

Two paths in:
- **Suggested** — system sees deployment state and surfaces prompts (compact banner alongside
  "New Asset" button, doesn't dominate the page)
- **Manual** — Ron clicks "New Asset", picks a type, fills in scope + optional notes, generates

### Page structure — 2 tabs

| Tab | Content |
|---|---|
| **Generate** | Suggested assets (compact banner) + "New Asset" button + active HTML drafts |
| **Library** | Database-style table of all generated assets — searchable, collapsible rows, columns: type, client, date, status (draft/final) |

---

## Asset Types (4 + 1 automated)

| # | Asset | Scope | Trigger | Audience |
|---|---|---|---|---|
| 1 | **Client Kickoff Deck** | Per-client | New client onboards | Client stakeholders |
| 2 | **Progress Report** | Per-client, custom | Manual — milestone, QBR, custom moment | Client champion + leadership |
| 3 | **Feature Walkthrough** | Per-feature | Feature ships or onboarding begins | Client users + champions |
| 4 | **Investor / Advisory Update** | Cross-client rollup: n clients, conversions, value created, revenue | On-demand or periodic | Investors, advisors, board |
| 5 | **Weekly Deployment Brief** | Cross-client | Button on Deployments page (Monday ritual) | Ron / internal / advisory |

### Progress Report vs Weekly Deployment Brief

| | Progress Report | Weekly Deployment Brief |
|---|---|---|
| **Scope** | One client | All clients |
| **Trigger** | Manual — Ron decides when | Button on Deployments page |
| **Audience** | That client's champion + leadership | Ron / internal team / advisory |
| **Content** | Custom — Ron picks what to highlight, adds context | Auto-generated rollup of deployment state |
| **Flow** | Draft → Review → Approve → PDF | Straight to final PDF |

---

## Creation Sequences

### Client Kickoff Deck
1. New Asset → "Client Kickoff Deck"
2. Pick client (dropdown: Syska, GPD, Auld & White, 4Creeks, SJB)
3. Optional: add a note/comment for context ("focus on cost savings", "they care about speed")
4. Generate → HTML draft
5. Review/edit → Approve → PDF

### Progress Report
1. New Asset → "Progress Report"
2. Pick client
3. Pick time window (dropdown: "Last 2 weeks", "Last month", "Custom range")
4. Optional: highlight specific items ("mention the 3D Revit pilot", "flag the adoption dip")
5. Generate → HTML draft
6. Review/edit → Approve → PDF

### Feature Walkthrough
1. New Asset → "Feature Walkthrough"
2. Pick feature (dropdown: 2D Drawing Checks, Specs Sync, Code Compliance, etc.)
3. Pick target audience context — which client is this for, or general?
4. Optional: note ("they've never seen this feature", "skip the technical section")
5. Generate → HTML draft
6. Review/edit → Approve → PDF

### Investor / Advisory Update
1. New Asset → "Investor / Advisory Update"
2. Pick time window ("Last month", "Last quarter", "Custom")
3. Optional: note ("Raymond wants ARR focus", "highlight new client win")
4. Generate → HTML draft
5. Review/edit → Approve → PDF

### Weekly Deployment Brief (from Deployments page)
1. Button click on Deployments page
2. Straight to final PDF → appears in Asset Library

**Pattern:** Type → Scope (client/feature) → Time/context → Optional note → Generate

---

## Current State (technical)

- Assets page exists at `/assets` with 3 tabs: Feature Briefs, Client Presentations, Product Demos
- 13 asset markdown files in `data/assets/` with 3 output variants each (sales/internal/deployment)
- PDF and HTML generators exist (`api/generators/pdf.js`, `api/generators/html.js`)
- Theme config exists (`api/generators/themes/structured.json`)
- **Generation is broken:**
  - Frontend sends `outputType` and `format` as query params; API reads from `req.body` → 400 error
  - `generated/assets/` directory doesn't exist → write would ENOENT even if params were fixed
  - Detail panel uses GET requests to a POST endpoint

## Key Files

- `frontend/src/pages/Assets.tsx` — Frontend page (full rebuild)
- `api/server.js` — Asset routes (fix generate endpoint, lines 597-640)
- `api/parsers/asset.js` — Asset parser (update for new categories)
- `api/generators/pdf.js` — PDF generator (reusable)
- `api/generators/html.js` — HTML generator (reusable)
- `api/generators/themes/structured.json` — Brand theme config (reusable)
- `data/assets/` — All asset markdown files (replace with new structure)

## Design References

Ron provided real-world examples of each type:
- **Client Kickoff Deck:** Applus UK x ScopeAI (15 slides) — client pain in their words, quantified metrics, before/after, phased rollout, next steps
- **Feature Walkthrough:** Appcharge Template Studio (11 slides) and Subscriptions (12 slides) — what it is, what changed, what it enables, how it works, roadmap, FAQ

---

## Visual Design System (APPROVED v2)

Visual language explored, prototyped (3 rounds), and approved. All prototypes and brand
assets live in `branding/`. Full spec in `branding/DESIGN-SYSTEM.md`.

### Reference Prototypes (v2 — final)

- `branding/option-a-dark-itama.html` — Light density, dark mode. Split layout.
- `branding/option-b-dark-structured.html` — Dense, dark mode. Top-down hierarchy.
- `branding/option-c-light-clean.html` — Dense, light mode.

### Two Independent Configuration Axes

**Color mode:** Black or White (affects backgrounds, text color, logo variant, border colors)
**Density:** Light (split layout, chevrons, spacious) or Dense (cards, grids, more data per page)

This produces 4 combinations per asset. User chooses at generation time.

### Two Page Formats

| Format | Dimensions | Used For |
|---|---|---|
| **Portrait (A4)** | 210mm × 297mm | Progress Reports, Investor Updates, Weekly Deployment Briefs |
| **Landscape (16:9)** | 297mm × 167mm | Client Kickoff Decks, Feature Walkthroughs |

### Brand Palette

| Token | Hex | Usage |
|---|---|---|
| Sage | `#B8CDB8` | Primary accent — borders, chevrons, quote borders, step numbers |
| Sage Light | `#D4E4D4` | Callout backgrounds (white mode) |
| Sage Muted | `#E8F0E8` | Active phase cards (white mode) |
| Sage Dark | `#8BAF8B` | Text accent — section labels (white mode) |
| Black | `#000000` | Headings (white mode), backgrounds (black mode) |
| White | `#FFFFFF` | Backgrounds (white mode), text (black mode) |

**Red + green:** Strategic only. Red `#DC2626` on metric cards showing alarming data.
Green `#166534` for checkmarks/pass. Never decorative.

**No dotted background.** Solid backgrounds only.

### Typography

- **Font:** Inter (Google Fonts) for HTML. Helvetica (PDFKit built-in) for PDF.
- **Cover titles:** Weight 700, 48px, one line. "Structured AI" in sage.
- **Section titles:** Weight 700-800, 36px, tight letter-spacing
- **Body:** Weight 400, 13px, gray-400 (dark) / gray-600 (light)
- **Data labels:** Weight 600, 11px, uppercase, gray-500
- **Metric values:** Weight 800, 40-42px, tight tracking

### Layout Components (Block Types for Generator)

The HTML and PDF generators need these block types. Existing: `kv`, `table`, `numbered`,
`bullets`, `prose`. New block types needed:

| Block Type | Description |
|---|---|
| `metric-grid` | 2/3/4-column grid of KPI cards (label, big value, sub-text, optional trend) |
| `callout` | Highlighted box with sage left-border. Variants: default (sage bg), dark (black bg) |
| `quote` | Big quote with attribution. Top/bottom black borders. |
| `status-bar` | Horizontal bar with label + status badge + description |
| `progress-list` | Items with label, value, and progress bar fill |
| `step-list` | Numbered steps with prominent number, title, description |
| `timeline` | Vertical timeline with dot states: done, active, future |
| `phase-card` | Bordered card with phase number, timeline, title, bullet list |
| `pain-card` | Red left-border card for pain points |
| `solution-card` | Sage left-border card for solutions |
| `two-col` | Two-column grid layout wrapper. Variant: `weighted` (2fr 1fr) |
| `chart-placeholder` | Dashed border area with label (future: actual chart rendering) |
| `badge` | Inline status pill: pass, fail, warning, info, neutral. Dot + text. |
| `next-steps` | Numbered action items with big sage number, title, description |
| `cover` | Full-page cover. Variants: standard (black bg, left-aligned), data-forward (with snapshot metrics) |
| `back-cover` | Centered logo, brand name, tagline, contact info |
| `page-break` | Force page break in HTML/PDF |

### Page Structure

Every content page follows this structure:

```
┌─────────────────────────────────────┐
│ page-header (brand left, section right) │
│─────────────────────────────────────│
│                                     │
│ section-label  (sage, uppercase)    │
│ section-title  (bold, short)        │
│ section-subtitle (gray, one line)   │
│ section-divider (32px sage line)    │
│                                     │
│ [ content blocks ]                  │
│                                     │
│─────────────────────────────────────│
│ page-footer (brand / doc name / pg#)│
└─────────────────────────────────────┘
```

### Cover Page Structure

**All covers are centered.** Layout:
- Logo (56px, centered)
- Badge (dense mode only): asset type in sage bg (dark) or black bg (light)
- Title: one line, weight 700, 48px. Pattern: `[Client] × Structured AI` with "Structured AI" in sage
- Subtitle: 18px, gray, centered
- Footer metadata: prepared by, date, classification — pinned to bottom

**Data-forward cover variant** (Progress Report, Investor Update, Weekly Brief):
- Same centered layout as above
- Snapshot metrics bar at bottom (3-4 key stats)

---

## Slide Content Principles (MANDATORY)

These rules govern how content is written and structured across all asset types.

### 1. Visuals over words
Slides should breathe. Prefer metric cards, progress bars, badges, and structured data
over paragraphs. If it takes more than 2 sentences on a slide, it's too much text.
Use the block types — metric grids, tables, progress bars, timelines — not prose.

### 2. Direct customer quotes
Use real quotes from client champions. Attributed, in context. Quotes sell harder than
stats. Use the `quote` block type with big text and attribution line.

### 3. Goldilocks effect (anchoring)
When presenting options, tiers, or packages, always show three. The middle option is the
recommended one. This anchoring technique makes the recommended path feel like the natural
choice. Use in deployment plans, pricing tiers, feature rollout options.

### 4. Short punchy titles with real subtitles
Every page/slide follows this pattern:
- **Section label** (11px, uppercase, sage) — categorizes: "The Challenge", "Results", "Rollout"
- **Title** (36px, bold) — the headline. Must say something real, not generic.
- **Subtitle** (13px, gray) — an actual statement, never filler that restates the title.

**Bad:** Title "Why It Matters", Subtitle "What happens without it and what it costs."
**Good:** Title "Every hour checking is an hour not designing."

Pattern: label → title → subtitle → content. Startup strong, not corporate long.

### 5. Pain → Solution storytelling
Red-bordered cards (`pain-card`) for pain points. Sage-bordered cards (`solution-card`)
for solutions. The visual contrast between red and sage drives the narrative arc.

### 6. Data-forward covers
Progress Reports and Deployment Briefs show key metrics right on the cover. The reader
gets the snapshot — status, adoption rate, issues found, deployment stage — before
they even turn the page.

---

## Asset Content Definition (per type)

### 1. Client Kickoff Deck
**Status:** Visual prototype approved (`branding/02-client-kickoff-deck.html`)
**Format:** Landscape (16:9) slides
**Audience:** Client stakeholders (champion, leadership, project leads)
**Trigger:** New client onboards
**Tone:** Professional, confident, client-facing. "We" = Structured AI + client together.
Polish over density. Pain in their language, solution in ours.

**Full version (15 pages, client-facing only):**

| # | Page | Content | Data Source |
|---|---|---|---|
| 1 | **Cover** | [Client] x Structured AI, "Deployment Strategy & Pricing", prepared by, date | Client profile → name |
| 2 | **The Challenge** | Single powerful quote from champion, full-page | Constraint map → user map → quotes. Signals → parsed items |
| 3 | **Cost of the Status Quo** | 4 metric cards (time on manual QA, review hrs/yr, error cost, team size) + 4–6 pain cards in their language | Knowledge → aec_domain, qaqc_workflows. Client → constraint map → user map → daily reality, pain points |
| 4 | **What Structured AI Does** | Before & After side-by-side: Today (manual, X steps) vs With Structured AI (automated). Capability → need match | Knowledge → structured_product. Client → constraint map → product match |
| 5 | **Product in Action** | Demo placeholder — dashed border, description, link/QR. Space for screenshot/video | Feature briefs → demo highlights. Ron inputs demo description |
| 6 | **Recommended Rollout** | Phased timeline: Phase 1 → 2 → 3+. Cards: timeline, features, users, value/yr | Client → deployment plan (phases). Playbook → client type definitions |
| 7 | **How We Deploy** | FDE model, weekly cadence, what a typical week looks like, iteration cycle | Playbook → deployment patterns. Commercial → FDE model |
| 8 | **Success Metrics** | Adoption %, turnaround improvement, errors caught, user satisfaction. Targets + timelines | Client → commercial → success criteria. Playbook → metrics benchmarks |
| 9 | **Pricing Options** | 3 tier cards with recommended badge. Per tier: what's included, price, annual cost, "you keep X% of value" | Client → commercial (contract value, expansion potential). Ron inputs pricing tiers |
| 10 | **Value Created** | Quantified at scale: time saved/review, total hrs saved/yr, dollar value, users empowered. Big hero number | Client → deployment state (baseline improvement, users). Knowledge → aec_domain (cost metrics) |
| 11 | **Your Team** | Their stakeholders + champions: who's involved, role in deployment, communication style | Client → stakeholder map, champions table |
| 12 | **Your FDE Team** | Who from Structured AI is embedded day-to-day: role, weekly touchpoint, escalation path | Ron inputs. Team profiles |
| 13 | **Risk & Mitigation** | Top risks by severity (HIGH/MEDIUM/LOW) with mitigation | Client → risk register |
| 14 | **Proof Points** | Results from similar clients: adoption rates, turnaround improvements, champion quotes | Other client files → deployment state, champions → key quotes |
| 15 | **Next Steps + Contact** | 4 numbered actions with owners/dates. Contact info | Client → interaction history (latest). Ron inputs actions |

**1-pager variant:**

| Section | Content | Data Source |
|---|---|---|
| Header | [Client] x Structured AI, date | Client profile |
| The Challenge (2–3 bullets) | Top pain points in their words | Constraint map → user map |
| What We're Deploying (table) | Features × Phase | Deployment plan → Phase 1 |
| Rollout | Phase 1 → 2 → 3+ one-line each | Deployment plan |
| Pricing | Recommended tier summary | Ron inputs |
| Success Metrics (3–4 KPIs) | Adoption, turnaround, errors, users — with targets | Commercial → success criteria |
| Next Steps (3 bullets) | Immediate actions | Ron inputs |

**Demo prototype (7-page subset):** `branding/02-client-kickoff-deck.html` — Cover, Challenge,
Solution, Proof Points, Deployment Plan, Next Steps, Back Cover

**Reference:** Applus UK x ScopeAI deck (15 slides: problem → pain → before/after → demo →
value → pricing options → rollout → summary → next steps)

### 2. Progress Report
**Status:** Visual prototype approved (`branding/03-progress-report.html`)
**Format:** Portrait (A4)
**Audience:** Client champion + leadership
**Trigger:** Manual — Ron decides when (milestone, QBR, custom moment)
**Tone:** Collaborative, results-driven. Data-forward but human — celebrate wins, be honest
about gaps. Not a status dump — a narrative with selected highlights.
**Key:** Ron selects the data points to include. System generates around those selections.

**Full version (6–8 pages):**

| # | Page | Content | Data Source |
|---|---|---|---|
| 1 | **Cover** (data-forward) | Client name, period, 4 snapshot metrics | Client profile + Ron input (time window) |
| 2 | **Executive Summary** | 3–4 bullet narrative: where we are, what happened, what's next. Status bar (on-track/at-risk/blocked). Ron writes/edits | Ron input (selected highlights) + deployment state |
| 3 | **Key Metrics** | 4 metric cards: adoption % (with delta), turnaround improvement, errors caught, user count. Trend arrows. Comparison to target | Client → deployment state. Computed deltas from time window |
| 4 | **Highlights** | Ron's selected items as cards: title, description, impact. Could be: feature shipped, issue resolved, adoption milestone, champion quote | Ron selects from: issue log (resolved), interaction history (milestones), deployment state |
| 5 | **Issues & Resolutions** | Issues addressed this period: what, root cause, resolution, prevention. Severity-coded. Only items Ron selects | Client → issue log (within time window). Ron selects which to surface |
| 6 | **Risks & Watch Items** | Active risks + status updates per risk (active/escalated/resolved) | Client → risk register. Ron can add/remove |
| 7 | **Next Period** | Features coming, users being onboarded, milestones expected | Client → deployment plan (upcoming phase). Ron input (priorities) |
| 8 | **Appendix** (optional) | Full adoption by feature table, issue log detail, interaction history | Client → deployment state, issue log, interaction history |

**1-pager variant:**

| Section | Content | Data Source |
|---|---|---|
| Header | [Client] Progress Update, period, date | Client profile |
| Status | Phase, adoption %, health (green/amber/red) | Deployment state, deployments parser → health |
| Key Metrics (4 cards) | Adoption, turnaround, errors, users — with deltas | Deployment state |
| Highlights (2–3 bullets) | Ron's selected wins | Ron input |
| Watch Items (1–2 bullets) | Top active risks | Risk register |
| Next Up (2–3 bullets) | Coming next period | Deployment plan |

**Creation flow:** Ron picks client + time window → selects data points to highlight →
optional notes → system generates HTML draft → Ron reviews/edits (especially Exec Summary)
→ Approve → PDF

**Demo prototype (4-page subset):** `branding/03-progress-report.html` — Cover, Executive
Summary, Feature Status & Adoption, Key Findings & Actions

**Reference:** `branding/03-progress-report.html`

### 3. Feature Walkthrough
**Status:** Needs visual prototype (next)
**Format:** Landscape (16:9) slides
**Audience:** Client users + champions (the people who'll actually use it)
**Trigger:** Feature ships or onboarding begins
**Tone:** Clear, practical, zero jargon. Speaking to engineers — what it does, how it works,
what changes for them. Not a sales pitch — training guide meets product announcement.
**Key:** Two variants — **general** (any client) and **client-specific** (their data, standards, use case).

**Covers 7 features:** 2D Drawing Checks, Code Compliance, Standards Enforcement, Document
Generation, 3D Revit QC, Cross-Discipline Review, Specs Sync

**Full version (10–12 pages):**

| # | Page | Content | Data Source |
|---|---|---|---|
| 1 | **Cover** | Feature name, "How [Feature] works for [Client/General]", date | Feature briefs → name. Client profile (if client-specific) |
| 2 | **What This Is** | One-liner, what problem it solves, who it's for. Plain language | Knowledge → structured_product. Feature briefs → overview |
| 3 | **Why It Matters** | Problem without it: time cost, error risk, what goes wrong. 2–3 pain points + cost. *Client:* their pain from constraint map | Knowledge → qaqc_workflows, aec_domain. *Client:* constraint map → user map |
| 4 | **How It Works** | Step-by-step: upload → configure → run → review. 4–5 steps with descriptions. Screenshot space | Knowledge → structured_product. Feature briefs → internal spec |
| 5 | **What It Checks** | Specific rules/checks table: name, what it catches, severity, code ref. *Client:* filtered to their standards | Knowledge → building_codes. *Client:* deployment plan (standards configured) |
| 6 | **What Changes For You** | Before/after for user's daily workflow. Side-by-side + time comparison. *Client:* their user types | Knowledge → qaqc_workflows. *Client:* constraint map → user map |
| 7 | **What It Catches** | 3–4 real error examples: what was wrong, how flagged, cost avoided. Screenshot space | Knowledge → qaqc_workflows. *Client:* issue log (issues from this feature) |
| 8 | **Who It's For** | Roles table: role, how they use it, what changes. *Client:* their actual user map | Knowledge → qaqc_workflows. *Client:* constraint map → user map |
| 9 | **Supported Standards** | Standards/codes covered: standard, version, coverage (full/partial/planned). *Client:* their jurisdiction | Knowledge → building_codes. *Client:* deployment plan (standards) |
| 10 | **Getting Started** | Access, setup, first run. Quick-start checklist. *Client:* their onboarding timeline | Feature briefs → deployment guide. *Client:* deployment plan |
| 11 | **FAQ** | 3–5 questions: "Does this replace my review?", "What if it's wrong?", "How does it learn?" | Playbook → resolution patterns (adoption blockers). Feature briefs → limitations |
| 12 | **Roadmap** | What's coming: planned improvements, new capabilities. *Client:* their Phase 2/3 features | Knowledge → structured_product. *Client:* deployment state (features planned) |

**General vs Client-Specific differences:**

| Section | General | Client-Specific |
|---|---|---|
| Why It Matters | Industry pain + cost ranges | Their pain from constraint map + their quotes |
| What It Checks | Full check list | Filtered to their configured standards |
| What Changes For You | Generic role workflows | Their user types from user map |
| What It Catches | Industry examples | Issues from their issue log |
| Standards | Full supported list | Their jurisdiction + configured standards |
| Getting Started | Generic onboarding | Their Phase 1 timeline from deployment plan |

**1-pager variant:**

| Section | Content |
|---|---|
| Header | [Feature] — [Client or "Overview"], date |
| What It Does | One-liner description |
| How It Works | 4–5 step summary (one line each) |
| What It Checks | Top 5–6 checks/rules (table) |
| Before → After | Time comparison, key workflow change |
| Getting Started | 2–3 steps to begin |

**Reference:** Appcharge Template Studio + Subscriptions decks

### 4. Investor / Advisory Update
**Status:** Needs visual prototype
**Format:** Portrait (A4)
**Audience:** Investors, advisors, board
**Trigger:** On-demand or periodic (monthly, quarterly)
**Tone:** Honest, operator-level. Not polished sales — the real picture. Successes AND losses.
What's working, what's not, what we're doing about it. Small wins matter. Numbers first,
narrative second. Founder update letter, not pitch deck.
**Key:** Cross-client rollup. Portfolio-level, not single-client.

**Full version (8–10 pages):**

| # | Page | Content | Data Source |
|---|---|---|---|
| 1 | **Cover** (data-forward) | "Deployment Update", period, 4 headline metrics | Ron input (time window). Computed from all clients |
| 2 | **TL;DR** | 5–6 bullet summary: headline numbers, biggest win, biggest loss, next focus. Brutal honesty | Computed across all clients. Ron writes/edits |
| 3 | **Portfolio Snapshot** | 5-client table: phase, health (green/amber/red), adoption %, contract value, months in, trend. Totals row | All client files → deployment state, commercial. Deployments parser → health, priority |
| 4 | **Wins** | 3–5 selected wins as cards: what happened, why it matters, metric. Could be: adoption milestone, issue resolved, feature shipped, champion quote | Ron selects from: interaction history, issue log (resolved), deployment state changes |
| 5 | **Losses & Challenges** | 2–3 things that didn't go well: what happened, why, what we learned, what we're doing. No sugarcoating | Ron selects from: issue log (blocking/degrading), risk register, adoption dips |
| 6 | **Feature Coverage** | 7×5 feature matrix: status per cell (live/in-progress/planned/not-deployed). Summary row. Progress since last update highlighted | Deployments parser → features. Deltas from previous report |
| 7 | **What We're Doing to Improve** | 3–4 focus areas: what, why, expected impact, timeline. Concrete actions | Ron input + action plans, deployment plan, playbook |
| 8 | **Risks** | Top 3–5 portfolio risks. Severity-coded. Each: risk, clients affected, mitigation, status | Deployments parser → risks. Client files → risk register |
| 9 | **Key Metrics Over Time** | Trend data: adoption, contract value, feature coverage, issues resolved vs opened. Charts (aspirational) or month-over-month tables | Computed from client files across time windows |
| 10 | **Next Update** | When next update is, milestones to expect, any asks (intros, feedback, decisions) | Ron input |

**1-pager variant:**

| Section | Content | Data Source |
|---|---|---|
| Header | Structured AI Deployment Update, period, date | Ron input |
| TL;DR (3–4 bullets) | Headline numbers, biggest win, biggest challenge, next focus | Computed + Ron edits |
| Portfolio (table) | 5 clients: phase, health, adoption %, contract value | All client files |
| Wins (2–3 bullets) | Selected highlights | Ron selects |
| Challenges (1–2 bullets) | What's not working + what we're doing | Ron selects |
| Next Up (2–3 bullets) | Focus areas for next period | Ron input |

### 5. Weekly Deployment Brief
**Status:** Needs visual prototype
**Format:** Portrait (A4)
**Audience:** Ron / internal / advisory
**Trigger:** Button on Deployments page (Monday ritual)
**Tone:** Internal shorthand. Dense, scannable. Operational cockpit printout — what matters
this week, what needs doing, what changed.
**Flow:** Auto-generated, straight to final PDF. No draft/review cycle.
**Key:** Ron picks a style at generation time (dropdown).

**4 style options:**

#### Style A: Dashboard (3–4 pages)
Mostly tables and metric cards. Minimal prose. Scannable in 2 minutes.

| # | Page | Content | Data Source |
|---|---|---|---|
| 1 | Header + Portfolio Health | Health grid: 5 clients × status (green/amber/red). Adoption % with delta. Priority score. Flag health changes | Deployments parser → priorityQueue. Deltas from previous brief |
| 2 | Priority Queue | Sorted table: client, health, score, top factor, #1 action. Highest-score first | Deployments parser → priorityQueue |
| 3 | Feature Matrix | 7×5 table. Status per cell. Highlight changes since last week | Deployments parser → features. Deltas |
| 4 | Risks & Action Plans | Active risks table. Open action plans. Overdue items flagged | Deployments parser → risks, actionPlans |

#### Style B: Narrative (3–4 pages)
Written briefing. Reads like a memo.

| # | Page | Content | Data Source |
|---|---|---|---|
| 1 | Header + Opening | 3–4 sentence summary: portfolio state, biggest thing, focus this week | Auto-generated from health changes, resolved issues, adoption deltas |
| 2 | Per-Client Updates | One paragraph per client (5 total). Current state, what happened, what's next. Ordered by priority | Client files → interaction history (7 days), issue log, deployment state |
| 3 | Cross-Client Patterns | Recurring issues, adoption trends, signal patterns. 2–3 observations | Signals → patterns. Issue log across clients |
| 4 | This Week's Focus | Prioritized list: 5–7 items. Which clients need calls, issues to resolve, features to push | Deployments parser → actionItems. Action plans with deadlines this week |

#### Style C: Action-Oriented (2–3 pages)
Pure task list. What needs doing, by when, for whom. Zero narrative.

| # | Page | Content | Data Source |
|---|---|---|---|
| 1 | This Week's Actions | Numbered list by urgency. Grouped: URGENT (overdue/blocking), THIS WEEK (due 7 days), UPCOMING (next 2 weeks) | Action plans sorted by deadline. Priority queue actionItems. Risk mitigations |
| 2 | Check-in Schedule | Table: client, last contact, days since, next contact, agenda items. Flag stale (>14 days) | Interaction history (latest date). Deployments parser → stale flag |
| 3 | Decisions Needed | Items needing Ron's judgment: escalations, scope changes, prioritization. Each: decision, context, options | Issue log (open, blocking). Risk register (escalated) |

#### Style D: Full (all three combined, 5–7 pages)

| # | Page | Source |
|---|---|---|
| 1 | Portfolio Health dashboard | Style A page 1 |
| 2 | Priority Queue + Feature Matrix | Style A pages 2–3 |
| 3 | Per-Client Narrative Updates | Style B page 2 |
| 4 | Cross-Client Patterns | Style B page 3 |
| 5 | This Week's Actions | Style C page 1 |
| 6 | Check-in Schedule + Decisions | Style C pages 2–3 |
| 7 | Risks & Action Plans | Style A page 4 |

**Delta tracking:** For "changes since last week", use date-based filtering from existing
data (interactions, issues, milestones within last 7 days). Snapshot comparison is future state.

### Common Visual Language (all types)
**Status:** APPROVED — fully defined
**Reference:** `branding/DESIGN-SYSTEM.md` + prototype HTML files

---

## For the Demo

5 sample assets across the types:
- 2 Client Kickoff Decks (e.g. Syska Hennessy, GPD Group)
- 2 Feature Walkthroughs (e.g. 2D Drawing Checks, Specs Sync)
- 1 Progress Report (e.g. Syska Hennessy Week 4)

## Notes

- The Checklist Translation (from the earlier deliverables list) is NOT an asset — it's already handled by Intake as a Linear issue
- Sales-facing materials are out of scope — Ron won't do sales
- The existing generator infrastructure (PDFKit, HTML templates, theme system) is reusable — the problem is wiring and categories, not the generation engine itself
- Draft editing kept simple for now — inline text editing, not rich-text. Templating and layout rules come later
- Visual design system is fully approved — see `branding/` folder for prototypes and spec
- Generator must support both portrait (A4) and landscape (16:9) formats
- Content principles are mandatory: visuals over words, direct customer quotes, Goldilocks effect, short titles with value subtitles, pain→solution storytelling, data-forward covers
- Logo assets are in `branding/` — sage-on-black for black mode, black-on-white for white mode
- Generator supports 2 config axes: color mode (black/white) × density (light/dense) = 4 combos
- No dotted backgrounds anywhere — solid backgrounds only
