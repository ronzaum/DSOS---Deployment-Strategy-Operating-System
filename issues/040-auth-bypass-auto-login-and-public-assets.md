# 040 — Auth bypass: auto-login and public asset endpoints

**Type:** Bug
**Priority:** High
**Effort:** Medium

## TL;DR
Three auth weaknesses combine to make the security layer ineffective: (1) frontend auto-authenticates every visitor as `ds` role, (2) backend mints JWT for any claimed role without identity verification, (3) asset HTML/PDF endpoints are explicitly public, exposing confidential documents to anyone with the URL.

## Current State
- `AuthContext.tsx:38` — frontend auto-calls login with hardcoded `ds` role on mount
- `api/server.js:436` — `/api/auth/login` issues JWT for any name+role combo, no password or identity check
- `api/middleware/auth.js:19` — `PUBLIC_ROUTE_PATTERNS` exempts `/api/assets/:id/html` and `/api/assets/:id/pdf` from auth
- RBAC is applied but meaningless when everyone gets `ds` (highest privilege) automatically

## Expected
- Remove auto-login; require user to enter credentials or select role explicitly
- Backend login should validate identity (even if demo-grade, e.g. access code per role)
- Asset HTML/PDF endpoints should require auth, or use short-lived signed URLs
- For demo purposes: at minimum, don't auto-grant the highest-privilege role

## Files
- `frontend/src/contexts/AuthContext.tsx`
- `api/server.js` (login route)
- `api/middleware/auth.js`

## Notes
Found by dev2 and dev3. The AccessGate (`complianceismypassion`) is the only real gate, and it's hardcoded in frontend source. For demo day this is acceptable if the audience understands it, but it should be called out.
