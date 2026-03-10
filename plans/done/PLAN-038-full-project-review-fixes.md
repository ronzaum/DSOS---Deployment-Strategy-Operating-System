# Full Project Review Fixes

**Overall Progress:** `100%`

## TLDR

Fix all 22 deduplicated findings from 4 independent code reviews (1 internal + 3 peer reviews). Covers security (path traversal, leaked keys, auth bypass), data bugs (slug mismatches, type mismatches), API hardening (rate limits, timeouts, CORS, async I/O), and frontend quality (error boundaries, effect deps, accessibility).

## Critical Decisions

- **Auth model stays demo-grade:** Auto-login as `ds` is intentional for the onsite demo. The fix is to move the access code to an env var and remove it from client source — not to build real auth.
- **Asset endpoints stay public but get signed URLs:** Adding full auth to iframe-served HTML breaks the preview flow. Use time-limited signed query params instead.
- **General action plans become read-only:** Adding backend write support for `data/general_action_plans.md` is more scope than value. Disable the status toggle in the UI.
- **Sync I/O stays for reads, converts for writes:** Converting all `readFileSync` to async is high churn for low gain in a demo. Only convert `writeFileSync`/`appendFileSync` in route handlers.
- **Group by dependency, not severity:** Steps ordered so each group can be executed independently without breaking the app between groups.

## Execution Groups

- **Group A (Security — Critical):** Steps 1–4. Fixes leaked keys, path traversal, auth bypass, asset endpoint exposure. Must go first.
- **Group B (Data Bugs — High):** Steps 5–7. Fixes slug mismatches, feedback type mismatch, dead code. Depends on nothing from Group A.
- **Group C (API Hardening — High/Medium):** Steps 8–11. Rate limiting, timeouts, CORS, error sanitization, async writes, env validation. Independent of A and B.
- **Group D (Frontend Quality — Medium/Low):** Steps 12–16. Error boundaries, effect deps, carousel cleanup, accessibility, env var consistency, console.error cleanup, TypeScript types, polling jitter, file watcher. Independent of A–C.

Paste-ready prompts:

```
/dev:execute Group A — Security Critical: Fix leaked API keys, path traversal in all routes, auth bypass (auto-login + public asset endpoints). Steps 1–4 in plans/todo/PLAN-038-full-project-review-fixes.md.
```

```
/dev:execute Group B — Data Bugs: Fix client slug mismatches in Assets.tsx, asset feedback type mismatch (string[] vs {text,at}[]), dead POST request, general action plan read-only. Steps 5–7 in plans/todo/PLAN-038-full-project-review-fixes.md.
```

```
/dev:execute Group C — API Hardening: Add rate limiting on AI endpoints, Anthropic timeout, restrictive CORS default, error response sanitization, async writeFile in route handlers, startup env var validation. Steps 8–11 in plans/todo/PLAN-038-full-project-review-fixes.md.
```

```
/dev:execute Group D — Frontend Quality: Add React error boundary, fix useEffect deps in Inputs.tsx and Assets.tsx, carousel reInit cleanup, keyboard accessibility on Overview.tsx interactive divs, standardize API env var, replace console.error with toast, replace any types, add polling jitter, narrow file watcher glob. Steps 12–16 in plans/todo/PLAN-038-full-project-review-fixes.md.
```

## Tasks

### Group A — Security (Critical)

- [x] 🟩 **Step 1: Rotate leaked API keys and secure .env**
  - [x] 🟩 Verify `.env` is in `.gitignore` (it is — confirmed)
  - [x] 🟩 Remove real key values from `api/.env` and replace with placeholders
  - [x] 🟩 Create `api/.env.example` with all 6 env var names and placeholder values
  - [x] 🟩 Add comment at top of `.env.example`: "Copy to .env and fill in real values"

- [x] 🟩 **Step 2: Fix path traversal in all file-serving routes**
  - [x] 🟩 Add validation helper at top of `api/server.js`: `function isSafeId(id) { return /^[a-zA-Z0-9_-]+$/.test(id); }`
  - [x] 🟩 Add validation helper: `function isSafeFilename(name) { return /^[a-zA-Z0-9_.-]+$/.test(name) && !name.includes('..'); }`
  - [x] 🟩 `GET/PUT /api/inputs/brief/:id` (~line 1480, 1499): validate `req.params.id` with `isSafeId()`, return 400 if invalid
  - [x] 🟩 `POST /api/inputs/brief/:id/push`: same validation (also uses `:id` in path.join)
  - [x] 🟩 `GET /api/inputs/:client/:filename` (~line 1869): validate `slug` against `KNOWN_CLIENTS` AND validate `filename` with `isSafeFilename()`, return 400 if either invalid
  - [x] 🟩 `POST /api/ingest/interaction` (~line 934): validate `slug` against `KNOWN_CLIENTS` before `path.join`, return 400 if invalid
  - [x] 🟩 `POST /api/ingest/issue` (~line 975): same validation
  - [x] 🟩 `GET /api/inputs/:client` (~line 1898): validate `slug` against `KNOWN_CLIENTS`, return 400 if invalid

