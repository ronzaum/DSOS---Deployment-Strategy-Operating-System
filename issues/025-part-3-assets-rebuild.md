# 025 — Part 3: Assets — Rebuild as deployment deliverable generator

**Type:** Feature (rebuild)
**Priority:** Normal
**Effort:** Large
**References:** CLAUDE.md "Part 3: Assets" (lines 98-103)

## TL;DR

The Assets section (Part 3 of the DS-OS workflow) needs a full rebuild. The current
implementation has broken generation plumbing (query params vs req.body mismatch, missing
output directory) and the wrong asset categories (feature briefs, client presentations,
product demos). It should be restructured around the 3 deliverable types a deployment lead
actually produces — informed by real-world examples from Ron's previous work.

## Current State

- Assets page exists at `/assets` with 3 tabs: Feature Briefs, Client Presentations, Product Demos
- 13 asset markdown files in `data/assets/` with 3 output variants each (sales/internal/deployment)
- PDF and HTML generators exist (`api/generators/pdf.js`, `api/generators/html.js`)
- Theme config exists (`api/generators/themes/structured.json`)
- **Generation is broken:**
  - Frontend sends `outputType` and `format` as query params; API reads from `req.body` → 400 error
  - `generated/assets/` directory doesn't exist → write would ENOENT even if params were fixed
  - Detail panel uses GET requests to a POST endpoint

## Expected Outcome

### New Asset Types (3 categories, replacing the current 3)

| # | Asset | Type | Audience | Description |
|---|---|---|---|---|
| 1 | **Client Kickoff Deck** | Per-client deployment story | Client stakeholders | Problem → Their World Today → Before/After → Value Created → Rollout Timeline → Next Steps. Tailored per client from discovery data. (Reference: Applus UK deck — 10 slides, data-driven, client quotes, quantified value.) |
| 2 | **Progress Report** | Weekly / milestone roundup | Client champion + leadership | 1-pager: what's live, adoption %, issues resolved, next milestone. Recurring deliverable during active deployment. |
| 3 | **Feature Walkthrough** | Per-feature education | Client users + champions | What is it → Before/Now → What it enables → How it works → Roadmap → FAQ. Produced when a new feature ships or during onboarding. (Reference: Appcharge Template Studio and Subscriptions decks — product education format.) |

### What "Generate" should do
- Fix the API endpoint to actually accept params and generate output
- Create the output directory if it doesn't exist
- Produce branded HTML/PDF using the existing theme system
- Generated files land in `generated/assets/` and are downloadable from the UI

### For the demo
Start with 5 sample assets across the 3 types:
- 2 Client Kickoff Decks (e.g. Syska Hennessy, GPD Group)
- 2 Feature Walkthroughs (e.g. 2D Drawing Checks, Specs Sync)
- 1 Progress Report (e.g. Syska Hennessy Week 4)

## Key Files

- `frontend/src/pages/Assets.tsx` — Frontend page (full rebuild of categories/tabs)
- `api/server.js` — Asset routes (fix generate endpoint, lines 597-640)
- `api/parsers/asset.js` — Asset parser (update for new categories)
- `api/generators/pdf.js` — PDF generator
- `api/generators/html.js` — HTML generator
- `api/generators/themes/structured.json` — Brand theme config
- `data/assets/` — All asset markdown files (replace with new structure)

## Design References

Ron provided real-world examples of each type:
- **Client Kickoff Deck:** Applus UK x ScopeAI (15 slides) — client pain in their words, quantified metrics, before/after, phased rollout, next steps
- **Feature Walkthrough:** Appcharge Template Studio (11 slides) and Subscriptions (12 slides) — what it is, what changed, what it enables, how it works, roadmap, FAQ

## Notes

- The Checklist Translation (from the earlier deliverables list) is NOT an asset — it's already handled by Intake as a Linear issue
- Sales-facing materials are out of scope — Ron won't do sales
- The existing generator infrastructure (PDFKit, HTML templates, theme system) is reusable — the problem is wiring and categories, not the generation engine itself
- This is the "output layer" of DS-OS: inputs come in (Part 1), deployments are tracked (Part 2), assets go out (Part 3)
