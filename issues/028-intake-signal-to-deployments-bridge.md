# 028 — Intake Signal → Deployments Bridge + General Signals

**Type:** Feature
**Priority:** High
**Effort:** Medium

## TL;DR

Two connected gaps: (1) When a signal is captured via `/intake` and pushed via `/intake-push`, it should automatically surface on the Deployments page as a flagged action item — currently intake and deployments are disconnected data paths. (2) Signals should be capturable without a client context — conference insights, industry observations, feature ideas from events. Currently every input must belong to a client.

## Current State

- `/intake` writes parsed signals to `data/signals/` → shows on the Intake page
- `/intake-push` packages signals into a product brief + Linear issues
- Deployments page Board tab has an Action Plans section but it reads from `data/clients/*.md` action plan blocks
- No bridge between a pushed signal and the Deployments page — they're disconnected data paths
- Inputs page assumes every input belongs to a client folder (`data/inputs/{client}/`)
- No way to capture a general product insight, conference takeaway, or cross-client pattern
- Example: "liability/accountability tracking came up 200+ times in interviews" — has no home in the current system

## Expected Outcome

### 1. Intake → Deployments bridge

When `/intake-push` runs:
1. Signal is packaged into product brief + Linear issue (existing behaviour)
2. **New:** If the signal contains a product gap or feature request, an action item is written to the relevant client's markdown file under `### Action Plans`
3. **New:** If the signal is not client-specific, it's written to a cross-client action plan section or a general signals queue visible on Deployments
4. The Deployments page Board tab immediately shows the new action item with source tag (e.g., "From: Intake — 2026-03-10")

#### Flow

```
/intake → data/signals/ → Intake page (existing)
                        ↓
/intake-push → product brief + Linear (existing)
             → action plan in client markdown → Deployments page (NEW)
```

### 2. General signals (not client-specific)

#### Data layer
- New folder: `data/inputs/general/` (or `data/inputs/_general/`)
- Same structure as client folders: raw files, translations, signals, brief items
- `data/inputs/index.md` supports rows where Client = "General" or "Field Notes"

#### API changes
- `GET /api/inputs` returns general inputs alongside client inputs
- `GET /api/inputs/general` returns the general input list
- `POST /api/inputs/upload` accepts `client: "general"` as a valid target

#### Frontend changes
- Inputs page all-clients grid shows a "General / Field Notes" card alongside the 5 client cards
- Same drill-down: list of inputs, file viewer, upload
- Visual distinction (different icon or colour)

#### Intake command
- `/intake` can be run without a client context — signal tagged as general
- General signals still flow through `/intake-push` into product briefs and Linear issues
- General signals that get pushed also appear on Deployments via the bridge (part 1)

### 3. Frontend quick capture (non-CLI path)

A "New Signal" button on the Inputs page so team members who don't use Claude Code can capture signals directly from the dashboard.

#### Two modes
- **Raw paste** — paste unstructured notes (meeting scribble, voice memo transcript, conference takeaway) and the system generates structured tags via the API
- **Manual entry** — fill in fields directly: type, discipline, priority, description, client (optional — defaults to "General")

#### API changes
- `POST /api/inputs/capture` — accepts either `{ raw: "..." }` or `{ structured: { type, discipline, priority, description, client? } }`
- Raw mode calls Claude to parse and tag, returns structured result for confirmation before saving
- On save, writes to `data/inputs/{client}/` or `data/inputs/general/` and updates `data/inputs/index.md`

#### Frontend changes
- "New Signal" button in Inputs page header (visible on all-clients grid view)
- Modal or slide-out panel with two tabs: "Paste Notes" / "Manual Entry"
- After submission, new signal appears in the relevant client or General list immediately

#### Same pipeline
- Captured signals flow through the same intake pipeline — pushable to Linear, product briefs, and Deployments via the bridge

## Relevant Files

- `.claude/commands/intake/intake.md` — support no-client-context mode
- `.claude/commands/intake/intake-push.md` — add step to write action plan to client markdown
- `api/parsers/client.js` — already parses action plans (issue 027)
- `api/parsers/deployments.js` — already collects action plans across clients (issue 027)
- `api/parsers/inputs.js` — handle "general" as a valid client slug
- `api/server.js` — ensure input endpoints accept "general"
- `frontend/src/pages/Inputs.tsx` — add General card to all-clients grid + "New Signal" button/modal
- `frontend/src/pages/Deployments.tsx` — already has ActionPlans section (issue 027)
- `data/inputs/` — add `general/` folder
- `data/clients/*.md` — action plan blocks

## Dependencies

- Issue 027 (Action Plans Visible with Status) — the Deployments page needs to display action plans first

## Notes

- Demo-critical: shows full loop from field signal to team visibility
- The action plan written by intake-push should include a source tag so the team knows it originated from a client signal, not from a manual risk flag
- The liability/accountability idea is the perfect test case: it's a cross-client pattern captured from field interviews, not tied to one firm
- Keep the same intake pipeline — just remove the hard requirement for a client context