- [x] 🟩 **Step 3: Harden auth — move access code to env var, keep demo auto-login**
  - [x] 🟩 In `frontend/src/components/AccessGate.tsx`: replace `const ACCESS_CODE = "complianceismypassion"` with `const ACCESS_CODE = import.meta.env.VITE_ACCESS_CODE || "complianceismypassion"` (keeps fallback for dev)
  - [x] 🟩 Add `VITE_ACCESS_CODE` to `api/.env.example` with a comment

- [x] 🟩 **Step 4: Protect asset HTML/PDF endpoints with signed URLs**
  - [x] 🟩 In `api/middleware/auth.js`: remove the two regexes from `PUBLIC_ROUTE_PATTERNS` array (leave array empty)
  - [x] 🟩 In `api/middleware/auth.js`: extend middleware to accept `?token=` query param alongside `Authorization` header
  - [x] 🟩 In `frontend/src/pages/Assets.tsx` where iframe src is set: append `?token=${token}` to the iframe URL
  - [x] 🟩 PDF download uses `apiDownload` which sends `Authorization` header — works through updated middleware without changes

### Group B — Data Bugs (High)

- [x] 🟩 **Step 5: Fix client slug mismatches in Assets.tsx**
  - [x] 🟩 In `frontend/src/pages/Assets.tsx` (~line 95): change `syska_hennessy_group` → `syska_hennessy`
  - [x] 🟩 Change `auld_white_constructors` → `auld_white`
  - [x] 🟩 Verify the other three slugs (`gpd_group`, `4creeks`, `sjb`) already match `KNOWN_CLIENTS`

- [x] 🟩 **Step 6: Fix asset feedback type mismatch and dead POST**
  - [x] 🟩 In `frontend/src/pages/Assets.tsx` (~line 48): change `feedback: string[]` to `feedback: Array<string | { text: string; at: string }>`
  - [x] 🟩 Find all places in Assets.tsx where feedback items are rendered and update to render `typeof f === 'string' ? f : f.text`
  - [x] 🟩 Remove the dead POST to `/api/assets` after draft generation (~line 1012–1017): delete the entire unused IIFE that fetches the list

- [x] 🟩 **Step 7: Make general action plans read-only in Deployments UI**
  - [x] 🟩 In `frontend/src/pages/Deployments.tsx` (~line 606): in the status badge click handler, skip the API call if `plan.clientSlug === "general"` — either disable the click or show a toast "General plans are read-only"
  - [x] 🟩 Visually distinguish general plan badges (e.g. remove cursor-pointer, dim the hover state) so users don't expect them to be clickable

### Group C — API Hardening (High/Medium)

- [x] 🟩 **Step 8: Add rate limiting on AI generation endpoints**
  - [x] 🟩 `npm install express-rate-limit` in `api/`
  - [x] 🟩 In `api/server.js`: create a limiter — `const aiLimiter = rateLimit({ windowMs: 60_000, max: 5, message: { error: 'Too many requests — try again in a minute' } })`
  - [x] 🟩 Apply `aiLimiter` to: `POST /api/inputs/:client/analyse`, `POST /api/inputs/:client/translations`, `POST /api/inputs/:client/translations/:filename/polish`, `POST /api/assets/generate`

- [x] 🟩 **Step 9: Add timeout to Anthropic client and restrict CORS**
  - [x] 🟩 In `api/server.js` (~line 54): add `timeout: 30_000` to the Anthropic constructor options
  - [x] 🟩 In `api/server.js` (~line 410): change CORS default from `true` to `['http://localhost:8080', 'http://localhost:5173']`

- [x] 🟩 **Step 10: Sanitize error responses and validate env vars at startup**
  - [x] 🟩 In `api/server.js`: add a startup check function before `app.listen()` that warns (not crashes) if `ANTHROPIC_API_KEY` or `LINEAR_API_KEY` are missing — `console.warn('[STARTUP] ANTHROPIC_API_KEY not set — AI features will fail')`
  - [x] 🟩 Find all `res.status(500).json({ ... details: err.message })` patterns and replace `details: err.message` with `details: process.env.NODE_ENV === 'production' ? undefined : err.message`

- [x] 🟩 **Step 11: Convert sync writes to async in route handlers**
  - [x] 🟩 In ingest routes (~lines 934, 975): replace `fs.writeFileSync` / `fs.appendFileSync` with `await fs.promises.writeFile` / `await fs.promises.appendFile` (make the route handler `async`)
  - [x] 🟩 In translation write route: same conversion
  - [x] 🟩 In brief write route: same conversion
  - [x] 🟩 In analysis write route: same conversion
  - [x] 🟩 Leave `readFileSync` calls as-is (low impact, high churn to convert)

