# 048 — Pages Show Empty Data Until Manual Refresh

**Type:** Bug
**Priority:** High
**Effort:** Medium
**Source:** User report — data missing on first load and navigation

---

## TL;DR

On first browser load, pages like Clients, Assets, and Inputs show empty/no data. Refreshing while on a specific page loads that page's data, but navigating to another page shows empty again until another refresh. Each page only works after a hard refresh while viewing it.

---

## Current State

1. Open app in browser → navigate to Assets → empty
2. Hard refresh on Assets → Assets data loads correctly
3. Navigate to Clients or Inputs → empty again
4. Hard refresh on Clients → Clients loads, but Assets/Inputs empty if you navigate back

Only the page that was active during the last browser refresh has data.

## Expected State

All pages should load their data on first navigation without requiring a manual refresh. Navigating between pages should fetch data seamlessly.

---

## Root Cause

**Auth token race condition** — two concurrent login calls, the wrong one wins.

React effects fire bottom-up (children before parents):

1. **AccessGate effect** fires first → `loginAs("DS", "ds")` → fetches ds token (async)
2. **AuthProvider effect** fires second → `login()` → fetches view_only token (async)
3. `loginAs` resolves first → `tokenRef.current = dsToken` → `setUpgrading(false)` → children render
4. **First page's query fires immediately with ds token** → succeeds
5. Then `login()` resolves → `tokenRef.current = viewOnlyToken` → **overwrites ds token**
6. Any subsequent navigation fires queries with the view_only token
7. `view_only` role can only access: `health`, `overview`, `knowledge`, `knowledge_section`
8. Endpoints like `/api/clients`, `/api/assets`, `/api/inputs` return **403**
9. `apiFetch` throws httpError → react-query error state (`retry: false`) → fallback (empty) shown

Why each symptom matches:
- **First page works** — query fired before token overwrite
- **Navigate elsewhere → empty** — view_only token → 403 on restricted endpoints
- **Refresh fixes current page** — same race, same order: current page query fires before overwrite
- **Overview always works** — `/api/overview` is in view_only's access list

---

## Relevant Files

- [AuthContext.tsx:59-62](frontend/src/contexts/AuthContext.tsx) — auto-login as view_only on mount
- [AccessGate.tsx:20-27](frontend/src/components/AccessGate.tsx) — loginAs("DS", "ds") on mount
- [roles.js:70-73](api/config/roles.js) — view_only only has health, overview, knowledge access
- [rbac.js:60-69](api/middleware/rbac.js) — deny-by-default, returns 403

---

## Fix Direction

- **Option A:** Skip the auto-login in AuthProvider when AccessGate will handle upgrade. Add a flag so AuthProvider doesn't call `login()` on mount when session already exists.
- **Option B:** In AccessGate, after `loginAs` resolves, invalidate/clear any pending login from AuthProvider. E.g. use an AbortController on the auto-login fetch.
- **Option C:** Remove the auto-login from AuthProvider entirely. Let AccessGate handle all auth (show login form for new visitors, upgrade for returning visitors). Only call `login()` from AccessGate/handleSubmit.

Option C is cleanest — the auto-login as view_only serves no purpose since AccessGate blocks the UI anyway.

---

## Notes

- Demo-critical bug — first impression shows empty screens after first navigation
- The 403 errors are silent (no error banner shown to user, just empty fallback data)
- The `apiFetch` 401 retry path re-calls `login()` (view_only), so even if a 401 occurred it would re-auth as the wrong role
