# PLAN-049: Playbook Overhaul — Compounding Knowledge Layer

**Overall Progress:** `100%`

## TLDR

Overhaul the Playbook page from a static reference wiki into a compounding knowledge layer.
Three deliverables: (1) redesign the page with superman blue identity, tight origin/learning/do-don't-do
format, (2) build a reusable PlaybookCallout component that surfaces relevant patterns in
client Issues and Deployment Plan tabs, (3) hook auto-compound into `/dsos:log-issue` so
resolved issues write candidate patterns back to the playbook.

Demo story: "Investors say get on more clients faster. The Playbook is how — every deployment
compounds, so the next one starts from everything we've already learned."

## Critical Decisions

- **Superman blue as Playbook identity:** New CSS variable `--playbook` (vibrant blue, ~217 90% 56%)
  used on the Playbook page accents AND on callout cards wherever patterns surface. Instantly
  recognizable as "this is from the Playbook."
- **Cut Metrics Benchmarks + Method Registry** from the page. Methods belong on Deployments.
  Benchmarks belong on Overview. The Playbook page shows only learned patterns.
- **Positive/Negative distinction:** Both use playbook blue border/background. Positive gets a
  green check icon + "Do this" label. Negative gets a red X icon + "Avoid this" label.
- **Pattern format:** Every pattern shows Origin (client + issue + date), the Learning (what
  happened), and Do / Don't Do (actionable takeaway). Confidence shows validation count.
- **Surfacing uses existing data:** Match patterns to clients by name (patterns already have
  `source` fields with client names). No new matching algorithm needed — string match on
  client name + issue category.
- **Auto-compound scope:** Only hook into the existing `/dsos:log-issue` command's resolution
  path. When an issue is resolved, append a candidate pattern to `resolution_patterns.md`.

## Tasks

### Group A — Foundation (CSS + Data)

- [x] 🟩 **Step 1: Add superman blue CSS variables**
  - [x] 🟩 Add `--playbook` and `--playbook-foreground` to both `:root` and `.dark` in `index.css`
  - [x] 🟩 Add `.badge-playbook` class (blue bg/border/text like existing badge pattern)
  - [x] 🟩 Add `.playbook-callout-positive` and `.playbook-callout-negative` classes (blue border, subtle blue bg, with green/red accent for do/don't)

- [x] 🟩 **Step 2: Add `type` field to playbook pattern data**
  - [x] 🟩 In `deployment_playbook.md`: add `- **Type:** Do` to each deployment pattern
  - [x] 🟩 In `resolution_patterns.md`: add `- **Type:** Do` or `- **Type:** Don't` to each resolution pattern (based on whether it describes what works or what failed)
  - [x] 🟩 Update `api/parsers/playbook.js` to parse the `Type` field into each pattern object

### Group B — Playbook Page Redesign

- [x] 🟩 **Step 3: Rewrite Playbook.tsx**
  - [x] 🟩 Remove Metrics Benchmarks section entirely
  - [x] 🟩 Remove Method Registry section entirely (drop the `/api/methods` fetch)
  - [x] 🟩 Update page header: "Playbook" title stays, subtitle becomes "Institutional memory. Every deployment makes the next one faster."
  - [x] 🟩 Add a summary stat bar at top: total patterns count, clients contributing, latest contribution date — using playbook blue accents
  - [x] 🟩 Redesign pattern cards to show: Origin (client link + issue ID + date), Learning (the narrative), Do/Don't Do (the actionable takeaway), Confidence (validated N times badge)
  - [x] 🟩 Use playbook blue for card accents (left border stripe, confidence badge, section headers)
  - [x] 🟩 Merge deployment patterns and resolution patterns into a single list, grouped by category (Adoption, Integration, Commercial, Deployment Method) instead of by source file
  - [x] 🟩 Each card shows Do/Don't with green check or red X icon alongside the blue treatment

### Group C — Playbook Callout Component + Client Surfacing

- [x] 🟩 **Step 4: Build PlaybookCallout component**
  - [x] 🟩 Create `frontend/src/components/PlaybookCallout.tsx` — a reusable card that takes a pattern object and renders it in superman blue with positive/negative indicator
  - [x] 🟩 Compact format: one-liner with pattern name, origin client, and do/don't label. Expandable to show full learning

- [x] 🟩 **Step 5: Surface callouts in ClientIssuesTab**
  - [x] 🟩 Fetch playbook data (already available via `/api/playbook`)
  - [x] 🟩 For each issue, match against playbook patterns where the pattern's `source` contains the current client name OR the pattern's category matches the issue's category
  - [x] 🟩 Render matched PlaybookCallout(s) inside the expanded issue detail, after existing fields

- [x] 🟩 **Step 6: Surface callouts in ClientDeploymentPlanTab**
  - [x] 🟩 Fetch playbook data
  - [x] 🟩 Match deployment patterns where source contains the client name or where the client type matches pattern's `appliesWhen`
  - [x] 🟩 Render a "Playbook Insights" section at the top of the deployment plan tab showing matched patterns

### Group D — Auto-Compound

- [x] 🟩 **Step 7: Hook auto-compound into issue resolution**
  - [x] 🟩 In the API's `/api/ingest/issue` PATCH handler: when an issue status is set to "Resolved" and has a `resolution` field, auto-append a candidate pattern to `data/playbook/resolution_patterns.md`
  - [x] 🟩 Pattern format: `### [Issue Title]` with Source (client + issue ID + date), Type (Do), Root cause, Resolution that works, Confidence (Low — single instance)
  - [x] 🟩 The playbook file watcher picks up the change → cache refreshes → frontend shows the new pattern on next poll

## Execution Groups

**Group A — Foundation** (Steps 1-2): CSS variables, badge classes, data field additions. Must complete first — everything else depends on the blue identity and type field.

```
/dev:execute Group A — Foundation: Add superman blue CSS variables, badge/callout classes, and type field to playbook data + parser. Steps 1-2 in plans/todo/PLAN-049-playbook-overhaul.md.
```

**Group B — Playbook Page** (Step 3): Full page rewrite. Depends on Group A for styles.

```
/dev:execute Group B — Playbook Page Redesign: Rewrite Playbook.tsx — cut Metrics/Methods, add summary stats bar, redesign pattern cards with origin/learning/do-don't format, superman blue accents, merge into category groups. Step 3 in plans/todo/PLAN-049-playbook-overhaul.md.
```

**Group C — Callout Surfacing** (Steps 4-6): Build component + integrate into client tabs. Depends on Group A for styles.

```
/dev:execute Group C — Callout Surfacing: Build PlaybookCallout component, surface in ClientIssuesTab (matched by client name/category) and ClientDeploymentPlanTab (matched by client type). Steps 4-6 in plans/todo/PLAN-049-playbook-overhaul.md.
```

**Group D — Auto-Compound** (Step 7): Hook resolved issues into playbook. Independent of B/C but should go last.

```
/dev:execute Group D — Auto-Compound: When an issue is resolved via API, auto-append a candidate pattern to resolution_patterns.md. Step 7 in plans/todo/PLAN-049-playbook-overhaul.md.
```
