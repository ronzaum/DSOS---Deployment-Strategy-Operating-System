# Feature Implementation Plan

**Overall Progress:** `100%` *(All steps complete — Group A and Group B done)*

## TLDR

Build Layer 3 (Brief) of the Inputs section. Rename the three top-level layer tabs to Capture | Translate | Brief. Brief is a curated list of product items Ron promotes from the Signal Board — sparse by design. Each item is a markdown file in `data/inputs/brief/`. Ron can open any item to read it, edit his notes, and push it to Linear via a real API call. 6 simulated items are pre-seeded so the view looks populated on first load. The Signal Board in the Translate layer gets "Add to Brief" buttons per item as the promotion entry point.

## Critical Decisions

- **Layer names:** `"capture"` (was `"raw-inputs"`) | `"translate"` (was `"translations"`) | `"brief"` (new) — all three in the top-level tab bar in `Inputs()`
- **Data model:** one markdown file per brief item in `data/inputs/brief/`, named `{id}-{type}-{slug}.md`; fields parsed from top lines (`Type:`, `Status:`, `Clients:`, `Sources:`, `Created:`, `LinearId:`, `LinearUrl:`) plus `## Description` and `## Ron's Notes` sections
- **Simulated data:** 6 pre-seeded files — 3 with `Status: New`, 3 with `Status: In Linear` and fake Linear IDs — so Brief landing page is non-empty on first load
- **Promotion entry point:** "Add to Brief" button per Signal Board item in `TranslationsView` calls `POST /api/inputs/brief`; no drag-and-drop, no auto-population
- **Merging:** not implemented — each "Add to Brief" call creates one item; merge is manual via Ron editing the description in Ron's Notes
- **Push to Linear:** real Linear GraphQL API call using `LINEAR_API_KEY`, `LINEAR_TEAM_ID`, `LINEAR_PROJECT_ID`, `LINEAR_ASSIGNEE_ID` already in `api/.env`; on success writes `LinearId`, `LinearUrl`, and `Status: In Linear` back to the markdown file
- **Linear status in DS-OS:** status is set at push time and stored in the markdown file; no polling — DS-OS is source of truth for status after push
- **Item detail access:** clicking any row in Brief list → `BriefItemDetail` view (same pattern as `TranslationDetail`); Ron's Notes is the only editable field in the detail view

## Tasks

- [x] 🟩 **Step 1: Create `data/inputs/brief/` directory with 6 simulated item files**
  - [ ] 🟥 Create `data/inputs/brief/001-feature-pdf-export.md` — Type: Feature, Status: New, Clients: Syska Hennessy/GPD Group, description: engineers need PDF export with QA overlay annotations intact for AHJ submissions; current export strips all overlay markings
  - [ ] 🟥 Create `data/inputs/brief/002-feature-revit-autosync.md` — Type: Feature, Status: New, Clients: Syska Hennessy, description: Revit plugin should auto-sync drawing changes to the QA/QC queue without manual re-upload trigger
  - [ ] 🟥 Create `data/inputs/brief/003-bug-clash-detection-mep.md` — Type: Bug, Status: New, Clients: Syska Hennessy/4Creeks, description: clash detection misidentifies MEP service penetrations through structural members as unresolved clashes; produces false positives on ~15% of penetrations
  - [ ] 🟥 Create `data/inputs/brief/004-ask-revit-version-timeline.md` — Type: Ask, Status: In Linear, LinearId: LIN-38, LinearUrl: https://linear.app/structured-ai/issue/LIN-38, Clients: GPD Group/Auld & White, description: confirm which Revit versions (2022–2025) are officially supported and the timeline for any version gaps
  - [ ] 🟥 Create `data/inputs/brief/005-feature-sharepoint-integration.md` — Type: Feature, Status: In Linear, LinearId: LIN-41, LinearUrl: https://linear.app/structured-ai/issue/LIN-41, Clients: 4Creeks/SJB, description: drawings managed in SharePoint should sync directly to the QA/QC queue without export/import steps
  - [ ] 🟥 Create `data/inputs/brief/006-bug-symbol-false-positives.md` — Type: Bug, Status: In Linear, LinearId: LIN-44, LinearUrl: https://linear.app/structured-ai/issue/LIN-44, Clients: SJB, description: computer vision model returns false positives on structural steel connection symbols in SJB drawing sets; symbols are flagged as non-compliant MEP elements
  - [ ] 🟥 Each file uses the fixed markdown structure: `# {title}` heading, then `Type:` / `Status:` / `Clients:` / `Sources:` / `Created: 2026-03-09` / `LinearId:` / `LinearUrl:` lines, then `## Description` section, then `## Ron's Notes` section with realistic content

