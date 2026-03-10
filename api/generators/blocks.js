/**
 * blocks.js — HTML block renderer for asset generation
 *
 * Exports renderBlock(block) which takes a block object { type, ...data }
 * and returns an HTML string using the design system CSS classes.
 *
 * Density-aware blocks:
 * - split (light only): statement left, chevron points right
 * - chevron-points (light only): vertical > + title + desc list
 * - solution-card (dense only): icon + title + desc in bordered row
 * - phase-card (dense only): bordered card with phase number, desc, timeline
 * - next-steps-grid (dense only): 2×2 grid of numbered step cards
 * - quote: light = sage left-border, dense = sage top/bottom borders (CSS-driven)
 *
 * All block types work in any density; density-specific ones are no-ops in wrong mode.
 */

/**
 * Render a single block to HTML.
 *
 * @param {object} block - Block definition: { type: string, ...data }
 * @returns {string} HTML string
 */
function renderBlock(block) {
  const renderer = RENDERERS[block.type];
  if (!renderer) {
    console.warn(`[blocks] Unknown block type: "${block.type}"`);
    return `<!-- Unknown block type: ${block.type} -->`;
  }
  return renderer(block);
}

/**
 * Render an array of blocks to a single HTML string.
 *
 * @param {object[]} blocks - Array of block definitions
 * @returns {string} Combined HTML string
 */
function renderBlocks(blocks) {
  return blocks.map(renderBlock).join('\n');
}

// ================================================================
// BLOCK RENDERERS
// Each function receives the full block object and returns HTML.
// ================================================================

