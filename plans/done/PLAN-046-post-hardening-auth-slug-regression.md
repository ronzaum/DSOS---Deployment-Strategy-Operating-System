# Post-Hardening Auth & Slug Regression Fix

**Overall Progress:** `100%` — all steps complete

## TLDR

Fix two regressions from PLAN-051: (1) auth downgrades to `view_only` on page refresh,
breaking all pages except Overview, and (2) client slugs from the parser don't match the
rest of the system.

## Tasks

- [x] 🟩 **Step 1: Fix AccessGate auth re-upgrade on refresh**
  - In `AccessGate.tsx`, when `sessionStorage` says access is granted on mount, call `loginAs("DS", "ds")` before rendering children
  - Show a brief loading state while the re-login completes

- [x] 🟩 **Step 2: Fix client slug derivation — use filename, not title**
  - In `api/parsers/client.js:25-26`, derive slug from filename parameter instead of `toSlug(name)`
  - Rename `data/clients/four_creeks.md` → `data/clients/4creeks.md` so filename matches expected slug

- [x] 🟩 **Step 3: Fix stale slugs in asset registry**
  - In `data/asset-registry.json`, replace `syska_hennessy_group` → `syska_hennessy` and any other mismatched slugs

- [x] 🟩 **Step 4: Verify all pages load**
  - Hit `/api/clients`, `/api/inputs`, `/api/assets` with ds token — confirm correct slugs
  - Confirm no remaining slug mismatches in API responses
