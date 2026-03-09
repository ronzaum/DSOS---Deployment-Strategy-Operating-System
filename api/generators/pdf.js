/**
 * PDF Asset Generator for Structured AI DS-OS
 *
 * Generates branded PDF documents from parsed asset data.
 * Three output templates: sales-facing, internal spec, deployment guide.
 * Uses PDFKit for direct generation (no LibreOffice dependency).
 *
 * Architecture:
 *   generateAssetPdf(asset, outputType, theme, outputPath) → writes .pdf to disk
 */

const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');

// ---------------------------------------------------------------------------
// Color helpers — PDFKit expects '#RRGGBB' format
// ---------------------------------------------------------------------------
function hex(color) {
  if (!color) return '#000000';
  return color.startsWith('#') ? color : `#${color}`;
}

// ---------------------------------------------------------------------------
// Layout constants derived from theme
// ---------------------------------------------------------------------------
function getLayout(theme) {
  const l = theme.layout || {};
  const margin = l.margin || 50;
  const pageWidth = l.pageWidth || 595.28;
  const pageHeight = l.pageHeight || 841.89;
  const contentWidth = pageWidth - margin * 2;
  return { margin, pageWidth, pageHeight, contentWidth };
}

// ---------------------------------------------------------------------------
// Reusable drawing helpers
// ---------------------------------------------------------------------------

/** Draw a section header bar with title text. */
function drawSectionHeader(doc, title, theme, layout) {
  const y = doc.y;
  const headerH = 28;

  doc.save();
  doc.rect(layout.margin, y, layout.contentWidth, headerH)
    .fill(hex(theme.colors.sectionBg));

  doc.font('Helvetica-Bold').fontSize(13)
    .fillColor(hex(theme.colors.sectionText))
    .text(title, layout.margin + 10, y + 7, {
      width: layout.contentWidth - 20,
      height: headerH,
    });

  doc.restore();
  doc.y = y + headerH + 10;
  doc.fillColor(hex(theme.colors.bodyText));
  return doc.y;
}

/** Draw a key-value pair row with alternating stripe. */
function drawKvRow(doc, label, value, theme, layout) {
  const labelW = 160;
  const valueW = layout.contentWidth - labelW - 10;
  const x = layout.margin;
  const y = doc.y;

  const valueH = doc.font('Helvetica').fontSize(9)
    .heightOfString(String(value ?? '—'), { width: valueW });
  const rowH = Math.max(valueH + 6, 16);

  if (doc._kvRowIdx == null) doc._kvRowIdx = 0;
  if (doc._kvRowIdx % 2 === 1) {
    doc.save();
    doc.rect(x, y, layout.contentWidth, rowH).fill(hex(theme.colors.tableStripeBg));
    doc.restore();
  }
  doc._kvRowIdx++;

  doc.font('Helvetica-Bold').fontSize(8)
    .fillColor(hex(theme.colors.mutedText))
    .text(label, x + 5, y + 3, { width: labelW, height: rowH });

  doc.font('Helvetica').fontSize(9)
    .fillColor(hex(theme.colors.bodyText))
    .text(String(value ?? '—'), x + labelW + 10, y + 3, { width: valueW, height: rowH + 20 });

  doc.y = y + rowH;
  return doc.y;
}

/** Reset alternating row counter. */
function resetKvRows(doc) {
  doc._kvRowIdx = 0;
}

/** Draw a simple data table with header row and data rows. */
function drawTable(doc, headers, rows, colWidths, theme, layout) {
  const x = layout.margin;
  const rowH = 18;
  const fontSize = 7.5;

  let y = doc.y;
  doc.save();
  doc.rect(x, y, layout.contentWidth, rowH).fill(hex(theme.colors.tableHeaderBg));
  doc.restore();

  let cx = x;
  headers.forEach((header, i) => {
    doc.font('Helvetica-Bold').fontSize(fontSize)
      .fillColor(hex(theme.colors.tableHeaderText))
      .text(header, cx + 3, y + 4, { width: colWidths[i] - 6, align: 'center' });
    cx += colWidths[i];
  });
  y += rowH;

  rows.forEach((row, rowIdx) => {
    if (y + rowH > layout.pageHeight - 60) {
      doc.addPage();
      y = layout.margin;
      // Re-draw header on new page
      doc.save();
      doc.rect(x, y, layout.contentWidth, rowH).fill(hex(theme.colors.tableHeaderBg));
      doc.restore();
      cx = x;
      headers.forEach((header, i) => {
        doc.font('Helvetica-Bold').fontSize(fontSize)
          .fillColor(hex(theme.colors.tableHeaderText))
          .text(header, cx + 3, y + 4, { width: colWidths[i] - 6, align: 'center' });
        cx += colWidths[i];
      });
      y += rowH;
    }

    if (rowIdx % 2 === 1) {
      doc.save();
      doc.rect(x, y, layout.contentWidth, rowH).fill(hex(theme.colors.tableStripeBg));
      doc.restore();
    }

    cx = x;
    row.forEach((cell, i) => {
      const cellText = typeof cell === 'object' ? cell.text : String(cell);
      const cellColor = (typeof cell === 'object' && cell.color) ? cell.color : theme.colors.bodyText;
      doc.font('Helvetica').fontSize(fontSize)
        .fillColor(hex(cellColor))
        .text(cellText, cx + 3, y + 4, { width: colWidths[i] - 6 });
      cx += colWidths[i];
    });

    // Cell borders
    cx = x;
    colWidths.forEach(w => {
      doc.rect(cx, y, w, rowH).stroke(hex(theme.colors.tableBorder));
      cx += w;
    });

    y += rowH;
  });

  doc.y = y + 5;
}

