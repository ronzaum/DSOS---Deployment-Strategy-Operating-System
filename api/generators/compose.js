/**
 * compose.js — Page composer for asset HTML documents
 *
 * Exports composeAssetHtml(config) which assembles a complete, self-contained
 * HTML document from a config object. The output includes embedded CSS,
 * base64-encoded logos, cover page, content pages, and back cover.
 *
 * Supports 4 visual modes via colorMode (black/white) and density (light/dense).
 *
 * Config shape:
 * {
 *   format: 'portrait' | 'landscape',
 *   colorMode: 'black' | 'white',          // NEW — color mode
 *   density: 'light' | 'dense',            // NEW — density mode
 *   coverType: 'standard' | 'data-forward',
 *   title: string,
 *   subtitle?: string,
 *   meta: { type, client?, date?, period?, confidential? },
 *   coverSnapshot?: [{ label, value, sub }],  // for data-forward covers
 *   pages: [{ label, title, subtitle?, blocks: [block] }],
 *   brandName?: string,        // defaults to 'Structured AI'
 *   tagline?: string,          // defaults to 'AI Workforce for Design Engineering'
 * }
 */

const fs = require('fs');
const path = require('path');
const { getDesignSystemCss, getFontLink } = require('./design-system');
const { renderBlocks } = require('./blocks');

// ================================================================
// LOGO EMBEDDING — base64-encode brand logos for self-contained HTML
// ================================================================

const BRANDING_DIR = path.resolve(__dirname, '..', '..', 'branding');

/**
 * Load and base64-encode a PNG file. Returns a data URI string.
 * Cached after first load.
 */
const logoCache = {};
function getLogoDataUri(filename) {
  if (logoCache[filename]) return logoCache[filename];
  const filePath = path.join(BRANDING_DIR, filename);
  try {
    const buffer = fs.readFileSync(filePath);
    const base64 = buffer.toString('base64');
    logoCache[filename] = `data:image/png;base64,${base64}`;
    return logoCache[filename];
  } catch (err) {
    console.warn(`[compose] Could not load logo: ${filename}`, err.message);
    return '';
  }
}

/**
 * Get the correct logo for the given color mode.
 * Black mode: icon logo (white icon on transparent). White mode: full structured logo (dark).
 */
function getLogoForMode(colorMode) {
  if (colorMode === 'white') {
    return getLogoDataUri('brand-logo-structured.png');
  }
  return getLogoDataUri('brand-logo-icon-dark.png');
}

// ================================================================
// HTML DOCUMENT ASSEMBLY
// ================================================================

/**
 * Compose a complete, self-contained HTML document for an asset.
 *
 * @param {object} config - Asset configuration (see module doc)
 * @returns {string} Full HTML document string
 */
