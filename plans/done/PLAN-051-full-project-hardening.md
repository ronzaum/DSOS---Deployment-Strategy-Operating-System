# Full Project Hardening Plan

**Overall Progress:** `100%` — all steps complete

## TLDR

Merged code review (my review + dev team peer review) surfaced 24 issues across security,
React correctness, type safety, and architecture. This plan fixes all confirmed issues to
bring the project to demo-ready 10/10 state before Wednesday's onsite.

## Critical Decisions

- Decision 1: RBAC switches to deny-by-default — unmapped routes return 403 instead of passing through. This is the single biggest security fix.
- Decision 2: Auth auto-login stays (demo needs frictionless entry) but defaults to `view_only` role. AccessGate upgrades to `ds` on correct code. Component tree must be restructured: `AuthProvider` wraps `AccessGate` (currently reversed).
- Decision 3: JWT query param stays for iframe preview (no alternative for cross-origin iframes) but tokens are scoped: short-lived, preview-only, cannot access other endpoints.
- Decision 4: Test coverage is out of scope — demo prototype, not production SaaS.
- Decision 5: Structured logging (pino/winston) is out of scope — replace console.log with a thin wrapper that respects NODE_ENV instead. No new dependencies.

## Execution Groups

**Group A (Security Foundation):** Steps 1–5. Fixes all CRITICAL and security-HIGH issues. Must complete first — later groups depend on secure middleware.

**Group B (React Correctness):** Steps 6–8. Fixes hooks violations, key anti-patterns, and client slug bugs. Run after Group A (auth changes affect what view_only sees).

**Group C (Type Safety & Architecture):** Steps 9–12. Fixes lint errors, duplicated config, and code quality. Can run parallel with Group B.

**Group D (Polish & Cleanup):** Steps 13–15. Logging, CORS, rate limiting, stub commands. Last.

---

## Tasks

### Group A — Security Foundation

- [x] 🟩 **Step 1: RBAC deny-by-default + complete route map**
  - [x] 🟩 In `api/middleware/rbac.js:46-47`, changed to deny-by-default (403 on unmapped routes)
  - [x] 🟩 In `api/config/roles.js` `routeMap`, added entries for ALL unmapped routes (assets, ingest, intake, inputs, deployments, feedback)
  - [x] 🟩 In `api/config/roles.js` `endpointAccess`, added all new endpoint keys with correct per-role scoping
  - [x] 🟩 `resolveEndpointKey()` confirmed: uses `req.route.path` fallback which Express populates for all `app.get/post/put/delete/patch` routes
  - [x] 🟩 Verify: start API with `npm run dev`, hit a previously-unmapped route without auth — should get 401. Hit with auth as `view_only` — should get 403

- [x] 🟩 **Step 2: Path traversal — apply safety helpers to all file routes**
  - [x] 🟩 Added `isSafeId()` to all asset `:id` routes (detail, html, pdf, regenerate, approve, delete)
  - [x] 🟩 Added `isSafeId()` to ingest slug params (interaction, issue, issue update)
  - [x] 🟩 Added `isSafeFilename()` to analyse/:filename and replaced manual filename checks in translation/:filename routes
  - [x] 🟩 Added `isSafeId()` for `:section` in knowledge route
  - [x] 🟩 Added `startsWith(safeBase)` path traversal guards on all registry path resolutions (html, pdf, regenerate, approve, delete)
  - [x] 🟩 Added `isSafeFilename()` + `startsWith()` guard on file upload destPath

- [x] 🟩 **Step 3: Auth — restructure component tree, default to view_only**
  - [x] 🟩 Swapped nesting: `AuthProvider` now wraps `AccessGate` in App.tsx
  - [x] 🟩 Silent login defaults to `view_only` role
  - [x] 🟩 Added `loginAs(name, role)` to AuthContextValue and AuthProvider
  - [x] 🟩 AccessGate calls `loginAs("DS", "ds")` on correct access code entry
  - [x] 🟩 Verify: fresh load → auto-login as `view_only` → can see overview. Enter access code → upgrades to `ds` → can see all pages

- [x] 🟩 **Step 4: Protect /generated static files + fix postMessage origin**
  - [x] 🟩 Removed `/generated` static serving — all access through authenticated API routes
  - [x] 🟩 Changed `postMessage({...}, '*')` to `postMessage({...}, window.location.origin)`
  - [x] 🟩 Added `e.origin !== window.location.origin` check on message listener

