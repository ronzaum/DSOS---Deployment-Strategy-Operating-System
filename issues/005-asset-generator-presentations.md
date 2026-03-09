# ISSUE-005: Asset generator — HTML and PDF presentation outputs

- **Type:** Feature
- **Priority:** High
- **Effort:** Medium
- **Status:** Incomplete — to be explored
- **Created:** 2026-03-08

---

## TL;DR

The asset generation pipeline (HTML + PDF) needs to work end-to-end. The system already has generators (`api/generators/pdf.js`, `api/generators/html.js`), a theme config (`api/generators/themes/structured.json`), and 13 asset specs in `data/assets/`. Wire it up so the DS can generate polished, branded outputs on demand.

---

## Problem

The DS needs to produce deliverables quickly:
- **Feature briefs** — single-pager explaining a product capability to a client or engineering team
- **Client presentations** — intro deck tailored to a specific client's discipline and needs
- **Engineering briefs** — visual walkthrough of a feature request for the dev team (→ Issue-003)
- **Deployment plans** — formatted rollout plan for a client engagement

These need to look professional (Structured AI branding: sage green, Inter font, S lettermark) and be producible in minutes, not hours.

---

## Current State

### What exists
- `api/generators/pdf.js` — PDFKit-based PDF generator
- `api/generators/html.js` — HTML output generator
- `api/generators/themes/structured.json` — brand theme config
- `data/assets/feature_briefs/` — 7 feature brief specs (2D checks, code compliance, standards enforcement, document gen, 3D Revit QC, Specs Sync, Project Intelligence)
- `data/assets/client_presentations/` — 5 per-client presentation specs
- `data/assets/product_demos/` — 1 overall demo spec
- `POST /api/assets/:slug/generate` — API endpoint for generation
- Frontend Assets page (`/assets`) — three-tab layout exists

### What needs work
- Verify generators produce correct output with Structured AI branding
- Ensure the frontend Assets page can trigger generation and display previews
- Add output types that support the DS workflow (engineering briefs, deployment plans)
- Test PDF output quality (fonts, layout, logo placement)
- Test HTML output renders correctly in-app and is exportable

---

## Output Types

| Type | Format | Use Case |
|------|--------|----------|
| Feature brief (sales-facing) | PDF + HTML | Send to prospective client showing a product capability |
| Feature brief (internal spec) | PDF + HTML | Internal reference for what a building block does |
| Feature brief (deployment guide) | PDF + HTML | Step-by-step for deploying a feature at a client |
| Client presentation | PDF + HTML | Intro deck tailored to a specific client |
| Engineering brief | HTML (primary) | In-app visual for engineering team — generated from Issue-003 pipeline |
| Deployment plan | PDF + HTML | Formatted rollout plan — generated from playbook + client data |

---

## Branding Requirements

From `api/generators/themes/structured.json` and `frontend/tailwind.config.ts`:
- **Primary colour:** Sage green
- **Typography:** Inter (sans), JetBrains Mono (mono/code)
- **Logo:** S lettermark (`brand-logo-icon-dark.png`) or wordmark (`brand-logo-structured.png`)
- **Naming:** Use "Structured" only in generated assets, not "Structured AI"
- **Tone:** Professional, minimal, engineering-grade

---

## Integration Points

- Issue-003 (feature pipeline) — engineering briefs and deployment plans are outputs from that pipeline
- Issue-004 (discipline playbook) — client presentations adapt based on discipline profile
- Frontend Assets page — trigger generation, preview, download
- `data/outputs/` — generated files saved here

---

## Open Questions

- Are the existing generators (`pdf.js`, `html.js`) functional or skeleton code?
- Does the PDF generator handle multi-page layouts (presentations with multiple slides)?
- Should HTML outputs be self-contained (inline CSS, embedded images) for sharing outside the app?
- What's the priority order: feature briefs first, client presentations first, or engineering briefs first?
- Should generated assets be versioned (keep history) or overwrite each time?

---

## Notes

- This is one of the most visible deliverables for the office visit — having a polished branded output to show proves the system produces real work product.
- The Loom video option mentioned by Ron is not a system feature — it's the DS recording a video using the engineering brief as a visual aid. The system's job is to make the brief clear enough to present from.
- 13 asset specs already exist — this is primarily a wiring and polish task, not a content creation task.
