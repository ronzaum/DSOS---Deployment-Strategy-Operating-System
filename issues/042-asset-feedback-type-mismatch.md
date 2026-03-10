# 042 — Asset feedback type mismatch and dead POST request

**Type:** Bug
**Priority:** Medium
**Effort:** Small

## TL;DR
Frontend types asset `feedback` as `string[]` but backend stores `{ text, at }[]` after regeneration. The draft viewer will render `[object Object]`. Also, after generating a draft, the frontend fires an unused `POST /api/assets` with no matching route.

## Current State
- `Assets.tsx:48` — feedback typed as `string[]`
- `api/generators/registry.js:58` — regeneration stores `{ text: "...", at: "..." }`
- `Assets.tsx:1012` — dead `POST /api/assets` after draft creation, silently 404s

## Expected
- Shared feedback type: `{ text: string; at: string }[]`
- Frontend renders `f.text` not `f` directly
- Remove dead POST request or wire it to a real endpoint

## Files
- `frontend/src/pages/Assets.tsx`
- `api/generators/registry.js`
- `api/server.js`

## Notes
Found by dev2 and dev3. Will cause visible rendering bugs once assets accumulate feedback.
