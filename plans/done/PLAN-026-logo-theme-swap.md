# PLAN-026 — Logo theme swap + sidebar profile cleanup

**Overall Progress:** `100%`
**Addresses:** `issues/026-logo-theme-swap.md` / [RON-123](https://linear.app/thejewishastronaut/issue/RON-123/logo-doesnt-swap-between-dark-and-light-mode)

## TLDR

Two quick fixes in `AppSidebar.tsx`: (1) swap the sidebar logo between dark and light variants based on active theme, (2) replace the "DS" / "Deployment Strategist" profile section with "Ron Zaum".

## Critical Decisions

- Use `useTheme()` from existing `ThemeContext` — no new dependencies
- Logo files already in `frontend/public/` — no asset work needed
- Avatar image scrapped — just show "RZ" initials instead of "DS"

## Tasks

- [x] 🟩 **Step 1: Add theme-aware logo**
  - [x] 🟩 Import `useTheme` from `@/contexts/ThemeContext` in `AppSidebar.tsx`
  - [x] 🟩 In `SidebarContent`, derive `const logoSrc = theme === "dark" ? "/brand-logo-icon-dark.png" : "/brand-logo-structured.png"`
  - [x] 🟩 Replace both hardcoded `/brand-logo-icon-dark.png` `src` attributes with `logoSrc`

- [x] 🟩 **Step 2: Update profile section**
  - [x] 🟩 Change initials from `DS` to `RZ` in the avatar circle
  - [x] 🟩 Change display name from `DS` to `Ron Zaum`
  - [x] 🟩 Remove the "Deployment Strategist" badge `<span>`

- [x] 🟩 **Step 3: Verify**
  - [x] 🟩 TypeScript compiles clean — no type errors
  - [x] 🟩 Logo uses `logoSrc` derived from theme in both collapsed and expanded views
  - [x] 🟩 Profile section shows "RZ" avatar, "Ron Zaum" name, no role badge
