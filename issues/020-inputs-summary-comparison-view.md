# 020 — Inputs: Summary Comparison View

**Type:** Feature
**Priority:** Normal
**Effort:** Medium

## TL;DR

A view that places two or more client `_summary.md` files side-by-side so Ron can compare deployment status, open items, and patterns across clients without switching tabs.

## Current State

Each client's summary is only accessible by drilling into that client's per-client view. There is no way to view or compare summaries across clients simultaneously.

## Expected Outcome

- A "Compare" mode accessible from the Inputs all-clients view (e.g. a button or toggle in the header)
- Allows selecting 2–3 clients to compare side-by-side
- Each column shows that client's `_summary.md` content in the same monospace block format already used in the per-client view
- No AI synthesis — this is a raw display of the existing summary files placed in columns
- Dismissible / toggle back to the standard grid view

## Implementation Notes

**Backend** — reuse the existing `GET /api/inputs/:client` route; the `summary` field is already returned. No new routes needed — fetch each selected client in parallel from the frontend.

**Frontend** (`frontend/src/pages/Inputs.tsx`):
- Add `compareMode: boolean` state and `compareClients: string[]` state (max 3)
- In all-clients view, add a "Compare" button in the header that toggles `compareMode`
- In compare mode, render client checkboxes on the card grid (or a multi-select) to add clients to the comparison set
- Render selected clients' summaries in a responsive column layout (CSS grid, 1–3 cols)
- "Exit compare" returns to standard view

## Files

- `frontend/src/pages/Inputs.tsx` — add compare mode state, selection UI, and column layout

## Notes

- Start with a max of 3 clients in compare mode to keep the layout readable
- The summary content is already fetched as part of `GET /api/inputs/:client` — no additional parsing needed