/** Ensure enough space; add page if not. */
function ensureSpace(doc, needed, layout) {
  if (doc.y + needed > layout.pageHeight - 60) {
    doc.addPage();
    doc.y = layout.margin;
  }
}

// ---------------------------------------------------------------------------
// Cover page
// ---------------------------------------------------------------------------

function buildCoverPage(doc, asset, outputType, theme, layout) {
  // Full-page black cover
  doc.save();
  doc.rect(0, 0, layout.pageWidth, layout.pageHeight)
    .fill(hex(theme.colors.coverBg));
  doc.restore();

  // Structured "S" logo mark
  const logoY = 120;
  doc.save();
  doc.roundedRect(layout.pageWidth / 2 - 35, logoY, 70, 70, 8)
    .lineWidth(2).stroke(hex(theme.colors.coverAccent));
  doc.restore();
  doc.font('Helvetica-Bold').fontSize(36)
    .fillColor(hex(theme.colors.coverAccent))
    .text('S', layout.pageWidth / 2 - 35, logoY + 14, { width: 70, align: 'center' });

  // Sage green accent line
  const lineY = logoY + 95;
  doc.save();
  doc.rect(layout.pageWidth / 2 - 50, lineY, 100, 2)
    .fill(hex(theme.colors.coverAccent));
  doc.restore();

  // Title
  doc.font('Helvetica-Bold').fontSize(28)
    .fillColor(hex(theme.colors.coverText))
    .text(asset.title, layout.margin, lineY + 30, {
      width: layout.contentWidth, align: 'center',
    });

  // Output type label
  const typeLabels = { sales: 'Sales-Facing', internal: 'Internal Spec', deployment: 'Deployment Guide' };
  doc.font('Helvetica').fontSize(14)
    .fillColor(hex(theme.colors.coverAccent))
    .text(typeLabels[outputType] || outputType, layout.margin, doc.y + 10, {
      width: layout.contentWidth, align: 'center',
    });

  // Asset type badge
  const typeNames = { feature_brief: 'Feature Brief', client_presentation: 'Client Presentation', product_demo: 'Product Demo' };
  doc.font('Helvetica').fontSize(10)
    .fillColor(hex(theme.colors.mutedText))
    .text(typeNames[asset.assetType] || asset.assetType, layout.margin, doc.y + 8, {
      width: layout.contentWidth, align: 'center',
    });

  // Footer
  doc.font('Helvetica').fontSize(7)
    .fillColor(hex(theme.colors.mutedText))
    .text(`${theme.brand.fullName} — ${theme.brand.tagline}`, layout.margin, layout.pageHeight - 60, {
      width: layout.contentWidth, align: 'center',
    });

  const today = new Date().toISOString().split('T')[0];
  doc.text(`Generated ${today}`, layout.margin, layout.pageHeight - 45, {
    width: layout.contentWidth, align: 'center',
  });
}

// ---------------------------------------------------------------------------
// Content rendering — renders asset output type blocks
// ---------------------------------------------------------------------------

