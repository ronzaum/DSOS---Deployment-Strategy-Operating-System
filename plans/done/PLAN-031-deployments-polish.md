# PLAN-031: Deployments Page Polish

**Overall Progress:** `100%`

## TLDR

Seven UI/UX fixes to the Deployments page from user feedback: full-width tabs, single help icon per tab, search bar, score bar max normalization, compact/expanded priority queue, table-based features with expandable rows, action plan persistence to markdown, and repositioned weekly brief button.

## Critical Decisions

- **Tabs match Inputs** — `flex-1 text-center` full-width tab buttons, same as Inputs page layer tabs.
- **One help icon per tab** — remove all per-button `ActionGuide` "?" icons. Replace with one "?" at top-right of tab content that lists all actions for that tab in a single popover.
- **Score bar max = 100** — `ScoreBar` renders against a fixed max of 100, not relative to total. A score of 20 fills 20% of the bar.
- **Priority queue compact mode** — default view is one-row-per-client (rank, health, name, phase, score bar, top action). Click row to expand full card. Section-level toggle switches all cards.
- **Features as expandable table rows** — replace card grid with a table. Collapsed: name, status badge, deployment count, discipline tags. Expanded: readiness gaps, per-client status, action buttons.
- **Action plan persisted** — `POST /api/deployments/flag-risk` response already writes risk to markdown; now also append the generated action plan text to the client file.
- **Search bar + brief button toolbar** — search input left, "Generate Weekly Deployment Brief" button right, on a single row between tabs and content. Search filters the active tab's content.
- **Weekly brief button moved** — out of the page header, into the toolbar row (right-aligned next to search). Only visible on Deployment Board tab.

---

## Tasks

### Group A — Layout fixes (tabs, toolbar, header)

- [x] 🟩 **Step 1: Full-width tabs**
  - [x] 🟩 Change tab buttons in the main `Deployments` component from `px-4` fixed to `flex-1 text-center py-3 text-xs font-mono uppercase tracking-widest` — matching Inputs' layer tab pattern at line 325

- [x] 🟩 **Step 2: Search bar + weekly brief toolbar**
  - [x] 🟩 Add a toolbar row between the tab bar and tab content: `flex items-center gap-3`
  - [x] 🟩 Left: search input (`flex-1`, same styling as Inputs search at line 1757–1759) with `searchQuery` state
  - [x] 🟩 Right: "Generate Weekly Deployment Brief" button (moved from page header). Only render when `activeTab === "board"`
  - [x] 🟩 Remove the brief button from the page header `flex items-start justify-between` block
  - [x] 🟩 Pass `searchQuery` down to `DeploymentBoard` and `FeatureTracker` as a prop

- [x] 🟩 **Step 3: Search filtering logic**
  - [x] 🟩 In `DeploymentBoard`: filter `priorityQueue` by client name matching `searchQuery` (case-insensitive). Filter `risks` by client name or risk text
  - [x] 🟩 In `FeatureTracker`: filter `features` by feature name. Filter `requestQueue` by client name or request text

### Group B — Help icon and ActionGuide consolidation

- [x] 🟩 **Step 4: Remove per-button ActionGuide icons**
  - [x] 🟩 Remove all `<ActionGuide actionKey="..." />` instances from `DeploymentBoard` (override-priority, advance-phase, flag-risk) and `FeatureTracker` (assign-feature, mark-ready)
  - [x] 🟩 Remove the `ActionGuide` component definition and `HelpCircle` import (if no longer used)

- [x] 🟩 **Step 5: One help icon per tab**
  - [x] 🟩 Create a `TabGuide` component — small "?" button that opens a popover listing the actions available in that tab
  - [x] 🟩 Deployment Board guide: 3 items — Override Priority (one line), Flag Risk (one line), Advance Phase (one line)
  - [x] 🟩 Feature Tracker guide: 3 items — Assign to Client (one line), Mark Ready to Pilot (one line), Link to Feature (one line)
  - [x] 🟩 Position: top-right of tab content area, inline with the first section header

### Group C — Score bar and priority queue