- [x] 🟩 **Step 5: Scoped preview tokens for iframe**
  - [x] 🟩 Added `generatePreviewToken(assetId)` to auth.js (15min, scope: 'preview', asset-specific)
  - [x] 🟩 Added `GET /api/assets/:id/preview-token` endpoint in server.js
  - [x] 🟩 Added `asset_preview_token` to routeMap and endpointAccess for ds, fde, ae, leadership
  - [x] 🟩 Added scope+assetId verification on HTML/PDF routes when using query token
  - [x] 🟩 Updated RBAC to allow preview-scoped tokens through for asset_html/asset_pdf only
  - [x] 🟩 Updated auth middleware to pass preview tokens without role validation
  - [x] 🟩 Updated Assets.tsx to fetch preview token via apiFetch and use it in iframe src

### Group B — React Correctness

- [x] 🟩 **Step 6: Fix hooks-after-conditional-return violations**
  - [x] 🟩 In `frontend/src/pages/Playbook.tsx`: moved all `useMemo` calls above `if (loading) return`. Used `playbook?.deploymentPatterns || []` with `[playbook]` dep.
  - [x] 🟩 In `frontend/src/pages/Knowledge.tsx`: moved `useMemo` (matchSet) above loading return. Used `data?.sections || []`. Linter auto-wrapped `sections` in `useMemo`.

- [x] 🟩 **Step 7: Fix key={i} anti-pattern across all list renders**
  - [x] 🟩 In `Overview.tsx`: `key={p}` for priorities, `key={`n-${n.time}-${n.text}`}` for notifications, `key={`c-${c.time}-${c.text}`}` for changes, `key={s.title}` for stat cards
  - [x] 🟩 In `SignalFeed.tsx`: `key={`${s.time}-${s.text}-${i}`}` (time+text+index for dedup safety)
  - [x] 🟩 In all `knowledge/sections/*.tsx`: content-derived keys — `key={field}`, `key={inst}`, `key={note}`, `key={point}`, `key={question}`, `key={detail.heading}`, `key={excerpt.slice(0,50)}`, `key={insight.name}`, `key={p}` for bullet points, `key={`metric-${label||i}`}`, `key={feature}`, `key={`comp-...`}`
  - [x] 🟩 In `ExampleBox.tsx`: `key={`${example.slice(0,40)}-${i}`}`
  - [x] 🟩 In `Playbook.tsx`: `key={name}` for OriginLine clients, `key={`${category}-${p.name}`}` for PatternCard
  - [x] 🟩 Skeleton renders (`[...Array(N)].map`) left as `key={i}` — acceptable

- [x] 🟩 **Step 8: Fix client slug mismatch**
  - [x] 🟩 In `Deployments.tsx`: changed `slug: "four_creeks"` to `slug: "4creeks"` + all `four_creeks:` property keys → `"4creeks":` (CLIENT_DISCIPLINES, SLACK_CHANNELS)
  - [x] 🟩 In `Playbook.tsx`: changed CLIENT_SLUGS `"four_creeks"` → `"4creeks"`
  - [x] 🟩 In `fallbacks.ts`: replaced all 14 occurrences of `four_creeks` → `4creeks`
  - [x] 🟩 Grepped entire `frontend/src/` — zero remaining `four_creeks`, `syska_hennessy_group`, or `auld_white_constructors` occurrences
  - [x] 🟩 `Assets.tsx` slugs confirmed correct — no changes needed
  - [x] 🟩 `npx tsc --noEmit` passes clean

### Group C — Type Safety & Architecture

- [x] 🟩 **Step 9: Fix lint errors (target: 0 errors)**
  - [x] 🟩 43 errors → 0 errors. 13 warnings → 9 warnings (all `react-refresh/only-export-components` from shadcn/ui)
  - [x] 🟩 Replaced all `any` types: Playbook.tsx (PlaybookResponse + raw pattern interfaces), KnowledgePanel.tsx, MiniPreview.tsx, SectionCard.tsx, SectionExpansion.tsx, all knowledge section files
  - [x] 🟩 Fixed hooks-after-conditional-return in Playbook.tsx and Knowledge.tsx
  - [x] 🟩 Fixed empty interface errors in command.tsx and textarea.tsx
  - [x] 🟩 Fixed unquoted numeric object keys in fallbacks.ts
  - [x] 🟩 `npx tsc --noEmit` passes clean

