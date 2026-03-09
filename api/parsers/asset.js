/**
 * Parser for DS-OS asset definition files.
 * Three asset types:
 * - Feature Briefs (data/assets/feature_briefs/*.md) — per-feature specs in 3 output types
 * - Client Presentations (data/assets/client_presentations/*.md) — per-client decks
 * - Product Demos (data/assets/product_demos/*.md) — overall product demo specs
 *
 * Each asset supports three output types: sales-facing, internal spec, deployment guide.
 */

const fs = require('fs');
const path = require('path');
const {
  splitSections,
  parseKeyValueBullets,
  parseTable,
  toSlug,
  extractTitle,
} = require('./utils');

// ---------------------------------------------------------------------------
// Asset directory scanner
// ---------------------------------------------------------------------------

/**
 * Scan the data/assets/ directory tree and parse all asset files.
 * @param {string} assetsDir - Path to data/assets/
 * @returns {Map<string, Object>} Map of slug → parsed asset
 */
function loadAllAssets(assetsDir) {
  const assets = new Map();

  const categories = [
    { dir: 'feature_briefs', type: 'feature_brief' },
    { dir: 'client_presentations', type: 'client_presentation' },
    { dir: 'product_demos', type: 'product_demo' },
  ];

  for (const { dir, type } of categories) {
    const categoryDir = path.join(assetsDir, dir);
    if (!fs.existsSync(categoryDir)) continue;

    const files = fs.readdirSync(categoryDir).filter(f => f.endsWith('.md'));
    for (const file of files) {
      const content = fs.readFileSync(path.join(categoryDir, file), 'utf-8');
      const parsed = parseAssetFile(content, file, type);
      if (parsed) {
        assets.set(parsed.slug, parsed);
      }
    }
  }

  return assets;
}

/**
 * Parse a single asset markdown file into structured JSON.
 * @param {string} content - Raw markdown content
 * @param {string} filename - Filename (used for slug fallback)
 * @param {string} assetType - 'feature_brief' | 'client_presentation' | 'product_demo'
 * @returns {Object} Parsed asset
 */
function parseAssetFile(content, filename, assetType) {
  const title = extractTitle(content) || filename.replace('.md', '');
  const slug = toSlug(title);

  // Extract metadata from header comments
  const lastUpdatedMatch = content.match(/# Last Updated:\s*(.+)/);
  const lastUpdated = lastUpdatedMatch ? lastUpdatedMatch[1].trim() : null;

  const sections = splitSections(content, 2);

  // Common: overview / metadata section
  const overviewKey = [...sections.keys()].find(k =>
    k.toLowerCase().includes('overview') || k.toLowerCase().includes('metadata')
  );
  const overview = overviewKey ? parseKeyValueBullets(sections.get(overviewKey)) : {};

  // Parse the three output type sections
  const salesContent = parseOutputTypeSection(sections, 'Sales');
  const internalContent = parseOutputTypeSection(sections, 'Internal');
  const deploymentContent = parseOutputTypeSection(sections, 'Deployment');

  return {
    slug,
    title: title.replace(/^(Feature Brief|Client Presentation|Product Demo):\s*/i, ''),
    fullTitle: title,
    assetType,
    lastUpdated,
    overview,
    outputTypes: {
      sales: salesContent,
      internal: internalContent,
      deployment: deploymentContent,
    },
  };
}

/**
 * Parse an output type section (Sales-Facing, Internal, Deployment).
 * Looks for H2 sections containing the keyword.
 */
function parseOutputTypeSection(sections, keyword) {
  const key = [...sections.keys()].find(k =>
    k.toLowerCase().includes(keyword.toLowerCase())
  );
  if (!key) return null;

  const body = sections.get(key);
  const subsections = splitSections(body, 3);
  const result = { sectionName: key, blocks: [] };

  for (const [heading, subBody] of subsections) {
    const block = { heading };

    // Try table first
    const table = parseTable(subBody);
    if (table.length > 0) {
      block.type = 'table';
      block.data = table;
      result.blocks.push(block);
      continue;
    }

    // Try key-value bullets
    const kvBullets = parseKeyValueBullets(subBody);
    if (Object.keys(kvBullets).length > 0) {
      block.type = 'kv';
      block.data = kvBullets;
      result.blocks.push(block);
      continue;
    }

    // Try numbered list (for steps, benefits, etc.)
    const numbered = parseNumberedList(subBody);
    if (numbered.length > 0) {
      block.type = 'numbered';
      block.data = numbered;
      result.blocks.push(block);
      continue;
    }

    // Try bullet list
    const bullets = subBody
      .split('\n')
      .filter(line => line.trim().startsWith('- '))
      .map(line => line.trim().replace(/^-\s+/, ''));
    if (bullets.length > 0) {
      block.type = 'bullets';
      block.data = bullets;
      result.blocks.push(block);
      continue;
    }

    // Fallback: prose
    block.type = 'prose';
    block.data = subBody.trim();
    result.blocks.push(block);
  }

  // If no subsections found, capture the body as a single block
  if (result.blocks.length === 0 && body.trim()) {
    result.blocks.push({ heading: key, type: 'prose', data: body.trim() });
  }

  return result;
}

/**
 * Parse a numbered list (1. **Bold:** text or 1. text).
 */
function parseNumberedList(content) {
  const items = [];
  const regex = /^\d+\.\s+(?:\*\*([^*]+)\*\*[:\s]*)?(.+)$/gm;
  let match;
  while ((match = regex.exec(content)) !== null) {
    items.push({
      label: match[1] ? match[1].trim() : '',
      text: match[2].trim(),
    });
  }
  return items;
}

/**
 * Build the asset list response (summary for each asset).
 * @param {Map<string, Object>} assets - Map of slug → parsed asset
 * @returns {Array} Asset summaries
 */
function buildAssetList(assets) {
  const list = [];
  for (const [slug, asset] of assets) {
    list.push({
      slug,
      title: asset.title,
      assetType: asset.assetType,
      lastUpdated: asset.lastUpdated,
      hasOutputTypes: {
        sales: !!asset.outputTypes.sales,
        internal: !!asset.outputTypes.internal,
        deployment: !!asset.outputTypes.deployment,
      },
      overview: asset.overview,
    });
  }

  // Sort by type then title
  const typeOrder = { feature_brief: 0, client_presentation: 1, product_demo: 2 };
  list.sort((a, b) => {
    const typeDiff = (typeOrder[a.assetType] || 99) - (typeOrder[b.assetType] || 99);
    if (typeDiff !== 0) return typeDiff;
    return a.title.localeCompare(b.title);
  });

  return list;
}

module.exports = {
  loadAllAssets,
  parseAssetFile,
  buildAssetList,
};
