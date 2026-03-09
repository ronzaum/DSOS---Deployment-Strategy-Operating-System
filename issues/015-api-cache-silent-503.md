# 015 — API cache entries fail silently: endpoints return 503 while frontend shows "Live"

**Type:** Bug
**Priority:** High
**Effort:** Small

## TL;DR

When the API server starts, individual cache entries (e.g. `cache.intake`) silently stay null if required files are missing, malformed, or weren't present at boot. Affected endpoints return 503. The frontend's `apiFetch` silently returns null on any non-2xx response, falls back to empty data, and the "Live" indicator stays green — giving no indication anything is wrong. Recurred today with Intake data not showing despite the API being online.

## Current State

- `reloadIntake()` only populates `cache.intake` if BOTH `index.md` AND `patterns.md` exist and are non-empty — no warning logged if it bails early
- `GET /api/intake` returns `503` when `cache.intake` is null
- `apiFetch` in `AuthContext.tsx` returns `null` on any non-2xx response (including 503) — no distinction between "offline" and "endpoint failed"
- `setConnected(true)` is triggered by successful auth login, not by whether data endpoints are working — "Live" stays green even when `/api/intake` is returning 503
- User sees empty Intake page with no error state, no indication of root cause
- Only way to diagnose: check server terminal for missing log line `Loaded intake (N signals...)`

## Expected Outcome

- `/api/health` reports which cache entries are loaded vs null, so the cause is immediately diagnosable
- OR `reloadIntake()` (and equivalent loaders) logs a clear warning when bailing early: `WARN: cache.intake not loaded — signals/index.md or signals/patterns.md missing`
- OR the frontend distinguishes between "API unreachable" (fallback) and "endpoint returned error" (show error state)

## Relevant Files

- `api/server.js:160-167` — `reloadIntake()` silently no-ops if files are missing
- `api/server.js:193-200` — `/api/health` only reports client/asset counts, not intake/playbook/system/knowledge cache status
- `api/server.js:546-551` — `GET /api/intake` returns 503 with no logging when `cache.intake` is null
- `frontend/src/contexts/AuthContext.tsx:78` — `if (!res.ok) return null` — all non-2xx responses silently return null
- `frontend/src/hooks/useApiData.ts` — no distinction between null-from-offline and null-from-503

## Proposed Fix Options

1. **Quick win — add warnings to loaders** — In `reloadIntake()` and all other cache loaders, log a warning when the bail condition is hit. Zero frontend changes needed.
2. **Improve `/api/health`** — Add cache entry status to the health response: `{ intake: !!cache.intake, playbook: !!cache.playbook, ... }`. Frontend can poll health and surface per-entry degraded states.
3. **Frontend error state** — Distinguish 503 from null in `apiFetch`, surface "data unavailable" rather than falling back silently.

## Notes

- Fix 1 alone solves the diagnostic problem (dev can check server logs)
- Fix 2 + 3 together solve the user-facing visibility problem
- Related to issue 014 (no unified start script) — root cause is often that the server was started before files were in place, so restarting the server after files exist is the current workaround
