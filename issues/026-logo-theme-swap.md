# 026 — Logo doesn't swap between dark and light mode

**Type:** Bug
**Priority:** Normal
**Effort:** Small

## TL;DR

The sidebar logo always shows the dark-mode version (`brand-logo-icon-dark.png`) regardless
of the active theme. It should swap to `brand-logo-structured.png` (black on transparent)
when in light mode.

## Current State

- `AppSidebar.tsx` hardcodes `brand-logo-icon-dark.png` in both collapsed and expanded layouts
- Theme toggle exists via `useTheme()` from `ThemeContext.tsx`
- Both logo variants already exist in `frontend/public/`:
  - `brand-logo-icon-dark.png` — sage green S on black background (dark mode)
  - `brand-logo-structured.png` — black S on transparent background (light mode)

## Expected Outcome

- Logo source switches based on `theme` value from `useTheme()`
- Dark mode → `brand-logo-icon-dark.png`
- Light mode → `brand-logo-structured.png`

## Also: Sidebar profile section cleanup

The bottom-left profile area currently shows "DS" initials and a "Deployment Strategist" badge.

- Replace "DS" initials circle with a lego astronaut avatar image
- Replace name "DS" with "Ron Zaum"
- Remove the "Deployment Strategist" role badge

## Files

- `frontend/src/components/AppSidebar.tsx` — logo theme swap + profile section updates
