# PLAN-034 — Asset Visual Overhaul (v2)

**Overall Progress:** `100%`

## TLDR

Overhaul the asset generation system to support 4 visual modes: color (black/white) × density (light/dense). Replace old sage+black-cover visual system with the new approved prototypes. Update design-system.js, compose.js, blocks.js, all 5 templates, and re-seed demo assets. No dotted backgrounds. Covers centered with "Structured AI" in sage green. Real brand PNGs for logos.

## Critical Decisions

- **Sage green stays:** Keep original palette (#B8CDB8 primary). The #2D6A4F product green was rejected.
- **No dotted backgrounds:** Removed everywhere. Solid backgrounds only.
- **Uniform page color:** Entire deck is one background color (black or white). No black-cover → white-content switching.
- **Two config axes:** Color mode (black/white) and density (light/dense) are independent choices at generation time. 4 combinations total.
- **Cover layout:** Centered. Title on one line, weight 700 (not 800). "Structured AI" in sage. Footer pinned to bottom.
- **Real brand PNGs:** `brand-logo-icon-dark.png` for black mode, `brand-logo-structured.png` for white mode. No SVG placeholder.
- **Subtitles must say something real:** Never restate the title. Each subtitle is an actual sentence with meaning.
- **Red + green strategic only:** Red left-border on metric cards showing alarming data. Green checkmarks on solutions. Never decorative.
- **Light density = ITAMA-style:** Split layout (big statement left, chevron points right), minimal, spacious.
- **Dense = top-down hierarchy:** Label → title → subtitle → content blocks (cards, grids, tables).
- **Content stays top-aligned:** Split grid uses `align-items: start` to prevent overlap with footer.

## Execution Groups

Three groups by dependency:

- **Group A (Foundation):** Design system CSS (color modes + density modes), compose.js (cover + back cover + page wrapper), blocks.js (block renderers for both densities). All templates depend on this.
- **Group B (Templates):** All 5 template files rewritten with density-aware page builders. Depends on Group A.
- **Group C (Re-seed):** Run seed script to regenerate demo assets. Depends on Group B.

### Paste-ready prompts

```
/dev:execute Group A — Design System Foundation: Update design-system.js to support 4 modes (black/white × light/dense) with CSS custom properties and mode classes. Update compose.js for centered covers with one-line title, real PNGs, sage "Structured AI", pinned footer. Update blocks.js with density-aware renderers (split+chevron for light, cards+grids for dense). Steps 1–3 in plans/todo/PLAN-034-asset-visual-overhaul.md.
```

```
/dev:execute Group B — Template Overhaul: Rewrite all 5 template files (kickoff-deck.js, progress-report.js, feature-walkthrough.js, investor-update.js, weekly-brief.js) to use density-aware page builders. Real subtitles (not filler). One idea per page. Steps 4–8 in plans/todo/PLAN-034-asset-visual-overhaul.md.
```

```
/dev:execute Group C — Re-seed: Run seed-demo-assets.js to regenerate all demo assets with updated visuals. Verify generated HTML files and registry. Step 9 in plans/todo/PLAN-034-asset-visual-overhaul.md.
```

## Tasks

### Group A — Design System Foundation

- [x] 🟩 **Step 1: Update design-system.js — color modes + density modes**
  - [x] 🟩 Add `[data-color="black"]` and `[data-color="white"]` CSS selectors that set `--bg`, `--text`, `--text-muted`, `--border`, `--border-subtle` custom properties. Black: bg=#000, text=#FFF, borders=gray-800. White: bg=#FFF, text=#000, borders=gray-200.
  - [x] 🟩 Add `[data-density="light"]` and `[data-density="dense"]` CSS selectors. Light: enables `.split`, `.point`, `.page-label`, `.page-rule` styles. Dense: enables `.section-label`, `.section-title`, `.section-subtitle`, `.page-header` styles.
  - [x] 🟩 Remove all dotted background CSS (`.dotted-bg`, `.dotted-bg--dark`, radial-gradient patterns).
  - [x] 🟩 Keep sage palette as-is (#B8CDB8, #D4E4D4, #E8F0E8, #8BAF8B). Remove any #2D6A4F/#52B788/#D8F3DC/#1B4332 references.
  - [x] 🟩 Update `.cover__title` to weight 700, 48px, `white-space: nowrap`. Add `.cover__title .green { color: var(--sage); }` (black mode) and `color: var(--sage-dark)` (white mode).
  - [x] 🟩 Update `.metric-card__value` to 40px weight 800. Add `.metric-card--red` with `border-left-color: var(--red)`.
  - [x] 🟩 Add `.split` grid CSS: `grid-template-columns: 1fr 1fr; gap: 64px; align-items: start`. Add `.split__statement` (36px weight 700), `.split__statement em` (sage underline), `.point` (flex with gap), `.point__chevron` (sage, 18px).
  - [x] 🟩 Add `.solution-card` (border + icon + text), `.phase-card` (bordered, with `--active` sage variant), `.next-step-card` (2x2 grid variant for dense mode).

- [x] 🟩 **Step 2: Update compose.js — centered covers + color/density config**
  - [x] 🟩 Add `colorMode` and `density` parameters to `buildPage()`, `buildStandardCover()`, `buildDataForwardCover()`, `buildBackCover()`. These get passed through from template config.
  - [x] 🟩 Rewrite `buildStandardCover()`: centered layout. Logo centered (use `brand-logo-icon-dark.png` if black, `brand-logo-structured.png` if white). Badge only in dense mode. Title one line: `${clientName} × <span class="green">Structured AI</span>`, weight 700, 48px. Subtitle centered. Footer metadata pinned to bottom with `margin-top: auto`.
  - [x] 🟩 Rewrite `buildDataForwardCover()`: same centered title block as standard cover, but add snapshot metrics bar at bottom.
  - [x] 🟩 Update `buildBackCover()`: centered logo + "STRUCTURED AI" + tagline. Correct logo per color mode.
  - [x] 🟩 Remove `cover__line` (sage divider line) from all covers.
  - [x] 🟩 Wrap all page HTML in `<div data-color="${colorMode}" data-density="${density}">` so CSS selectors apply.

- [x] 🟩 **Step 3: Update blocks.js — density-aware renderers**
  - [x] 🟩 Add `split` block renderer (light density only): takes `statement` (string, supports `<em>` for sage underline) and `points` array (each with `title` + `desc`). Renders as `.split` grid with `.point__chevron` `>` markers.
  - [x] 🟩 Add `chevron-points` block renderer (light density only): vertical list of `>` + title + desc. Used standalone when no split statement needed.
  - [x] 🟩 Update `quote` renderer: light density = sage left-border + padding-left. Dense density = sage top/bottom borders.
  - [x] 🟩 Update `metric-grid` renderer: support `alert: true` flag on individual metrics to add `.metric-card--red` class.
  - [x] 🟩 Add `solution-card` renderer (dense only): icon + title + desc in bordered row. Green checkmark icon.
  - [x] 🟩 Add `phase-card` renderer (dense only): bordered card with phase number, title, desc, timeline. `active` flag adds sage border.
  - [x] 🟩 Add `next-steps-grid` renderer (dense only): 2x2 grid of numbered step cards.
  - [x] 🟩 Update existing `next-steps` renderer: sage numbered items, works in both densities.
  - [x] 🟩 Update `prose` and `bullets` renderers: cap at 13px, max-width 600px.

### Group B — Template Overhaul

- [x] 🟩 **Step 4: Rewrite kickoff-deck.js (landscape)**
  - [x] 🟩 Accept `colorMode` and `density` in template config. Pass to all compose/block calls.
  - [x] 🟩 Cover: `${clientName} × Structured AI`, "Deployment Strategy & Onboarding".
  - [x] 🟩 Page "The Challenge": Light = full-page quote with sage left-border + attribution. Dense = section-title as real statement (e.g. "Your team checks drawings by hand. They're running out of hours.") + bordered quote block.
  - [x] 🟩 Page "The Problem": Light = split layout ("Manual QA is *burning* your senior engineers' time" left, 3 chevron data points right). Dense = real title statement + 2x2 metric grid with red border on error metric.
  - [x] 🟩 Page "Structured AI": Light = split layout (bold one-liner left, 3 chevron capabilities right). Dense = title + subtitle + 3 solution cards with green checkmarks.
  - [x] 🟩 Page "Deployment Plan": Light = section title + 3-phase horizontal timeline with sage active phase. Dense = title + 3 phase cards.
  - [x] 🟩 Page "Next Steps": Light = section title + numbered step list. Dense = title + 2x2 next-step cards.
  - [x] 🟩 All subtitles are real statements, not filler.

- [x] 🟩 **Step 5: Rewrite progress-report.js (portrait)**
  - [x] 🟩 Accept `colorMode` and `density`. Data-forward cover with snapshot metrics.
  - [x] 🟩 Page "Executive Summary": status bar + 3 bullets max. Title is a real statement about deployment status.
  - [x] 🟩 Page "Key Metrics": 4-col metric grid + progress bars for feature adoption. Title states the insight.
  - [x] 🟩 Page "Findings & Actions": issues table (max 4 rows) + risks table. Truncate descriptions.

- [x] 🟩 **Step 6: Rewrite feature-walkthrough.js (landscape)**
  - [x] 🟩 Accept `colorMode` and `density`.
  - [x] 🟩 Page "What This Is": Light = split (one-liner left, KV points right). Dense = title + KV list.
  - [x] 🟩 Page "Why It Matters": Light = split (statement left, 3 metric points right). Dense = title + 3-col metric grid.
  - [x] 🟩 Page "How It Works": step-list, cap at 4 steps. Both densities use numbered steps.
  - [x] 🟩 Page "What It Checks": table, cap at 5 rows. Both densities use same table block.
  - [x] 🟩 Page "Getting Started": next-steps (4 items). Light = numbered list. Dense = 2x2 grid.

- [x] 🟩 **Step 7: Rewrite investor-update.js (portrait)**
  - [x] 🟩 Accept `colorMode` and `density`. Data-forward cover.
  - [x] 🟩 Page "TL;DR": 4-col metric grid + 3 bullets max.
  - [x] 🟩 Page "Portfolio Snapshot": table only. Truncate "Top Action" to 30 chars.
  - [x] 🟩 Page "Feature Coverage": table only. No quote on same page.
  - [x] 🟩 Page "Risks": risks table (max 6 rows).

- [x] 🟩 **Step 8: Rewrite weekly-brief.js (portrait)**
  - [x] 🟩 Accept `colorMode` and `density`.
  - [x] 🟩 Style A (Dashboard): 4 pages — metric grid, priority table, feature matrix, risks + actions. One block type per page.
  - [x] 🟩 Style B (Narrative): per-client callouts (3 lines each max) + patterns page.
  - [x] 🟩 Style C (Action): action items (cap 6 per page) + check-in schedule table.
  - [x] 🟩 Style D (Full): composes A + B + C.

### Group C — Re-seed

- [x] 🟩 **Step 9: Re-seed demo assets**
  - [x] 🟩 Update `seed-demo-assets.js` to pass `colorMode: 'black'` and `density: 'light'` as defaults (can be overridden per asset).
  - [x] 🟩 Run `cd api && node seed-demo-assets.js` to regenerate all 5 demo assets.
  - [x] 🟩 Verify generated HTML files exist in `generated/assets/` and registry has 5 entries with `status: 'final'`.
