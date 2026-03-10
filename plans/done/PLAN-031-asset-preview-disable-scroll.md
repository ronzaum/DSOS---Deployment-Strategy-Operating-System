# Asset Preview: Disable Scroll, Page-Only Arrow Navigation

**Overall Progress:** `100%`

Addresses `issues/031-asset-preview-disable-scroll.md` / Linear RON-128

## TLDR

Remove all scrolling from the HTML preview iframe in `DraftViewer`. Users navigate pages
exclusively via left/right arrows. No scroll gestures, no scrollbar — arrows only.

## Critical Decisions

- **`scrolling="no"` on iframe element** — the most reliable cross-browser way to kill
  iframe scroll. CSS `overflow: hidden` on the iframe style as belt-and-suspenders.
- **Always show arrow bar** — even for single-page or zero-page content, show the nav bar
  with disabled arrows so the UI is consistent and users know there's nothing else.
- **Scale-to-fit for non-paged content** — when the HTML has no `.page` divs, inject CSS
  that scales the body to fit the iframe viewport so nothing overflows.

## Tasks

- [x] 🟩 **Step 1: Kill iframe scrolling**
  - [x] 🟩 Add `scrolling="no"` attribute to the `<iframe>` element (~line 542)
  - [x] 🟩 Add `style={{ overflow: 'hidden' }}` to the iframe element as inline style

- [x] 🟩 **Step 2: Always show arrow navigation bar**
  - [x] 🟩 Change the condition from `totalPages > 1` to `totalPages >= 1` (show arrows even for single-page docs)
  - [x] 🟩 Handle `totalPages === 0` (no `.page` divs): treat as 1 page, show "1 / 1" with both arrows disabled

- [x] 🟩 **Step 3: Scale-to-fit for non-paged content**
  - [x] 🟩 In `handleIframeLoad`, when `pages.length === 0`, inject CSS that locks `overflow: hidden`, constrains to viewport height
  - [x] 🟩 Set `totalPages` to 1 in this branch so the arrow bar renders (with both arrows disabled)
