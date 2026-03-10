# 043 — Asset pages render at inconsistent sizes across formats

**Type:** Bug
**Priority:** High
**Effort:** Medium

## TL;DR
Pages in landscape-format asset previews (e.g. kickoff decks) are not all the same size. Some pages render as squares or squeezed rectangles instead of the uniform 297×167mm landscape dimensions. Visible on SJB kickoff deck — page 5 is a random square, page 6 is squeezed.

## Current State
- Landscape page CSS sets `width: 297mm; min-height: 167mm` but does not enforce a fixed height
- `min-height` allows pages with less content to shrink or content-heavy pages to grow unpredictably
- Puppeteer PDF uses `preferCSSPageSize: true`, so inconsistent CSS sizing flows through to the PDF output
- Result: pages in the same deck appear at different aspect ratios in both HTML preview and PDF

## Expected
- Every page in a landscape deck should render at exactly 297×167mm (16:9)
- Pages with less content should pad/fill to the standard size, not shrink
- Pages with overflow content should clip or paginate, not stretch the page

## Files
- `api/generators/design-system.js` — `.page--landscape`, `.content-page--landscape`, `.cover--landscape`, `.back-page--landscape` classes
- `api/generators/compose.js` — HTML assembly and page wrapping
- `api/generators/pdf-puppeteer.js` — Puppeteer page dimensions and `preferCSSPageSize`

## Notes
- Recurring issue — affects all asset formats, not just SJB kickoff deck
- Same `min-height` pattern exists on portrait classes (297mm) — fix both formats
- Fix likely needs `height` (not `min-height`) plus `overflow: hidden` on all page containers
- May also need `box-sizing: border-box` to account for padding within the fixed dimensions
