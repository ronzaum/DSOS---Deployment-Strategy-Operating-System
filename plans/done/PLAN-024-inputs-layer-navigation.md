# Feature Implementation Plan

**Overall Progress:** `100%`

## TLDR

Restructure the Inputs section to have a top-level tab bar — "Raw Inputs / Summaries" | "Translations" — so layer-switching happens at the page level, not buried inside per-client cards. Layer 1 is unchanged. Layer 2 becomes a new cross-client view with three sections: a signal board (all Items from all translations, grouped by type), an all-translations list (cross-client, clickable to open TranslationDetail), and an untranslated files window (per-client groups with checkboxes and Create Translation).

## Critical Decisions

- **Layer 1 untouched:** `AllClientsView`, `PerClientView`, `ClientDetail`, and the existing Inputs/Translations tabs inside `ClientDetail` all stay exactly as-is. The per-client Translations tab remains accessible from Layer 1.
- **Top-level tab bar lifts layer switching to `Inputs()` root:** New `activeLayer: "raw-inputs" | "translations"` state in the root component. Tab bar renders above the drag-drop zone content.
- **Two new API endpoints (no changes to existing routes):** `GET /api/inputs/translations` (cross-client list + parsed items) and `GET /api/inputs/coverage` (translated/untranslated per client). Both read from disk on each request — no cache involvement.
- **Items format is header-then-bullets:** Translation files use `**Feature**` / `**Bug**` / `**Question**` as subsection headers under `## Items`, then `- ` bullet lines. Parser must track current type by header line, collect bullets beneath.
- **Source: line format:** `Source: file1.md, file2.md` — comma-separated in first 10 lines. Parser splits on `, ` after stripping `Source: ` prefix.
- **Translated = file appears in any Source: line for that client.** Files stay visible in the untranslated window but are greyed and labelled "Translated" once covered.
- **Untranslated window enforces per-client batching:** API is `POST /api/inputs/:client/translations` — checkboxes within a client group only. Selecting files in one group shows a "Create Translation (N)" button for that group only.
- **Client-side item aggregation:** `TranslationsView` derives the signal board by flattening `items` arrays returned by `GET /api/inputs/translations`. No extra API calls.
- **Signal board shows substance, not counts:** Feature / Bug / Question items listed as plain text with client name + date attribution. No decorative numbers.

## Tasks

- [x] 🟩 **Step 1: Add two parser helper functions to `api/parsers/inputs.js`**
  - [x] 🟩 Add `parseTranslationItems(content)` — finds `## Items` section; iterates lines tracking current type (`Feature` / `Bug` / `Question`) when a `**Type**` header line is hit; collects lines starting with `- ` as `{ type, text }` (strip the leading `- `); returns `[]` if section missing
  - [x] 🟩 Add `parseTranslationSources(content)` — scans first 15 lines for a line starting with `Source:`; strips `Source: ` prefix; splits on `, `; trims each filename; returns `[]` if not found
  - [x] 🟩 Export both functions from `module.exports`

- [x] 🟩 **Step 2: Add `GET /api/inputs/translations` to `server.js`**
  - [x] 🟩 Import `parseTranslationItems` and `parseTranslationSources` from `./parsers/inputs`
  - [x] 🟩 Route handler: loop `KNOWN_CLIENTS`; for each call `listClientTranslations(slug, INPUTS_DIR)`; for each translation row read the file with `readTranslation(slug, filename, INPUTS_DIR)`; call `parseTranslationItems(content)` to get items; build row `{ filename, date, status, client: slug, clientName: name, items }`; collect all rows across all clients; sort by `date` descending (filename prefix is `YYYY-MM-DD-HHmmss` so lexicographic sort works); respond `{ translations: [...] }`
  - [x] 🟩 Apply `authMiddleware` to the route (same pattern as all other `/api/inputs` routes)
  - [x] 🟩 Log the route in the startup console block

- [x] 🟩 **Step 3: Add `GET /api/inputs/coverage` to `server.js`**
  - [x] 🟩 Route handler: for each KNOWN_CLIENT, call `buildClientInputsResponse(slug, INPUTS_DIR)` to get the input file list (reuse existing parser, extract `.inputs` array, map to filenames only); also call `listClientTranslations(slug, INPUTS_DIR)` and for each translation read the file content via `readTranslation` then call `parseTranslationSources(content)` to get covered filenames; compute `translated = Set(all source filenames)`; compute `untranslated = inputFilenames.filter(f => !translated.has(f))`; respond `{ clients: [{ slug, name, untranslated: [...], translated: [...] }] }`
  - [x] 🟩 Apply `authMiddleware`
  - [x] 🟩 Log the route in the startup console block

- [x] 🟩 **Step 4: Add top-level tab bar to `Inputs()` in `frontend/src/pages/Inputs.tsx`**
  - [x] 🟩 Add `activeLayer` state: `useState<"raw-inputs" | "translations">("raw-inputs")`
  - [x] 🟩 Render a tab bar above the drag-drop zone div (outside it, not inside): two buttons "Raw Inputs / Summaries" and "Translations"; use the same tab styling as the existing inner tab bar in `ClientDetail` (border-b-2, -mb-px, font-mono, text-xs)
  - [x] 🟩 When `activeLayer === "translations"`: render `<TranslationsView>` instead of the `selectedClient ? PerClientView : AllClientsView` block; pass `apiFetch`, `apiPost`, `token` as props
  - [x] 🟩 Switching to `"raw-inputs"` calls `goBack()` to reset `selectedClient` and `clientData` state
  - [x] 🟩 Add types `CrossClientTranslationRow`, `ItemEntry`, `CoverageClient` to the types block:
    ```ts
    interface ItemEntry { type: string; text: string; }
    interface CrossClientTranslationRow { filename: string; date: string; status: string; client: string; clientName: string; items: ItemEntry[]; }
    interface CoverageClient { slug: string; name: string; untranslated: string[]; translated: string[]; }
    ```

