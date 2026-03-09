# 016 — Client Inputs Section

**Type:** Feature
**Priority:** High
**Effort:** Large

## TL;DR

Build a new "Inputs" section in DSOS — a live, structured database of every raw client input ever received (checklists, transcripts, meeting notes, etc.). Each client gets a space with a top-level summary doc and all their raw input files. The frontend exposes this: browse by client, see every input in a table, open any input to read it. Better than any transcript app because it's structured, permanent, and compounds across clients.

## Current State

- The `/intake` command parses client checklists and writes to `data/signals/` but this is not a general-purpose input store — it's signal-specific
- No drag-and-drop file ingestion
- No per-client input space (top-level summary + raw files)
- No "Inputs" page in the frontend
- Intake page exists but shows signal stats and cross-client patterns — not a browsable input database

## Expected Outcome

### Architecture

**Per-client input space** (e.g. `data/inputs/syska_hennessy/`):
- `_summary.md` — short, live, never pushed. Running log updated on every new input: what they want, likes, dislikes, key themes.
- One file per raw input (e.g. `2026-03-09-checklist-mep.md`, `2026-03-09-meeting-transcript.md`)

**Input index** (`data/inputs/index.md` or structured table):
- One row per input: filename, client, people involved, key points, date, input type

### Frontend — new "Inputs" section

- **All-clients view:** list of clients, each showing their `_summary.md` content
- **Per-client view:** table of all their inputs (name, people, key points, date, type) + the live top-level summary
- **Input detail:** open any raw input and read it

### Input methods

1. **Drag and drop** into the DSOS frontend — file sent to API, saved to client's input space, processed in background (extract metadata, update index, update `_summary.md`)
2. **In-workflow** — paste raw text via `/intake` or equivalent command, same processing pipeline
3. **Future state** (out of scope): pull from Google Drive, Slack, email

### Supported file types

All textual and presentation formats: `.txt`, `.md`, `.pdf`, `.docx`, `.pptx`, `.csv`, and plain pasted text.

### Processing pipeline (triggered on ingest)

1. Save raw file to `data/inputs/{client}/`
2. Extract: people involved, key points, date, input type → write row to input index
3. Update `data/inputs/{client}/_summary.md` with new signal merged into existing summary

## Relevant Files

- `data/inputs/` — new directory (to be created)
- `api/server.js` — new endpoints: `POST /api/inputs/upload`, `GET /api/inputs`, `GET /api/inputs/:client`
- `frontend/src/pages/Inputs.tsx` — new page (to be created)
- `frontend/src/App.tsx` — add route for `/inputs`
- `frontend/src/components/AppSidebar.tsx` — add nav link

## Notes

- Processing can be async/background — user drops file, UI confirms receipt immediately, data appears once processed (~5s consistent with existing chokidar watch pattern)
- `_summary.md` is internal only — never surfaced via `/intake-push` or sent to Linear/Issy
- This replaces the intent of the existing Intake page, which may need to be folded in or repurposed
- Layer 1 only — no Linear push, no product brief generation from this section
