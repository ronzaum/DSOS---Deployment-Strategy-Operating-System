# Feature Implementation Plan

**Overall Progress:** `100%`

Addresses [issues/015-api-cache-silent-503.md](../../issues/015-api-cache-silent-503.md)

## TLDR

Three-part fix for silent cache failures in `api/server.js`: add warnings when loader guards bail, expose cache status on `/api/health`, and teach `useApiData` to distinguish a reachable-but-failing endpoint (503) from a network-offline state so the frontend can show an error instead of silently falling back to empty data.

## Critical Decisions

- **Warnings in loaders, not a retry loop** — The root cause is missing files at boot time, not a transient condition. A `console.warn` per missing file name is enough; retrying would mask the real problem.
- **`/api/health` cache booleans, not error strings** — `!!cache.intake` is the minimal signal needed to diagnose which entry is null. Adding error strings or timestamps would add complexity with no extra diagnostic value at this stage.
- **Throw on HTTP errors in `apiFetch`, not a new return type** — Returning a sentinel value would require every caller to change its null check. Throwing an `httpError`-flagged Error lets react-query's `error` field carry the state while leaving the `T | null` return contract intact for callers that don't hit these endpoints.
- **`retry: false` in `useApiData`** — Without this, react-query would retry a 503 three times before surfacing the error, adding ~30s of false "loading" state before showing the message.
- **PLAN-016, not PLAN-015** — PLAN-015 was already used for the plans/todo/done directory feature. Numbering continues from next available.

## Tasks

- [x] 🟩 **Step 1: Add warnings to all cache loaders**
  - [x] 🟩 `reloadIntake()`: add `console.warn` naming each missing file when the `indexContent && patternsContent` guard fails
  - [x] 🟩 `loadAllData()` playbook block: add `console.warn` per missing file when the three-file guard fails
  - [x] 🟩 `loadAllData()` system block: add `console.warn` per missing file when the two-file guard fails
  - [x] 🟩 `loadAllData()` knowledge block: add `console.warn` per missing file when the four-file guard fails
  - [x] 🟩 `reloadKnowledge()`: add `console.warn` per missing file when the four-file guard fails
  - [x] 🟩 Chokidar playbook reload block: add `console.warn` per missing file when guard fails
  - [x] 🟩 Chokidar system reload block: add `console.warn` per missing file when guard fails

- [x] 🟩 **Step 2: Expand `/api/health` with cache status**
  - [x] 🟩 Add `cache` object to health response: `{ intake: !!cache.intake, playbook: !!cache.playbook, system: !!cache.system, knowledge: !!cache.knowledge }`

- [x] 🟩 **Step 3: Frontend — distinguish HTTP errors from network-offline**
  - [x] 🟩 `AuthContext.tsx`: change `if (!res.ok) return null` to throw an `httpError`-flagged Error with `status` property
  - [x] 🟩 `AuthContext.tsx`: update outer `catch` block — if `httpError` flag present, call `setConnected(true)` and rethrow; otherwise `setConnected(false)` and return null (existing offline behaviour)
  - [x] 🟩 `useApiData.ts`: destructure `error` from `useQuery`, add `retry: false` to query config
  - [x] 🟩 `useApiData.ts`: return `error: 'Data unavailable — restart API server' | null` alongside `data` and `loading`
