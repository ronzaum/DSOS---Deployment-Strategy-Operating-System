/**
 * pdf-puppeteer.js — HTML → PDF conversion via headless Chromium
 *
 * Exports htmlToPdf(htmlString, outputPath, format) where format is
 * 'portrait' (A4 210×297mm) or 'landscape' (16:9 deck 297×167mm).
 * Launches a single shared browser instance, reused across calls.
 */

const puppeteer = require('puppeteer');
const fs = require('fs');
const path = require('path');

let browserInstance = null;

/**
 * Get or launch a shared headless Chromium instance.
 * Reused across multiple PDF generations to avoid cold-start overhead.
 */
async function getBrowser() {
  if (!browserInstance || !browserInstance.connected) {
    browserInstance = await puppeteer.launch({
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox'],
    });
  }
  return browserInstance;
}

/**
 * Convert a self-contained HTML string to a PDF file.
 *
 * @param {string} htmlString - Full HTML document string (with embedded CSS)
 * @param {string} outputPath - Absolute path to write the PDF
 * @param {'portrait'|'landscape'} format - Page format
 * @returns {Promise<string>} The outputPath on success
 */
async function htmlToPdf(htmlString, outputPath, format = 'portrait') {
  // Ensure output directory exists
  const dir = path.dirname(outputPath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  const browser = await getBrowser();
  const page = await browser.newPage();

  try {
    // Load the HTML string directly
    await page.setContent(htmlString, { waitUntil: 'networkidle0' });

    // Page dimensions by format
    const pdfOptions = {
      path: outputPath,
      printBackground: true,
      preferCSSPageSize: true,
    };

    if (format === 'landscape') {
      // 16:9 deck slides — 297mm × 167mm
      pdfOptions.width = '297mm';
      pdfOptions.height = '167mm';
    } else {
      // Portrait A4 — 210mm × 297mm
      pdfOptions.format = 'A4';
    }

    await page.pdf(pdfOptions);
    return outputPath;
  } finally {
    await page.close();
  }
}

/**
 * Gracefully close the shared browser instance.
 * Call on server shutdown to avoid orphaned Chromium processes.
 */
async function closeBrowser() {
  if (browserInstance && browserInstance.connected) {
    await browserInstance.close();
    browserInstance = null;
  }
}

module.exports = { htmlToPdf, closeBrowser };