function renderOutputContent(doc, outputContent, theme, layout) {
  if (!outputContent || !outputContent.blocks) return;

  for (const block of outputContent.blocks) {
    ensureSpace(doc, 60, layout);

    // Sub-section heading
    doc.font('Helvetica-Bold').fontSize(12)
      .fillColor(hex(theme.colors.secondary))
      .text(block.heading, layout.margin, doc.y);
    doc.y += 5;

    switch (block.type) {
      case 'kv':
        resetKvRows(doc);
        for (const [key, val] of Object.entries(block.data)) {
          drawKvRow(doc, formatKey(key), val, theme, layout);
        }
        doc.y += 5;
        break;

      case 'table':
        if (block.data.length > 0) {
          const keys = Object.keys(block.data[0]);
          const colWidth = layout.contentWidth / keys.length;
          const colWidths = keys.map(() => colWidth);
          const headers = keys.map(formatKey);
          const rows = block.data.map(row => keys.map(k => row[k] || ''));
          drawTable(doc, headers, rows, colWidths, theme, layout);
        }
        break;

      case 'numbered':
        for (const item of block.data) {
          ensureSpace(doc, 20, layout);
          const prefix = item.label ? `${item.label}: ` : '';
          doc.font('Helvetica').fontSize(9)
            .fillColor(hex(theme.colors.bodyText))
            .text(`• ${prefix}${item.text}`, layout.margin + 10, doc.y, {
              width: layout.contentWidth - 20,
            });
          doc.y += 3;
        }
        doc.y += 5;
        break;

      case 'bullets':
        for (const bullet of block.data) {
          ensureSpace(doc, 18, layout);
          doc.font('Helvetica').fontSize(9)
            .fillColor(hex(theme.colors.bodyText))
            .text(`• ${bullet}`, layout.margin + 10, doc.y, {
              width: layout.contentWidth - 20,
            });
          doc.y += 3;
        }
        doc.y += 5;
        break;

      case 'prose':
      default:
        doc.font('Helvetica').fontSize(9)
          .fillColor(hex(theme.colors.bodyText))
          .text(block.data, layout.margin, doc.y, {
            width: layout.contentWidth,
          });
        doc.y += 10;
        break;
    }
  }
}

/** Convert camelCase key to readable label. */
function formatKey(key) {
  return key
    .replace(/([A-Z])/g, ' $1')
    .replace(/^./, s => s.toUpperCase())
    .trim();
}

// ---------------------------------------------------------------------------
// Page footers
// ---------------------------------------------------------------------------

function addPageFooters(doc, theme, layout, title) {
  const range = doc.bufferedPageRange();
  for (let i = range.start; i < range.start + range.count; i++) {
    doc.switchToPage(i);
    if (i === range.start) continue; // Skip cover page footer

    doc.font('Helvetica').fontSize(7)
      .fillColor(hex(theme.colors.mutedText))
      .text(theme.brand.name, layout.margin, layout.pageHeight - 30, {
        width: layout.contentWidth / 3,
      });
    doc.text(`Page ${i} of ${range.count - 1}`, layout.margin + layout.contentWidth / 3, layout.pageHeight - 30, {
      width: layout.contentWidth / 3, align: 'center',
    });
    doc.font('Helvetica').fontSize(7)
      .fillColor(hex(theme.watermark.color))
      .text(theme.watermark.text, layout.margin + (layout.contentWidth / 3) * 2, layout.pageHeight - 30, {
        width: layout.contentWidth / 3, align: 'right',
      });
  }
}

// ---------------------------------------------------------------------------
// Main export
// ---------------------------------------------------------------------------

/**
 * Generate a PDF from an asset definition and output type.
 *
 * @param {Object} asset - Parsed asset object (from asset.js)
 * @param {string} outputType - 'sales' | 'internal' | 'deployment'
 * @param {Object} theme - Theme configuration (from themes/structured.json)
 * @param {string} outputPath - Full path to write the .pdf file
 * @returns {Promise<string>} Resolves with the output file path
 */
async function generateAssetPdf(asset, outputType, theme, outputPath) {
  const layout = getLayout(theme);

  // Ensure output directory exists
  const dir = path.dirname(outputPath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  return new Promise((resolve, reject) => {
    const typeLabels = { sales: 'Sales-Facing', internal: 'Internal Spec', deployment: 'Deployment Guide' };
    const doc = new PDFDocument({
      size: 'A4',
      margins: { top: layout.margin, bottom: 50, left: layout.margin, right: layout.margin },
      bufferPages: true,
      info: {
        Title: `${asset.title} — ${typeLabels[outputType]}`,
        Author: theme.brand.fullName,
        Subject: `${asset.assetType} — ${outputType}`,
        Creator: 'Structured AI DS-OS',
      },
    });

    const stream = fs.createWriteStream(outputPath);
    doc.pipe(stream);

    // Cover page
    buildCoverPage(doc, asset, outputType, theme, layout);

    // Content page
    doc.addPage();
    doc.y = layout.margin;

    // Overview section (if available)
    if (asset.overview && Object.keys(asset.overview).length > 0) {
      drawSectionHeader(doc, 'Overview', theme, layout);
      resetKvRows(doc);
      for (const [key, val] of Object.entries(asset.overview)) {
        drawKvRow(doc, formatKey(key), val, theme, layout);
      }
      doc.y += 15;
    }

    // Main content for the selected output type
    const outputContent = asset.outputTypes[outputType];
    if (outputContent) {
      drawSectionHeader(doc, outputContent.sectionName || typeLabels[outputType], theme, layout);
      renderOutputContent(doc, outputContent, theme, layout);
    }

    // Footers
    addPageFooters(doc, theme, layout, asset.title);

    doc.end();
    stream.on('finish', () => resolve(outputPath));
    stream.on('error', reject);
  });
}

module.exports = { generateAssetPdf };
