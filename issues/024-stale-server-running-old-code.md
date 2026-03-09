# 024 — Stale server: running process executes old code after file changes

**Type:** Bug / Improvement
**Priority:** High
**Effort:** Small

## TL;DR

When `node server.js` is used to start the API, Node loads the file once into memory and stays there. If `server.js` is modified after the process starts, the running process has no idea — it keeps executing the stale snapshot. New routes don't exist, old logic persists, and the symptoms are misleading (code looks correct on disk, but requests hit wrong handlers or 404).

This has caused at least one session-wasting debug loop where a route was visually correct in the file but silently missing at runtime.

## Current State

- `api/package.json` already has a `dev` script: `node --watch server.js`
- `--watch` mode restarts the process automatically when any loaded file changes
- But sessions (including Claude Code sessions) routinely start the server with `node server.js` directly — bypassing watch mode entirely
- Result: file on disk diverges from code in memory with no warning

## How It Manifests

1. Server starts at time T
2. `server.js` is modified at time T+N (new route added, logic changed)
3. Running process still executes the T snapshot
4. Requests to the new route fall through to a wildcard handler (e.g. `GET /api/inputs/translations` matches `:client` param, returns `"Client 'translations' not found"`)
5. Frontend silently swallows the error, shows empty state
6. Developer spends time debugging code that is correct — the process is the problem, not the code

## Expected Outcome

- Dev server always runs in watch mode so file changes take effect within seconds
- No session can accidentally start the server in static mode
- CLAUDE.md instructs Claude Code sessions to use `npm run dev` not `node server.js`

## Relevant Files

- [api/package.json](api/package.json) — already has `"dev": "node --watch server.js"`, just not enforced
- [api/server.js](api/server.js) — the file affected by stale loading
- [CLAUDE.md](CLAUDE.md) — needs a note: always start API with `npm run dev`, never `node server.js`

## Fix

1. **Add to CLAUDE.md** — under How the System Works or a new Dev Setup section: "Always start the API with `cd api && npm run dev`. Never use `node server.js` directly."
2. **Verify `node --watch` covers parsers** — `--watch` tracks all `require()`d files, so changes to `api/parsers/` should also trigger restart. Confirm this works.
3. **Optional: root-level dev script** — Issue 014 tracks a unified start script. If that gets built, bake `npm run dev` (not `node server.js`) into the API start command there.

## Notes

- `node --watch` is built into Node 18+. No extra dependency needed.
- Nodemon is an alternative if `--watch` proves insufficient, but `--watch` should cover this case.
- Related to issue 014 (no unified start script) — both stem from inconsistent server startup.