- [x] 🟩 **Step 6: Score bar max normalization**
  - [x] 🟩 Change `ScoreBar` component: bar width = `(f.weight / 100) * 100%` instead of `(f.weight / total) * 100%`. Total segments can't exceed the bar width
  - [x] 🟩 Display the total score number at the end as before, but now it reads against a 100-point scale
  - [x] 🟩 If total exceeds 100 (edge case with many blockers), cap the bar at 100% visually, show actual number

- [x] 🟩 **Step 7: Priority queue compact/expanded mode**
  - [x] 🟩 Add `viewMode` state: `"compact" | "expanded"`, default `"compact"`
  - [x] 🟩 Add toggle button in Priority Queue section header (e.g. "Expand all" / "Compact view")
  - [x] 🟩 Compact row: single `flex` row per client — rank number, health dot, name, phase badge, score bar (narrower, inline), top action item text, action buttons (Override Priority, Advance Phase) as small icon-only buttons
  - [x] 🟩 Expanded: current full card layout (unchanged)
  - [x] 🟩 Individual row click toggles that single row between compact/expanded (independent of the section-level toggle)
  - [x] 🟩 Track individually expanded slugs in a `Set<string>` state

### Group D — Features as expandable table

- [x] 🟩 **Step 8: Replace feature cards with expandable table**
  - [x] 🟩 Remove the `grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3` card grid
  - [x] 🟩 Replace with a `<table>` — columns: Feature (name), Status (badge), Deployed (count like "3/5"), Disciplines (tags), Actions (expand chevron)
  - [x] 🟩 Click row or chevron → expands below the row: readiness gaps list, action buttons (Assign to Client, Mark Ready to Pilot), per-client mini status row
  - [x] 🟩 Track expanded feature IDs in a `Set<string>` state
  - [x] 🟩 Preserve all existing functionality (assign dialog, mark-ready with loading state, readiness assessment) — just relocate into expanded row content

### Group E — Action plan persistence

- [x] 🟩 **Step 9: Save action plan to client markdown**
  - [x] 🟩 In `api/server.js` `POST /api/deployments/flag-risk` handler: after generating the action plan, append it to the client's markdown file under the risk entry (format: `### Action Plan — {date}\n{action plan text}`)
  - [x] 🟩 Frontend: no change needed — `ActionPlanDisplay` already shows the plan inline. Now dismissing it is fine because it's persisted

---

## Execution Groups

### Group A — Layout fixes
Steps 1–3. Full-width tabs, search bar + brief button toolbar, search filtering. Pure layout + state — no API changes.

```
/dev:execute Group A — Layout fixes: full-width tabs matching Inputs pattern, search bar + weekly brief button toolbar row between tabs and content, search filtering on both tabs. Steps 1–3 in plans/todo/PLAN-031-deployments-polish.md.
```

### Group B — Help icon consolidation
Steps 4–5. Remove per-button "?" icons, add one TabGuide popover per tab.

```
/dev:execute Group B — Help icon consolidation: remove all per-button ActionGuide "?" icons, replace with one TabGuide popover per tab listing that tab's actions. Steps 4–5 in plans/todo/PLAN-031-deployments-polish.md.
```

### Group C — Score bar and priority queue
Steps 6–7. Score bar max=100, compact/expanded priority queue with row-level toggle.

```
/dev:execute Group C — Score bar and priority queue: ScoreBar max normalization to 100, compact/expanded priority queue with section toggle and individual row expand. Steps 6–7 in plans/todo/PLAN-031-deployments-polish.md.
```

### Group D — Features as expandable table
Step 8. Replace feature card grid with table + expandable rows.

```
/dev:execute Group D — Features as expandable table: replace feature card grid with table rows (name, status, deployed count, disciplines), click-to-expand showing readiness gaps + action buttons. Step 8 in plans/todo/PLAN-031-deployments-polish.md.
```

### Group E — Action plan persistence
Step 9. API change to persist generated action plans to client markdown.

```
/dev:execute Group E — Action plan persistence: append generated action plan text to client markdown file in flag-risk POST handler. Step 9 in plans/todo/PLAN-031-deployments-polish.md.
```
