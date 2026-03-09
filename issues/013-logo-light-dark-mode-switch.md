# ISSUE-013: Logo doesn't switch between light and dark variants with theme toggle

- **Type:** Improvement
- **Priority:** Normal
- **Effort:** Small
- **Status:** Open
- **Created:** 2026-03-09

---

## TL;DR

The app has a working light/dark theme toggle, but the sidebar logo is hardcoded to the dark variant (`brand-logo-icon-dark.png`) and never switches. Need the white/light logo to display in light mode and the dark logo in dark mode.

## Current State

- `AppSidebar.tsx` imports and renders `brand-logo-icon-dark.png` unconditionally
- Theme context (`useTheme()`) is already available app-wide but not consumed in the logo render
- Light logo image may not yet be present in `/frontend/public/` — needs to be added if missing

## Expected Outcome

- Dark mode → `brand-logo-icon-dark.png` (current behavior, correct)
- Light mode → `brand-logo-icon-light.png` (or equivalent light/white variant)
- Switch is reactive — updates immediately when theme is toggled, no reload required

## Files to Touch

1. `frontend/src/components/AppSidebar.tsx` — import both logo variants, use `useTheme()` to conditionally render
2. `frontend/public/` — add light logo image (`brand-logo-icon-light.png`) if not already present
3. `frontend/src/contexts/ThemeContext.tsx` — reference only; no changes expected

## Notes / Risks

- Both logo render locations in `AppSidebar.tsx` need updating (collapsed icon-only view on line ~22 and expanded view on line ~26)
- Confirm the correct filename for the light logo asset with Ron before implementing
- Low risk — purely presentational, no data or logic changes
