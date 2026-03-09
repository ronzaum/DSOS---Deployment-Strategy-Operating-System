# PLAN-030: Deployments Page — Part 2 of DS-OS Workflow

**Overall Progress:** `100%`

## TLDR

New `/deployments` page with two tabs — **Deployment Board** (client-centric operations) and **Feature Tracker** (product-centric operations). Five concrete actions that write back to markdown via the API. Each action has clear trigger → input → output → push. UI guide popovers per action. Fake Slack/Linear buttons. This is Part 2 of the DS-OS workflow: "What do we do about it?" (prioritize, sequence, assign, unblock).

Addresses `issues/008-capabilities-dashboard-page.md` (subsumed — the Feature Tracker tab covers its scope and more).

## Critical Decisions

- **Single page, two tabs** — `/deployments` with Deployment Board + Feature Tracker tabs. Not two separate pages.
- **Frontend writes data** — first time the frontend writes back to markdown via API POST routes. Inputs was read-only + AI generation. Deployments is operational — actions mutate state.
- **Linear integration simulated** — fake button with Linear icon. Writes to markdown. Real Linear API connection noted as future capability.
- **Slack integration simulated** — fake button with Slack icon. Shows target channel. No actual Slack API.
- **Data derived, not manual** — priority scores, risk flags, readiness assessments computed from existing client markdown data. DS can override/promote manually.
- **Priority ranking order** — blocking issues > declining adoption > upcoming renewal > open risks > stale phase (no progress in X weeks).
- **Overview left untouched** — this plan does not modify the Overview page. That's a separate future task.

---

## Tasks

### Group A — Foundation (data layer + routing + skeleton)

- [x] 🟩 **Step 1: API endpoints for deployment data**
  - [x] 🟩 Create `api/parsers/deployments.js` — reads all 5 client markdown files + `structured_product.md`, computes: priority scores per client (using ranking formula), risk register (extracted from client Risk Register tables), feature status matrix (7 features × 5 clients from Deployment State sections), phase timeline per client
  - [x] 🟩 Add `GET /api/deployments` endpoint in `server.js` — returns `{ clients: [...], features: [...], priorityQueue: [...], risks: [...] }`
  - [x] 🟩 Add to chokidar watch so deployment data refreshes when client files change

- [x] 🟩 **Step 2: Write-back API routes**
  - [x] 🟩 `POST /api/deployments/reprioritize` — accepts `{ clientSlug, manualPriority?, reason }`, writes priority override to client markdown file under a new `## Priority Override` section
  - [x] 🟩 `POST /api/deployments/flag-risk` — accepts `{ clientSlug, description, severity }`, appends to client's Risk Register table, calls Claude to generate action plan (recommended response + resolution pattern match from `resolution_patterns.md` + draft comms), returns generated plan
  - [x] 🟩 `POST /api/deployments/advance-phase` — accepts `{ clientSlug }`, reads client's success criteria and current metrics, returns `{ eligible: bool, gaps: [...], brief?: string }`. If eligible, advances phase in markdown + generates Phase X+1 kickoff brief via Claude
  - [x] 🟩 `POST /api/deployments/assign-feature` — accepts `{ featureId, clientSlug, targetPhase }`, updates client's Deployment State (adds feature to target phase list), updates feature's deployment status
  - [x] 🟩 `POST /api/deployments/mark-ready` — accepts `{ featureId }`, updates feature status in `structured_product.md` to "Ready to pilot", returns notification payload

- [x] 🟩 **Step 3: Frontend route + nav + skeleton page**
  - [x] 🟩 Create `frontend/src/pages/Deployments.tsx` — two-tab layout (Deployment Board / Feature Tracker), tab state management, loading skeleton. Tabs are connected: clicking a client name anywhere in Feature Tracker scrolls/navigates to their priority card on Deployment Board; clicking a feature name on Deployment Board switches to Feature Tracker and highlights that feature.
  - [x] 🟩 Add `/deployments` route in `App.tsx`
  - [x] 🟩 Add "Deployments" nav item in `AppSidebar.tsx` with `Rocket` icon from lucide, positioned after Clients and before Assets
  - [x] 🟩 Add fallback data in `frontend/src/data/fallbacks.ts` for deployments endpoint

