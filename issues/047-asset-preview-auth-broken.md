# 047 — Asset HTML Previews Return Auth Error

**Type:** Bug
**Priority:** High
**Effort:** Small
**Source:** User report — all asset previews broken

---

## TL;DR

Every asset preview iframe shows `{"error":"Authentication required. Provide a Bearer token or ?token= query parameter."}` instead of rendering the HTML. The preview token flow exists but isn't working — the iframe loads before the token arrives, or the token fetch fails silently.

---

## Current State

- All assets on the Assets page show the raw auth error JSON in the preview area
- The preview-token mechanism exists: `DraftViewer` fetches `/api/assets/:id/preview-token`, then appends `?token=` to the iframe `src`
- But the iframe renders before `previewToken` resolves (initially `null`), so the first load has no token
- The `.then()` on the preview-token fetch has no `.catch()` — if it fails, `previewToken` stays `null` forever
- When `previewToken` updates from `null` to a value, the iframe `src` changes but it's unclear if the browser reliably reloads

## Expected Outcome

- Asset previews render correctly in the iframe
- The iframe should not load until a valid preview token is available, OR the component should force a reload once the token arrives
- Token fetch errors should be caught and retried or surfaced

---

## Files

- [Assets.tsx](frontend/src/pages/Assets.tsx) — `DraftViewer` component (~line 490-630), preview token fetch and iframe src
- [server.js](api/server.js) — `/api/assets/:id/preview-token` (line 698), `/api/assets/:id/html` (line 707)
- [auth.js](api/middleware/auth.js) — auth middleware, line 51 produces the error message

---

## Notes

- Related to issue 046 which flagged asset previews as potentially broken after hardening
- Fix options: (a) don't render iframe until previewToken is non-null, (b) add `.catch()` and retry logic, (c) both
- Quick win — gating the iframe render on `previewToken !== null` is a one-line fix
