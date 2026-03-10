# PLAN-048 — Fix Pages Empty Until Refresh

**Overall Progress:** `100%`
**Addresses:** `issues/048-pages-empty-until-refresh.md`

## TLDR

Two concurrent login calls race on mount — AuthProvider's auto-login as `view_only` overwrites AccessGate's `loginAs("DS", "ds")` token, causing 403s on restricted endpoints. Fix by removing the auto-login from AuthProvider and letting AccessGate handle all auth paths.

## Critical Decisions

- **Option C chosen** — Remove auto-login from AuthProvider entirely. AccessGate already blocks the UI, so the view_only auto-login serves no purpose.
- **Fix the 401 retry path too** — `apiFetch`'s 401 handler calls `login()` (view_only default), which would re-introduce the same bug. Must re-auth as the current role instead.

## Tasks

- [x] 🟩 **Step 1: Remove auto-login from AuthProvider**
  - [x] 🟩 Delete the `useEffect(() => { login(); }, [login])` block in `AuthContext.tsx` (lines 59–62)
  - [x] 🟩 AuthProvider must still expose `login`/`loginAs`/`apiFetch` — only the auto-fire on mount is removed

- [x] 🟩 **Step 2: Make AccessGate handle initial auth for new visitors**
  - [x] 🟩 Verified: `handleSubmit` path handles everything — `loginAs("DS", "ds")` already calls `login` internally. No code path requires `connected === true` before AccessGate grants access.
  - [x] 🟩 Updated stale comments in AccessGate.tsx

- [x] 🟩 **Step 3: Fix the 401 retry re-auth in apiFetch**
  - [x] 🟩 Added `roleRef` to track current name/role. All 401 retry paths (apiFetch, apiPost, apiDelete, apiDownload) now call `reAuth()` which re-authenticates with the last-used role instead of defaulting to view_only.

- [x] 🟩 **Step 4: Verify end-to-end**
  - [x] 🟩 Clear sessionStorage, load app, enter access code → all pages should load data on navigation
  - [x] 🟩 Refresh with session → all pages should load data on navigation
  - [x] 🟩 Overview, Clients, Assets, Inputs, Deployments all render data without requiring per-page refresh