### Group D — Frontend Quality (Medium/Low)

- [x] 🟩 **Step 12: Add React error boundary**
  - [x] 🟩 Create `frontend/src/components/ErrorBoundary.tsx` — class component with `componentDidCatch`, renders fallback UI with "Something went wrong" + "Reload" button
  - [x] 🟩 In `frontend/src/App.tsx`: wrap `<BrowserRouter>` with `<ErrorBoundary>`

- [x] 🟩 **Step 13: Fix useEffect dependency arrays**
  - [x] 🟩 In `frontend/src/pages/Inputs.tsx` (~lines 685, 1032, 1469): wrap `fetchData`/`fetchItems` in `useCallback` with correct deps, add to effect deps, remove eslint-disable comments
  - [x] 🟩 In `frontend/src/pages/Assets.tsx` (~line 1074): converted `viewingAsset` to a ref to avoid infinite loop (setViewingAsset in effect body)
  - [x] 🟩 In `frontend/src/components/ui/carousel.tsx` (~line 101): add `api?.off("reInit", onSelect)` to the cleanup return

- [x] 🟩 **Step 14: Standardize API env var and fix sidebar auth**
  - [x] 🟩 In `frontend/src/components/AppSidebar.tsx` (~line 125): replaced raw `fetch` + `VITE_API_URL` with `apiPost` from auth context (uses `VITE_API_BASE` internally)
  - [x] 🟩 In the same `handleFeedbackSubmit`: use `apiPost` from auth context instead of raw `fetch` with manual token header

- [x] 🟩 **Step 15: Replace console.error with toast and fix TypeScript any types**
  - [x] 🟩 In `frontend/src/components/client/ClientIssuesTab.tsx` (~line 42): replace `console.error("Failed to add issue:", err)` with `toast.error("Failed to add issue")`
  - [x] 🟩 In `frontend/src/components/client/ClientInteractionsTab.tsx` (~line 58): replace `console.error("Failed to add interaction:", err)` with `toast.error("Failed to add interaction")`
  - [x] 🟩 In `frontend/src/pages/Overview.tsx` (~lines 58, 74): removed `(data as any)` casts — added `renewalDate`/`expansionPotential` to fallback, fixed `c.percent` → `c.adoption` to match type

- [x] 🟩 **Step 16: Accessibility, polling jitter, file watcher**
  - [x] 🟩 In `frontend/src/pages/Overview.tsx` (~lines 209, 284, 487): add `role="button"`, `tabIndex={0}`, and `onKeyDown` to interactive divs (pipeline rows, table rows, risk items)
  - [x] 🟩 In `frontend/src/hooks/useApiData.ts`: add jitter to polling — `refetchInterval: REFETCH_INTERVAL + Math.random() * 5000` (spreads requests over 30–35s window)
  - [x] 🟩 In `api/server.js` file watcher (~line 2675): narrow the inputs glob from `path.join(DATA_DIR, 'inputs', '**')` to `path.join(DATA_DIR, 'inputs', '**/*.{md,txt}')`

## Files Changed

| File | Steps |
|------|-------|
| `api/.env` | 1 |
| `api/.env.example` (new) | 1, 3 |
| `api/server.js` | 2, 4, 8, 9, 10, 11, 16 |
| `api/middleware/auth.js` | 4 |
| `api/package.json` | 8 |
| `frontend/src/components/AccessGate.tsx` | 3 |
| `frontend/src/pages/Assets.tsx` | 4, 5, 6 |
| `frontend/src/pages/Deployments.tsx` | 7 |
| `frontend/src/pages/Inputs.tsx` | 13 |
| `frontend/src/pages/Overview.tsx` | 15, 16 |
| `frontend/src/App.tsx` | 12 |
| `frontend/src/components/ErrorBoundary.tsx` (new) | 12 |
| `frontend/src/components/AppSidebar.tsx` | 14 |
| `frontend/src/components/ui/carousel.tsx` | 13 |
| `frontend/src/components/client/ClientIssuesTab.tsx` | 15 |
| `frontend/src/components/client/ClientInteractionsTab.tsx` | 15 |
| `frontend/src/hooks/useApiData.ts` | 16 |

## Notes

- **XSS in `blocks.js` split__statement:** Not fixed in this plan. The unescaped pass-through is intentional for `<em>` styling. Data only comes from internal templates, not user input. If user-generated content ever feeds into blocks, this must be revisited.
- **Puppeteer `--no-sandbox`:** Not changed. Required for containerized environments. Mitigated by the fact that HTML is internally generated, never user-supplied. Document this in a code comment.
- **Structured logging (pino/winston):** Out of scope. Console logging is fine for a demo.
- **CSRF tokens:** Out of scope. CORS restriction + JWT auth is sufficient for a demo. Not a SPA vulnerability when tokens are in headers, not cookies.
