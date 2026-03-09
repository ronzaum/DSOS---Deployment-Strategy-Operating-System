# ISSUE-006: Frontend issue creator — quick-capture input page for feature requests

- **Type:** Feature
- **Priority:** High
- **Effort:** Medium
- **Status:** Incomplete — to be explored
- **Created:** 2026-03-08

---

## TL;DR

Build a frontend page (and corresponding API endpoint) where the DS can quickly input a feature request, bug, or observation and have the system create a structured issue on the fly. Faster than opening Claude Code each time — just a text box, some tags, and go.

---

## Problem

The DS workflow needs a quick-capture mechanism. During or after a client call, the DS spots something — a feature gap, a bug, a client request — and needs to log it immediately. Currently there's no fast path: you'd need to open Claude Code, write markdown, or manually create a file.

The frontend should have a simple input page that:
1. Takes free text + metadata
2. Creates a structured issue
3. Optionally enriches it with AEC context (→ Issue-003 pipeline)
4. Saves it and optionally pushes to Linear

---

## Proposed Behaviour

### Frontend Page (`/issues/new` or `/create-issue`)

**Input fields:**
- **Title** — short description
- **Description** — free text (what's the problem, what should the feature do)
- **Source** — dropdown: client call, checklist review, competitor analysis, own observation, user feedback
- **Client** — dropdown of 5 clients (optional — may not be client-specific)
- **Discipline** — multi-select: MEP, Structural, Architectural, Civil, Fire/Life Safety, Coordination
- **Priority** — Low / Medium / High / Critical
- **Type** — Feature request / Bug / Improvement / Observation

**Actions:**
- **Quick save** — creates markdown issue in `data/edit_requests/` or `issues/`
- **Enrich** — runs AEC knowledge enrichment (cross-references against knowledge base, suggests related codes/standards, identifies affected clients)
- **Generate outputs** — triggers Issue-003 pipeline (create deck, deployment plan, etc.)
- **Push to Linear** — creates issue in Linear via API (uses existing `LINEAR_API_KEY` in `.env`)

### API Endpoint

`POST /api/issues`
- Accepts issue data
- Saves as markdown file with auto-incrementing ID
- Optionally pushes to Linear
- Returns created issue

`GET /api/issues`
- Lists all issues
- Filterable by status, priority, client, discipline

---

## Two Access Points (recap)

| Access | When to use |
|--------|------------|
| **Frontend page** (`/create-issue`) | Day-to-day quick capture — faster than opening terminal |
| **Slash command** (`/create-issue` in Claude Code) | When already working in Claude Code — mid-conversation capture |

Both should produce the same output format and save to the same location.

---

## Integration Points

- Issue-003 (feature pipeline) — this is the quick-capture entry point, Issue-003 is the full enrichment pipeline
- Linear API — push issues to the team's issue tracker
- `issues/` directory — local storage for issue files
- Frontend sidebar — add "Create Issue" link or button
- Issue-002 (checklist parser) — parsed checklist items could auto-populate this form

---

## Open Questions

- Should the issue list page also exist in the frontend? (Browse all issues, filter, sort)
- Should issues auto-number (002, 003...) or use a different ID scheme?
- How much enrichment happens automatically vs on-demand?
- Should the form support file attachments (screenshots, PDFs)?
- Does the existing `data/edit_requests/` directory serve this purpose already?

---

## Notes

- This is about speed — the value is in capturing things quickly before they're forgotten, not in producing perfect issues on first pass.
- The enrichment step (AEC knowledge cross-reference) is optional and can be triggered after initial capture.
- The Linear integration is already partially set up (`api/.env` has `LINEAR_API_KEY`, `LINEAR_TEAM_ID`, `LINEAR_PROJECT_ID`).
- The existing `/create-issue` slash command in Claude Code is for development issues — this new one is for DS workflow issues (product features, client requests, deployment observations).
