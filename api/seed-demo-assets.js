/**
 * seed-demo-assets.js — Generate 5 demo assets and approve to final PDF
 *
 * Run: cd api && node seed-demo-assets.js
 *
 * Generates:
 *   1. Client Kickoff Deck — Syska Hennessy
 *   2. Client Kickoff Deck — GPD Group
 *   3. Feature Walkthrough — 2D Drawing Checks
 *   4. Feature Walkthrough — Specs Sync
 *   5. Progress Report — Syska Hennessy
 *
 * Each asset is generated as HTML draft, then approved to PDF.
 * Results appear in the Asset Library on first load.
 */

const fs = require('fs');
const path = require('path');

// --- Load data cache (mirrors server.js loadAllData) ---
const { parseClientFile } = require('./parsers/client');
const { getKickoffDeckData, getProgressReportData, getFeatureWalkthroughData } = require('./generators/data-providers');
const { buildKickoffDeck } = require('./generators/templates/kickoff-deck');
const { buildProgressReport } = require('./generators/templates/progress-report');
const { buildFeatureWalkthrough } = require('./generators/templates/feature-walkthrough');
const { composeAssetHtml } = require('./generators/compose');
const { addEntry, updateEntry, loadRegistry, saveRegistry } = require('./generators/registry');
const { htmlToPdf, closeBrowser } = require('./generators/pdf-puppeteer');

const DATA_DIR = path.resolve(__dirname, '..', 'data');
const GENERATED_DIR = path.resolve(__dirname, '..', 'generated', 'assets');

function readFile(filePath) {
  try { return fs.readFileSync(filePath, 'utf-8'); } catch { return null; }
}

function buildCache() {
  const cache = { clients: new Map() };

  // Load clients
  const clientsDir = path.join(DATA_DIR, 'clients');
  const files = fs.readdirSync(clientsDir).filter(f => f.endsWith('.md'));
  for (const file of files) {
    const content = readFile(path.join(clientsDir, file));
    if (content) {
      const parsed = parseClientFile(content, file);
      cache.clients.set(parsed.slug, parsed);
    }
  }
  console.log(`Loaded ${cache.clients.size} clients`);
  return cache;
}

// --- Asset definitions ---
// Default visual mode: black background, light density (ITAMA-style split layouts)
// Override per asset with colorMode/density keys
const DEFAULT_VISUAL = { colorMode: 'black', density: 'light' };

const DEMO_ASSETS = [
  { type: 'kickoff-deck', clientSlug: 'syska_hennessy_group', label: 'Kickoff Deck — Syska Hennessy' },
  { type: 'kickoff-deck', clientSlug: 'gpd_group', label: 'Kickoff Deck — GPD Group' },
  { type: 'feature-walkthrough', featureId: '2d-drawing-checks', label: 'Feature Walkthrough — 2D Drawing Checks' },
  { type: 'feature-walkthrough', featureId: 'specs-sync', label: 'Feature Walkthrough — Specs Sync' },
  { type: 'progress-report', clientSlug: 'syska_hennessy_group', label: 'Progress Report — Syska Hennessy' },
];

function generateAsset(asset, cache) {
  const { type, clientSlug, featureId } = asset;
  // Merge per-asset overrides with defaults
  const opts = { ...DEFAULT_VISUAL, ...(asset.colorMode && { colorMode: asset.colorMode }), ...(asset.density && { density: asset.density }) };
  let data, config;

  switch (type) {
    case 'kickoff-deck':
      data = getKickoffDeckData(clientSlug, cache);
      config = buildKickoffDeck(data, null, opts);
      break;
    case 'progress-report':
      data = getProgressReportData(clientSlug, 'last-2-weeks', cache);
      config = buildProgressReport(data, null, null, opts);
      break;
    case 'feature-walkthrough':
      data = getFeatureWalkthroughData(featureId, null, cache);
      config = buildFeatureWalkthrough(data, null, opts);
      break;
    default:
      throw new Error(`Unknown type: ${type}`);
  }

  return { config, htmlString: composeAssetHtml(config), format: config.format || 'portrait' };
}

async function main() {
  console.log('=== DS-OS Demo Asset Seed ===\n');

  // Clear existing registry for clean seed
  saveRegistry([]);
  // Clear generated assets
  if (fs.existsSync(GENERATED_DIR)) {
    for (const f of fs.readdirSync(GENERATED_DIR)) {
      fs.unlinkSync(path.join(GENERATED_DIR, f));
    }
  }
  fs.mkdirSync(GENERATED_DIR, { recursive: true });

  const cache = buildCache();
  const results = [];

  for (const asset of DEMO_ASSETS) {
    console.log(`\nGenerating: ${asset.label}`);

    // Generate HTML
    const { htmlString, format } = generateAsset(asset, cache);
    const entry = addEntry({
      type: asset.type,
      clientSlug: asset.clientSlug || null,
      featureId: asset.featureId || null,
      format,
      status: 'draft',
    });

    const htmlPath = `generated/assets/${entry.id}.html`;
    fs.writeFileSync(path.resolve(__dirname, '..', htmlPath), htmlString, 'utf-8');
    updateEntry(entry.id, { htmlPath });
    console.log(`  ✓ HTML draft written (${(htmlString.length / 1024).toFixed(1)}KB)`);

    // Approve → PDF
    const pdfPath = `generated/assets/${entry.id}.pdf`;
    const pdfAbsPath = path.resolve(__dirname, '..', pdfPath);
    await htmlToPdf(htmlString, pdfAbsPath, format);
    updateEntry(entry.id, { status: 'final', pdfPath });
    console.log(`  ✓ PDF approved`);

    results.push({ label: asset.label, id: entry.id, format });
  }

  await closeBrowser();

  console.log('\n=== Done ===');
  console.log(`${results.length} assets generated and approved to final PDF.`);
  console.log('Registry:', path.resolve(DATA_DIR, 'asset-registry.json'));
  console.log('Files:', GENERATED_DIR);
  for (const r of results) {
    console.log(`  ${r.label} [${r.format}] → ${r.id}`);
  }
}

main().catch(err => {
  console.error('Seed failed:', err);
  process.exit(1);
});
