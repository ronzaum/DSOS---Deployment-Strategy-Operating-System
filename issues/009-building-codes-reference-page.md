# ISSUE-009: Building Codes & Standards — dedicated reference page with hierarchical navigation

- **Type:** Feature
- **Priority:** Normal
- **Effort:** Large
- **Status:** Open
- **Created:** 2026-03-09

---

## TL;DR

Add a new top-level `/codes` page that is a complete, browsable reference for all building codes and standards. Each individual code (e.g., NEC Article 250) shows its name, description, limits, mitigations, and a real-life example. Navigation is hierarchical: Location → Standard Type → Specific Code.

---

## Current State

- `RegulatoryStandardsSection.tsx` in the Knowledge page lists standards (NEC, ASHRAE, etc.) as a flat left-panel list — no hierarchy, no drill-down to individual articles/chapters
- No per-code limits, mitigations, or real-life examples anywhere in the app
- No dedicated codes page; standards are a sub-section of Knowledge

## Expected Outcome

A new `/codes` page with 4-level hierarchical navigation:

```
Building Codes & Standards
  └── Location (Country: USA, Canada, EU... | International: ISO, IEC...)
        └── Standard Type (NEC, ASHRAE, NFPA, IBC, OSHA...)
              └── Code (Article 250, Article 430, Chapter 10, Section 6.1...)
```

### Per code (leaf level) detail panel:
- **Name** — e.g., "NEC Article 250 — Grounding and Bonding"
- **Description** — what the code governs
- **Limits** — numerical thresholds, constraints, applicability conditions
- **Mitigations** — how to comply or address violations
- **Real-life example** — concrete scenario showing the code in practice

### Navigation behavior:
- Left panel: hierarchical tree (collapsible by level)
- Right panel: code detail view
- Search/filter across all levels
- Breadcrumb trail showing current position in hierarchy

---

## Architecture Notes

- **Edge case — international adoptions:** Some codes (e.g., IEC 61439) are international but adopted by countries with local amendments. Solution: treat "International" as a location bucket; optionally add a `countryAdoptions: string[]` field per code for cross-referencing.
- **Edge case — cross-discipline codes:** Some standards (e.g., ASHRAE 90.1) span multiple disciplines. Add an optional `disciplines: string[]` tag per code so they can be surfaced across contexts.
- **Don't flatten the hierarchy** — NEC alone has 90+ articles; the 4-level tree is required to keep this navigable. A flat list like the current Knowledge section won't scale.

---

## Files to Touch

1. `frontend/src/App.tsx` — Add `/codes` route
2. `frontend/src/components/AppSidebar.tsx` — Add nav item
3. `frontend/src/pages/BuildingCodes.tsx` — **New** page component
4. `frontend/src/components/codes/` — **New** folder: `CodesTree.tsx`, `CodeDetail.tsx`, `CodesSearch.tsx`
5. `frontend/src/data/codes.ts` — **New** data file (seed with NEC, ASHRAE, NFPA as starting types)
6. `frontend/src/components/knowledge/sections/RegulatoryStandardsSection.tsx` — Consider cross-linking to new page or refactoring to share the data model

---

## Notes

- The existing `Standard` interface in `RegulatoryStandardsSection.tsx` is a starting point but missing `limits`, `mitigations`, `location`, `parentType`, and `example` fields
- Seed data should cover at minimum: NEC Articles 250 and 430, ASHRAE Chapter 10 / Section 6.1, and one IBC reference — enough to validate the hierarchy renders correctly
- This page is reference/lookup focused, not metrics — no charts needed
