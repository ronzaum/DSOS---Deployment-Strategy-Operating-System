# 039 — Path traversal in brief, analysis, and input file routes

**Type:** Bug
**Priority:** Urgent
**Effort:** Small

## TL;DR
Multiple API routes use user-supplied parameters directly in `path.join()` without validation, enabling path traversal attacks. An attacker can read or write arbitrary files on the server.

## Current State
- `GET/PUT /api/inputs/brief/:id` uses `path.join(BRIEF_DIR, id + '.md')` — no sanitization of `:id`
- `GET/PUT /api/inputs/analysis/:id` — same pattern
- `GET /api/inputs/:client/:filename` uses `path.join(INPUTS_DIR, slug, filename)` — neither `slug` nor `filename` validated
- Ingest routes (`/api/ingest/interaction`, `/api/ingest/issue`) use `slug` in file paths without checking against `KNOWN_CLIENTS`

## Expected
- All `:id` params validated with `/^[a-zA-Z0-9_-]+$/`
- All `:client`/`slug` params validated against `KNOWN_CLIENTS`
- All `:filename` params checked for path separators and `..`
- Reject invalid values with 400 before any file I/O

## Files
- `api/server.js` (lines ~935, ~975, ~1480, ~1499, ~1594, ~1869)

## Notes
Found independently by all 4 reviewers. The most consistently flagged issue in the codebase.
