# Structured AI DS-OS — First Plan

**Created:** 2026-03-08
**Context:** This is the foundational plan for building a prototype and working demo that addresses all of Structured AI's problems, based on what Ron told Raymond he would bring and the demo app he showed.

---

## 1. Origin — What This Is Built From

There is an existing project at `/Users/ronzaum/Desktop/scope-dsos-demo` — a DS-OS (Deployment Strategy Operating System) built for Scope (a different company with different needs). A lot of it can be reused for Structured AI, but things have to be different because some things work and some things don't.

### What Works from Scope DS-OS (Keep & Adapt)
- **Clients section** — the way it looks is good, just needs to change for Structured AI's context
- **Field Notes** — the way it looks is good, just needs to change for Structured AI's context
- **TIC Playbook** — the way it looks is good, just needs to change for Structured AI's context
- **Overall UI/UX structure** — the layout and navigation patterns are reusable

### What Does NOT Work / Not Needed for Structured AI
- **Template section** — there is no templating for Structured AI. Remove entirely.

### What Needs to Be Added / Changed
- **Overview page** — needs significant work to be more about:
  - Pricing strategy (live per client and in general)
  - Deployment plans
  - Risks and mitigations
  - Diagrams showing timelines per client
  - Where each client is within the rollout phase
  - What milestones have been achieved
  - Same style as the AppCharge presentation Ron created

---

## 2. What Raymond Said They Need (Key Intelligence from Call)

These are the pain points directly from the Raymond call transcript that will guide the entire system:

| Pain Point | Detail | What Ron Brings |
|-----------|--------|-----------------|
| Product iteration is slow | Engineers build features but don't fully understand what QA/QC practitioners actually need | Ron has done QA/QC — he IS the user persona |
| No domain expert on the team | Brandon/Bruno has MEP/pipe routing experience but it's narrow; Issy and Raymond learned the domain from scratch | Ron has 10 years across architecture, construction, and development |
| Client checklists are hard to interpret | They receive checklists from clients but struggle to understand what the items actually mean in practice | Ron can read these natively |
| Process is ad hoc | Raymond said their current approach to tracking client needs and feature development is "quite ad hoc" | Ron showed a working deployment platform that structures exactly this |
| No deployment function | Deployment strategist roles are filled by engineers doing double duty | Ron's entire pitch is about owning deployment |

### Key Signals from Raymond
- "We'd bring on a part-time person tomorrow" — urgency is real
- "That would be super cool / quite helpful for us" — about the deployment platform demo
- "You can sort of own that product" — Raymond used ownership language
- "Does Ron bring something super helpful?" — Raymond is already answering his own criteria positively
- Weekly client catch-ups are the iteration cycle — Ron can plug in immediately
- No formal interview process — working together IS the interview
- Raymond explicitly named "product" as the area of need

### What Raymond Explicitly Wants
1. Someone who has done QA/QC before and can own the product direction
2. Someone who can talk to the engineering team and direct what's correct to build
3. Someone who understands building regulations and speaks the industry's language
4. Someone who bridges product and buyer

---

## 3. What Patra Revealed (Supporting Intelligence)

- GTM strategy is undefined — Ron can define it, not just execute someone else's plan
- Deployment strategists are engineers doing double duty — immediate gap to fill
- Investors pushing client onboarding focus — deployment quality matters NOW
- Product is versatile/malleable — not locked to MEP, broader AEC knowledge is useful
- 3 main clients + waitlist, recently hired 3 engineers, moving to NYC April
- Another fundraise round planned for April

---

## 4. The Core Problem This System Addresses

Structured AI needs someone to **bridge product and features and clients**. Specifically:
- Understanding which features are needed
- Building a deployment function they do not have
- Structuring an ad hoc process into a repeatable system

The DS-OS must address ALL of this.

---

## 5. What the System Should Include

### A. Adapted from Scope DS-OS
- **Clients** — Per-client profiles adapted for Structured AI's 5-6 clients (Syska Hennessy, Auld & White, GPD Group, 4Creeks, SJB)
- **Field Notes** — Adapted for Structured AI's weekly client catch-up cadence
- **Playbook** — Rules, preferences, and deployment learnings (renamed/adapted from TIC Playbook)

### B. New for Structured AI — Overview & Strategy Dashboard
Inspired by the AppCharge presentation Ron created:
- **Pricing strategy** — live per client and in general (pricing not yet known, but the structure should be there)
- **Deployment plans** — per client, showing rollout phases
- **Risks and mitigations** — tracked and visible
- **Timeline diagrams** — per client, showing where they are in rollout, milestones achieved
- **Feature adoption tracking** — which users are adopting which features, adoption rates

### C. New for Structured AI — Presentation & Asset Generation
This is a major new capability based on what Raymond described needing:
- **Slide deck generation** — based on features and products and what customers want
- **Demo creation** — for client meetings and deployment strategy
- **Single pagers** — feature summaries for client review
- **Feature documentation** — structured presentations of product capabilities
- All presentations as assets stored per feature in the DS-OS
- Context from the website and video demos online to inform content

