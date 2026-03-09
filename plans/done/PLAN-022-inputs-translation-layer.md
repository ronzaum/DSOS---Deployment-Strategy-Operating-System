# Feature Implementation Plan

**Overall Progress:** `100%` (All steps complete)

Addresses [issues/022-inputs-translation-layer.md](issues/022-inputs-translation-layer.md)

## TLDR

Build Layer 2 of the Inputs section: select one or more raw client inputs in the frontend → Claude API generates a single structured translation document that reads like a product expert wrote it → Ron views, edits (full markdown textarea), and polishes it in DSOS. Translations live in `data/inputs/{client}/translations/` and surface as a new tab in the per-client Inputs view. A secondary Claude Code slash command provides the same capability for power users.

## Critical Decisions

- **Claude API for generation and polish:** `claude-sonnet-4-6` via `@anthropic-ai/sdk` in the API. `ANTHROPIC_API_KEY` already set in `api/.env`.
- **One translation per creation event:** 1–N input files selected → one output doc. Multiple translations per client supported, each timestamped.
- **Storage:** `data/inputs/{client}/translations/YYYY-MM-DD-HHmmss-translation.md` — timestamp suffix prevents collisions when multiple translations are created on the same day.
- **Fixed doc structure:** Summary / Items (Feature | Bug | Question) / Ron's Notes — always identical.
- **Polish = second Claude call:** "Polish" button sends existing translation text to Claude with a rewrite prompt; overwrites the file with the result.
- **Editing in DSOS frontend:** Full markdown `<textarea>` + Save/Cancel. No external editor.
- **Frontend trigger (primary):** Checkbox column on inputs table → "Create Translation (N)" button appears when 1+ rows selected.
- **Claude Code command (secondary):** `/intake:create-translation` slash command — calls the same `POST /api/inputs/:client/translations` route.
- **Layer 2 tab:** "Translations" tab added to per-client view alongside the existing "Inputs" tab.
- **No chokidar reload for translations:** Translation routes read from disk on each request — same live-read pattern as `buildClientInputsResponse`.
- **New dependency:** `@anthropic-ai/sdk` added to `api/package.json`.

## Tasks

- [x] 🟩 **Step 1: Create translations directories, seed file, and install SDK**
  - [x] 🟩 Run `npm install @anthropic-ai/sdk` in `api/`
  - [x] 🟩 Create `data/inputs/syska_hennessy/translations/`, `data/inputs/gpd_group/translations/`, `data/inputs/auld_white/translations/`, `data/inputs/4creeks/translations/`, `data/inputs/sjb/translations/`
  - [x] 🟩 Create one seed translation file in `data/inputs/syska_hennessy/translations/2026-01-14-120000-translation.md` using the fixed doc structure with realistic Syska Hennessy content (sourcing from the existing seed input `2026-01-14-syska-mep-checklist.md`)

- [x] 🟩 **Step 2: Add translation parser functions to api/parsers/inputs.js**
  - [x] 🟩 `listClientTranslations(clientSlug, inputsDir)` — reads `data/inputs/{client}/translations/` dir; returns `[]` if dir does not exist; for each `.md` file, parses `date` from the `YYYY-MM-DD` filename prefix and `status` by scanning first 10 lines for `Status: Draft` or `Status: Reviewed` (defaults to `Draft`); returns array of `{ filename, date, status }` sorted newest-first
  - [x] 🟩 `readTranslation(clientSlug, filename, inputsDir)` — validates that `filename` is a basename only (no slashes) and ends in `.md`; reads `data/inputs/{client}/translations/{filename}`; returns file content string or `null` if not found

- [x] 🟩 **Step 3: Add Claude helpers and translation routes to server.js**
  - [x] 🟩 Import `Anthropic` from `@anthropic-ai/sdk`; instantiate `const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })` at module level
  - [x] 🟩 Write `async function generateTranslation(clientName, sourceFilenames, sourceContents)`
  - [x] 🟩 Write `async function polishTranslation(existingContent)`
  - [x] 🟩 `POST /api/inputs/:client/translations`
  - [x] 🟩 `GET /api/inputs/:client/translations`
  - [x] 🟩 `GET /api/inputs/:client/translations/:filename`
  - [x] 🟩 `PUT /api/inputs/:client/translations/:filename`
  - [x] 🟩 `POST /api/inputs/:client/translations/:filename/polish`

