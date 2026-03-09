# PLAN-024 — Stale Server: Enforce Watch Mode for Dev

**Overall Progress:** `100%`

Addresses [issues/024-stale-server-running-old-code.md](../../issues/024-stale-server-running-old-code.md)

## TLDR

The stale server problem — where `node server.js` loads code once and ignores subsequent file changes — has caused real debug sessions. The fix is to enforce `npm run dev` (which uses `node --watch`) across all dev contexts. `package.json` already has the right script; it just wasn't being enforced or documented.

## Critical Decisions

- **Use `node --watch` (built-in), not nodemon** — Already in `package.json`, no new dependency. All parsers are statically `require()`d so `--watch` covers the full dependency tree.
- **`render.yaml` left as-is** — `node server.js` is correct for production (Render). `--watch` is dev-only.
- **No staleness-detection endpoint** — Overkill. Enforcing the correct start command eliminates the problem at the source.

## Tasks

- [x] 🟩 **Step 1: Update CLAUDE.md with dev setup instructions**
  - [x] 🟩 Add "Dev Setup — Starting the Servers" section that explicitly forbids `node server.js` and requires `npm run dev`
  - [x] 🟩 Explain *why* (stale memory snapshot) so future sessions understand the rule, not just follow it

- [x] 🟩 **Step 2: Fix misleading comment in `api/server.js`**
  - [x] 🟩 Change line 6 from `Usage: node server.js` to `Dev: npm run dev | Prod: npm start`
  - [x] 🟩 This prevents the comment itself from teaching the wrong habit

- [x] 🟩 **Step 3: Confirm `node --watch` coverage (no action needed if confirmed)**
  - [x] 🟩 Verify parsers are all statically `require()`d at startup — confirmed. All 8 parsers (client, playbook, system, knowledge, commercial, asset, intake, inputs) are loaded at the top of `server.js` lines 18–25.
  - [x] 🟩 Two dynamic `require()` calls exist inside route handlers: `./generators/pdf` (line 530) and `./generators/html` (line 535). These are lazy-loaded on first request — `--watch` won't track them until after first load in a session. **This is acceptable:** generators are rarely modified, and a server restart (cheap with `--watch`) fixes it if needed. The core issue (stale route handlers) is fully covered.
  - [x] 🟩 No further action needed on `--watch` coverage for the scope of this issue.
