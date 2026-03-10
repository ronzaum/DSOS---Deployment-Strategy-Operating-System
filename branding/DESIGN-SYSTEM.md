# Structured AI — Asset Design System

**Status:** Visual language approved (v2). Prototypes in this folder.

---

## Reference Files

### Final prototypes (v2 — approved)

- `option-a-dark-itama.html` — **Light density, dark mode.** ITAMA-style split layout (big statement left, chevron points right). Minimal, spacious.
- `option-b-dark-structured.html` — **Dense, dark mode.** Top-down hierarchy (label → title → content). Cards, grids, bordered components. More data per page.
- `option-c-light-clean.html` — **Dense, light mode.** Same top-down hierarchy as B but on white. Clean, airy.

### Legacy prototypes (superseded)

- `01-visual-system.html` — Component library reference
- `02-client-kickoff-deck.html` — Old kickoff deck (pre-overhaul)
- `03-progress-report.html` — Old progress report (pre-overhaul)
- `prototype-01-cover-landscape.html` — v1 prototype (rejected)
- `prototype-02-cover-portrait.html` — v1 prototype (rejected)
- `prototype-03-feature-walkthrough.html` — v1 prototype (rejected)

## Formats

Assets generate in **two page formats**:
- **Portrait (A4)** — reports, briefs, documents. Page breaks between sections.
- **Landscape (16:9)** — presentation slides. Kickoff Decks, Feature Walkthroughs.

The visual system (colors, typography, components) is shared across both formats.

---

## Configuration: Two Independent Choices

Every generated asset supports two orthogonal settings:

### 1. Color Mode: Black or White

| Mode | Background | Text | Logo | Borders |
|---|---|---|---|---|
| **Black** | `#000000` | `#FFFFFF` | `brand-logo-icon-dark.png` (sage on black) | `gray-800` |
| **White** | `#FFFFFF` | `#000000` | `brand-logo-structured.png` (black on white) | `gray-200` |

### 2. Density: Light or Dense

| Density | Layout | Content per page | Components |
|---|---|---|---|
| **Light** | Split layout (statement left, points right). Chevron `>` markers. | Less — one idea, more whitespace | Quote with sage border, chevron points, simple timeline bars, numbered step list |
| **Dense** | Top-down hierarchy (label → title → subtitle → content below). | More — cards, grids, tables | Bordered metric cards, phase cards, solution cards with icons, 2x2 grids, status badges |

This produces 4 combinations: Black+Light, Black+Dense, White+Light, White+Dense.

---

## Brand Core

| Token | Value | Usage |
|---|---|---|
| Sage | `#B8CDB8` | Primary accent — borders, chevrons, step numbers, quote borders, phase highlights |
| Sage Light | `#D4E4D4` | Backgrounds for callouts/highlights (white mode only) |
| Sage Muted | `#E8F0E8` | Subtle backgrounds, active phase cards (white mode) |
| Sage Dark | `#8BAF8B` | Text accent — section labels, step numbers (white mode) |
| Black | `#000000` | Headings (white mode), backgrounds (black mode), table borders |
| White | `#FFFFFF` | Backgrounds (white mode), text (black mode) |

**Functional colors:** Red `#DC2626` for errors/alerts (strategic only — metric card border when data is alarming). Green pass `#166534`/`#DCFCE7` for checkmarks/pass status. Warning amber, Info blue for status badges. **Never decorative.**

**Red + green usage rule:** Only on data that warrants it. A metric card showing "10–20% errors reaching site" gets a red left-border. A solution checkmark gets green. Never use red/green for visual flair.

**Neutrals:** Gray scale from `#FAFAFA` (50) through `#171717` (900).

## Typography

- **Font:** Inter (Google Fonts) for HTML. Helvetica for PDF (PDFKit built-in).
- **Cover title:** Weight 700, 48px, one line. "Structured AI" portion in sage green.
- **Section titles:** Weight 700-800, 36px, tight letter-spacing (-0.02em)
- **Split statements (light density):** Weight 700, 36px, with sage underline on key words
- **Body/descriptions:** Weight 400, 13px, gray-400 (black mode) / gray-600 (white mode)
- **Data labels:** Weight 600, 11px, uppercase, tracked, gray-500
- **Metric values:** Weight 800, 40-42px, tight tracking
- **Chevron points (light density):** `>` character, 18px, sage color
- **Page labels (light density):** Weight 400, 13px, gray-500, followed by 1px rule

## No Dotted Background

Previous prototypes explored a dotted engineering-grid pattern. **Removed.** All pages have solid backgrounds only.

---

## Cover Layout

Covers are **centered** on all options:

- Logo (56px, centered)
- Badge (optional, only in dense mode): asset type label in sage bg (black mode) or black bg (white mode)
- Title: one line, weight 700, 48px. Pattern: `[Client] × Structured AI` with "Structured AI" in sage
- Subtitle: 18px, gray, centered
- Footer metadata: prepared by, date, classification — pinned to bottom, centered

## Content Page Layouts

### Light density (Option A style)

```
┌─────────────────────────────────────┐
│ page-label (13px, gray-500)         │
│─────────────────────────────────────│ (1px rule)
│                                     │
│  Big Statement     │  > Point 1     │
│  left side         │  > Point 2     │
│  (36px, bold)      │  > Point 3     │
│                                     │
│─────────────────────────────────────│
│ footer (9px, very subtle)           │
└─────────────────────────────────────┘
```

Content aligns to **top** (align-items: start on the grid), not vertically centered. This prevents text overlapping with the footer.

### Dense (Option B/C style)

```
┌─────────────────────────────────────┐
│ page-header (brand left, section right) │
│─────────────────────────────────────│
│                                     │
│ section-label  (sage, uppercase)    │
│ section-title  (bold, 36px)         │
│ section-subtitle (gray, one line)   │
│                                     │
│ [ content blocks: cards, grids,     │
│   tables, solution rows, etc. ]     │
│                                     │
│─────────────────────────────────────│
│ footer (brand / doc name / page #)  │
└─────────────────────────────────────┘
```

## Slide Content Principles

1. **Visuals over words** — slides should breathe. Prefer metric cards, progress bars, and structured data over paragraphs. Max 2 sentences of prose per page.

2. **Direct customer quotes** — real quotes from client champions. Attributed, in context. Use sage left-border quote block.

3. **Goldilocks effect** — when presenting options/tiers, show three. Middle = recommended.

4. **Subtitles must say something real** — never restate the title. "Why It Matters" needs a real statement: "Every hour checking is an hour not designing." Not filler like "What happens without it and what it costs."

5. **Pain → Solution storytelling** — red accent for problems (strategic), sage accent for solutions. Visual contrast drives narrative.

6. **One idea per page** — each page has one clear takeaway. The headline tells you what the page is about instantly.

---

## Logo Assets

- `brand-logo-icon-dark.png` — Sage green S-mark on black (use in black mode)
- `brand-logo-structured.png` — Black S-mark on white (use in white mode)
- `brand-banner-green.png` — Sage green banner with "STRUCTURED AI" text
