# 046 — Post-Hardening Auth & Slug Regression

**Type:** Bug
**Priority:** High
**Effort:** Medium
**Source:** PLAN-051 (Full Project Hardening) side effects

---

## TL;DR

After the hardening plan shipped, three pages are completely empty (Clients, Inputs, Assets)
and asset HTML previews don't load. Two root causes: (1) auth downgrades to `view_only` on
every page refresh because `AccessGate` doesn't re-upgrade to `ds` when `sessionStorage` says
access was already granted, and (2) client slugs from the parser don't match the slugs the
rest of the system expects.

---

## Current State

- **Clients page:** Empty — 0 cards. API returns 403 because user is `view_only`.
- **Inputs page:** Empty — no briefs, translations, or data. Same 403.
- **Assets page:** Empty — no cards at all. Same 403.
- **After entering access code:** Pages load, but client detail routing still breaks because
  API returns slugs like `auld_white_constructors` and `syska_hennessy_group` while the
  frontend expects `auld_white` and `syska_hennessy`.
- **Asset HTML previews:** May also be broken — Step 4 of PLAN-051 removed `/generated`
  static serving and added preview token flow. Needs verification after auth is fixed.

## Expected State

- All pages load immediately after access code entry AND after page refresh.
- Client slugs are consistent everywhere: `syska_hennessy`, `auld_white`, `4creeks`,
  `gpd_group`, `sjb`.
- Asset previews render HTML in iframe via preview token.

---

## Root Cause 1 — Auth Downgrade on Refresh

`AuthProvider` (AuthContext.tsx:42) auto-logins as `view_only` on mount. `AccessGate`
(AccessGate.tsx:11-13) checks `sessionStorage` — if `"dsos-access" === "true"`, it renders
children immediately **without calling `loginAs("DS", "ds")`**. So after refresh, the user
has a `view_only` JWT but sees the full app. RBAC denies everything except `/api/health`
and `/api/overview`.

**Fix:** When `AccessGate` detects `sessionStorage` grants access on mount, it must call
`loginAs("DS", "ds")` to re-upgrade the token before rendering children.

## Root Cause 2 — Client Slug Mismatch

`parseClientFile()` (client.js:25-26) derives slug from the `# Title` via `toSlug()`:
- `# Syska Hennessy Group` → `syska_hennessy_group`
- `# Auld & White Constructors` → `auld_white_constructors`

But `KNOWN_CLIENTS` (config/clients.js), the frontend, and `data/inputs/` directories all
use `syska_hennessy` and `auld_white`. The asset registry also has stale
`syska_hennessy_group` clientSlugs.

**Fix:** Either rename client file `# Title` headings to match expected slugs, or make
`parseClientFile` derive slug from filename instead of title. Filename-based is safer since
filenames already match: `syska_hennessy.md`, `auld_white.md`, etc. Also fix stale slugs
in `data/asset-registry.json`.

Note: `four_creeks.md` has title `# 4Creeks` → `4creeks` which is correct, but the filename
is `four_creeks.md` — if switching to filename-based slugs, rename file to `4creeks.md`.

---

## Files to Touch

- `frontend/src/components/AccessGate.tsx` — re-upgrade on mount when sessionStorage is set
- `api/parsers/client.js:25-26` — derive slug from filename, not title
- `data/clients/four_creeks.md` — rename to `4creeks.md` (if using filename-based slugs)
- `data/asset-registry.json` — fix stale `syska_hennessy_group` slugs

---

## Notes

- The auth bug means **every page refresh during the demo breaks the app** — critical for
  Wednesday's onsite.
- The slug mismatch was partially caught in PLAN-051 Step 8 (frontend slug fixes) but the
  API parser was never updated — the root was in the parser all along.
- Overview page still works because `view_only` has access to `/api/overview`.
