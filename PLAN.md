
\# Fix: Remove Stale Scope References

**Overall Progress:** `100%`

Addresses `issues/001-remove-scope-references.md`

## TLDR

The app shows old Scope client data because the API server is running from the wrong directory (`scope-dsos-demo`). Additionally, frontend component/type names still use "Scope" prefix and a field name mismatch (`scopeCapability` vs `structuredCapability`) means the product match column won't render when the correct API is running. Kill the old server, restart from this project, and rename all Scope references in frontend code.

## Critical Decisions

- **Rename `ScopeProductSection` → `ProductSection`:** Drop the client prefix entirely — "Product" is generic enough and won't need renaming again if the project name changes.
- **Rename `scopeCapability` → `structuredCapability`:** The markdown data uses "Structured Capability" as the column header, which the API parser camelCases to `structuredCapability`. The frontend type must match.
- **Keep `scope-product` case in SectionExpansion switch:** The old API data used `scope-product` as a section ID. Keep it as a fallback alias alongside `structured-product` so both old and new data work.

## Tasks

- [x] 🟩 **Step 1: Kill old API server and restart from correct directory**
  - [x] 🟩 Kill the `scope-dsos-demo` server process (PID 19243 or find current PID)
  - [x] 🟩 Start API from `/Users/ronzaum/Desktop/Structured AI DSOS/api/`
  - [x] 🟩 Verify `/api/clients` returns Syska Hennessy, GPD Group, Auld & White, 4Creeks, SJB (not Bureau Veritas etc.)

- [x] 🟩 **Step 2: Rename `ScopeProductSection` component and file**
  - [x] 🟩 Rename file `frontend/src/components/knowledge/sections/ScopeProductSection.tsx` → `ProductSection.tsx`
  - [x] 🟩 Rename component `ScopeProductSection` → `ProductSection`
  - [x] 🟩 Rename interfaces `ScopeProductData` → `ProductData`, `ScopeProductSectionProps` → `ProductSectionProps`
  - [x] 🟩 Update import and usage in `frontend/src/components/knowledge/SectionExpansion.tsx`

- [x] 🟩 **Step 3: Fix `scopeCapability` field name**
  - [x] 🟩 Rename `scopeCapability` → `structuredCapability` in `frontend/src/types/client.ts` on `ProductMatchEntry`
  - [x] 🟩 Update references in `frontend/src/components/client/ClientConstraintMapTab.tsx` (lines 102 and 119): change `p.scopeCapability || p.capability` → `p.structuredCapability || p.capability`
  - [x] 🟩 Update `frontend/lovable_prompts/LOVABLE_PROMPT.md` reference (line 344)

- [x] 🟩 **Step 4: Verify no regressions**
  - [x] 🟩 Run `npx tsc --noEmit` in `frontend/` — zero errors
  - [x] 🟩 Run `npx vite build` in `frontend/` — builds successfully
  - [x] 🟩 Grep entire codebase (excluding `node_modules/`, `dist/`) for remaining "Scope" or "scopeCapability" references — zero matches