- [x] 🟩 **Step 2: Add parser functions to `api/parsers/inputs.js`**
  - [ ] 🟥 Add `parseBriefItem(content)` — scans first 20 lines for `Type:`, `Status:`, `Clients:`, `Sources:`, `Created:`, `LinearId:`, `LinearUrl:` (strip prefix, trim); extracts the `# ` heading line as `title`; extracts body of `## Description` section (lines between that heading and the next `##` or end of file, joined and trimmed); extracts body of `## Ron's Notes` section (same pattern); returns `{ title, type, status, clients: string[], sources: string[], created, linearId, linearUrl, description, ronsNotes }`
  - [ ] 🟥 Add `listBriefItems(briefDir)` — `fs.readdirSync(briefDir)` filtered to `.md` files; for each: read file content with `fs.readFileSync`, call `parseBriefItem(content)`, derive `id` from filename minus `.md` extension; return array sorted ascending by filename
  - [ ] 🟥 Export both from `module.exports`

- [x] 🟩 **Step 3: Add `GET /api/inputs/brief` and `GET /api/inputs/brief/:id` to `server.js`**
  - [ ] 🟥 Import `listBriefItems`, `parseBriefItem` from `./parsers/inputs`
  - [ ] 🟥 Define `BRIEF_DIR = path.join(INPUTS_DIR, 'brief')` near the other `*_DIR` constants
  - [ ] 🟥 `GET /api/inputs/brief`: call `listBriefItems(BRIEF_DIR)`, respond `{ items: [...] }` where each item is `{ id, filename, title, type, status, clients, sources, created, linearId, linearUrl, description, ronsNotes }`; auth-gated with `authMiddleware`
  - [ ] 🟥 `GET /api/inputs/brief/:id`: read `path.join(BRIEF_DIR, `${req.params.id}.md`)` with `fs.readFileSync`; call `parseBriefItem(content)`; respond `{ id: req.params.id, filename, ...parsed }`; return 404 if file not found; auth-gated
  - [ ] 🟥 Log both routes in the startup `console.log` block

- [x] 🟩 **Step 4: Add `PUT /api/inputs/brief/:id` and `POST /api/inputs/brief` to `server.js`**
  - [ ] 🟥 `PUT /api/inputs/brief/:id`: read existing file; find `## Ron's Notes\n` in content; replace everything after it (to end of file) with `\n${req.body.ronsNotes.trim()}\n`; write file back; respond `{ id, ronsNotes: req.body.ronsNotes }`; return 404 if file not found; auth-gated
  - [ ] 🟥 `POST /api/inputs/brief`: accept `{ type, text, clients, sources }` in body; count existing `.md` files in `BRIEF_DIR` to derive next ID (zero-padded to 3 digits); generate `slug` from `text` (lowercase, replace non-alphanumeric with `-`, collapse multiple `-`, truncate to 30 chars); write new markdown file to `path.join(BRIEF_DIR, `${id}-${type.toLowerCase()}-${slug}.md`)`; respond `{ id: newId, filename }`; auth-gated
  - [ ] 🟥 Log both routes in the startup `console.log` block

