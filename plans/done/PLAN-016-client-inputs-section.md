# Feature Implementation Plan

**Overall Progress:** `100%`

Addresses [issues/016-client-inputs-section.md](issues/016-client-inputs-section.md)

## TLDR

Build a new "Inputs" section in DSOS: a live database of every raw client input ever received (checklists, transcripts, meeting notes). Each client gets a directory with a `_summary.md` (running top-level log, never pushed) and individual raw input files. Users drag-and-drop files into the frontend; the API saves them and runs background processing (metadata extraction, index update, summary update). The frontend shows all clients with summaries and a per-client table of every input received.

## Critical Decisions

- **Client selection on upload:** Upload form includes a client dropdown — system does not attempt to infer client from file content
- **Text extraction scope:** `.txt` and `.md` files read directly for metadata extraction; `.pdf`, `.docx`, `.pptx` saved as-is with type noted (binary content extraction is future state)
- **Metadata heuristics:** People extracted via pattern match on "Attendees:", "Participants:", "From:" lines; key points from first 3 bullet points or first 2 sentences of body content
- **Summary update strategy:** Each new upload appends a dated signal block to `_summary.md` — no AI call required, no condensing of prior entries
- **multer added as only new dependency:** Standard Express multipart middleware for handling file uploads
- **Intake page left as-is:** Inputs is a new section alongside Intake, not a replacement
- **`data/inputs/` follows existing data directory pattern:** Watched by chokidar, same cache/reload architecture as clients/signals/assets

## Tasks

- [x] 🟩 **Step 1: Create data/inputs/ directory and seed files**
  - [x] 🟩 Create `data/inputs/` directory
  - [x] 🟩 Create `data/inputs/index.md` with markdown table: `| Date | Client | File | Type | People | Key Points |` and one seed row per existing client (syska_hennessy, gpd_group, auld_white, 4creeks, sjb)
  - [x] 🟩 Create `data/inputs/syska_hennessy/`, `data/inputs/gpd_group/`, `data/inputs/auld_white/`, `data/inputs/4creeks/`, `data/inputs/sjb/`
  - [x] 🟩 Create `_summary.md` in each client dir with seeded summary (2–3 bullet lines covering what they want, likes, dislikes)
  - [x] 🟩 Create one seed raw input `.md` file in each client dir matching the seed row in index.md

- [x] 🟩 **Step 2: Create api/parsers/inputs.js**
  - [x] 🟩 `parseInputsIndex(content)` — parses markdown table → array of `{ date, client, file, type, people, keyPoints }`
  - [x] 🟩 `parseClientSummary(content)` — returns raw summary string (full text of `_summary.md`)
  - [x] 🟩 `buildInputsResponse(inputsDir)` — reads `index.md` + scans client subdirs for `_summary.md` → returns `{ index: [], clients: [{ slug, name, summary, inputCount }] }`
  - [x] 🟩 `buildClientInputsResponse(clientSlug, inputsDir)` — returns `{ summary, inputs: [] }` for one client by reading their subdir

- [x] 🟩 **Step 3: Add multer and wire upload pipeline in server.js**
  - [x] 🟩 Run `npm install multer` in `api/`
  - [x] 🟩 Add `inputs: null` to the `cache` object
  - [x] 🟩 Add `reloadInputs()` function — calls `buildInputsResponse(inputsDir)`, sets `cache.inputs`, logs count
  - [x] 🟩 Call `reloadInputs()` inside `loadAllData()`
  - [x] 🟩 Add `inputs/` branch in `reloadFile()` → calls `reloadInputs()`
  - [x] 🟩 Add chokidar watch glob covering `data/inputs/**`
  - [x] 🟩 `POST /api/inputs/upload` — accepts `multipart/form-data` with fields `file` and `client` (slug); validates client is one of the five known slugs; saves raw file to `data/inputs/{client}/{YYYY-MM-DD}-{originalname}`; runs heuristic extraction (people, keyPoints, type from mimetype/extension); appends row to `data/inputs/index.md`; appends dated signal block to `data/inputs/{client}/_summary.md`; responds `{ ok: true, filename: savedFilename }`
  - [x] 🟩 `GET /api/inputs` — returns `cache.inputs` or 503 if null
  - [x] 🟩 `GET /api/inputs/:client` — calls `buildClientInputsResponse(slug, inputsDir)` live from disk (not cache) or returns 404 if client dir does not exist

- [x] 🟩 **Step 4: Create frontend/src/pages/Inputs.tsx**
  - [x] 🟩 All-clients view: grid of client cards, each showing client name, input count, and first 3 lines of their summary; clicking a card switches to per-client view
  - [x] 🟩 Per-client view: back link to all-clients, full `_summary.md` text in a styled block, table of all inputs (date, file, type, people, key points)
  - [x] 🟩 Drag-and-drop zone: `onDragOver` / `onDrop` handlers on the page wrapper; on file drop, open an inline modal with client selector dropdown (the five known clients) and a confirm button
  - [x] 🟩 On confirm: call `POST /api/inputs/upload` via raw fetch (FormData requires multipart — apiPost is JSON-only); show "Uploading…" disabled state on button; on success show sonner toast "Input saved — processing in background" and trigger a `refetch`; on error show toast "Upload failed"
  - [x] 🟩 Add `FALLBACK_INPUTS` export to the fallback data file: `{ index: [], clients: [] }`
  - [x] 🟩 Use `useApiData('/api/inputs', FALLBACK_INPUTS)` for the all-clients view data

- [x] 🟩 **Step 5: Wire frontend routing and navigation**
  - [x] 🟩 Add `import Inputs from "./pages/Inputs"` and `<Route path="/inputs" element={<Inputs />} />` in `App.tsx`
  - [x] 🟩 Add `{ title: "Inputs", path: "/inputs", icon: FolderInput }` to `navItems` array in `AppSidebar.tsx` and add `FolderInput` to the lucide-react import

## Execution Groups

This plan touches a new data layer, a new parser, three new API routes, a new frontend page, and nav wiring — too large for a single session.

---

**Group A — Backend (Steps 1–3)**
Seed data structure, parser, multer, cache wiring, three API routes.

```
/dev:execute Group A — Backend: Create data/inputs/ directory with seed files, api/parsers/inputs.js parser, add multer, wire cache.inputs + reloadInputs() + upload route + GET routes into server.js. Steps 1–3 in plans/todo/PLAN-016-client-inputs-section.md.
```

---

**Group B — Frontend (Steps 4–5)**
Inputs page (all-clients view, per-client drilldown, drag-and-drop upload), route, nav link.
Requires Group A complete and API running.

```
/dev:execute Group B — Frontend: Create frontend/src/pages/Inputs.tsx with all-clients grid, per-client drilldown, and drag-and-drop upload modal. Wire route in App.tsx and nav link in AppSidebar.tsx. Steps 4–5 in plans/todo/PLAN-016-client-inputs-section.md.
```
