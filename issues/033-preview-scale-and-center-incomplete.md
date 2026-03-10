# 033 — Asset preview still not scaling/centering pages correctly

**Type:** Bug
**Priority:** High
**Effort:** Medium

## TL;DR

Issue 032 attempted to fix page scaling in the asset preview iframe, but pages still aren't
fully visible or centered. Content is cut off on multiple asset types (Kickoff Decks, Progress
Reports, Feature Walkthroughs) and pages are not horizontally/vertically centered in the
preview container.

## Current State

- Pages are still clipped — full content not visible in the iframe
- Content is not centered (appears anchored top-left)
- Affects all asset types: Kickoff Decks (7 pages), Progress Reports (5 pages), Feature Walkthroughs
- The scale-to-fit logic from 032 is either not applying correctly or not accounting for
  all page dimensions / aspect ratios
- Visible in screenshots: cover pages, content pages, and back pages all show clipping

## Expected Outcome

- Every page of every asset fits entirely within the preview container — no clipping
- Pages are horizontally and vertically centered in the preview area
- Works across all asset types and page counts (5-page, 7-page, etc.)
- Dynamic — adapts to window resize

## Files

- `api/server.js` — bridge script with scale logic
- `frontend/src/pages/Assets.tsx` — DraftViewer component / iframe rendering

## Notes

- This is a follow-up to issue 032 which was marked done but didn't fully resolve the problem
- The scale calculation may need to account for both width AND height (fit smallest dimension)
- Centering likely needs `margin: auto` or flexbox/grid centering on the scaled content