- [x] 🟩 **Step 5: Add `POST /api/inputs/brief/:id/push` to `server.js`**
  - [ ] 🟥 Read the brief item file, call `parseBriefItem(content)` to get `title`, `description`, `clients`
  - [ ] 🟥 Build Linear GraphQL mutation `issueCreate` with: `title` = item title, `description` = `${description}\n\nClients: ${clients.join(', ')}`, `teamId` = `process.env.LINEAR_TEAM_ID`, `projectId` = `process.env.LINEAR_PROJECT_ID`, `assigneeId` = `process.env.LINEAR_ASSIGNEE_ID`
  - [ ] 🟥 Call `https://api.linear.app/graphql` via `fetch` (Node 18+ built-in) with `Authorization: ${process.env.LINEAR_API_KEY}` header and `Content-Type: application/json`
  - [ ] 🟥 On success: update the file — replace the `LinearId:` line with `LinearId: ${issue.identifier}`, `LinearUrl:` line with `LinearUrl: ${issue.url}`, `Status:` line with `Status: In Linear`; write file back
  - [ ] 🟥 Respond `{ linearId: issue.identifier, linearUrl: issue.url }`; on Linear API error respond 502 with `{ error: 'Linear push failed' }`; auth-gated
  - [ ] 🟥 Log route in startup block

- [x] 🟩 **Step 6: Update tab bar in `Inputs()` to Capture | Translate | Brief**
  - [ ] 🟥 Change `activeLayer` type from `"raw-inputs" | "translations"` to `"capture" | "translate" | "brief"`
  - [ ] 🟥 Rename `"raw-inputs"` → `"capture"` and `"translations"` → `"translate"` everywhere in the component (state init, click handler, conditional renders)
  - [ ] 🟥 Add `"brief"` as third tab option; tab label map: `capture` → "Capture", `translate` → "Translate", `brief` → "Brief"
  - [ ] 🟥 When `activeLayer === "brief"`: render `<BriefView apiFetch={apiFetch} apiPost={apiPost} token={token} />` inside the drag-drop div, alongside the existing `translate` and `capture` branches
  - [ ] 🟥 Add `BriefItem` and `BriefItemFull` interfaces to the types block:
    ```ts
    interface BriefItem { id: string; filename: string; title: string; type: string; status: string; clients: string[]; sources: string[]; created: string; linearId: string; linearUrl: string; description: string; ronsNotes: string; }
    ```

- [x] 🟩 **Step 7: Add "Add to Brief" button to Signal Board items in `TranslationsView`**
  - [ ] 🟥 Add `addedToBrief: Set<string>` state to `TranslationsView` (keyed by `${item.clientName}||${item.text}`)
  - [ ] 🟥 Add `addingToBrief: Set<string>` state for in-flight tracking (same key)
  - [ ] 🟥 Each Signal Board `<li>` item: add a small `<Button size="sm" variant="ghost">` "Add to Brief" on the right side; disabled while `addingToBrief.has(key)` or `addedToBrief.has(key)`; shows "Added" text if already added
  - [ ] 🟥 On click: set `addingToBrief.add(key)`; call `apiPost("/api/inputs/brief", { type: item.type, text: item.text, clients: [item.clientName], sources: [] })`; on success: toast "Added to Brief", move key to `addedToBrief`; on error: toast "Failed to add"; always clear `addingToBrief`

- [x] 🟩 **Step 8: Build `BriefView` component in `Inputs.tsx`**
  - [ ] 🟥 Props: `apiFetch`, `apiPost`, `token`
  - [ ] 🟥 State: `items: BriefItem[]`, `loadingData: boolean`, `activeItem: string | null`, `pushing: Record<string, boolean>` (keyed by item id)
  - [ ] 🟥 `useEffect` on mount: fetch `GET /api/inputs/brief`, set `items`, set `loadingData = false`
  - [ ] 🟥 When `activeItem !== null`: return `<BriefItemDetail id={activeItem} onBack={() => { setActiveItem(null); /* re-fetch */ fetchItems(); }} apiFetch={apiFetch} apiPost={apiPost} token={token} />`
  - [ ] 🟥 Derive `openItems = items.filter(i => i.status === "New")` and `inLinearItems = items.filter(i => i.status === "In Linear")`
  - [ ] 🟥 Render **Open** section: heading "Open" + count badge; table with columns Type | Description | Clients | Action; each row clickable → `setActiveItem(item.id)`; Action column has "Push to Linear" `<Button size="sm">` — on click: set `pushing[id] = true`; call `apiPost(`/api/inputs/brief/${item.id}/push`, {})`; on success: refetch items, toast "Pushed to Linear"; on error: toast "Push failed"; always clear `pushing[id]`
  - [ ] 🟥 Render **In Linear** section: heading "In Linear" + count badge; same table columns but Action column shows `{item.linearId}` as a clickable badge (`<a href={item.linearUrl} target="_blank" rel="noreferrer">`) instead of push button; if `linearUrl` is empty, show plain text badge
  - [ ] 🟥 Type badges: Feature = `bg-blue-500/10 text-blue-400`, Bug = `bg-red-500/10 text-red-400`, Ask = `bg-yellow-500/10 text-yellow-400`

