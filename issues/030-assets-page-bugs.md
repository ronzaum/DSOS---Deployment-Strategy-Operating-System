# 030 — Assets page: layout issues, auth-blocked previews, broken overlay

**Type:** Bug
**Priority:** High
**Effort:** Medium

## TL;DR

Four bugs on the Assets page that break the core workflow: layout overlap issues, tabs not
spanning full width, HTML previews blocked by JWT auth (iframes can't send Bearer tokens),
and the draft viewer overlay is a poor UX pattern that obscures the page beneath it.

## Bugs

### 1. "New Asset" button overlaps with header icons
The "New Asset" button in the top-right collides with the brain/lightning header icons from
the Layout component. Should be positioned below the Generate tab, not in the page header
competing with global nav icons.

### 2. Generate / Library tabs don't span full width
The two tab buttons sit left-aligned with dead space to the right. They should stretch across
the full content width to match the rest of the dashboard's data-dense style.

### 3. HTML preview returns auth error in iframe
The iframe in `DraftViewer` loads `/api/assets/:id/html` as a bare URL. Since `authMiddleware`
is applied globally at `server.js:414`, the request gets rejected:
`{"error":"Authentication required. Provide a Bearer token."}`

Iframes don't send Authorization headers — the token never reaches the server. This breaks
preview in both the Generate tab (active drafts) and the Library tab (viewing any asset).

**Fix options:**
- Exempt `/api/assets/:id/html` from auth middleware (these are locally-generated HTML files,
  not sensitive data)
- Or pass the token as a query param and have the server accept `?token=` for these routes

### 4. Draft viewer full-screen overlay is broken UX
When clicking an asset (draft or final), `DraftViewer` renders as a `fixed inset-0 z-50`
overlay that covers the entire page. Problems:
- The "Assets" title bleeds through behind the overlay header
- No visual connection to the page you came from — feels like navigating away
- On the screenshot, the sidebar and page content are completely hidden
- Close button (X) is the only way back — no escape hatch or breadcrumb

Should be reworked as either:
- A slide-over panel (right side, ~60-70% width) that keeps the page visible
- Or a routed sub-page with a proper back button

## Key Files

- `frontend/src/pages/Assets.tsx` — All four bugs live here (layout, tabs, iframe src, DraftViewer)
- `api/server.js:414` — Global `authMiddleware` application (bug #3 root cause)
- `api/server.js:647-652` — `/api/assets/:id/html` route (needs auth exemption or token passthrough)

## Notes

- Bug #3 is the most critical — without preview, the entire draft → review → approve workflow
  is broken. No way to see what you're approving.
- Bug #4 is visible in the screenshot: the overlay header shows "Progress Report — Auld & White"
  with the "Assets" title ghosting behind it.
- Bugs #1 and #2 are quick CSS/layout fixes.
