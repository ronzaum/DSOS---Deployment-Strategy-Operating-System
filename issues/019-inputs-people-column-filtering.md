# 019 — Inputs: People Column Includes Structured AI Team Members

**Type:** Bug
**Priority:** Normal
**Effort:** Small

## TL;DR

The People column in the inputs table currently strips out or omits Structured AI team members from meeting notes. A meeting note attendee list should include everyone present — client-side and Structured AI-side — so the record is complete.

## Current State

When a meeting note is parsed, the People field in the index row appears to capture only the client-side attendees. Structured AI attendees (Raymond, Issy, Brandon, Patra) present in the same document are either excluded by the parser or not surfaced in the table.

## Expected Outcome

- The People field includes all named participants in the document regardless of which organisation they belong to
- Structured AI team members are listed exactly as named in the source (no filtering or normalisation that removes them)
- For document types where "people" is less relevant (e.g. a raw checklist with no attendees), the field correctly shows "—"

## Implementation Notes

**Parser** (`api/parsers/inputs.js`) — check the logic that extracts or filters the People field:
- If the parser extracts a `people` array, confirm it does not filter against a known-clients list or exclude internal names
- If extraction is regex/heuristic based, ensure it captures lines like "Attendees: Raymond Zhao, Issy Greenslade, John Smith" in full

**No frontend change required** — the table already renders `row.people` verbatim; the fix is upstream in the parser.

## Files

- `api/parsers/inputs.js` — review and fix people extraction logic

## Notes

- Verify against `data/inputs/syska_hennessy/` files — the Syska checklist calls include Brandon (Structured AI CTO) so he should appear in those records
