# ISSUE-008: New "Capabilities" page — live product deployment dashboard

- **Type:** Feature
- **Priority:** High
- **Effort:** Large
- **Status:** Open
- **Created:** 2026-03-08

---

## TL;DR

Add a new top-level page (`/capabilities`) to the DSOS frontend that serves as a live operational dashboard for all 7 Structured AI product features. Unlike the static Knowledge > Product section, this is a deployment-focused view showing per-feature metrics, client timelines, adoption data, and commercial value.

---

## Current State

- Product info lives in the Knowledge section (`ProductSection.tsx`) as a static reference card
- No per-feature operational metrics (users, adoption, bugs, value saved)
- No client onboarding timelines tied to specific feature versions
- No historical or future product roadmap visualization
- Commercial value (per client and total) is not tracked or displayed anywhere

## Expected Outcome

A new `/capabilities` page in the sidebar with dashboard views for each of the 7 Structured AI features:

### Per Feature (7 features):
1. **2D Drawing Checks**
2. **Code Compliance**
3. **Standards Enforcement**
4. **Document Generation & Report QA**
5. **3D Model QC (Revit)**
6. **Specs Sync**
7. **Project Intelligence**

### Data per feature:
- **Timeline:** Launch date, iteration history (v1, v2, etc.), version changelog
- **Client onboarding timeline:** Which clients onboarded when, on which version — so you can correlate client satisfaction/dissatisfaction with the version they were on
- **Usage metrics:** Number of active users, adoption rate, success rate, "cleanliness" score
- **Quality:** Number of reported bugs, client-reported issues/mentions
- **Commercial value:** Value saved per client, total value saved across all clients — ties to Structured AI's total commercial impact
- **Active integrations:** Which integrations are live for this feature (Revit, BIM 360, etc.)

### Product Roadmap section:
- Historical roadmap (what shipped, when)
- Future roadmap (what's planned, timelines)
- Visual timeline or Gantt-style view

### Totals / Roll-up:
- Aggregate commercial value across all features and clients
- Total users, total bugs, overall adoption trends

---

## Files to Touch

1. `frontend/src/App.tsx` — Add `/capabilities` route
2. `frontend/src/components/AppSidebar.tsx` — Add nav item
3. `frontend/src/pages/Capabilities.tsx` — **New** page component
4. `frontend/src/components/capabilities/` — **New** folder for sub-components (FeatureCard, TimelineView, MetricsPanel, RoadmapView, etc.)
5. `frontend/src/data/fallbacks.ts` — Add fallback data for capabilities
6. `api/` — May need new endpoints to serve capabilities data

---

## Notes

- Data model should be inspired by `data/knowledge/structured_product.md` — the 7 features, integrations table, and roadmap table are the starting skeleton
- Client onboarding version tracking is critical for correlating feature satisfaction with release versions
- This is NOT a static knowledge section — it should feel like a live ops dashboard with metrics, charts, and timelines
- Consider using charts (bar/line for adoption over time, value saved) and timeline components

---

## Extension: Feature Timeline + Future Roadmap Tracking

This issue was extended (2026-03-09) to also include: development stage tracking per feature, future features surfaced from the issues backlog, and infra/client deployment status.

### Open questions — to explore before implementing

1. **Development stages** — what labels do you want on features? e.g. `Planned → In Dev → Beta → Live → Stable`? Or something different? These would show the stage each feature is at right now.

2. **Where does stage data live?** — The issues files already have a `Status` field (Open, In exploration, Completed). Should those drive the stage per feature, or do you want a separate place to manually set stage?

3. **"Release" granularity** — when you say "stage of development or release", do you want:
   - A simple status badge (what stage it's at now), or
   - A timeline/history (when it moved from Planned → Live), or
   - Both?

4. **Infra deployment status** — the whole app is one Render deployment, not per-feature. So "live active deployment" per feature means:
   - Which features are accessible in the currently deployed app (live on Render) vs. still being built?
   - Or which features are *enabled* per client (client A has feature X turned on)?

5. **Future features source** — issues 002–012 already exist as markdown files and are parseable. Should the app read those to populate "future features", or do you want a separate curated list independent of the issues tracker?