### Group B — Deployment Board tab (client-centric, actions 1-3)

- [x] 🟩 **Step 4: Priority Queue with scoring**
  - [x] 🟩 Ranked list of all 5 clients with visible score breakdown (bar or pill showing weight of each factor: blocking issues, adoption trend, renewal proximity, open risks, phase staleness)
  - [x] 🟩 Each card shows: client name, phase, health dot, score breakdown, auto-generated action items (2-3 concrete next steps derived from the client's current state — e.g., "Schedule QA review call", "Check adoption on cross-discipline review", "Prepare Phase 3 scoping brief")
  - [x] 🟩 "Override priority" button — opens inline form with reason field, saves via `POST /api/deployments/reprioritize`, shows manual override badge after

- [x] 🟩 **Step 5: Risk flagging with action plan generation**
  - [x] 🟩 Risk register panel below priority queue — shows all active risks across clients (pulled from client Risk Register tables), severity badges (blocking/degrading/monitoring)
  - [x] 🟩 "Flag new risk" button — opens form (client, description, severity) → calls `POST /api/deployments/flag-risk` → Claude generates action plan → result displays inline: recommended response, matched resolution pattern from playbook, draft comms (email template or call agenda)
  - [x] 🟩 "Push to Slack" button on each generated action plan — Slack icon, shows target channel name (e.g., "#deployments-syska"), fake click shows toast "Pushed to Slack" with checkmark. Does not actually call Slack API.

- [x] 🟩 **Step 6: Phase transition with proof gate**
  - [x] 🟩 Per-client "Advance Phase" button (visible when client is mid-phase) — calls `POST /api/deployments/advance-phase`
  - [x] 🟩 Proof gate UI: shows success criteria checklist with current values vs targets (e.g., "Adoption: 78% / target 85%"). Green check if met, red X if not. Phase cannot advance until all criteria pass.
  - [x] 🟩 On success: phase advances, Phase X+1 kickoff brief generated and displayed in a modal. Brief contains: features coming next, new targets, what client needs to know.
  - [x] 🟩 Three push buttons on the generated brief: "Push to Slack" (Slack icon + channel), "Push to Linear" (Linear icon, fake — creates toast), "Export" (placeholder for Part 3 asset creation)

### Group C — Feature Tracker tab (product-centric, actions 4-5)

- [x] 🟩 **Step 7: Feature Status Board**
  - [x] 🟩 All 7 features listed as cards with status badge (Planned → In Dev → Beta → Live), discipline tags, deployment count ("deployed at 3/5 clients")
  - [x] 🟩 Feature × Client deployment matrix — grid showing each feature's status per client (not deployed / in progress / live / N/A). Color-coded cells. Clicking a cell opens detail.
  - [x] 🟩 "Assign to client" action on each feature — dropdown to select client + target phase → compatibility gate checks discipline match, prerequisites, and client phase before allowing assignment (shows warning if incompatible) → calls `POST /api/deployments/assign-feature` → matrix updates, client deployment plan updates

- [x] 🟩 **Step 8: Readiness + notifications**
  - [x] 🟩 Per-feature readiness assessment panel — shows what's needed before the feature can pilot at the next client (e.g., "Needs: NCC code mapping for SJB", "Needs: tolerance tuning for GPD"). Derived from client constraint maps + feature gaps in `structured_product.md`
  - [x] 🟩 "Mark ready to pilot" button per feature — calls `POST /api/deployments/mark-ready` → status changes to "Ready" → notification banner appears at top of Deployment Board tab: "3D Model QC is now ready to pilot → Assign to a client"
  - [x] 🟩 Request queue — pulls from `data/inputs/*/translations/` to show client feature requests mapped to features, ranked by cross-client demand count. Each request row has "Link to feature" action that associates it with a feature (writes back to markdown). Not just info — the link action is how signals become feature assignments.

### Group D — UI polish + guide system + Part 3 placeholder

- [x] 🟩 **Step 9: Action guide popovers**
  - [x] 🟩 Small "?" button next to each of the 5 action buttons. Click opens a popover with step-by-step guide: what the action does, what input is needed, what output is generated, where the result goes. 3-5 bullet points max per guide.
  - [x] 🟩 Consistent popover component reused across all 5 actions — `ActionGuide` component that accepts title + steps array

- [x] 🟩 **Step 10: "Generate Weekly Brief" PDF button (Part 3 placeholder)**
  - [x] 🟩 Add button at top of Deployment Board tab — PDF icon + "Generate Weekly Deployment Brief" label. On click: toast "Coming in Part 3 — Assets". Button is styled and positioned but non-functional.
  - [x] 🟩 Note in CLAUDE.md Part 3 section: "Weekly deployment brief PDF — triggered from Deployments page, generates Monday overview of all active deployments, priorities, risks, and actions. Must be configured when Part 3 is developed."

- [x] 🟩 **Step 11: Visual hierarchy + integration badges**
  - [x] 🟩 Visual hierarchy pass — every section has clear header, action buttons are prominent (primary color, not muted), data panels are secondary. No orphan text or unexplained labels. Sections separated with clear borders/spacing. Same design language as Inputs page.
  - [x] 🟩 Slack badge component — Slack icon + channel name, consistent across all push-to-Slack buttons
  - [x] 🟩 Linear badge component — Linear icon + "Create issue" label, consistent across all push-to-Linear buttons
  - [x] 🟩 Notification banner component — slides in at top of relevant tab when a cross-tab event occurs (feature ready → shows on Deployment Board)
  - [x] 🟩 Loading/generating states for all Claude-powered actions (risk action plan, phase brief) — spinner + "Generating..." text, same pattern as Inputs translation generation

---

## Execution Groups

### Group A — Foundation
Steps 1–3. API data layer, write-back routes, frontend skeleton + routing + nav.
Must complete first — everything else depends on the API and page shell.

```
/dev:execute Group A — Foundation: API deployments parser + 5 write-back POST routes + Deployments.tsx skeleton page with two tabs + route + nav item + fallback data. Steps 1–3 in plans/todo/PLAN-030-deployments-page.md.
```

### Group B — Deployment Board
Steps 4–6. Priority queue with scoring + risk flagging with AI action plan + phase transition with proof gate. All three actions write via POST routes from Group A.

```
/dev:execute Group B — Deployment Board tab: Priority queue with visible scoring + auto-generated action items, risk flagging with Claude action plan generation + Slack push button, phase transition with proof gate UI + kickoff brief generation + push buttons. Steps 4–6 in plans/todo/PLAN-030-deployments-page.md.
```

### Group C — Feature Tracker
Steps 7–8. Feature status board with deployment matrix + assign action, readiness assessment + mark-ready notification, request queue from inputs signals.

```
/dev:execute Group C — Feature Tracker tab: Feature status cards + client deployment matrix + assign-to-client action, readiness assessment panel + mark-ready-to-pilot with cross-tab notification, request queue pulling from inputs translations with link-to-feature action. Steps 7–8 in plans/todo/PLAN-030-deployments-page.md.
```

### Group D — UI Polish + Part 3 Placeholder
Steps 9–11. Action guide popovers, PDF button placeholder, integration badge components, notification banner, loading states.

```
/dev:execute Group D — UI polish: ActionGuide popover component for all 5 actions, "Generate Weekly Brief" PDF button (Part 3 placeholder with toast), Slack/Linear badge components, notification banner for cross-tab events, loading/generating states for Claude-powered actions. Steps 9–11 in plans/todo/PLAN-030-deployments-page.md.
```
