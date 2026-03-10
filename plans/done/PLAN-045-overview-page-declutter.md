# Overview Page Declutter

**Overall Progress:** `100%`

## TLDR
Strip the Overview page down to a compact, top-level landing page. No scrolling wall of data — just the essentials at a glance with click-through navigation to detail pages. Remove Pricing Overview, Risks & Mitigations, and inline Signal Feed. Merge Pipeline + Active Deployments into one card. Truncate Priority Queue. Make everything smaller and tighter.

## Critical Decisions
- Merge Deployment Pipeline (dots) + Active Deployments table into one combined card — dots on top, compact table below
- Signal Feed becomes a floating popup button (not inline)
- Priority Queue shows only: client name, urgency badge, one-line action — click navigates to `/clients/{slug}`
- Active Deployments table trimmed to ~5 columns: Client, Stage, Health, Adoption, Issues
- Feature Adoption keeps bars + percentages, drops client breakdown dots
- Week at a Glance splits into two distinct boxes with different backgrounds
- Remove page header (title + subtitle) — this is the landing page, it doesn't need one
- All sections styled as widget cards — visually distinct, self-contained blocks

## Tasks

- [x] 🟩 **Step 1: Remove sections + header**
  - [x] 🟩 Delete the "Strategy Dashboard" header block (h1 + subtitle)
  - [x] 🟩 Delete Pricing Overview section
  - [x] 🟩 Delete Risks & Mitigations section
  - [x] 🟩 Delete inline Signal Feed from the two-column layout
  - [x] 🟩 Remove unused imports (`DollarSign`, `ShieldAlert`) — added `Radio`, `X` for signal popup

- [x] 🟩 **Step 2: Split Week at a Glance into two boxes**
  - [x] 🟩 Left box: "This Week" — priorities list with shorter text, `bg-primary/5` background
  - [x] 🟩 Right box: "Today" — notifications + recent changes, code-box style (`font-mono`, `bg-secondary/50`, smaller text)
  - [x] 🟩 Both boxes side by side on desktop, stacked on mobile

- [x] 🟩 **Step 3: Compact stat cards**
  - [x] 🟩 Reduce padding from `p-5` to `p-3`
  - [x] 🟩 Reduce value font from `text-3xl` to `text-2xl`
  - [x] 🟩 Reduce bottom margin from `mb-8` to `mb-4`

- [x] 🟩 **Step 4: Merge Pipeline + Active Deployments**
  - [x] 🟩 Combined into one `bg-card` bordered card: pipeline dots on top, table below
  - [x] 🟩 Trimmed table to: Client, Stage, Health, Adoption, Issues
  - [x] 🟩 Removed old separate Active Deployments two-column section
  - [x] 🟩 All rows clickable → `navigate(/clients/{slug})`
  - [x] 🟩 Tightened row padding

- [x] 🟩 **Step 5: Truncate Priority Queue**
  - [x] 🟩 Each item: client name (clickable → `/clients/{slug}`), urgency badge, one-line proposed action
  - [x] 🟩 Removed blocking detail, effort pill, factors sub-text
  - [x] 🟩 Compact vertical spacing — inlined directly, no longer uses PriorityQueue component

- [x] 🟩 **Step 6: Slim down Feature Adoption**
  - [x] 🟩 Removed client breakdown dots row
  - [x] 🟩 Reduced padding and font sizes
  - [x] 🟩 Kept: feature name, bar, percentage only

- [x] 🟩 **Step 7: Signal Feed floating popup**
  - [x] 🟩 Fixed-position floating button (bottom-right) with Radio icon
  - [x] 🟩 On click, opens popover showing signal feed list
  - [x] 🟩 Shows count badge on the button

- [x] 🟩 **Step 8: Layout reorder + widget styling**
  - [x] 🟩 Final order: Week boxes (2-col) → Stat cards → Pipeline+Deployments → two-col (Priority Queue + Feature Adoption)
  - [x] 🟩 All sections styled as self-contained widget cards (consistent border, rounded, bg-card)
  - [x] 🟩 TypeScript compiles clean
