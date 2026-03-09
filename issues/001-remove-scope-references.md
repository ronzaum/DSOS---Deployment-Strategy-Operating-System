# ISSUE-001: Remove stale "Scope" references — API serving old project data

- **Type:** Bug
- **Priority:** Critical
- **Effort:** Small (15 mins)
- **Status:** Open
- **Created:** 2026-03-08

---

## TL;DR

The app displays old Scope client data (Bureau Veritas, TÜV SÜD, Intertek, Applus+ UK) instead of Structured AI clients (Syska Hennessy, GPD Group, etc.) because the API server is running from the wrong project directory (`scope-dsos-demo` instead of `Structured AI DSOS`). Additionally, several frontend component/type names still use the old "Scope" prefix.

---

## Current State

### Root cause: API running from wrong directory
- **Running API (PID 19243):** `/Users/ronzaum/Desktop/scope-dsos-demo/api/server.js`
- **Reads data from:** `/Users/ronzaum/Desktop/scope-dsos-demo/data/` (old Scope clients)
- **Should read from:** `/Users/ronzaum/Desktop/Structured AI DSOS/data/` (correct Structured AI clients)
- The API resolves its data path relative to `__dirname` (`server.js` line 33: `path.resolve(__dirname, '..', 'data')`)
- The `data/` markdown files in this project are already correct — Syska Hennessy, GPD Group, Auld & White, 4Creeks, SJB

### Secondary: stale "Scope" naming in frontend code
- `ScopeProductSection.tsx` — component, interfaces, and filename all named `ScopeProduct*`
- `SectionExpansion.tsx` — imports `ScopeProductSection`
- `client.ts` — `scopeCapability` field on `ProductMatchEntry` type

## Expected Outcome

1. API server runs from `Structured AI DSOS/api/`, serving the correct client data
2. Playbook page shows Structured AI deployment patterns (Syska Hennessy, GPD Group sources)
3. Knowledge page shows AEC QA/QC content, not TIC inspection content
4. Clients page shows Syska Hennessy, GPD Group, Auld & White, 4Creeks, SJB
5. All `Scope*` component/type names renamed to `Product*` or `Structured*`

---

## Fix

### Immediate (API)
```bash
kill 19243
cd "/Users/ronzaum/Desktop/Structured AI DSOS/api" && node server.js
```

### Code cleanup (frontend naming)
1. `frontend/src/components/knowledge/sections/ScopeProductSection.tsx` — rename file + component + interfaces
2. `frontend/src/components/knowledge/SectionExpansion.tsx` — update import
3. `frontend/src/types/client.ts` — rename `scopeCapability` field

---

## Notes

- The old project lives at `/Users/ronzaum/Desktop/scope-dsos-demo/` — that server process should be killed
- Frontend fallback data (`fallbacks.ts`) already has correct Structured AI content — the issue is only visible when the API is live
- Consider adding a startup script or `.env` config to prevent accidentally running the wrong server again
