# Intake Signal → Deployments Bridge + General Signals + Frontend Capture

**Overall Progress:** `100%`
**Addresses:** `issues/028-intake-signal-to-deployments-bridge.md` (Linear: RON-125)

## TLDR

Three connected features: (1) When `/intake-push` runs, product gaps also get written as action plan blocks in client markdown → instantly visible on the Deployments Board tab. (2) Inputs can be captured without a client — "General / Field Notes" for conference insights, industry observations, cross-client patterns. (3) A "New Signal" button on the Inputs page so anyone can capture signals from the frontend without Claude Code — paste raw notes or fill in fields manually.

## Critical Decisions

- **General inputs folder:** `data/inputs/general/` — same structure as client folders, treated as a valid slug throughout the system
- **Intake → Deployments bridge:** Writes a `### Action Plan` block to the relevant client markdown (or a general action plans file) during `/intake-push` — reuses existing action plan parsing from issue 027, no new data format
- **Frontend capture endpoint:** `POST /api/inputs/capture` — accepts raw text (parsed server-side with heuristics) or structured fields. Does NOT call Claude API (keeps it fast and dependency-free for the demo)
- **Source tag on action plans:** Action plans originating from intake get a `Source: Intake` marker in the body so they're visually distinguishable from risk-flagged plans on the Deployments page

## Tasks

### Group A — General Signals (data + API)

- [x] 🟩 **Step 1: Create general inputs folder and accept "general" as valid client**
  - [x] 🟩 Create `data/inputs/general/` directory with an empty `_summary.md`
  - [x] 🟩 In `api/server.js`: KNOWN_CLIENTS is imported from `api/parsers/inputs.js` — added there, propagates to all server endpoints automatically
  - [x] 🟩 In `api/parsers/inputs.js`: added `general: 'General'` to the KNOWN_CLIENTS object

- [x] 🟩 **Step 2: Frontend — add General card to Inputs page**
  - [x] 🟩 In `frontend/src/pages/Inputs.tsx`: added `{ slug: "general", name: "General / Field Notes" }` to the `KNOWN_CLIENTS` array
  - [x] 🟩 General card uses `Lightbulb` icon (amber) instead of the default — visually distinct in the all-clients grid

### Group B — Frontend Quick Capture

- [x] 🟩 **Step 3: API endpoint for quick capture**
  - [x] 🟩 New `POST /api/inputs/capture` endpoint in `api/server.js`. Body: `{ description, type?, discipline?, client? }`. Client defaults to `"general"` if omitted
  - [x] 🟩 Generates filename from today's date + slugified description, writes markdown file to `data/inputs/{client}/`
  - [x] 🟩 Extracts heuristic metadata, appends row to index.md, appends signal block to client `_summary.md`, regenerates root `_summary.md`
  - [x] 🟩 Returns `{ ok: true, filename, client }`

- [x] 🟩 **Step 4: Frontend — "New Signal" button and capture modal**
  - [x] 🟩 "New Signal" button in the Inputs page header (top-right), always visible
  - [x] 🟩 Dialog modal with fields: description (textarea, required), type (select), discipline (select), client (select — defaults to "General / Field Notes")
  - [x] 🟩 Submit calls `POST /api/inputs/capture`, shows toast on success, triggers data refetch
  - [x] 🟩 After successful capture, auto-navigates to the relevant client's input list

### Group C — Intake → Deployments Bridge

- [x] 🟩 **Step 5: Write action plan block during intake-push**
  - [x] 🟩 In `.claude/commands/intake/intake-push.md`: added Step 7 — writes `### Action Plan` blocks to client markdown under `## Deployment Plan` for product-gap and config-fix items. Format: `### Action Plan — {datetime} | Status: Open | Deadline: {date+7d}\n**Source:** Intake signal — {date}\n{summary}`
  - [x] 🟩 For general (non-client) signals: writes to `data/general_action_plans.md` (created seed file). Renumbered Steps 7→8→9 accordingly

- [x] 🟩 **Step 6: Include general action plans in deployments response**
  - [x] 🟩 In `api/parsers/deployments.js`: added `parseGeneralActionPlans()` — reads `data/general_action_plans.md`, parses `### Action Plan` headings with same regex as client.js, attaches `clientSlug: "general"` / `clientName: "General"`
  - [x] 🟩 Merged general action plans into `actionPlans` array, sorted date descending

- [x] 🟩 **Step 7: Frontend — show source tag on intake-originated action plans**
  - [x] 🟩 In `frontend/src/pages/Deployments.tsx` → `ActionPlansSection`: if body contains `**Source:** Intake`, renders a violet "From Intake" badge with Sparkles icon — visually distinct from risk-flagged plans
  - [x] 🟩 General action plans (`clientSlug === "general"`) show amber "General" badge instead of client name

## Execution Groups

**Group A — General Signals (Steps 1–2):** Data folder + API + frontend card for non-client inputs. No dependencies.

```
/dev:execute Group A — General Signals: Create data/inputs/general/ folder, add "general" as valid client in API and parsers, add General/Field Notes card to Inputs page. Steps 1–2 in plans/todo/PLAN-033-intake-signal-deployments-bridge.md.
```

**Group B — Frontend Quick Capture (Steps 3–4):** New capture endpoint + "New Signal" button/modal on Inputs page. Depends on Group A (needs "general" to be a valid client).

```
/dev:execute Group B — Frontend Quick Capture: Add POST /api/inputs/capture endpoint, build "New Signal" button and capture modal on Inputs page with description/type/discipline/client fields. Steps 3–4 in plans/todo/PLAN-033-intake-signal-deployments-bridge.md.
```

**Group C — Intake → Deployments Bridge (Steps 5–7):** Wire intake-push to write action plans + show them on Deployments. Depends on issue 027 being complete (action plans display).

```
/dev:execute Group C — Intake to Deployments Bridge: Update intake-push command to write action plan blocks to client markdown, parse general_action_plans.md in deployments parser, add source tag badge to ActionPlansSection. Steps 5–7 in plans/todo/PLAN-033-intake-signal-deployments-bridge.md.
```
