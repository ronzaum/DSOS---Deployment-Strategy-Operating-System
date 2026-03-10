# Preview Scale-to-Fit + Centering Fix

**Overall Progress:** `100%`

Addresses `issues/033-preview-scale-and-center-incomplete.md` / RON-130

## TLDR

The bridge script in `server.js` scales pages but anchors them top-left and never recalculates
on page change. Fix: center the scaled page using a wrapper div with flexbox, recalculate
scale when the active page changes, and use `transform-origin: center center` so the scaled
content sits in the middle of the viewport.

## Critical Decisions

- **Centering method:** Flexbox wrapper inside iframe (not CSS on `.page` directly) — a wrapper
  `div` around each `.page` with `display:flex; justify-content:center; align-items:center;
  width:100vw; height:100vh` gives reliable centering regardless of page dimensions
- **transform-origin:** Switch from `top left` to `center center` — combined with the flex
  wrapper, this centers the scaled content both axes
- **Scale recalc on page change:** Call `applyScale()` after toggling `.active-page` class —
  the current code only resets scrollTop

## Tasks

- [x] 🟩 **Step 1: Add centering wrapper + fix transform-origin (bridge script)**
  - [x] 🟩 In `api/server.js` bridge script: wrap each `.page` element in a
    `<div class="page-frame">` with flex centering styles
  - [x] 🟩 Change `transform-origin` from `top left` to `center center` on `.page` elements
  - [x] 🟩 Update the active-page CSS to show/hide `.page-frame` instead of `.page` directly
    (`.page-frame` gets `display:none`, `.page-frame.active-frame` gets `display:flex`)

- [x] 🟩 **Step 2: Recalculate scale on page change**
  - [x] 🟩 In the bridge script's page-change message handler: call `applyScale()` via
    `setTimeout(applyScale, 20)` after toggling the active class
  - [x] 🟩 Update `applyScale()` to measure only the currently active `.page` element
    (uses `document.querySelector('.page.active-page')`)

- [x] 🟩 **Step 3: Fix non-paged content centering**
  - [x] 🟩 For non-paged mode: wrap body children in `.dsos-body-frame` flex container,
    use `transform-origin: center center` on the inner wrapper

- [x] 🟩 **Step 4: Verify across asset types**
  - [x] 🟩 Test with a Kickoff Deck (7 pages) — cover, content pages, and back page all visible and centered
  - [x] 🟩 Test with a Progress Report (5 pages) — metrics page with stat boxes fully visible
  - [x] 🟩 Test with a Feature Walkthrough — all pages centered
  - [x] 🟩 Test window resize — scale recalculates, content stays centered
