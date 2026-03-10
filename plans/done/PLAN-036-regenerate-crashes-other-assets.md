# Fix: Regenerate crashes other assets

**Overall Progress:** `100%`

Addresses [issues/036-regenerate-crashes-other-assets.md](../issues/036-regenerate-crashes-other-assets.md)

## TLDR

Regenerating one asset can crash all other assets because: (1) `generateAssetContent()` passes
null config to `composeAssetHtml()` when data providers return null, causing an unhandled crash,
and (2) registry writes happen before generation succeeds, so a failed regeneration can leave
the registry in a bad state. Fix both: add a null guard in `generateAssetContent()` before
calling compose, and reorder the regenerate route to only write registry after successful generation.

## Critical Decisions

- **Guard in `generateAssetContent()`, not in each template:** The 5 template builders already
  return null for null data — the missing guard is one level up in `generateAssetContent()` which
  blindly passes the result to `composeAssetHtml()`. One null check there covers all types.
- **Reorder, don't add locking:** The registry race condition is theoretical (single-threaded
  Node, no concurrent regenerations in practice). The real bug is that `updateEntry()` is called
  even when generation fails. Fix by reordering, not adding a mutex.
- **Back up HTML before overwrite:** Simple `fs.copyFileSync` to a `.bak` file before overwriting.
  If generation fails, the original HTML is preserved.

## Tasks

- [x] 🟩 **Step 1: Add null guard in `generateAssetContent()`**
  - [x] 🟩 After the switch block in `generateAssetContent()` (server.js ~L626), check if `config` is null/undefined and throw a descriptive error: `"No data available for {type} (client or feature may not exist)"`
  - [x] 🟩 This catches all 5 asset types — every builder returns null when data is missing

- [x] 🟩 **Step 2: Reorder regenerate route to generate-then-write**
  - [x] 🟩 In the `/api/assets/:id/regenerate` route (server.js ~L801-831): move `updateEntry()` to AFTER the HTML file write succeeds
  - [x] 🟩 Before overwriting the HTML file, copy the existing file to `{id}.bak.html` using `fs.copyFileSync`
  - [x] 🟩 If `generateAssetContent()` throws, the catch block already returns 500 — no registry or file changes happen

- [x] 🟩 **Step 3: Same treatment for generate route**
  - [x] 🟩 In the `/api/assets/generate` route (server.js ~L777-798): pre-generate UUID so htmlPath is computed before addEntry(), included in initial call — no separate updateEntry() needed
  - [x] 🟩 Compute `htmlPath` before `addEntry()` and include it in the initial entry object. Updated registry.js to respect caller-supplied id.

- [x] 🟩 **Step 4: Smoke test**
  - [x] 🟩 Start API with `npm run dev`, hit regenerate endpoint with curl for an existing asset — confirm it succeeds and other assets are intact
  - [x] 🟩 Hit generate with a bad/nonexistent client slug — confirm it returns 500 with descriptive message `"No data available for kickoff-deck (client or feature may not exist)"` and existing assets unchanged
