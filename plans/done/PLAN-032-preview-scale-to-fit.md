# Preview Scale-to-Fit

**Overall Progress:** `100%`

Addresses `issues/032-preview-scale-to-fit.md` / Linear RON-129

## TLDR

Scale HTML page content inside the preview iframe to fit the visible area. Currently the
page renders at native resolution and only ~40% is visible.

## Critical Decisions

- **Scale in the bridge script** — the API-injected bridge script already manages page
  styles. It should calculate the ratio between the page's natural width and the iframe
  viewport width, then apply `transform: scale()` with `transform-origin: top left`.
- **Dynamic on resize** — recalculate on window resize so it works at any screen size.

## Tasks

- [x] 🟩 **Step 1: Calculate and apply scale in bridge script**
  - [x] 🟩 In the paged branch: after marking page 0 active, measure each `.page` element's natural width/height vs viewport, apply `transform: scale(ratio)` with `transform-origin: top left`
  - [x] 🟩 In the non-paged branch: measure `body.scrollWidth/Height` vs viewport, apply scale to `body`
  - [x] 🟩 Add a resize listener that recalculates the scale factor
