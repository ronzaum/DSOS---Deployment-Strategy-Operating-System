# 044 — Regenerate does not apply feedback to asset content

**Type:** Bug
**Priority:** High
**Effort:** Medium

## TL;DR
Pressing "Regenerate" on an active draft with feedback shows a success toast ("Asset regenerated with feedback") but the draft content does not visibly change. The feedback is stored but not meaningfully applied to the generated output.

## Current State
- User enters feedback text and clicks Regenerate
- API endpoint (`POST /api/assets/:id/regenerate`) succeeds, returns 200
- Toast says "Asset regenerated with feedback"
- The draft preview looks identical — feedback has no visible effect on the output

## Root Cause (Probable)
The regeneration pipeline is deterministic. `generateAssetContent()` calls the same data providers and template builders with the same cached data. Feedback is passed as `notes` and only appears as an appended "Additional Notes" section at the bottom of the deck — it does not modify the core content (titles, data sections, metrics, layout).

If the original asset already had notes, the only difference is a longer notes section. If the user expected feedback like "make the intro shorter" or "focus on cost savings" to reshape the deck, nothing in the pipeline interprets or acts on that.

Secondary possible issues:
- **Browser caching:** The iframe src URL doesn't change between generations (same asset ID, same endpoint). Although the `iframeKey` is bumped to force a new iframe element, the browser may serve a cached HTTP response.
- **No cache-busting query param:** The HTML endpoint (`/api/assets/:id/html`) has no `?v=timestamp` or ETag mechanism to bust HTTP cache.

## Expected Outcome
Feedback should meaningfully change the generated output — either by:
1. Using the feedback to modify template logic (e.g., section ordering, content emphasis)
2. Passing feedback to an LLM to rewrite/adjust the content
3. At minimum, ensuring the updated HTML is actually re-fetched and displayed (cache-bust the iframe src)

## Files
- `api/server.js:832-872` — Regenerate endpoint
- `api/server.js:611-660` — `generateAssetContent()` — deterministic pipeline
- `api/generators/templates/*.js` — Template builders (notes only added as extra section)
- `frontend/src/pages/Assets.tsx:526-534` — DraftViewer `handleRegenerate`
- `frontend/src/pages/Assets.tsx:585-588` — Iframe src (no cache-busting)

## Notes
- Related to #036 (regenerate crashes other assets) — same endpoint, different symptom
- The feedback IS persisted in the registry (`entry.feedback` array), so data isn't lost
- Quick win: at minimum, add a cache-busting `?t=Date.now()` to the iframe src after regeneration
- Full fix: make the content generation feedback-aware (likely needs LLM integration or conditional template logic)
