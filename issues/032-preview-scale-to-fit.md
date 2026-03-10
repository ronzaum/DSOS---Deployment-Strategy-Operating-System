# 032 — Asset preview: scale page content to fit preview container

**Type:** Bug
**Priority:** High
**Effort:** Small

## TL;DR

HTML preview in the DraftViewer iframe shows content at full (document) size, but the preview
container is much smaller. User only sees ~40% of each page. Content needs to be scaled down
to fit 100% of the page within the visible preview area.

## Current State

- The iframe renders the HTML at its native resolution (e.g. A4/letter page width)
- The preview panel is ~65% of the screen width minus padding
- No CSS `transform: scale()` or `zoom` is applied to fit content to the container
- Result: user sees top-left ~40% of the page, rest is clipped (scroll is disabled)

## Expected Outcome

- Each page scales down to fit entirely within the iframe's visible area
- The full page is visible at all times — no clipping, no scrolling
- Scaling should be dynamic (works at any window size)

## Files

- `api/server.js` — bridge script injected into HTML (~line 647), where scale CSS should
  be calculated and applied
- `frontend/src/pages/Assets.tsx` — `DraftViewer` component, iframe element (~line 526)
