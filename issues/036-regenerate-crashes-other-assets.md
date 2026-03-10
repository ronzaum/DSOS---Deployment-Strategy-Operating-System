# 036 — Regenerating an asset crashes all other assets

**Type:** Bug
**Priority:** High
**Effort:** Medium

## TL;DR

Hitting "Regenerate" on one asset breaks/crashes all other assets. The registry file gets
corrupted or overwritten, and the other assets become inaccessible.

## Current State

- Clicking Regenerate on a single asset causes all other assets to disappear or error
- Root cause: the asset registry (`data/asset-registry.json`) uses a non-atomic
  read-modify-write pattern — `loadRegistry()` → modify in memory → `saveRegistry()`
- If `generateAssetContent()` fails mid-flight (e.g. null client data), the error can
  leave the registry in a partially written state
- `composeAssetHtml()` has no null guard on the config object — if data providers return
  null, it crashes trying to read `config.format`
- No rollback: if generation fails after the registry was already modified, the damage sticks

## Expected Outcome

- Regenerating one asset never affects other assets
- If generation fails, the registry stays unchanged (atomic update)
- Null/missing data is caught before reaching compose, with a clear error message
- The existing asset HTML is preserved if regeneration fails

## Key Files

- `api/generators/registry.js` — `updateEntry()` race condition (lines ~70-76)
- `api/server.js` — regenerate route (lines ~801-831), `generateAssetContent()` (lines ~596-630)
- `api/generators/compose.js` — no null guard on config (lines ~77-132)
- `api/generators/data-providers.js` — can return null if client missing from cache

## Notes

- This is a demo-day blocker — regenerate is a key feature to show iteration workflow
- Fix should: (1) add null guard before compose, (2) only write registry after successful
  generation, (3) back up existing HTML before overwriting