- [x] 🟩 **Step 5: Build `TranslationsView` component in `Inputs.tsx`**
  - [x] 🟩 Props: `apiFetch`, `apiPost`, `token`
  - [x] 🟩 State: `translations: CrossClientTranslationRow[]`, `coverage: CoverageClient[]`, `loadingData: boolean`, `activeTranslation: { client: string; filename: string } | null`, `generating: Record<string, boolean>` (keyed by client slug)
  - [x] 🟩 `useEffect` on mount: fetch `GET /api/inputs/translations` and `GET /api/inputs/coverage` in parallel via `Promise.all`; set both state values; set `loadingData = false`
  - [x] 🟩 `refreshData()` helper: re-fetches both endpoints and updates state (called after successful translation creation)
  - [x] 🟩 When `activeTranslation !== null`: render `<TranslationDetail slug={activeTranslation.client} filename={activeTranslation.filename} onBack={() => setActiveTranslation(null)} apiFetch={apiFetch} apiPost={apiPost} token={token} />`; return early (no other content)
  - [x] 🟩 When `loadingData`: render `<p className="text-sm text-muted-foreground">Loading…</p>`
  - [x] 🟩 Otherwise render three sections in order: Signal Board → All Translations list → Untranslated Files window

- [x] 🟩 **Step 6: Signal board section inside `TranslationsView`**
  - [x] 🟩 Derive `allItems`: `translations.flatMap(t => t.items.map(i => ({ ...i, clientName: t.clientName, date: t.date })))`
  - [x] 🟩 Group by type: `features`, `bugs`, `questions` (filter allItems by `type`)
  - [x] 🟩 Render a `<section>` with heading "Signal Board"; for each of the three groups that has items, render a sub-heading (`Feature` / `Bug` / `Question`) and a list; each list item shows: item text (text-xs text-foreground) + attribution line (`{clientName} · {date}` text-xs text-muted-foreground/60 font-mono)
  - [x] 🟩 If `allItems.length === 0`: render `<p className="text-sm text-muted-foreground italic">No items yet — create translations to populate the signal board</p>`

- [x] 🟩 **Step 7: All translations list section inside `TranslationsView`**
  - [x] 🟩 Render a `<section>` with heading "Translations"
  - [x] 🟩 If `translations.length === 0`: render empty state "No translations yet"
  - [x] 🟩 Otherwise: table with columns Date | Client | File | Status (same `Th`/`Td` primitives); each row clickable → `setActiveTranslation({ client: row.client, filename: row.filename })`; status badge same styling as existing `TranslationsTab` (Draft vs Reviewed)

- [x] 🟩 **Step 8: Untranslated files window section inside `TranslationsView`**
  - [x] 🟩 Add `selectedUntranslated: Record<string, Set<string>>` state (per-client selected file sets)
  - [x] 🟩 Render a `<section>` with heading "Untranslated Files"
  - [x] 🟩 For each `CoverageClient` in `coverage`: render a client sub-heading; render untranslated files as checkboxes (each row shows filename, `onChange` toggles `selectedUntranslated[slug]`); render translated files greyed out with a "Translated" label (no checkbox, `opacity-50`); show "No inputs" if both lists empty
  - [x] 🟩 Per-client group: when `selectedUntranslated[slug]?.size > 0`, show a "Create Translation (N)" button (same `<Button size="sm">` + `Wand2` pattern as Layer 1); disabled while `generating[slug]` is true; shows "Generating…" during in-flight call
  - [x] 🟩 On click: set `generating[slug] = true`; call `POST /api/inputs/${slug}/translations` with `{ sourceFiles: [...selectedUntranslated[slug]] }` via `apiPost`; on success: toast "Translation created", clear selection for that client, call `refreshData()`, set `activeTranslation = { client: slug, filename: result.filename }`; on error: toast "Generation failed"; always clear `generating[slug]`

## Execution Groups

---

**Group A — Backend (Steps 1–3)**
Parser helper functions + two new API endpoints. No frontend changes.

```
/dev:execute Group A — Backend: Add parseTranslationItems and parseTranslationSources to api/parsers/inputs.js, export them. Add GET /api/inputs/translations (cross-client list with parsed items, auth-gated) and GET /api/inputs/coverage (per-client translated/untranslated file lists, auth-gated) to server.js. Steps 1–3 in plans/todo/PLAN-024-inputs-layer-navigation.md.
```

---

**Group B — Frontend (Steps 4–8)**
Top-level tab bar + full TranslationsView component (signal board, translations list, untranslated files window). Requires Group A complete and API running.

```
/dev:execute Group B — Frontend: Add activeLayer top-level tab bar ("Raw Inputs / Summaries" | "Translations") to Inputs() in frontend/src/pages/Inputs.tsx. Build TranslationsView component with three sections: signal board (Items from all translations grouped by Feature/Bug/Question), all-translations cross-client table (clickable to TranslationDetail), and untranslated files window (per-client checkbox groups with Create Translation button). Steps 4–8 in plans/todo/PLAN-024-inputs-layer-navigation.md.
```
