# Feature Implementation Plan — Inputs Enhancements (018–021)

**Overall Progress:** `100%`

## TLDR

Four focused improvements to the Inputs section: file-type icons in the per-client table (018), a people-column parser audit (019), a client summary comparison view (020), and a keyword/people search bar on the all-clients view (021). Three changes are frontend-only in `Inputs.tsx`; one is a parser audit in `inputs.js`. No new dependencies, no new routes except the optional raw-search endpoint (explicitly deferred to a follow-up).

Addresses:
- `issues/018-inputs-file-type-icons.md`
- `issues/019-inputs-people-column-filtering.md`
- `issues/020-inputs-summary-comparison-view.md`
- `issues/021-inputs-search-bar.md`

## Critical Decisions

- **018 — Icon placement:** Icon goes in the File cell (left of filename), not in a separate column. Keeps table column count unchanged.
- **019 — Parser scope:** `parseInputsIndex` in `inputs.js` passes `row.people` through from `parseTable` with no filtering. The upload handler in `server.js` is the write path for index.md rows — that's where the people field originates. Audit both: confirm no org-level filtering exists anywhere; if the field is simply empty on upload (no extraction), document it as a data-population gap rather than a code bug.
- **020 — No new API routes:** Compare mode fetches each selected client via the existing `GET /api/inputs/:client` in parallel. Max 3 clients at once.
- **021 — Summarised MVP only:** Raw-file search (needs backend grep route) is explicitly out of scope per the issue spec. Scope = client-side filter across `data.index` (the flat `InputRow[]` already in memory). Raw search deferred to a follow-up.
- **021 — Scope toggle UI:** A two-tab toggle (Summarised / Raw) where Raw shows a "coming soon" placeholder keeps the UI honest without implementing the backend yet.
- **Inputs.tsx state ownership:** `searchQuery` and `compareMode`/`compareClients` state lives in `AllClientsView` (not hoisted to `Inputs`) since they're only relevant to the all-clients view and don't affect per-client navigation.

## Tasks

- [x] 🟩 **Step 1 — 019: Audit people-extraction write path**
  - [x] 🟩 Read the upload handler in `api/server.js` (~line 707) — locate where the index.md row is written and what value is used for the People column
  - [x] 🟩 Read `api/parsers/inputs.js` `parseInputsIndex` and confirm it does not filter `row.people` against any org/name list
  - [x] 🟩 If the upload handler filters names against a known-clients or internal list, remove the filter so all names are written verbatim
  - [x] 🟩 If the People field is simply empty on upload (no extraction), add a code comment noting this is a data-population gap and close the code-level fix here
  - **Finding:** No org-level filtering exists. `extractMetadata` captures all names on the matched line verbatim. Empty people field = document has no Attendees/Participants/From header. Comment added to `extractMetadata` to document this.

- [x] 🟩 **Step 2 — 018: File-type icon map in ClientDetail**
  - [x] 🟩 Add imports to `Inputs.tsx`: `Mic, Mail, Users, ClipboardList, BarChart2` from `lucide-react` (alongside existing `ArrowLeft, FileText, Upload`)
  - [x] 🟩 Add a `FILE_TYPE_ICON` map constant above the `ClientDetail` function: `transcript → Mic`, `email → Mail`, `meeting-note → Users`, `checklist → ClipboardList`, `report → BarChart2`, default `→ FileText`
  - [x] 🟩 In `ClientDetail`, update the File `<Td>` to render the mapped icon at `h-3.5 w-3.5 shrink-0 text-muted-foreground` inline-flex left of the filename text

- [x] 🟩 **Step 3 — 021: Search bar on AllClientsView (summarised scope)**
  - [x] 🟩 Add `searchQuery` and `searchScope: 'summarised' | 'raw'` state inside `AllClientsView`
  - [x] 🟩 Render a search `<input>` between the header block and the stat line: full-width, monospace placeholder `"Search inputs…"`, controlled by `searchQuery`
  - [x] 🟩 Render a two-option scope toggle (pill buttons or tabs) beside the input: "Summarised" and "Raw"
  - [x] 🟩 When `searchQuery` is non-empty and scope is `summarised`: filter `data.index` rows where any of `file`, `people`, `keyPoints`, `type` contains the query (case-insensitive). Render results in a flat table with columns: Client, Date, File (with icon from Step 2's map), Type, People, Key Points. Show "No results" if empty.
  - [x] 🟩 When `searchQuery` is non-empty and scope is `raw`: render a muted placeholder `"Raw search coming soon"` instead of the table
  - [x] 🟩 When `searchQuery` is empty: render the normal stat line + card grid (existing behaviour unchanged)

- [x] 🟩 **Step 4 — 020: Summary comparison mode in AllClientsView**
  - [x] 🟩 Add `compareMode: boolean` and `compareClients: string[]` state inside `AllClientsView`
  - [x] 🟩 Add `compareSummaries: Record<string, string | undefined>` state to hold fetched summary text per slug; populate by calling `apiFetch('/api/inputs/:slug')` for each selected client
  - [x] 🟩 Add a "Compare" button in the `AllClientsView` header row (right-aligned, alongside the stat line). Clicking toggles `compareMode`. In compare mode, button label changes to "Exit compare".
  - [x] 🟩 In compare mode, render the card grid with `CompareCardButton` components (checkbox-style). Selecting adds slug to `compareClients` (max 3). Deselecting removes it and clears its summary.
  - [x] 🟩 On select: fetch `GET /api/inputs/:slug`, store `result.summary` in `compareSummaries[slug]`
  - [x] 🟩 When `compareClients.length >= 1`: render a `grid-cols-{n}` layout (1–3 cols) below the card grid. Each column: client name heading + `<pre>` monospace summary block. Shows "Loading…" while fetching, "No summary yet" if empty.
  - [x] 🟩 `apiFetch` passed as prop from `Inputs` parent to `AllClientsView` and used for compare fetches

## Execution Groups

All steps can be executed in a single session — they touch only two files (`api/server.js` audit + `frontend/src/pages/Inputs.tsx`) and have no inter-step blocking dependencies. Step 1 is read-only (or a trivial one-line fix); Steps 2–4 are additive changes to `Inputs.tsx`.

Paste-ready execute prompt:

```
/dev:execute PLAN-018-inputs-enhancements — Steps 1–4 (all groups). Implements issues 018–021 across api/server.js (people-field audit) and frontend/src/pages/Inputs.tsx (file-type icons, search bar, comparison view). Full plan at plans/todo/PLAN-018-inputs-enhancements.md.
```
