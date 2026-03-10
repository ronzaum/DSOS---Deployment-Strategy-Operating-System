# Action Plans Visible with Completion Status

**Overall Progress:** `100%`
**Addresses:** `issues/027-action-plans-visible-with-status.md` (Linear: RON-124)

## TLDR

Make action plans (generated from risk flagging) visible as a persistent flat list in the Deployment Board tab with lifecycle statuses (Open → In Progress → Completed), client tags, Claude-suggested contextual deadlines, and an archive fold for completed plans. Data persists in client markdown files and is never deleted.

## Critical Decisions

- **Location:** Action plans section lives inside the Board tab, below the priority queue — not a separate tab
- **Statuses:** Open → In Progress → Completed (three states, cycled via badge click)
- **Archive:** Completed plans collapse into an archive fold in the UI; markdown keeps `Status: Completed` forever (feeds pattern detection)
- **Deadline:** Claude suggests contextually based on risk specifics, not a fixed severity→days map
- **Sort order:** Date created, newest first (not by deadline)
- **View:** Flat list across all clients, each tagged with a client badge
- **Identifier:** Datetime timestamp (not just date) in heading to avoid collisions when multiple plans created same day

## Out of Scope

- **Claude Code archive command** — user wants archiving to work via Claude Code commands too, but this is future state and not blocking for this issue

## Tasks

### Group A — Backend (parser + API)

- [x] 🟩 **Step 1: Parse action plan blocks in client parser**
  - [x] 🟩 In `api/parsers/client.js` → `parseDeploymentPlan`: add an `else if` branch for headings starting with `Action Plan` (alongside existing `Method`, `Phase`, `Risk Register` branches)
  - [x] 🟩 Parse the heading format `Action Plan — {datetime} | Status: {status} | Deadline: {deadline}` — extract `datetime`, `status`, `deadline` strings. Datetime is ISO-ish: `2026-03-10T14:32`
  - [x] 🟩 **Backward compat:** Also handle old format `Action Plan — {date}` (no Status or Deadline). Default to `status: "Open"`, `deadline: ""`
  - [x] 🟩 Capture the body text (everything in the subsection body) as `body`
  - [x] 🟩 Collect into an `actionPlans` array on the returned object: `{ date, status, deadline, body }`
  - [x] 🟩 Return `actionPlans` alongside existing `method`, `phases`, `riskRegister` (default to `[]` if none found)

- [x] 🟩 **Step 2: Collect action plans cross-client in deployments parser**
  - [x] 🟩 In `api/parsers/deployments.js` → `buildDeploymentsResponse`: iterate clients, extract `client.deploymentPlan.actionPlans || []`, attach `clientSlug` and `clientName` to each
  - [x] 🟩 Flatten into a single `actionPlans` array, sorted by date descending (newest first)
  - [x] 🟩 Add `actionPlans` to the returned response object alongside `clients`, `features`, `priorityQueue`, `risks`

- [x] 🟩 **Step 3: Update flag-risk endpoint to write new markdown format**
  - [x] 🟩 In `api/server.js` → `POST /api/deployments/flag-risk`: update the Claude system prompt to include instruction: "End your response with a line: `Suggested deadline: YYYY-MM-DD` — choose a date based on the risk severity and specifics"
  - [x] 🟩 After receiving Claude response, extract the deadline from the last line (regex match `Suggested deadline: (\d{4}-\d{2}-\d{2})`), fall back to today + 7 days if not parseable
  - [x] 🟩 Change the action plan block write format from `### Action Plan — {date}\n{text}` to `### Action Plan — {datetime} | Status: Open | Deadline: {deadline}\n{text}` where datetime is `YYYY-MM-DDTHH:mm` (strip the deadline line from the body text so it's not duplicated)

- [x] 🟩 **Step 4: Add PATCH endpoint for action plan status updates**
  - [x] 🟩 New endpoint `PATCH /api/deployments/action-plans/status` — body: `{ clientSlug, date, status }` where `date` is the full datetime string (e.g. `2026-03-10T14:32`) and status is one of `Open`, `In Progress`, `Completed`
  - [x] 🟩 Read the client markdown file, find the `### Action Plan — {datetime}` heading line, replace the `Status: {old}` segment with the new status using string replacement
  - [x] 🟩 Write updated file back. Return `{ success: true, clientSlug, date, status }`
  - [x] 🟩 Validate: 400 if missing fields or invalid status, 404 if client file or action plan heading not found

### Group B — Frontend

- [x] 🟩 **Step 5: Add ActionPlan type and fetch action plans from API**
  - [x] 🟩 In `Deployments.tsx`: add `ActionPlan` interface — `{ clientSlug: string, clientName: string, date: string, status: string, deadline: string, body: string }`
  - [x] 🟩 Add `actionPlans` to the `DeploymentsData` interface
  - [x] 🟩 Add `actionPlans: []` to `FALLBACK_DEPLOYMENTS` in `frontend/src/data/fallbacks.ts` so the UI doesn't crash when API is down
  - [x] 🟩 After `handleFlagRisk` succeeds, invalidate/refetch deployments data so the new plan appears in the persistent list — `onRefresh()` was already in place

- [x] 🟩 **Step 6: Build ActionPlansSection component**
  - [x] 🟩 New component rendered in the Board tab content area, below the priority queue section
  - [x] 🟩 Section header: "Action Plans" with a count badge
  - [x] 🟩 Split plans into two groups: active (Open + In Progress) and archived (Completed)
  - [x] 🟩 Active plans rendered as cards, each showing:
    - Client name badge (use existing `KNOWN_CLIENTS` for display name)
    - Date created (formatted)
    - Status badge — clickable, cycles Open → In Progress → Completed. Calls `POST /api/deployments/action-plans/status` on click, updates UI via refetch
    - Deadline with urgency coloring: overdue = red text, ≤3 days = amber, otherwise muted
    - Plan body text — collapsed by default, click to expand
  - [x] 🟩 Archive fold at the bottom: "Archive ({count})" — collapsed by default, expands to show completed plan cards (same layout, status badge shows green checkmark, not clickable)

- [x] 🟩 **Step 7: Update ActionPlanDisplay post-generation behavior**
  - [x] 🟩 After flag-risk succeeds and the action plan is shown in the existing `ActionPlanDisplay` component, keep the display as-is (transient confirmation) but also refetch deployments data so the plan appears in the persistent `ActionPlansSection` — `onRefresh()` was already in place
  - [x] 🟩 Persistent section handles long-term visibility; dismiss on transient display retained for UX

## Execution Groups

**Group A — Backend (Steps 1–4):** Parser + API changes. Must complete first so the frontend has data to consume.

```
/dev:execute Group A — Backend: Parse action plan blocks from client markdown, collect cross-client in deployments response, update flag-risk to write new format with deadline, add PATCH endpoint for status updates. Steps 1–4 in plans/todo/PLAN-027-action-plans-visible-with-status.md.
```

**Group B — Frontend (Steps 5–7):** Types, ActionPlansSection component, integration with existing flag-risk flow. Depends on Group A.

```
/dev:execute Group B — Frontend: Add ActionPlan type, build ActionPlansSection component in Board tab (flat list, status cycling, deadline urgency, archive fold), wire up to API. Steps 5–7 in plans/todo/PLAN-027-action-plans-visible-with-status.md.
```