- [x] 🟩 **Step 4: Add Translations tab to frontend/src/pages/Inputs.tsx**
  - [x] 🟩 Add `activeTab: 'inputs' | 'translations'` state to `ClientDetail`; render two tab buttons ("Inputs" and "Translations") above the content area; pass `activeTab` and `setActiveTab` down as needed
  - [x] 🟩 Add checkbox column to the inputs table in `ClientDetail`: `selectedFiles: Set<string>` state; prepend a `<th>` (empty header) and `<td><input type="checkbox"></td>` column to each row; "Create Translation ({n})" button appears in the "Inputs" section header `when selectedFiles.size > 0`, disabled while generating, shows "Generating…" during in-flight call
  - [x] 🟩 On "Create Translation" click: call `POST /api/inputs/:client/translations` with `{ sourceFiles: [...selectedFiles] }`; on success: toast "Translation created", clear selection, switch to Translations tab, and set the new translation as the active detail view; on error: toast "Generation failed"
  - [x] 🟩 Create `TranslationsTab` component inside `Inputs.tsx`: on mount fetches `GET /api/inputs/:client/translations` via `apiFetch`; renders a list of translation rows (date, status badge styled same as type badges in inputs table); clicking a row calls `setActiveTranslation(filename)`; shows "No translations yet — select inputs and click Create Translation" when list is empty
  - [x] 🟩 Create `TranslationDetail` component inside `Inputs.tsx`: receives `client slug` and `filename`; on mount fetches `GET /api/inputs/:client/translations/:filename`; in view mode renders content in a `<pre>` block (same style as file viewer modal); "Edit" button switches to a full-height `<textarea>` pre-filled with the raw markdown, with "Save" and "Cancel" buttons; "Save" calls `PUT` route and returns to view mode showing updated content; "Cancel" discards changes and returns to view mode; "Polish" button (in view mode only) calls `POST /polish`, shows "Polishing…" disabled state, then replaces displayed content with result; "← Back" link returns to translation list
  - [x] 🟩 Add `Wand2` from `lucide-react` to the Polish button icon import

- [x] 🟩 **Step 5: Create Claude Code slash command**
  - [x] 🟩 Create `.claude/commands/intake/create-translation.md` — instructs Claude to: ask for client slug and source filenames if not provided; call `POST /api/inputs/{client}/translations` with `{ sourceFiles: [...] }` via `curl` against `http://localhost:3001` with the JWT token from `.claude/session-env` or prompt user to run `curl` manually; print the returned filename and first 200 characters of the generated content

## Execution Groups

---

**Group A — Backend (Steps 1–3)**
Translations dirs, seed file, SDK install, parser functions, Claude helper functions, five API routes.

```
/dev:execute Group A — Backend: Install @anthropic-ai/sdk, create data/inputs/{client}/translations/ dirs with one seed translation file, add listClientTranslations and readTranslation to api/parsers/inputs.js, add generateTranslation and polishTranslation Claude helpers and five translation routes (POST generate, GET list, GET one, PUT save, POST polish) to server.js. Steps 1–3 in plans/todo/PLAN-022-inputs-translation-layer.md.
```

---

**Group B — Frontend + Command (Steps 4–5)**
Translations tab, checkbox selection, Create Translation button, TranslationsTab + TranslationDetail components with view/edit/polish, Claude Code slash command.
Requires Group A complete and API running.

```
/dev:execute Group B — Frontend + Command: Add Translations tab to per-client view in Inputs.tsx — checkbox column on inputs table, "Create Translation (N)" button, TranslationsTab component (list view), TranslationDetail component (view + markdown textarea edit + save + polish button). Create .claude/commands/intake/create-translation.md slash command. Steps 4–5 in plans/todo/PLAN-022-inputs-translation-layer.md.
```
