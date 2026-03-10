/**
 * design-system.js — Structured AI asset visual system CSS
 *
 * Exports getDesignSystemCss() which returns the full CSS string for
 * self-contained HTML asset documents.
 *
 * Supports 4 visual modes via data attributes:
 *   - Color: [data-color="black"] / [data-color="white"]
 *   - Density: [data-density="light"] / [data-density="dense"]
 *
 * Color sets --bg, --text, --text-muted, --border, --border-subtle.
 * Density enables layout-specific styles (split/chevron for light, cards/grids for dense).
 */

/**
 * Returns the complete design system CSS as a string.
 * Includes:
 * - :root variables (brand, neutrals, functional, typography, spacing)
 * - Color mode selectors (black/white)
 * - Density mode selectors (light/dense)
 * - Page structure (portrait A4 + landscape 16:9)
 * - Cover variants (standard + data-forward)
 * - All content components (metrics, tables, badges, callouts, splits, etc.)
 * - Back cover
 * - Print styles
 */
function getDesignSystemCss() {
  return `
    /* ================================================================
       STRUCTURED AI — ASSET VISUAL SYSTEM
       4-mode system: color (black/white) × density (light/dense)
       ================================================================ */

    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap');

    :root {
      /* Brand core — sage palette */
      --sage: #B8CDB8;
      --sage-light: #D4E4D4;
      --sage-muted: #E8F0E8;
      --sage-dark: #8BAF8B;
      --black: #000000;
      --white: #FFFFFF;

      /* Functional (RAG + strategic) */
      --red: #DC2626;
      --green: #166534;
      --pass: #166534;
      --pass-bg: #DCFCE7;
      --fail: #991B1B;
      --fail-bg: #FEE2E2;
      --warning: #92400E;
      --warning-bg: #FEF3C7;
      --info: #1E40AF;
      --info-bg: #DBEAFE;

      /* Neutrals */
      --gray-50: #FAFAFA;
      --gray-100: #F5F5F5;
      --gray-200: #E5E5E5;
      --gray-300: #D4D4D4;
      --gray-400: #A3A3A3;
      --gray-500: #737373;
      --gray-600: #525252;
      --gray-700: #404040;
      --gray-800: #262626;
      --gray-900: #171717;

      /* Derived accent palette */
      --accent-teal: #94B8A8;
      --accent-warm: #C8C4A8;
      --accent-cool: #A8B8C8;

      /* Typography scale */
      --font-sans: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
      --text-xs: 0.6875rem;
      --text-sm: 0.8125rem;
      --text-base: 0.9375rem;
      --text-lg: 1.125rem;
      --text-xl: 1.5rem;
      --text-2xl: 2rem;
      --text-3xl: 2.5rem;
      --text-4xl: 3.5rem;

      /* Spacing scale */
      --space-1: 4px;
      --space-2: 8px;
      --space-3: 12px;
      --space-4: 16px;
      --space-5: 24px;
      --space-6: 32px;
      --space-7: 48px;
      --space-8: 64px;
      --space-9: 96px;

      /* Layout */
      --page-max: 800px;
      --page-padding: 48px;

      /* Color mode defaults (overridden by [data-color]) */
      --bg: #000000;
      --text: #FFFFFF;
      --text-muted: #A3A3A3;
      --border: #262626;
      --border-subtle: #171717;
    }

    /* ================================================================
       COLOR MODES — set via [data-color="black"|"white"]
       ================================================================ */

    [data-color="black"] {
      --bg: #000000;
      --text: #FFFFFF;
      --text-muted: #A3A3A3;
      --border: #404040;
      --border-subtle: #262626;
    }

    [data-color="white"] {
      --bg: #FFFFFF;
      --text: #000000;
      --text-muted: #737373;
      --border: #E5E5E5;
      --border-subtle: #F5F5F5;
    }

    /* ================================================================
       DENSITY MODES — layout-specific styles
       ================================================================ */

    /* --- Light density: split layouts, chevron points, page labels --- */

    [data-density="light"] .split {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 64px;
      align-items: start;
      margin-bottom: 32px;
    }

    [data-density="light"] .split__statement {
      font-size: 36px;
      font-weight: 700;
      line-height: 1.2;
      letter-spacing: -0.02em;
      color: var(--text);
    }

    [data-density="light"] .split__statement em {
      font-style: normal;
      text-decoration: underline;
      text-decoration-color: var(--sage);
      text-underline-offset: 4px;
      text-decoration-thickness: 3px;
    }

    [data-density="light"] .point {
      display: flex;
      gap: 12px;
      padding: 12px 0;
      border-bottom: 1px solid var(--border-subtle);
    }

    [data-density="light"] .point:last-child {
      border-bottom: none;
    }

    [data-density="light"] .point__chevron {
      color: var(--sage);
      font-size: 18px;
      font-weight: 700;
      flex-shrink: 0;
      line-height: 1.4;
    }

    [data-density="light"] .point__content {
      flex: 1;
    }

    [data-density="light"] .point__title {
      font-size: 15px;
      font-weight: 600;
      color: var(--text);
      margin-bottom: 2px;
    }

    [data-density="light"] .point__desc {
      font-size: 13px;
      color: var(--text-muted);
    }

    [data-density="light"] .page-label {
      font-size: 11px;
      font-weight: 600;
      letter-spacing: 0.12em;
      text-transform: uppercase;
      color: var(--sage-dark);
      margin-bottom: 8px;
    }

    [data-density="light"] .page-rule {
      width: 32px;
      height: 2px;
      background: var(--sage);
      margin-bottom: 32px;
    }

    /* --- Dense density: section headers, cards, grids --- */

    [data-density="dense"] .section-label {
      font-size: 11px;
      font-weight: 600;
      letter-spacing: 0.12em;
      text-transform: uppercase;
      color: var(--sage-dark);
      margin-bottom: 8px;
    }

    [data-density="dense"] .section-title {
      font-size: 28px;
      font-weight: 700;
      letter-spacing: -0.02em;
      color: var(--text);
      margin-bottom: 8px;
      line-height: 1.15;
    }

    [data-density="dense"] .section-subtitle {
      font-size: 15px;
      color: var(--text-muted);
      margin-bottom: 24px;
      line-height: 1.5;
      max-width: 520px;
    }

    [data-density="dense"] .page-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding-bottom: 16px;
      border-bottom: 1px solid var(--border);
      margin-bottom: 32px;
    }

    /* ================================================================
       RESET & BASE
       ================================================================ */

    * { margin: 0; padding: 0; box-sizing: border-box; }

    body {
      font-family: var(--font-sans);
      color: var(--gray-900);
      background: var(--gray-100);
      line-height: 1.6;
      -webkit-font-smoothing: antialiased;
    }

    /* ================================================================
       PAGE STRUCTURE
       ================================================================ */

    .page {
      margin: 20px auto;
      background: var(--bg);
      color: var(--text);
      box-shadow: 0 1px 3px rgba(0,0,0,0.08);
      position: relative;
      overflow: hidden;
    }

    /* Portrait A4 — reports, briefs */
    .page--portrait {
      width: 210mm;
      height: 297mm;
    }

    /* Landscape 16:9 — decks, walkthroughs */
    .page--landscape {
      width: 297mm;
      height: 167mm;
    }

    @media print {
      body { background: white; }
      .page {
        box-shadow: none;
        margin: 0;
        page-break-after: always;
      }
      .page:last-child { page-break-after: avoid; }
    }

    /* ================================================================
       COVER — Standard variant (kickoff decks, feature walkthroughs)
       Centered layout, one-line title, sage "Structured AI"
       ================================================================ */

    .cover {
      background: var(--bg);
      color: var(--text);
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      text-align: center;
      padding: 80px 64px;
      position: relative;
    }

    .cover--portrait { height: 297mm; }
    .cover--landscape { height: 167mm; }

    .cover__logo {
      margin-bottom: 32px;
    }

    .cover__logo img {
      width: 48px;
      height: 48px;
      object-fit: contain;
    }

    .cover__badge {
      display: inline-block;
      font-size: 10px;
      font-weight: 600;
      letter-spacing: 0.14em;
      text-transform: uppercase;
      color: var(--black);
      background: var(--sage);
      padding: 4px 12px;
      margin-bottom: 24px;
    }

    .cover__title {
      font-size: 48px;
      font-weight: 700;
      line-height: 1.0;
      letter-spacing: -0.03em;
      margin-bottom: 16px;
      white-space: nowrap;
    }

    /* "Structured AI" in sage on covers */
    [data-color="black"] .cover__title .green { color: var(--sage); }
    [data-color="white"] .cover__title .green { color: var(--sage-dark); }

    .cover__subtitle {
      font-size: 18px;
      font-weight: 400;
      color: var(--text-muted);
      max-width: 440px;
      line-height: 1.5;
      margin-bottom: 48px;
    }

    .cover__footer {
      display: flex;
      gap: 48px;
      font-size: 11px;
      margin-top: auto;
      position: absolute;
      bottom: 64px;
      left: 0;
      right: 0;
      justify-content: center;
    }

    .cover__footer-item {
      display: flex;
      flex-direction: column;
      gap: 2px;
    }

    .cover__footer-label {
      font-weight: 600;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      color: var(--gray-600);
      font-size: 9px;
    }

    .cover__footer-value {
      color: var(--text-muted);
    }

    /* ================================================================
       COVER — Data-forward variant (progress reports, investor updates)
       Centered title block + snapshot metrics bar at bottom
       ================================================================ */

    .cover--data-forward {
      justify-content: center;
      padding: 64px;
    }

    .cover--data-forward .cover__main {
      text-align: center;
    }

    .cover--data-forward .cover__type {
      display: inline-block;
      font-size: 10px;
      font-weight: 600;
      letter-spacing: 0.14em;
      text-transform: uppercase;
      color: var(--black);
      background: var(--sage);
      padding: 4px 12px;
      margin-bottom: 20px;
    }

    .cover--data-forward .cover__client {
      font-size: 14px;
      font-weight: 500;
      color: var(--sage);
      margin-bottom: 8px;
    }

    .cover--data-forward .cover__title {
      font-size: 40px;
      margin-bottom: 16px;
    }

    .cover--data-forward .cover__period {
      font-size: 15px;
      color: var(--text-muted);
      margin-bottom: 40px;
    }

    /* Date block positioned top-right */
    .cover--data-forward .cover__date-block {
      position: absolute;
      top: 64px;
      right: 64px;
      text-align: right;
    }

    .cover--data-forward .cover__date-label {
      font-size: 9px;
      font-weight: 600;
      letter-spacing: 0.12em;
      text-transform: uppercase;
      color: var(--gray-600);
      margin-bottom: 4px;
    }

    .cover--data-forward .cover__date-value {
      font-size: 13px;
      color: var(--text-muted);
    }

    /* Snapshot metrics bar at bottom of data-forward cover */
    .cover__snapshot {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 24px;
      padding-top: 32px;
      border-top: 1px solid var(--border);
      position: absolute;
      bottom: 64px;
      left: 64px;
      right: 64px;
    }

    .cover__stat-label {
      font-size: 9px;
      font-weight: 600;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      color: var(--gray-600);
      margin-bottom: 4px;
    }

    .cover__stat-value {
      font-size: 28px;
      font-weight: 800;
      color: var(--text);
      letter-spacing: -0.02em;
      line-height: 1;
      margin-bottom: 2px;
    }

    .cover__stat-sub {
      font-size: 11px;
      color: var(--gray-500);
    }

    /* ================================================================
       CONTENT PAGES
       ================================================================ */

    .content-page {
      padding: 48px 64px;
      display: flex;
      flex-direction: column;
      background: var(--bg);
      color: var(--text);
    }

    .content-page--portrait { height: 297mm; }
    .content-page--landscape { height: 167mm; }

    /* Page header — thin bar at top of every content page */
    .page-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding-bottom: 16px;
      border-bottom: 1px solid var(--border);
      margin-bottom: 32px;
    }

    .page-header__brand {
      font-size: 11px;
      font-weight: 600;
      letter-spacing: 0.06em;
      color: var(--text-muted);
      text-transform: uppercase;
    }

    .page-header__logo {
      width: 20px;
      height: 20px;
      margin-right: 8px;
      vertical-align: middle;
    }

    .page-header__section {
      font-size: 11px;
      color: var(--text-muted);
    }

    /* Page footer */
    .page-footer {
      margin-top: auto;
      padding-top: 16px;
      border-top: 1px solid var(--border);
      display: flex;
      justify-content: space-between;
      font-size: 9px;
      color: var(--text-muted);
      letter-spacing: 0.04em;
    }

    /* ================================================================
       SECTION HEADERS (used in both densities as fallback)
       ================================================================ */

    .section-label {
      font-size: 11px;
      font-weight: 600;
      letter-spacing: 0.12em;
      text-transform: uppercase;
      color: var(--sage-dark);
      margin-bottom: 8px;
    }

    .section-title {
      font-size: 28px;
      font-weight: 700;
      letter-spacing: -0.02em;
      color: var(--text);
      margin-bottom: 8px;
      line-height: 1.15;
    }

    .section-subtitle {
      font-size: 15px;
      color: var(--text-muted);
      margin-bottom: 24px;
      line-height: 1.5;
      max-width: 520px;
    }

    .section-divider {
      width: 32px;
      height: 2px;
      background: var(--sage);
      margin-bottom: 32px;
    }

    /* ================================================================
       TYPOGRAPHY
       ================================================================ */

    h1 { font-size: var(--text-3xl); font-weight: 800; letter-spacing: -0.02em; line-height: 1.1; }
    h2 { font-size: var(--text-xl); font-weight: 700; letter-spacing: -0.01em; line-height: 1.2; }
    h3 { font-size: var(--text-lg); font-weight: 600; line-height: 1.3; }
    h4 { font-size: var(--text-base); font-weight: 600; line-height: 1.4; }

    .body-text {
      font-size: 13px;
      color: var(--text-muted);
      line-height: 1.7;
      margin-bottom: var(--space-5);
      max-width: 600px;
    }

    .caption {
      font-size: var(--text-xs);
      color: var(--gray-500);
      line-height: 1.5;
    }

    .data-label {
      font-size: var(--text-xs);
      font-weight: 600;
      letter-spacing: 0.04em;
      text-transform: uppercase;
      color: var(--gray-500);
    }

    /* ================================================================
       KPI / METRIC CARDS
       ================================================================ */

    .metrics-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 16px;
      margin-bottom: 32px;
    }

    .metrics-grid--2col { grid-template-columns: repeat(2, 1fr); }
    .metrics-grid--4col { grid-template-columns: repeat(4, 1fr); }

    .metric-card {
      border: 1px solid var(--border);
      padding: 20px;
    }

    .metric-card--accent {
      border-left: 3px solid var(--sage);
    }

    /* Red left-border for alarming metrics — strategic use only */
    .metric-card--red {
      border-left: 3px solid var(--red);
    }

    .metric-card__label {
      font-size: 11px;
      font-weight: 500;
      color: var(--text-muted);
      text-transform: uppercase;
      letter-spacing: 0.06em;
      margin-bottom: 6px;
    }

    .metric-card__value {
      font-size: 40px;
      font-weight: 800;
      color: var(--text);
      letter-spacing: -0.02em;
      line-height: 1;
      margin-bottom: 4px;
    }

    .metric-card__detail {
      font-size: 11px;
      color: var(--text-muted);
    }

    .metric-card__trend {
      font-size: 11px;
      font-weight: 600;
      margin-top: 4px;
    }

    .metric-card__trend--up { color: var(--pass); }
    .metric-card__trend--down { color: var(--fail); }
    .metric-card__trend--flat { color: var(--gray-500); }

    /* ================================================================
       DATA TABLES
       ================================================================ */

    .data-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 13px;
      margin-bottom: 32px;
    }

    .data-table thead th {
      text-align: left;
      padding: 10px 16px;
      font-size: 11px;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: var(--text-muted);
      border-bottom: 2px solid var(--text);
    }

    .data-table tbody td {
      padding: 10px 16px;
      border-bottom: 1px solid var(--border);
      color: var(--text-muted);
    }

    .data-table tbody tr:last-child td {
      border-bottom: 2px solid var(--text);
    }

    /* ================================================================
       STATUS BADGES
       ================================================================ */

    .badge {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 2px 10px;
      font-size: 11px;
      font-weight: 500;
      border-radius: 999px;
    }

    .badge--pass { background: var(--pass-bg); color: var(--pass); }
    .badge--fail { background: var(--fail-bg); color: var(--fail); }
    .badge--warning { background: var(--warning-bg); color: var(--warning); }
    .badge--info { background: var(--info-bg); color: var(--info); }
    .badge--neutral { background: var(--gray-100); color: var(--gray-600); }

    .badge__dot {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: currentColor;
    }

    /* ================================================================
       CALLOUT BOXES
       ================================================================ */

    .callout {
      padding: 20px 24px;
      margin-bottom: 24px;
      border-left: 3px solid var(--sage);
      background: var(--sage-muted);
    }

    .callout__title {
      font-size: 13px;
      font-weight: 600;
      color: var(--black);
      margin-bottom: 4px;
    }

    .callout__body {
      font-size: 13px;
      color: var(--gray-700);
      line-height: 1.6;
    }

    .callout--dark {
      background: var(--gray-900);
      border-left-color: var(--sage);
    }
    .callout--dark .callout__title { color: var(--white); }
    .callout--dark .callout__body { color: var(--gray-400); }

    /* ================================================================
       BIG QUOTE — density-aware
       ================================================================ */

    /* Light density: sage left-border + padding */
    [data-density="light"] .big-quote {
      padding: 32px 0 32px 32px;
      margin-bottom: 32px;
      border-left: 3px solid var(--sage);
      border-top: none;
      border-bottom: none;
    }

    /* Dense density: sage top/bottom borders */
    [data-density="dense"] .big-quote {
      padding: 32px 0;
      margin-bottom: 32px;
      border-top: 2px solid var(--sage);
      border-bottom: 2px solid var(--sage);
      border-left: none;
    }

    /* Fallback (no density set) */
    .big-quote {
      padding: 32px 0;
      margin-bottom: 32px;
      border-top: 2px solid var(--text);
      border-bottom: 2px solid var(--text);
    }

    .big-quote__text {
      font-size: 22px;
      font-weight: 600;
      color: var(--text);
      line-height: 1.4;
      letter-spacing: -0.01em;
      margin-bottom: 12px;
    }

    .big-quote__attr {
      font-size: 13px;
      color: var(--text-muted);
    }

    /* ================================================================
       KEY-VALUE PAIRS
       ================================================================ */

    .kv-list {
      margin-bottom: 32px;
    }

    .kv-row {
      display: flex;
      padding: 12px 0;
      border-bottom: 1px solid var(--border-subtle);
    }

    .kv-row:first-child {
      border-top: 1px solid var(--border-subtle);
    }

    .kv-label {
      width: 180px;
      flex-shrink: 0;
      font-size: 13px;
      font-weight: 500;
      color: var(--text-muted);
    }

    .kv-value {
      font-size: 13px;
      color: var(--text);
    }

    /* ================================================================
       BULLET & NUMBERED LISTS
       ================================================================ */

    .content-list {
      padding-left: 24px;
      margin-bottom: 24px;
    }

    .content-list li {
      font-size: 13px;
      color: var(--text-muted);
      margin-bottom: 8px;
      line-height: 1.6;
      max-width: 600px;
    }

    .content-list li strong {
      color: var(--text);
      font-weight: 600;
    }

    /* Step list — numbered with prominent numbers */
    .step-list {
      list-style: none;
      padding: 0;
      margin-bottom: 32px;
    }

    .step-list__item {
      display: flex;
      gap: 16px;
      padding: 16px 0;
      border-bottom: 1px solid var(--border-subtle);
    }

    .step-list__number {
      font-size: var(--text-lg);
      font-weight: 800;
      color: var(--sage-dark);
      width: 32px;
      flex-shrink: 0;
    }

    .step-list__content {
      flex: 1;
    }

    .step-list__title {
      font-size: 13px;
      font-weight: 600;
      color: var(--text);
      margin-bottom: 4px;
    }

    .step-list__desc {
      font-size: 13px;
      color: var(--text-muted);
    }

    /* ================================================================
       TWO-COLUMN LAYOUT
       ================================================================ */

    .two-col {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 32px;
      margin-bottom: 32px;
    }

    .two-col--weighted {
      grid-template-columns: 2fr 1fr;
    }

    /* ================================================================
       PROGRESS BAR
       ================================================================ */

    .progress-item {
      margin-bottom: 16px;
    }

    .progress-item__header {
      display: flex;
      justify-content: space-between;
      margin-bottom: 6px;
    }

    .progress-item__label {
      font-size: 13px;
      font-weight: 500;
      color: var(--text);
    }

    .progress-item__value {
      font-size: 13px;
      font-weight: 600;
      color: var(--text);
    }

    .progress-bar {
      height: 6px;
      background: var(--border);
      border-radius: 3px;
      overflow: hidden;
    }

    .progress-bar__fill {
      height: 100%;
      background: var(--sage-dark);
      border-radius: 3px;
    }

    .progress-bar__fill--warn { background: #D97706; }
    .progress-bar__fill--fail { background: #DC2626; }

    /* ================================================================
       TIMELINE
       ================================================================ */

    .timeline {
      position: relative;
      padding-left: 32px;
      margin-bottom: 32px;
    }

    .timeline::before {
      content: '';
      position: absolute;
      left: 7px;
      top: 4px;
      bottom: 4px;
      width: 2px;
      background: var(--border);
    }

    .timeline__item {
      position: relative;
      padding-bottom: 24px;
    }

    .timeline__dot {
      position: absolute;
      left: -25px;
      top: 4px;
      width: 10px;
      height: 10px;
      border-radius: 50%;
      background: var(--sage-dark);
      border: 2px solid var(--bg);
    }

    .timeline__dot--done { background: var(--sage-dark); }
    .timeline__dot--active { background: var(--text); box-shadow: 0 0 0 3px var(--sage-light); }
    .timeline__dot--future { background: var(--gray-300); }

    .timeline__label {
      font-size: 11px;
      font-weight: 600;
      color: var(--text-muted);
      text-transform: uppercase;
      letter-spacing: 0.06em;
      margin-bottom: 4px;
    }

    .timeline__title {
      font-size: 13px;
      font-weight: 600;
      color: var(--text);
      margin-bottom: 4px;
    }

    .timeline__desc {
      font-size: 11px;
      color: var(--text-muted);
    }

    /* ================================================================
       CHART PLACEHOLDER
       ================================================================ */

    .chart-placeholder {
      border: 2px dashed var(--border);
      padding: 48px 24px;
      text-align: center;
      margin-bottom: 32px;
    }

    .chart-placeholder__label {
      font-size: 11px;
      font-weight: 500;
      color: var(--text-muted);
      text-transform: uppercase;
      letter-spacing: 0.08em;
    }

    /* ================================================================
       PAIN / SOLUTION CARDS
       ================================================================ */

    .pain-card {
      padding: 20px;
      background: var(--border-subtle);
      border-left: 3px solid var(--fail);
      margin-bottom: 12px;
    }

    .pain-card__title {
      font-size: 13px;
      font-weight: 600;
      color: var(--text);
      margin-bottom: 4px;
    }

    .pain-card__body {
      font-size: 13px;
      color: var(--text-muted);
      line-height: 1.5;
    }

    /* Solution card — green checkmark icon + title + desc in bordered row */
    .solution-card {
      display: flex;
      gap: 16px;
      align-items: flex-start;
      padding: 20px;
      border: 1px solid var(--border);
      margin-bottom: 12px;
    }

    .solution-card__icon {
      color: var(--green);
      font-size: 18px;
      flex-shrink: 0;
      line-height: 1;
    }

    .solution-card__content {
      flex: 1;
    }

    .solution-card__title {
      font-size: 13px;
      font-weight: 600;
      color: var(--text);
      margin-bottom: 4px;
    }

    .solution-card__body {
      font-size: 13px;
      color: var(--text-muted);
      line-height: 1.5;
    }

    /* ================================================================
       PHASE CARDS — with --active sage border variant
       ================================================================ */

    .phase-card {
      border: 1px solid var(--border);
      padding: 24px;
      margin-bottom: 16px;
    }

    .phase-card--active {
      border-color: var(--sage);
      border-width: 2px;
    }

    .phase-card__header {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      margin-bottom: 12px;
    }

    .phase-card__number {
      font-size: 11px;
      font-weight: 700;
      color: var(--sage-dark);
      letter-spacing: 0.08em;
      text-transform: uppercase;
    }

    .phase-card__timeline {
      font-size: 11px;
      color: var(--text-muted);
    }

    .phase-card__title {
      font-size: 18px;
      font-weight: 700;
      color: var(--text);
      margin-bottom: 8px;
    }

    .phase-card__desc {
      font-size: 13px;
      color: var(--text-muted);
      line-height: 1.5;
      margin-bottom: 8px;
    }

    .phase-card__list {
      list-style: none;
      padding: 0;
    }

    .phase-card__list li {
      font-size: 13px;
      color: var(--text-muted);
      padding: 4px 0;
      padding-left: 16px;
      position: relative;
    }

    .phase-card__list li::before {
      content: '';
      position: absolute;
      left: 0;
      top: 11px;
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: var(--sage);
    }

    /* ================================================================
       NEXT-STEP CARDS — 2×2 grid for dense mode
       ================================================================ */

    .next-step-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 16px;
      margin-bottom: 32px;
    }

    .next-step-card {
      border: 1px solid var(--border);
      padding: 20px;
    }

    .next-step-card__number {
      font-size: 24px;
      font-weight: 800;
      color: var(--sage-dark);
      margin-bottom: 8px;
    }

    .next-step-card__title {
      font-size: 15px;
      font-weight: 600;
      color: var(--text);
      margin-bottom: 4px;
    }

    .next-step-card__desc {
      font-size: 13px;
      color: var(--text-muted);
    }

    /* ================================================================
       NEXT STEPS — sage numbered items (both densities)
       ================================================================ */

    .next-steps {
      display: grid;
      grid-template-columns: 40px 1fr;
      gap: 0 16px;
      margin-bottom: 32px;
    }

    .next-steps__num {
      font-size: 24px;
      font-weight: 800;
      color: var(--sage-dark);
      text-align: right;
    }

    .next-steps__content {
      padding: 4px 0 20px;
      border-bottom: 1px solid var(--border-subtle);
    }

    .next-steps__title {
      font-size: 15px;
      font-weight: 600;
      color: var(--text);
      margin-bottom: 2px;
    }

    .next-steps__desc {
      font-size: 13px;
      color: var(--text-muted);
    }

    /* ================================================================
       STATUS BAR
       ================================================================ */

    .status-bar {
      display: flex;
      align-items: center;
      gap: 16px;
      padding: 16px 20px;
      background: var(--border-subtle);
      border-left: 3px solid var(--sage-dark);
      margin-bottom: 32px;
    }

    .status-bar__label {
      font-size: 11px;
      font-weight: 600;
      color: var(--text-muted);
      text-transform: uppercase;
      letter-spacing: 0.06em;
    }

    .status-bar__desc {
      font-size: 13px;
      color: var(--text-muted);
    }

    /* ================================================================
       BACK COVER
       ================================================================ */

    .back-page {
      background: var(--bg);
      color: var(--text);
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      text-align: center;
      padding: 64px;
    }

    .back-page--portrait { height: 297mm; }
    .back-page--landscape { height: 167mm; }

    .back-page__logo {
      width: 56px;
      height: 56px;
      margin-bottom: 32px;
    }

    .back-page__logo img {
      width: 100%;
      height: 100%;
      object-fit: contain;
    }

    .back-page__name {
      font-size: 14px;
      font-weight: 600;
      letter-spacing: 0.14em;
      text-transform: uppercase;
      color: var(--sage);
      margin-bottom: 8px;
    }

    .back-page__tagline {
      font-size: 13px;
      color: var(--text-muted);
      margin-bottom: 48px;
    }

    .back-page__contact {
      font-size: 11px;
      color: var(--text-muted);
      line-height: 2;
    }

    .back-page__contact a {
      color: var(--sage);
      text-decoration: none;
    }

    /* ================================================================
       UTILITY
       ================================================================ */

    .mb-0 { margin-bottom: 0; }
    .mb-2 { margin-bottom: 8px; }
    .mb-4 { margin-bottom: 16px; }
    .mb-6 { margin-bottom: 32px; }
    .mb-8 { margin-bottom: 64px; }
    .mt-6 { margin-top: 32px; }
    .text-right { text-align: right; }
    .text-center { text-align: center; }
  `;
}

/**
 * Returns the Google Fonts <link> tag for Inter.
 */
function getFontLink() {
  return '<link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap" rel="stylesheet">';
}

module.exports = { getDesignSystemCss, getFontLink };