const RENDERERS = {

  /**
   * metric-grid — KPI cards in a grid
   * { type: 'metric-grid', columns: 2|3|4, metrics: [{ label, value, detail?, trend?, trendDir?, accent?, alert? }] }
   */
  'metric-grid': (block) => {
    const colClass = block.columns === 2 ? ' metrics-grid--2col'
                   : block.columns === 4 ? ' metrics-grid--4col'
                   : '';
    const cards = (block.metrics || []).map(m => {
      // alert: true adds red left-border for alarming metrics
      const cardClass = m.alert ? ' metric-card--red'
                      : m.accent !== false ? ' metric-card--accent'
                      : '';
      const trendHtml = m.trend
        ? `<div class="metric-card__trend metric-card__trend--${m.trendDir || 'up'}">${esc(m.trend)}</div>`
        : '';
      const detailHtml = m.detail
        ? `<div class="metric-card__detail">${esc(m.detail)}</div>`
        : '';
      return `
        <div class="metric-card${cardClass}">
          <div class="metric-card__label">${esc(m.label)}</div>
          <div class="metric-card__value">${esc(m.value)}</div>
          ${detailHtml}
          ${trendHtml}
        </div>`;
    }).join('');
    return `<div class="metrics-grid${colClass}">${cards}</div>`;
  },

  /**
   * table — Data table with thead/tbody
   * { type: 'table', headers: [string], rows: [[string|{text, badge?, bold?}]] }
   */
  'table': (block) => {
    const ths = (block.headers || []).map(h => `<th>${esc(h)}</th>`).join('');
    const trs = (block.rows || []).map(row => {
      const tds = row.map(cell => {
        if (typeof cell === 'object' && cell !== null) {
          let content = cell.bold ? `<strong>${esc(cell.text)}</strong>` : esc(cell.text);
          if (cell.badge) {
            content = `<span class="badge badge--${cell.badge.variant || 'neutral'}"><span class="badge__dot"></span>${esc(cell.badge.text)}</span>`;
          }
          return `<td>${content}</td>`;
        }
        return `<td>${esc(String(cell))}</td>`;
      }).join('');
      return `<tr>${tds}</tr>`;
    }).join('');
    return `
      <table class="data-table">
        <thead><tr>${ths}</tr></thead>
        <tbody>${trs}</tbody>
      </table>`;
  },

  /**
   * kv — Key-value pair list
   * { type: 'kv', items: [{ label, value }] }
   */
  'kv': (block) => {
    const rows = (block.items || []).map(item =>
      `<div class="kv-row">
        <div class="kv-label">${esc(item.label)}</div>
        <div class="kv-value">${esc(item.value)}</div>
      </div>`
    ).join('');
    return `<div class="kv-list">${rows}</div>`;
  },

  /**
   * bullets — Unordered list (capped at 13px, max-width 600px via CSS)
   * { type: 'bullets', items: [string|{text, bold?}] }
   */
  'bullets': (block) => {
    const lis = (block.items || []).map(item => {
      const text = typeof item === 'string' ? esc(item) : (item.bold ? `<strong>${esc(item.text)}</strong>` : esc(item.text));
      return `<li>${text}</li>`;
    }).join('');
    return `<ul class="content-list">${lis}</ul>`;
  },

  /**
   * numbered — Ordered list
   * { type: 'numbered', items: [string|{text, bold?}] }
   */
  'numbered': (block) => {
    const lis = (block.items || []).map(item => {
      const text = typeof item === 'string' ? esc(item) : (item.bold ? `<strong>${esc(item.text)}</strong>` : esc(item.text));
      return `<li>${text}</li>`;
    }).join('');
    return `<ol class="content-list">${lis}</ol>`;
  },

  /**
   * prose — Body text paragraph(s) (capped at 13px, max-width 600px via CSS)
   * { type: 'prose', text: string } or { type: 'prose', paragraphs: [string] }
   */
  'prose': (block) => {
    if (block.paragraphs) {
      return block.paragraphs.map(p => `<p class="body-text">${esc(p)}</p>`).join('');
    }
    return `<p class="body-text">${esc(block.text || '')}</p>`;
  },

  /**
   * callout — Highlighted callout box
   * { type: 'callout', title?: string, body: string, variant?: 'default'|'dark' }
   */
  'callout': (block) => {
    const darkClass = block.variant === 'dark' ? ' callout--dark' : '';
    const titleHtml = block.title ? `<div class="callout__title">${esc(block.title)}</div>` : '';
    return `
      <div class="callout${darkClass}">
        ${titleHtml}
        <div class="callout__body">${esc(block.body || '')}</div>
      </div>`;
  },

  /**
   * quote — Big quote (density-aware via CSS: light = sage left-border, dense = sage top/bottom)
   * { type: 'quote', text: string, attribution?: string }
   */
  'quote': (block) => {
    const attrHtml = block.attribution
      ? `<div class="big-quote__attr">${esc(block.attribution)}</div>`
      : '';
    return `
      <div class="big-quote">
        <div class="big-quote__text">${esc(block.text || '')}</div>
        ${attrHtml}
      </div>`;
  },

  /**
   * badge — Inline status badge
   * { type: 'badge', text: string, variant: 'pass'|'fail'|'warning'|'info'|'neutral' }
   */
  'badge': (block) => {
    return `<span class="badge badge--${block.variant || 'neutral'}"><span class="badge__dot"></span>${esc(block.text || '')}</span>`;
  },

  /**
   * step-list — Numbered steps with prominent numbers
   * { type: 'step-list', items: [{ title, desc? }] }
   */
  'step-list': (block) => {
    const items = (block.items || []).map((item, i) => {
      const num = String(i + 1).padStart(2, '0');
      const descHtml = item.desc ? `<div class="step-list__desc">${esc(item.desc)}</div>` : '';
      return `
        <li class="step-list__item">
          <span class="step-list__number">${num}</span>
          <div class="step-list__content">
            <div class="step-list__title">${esc(item.title)}</div>
            ${descHtml}
          </div>
        </li>`;
    }).join('');
    return `<ol class="step-list">${items}</ol>`;
  },

  /**
   * timeline — Vertical timeline with dot states
   * { type: 'timeline', items: [{ label, title, desc?, state: 'done'|'active'|'future' }] }
   */
  'timeline': (block) => {
    const items = (block.items || []).map(item => {
      const dotClass = item.state ? ` timeline__dot--${item.state}` : '';
      const descHtml = item.desc ? `<div class="timeline__desc">${esc(item.desc)}</div>` : '';
      return `
        <div class="timeline__item">
          <div class="timeline__dot${dotClass}"></div>
          <div class="timeline__label">${esc(item.label || '')}</div>
          <div class="timeline__title">${esc(item.title)}</div>
          ${descHtml}
        </div>`;
    }).join('');
    return `<div class="timeline">${items}</div>`;
  },

  /**
   * progress-list — Items with label, value, and progress bar
   * { type: 'progress-list', items: [{ label, value, percent, variant?: 'default'|'warn'|'fail' }] }
   */
  'progress-list': (block) => {
    const items = (block.items || []).map(item => {
      const fillClass = item.variant === 'warn' ? ' progress-bar__fill--warn'
                       : item.variant === 'fail' ? ' progress-bar__fill--fail'
                       : '';
      return `
        <div class="progress-item">
          <div class="progress-item__header">
            <span class="progress-item__label">${esc(item.label)}</span>
            <span class="progress-item__value">${esc(item.value)}</span>
          </div>
          <div class="progress-bar">
            <div class="progress-bar__fill${fillClass}" style="width: ${item.percent || 0}%;"></div>
          </div>
        </div>`;
    }).join('');
    return `<div class="mb-6">${items}</div>`;
  },

  /**
   * two-col — Two-column layout wrapping child blocks
   * { type: 'two-col', weighted?: boolean, left: block[], right: block[] }
   */
  'two-col': (block) => {
    const weightedClass = block.weighted ? ' two-col--weighted' : '';
    const leftHtml = (block.left || []).map(renderBlock).join('');
    const rightHtml = (block.right || []).map(renderBlock).join('');
    return `
      <div class="two-col${weightedClass}">
        <div>${leftHtml}</div>
        <div>${rightHtml}</div>
      </div>`;
  },

  /**
   * chart-placeholder — Dashed box for chart placeholder
   * { type: 'chart-placeholder', label: string }
   */
  'chart-placeholder': (block) => {
    return `
      <div class="chart-placeholder">
        <div class="chart-placeholder__label">${esc(block.label || 'Chart')}</div>
      </div>`;
  },

  /**
   * pain-card — Card with red/fail left-border
   * { type: 'pain-card', title: string, body: string }
   */
  'pain-card': (block) => {
    return `
      <div class="pain-card">
        <div class="pain-card__title">${esc(block.title || '')}</div>
        <div class="pain-card__body">${esc(block.body || '')}</div>
      </div>`;
  },

  /**
   * solution-card — Bordered card with green checkmark icon (dense density)
   * { type: 'solution-card', title: string, body: string }
   */
  'solution-card': (block) => {
    return `
      <div class="solution-card">
        <div class="solution-card__icon">✓</div>
        <div class="solution-card__content">
          <div class="solution-card__title">${esc(block.title || '')}</div>
          <div class="solution-card__body">${esc(block.body || '')}</div>
        </div>
      </div>`;
  },

  /**
   * phase-card — Bordered card with phase number, timeline, title, desc, bullet list
   * { type: 'phase-card', number: string, timeline: string, title: string, desc?: string, items: [string], active?: boolean }
   */
  'phase-card': (block) => {
    const activeClass = block.active ? ' phase-card--active' : '';
    const descHtml = block.desc ? `<div class="phase-card__desc">${esc(block.desc)}</div>` : '';
    const lis = (block.items || []).map(item => `<li>${esc(item)}</li>`).join('');
    return `
      <div class="phase-card${activeClass}">
        <div class="phase-card__header">
          <span class="phase-card__number">${esc(block.number || '')}</span>
          <span class="phase-card__timeline">${esc(block.timeline || '')}</span>
        </div>
        <div class="phase-card__title">${esc(block.title || '')}</div>
        ${descHtml}
        <ul class="phase-card__list">${lis}</ul>
      </div>`;
  },

  /**
   * next-steps — Numbered action items with big sage number (works in both densities)
   * { type: 'next-steps', items: [{ title, desc }] }
   */
  'next-steps': (block) => {
    const items = (block.items || []).map((item, i) => {
      const num = String(i + 1).padStart(2, '0');
      return `
        <div class="next-steps__num">${num}</div>
        <div class="next-steps__content">
          <div class="next-steps__title">${esc(item.title)}</div>
          <div class="next-steps__desc">${esc(item.desc || '')}</div>
        </div>`;
    }).join('');
    return `<div class="next-steps">${items}</div>`;
  },

  /**
   * next-steps-grid — 2×2 grid of numbered step cards (dense density)
   * { type: 'next-steps-grid', items: [{ title, desc }] }
   */
  'next-steps-grid': (block) => {
    const cards = (block.items || []).map((item, i) => {
      const num = String(i + 1).padStart(2, '0');
      return `
        <div class="next-step-card">
          <div class="next-step-card__number">${num}</div>
          <div class="next-step-card__title">${esc(item.title)}</div>
          <div class="next-step-card__desc">${esc(item.desc || '')}</div>
        </div>`;
    }).join('');
    return `<div class="next-step-grid">${cards}</div>`;
  },

  /**
   * split — Split layout for light density: big statement left, chevron points right
   * { type: 'split', statement: string, points: [{ title, desc }] }
   * statement supports <em> tags for sage-underlined emphasis.
   */
  'split': (block) => {
    const pointsHtml = (block.points || []).map(p => `
      <div class="point">
        <span class="point__chevron">›</span>
        <div class="point__content">
          <div class="point__title">${esc(p.title)}</div>
          <div class="point__desc">${esc(p.desc || '')}</div>
        </div>
      </div>`).join('');

    // Statement allows <em> tags for sage underline — pass through unescaped
    return `
      <div class="split">
        <div class="split__statement">${block.statement || ''}</div>
        <div>${pointsHtml}</div>
      </div>`;
  },

  /**
   * chevron-points — Vertical list of chevron-marked items (light density)
   * { type: 'chevron-points', points: [{ title, desc }] }
   */
  'chevron-points': (block) => {
    const items = (block.points || []).map(p => `
      <div class="point">
        <span class="point__chevron">›</span>
        <div class="point__content">
          <div class="point__title">${esc(p.title)}</div>
          <div class="point__desc">${esc(p.desc || '')}</div>
        </div>
      </div>`).join('');
    return `<div>${items}</div>`;
  },

  /**
   * status-bar — Horizontal bar with label + badge + description
   * { type: 'status-bar', label: string, badge: { text, variant }, desc?: string }
   */
  'status-bar': (block) => {
    const badge = block.badge || {};
    const badgeVariant = badge.variant || 'neutral';
    const descHtml = block.desc
      ? `<span class="status-bar__desc">${esc(block.desc)}</span>`
      : '';
    return `
      <div class="status-bar">
        <span class="status-bar__label">${esc(block.label || '')}</span>
        <span class="badge badge--${badgeVariant}"><span class="badge__dot"></span>${esc(badge.text || '')}</span>
        ${descHtml}
      </div>`;
  },

  /**
   * page-break — Force a page break in PDF output
   * { type: 'page-break' }
   */
  'page-break': () => {
    return '<div style="page-break-after: always;"></div>';
  },
};

/**
 * HTML-escape a string to prevent injection.
 */
function esc(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

module.exports = { renderBlock, renderBlocks };
