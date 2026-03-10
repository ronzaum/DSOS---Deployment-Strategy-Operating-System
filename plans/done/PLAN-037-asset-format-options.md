# Feature: Asset format options (layout + color/density)

**Overall Progress:** `100%`

Addresses [issues/037-asset-format-options.md](../issues/037-asset-format-options.md)

## TLDR

Add two format pickers to the generate and regenerate flows: layout (landscape/portrait) and
mode (dark dense / light clean). The backend plumbing already exists — all 5 template builders
accept `opts.colorMode` and `opts.density`, and `composeAssetHtml()` uses `config.format`,
`config.colorMode`, `config.density`. Just need to wire user selection from frontend → API →
template builder → compose, and store the choice in the registry.

## Critical Decisions

- **Override, don't replace:** Templates have sensible default formats (kickoff-deck = landscape,
  progress-report = portrait). User selection overrides the template default via `opts.format`.
  If user picks nothing, template default wins.
- **Two toggle groups, not dropdowns:** Layout (Landscape / Portrait) and Mode (Dark Dense / Light
  Clean) as small button groups in step 2 of the generate modal — matches existing UI density.
- **Store in registry:** `format`, `colorMode`, `density` saved on the registry entry so
  regeneration preserves the user's choice without re-asking.
- **Regenerate inherits:** The DraftViewer regenerate flow uses the stored format options from the
  registry entry. User doesn't re-pick on every regeneration.

## Tasks

- [x] 🟩 **Step 1: Wire format options through `generateAssetContent()`**
  - [x] 🟩 Add `format`, `colorMode`, `density` to the params destructured in `generateAssetContent()` (server.js ~L597)
  - [x] 🟩 Pass `{ colorMode, density }` as the `opts` argument to each template builder call (currently not passed)
  - [x] 🟩 After getting config back from the builder, override `config.format` if the user specified one (i.e. `if (format) config.format = format`)

- [x] 🟩 **Step 2: Accept format params in API routes**
  - [x] 🟩 In POST `/api/assets/generate` (~L777): destructure `format`, `colorMode`, `density` from `req.body` and pass to `generateAssetContent()`
  - [x] 🟩 Store `format`, `colorMode`, `density` in the `addEntry()` call
  - [x] 🟩 In POST `/api/assets/:id/regenerate` (~L801): read `format`, `colorMode`, `density` from the existing registry entry and pass to `generateAssetContent()` (so regeneration preserves the original choice)

- [x] 🟩 **Step 3: Add format picker UI to generate modal**
  - [x] 🟩 Add two state variables: `layout` (default `""` = use template default) and `mode` (default `"dark-dense"`)
  - [x] 🟩 Add two toggle button groups after the type-specific fields and before the notes textarea in `GenerateModal` step 2:
    - Layout: `Landscape` / `Portrait` (maps to `format` param)
    - Mode: `Dark Dense` / `Light Clean` (maps to `colorMode` + `density` — dark dense = `black`+`dense`, light clean = `white`+`light`)
  - [x] 🟩 Include `format`, `colorMode`, `density` in the params object passed to `onGenerate()`
  - [x] 🟩 Reset these state variables on modal open (in the existing `useEffect`)

- [x] 🟩 **Step 4: Smoke test**
  - [x] 🟩 Start both servers, generate a kickoff-deck with each of the 4 combinations (landscape dark-dense, landscape light-clean, portrait dark-dense, portrait light-clean) — confirm HTML renders correctly in each mode
  - [x] 🟩 Regenerate one — confirm it preserves the original format choice
