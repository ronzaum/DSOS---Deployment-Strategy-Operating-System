# 021 — Inputs: Search Bar

**Type:** Feature
**Priority:** Normal
**Effort:** Small

## TL;DR

A search bar at the top of the Inputs page that filters across two categories — Summarised (the parsed index rows) and Raw Input (file content) — by keyword or person name. Client-side only, no AI.

## Current State

No search capability on the Inputs page. Finding a specific person or keyword requires manually scanning table rows or reading individual files via the raw viewer.

## Expected Outcome

- A search input at the top of the Inputs all-clients view (and optionally persisted into per-client view)
- Two search scopes toggled by a tab or toggle:
  - **Summarised** — searches across the parsed index rows (filename, type, people, keyPoints fields). Results show matching rows with their client name prepended.
  - **Raw** — fetches and searches the raw file content for each input. Results show filename + a snippet of the matching line. (Can be deferred to a follow-up if raw search is too slow with many files — summarised search is the MVP.)
- Search is client-side string matching (case-insensitive `includes`). No server-side endpoint needed for summarised search.
- Clearing the search restores the normal view

## Implementation Notes

**Frontend** (`frontend/src/pages/Inputs.tsx`):
- Add `searchQuery: string` and `searchScope: 'summarised' | 'raw'` state
- Render a search `<input>` at the top of `AllClientsView` (above the stat line)
- For **Summarised** scope: filter `data.index` (the flat InputRow array) by `query` across `file`, `people`, `keyPoints`, `type` fields. Display results in a flat table (same columns as per-client table) rather than the card grid.
- For **Raw** scope: on each keystroke (debounced 300ms), POST or GET against a new backend route `GET /api/inputs/search?q=...` that greps file content and returns `{ client, filename, line, snippet }[]`. (Scope this as a follow-up if effort is large.)
- Empty query → normal all-clients grid view

## Files

- `frontend/src/pages/Inputs.tsx` — search state, input, filtered results view
- `api/server.js` — (optional, Raw scope only) `GET /api/inputs/search?q=...`

## Notes

- Summarised search is pure frontend — implement this first as the MVP
- Raw search requires a backend grep route and should be treated as a follow-up (separate issue or phase 2 of this issue)
- Route ordering: if adding `GET /api/inputs/search`, register it before `GET /api/inputs/:client` to avoid Express treating "search" as a client slug
