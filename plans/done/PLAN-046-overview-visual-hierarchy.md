# Overview Page Visual Hierarchy & Styling

**Overall Progress:** `100%`

Addresses `issues/045-overview-page-visual-hierarchy.md` / Linear RON-137

## TLDR
Polish the Overview page for quick-glance readability: muted sage green backgrounds on the "This Week" and "Today" boxes, icons next to each list item, fix the Brain/Sun icon overlap that pushes into content, and increase title/value sizes for stronger visual hierarchy.

## Critical Decisions
- **Sage green via CSS variable** — add `--sage-glance` HSL variable to both light and dark themes in `index.css`, reference via Tailwind arbitrary value `hsl(var(--sage-glance))`. Avoids polluting Tailwind config for a one-off color.
- **Icons inline via Lucide** — pick contextual icons per statement type (e.g. `Target`, `AlertTriangle`, `Calendar`, `TrendingUp`). Hardcode a small icon array since priorities are static fallback data.
- **Fix overlap by adding `pt-14`** — the Brain/Sun buttons are `absolute top-4 right-4 z-10` inside Layout. The content `<div>` starts at `p-4` which collides. Adding top padding to Overview's first element (or Layout's content wrapper) pushes content below the buttons.

## Tasks

- [x] 🟩 **Step 1: Add sage green CSS variable**
  - [x] 🟩 In `frontend/src/index.css`, add `--sage-glance: 140 15% 92%;` to `:root` (light) and `--sage-glance: 140 12% 12%;` to `.dark` — muted sage green that fits both themes

- [x] 🟩 **Step 2: Fix Brain/Sun icon overlap**
  - [x] 🟩 In `frontend/src/components/Layout.tsx`, increase top padding on the content wrapper to `pt-12 md:pt-14` so first-row content clears the absolute-positioned buttons

- [x] 🟩 **Step 3: Sage green backgrounds on Week boxes**
  - [x] 🟩 In `Overview.tsx`, change "This Week" box from `border-primary/20 bg-primary/5` to `border-[hsl(var(--sage-glance))]/30 bg-[hsl(var(--sage-glance))]`
  - [x] 🟩 Change "Today" box from `border-border bg-secondary/50` to `border-[hsl(var(--sage-glance))]/30 bg-[hsl(var(--sage-glance))]`

- [x] 🟩 **Step 4: Add icons next to each statement**
  - [x] 🟩 Import `Target`, `Calendar`, `AlertTriangle`, `Bell`, `Clock3` from lucide-react
  - [x] 🟩 Add rotating contextual icons (Target, AlertTriangle, Calendar, TrendingUp, Star) to "This Week" priority items
  - [x] 🟩 Add `Bell` icon to notifications and `Clock3` to recent changes in "Today"

- [x] 🟩 **Step 5: Stronger hierarchy — bigger titles and values**
  - [x] 🟩 Increase "This Week" and "Today" headings from `text-[10px]` to `text-sm font-bold`
  - [x] 🟩 Increase stat card titles from `text-[10px]` to `text-xs`
  - [x] 🟩 Increase stat card values from `text-2xl` to `text-3xl`
  - [x] 🟩 Increase section headings ("Deployments", "Priority Queue", "Feature Adoption") from `text-sm` to `text-base font-bold`
