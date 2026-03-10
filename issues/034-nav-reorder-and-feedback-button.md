# 034 — Nav reorder with section grouping + feedback request button

**Type:** Feature
**Priority:** Normal
**Effort:** Medium

## TL;DR

Two changes to the sidebar: (1) reorder nav items into logical sections matching the three-part
workflow, and (2) add a small bug icon button that opens a simple text field modal to submit
feedback/requests, which hits the API and creates a Linear issue in a new "DS-OS Requests" project.

## Current State

Nav order is flat and ungrouped:
Overview → Clients → Deployments → Assets → Inputs → Playbook → Knowledge

No way for a user to submit feedback or requests from the frontend.

## Expected Outcome

### Nav reorder
Grouped into sections with subtle dividers or labels:

```
Overview

── Workflow ──
Inputs
Deployments
Assets

── Reference ──
Clients
Playbook
Knowledge
```

### Feedback button
- Small bug icon (lucide `Bug`) in the sidebar footer area (near the RZ avatar / connection indicator)
- Click opens a Dialog with a single text field and submit button
- Submit POSTs to a new API endpoint (`POST /api/feedback`) with the text
- API creates a Linear issue in a new "DS-OS Requests" project (needs project created in Linear first)
- Success/error toast or inline confirmation

## Key Files

- `frontend/src/components/AppSidebar.tsx` — Nav item order, section grouping, bug icon button
- `frontend/src/components/ui/dialog.tsx` — Reuse existing Dialog component for the modal
- `api/server.js` — New `POST /api/feedback` endpoint, Linear GraphQL call
- `api/.env` — May need a new `LINEAR_REQUESTS_PROJECT_ID` env var

## Notes

- Linear integration pattern already exists in `server.js` for intake push — reuse that GraphQL approach
- Need to create the "DS-OS Requests" project in Linear and grab the project ID
- Section labels in nav should be subtle (muted text, small font) — not full headers