### D. Branding & Tone Requirements
- **UI must look like it belongs to Structured AI** — this is non-negotiable
- **Logo:** Structured AI logo must be on all presentations, website outputs, titles
- **CRITICAL: Do NOT put "AI" in titles** — learned from the Scope mistake. The company is "Structured" in titles, not "Structured AI"
- **Tone of language:** Must be specific to Structured AI's brand voice
- **No reliance on previous templates** — more freedom here, but branding must be consistent

---

## 6. Structured AI Context (For System Intelligence)

### Product Building Blocks
| Block | Status |
|-------|--------|
| Document generation & report QA | Built out |
| 2D drawing checks | Live, core product |
| 3D model QC (Revit) | In development |
| Specs Sync | Listed on website |
| Project Intelligence | Listed on website |
| Standards Enforcement | Live |
| Code Compliance | Live |

### Current Clients
1. **Syska Hennessy Group** — origin story client, one of the first and best
2. **Auld & White Constructors**
3. **GPD Group**
4. **4Creeks**
5. **SJB** (Australia)
6. One more contract being signed

### Team
- **Raymond Zhao** — CEO, vision/BD/fundraising (not technical)
- **Issy Greenslade** — COO (Raymond refers to as CPO internally)
- **Brandon / Bruno** — CTO, has MEP/pipe routing experience
- **Patra** — Chief of Staff
- 3 recently hired full-time engineers
- Moving to NYC April 2026

### Tech Stack
- Frontend: SvelteKit + Tailwind CSS
- Backend: FastAPI + Python
- Infrastructure: Azure, Docker, Kubernetes
- Database: PostgreSQL
- Vision: Custom foundational model
- Platform: app.getstructured.ai

---

## 7. What the Demo for Wednesday Must Show

The demo/working system for Wednesday needs to demonstrate:
1. **Ron understands Structured AI's problems** — the system reflects their pain points
2. **The deployment function works** — client tracking, feature tracking, field notes
3. **Strategy is visible** — deployment plans, timelines, milestones per client
4. **Presentation capability** — ability to generate/manage slides, single pagers, feature docs
5. **It looks like Structured AI** — branded, professional, their identity
6. **It's not ad hoc** — the whole point is to replace their ad hoc process with structure

---

## 8. Reference Projects

- **Scope DS-OS Demo:** `/Users/ronzaum/Desktop/scope-dsos-demo` — base project to adapt from
- **AppCharge presentation:** The pricing strategy, deployment plans, risks, mitigations layout that Raymond responded well to
- **Structured AI product context:** `/Users/ronzaum/Desktop/Structured AI DSOS/private/structured_ai/` — all research files
- **Call transcripts:** `/Users/ronzaum/Desktop/Structured AI DSOS/private/context/` — Raymond and Patra calls

---

## 9. Branding Spec (Extracted from Assets)

