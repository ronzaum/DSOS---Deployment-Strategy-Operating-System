# 035 — Move "New Signal" button next to "Compare" on Inputs page

**Type:** Improvement
**Priority:** Low
**Effort:** Small

## TL;DR

The "New Signal" button currently sits in the page header (top-right). It should be moved
down to sit right next to the "Compare" button in the capture tab content area, so both
action buttons are grouped together.

## Current State

- "New Signal" button is in the page-level header bar (line ~355-362 of Inputs.tsx)
- "Compare" button is in the capture tab content row (line ~1888-1895 of Inputs.tsx)
- The two buttons are visually separated — different sections of the page

## Expected Outcome

- "New Signal" button sits immediately next to "Compare" in the same row
- Page header has title + subtitle only, no floating button
- Both action buttons are grouped in the capture tab content area

## Key Files

- `frontend/src/pages/Inputs.tsx` — Move button from header to compare row

## Notes

- Quick cosmetic fix — just moving JSX, no logic changes
