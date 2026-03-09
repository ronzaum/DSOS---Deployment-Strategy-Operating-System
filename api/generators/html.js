/**
 * HTML Asset Generator for Structured AI DS-OS
 *
 * Generates self-contained HTML files (inline CSS, no external dependencies)
 * from parsed asset data. Three output templates: sales, internal, deployment.
 * Files are responsive and can be printed/saved to PDF from browser.
 *
 * Architecture:
 *   generateAssetHtml(asset, outputType, theme, outputPath) → writes .html to disk
 */

const fs = require('fs');
const path = require('path');

/** Convert camelCase key to readable label. */
function formatKey(key) {
  return key
    .replace(/([A-Z])/g, ' $1')
    .replace(/^./, s => s.toUpperCase())
    .trim();
}

/**
 * Generate a self-contained HTML file from an asset and output type.
 *
 * @param {Object} asset - Parsed asset object (from asset.js)
 * @param {string} outputType - 'sales' | 'internal' | 'deployment'
 * @param {Object} theme - Theme configuration (from themes/structured.json)
 * @param {string} outputPath - Full path to write the .html file
 * @returns {Promise<string>} Resolves with the output file path
 */
async function generateAssetHtml(asset, outputType, theme, outputPath) {
  const dir = path.dirname(outputPath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  const typeLabels = { sales: 'Sales-Facing', internal: 'Internal Spec', deployment: 'Deployment Guide' };
  const typeNames = { feature_brief: 'Feature Brief', client_presentation: 'Client Presentation', product_demo: 'Product Demo' };
  const today = new Date().toISOString().split('T')[0];
  const outputContent = asset.outputTypes[outputType];

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escHtml(asset.title)} — ${typeLabels[outputType]} | ${theme.brand.fullName}</title>
  <style>
    :root {
      --primary: ${theme.colors.primary};
      --primary-dark: ${theme.colors.primaryDark};
      --secondary: ${theme.colors.secondary};
      --bg: ${theme.colors.background};
      --surface-muted: ${theme.colors.surfaceMuted};
      --body-text: ${theme.colors.bodyText};
      --muted-text: ${theme.colors.mutedText};
      --header-bg: ${theme.colors.headerBg};
      --header-text: ${theme.colors.headerText};
      --table-border: ${theme.colors.tableBorder};
      --table-header-bg: ${theme.colors.tableHeaderBg};
      --table-header-text: ${theme.colors.tableHeaderText};
      --table-stripe: ${theme.colors.tableStripeBg};
      --section-bg: ${theme.colors.sectionBg};
      --section-text: ${theme.colors.sectionText};
      --cover-bg: ${theme.colors.coverBg};
      --cover-text: ${theme.colors.coverText};
      --cover-accent: ${theme.colors.coverAccent};
    }

    * { margin: 0; padding: 0; box-sizing: border-box; }

    body {
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
      color: var(--body-text);
      background: var(--bg);
      line-height: 1.6;
    }

    .cover {
      background: var(--cover-bg);
      color: var(--cover-text);
      padding: 80px 40px;
      text-align: center;
      min-height: 60vh;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
    }

    .cover .logo-mark {
      width: 70px;
      height: 70px;
      border: 2px solid var(--cover-accent);
      border-radius: 8px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 36px;
      font-weight: 700;
      color: var(--cover-accent);
      margin-bottom: 24px;
    }

    .cover .accent-line {
      width: 80px;
      height: 2px;
      background: var(--cover-accent);
      margin-bottom: 24px;
    }

    .cover h1 {
      font-size: 32px;
      font-weight: 700;
      margin-bottom: 12px;
    }

    .cover .output-type {
      font-size: 16px;
      color: var(--cover-accent);
      margin-bottom: 8px;
    }

    .cover .asset-type {
      font-size: 12px;
      color: var(--muted-text);
    }

    .cover .meta {
      margin-top: 40px;
      font-size: 11px;
      color: var(--muted-text);
    }

    .content {
      max-width: 800px;
      margin: 0 auto;
      padding: 40px 24px;
    }

    .section-header {
      background: var(--section-bg);
      color: var(--section-text);
      padding: 8px 16px;
      font-size: 14px;
      font-weight: 700;
      margin: 32px 0 16px;
      border-radius: 4px;
    }

    .sub-heading {
      font-size: 16px;
      font-weight: 700;
      color: var(--secondary);
      margin: 20px 0 8px;
      padding-bottom: 4px;
      border-bottom: 1px solid var(--table-border);
    }

    .kv-table { width: 100%; border-collapse: collapse; margin-bottom: 16px; }
    .kv-table tr:nth-child(even) { background: var(--table-stripe); }
    .kv-table td { padding: 6px 10px; font-size: 13px; vertical-align: top; }
    .kv-table td:first-child {
      width: 180px;
      font-weight: 600;
      color: var(--muted-text);
      font-size: 12px;
    }

    table.data-table {
      width: 100%;
      border-collapse: collapse;
      margin-bottom: 16px;
      font-size: 12px;
    }
    table.data-table th {
      background: var(--table-header-bg);
      color: var(--table-header-text);
      padding: 6px 8px;
      text-align: left;
      font-size: 11px;
    }
    table.data-table td {
      padding: 6px 8px;
      border-bottom: 1px solid var(--table-border);
    }
    table.data-table tr:nth-child(even) td { background: var(--table-stripe); }

    ul.bullet-list { padding-left: 20px; margin-bottom: 12px; }
    ul.bullet-list li { margin-bottom: 4px; font-size: 13px; }

    ol.numbered-list { padding-left: 20px; margin-bottom: 12px; }
    ol.numbered-list li { margin-bottom: 4px; font-size: 13px; }
    ol.numbered-list li strong { color: var(--secondary); }

    .prose { font-size: 13px; margin-bottom: 12px; white-space: pre-wrap; }

    .footer {
      max-width: 800px;
      margin: 40px auto 0;
      padding: 16px 24px;
      border-top: 1px solid var(--table-border);
      display: flex;
      justify-content: space-between;
      font-size: 11px;
      color: var(--muted-text);
    }

    @media print {
      .cover { page-break-after: always; }
      .section-header { break-after: avoid; }
    }

    @media (max-width: 640px) {
      .cover { padding: 40px 20px; min-height: 50vh; }
      .cover h1 { font-size: 24px; }
      .content { padding: 20px 16px; }
      .kv-table td:first-child { width: 120px; }
    }
  </style>
</head>
<body>

  <div class="cover">
    <div class="logo-mark">S</div>
    <div class="accent-line"></div>
    <h1>${escHtml(asset.title)}</h1>
    <div class="output-type">${typeLabels[outputType]}</div>
    <div class="asset-type">${typeNames[asset.assetType] || asset.assetType}</div>
    <div class="meta">
      <div>${escHtml(theme.brand.fullName)} — ${escHtml(theme.brand.tagline)}</div>
      <div>Generated ${today}</div>
    </div>
  </div>

  <div class="content">
${renderOverviewHtml(asset.overview)}
${renderOutputContentHtml(outputContent, typeLabels[outputType])}
  </div>

  <div class="footer">
    <span>${escHtml(theme.brand.name)}</span>
    <span>${escHtml(theme.watermark.text)}</span>
  </div>

</body>
</html>`;

  fs.writeFileSync(outputPath, html, 'utf-8');
  return outputPath;
}

/** Render the overview section as HTML. */
function renderOverviewHtml(overview) {
  if (!overview || Object.keys(overview).length === 0) return '';

  let html = '    <div class="section-header">Overview</div>\n';
  html += '    <table class="kv-table">\n';
  for (const [key, val] of Object.entries(overview)) {
    html += `      <tr><td>${escHtml(formatKey(key))}</td><td>${escHtml(val)}</td></tr>\n`;
  }
  html += '    </table>\n';
  return html;
}

/** Render the output type content as HTML. */
function renderOutputContentHtml(outputContent, label) {
  if (!outputContent || !outputContent.blocks) return '';

  let html = `    <div class="section-header">${escHtml(outputContent.sectionName || label)}</div>\n`;

  for (const block of outputContent.blocks) {
    html += `    <div class="sub-heading">${escHtml(block.heading)}</div>\n`;

    switch (block.type) {
      case 'kv':
        html += '    <table class="kv-table">\n';
        for (const [key, val] of Object.entries(block.data)) {
          html += `      <tr><td>${escHtml(formatKey(key))}</td><td>${escHtml(val)}</td></tr>\n`;
        }
        html += '    </table>\n';
        break;

      case 'table':
        if (block.data.length > 0) {
          const keys = Object.keys(block.data[0]);
          html += '    <table class="data-table">\n      <thead><tr>';
          keys.forEach(k => { html += `<th>${escHtml(formatKey(k))}</th>`; });
          html += '</tr></thead>\n      <tbody>\n';
          for (const row of block.data) {
            html += '      <tr>';
            keys.forEach(k => { html += `<td>${escHtml(row[k] || '')}</td>`; });
            html += '</tr>\n';
          }
          html += '      </tbody>\n    </table>\n';
        }
        break;

      case 'numbered':
        html += '    <ol class="numbered-list">\n';
        for (const item of block.data) {
          const prefix = item.label ? `<strong>${escHtml(item.label)}:</strong> ` : '';
          html += `      <li>${prefix}${escHtml(item.text)}</li>\n`;
        }
        html += '    </ol>\n';
        break;

      case 'bullets':
        html += '    <ul class="bullet-list">\n';
        for (const bullet of block.data) {
          html += `      <li>${escHtml(bullet)}</li>\n`;
        }
        html += '    </ul>\n';
        break;

      case 'prose':
      default:
        html += `    <div class="prose">${escHtml(block.data)}</div>\n`;
        break;
    }
  }

  return html;
}

/** Escape HTML special characters. */
function escHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

module.exports = { generateAssetHtml };
