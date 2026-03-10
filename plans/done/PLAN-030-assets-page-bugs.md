# PLAN-030 — Assets Page Bugs

**Overall Progress:** `100%`

Addresses `issues/030-assets-page-bugs.md` (Linear: RON-127)

## TLDR

Fix four bugs on the Assets page: button overlap with header icons, tabs not full-width,
iframe HTML preview blocked by JWT auth, and broken full-screen overlay for the draft viewer.

## Critical Decisions

- **Auth fix via PUBLIC_ROUTES:** Add `/api/assets/` prefix matching to the existing
  `PUBLIC_ROUTES` allowlist in `api/middleware/auth.js`. These are locally-generated HTML/PDF
  files, not sensitive data. Simplest approach — no query-param token hacks needed.
- **Overlay → slide-over panel:** Replace the `fixed inset-0` full-screen overlay with a
  right-aligned slide-over panel (~65% width) that keeps the Assets page visible on the left.
  No routing changes needed — stays as local component state.

## Tasks

- [x] 🟩 **Step 1: Fix auth-blocked iframe preview (bug #3)**
  - [x] 🟩 In `api/middleware/auth.js`, change `PUBLIC_ROUTES` check from exact match to also pass routes starting with `/api/assets/` that end in `/html` or `/pdf`
  - [x] 🟩 Verify: hit `localhost:3001/api/assets/{id}/html` in browser without auth header — should return HTML content, not 401

- [x] 🟩 **Step 2: Move "New Asset" button below tabs (bug #1)**
  - [x] 🟩 In `Assets.tsx`, remove the "New Asset" button from the page header `div`
  - [x] 🟩 Place the button inside the tab bar area, right-aligned on the same row as the Generate/Library tabs

- [x] 🟩 **Step 3: Make tabs span full width (bug #2)**
  - [x] 🟩 In `Assets.tsx`, change the tab buttons container to use `flex w-full` and give each tab button `flex-1 text-center` so they stretch evenly across the content width

- [x] 🟩 **Step 4: Replace full-screen overlay with slide-over panel (bug #4)**
  - [x] 🟩 In `DraftViewer`, replace `fixed inset-0 z-50 bg-background/95` with a right-aligned slide-over: `fixed top-0 right-0 bottom-0 z-50 w-[65%] bg-background border-l border-border shadow-xl`
  - [x] 🟩 Add a semi-transparent backdrop div behind the panel that closes on click
  - [x] 🟩 Remove the `lg:flex-row` split layout inside DraftViewer — stack iframe preview above the sidebar controls vertically since the panel is narrower now

- [x] 🟩 **Step 5: Smoke test**
  - [x] 🟩 Start API (`cd api && npm run dev`) and frontend (`cd frontend && npm run dev`)
  - [x] 🟩 Verify: Generate tab shows tabs full-width, "New Asset" button sits in the tab row
  - [x] 🟩 Verify: Click an asset in Library or a draft — slide-over opens from the right, HTML preview loads without auth error
  - [x] 🟩 Verify: Click backdrop or X to close the panel
