# PLAN-047 — Fix Asset HTML Preview Auth Error

**Overall Progress:** `100%`

Addresses [issues/047-asset-preview-auth-broken.md](../../issues/047-asset-preview-auth-broken.md) / Linear RON-139

## TLDR

All asset preview iframes show an auth error because the iframe renders before the preview token fetch resolves. Gate the iframe on token availability and add error handling to the fetch.

## Critical Decisions

- **Gate iframe render on token:** Don't render the `<iframe>` until `previewToken` is non-null — simplest fix, avoids a wasted 401 request and the flash of error JSON.
- **Add `.catch()` to token fetches:** Both `useEffect` blocks that call `/preview-token` have unhandled promise rejections — add `.catch()` with a loading/error state so failures are visible.
- **Show loading state while token fetches:** A brief "Loading preview…" placeholder instead of a blank area while the token is in flight.

## Tasks

- [x] 🟩 **Step 1: Gate iframe render on previewToken**
  - [x] 🟩 In `DraftViewer` (~line 626), wrap the `<iframe>` in a conditional: only render when `previewToken` is non-null. Show a centered "Loading preview…" spinner/text as placeholder.

- [x] 🟩 **Step 2: Add error handling to preview token fetches**
  - [x] 🟩 Add `.catch()` to the `apiFetch` call in the first `useEffect` (line 510). On failure, set an error state (e.g. `previewError`).
  - [x] 🟩 Add `.catch()` to the `apiFetch` call in the second `useEffect` (line 521). Same error handling.
  - [x] 🟩 When `previewError` is set, show a brief error message in the iframe placeholder area instead of a perpetual loading state.

- [x] 🟩 **Step 3: Bump iframeKey when token arrives**
  - [x] 🟩 After `setPreviewToken(data.token)` in both effects, also call `setIframeKey((k) => k + 1)` to force React to create a fresh iframe DOM element with the token-bearing `src`. This ensures the browser doesn't reuse a stale iframe that already loaded the 401 response.

- [x] 🟩 **Step 4: Fix RBAC — resolve parameterized routes without req.route**
  - [x] 🟩 `resolveEndpointKey()` in `api/middleware/rbac.js` relies on `req.route.path` (line 27-29), but `req.route` is undefined at app-level middleware. Convert Express route patterns from `routeMap` keys into regexes and match against `req.path`. This is the actual root cause — parameterized asset routes all return 403.

- [x] 🟩 **Step 5: Verify fix**
  - [x] 🟩 Test preview-token endpoint via curl. Confirm 200 with a token.
  - [x] 🟩 Test asset HTML endpoint with the preview token via curl. Confirm 200 with HTML content.