- [x] 🟩 **Step 9: Build `BriefItemDetail` component in `Inputs.tsx`**
  - [ ] 🟥 Props: `id`, `onBack`, `apiFetch`, `apiPost`, `token`
  - [ ] 🟥 State: `item: BriefItem | null`, `loading`, `editingNotes`, `notesDraft: string`, `saving`, `pushing`
  - [ ] 🟥 `useEffect` on mount or `id` change: fetch `GET /api/inputs/brief/${id}`, set `item`, set `loading = false`
  - [ ] 🟥 Render header: back link "← Brief" + right-aligned actions (Edit Notes / Push to Linear or Open in Linear)
  - [ ] 🟥 Render item body: type badge + title (`h1`), Clients line (comma-separated), Sources line (comma-separated, labelled "Sources:"), Description block (card with pre-formatted text), Ron's Notes section
  - [ ] 🟥 Ron's Notes: when `!editingNotes` show content in card + "Edit Notes" button; when `editingNotes` show textarea with `notesDraft`, Save and Cancel buttons; Save calls `PUT /api/inputs/brief/${id}` (raw `fetch` with `PUT` method + JWT token, same pattern as `handleSave` in `TranslationDetail`) with `{ ronsNotes: notesDraft }`; on success update `item.ronsNotes` in local state, set `editingNotes = false`, toast "Notes saved"
  - [ ] 🟥 Push to Linear button (when `item.status === "New"`): calls `apiPost(`/api/inputs/brief/${id}/push`, {})`; on success: update local item state with returned `linearId` and `linearUrl`, set `item.status = "In Linear"`, toast "Pushed to Linear — {linearId}"; on error: toast "Push failed"
  - [ ] 🟥 Open in Linear link (when `item.status === "In Linear"`): `<a href={item.linearUrl} target="_blank">` showing LinearId badge

## Execution Groups

---

**Group A — Data + Backend (Steps 1–5)**
Simulated data files + parser functions + all 5 API routes. No frontend changes.

```
/dev:execute Group A — Data + Backend: Create 6 simulated brief item markdown files in data/inputs/brief/, add parseBriefItem and listBriefItems to api/parsers/inputs.js, and add 5 new auth-gated routes to server.js (GET /api/inputs/brief, GET /api/inputs/brief/:id, PUT /api/inputs/brief/:id, POST /api/inputs/brief, POST /api/inputs/brief/:id/push with real Linear GraphQL API call). Steps 1–5 in plans/todo/PLAN-025-inputs-brief-layer.md.
```

---

**Group B — Frontend (Steps 6–9)**
Tab rename (raw-inputs→Capture, translations→Translate, +Brief), "Add to Brief" on Signal Board items, BriefView landing page (Open + In Linear sections with Push buttons and Linear ID links), BriefItemDetail (full item, editable Ron's Notes, Push to Linear). Requires Group A complete and API running.

```
/dev:execute Group B — Frontend: Rename top-level tabs to Capture | Translate | Brief in Inputs.tsx. Add "Add to Brief" button per item to the Signal Board in TranslationsView. Build BriefView component (Open section with Push to Linear per row, In Linear section with clickable LinearId badges). Build BriefItemDetail component (full item view, editable Ron's Notes via PUT, Push to Linear via POST, Open in Linear link). Steps 6–9 in plans/todo/PLAN-025-inputs-brief-layer.md.
```
