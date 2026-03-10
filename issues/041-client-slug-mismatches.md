# 041 — Client slug mismatches between frontend and backend

**Type:** Bug
**Priority:** High
**Effort:** Small

## TL;DR
The Assets page uses client slugs that don't exist on the backend (`syska_hennessy_group`, `auld_white_constructors`). Asset generation/filtering for those clients will fail or return empty results. Additionally, general action plans have status toggle UI but no backend write support.

## Current State
- `Assets.tsx:95` uses wrong slugs that don't match `KNOWN_CLIENTS` in `api/parsers/inputs.js:19`
- Backend expects `syska_hennessy` and `auld_white`
- `Deployments.tsx:667` renders status-toggleable badges for general action plans, but write endpoint looks for `data/clients/general.md` which doesn't exist — always 404s

## Expected
- Assets page client slugs aligned with backend `KNOWN_CLIENTS`
- Either: general plans made read-only in UI, or backend taught to update `data/general_action_plans.md`
- Ideally: single source of truth for client slugs shared between frontend and backend

## Files
- `frontend/src/pages/Assets.tsx`
- `frontend/src/pages/Deployments.tsx`
- `api/parsers/inputs.js`
- `api/server.js` (action plan status route)

## Notes
Found by dev2 and dev3. The slug mismatch is a data bug that will cause visible failures in the demo.
