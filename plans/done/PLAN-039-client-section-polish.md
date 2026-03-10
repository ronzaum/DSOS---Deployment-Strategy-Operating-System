# PLAN-039: Client Section Polish

**Overall Progress:** `100%`

## TLDR

Polish the client section frontend: add two summary charts to the landing page, shrink the client cards, reorder and align the Overview tab, add a timeline visual to the Deployment Plan tab, and do a light Constraint Map cleanup.

## Critical Decisions

- **Simulated adoption history data**: Hardcode ~4-6 monthly data points per client in the frontend for the line chart. No backend changes — demo data only.
- **Shorten long markdown values**: Edit the actual markdown files (Success Criteria, Features Live) to be concise phrases rather than truncating in the UI.
- **Section reorder in Overview**: Next Action → KPI Indicators → Intervention Triggers → Info Cards (Profile/Commercial/Deployment State) → Quick Metrics.
- **Assets tab deferred**: Not in this scope — can be added in a future iteration.
- **Risk register date column**: Add "Date Logged" display column. Data is static from markdown; live updates are future work.

## Execution Groups

**Group A — Landing Page** (Steps 1–3): Charts and card sizing on `/clients`.
**Group B — Overview Tab** (Steps 4–7): Reorder, alignment, data cleanup.
**Group C — Deployment Plan + Constraint Map** (Steps 8–10): Timeline visual, risk date column, constraint map polish.

## Tasks

### Group A — Landing Page

- [x] 🟩 **Step 1: Add contract value bar chart component**
  - [x] 🟩 Create `frontend/src/components/charts/ContractValueChart.tsx` — recharts `BarChart` with one bar per client, labelled by client name, value in $ on Y axis
  - [x] 🟩 Props: `clients: ClientSummary[]` — parse contract string (e.g. "$150k") to numeric value

- [x] 🟩 **Step 2: Add adoption growth line chart component**
  - [x] 🟩 Create `frontend/src/components/charts/AdoptionGrowthChart.tsx` — recharts `LineChart` with one line per client, X axis = months, Y axis = adoption %
  - [x] 🟩 Hardcode simulated monthly adoption data for all 5 clients (SJB stays at 0/null until recent months, Four Creeks ramps slowly, Syska leads)

- [x] 🟩 **Step 3: Update ClientList.tsx**
  - [x] 🟩 Add a two-column chart row above the cards grid (both charts side by side, stack on mobile)
  - [x] 🟩 Shrink cards: reduce `p-5` to `p-4`, reduce vertical spacing, tighten font sizes
  - [x] 🟩 Align all text in cards consistently (labels left-aligned, values right-aligned or mono-spaced)

### Group B — Overview Tab

- [x] 🟩 **Step 4: Shorten long values in client markdown files**
  - [x] 🟩 `syska_hennessy.md`: Shorten Success Criteria to ~40 chars, shorten Features Live to a count + short list
  - [x] 🟩 `gpd_group.md`: Same treatment
  - [x] 🟩 `auld_white.md`: Same treatment
  - [x] 🟩 `four_creeks.md`: Same treatment
  - [x] 🟩 `sjb.md`: Same treatment

- [x] 🟩 **Step 5: Remove decorative fields from Overview**
  - [x] 🟩 Remove "Founded" and "Date Created" from the Profile `rows` array in `ClientOverviewTab.tsx`

- [x] 🟩 **Step 6: Reorder Overview sections**
  - [x] 🟩 Move KPI Indicators block above the info cards grid (after Next Action pill)
  - [x] 🟩 Move Intervention Triggers block below KPIs, above info cards grid
  - [x] 🟩 Final order: Next Action → KPI Indicators → Intervention Triggers → Profile/Commercial/Deployment State grid → Quick Metrics

- [x] 🟩 **Step 7: Align info cards consistently**
  - [x] 🟩 Make Profile, Commercial, Deployment State cards use the same `InfoCard` component (Deployment State currently uses custom JSX)
  - [x] 🟩 Set all three cards to equal min-height via CSS so they align in the grid
  - [x] 🟩 Ensure KV rows use consistent `text-sm` sizing and `justify-between` alignment (fix the `KV` component's long-value stacking threshold — either raise it or remove stacking)

### Group C — Deployment Plan + Constraint Map

- [x] 🟩 **Step 8: Replace phase cards with timeline visual**
  - [x] 🟩 In `ClientDeploymentPlanTab.tsx`, replace the `grid grid-cols-3` phase cards with a vertical timeline layout
  - [x] 🟩 Each phase: icon on a vertical line (connecting bar between phases), phase name, date/timeline to the right, items listed below
  - [x] 🟩 Status coloring stays (green complete, amber in-progress, grey planned)

- [x] 🟩 **Step 9: Add "Date Logged" column to risk register**
  - [x] 🟩 Add a `dateLogged` field to the `DeploymentRisk` type in `frontend/src/types/client.ts`
  - [x] 🟩 Parse date from risk entries in `api/parsers/client.js` (add column to markdown risk tables if not present)
  - [x] 🟩 Display "Date Logged" as the first column in the risk register table

- [x] 🟩 **Step 10: Constraint Map light cleanup**
  - [x] 🟩 Read `ClientConstraintMapTab.tsx`, identify spacing/alignment inconsistencies, fix them (consistent padding, aligned table columns, uniform section spacing)
