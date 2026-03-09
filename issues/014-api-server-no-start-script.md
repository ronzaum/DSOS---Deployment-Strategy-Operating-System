# 014 — No unified start script: API server must be manually launched each session

**Type:** Improvement
**Priority:** High
**Effort:** Small

## TL;DR

The frontend and API are two separate servers that must both be running. There's no single command or script to start both together. When the API isn't running, the Clients page (and all other data-dependent pages) silently shows empty state instead of an error. This has happened multiple times.

## Current State

- Frontend starts on `http://localhost:8080` via `cd frontend && npm run dev`
- API starts on `http://localhost:3001` via `cd api && node server.js`
- These must be started **separately, manually**, every session
- If the API is down, `useApiData` silently falls back to `[]` — the Clients page shows "No clients yet" with no indication the API is unreachable
- No error, no warning, no connection status on the page itself

## Expected Outcome

- A single `npm run dev` (or similar) from the project root starts both servers concurrently
- OR the frontend displays a clear "API offline" banner/state when it can't reach the API, so the cause is immediately obvious

## Relevant Files

- `api/server.js` — Express API, starts on port 3001
- `frontend/vite.config.ts` — no proxy config, no concurrent start setup
- `frontend/src/contexts/AuthContext.tsx:3` — `API_BASE` defaults to `http://localhost:3001`
- `frontend/src/hooks/useApiData.ts` — silently returns fallback on failure, no error surface
- `frontend/src/pages/ClientList.tsx:65` — shows "No clients yet" when data is empty array

## Proposed Fix Options

1. **Root-level start script** — Add a root `package.json` with a `dev` script using `concurrently` or `npm-run-all` to start both servers at once
2. **Connection error state** — Surface an "API unreachable" message in the UI when auth/fetch fails, so the cause is obvious even without a unified script
3. **Both** — Easiest long-term dev experience

## Notes

- Currently workaround is `nohup node server.js > /tmp/dsos-api.log 2>&1 &` from the `api/` directory
- The "Live / Offline" indicator in the sidebar footer reflects connection state but only appears after login — not helpful when the API is completely down