- [x] 🟩 **Step 10: Single source of truth for API_BASE**
  - [x] 🟩 Created `frontend/src/config/api.ts` with single `API_BASE` export
  - [x] 🟩 Replaced local `API_BASE` in `AuthContext.tsx`, `Inputs.tsx`, and `Assets.tsx`
  - [x] 🟩 Grepped for `VITE_API_BASE` / `localhost:3001` — all consolidated

- [x] 🟩 **Step 11: Single source of truth for KNOWN_CLIENTS**
  - [x] 🟩 Created `api/config/clients.js` with `KNOWN_CLIENTS`, `clientSlugs`, `validSlugs` exports
  - [x] 🟩 Replaced local definition in `api/parsers/inputs.js` with import from `api/config/clients.js`
  - [x] 🟩 `api/server.js` already imports `KNOWN_CLIENTS` from `parsers/inputs.js` which re-exports it

- [x] 🟩 **Step 12: Fix dual property names in client types**
  - [x] 🟩 Removed `commStyle` from `ClientStakeholder`, kept `communicationStyle`
  - [x] 🟩 Removed `type` from `ConstraintMapUser`, kept `userType`
  - [x] 🟩 Removed `structuredCapability` from `ProductMatchEntry`, kept `capability`
  - [x] 🟩 Removed standalone `rationale` and `risks` from `ClientDeploymentPlan`
  - [x] 🟩 Removed `name` and `items` from `DeploymentPhase`, kept `phase` and `features`
  - [x] 🟩 Removed `phase` and `adoption` from `ClientDeploymentState`, kept `stage` and `adoptionPercent`
  - [x] 🟩 Updated all component references: ClientPeopleTab, ClientConstraintMapTab, ClientDeploymentPlanTab, ClientOverviewTab, ClientQuickView
  - [x] 🟩 Updated API parser: `parsePhaseHeading` → outputs `phase`, phase items → `features`
  - [x] 🟩 Updated fallback data `clients.ts`: `commStyle` → `communicationStyle`

### Group D — Polish & Cleanup

- [x] 🟩 **Step 13: Replace console.log with environment-aware logger**
  - [x] 🟩 Create `api/lib/logger.js` with a thin wrapper: `info()`, `warn()`, `error()` methods that are silent when `NODE_ENV=production` (except `error`)
  - [x] 🟩 In `api/server.js`, replace all `console.log()` calls with `logger.info()` and `console.error()` with `logger.error()`. Do NOT change any log messages — just swap the call
  - [x] 🟩 In `api/middleware/` files, same replacement

- [x] 🟩 **Step 14: Tighten CORS + add basic rate limiting**
  - [x] 🟩 In `api/server.js:418`, change CORS fallback: if `NODE_ENV === 'production'` and no `ALLOWED_ORIGINS` env var, default to `origin: false` (deny all). Keep current localhost fallback for development only
  - [x] 🟩 Add a general rate limiter (100 req/min) applied to all `/api/*` routes before other route handlers. Keep the existing `aiLimiter` (5 req/min) on AI endpoints

- [x] 🟩 **Step 15: Stub command cleanup + minor fixes**
  - [x] 🟩 In each stub command file (`.claude/commands/dsos/advance-phase.md`, `approve-asset.md`, `assign-feature.md`, `create-brief.md`, `discard-asset.md`, `generate-asset.md`, `generate-brief.md`, `mark-ready.md`, `regenerate-asset.md`, `reprioritize.md`, `update-plan-status.md`): add as the first instruction line after the YAML frontmatter: `**This command is a stub.** Tell the user: "This command is not yet implemented. It will be available in a future update." Then stop.`
  - [x] 🟩 In `api/middleware/auth.js:13`, add a comment: `// Demo-only fallback. In production, DSOS_JWT_SECRET is required (see IIFE above).`
  - [x] 🟩 Verify `api/.env` is in `.gitignore` and not staged for commit. If tracked, run `git rm --cached api/.env`
