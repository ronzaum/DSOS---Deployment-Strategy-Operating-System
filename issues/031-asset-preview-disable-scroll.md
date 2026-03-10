# 031 — Asset preview: disable scroll, page-only navigation via arrows

**Type:** Improvement
**Priority:** Normal
**Effort:** Small

## TL;DR

HTML previews in the DraftViewer (used by both Generate and Library tabs) still allow the
user to scroll within the iframe. Only arrow-based page navigation should be permitted —
no scrolling.

## Current State

- `DraftViewer` injects `overflow: hidden` into the iframe body, but browsers still allow
  scroll gestures (wheel, touch, drag) on the iframe element itself.
- When `totalPages === 1`, the arrow nav bar is hidden entirely, but the content can still
  scroll if the page is taller than the viewport.
- The `scrolling` attribute is not set on the `<iframe>` element.

## Expected Outcome

- Iframe has `scrolling="no"` and CSS `overflow: hidden` on the element itself — no scroll
  under any circumstance.
- Arrow navigation is always visible when there are pages (even for 1-page docs, show
  disabled arrows so the UI is consistent and the user knows there's nothing else).
- For single-page content or content without `.page` dividers, the page should be scaled
  to fit rather than overflowing.

## Files

- `frontend/src/pages/Assets.tsx` — `DraftViewer` component (~line 417), `handleIframeLoad`
  (~line 443), iframe element (~line 542)
