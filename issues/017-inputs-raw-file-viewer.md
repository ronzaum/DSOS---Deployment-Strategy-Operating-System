# 017 — Inputs: Raw File Viewer

**Type:** Feature
**Priority:** Normal
**Effort:** Small

## TL;DR

Clicking a file row in the per-client Inputs table should open the raw content of that file so the user can read the original document without leaving the app.

## Current State

In the Inputs per-client view, the inputs table lists filename, type, people, and key points — but the filename is plain text. There's no way to read the underlying document from the UI.

## Expected Outcome

- Clicking a row (or the filename) in the inputs table opens a viewer
- Viewer displays the raw file content (markdown rendered or plain text)
- Viewer is dismissible (modal or slide-in panel)
- Works for all file types the system stores as text (`.md`, `.txt`); binary files (`.pdf`, `.docx`) show a "binary file — download not available" message

## Implementation Notes

**Backend** — new route needed:
- `GET /api/inputs/:client/:filename` — reads file from `data/inputs/{client}/{filename}`, returns `{ filename, content, type }`. Returns 404 if not found. No cache needed — read live from disk.

**Frontend** — viewer state in `Inputs.tsx`:
- Add `viewingFile: { filename, content } | null` state
- On row click: fetch `/api/inputs/{slug}/{filename}` via `apiFetch`, set `viewingFile`
- Render content in a `Dialog` or right-side panel with a monospace block
- "Close" dismisses and clears state

## Files

- `api/server.js` — add `GET /api/inputs/:client/:filename` route
- `frontend/src/pages/Inputs.tsx` — add click handler on table rows, viewer modal/panel

## Notes

- Route must come before the generic `GET /api/inputs/:client` catch-all to avoid conflicts — check Express route ordering
- Binary file detection: check extension, return `{ content: null, binary: true }` rather than trying to read buffer as UTF-8