function composeAssetHtml(config) {
  const {
    format = 'portrait',
    colorMode = 'black',
    density = 'light',
    coverType = 'standard',
    title = 'Untitled',
    subtitle = '',
    meta = {},
    coverSnapshot = [],
    pages = [],
    brandName = 'Structured AI',
    tagline = 'AI Workforce for Design Engineering',
  } = config;

  const formatClass = `page--${format}`;
  const coverFormatClass = `cover--${format}`;
  const contentFormatClass = `content-page--${format}`;
  const backFormatClass = `back-page--${format}`;
  const logo = getLogoForMode(colorMode);
  const sectionLabel = meta.client
    ? `${meta.client} — ${meta.type || 'Document'}`
    : (meta.type || 'Document');

  // Shared options passed to all builder functions
  const opts = {
    format, colorMode, density, formatClass, coverFormatClass,
    contentFormatClass, backFormatClass, title, subtitle, meta,
    coverSnapshot, logo, brandName, tagline, sectionLabel,
  };

  // Build the full HTML document — wrapped in data-color/data-density for CSS
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${esc(title)} | ${esc(brandName)}</title>
  ${getFontLink()}
  <style>${getDesignSystemCss()}</style>
</head>
<body>
<div data-color="${colorMode}" data-density="${density}">

${buildCover(coverType, opts)}

${buildContentPages(pages, opts)}

${buildBackCover(opts)}

</div>
</body>
</html>`;

  return html;
}

// ================================================================
// COVER PAGE BUILDERS
// ================================================================

/**
 * Build the cover page HTML based on coverType.
 */
function buildCover(coverType, opts) {
  if (coverType === 'data-forward') {
    return buildDataForwardCover(opts);
  }
  return buildStandardCover(opts);
}

/**
 * Standard cover — centered layout, one-line title with sage "Structured AI".
 * Logo centered. Badge only in dense mode. Footer pinned to bottom.
 * Used for kickoff decks and feature walkthroughs.
 */
function buildStandardCover(opts) {
  const { formatClass, coverFormatClass, title, subtitle, meta, logo, brandName, density } = opts;
  const date = meta.date || new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  // Badge only shown in dense mode
  const badgeHtml = density === 'dense'
    ? `<div class="cover__badge">${esc(meta.type || 'Document')}</div>`
    : '';

  return `
  <div class="page ${formatClass}">
    <div class="cover ${coverFormatClass}">
      <div class="cover__logo">
        <img src="${logo}" alt="${esc(brandName)}">
      </div>
      ${badgeHtml}
      <h1 class="cover__title">${title}</h1>
      ${subtitle ? `<p class="cover__subtitle">${esc(subtitle)}</p>` : ''}
      <div class="cover__footer">
        <div class="cover__footer-item">
          <span class="cover__footer-label">Prepared by</span>
          <span class="cover__footer-value">${esc(brandName)}</span>
        </div>
        <div class="cover__footer-item">
          <span class="cover__footer-label">Date</span>
          <span class="cover__footer-value">${esc(date)}</span>
        </div>
        ${meta.confidential !== false ? `
        <div class="cover__footer-item">
          <span class="cover__footer-label">Classification</span>
          <span class="cover__footer-value">Confidential</span>
        </div>` : ''}
      </div>
    </div>
  </div>`;
}

/**
 * Data-forward cover — centered title block + snapshot metrics bar at bottom.
 * Used for progress reports, investor updates, deployment briefs.
 */
function buildDataForwardCover(opts) {
  const { formatClass, coverFormatClass, title, subtitle, meta, coverSnapshot, logo, brandName, density } = opts;
  const date = meta.date || new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
  const period = meta.period || '';

  // Snapshot metrics bar (up to 4 stats)
  const snapshotHtml = coverSnapshot.length > 0
    ? `<div class="cover__snapshot">
        ${coverSnapshot.map(s => `
          <div>
            <div class="cover__stat-label">${esc(s.label)}</div>
            <div class="cover__stat-value"${s.small ? ' style="font-size: 18px; margin-top: 4px;"' : ''}>${esc(s.value)}</div>
            ${s.sub ? `<div class="cover__stat-sub">${esc(s.sub)}</div>` : ''}
          </div>`).join('')}
      </div>`
    : '';

  // Badge only in dense mode
  const badgeHtml = density === 'dense'
    ? `<div class="cover__type">${esc(meta.type || 'Report')}</div>`
    : '';

  return `
  <div class="page ${formatClass}">
    <div class="cover cover--data-forward ${coverFormatClass}">
      <div class="cover__logo">
        <img src="${logo}" alt="${esc(brandName)}">
      </div>

      <div class="cover__date-block">
        <div class="cover__date-label">Report Date</div>
        <div class="cover__date-value">${esc(date)}</div>
      </div>

      <div class="cover__main">
        ${badgeHtml}
        ${meta.client ? `<div class="cover__client">${esc(meta.client)}</div>` : ''}
        <h1 class="cover__title">${title}</h1>
        ${period ? `<div class="cover__period">${esc(period)}</div>` : ''}
      </div>

      ${snapshotHtml}
    </div>
  </div>`;
}

// ================================================================
// CONTENT PAGES
// ================================================================

/**
 * Build all content pages from the pages array.
 * Each page gets a page-header, section header, rendered blocks, and page-footer.
 */
function buildContentPages(pages, opts) {
  const { formatClass, contentFormatClass, sectionLabel, logo, brandName } = opts;
  const totalPages = pages.length + 2; // +1 cover, +1 back

  return pages.map((page, i) => {
    const pageNum = i + 2; // Cover is page 1
    const blocksHtml = renderBlocks(page.blocks || []);

    // Section header (label + title + optional subtitle + divider)
    const sectionHeader = `
      ${page.label ? `<div class="section-label">${esc(page.label)}</div>` : ''}
      ${page.title ? `<div class="section-title">${page.title}</div>` : ''}
      ${page.subtitle ? `<div class="section-subtitle">${esc(page.subtitle)}</div>` : ''}
      <div class="section-divider"></div>`;

    return `
  <div class="page ${formatClass}">
    <div class="content-page ${contentFormatClass}">
      <div class="page-header">
        <span class="page-header__brand">${esc(brandName)}</span>
        <span class="page-header__section">${esc(sectionLabel)}</span>
      </div>

      ${sectionHeader}
      ${blocksHtml}

      <div class="page-footer">
        <span>${esc(brandName)} — Confidential</span>
        <span>${esc(sectionLabel)}</span>
        <span>${pageNum}</span>
      </div>
    </div>
  </div>`;
  }).join('\n');
}

// ================================================================
// BACK COVER
// ================================================================

/**
 * Build the back cover — centered logo + "STRUCTURED AI" + tagline.
 * Uses the correct logo per color mode.
 */
function buildBackCover(opts) {
  const { formatClass, backFormatClass, logo, brandName, tagline } = opts;

  return `
  <div class="page ${formatClass}">
    <div class="back-page ${backFormatClass}">
      <div class="back-page__logo">
        <img src="${logo}" alt="${esc(brandName)}">
      </div>
      <div class="back-page__name">${esc(brandName.toUpperCase())}</div>
      <div class="back-page__tagline">${esc(tagline)}</div>
    </div>
  </div>`;
}

// ================================================================
// UTILITY
// ================================================================

function esc(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

module.exports = { composeAssetHtml };
