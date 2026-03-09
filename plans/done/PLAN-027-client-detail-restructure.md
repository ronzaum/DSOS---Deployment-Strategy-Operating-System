# PLAN-027 — Client Detail Restructure

**Overall Progress:** `100%` (complete)

---

## TLDR

Restructure the 7-tab client detail view for clarity and intentionality. Remove redundant data
displays, fix broken layout on long-value fields, enrich Intervention Triggers with upcoming
milestones derived from deployment phases, merge Stakeholders + Champions into a single People
tab, and add month grouping to the Interactions timeline. No new data sources — all changes
derive from existing API response fields.

---

## Critical Decisions

- **Intervention Triggers source:** Past = resolved issues + Milestone interactions (existing). Upcoming = planned/in-progress phases from `deploymentPlan.phases`. No API change required.
- **nextAction in Overview:** Derived client-side from `deploymentPlan.phases` (first in-progress or planned phase) and open blocking issues. No new API field.
- **People tab:** New `ClientPeopleTab.tsx`. Champions flagged with star icon + "Champion" badge. Stakeholders and Champions old files deleted. `commStyle` / `communicationStyle` deduplicated — prefer `communicationStyle`, fall back to `commStyle`.
- **InfoCard long values:** Render inline (`justify-between`) for short values (≤ 45 chars). Render stacked (label above, value below) for long values. No truncation — full text preserved.
- **PhaseTimeline chart:** Removed entirely. Phase Detail cards are the sole phase display.
- **Tab count:** 7 → 6. Tabs: Overview, Constraint Map, Deployment Plan, Issues, Interactions, People.

---

## Tasks

### Group A — Overview + Deployment Plan

- [x] 🟩 **Step 1: Fix InfoCard long-value layout (`ClientOverviewTab.tsx`)**
  - [x] 🟩 Update `InfoCard` / `KV` component: if `value.length > 45`, render label as `text-xs text-muted-foreground mb-0.5` above and value as `text-foreground text-xs` below (stacked), not `justify-between` inline
  - [x] 🟩 Apply to both Profile and Commercial cards

- [x] 🟩 **Step 2: Remove duplicate adoption % and open issues from Overview (`ClientOverviewTab.tsx`)**
  - [x] 🟩 Remove the adoption progress bar + percentage from the Deployment State card (keep Stage, Phase, Features Live, Users, Features In Phase 2, Adoption by Feature)
  - [x] 🟩 Remove "Open Issues" `KpiRow` from the Lagging Indicators section in KPI Indicators (it already appears as a number tile in Quick Metrics)

- [x] 🟩 **Step 3: Add derived Next Action to Overview hero (`ClientOverviewTab.tsx`)**
  - [x] 🟩 Derive next action: check `deploymentPlan.phases` for first phase where status is "in-progress" or "planned"; fall back to first open blocking issue title; fall back to null
  - [x] 🟩 Render a "Next Action" pill/row at the top of the Overview tab (below any existing header, above the card grid) — single line, prominent, only renders if a value is derivable

- [x] 🟩 **Step 4: Enrich Intervention Triggers with upcoming milestones (`ClientOverviewTab.tsx`)**
  - [x] 🟩 Update `deriveInterventionTriggers` to also pull from `deploymentPlan.phases` with status "planned" or "in-progress" — each becomes an upcoming entry with `outcome: "Upcoming"` and `action` set to the phase timeline string
  - [x] 🟩 Sort all entries: past first (resolved/achieved), then upcoming. Cap at 6 total.
  - [x] 🟩 Update the outcome badge rendering: add "Upcoming" → `badge-phase1` colour case

- [x] 🟩 **Step 5: Remove PhaseTimeline chart (`ClientDeploymentPlanTab.tsx`)**
  - [x] 🟩 Delete the `<PhaseTimeline phases={phases} />` render line
  - [x] 🟩 Remove the `PhaseTimeline` import

---

### Group B — People Tab + Interactions Grouping + Tab List

- [x] 🟩 **Step 6: Create `ClientPeopleTab.tsx` (merged Stakeholders + Champions)**
  - [x] 🟩 Create `frontend/src/components/client/ClientPeopleTab.tsx`
  - [x] 🟩 Render a single grid (1 col mobile, 2 col md+) combining `client.stakeholderMap` and `client.champions`
  - [x] 🟩 For stakeholder cards: name, role, priority badge (first word only), trust level bar (5-segment, colour by score), single Communication field (prefer `communicationStyle`, fall back to `commStyle`), notes
  - [x] 🟩 For champion cards: same card structure, replace priority badge with green "Champion" badge, add Star icon to name row
  - [x] 🟩 Section heading "Stakeholders" above the stakeholder grid, "Champions" above the champions grid — or interleave alphabetically if that reads better (discuss during execute if data is mixed)
  - [x] 🟩 Retain Playbook Contributions section at bottom if `client.playbookContributions` is present
  - [x] 🟩 Show placeholder if both arrays are empty

- [x] 🟩 **Step 7: Add month grouping to Interactions (`ClientInteractionsTab.tsx`)**
  - [x] 🟩 Group sorted interactions by `YYYY-MM` derived from `int.date`
  - [x] 🟩 Render a month label (e.g. "March 2026") as a section divider between groups, styled as `text-xs font-mono uppercase text-muted-foreground`
  - [x] 🟩 Preserve existing timeline line, icon nodes, and Add Interaction button

- [x] 🟩 **Step 8: Update `ClientDetail.tsx` tab list**
  - [x] 🟩 Replace `"Stakeholders"` and `"Champions"` in the `tabs` array with `"People"`
  - [x] 🟩 Add `ClientPeopleTab` import, remove `ClientStakeholdersTab` and `ClientChampionsTab` imports
  - [x] 🟩 Update tab content render: add `{activeTab === "People" && <ClientPeopleTab client={client} />}`, remove the two old renders

- [x] 🟩 **Step 9: Delete old tab files**
  - [x] 🟩 Delete `frontend/src/components/client/ClientStakeholdersTab.tsx`
  - [x] 🟩 Delete `frontend/src/components/client/ClientChampionsTab.tsx`

---

## Execution Groups

### Group A — Overview + Deployment Plan
Steps 1–5. Files: `ClientOverviewTab.tsx`, `ClientDeploymentPlanTab.tsx`.
All changes are isolated to the Overview and Deployment Plan tabs. Can be executed and reviewed independently.

```
/dev:execute Group A — Overview + Deployment Plan: Fix InfoCard long-value layout, remove duplicate adoption/open-issues display, add derived Next Action pill, enrich Intervention Triggers with upcoming phases, remove PhaseTimeline chart. Steps 1–5 in plans/todo/PLAN-027-client-detail-restructure.md.
```

### Group B — People Tab + Interactions + Tab List
Steps 6–9. Files: `ClientPeopleTab.tsx` (new), `ClientInteractionsTab.tsx`, `ClientDetail.tsx`, delete two old files.
Depends on nothing in Group A. Can run in parallel or after.

```
/dev:execute Group B — People Tab + Interactions: Create ClientPeopleTab.tsx merging Stakeholders and Champions (with trust bar, champion star badge, deduped comm field, playbook contributions), add month grouping to Interactions timeline, update ClientDetail.tsx tab list from 7 to 6 tabs, delete old ClientStakeholdersTab.tsx and ClientChampionsTab.tsx. Steps 6–9 in plans/todo/PLAN-027-client-detail-restructure.md.
```