| Element | Value | Source |
|---------|-------|--------|
| **Logo icon** | "S" lettermark — overlapping square brackets forming an S | brand-logo-icon-dark.png |
| **Logo wordmark** | "STRUCTURED" (all caps, bold sans-serif) — no "AI" in the logo on their nav | Website header |
| **Primary color** | Sage/mint green (~#B8CDB8 / #C1D4C1) | Logo, banner, CTA buttons |
| **Background** | Clean white (#FFFFFF) | Website |
| **Text** | Black (#000000) or near-black | Website headings and body |
| **Accent - Pass** | Green (used in QAQC product for pass states) | Product screenshots |
| **Accent - Fail** | Red (used in QAQC product for failures/issues) | Product screenshots |
| **Accent - Checking** | Blue (currently checking state) | Product docs |
| **Font style** | Clean, modern sans-serif (likely Inter or similar) | Website |
| **Dark mode** | Black background with sage green logo | brand-og-home.png |
| **Tone** | Professional, minimal, engineering-grade. Not flashy. | Website overall |

**Logo files available:**
- `brand-logo-icon-dark.png` — S icon on black
- `brand-logo-structured.avif` — full wordmark (AVIF format, may need PNG conversion)
- `brand-banner-green.png` — sage green banner with "STRUCTURED AI" text
- `brand-og-home.png` — dark OG image with S icon

**Title rule:** Use "Structured" in titles. The company name "Structured AI" appears in the UI nav/chrome, but generated assets and presentation titles should say "Structured" without "AI".

---

## 10. Scope DS-OS — Full Reuse Map

Based on deep exploration of `/Users/ronzaum/Desktop/scope-dsos-demo`:

### Architecture (Copy Directly)
- **React/TypeScript frontend** with Vite + Tailwind CSS
- **Node/Express API** that parses markdown files into JSON
- **Markdown files ARE the database** — no external DB needed
- **File watcher** (chokidar) detects data changes, reloads cache
- **JWT auth** with role-based access control
- **Audit logging** on all API requests

### Pages to Copy & Adapt

| Scope Page | Structured AI Version | Changes Needed |
|-----------|----------------------|----------------|
| **Overview.tsx** | Strategy Dashboard | Replace TIC metrics with: deployment plans, pricing, timelines, milestones, risks/mitigations. Add client rollout phase diagrams. |
| **ClientDetail.tsx** | Client Profiles | Replace inspection data with: QAQC feature adoption, building code coverage, cross-discipline status, weekly catch-up notes |
| **Playbook.tsx** | Deployment Playbook | Replace TIC deployment methods with: AEC deployment patterns, client onboarding methods, feature rollout strategies |
| **Knowledge.tsx** | Knowledge Base | Replace TIC/inspection knowledge with: Structured AI product knowledge, building codes/standards, AEC domain knowledge |
| **Templates.tsx** | Presentations & Assets | MAJOR REWORK — no templates, instead: presentation generation, single pagers, feature docs, demo assets. Output PDF + HTML. |

### Components to Copy & Adapt
- **Charts** (Recharts): HealthDistribution, IssueResolution, CrossClientComparison, PhaseTimeline
- **UI components** (shadcn/ui): All reusable
- **Client cards & tables**: Adapt data fields

### API to Copy & Adapt

| Scope Endpoint | Structured AI Version | Changes |
|---------------|----------------------|---------|
| `GET /api/overview` | Same | Different stats, different priority queue logic |
| `GET /api/clients` | Same | Different client schema |
| `GET /api/clients/:slug` | Same | Different fields per client |
| `GET /api/playbook` | Same | Different methods, patterns, resolutions |
| `GET /api/knowledge` | Same | Different knowledge domains |
| `POST /api/templates/:slug/generate` | `POST /api/assets/generate` | Generate PDF + HTML presentations instead of inspection reports |
| `GET /api/templates` | `GET /api/assets` | List presentations, single pagers, feature docs |

### Parsers to Copy & Adapt
- `client.js` — adapt client markdown schema for AEC/QAQC context
- `playbook.js` — adapt for deployment patterns in AEC
- `knowledge.js` — rewrite for Structured AI product + building codes
- `commercial.js` — adapt revenue/adoption calculations
- `template.js` — MAJOR REWORK into presentation/asset parser

### Generators to Rework
- `pptx.js` — **Remove** (no PPTX needed)
- `pdf.js` — **Keep & adapt** for PDF presentation generation
- **Add:** HTML presentation generator (in-app views + exportable)

### Data Files to Create (replacing Scope's)
```
/data/
├── clients/
│   ├── syska_hennessy.md
│   ├── auld_white.md
│   ├── gpd_group.md
│   ├── four_creeks.md
│   └── sjb.md
├── playbook/
│   ├── deployment_playbook.md      # AEC deployment methods & patterns
│   ├── resolution_patterns.md      # AEC-specific issue resolutions
│   └── client_type_definitions.md  # AEC client segmentation
├── knowledge/
│   ├── structured_product.md       # Product building blocks, capabilities
│   ├── building_codes.md           # NEC, ASHRAE, IBC coverage
│   ├── qaqc_workflows.md           # How QA/QC works in practice
│   └── aec_domain.md               # Architecture/engineering/construction domain
├── assets/                         # Replaces /templates/
│   ├── feature_briefs/             # Single pagers per feature
│   ├── client_presentations/       # Per-client slide decks
│   └── product_demos/              # Demo materials
└── outputs/                        # Generated PDFs and HTML
```

---

## 11. Answers to Open Questions (Resolved)

| Question | Answer |
|----------|--------|
| Deadline | Wednesday March 11 — 2.5 days |
| Branding | Extracted from screenshots (see Section 9) |
| Codebase approach | Copy scope-dsos-demo as base, adapt |
| Presentation generation | Adapt the existing generator system — PDF + HTML, no PPTX |
| Data | Real data from research files + simulated where gaps exist |
| Deployment | Local only, same as Scope DS-OS |
| "AI" in titles | "Structured" only in titles; "Structured AI" acceptable in UI chrome |
| Asset formats | PDF (sendable) + HTML (in-app) — presentations, single pagers, feature docs |
| What to carry over | Everything except templates section |

---

## 12. Remaining Questions Before Implementation

1. **Client data depth** — For the 5 clients, how much detail should each profile have? The Scope DS-OS has 9 sections per client (profile, commercial, deployment state, constraint map, deployment plan, issue log, interaction history, stakeholder map, playbook contributions). Should we keep all 9 sections or simplify for Wednesday?

2. **Presentation content** — When generating a feature brief or client presentation, what kind of content should be in it? Example: a single pager for "2D Drawing Checks" — should it be a sales-oriented document, or an internal product spec, or a deployment guide?

3. **The "assets" section** — Should this replace the Templates page in navigation, or be a new standalone section? What should the nav look like? (Overview | Clients | Assets | Playbook | Knowledge?)

---

*This document captures the full first setup. Nothing has been lost or changed from the original brief. Updated with branding spec, full reuse map, and resolved questions.*
