/**
 * Parser for DS-OS client inputs:
 * - data/inputs/index.md            (master index of all received inputs)
 * - data/inputs/{client}/_summary.md (running summary per client)
 *
 * The inputs directory mirrors the same cache/reload architecture used by
 * signals/, clients/, and assets/. The parser is pure — no fs calls here;
 * callers are responsible for reading file content and passing paths.
 */

const fs   = require('fs');
const path = require('path');
const { parseTable } = require('./utils');

/**
 * Map of known client slugs → display names.
 * Matches the slugs used as subdirectory names under data/inputs/.
 */
const KNOWN_CLIENTS = {
  syska_hennessy: 'Syska Hennessy',
  gpd_group:      'GPD Group',
  auld_white:     'Auld & White',
  '4creeks':      '4Creeks',
  sjb:            'SJB',
};

/**
 * Parse data/inputs/index.md into an array of input rows.
 * Table columns: Date | Client | File | Type | People | Key Points
 *
 * @param {string} content - Raw markdown content of index.md
 * @returns {Array<{date, client, file, type, people, keyPoints}>}
 */
function parseInputsIndex(content) {
  const rows = parseTable(content);

  return rows.map(row => ({
    date:      row.date      || '',
    client:    row.client    || '',
    file:      row.file      || '',
    type:      row.type      || '',
    people:    row.people    || '',
    keyPoints: row.keyPoints || '',
  }));
}

/**
 * Return the full text of a _summary.md file.
 * No parsing — the frontend renders the raw summary as-is.
 *
 * @param {string} content - Raw markdown content of _summary.md
 * @returns {string}
 */
function parseClientSummary(content) {
  return (content || '').trim();
}

/**
 * Build the full inputs response for /api/inputs.
 * Reads index.md and all client _summary.md files from disk.
 *
 * @param {string} inputsDir - Absolute path to data/inputs/
 * @returns {{ index: Array, clients: Array<{slug, name, summary, inputCount}> }}
 */
function buildInputsResponse(inputsDir) {
  // --- Parse master index ---
  const indexPath = path.join(inputsDir, 'index.md');
  let index = [];
  if (fs.existsSync(indexPath)) {
    const content = fs.readFileSync(indexPath, 'utf-8');
    index = parseInputsIndex(content);
  }

  // --- Build per-client summary cards ---
  const clients = Object.entries(KNOWN_CLIENTS).map(([slug, name]) => {
    const clientDir = path.join(inputsDir, slug);
    const summaryPath = path.join(clientDir, '_summary.md');

    // Count all non-summary files in client dir (any type, including pdf/docx/txt)
    let inputCount = 0;
    if (fs.existsSync(clientDir)) {
      inputCount = fs.readdirSync(clientDir)
        .filter(f => f !== '_summary.md')
        .length;
    }

    // Read summary text (empty string if file not found yet)
    let summary = '';
    if (fs.existsSync(summaryPath)) {
      summary = parseClientSummary(fs.readFileSync(summaryPath, 'utf-8'));
    }

    return { slug, name, summary, inputCount };
  });

  return { index, clients };
}

/**
 * Build the per-client inputs response for /api/inputs/:client.
 * Called live from disk on each request — not from cache — so it always
 * reflects newly uploaded files without waiting for a cache reload.
 *
 * @param {string} clientSlug  - One of the KNOWN_CLIENTS slugs
 * @param {string} inputsDir   - Absolute path to data/inputs/
 * @returns {{ name, summary, inputs: Array<{date, file, type, people, keyPoints}> } | null}
 *          Returns null if the client directory does not exist.
 */
function buildClientInputsResponse(clientSlug, inputsDir) {
  const clientDir = path.join(inputsDir, clientSlug);
  if (!fs.existsSync(clientDir)) return null;

  const name = KNOWN_CLIENTS[clientSlug] || clientSlug;

  // --- Summary ---
  const summaryPath = path.join(clientDir, '_summary.md');
  const summary = fs.existsSync(summaryPath)
    ? parseClientSummary(fs.readFileSync(summaryPath, 'utf-8'))
    : '';

  // --- Filter index rows for this client ---
  // Read master index to get rich metadata (people, keyPoints) for each input.
  const indexPath = path.join(inputsDir, 'index.md');
  let allIndex = [];
  if (fs.existsSync(indexPath)) {
    allIndex = parseInputsIndex(fs.readFileSync(indexPath, 'utf-8'));
  }

  // Match by file: check that the index row's file is physically present in
  // the client dir. Fall back to matching by client name for robustness.
  const clientFiles = new Set(
    fs.readdirSync(clientDir).filter(f => f !== '_summary.md')
  );

  const inputs = allIndex
    .filter(row => {
      const basename = path.basename(row.file);
      return clientFiles.has(basename) || clientFiles.has(row.file);
    })
    .sort((a, b) => b.date.localeCompare(a.date));

  return { name, summary, inputs };
}

/**
 * List all translation files for a client, sorted newest-first.
 * Reads from data/inputs/{client}/translations/ on each call (live read, no cache).
 *
 * @param {string} clientSlug  - One of the KNOWN_CLIENTS slugs
 * @param {string} inputsDir   - Absolute path to data/inputs/
 * @returns {Array<{ filename: string, date: string, status: string }>}
 */
function listClientTranslations(clientSlug, inputsDir) {
  const translationsDir = path.join(inputsDir, clientSlug, 'translations');
  if (!fs.existsSync(translationsDir)) return [];

  const files = fs.readdirSync(translationsDir).filter(f => f.endsWith('.md'));

  return files
    .map(filename => {
      // Parse YYYY-MM-DD from the filename prefix (first 10 chars)
      const dateMatch = filename.match(/^(\d{4}-\d{2}-\d{2})/);
      const date = dateMatch ? dateMatch[1] : '';

      // Scan first 10 lines for Status: Draft or Status: Reviewed
      let status = 'Draft';
      try {
        const content = fs.readFileSync(path.join(translationsDir, filename), 'utf-8');
        const lines = content.split('\n').slice(0, 10);
        for (const line of lines) {
          const m = line.match(/^Status:\s*(Draft|Reviewed)/i);
          if (m) {
            status = m[1].charAt(0).toUpperCase() + m[1].slice(1).toLowerCase();
            break;
          }
        }
      } catch (_) {
        // Leave status as Draft on read error
      }

      return { filename, date, status };
    })
    .sort((a, b) => b.filename.localeCompare(a.filename)); // newest-first by timestamp prefix
}

/**
 * Read a single translation file's content.
 * Validates filename is a safe basename (no path separators, must end in .md).
 *
 * @param {string} clientSlug  - One of the KNOWN_CLIENTS slugs
 * @param {string} filename    - Basename only — e.g. "2026-01-14-120000-translation.md"
 * @param {string} inputsDir   - Absolute path to data/inputs/
 * @returns {string|null}      - File content string, or null if not found / invalid
 */
function readTranslation(clientSlug, filename, inputsDir) {
  // Safety: reject any filename containing path separators or not ending in .md
  if (!filename || filename.includes('/') || filename.includes('\\') || !filename.endsWith('.md')) {
    return null;
  }

  const filePath = path.join(inputsDir, clientSlug, 'translations', filename);
  if (!fs.existsSync(filePath)) return null;

  try {
    return fs.readFileSync(filePath, 'utf-8');
  } catch (_) {
    return null;
  }
}

/**
 * Parse the ## Items section of a translation file into typed item entries.
 * Translation files use **Feature** / **Bug** / **Question** as subsection
 * headers under ## Items, then `- ` bullet lines beneath each header.
 *
 * @param {string} content - Raw markdown content of a translation file
 * @returns {Array<{ type: string, text: string }>}
 */
function parseTranslationItems(content) {
  if (!content) return [];

  const lines = content.split('\n');
  const items = [];
  let inItemsSection = false;
  let currentType = null;

  for (const line of lines) {
    // Detect the ## Items section header
    if (/^##\s+Items\s*$/.test(line.trim())) {
      inItemsSection = true;
      continue;
    }

    // Stop at the next ## section (other than ## Items)
    if (inItemsSection && /^##\s+/.test(line)) {
      break;
    }

    if (!inItemsSection) continue;

    // Detect type header lines: **Feature**, **Bug**, **Question**
    const typeMatch = line.trim().match(/^\*\*(Feature|Bug|Question)\*\*\s*$/);
    if (typeMatch) {
      currentType = typeMatch[1];
      continue;
    }

    // Collect bullet lines under the current type
    if (currentType && line.trimStart().startsWith('- ')) {
      const text = line.trimStart().slice(2).trim();
      if (text) {
        items.push({ type: currentType, text });
      }
    }
  }

  return items;
}

/**
 * Parse the Source: field from the front-matter of a translation file.
 * Scans the first 15 lines for a line starting with `Source:` and returns
 * the comma-separated filenames as a trimmed string array.
 *
 * @param {string} content - Raw markdown content of a translation file
 * @returns {string[]}
 */
function parseTranslationSources(content) {
  if (!content) return [];

  const lines = content.split('\n').slice(0, 15);

  for (const line of lines) {
    if (line.startsWith('Source:')) {
      const raw = line.slice('Source:'.length).trim();
      if (!raw) return [];
      return raw.split(',').map(f => f.trim()).filter(Boolean);
    }
  }

  return [];
}

/**
 * Parse a single brief item markdown file into a structured object.
 * Scans the first 20 lines for front-matter fields, then extracts the
 * ## Description and ## Ron's Notes section bodies.
 *
 * @param {string} content - Raw markdown content of a brief item file
 * @returns {{
 *   title: string, type: string, status: string,
 *   clients: string[], sources: string[],
 *   created: string, linearId: string, linearUrl: string,
 *   description: string, ronsNotes: string
 * }}
 */
function parseBriefItem(content) {
  if (!content) {
    return { title: '', type: '', status: '', clients: [], sources: [], created: '', linearId: '', linearUrl: '', description: '', ronsNotes: '' };
  }

  const lines = content.split('\n');

  // --- Front-matter fields (first 20 lines) ---
  let title = '';
  let type = '';
  let status = '';
  let clients = [];
  let sources = [];
  let created = '';
  let linearId = '';
  let linearUrl = '';

  for (const line of lines.slice(0, 20)) {
    if (line.startsWith('# ') && !title) {
      title = line.slice(2).trim();
    } else if (line.startsWith('Type:')) {
      type = line.slice('Type:'.length).trim();
    } else if (line.startsWith('Status:')) {
      status = line.slice('Status:'.length).trim();
    } else if (line.startsWith('Clients:')) {
      const raw = line.slice('Clients:'.length).trim();
      clients = raw ? raw.split(',').map(c => c.trim()).filter(Boolean) : [];
    } else if (line.startsWith('Sources:')) {
      const raw = line.slice('Sources:'.length).trim();
      sources = raw ? raw.split(',').map(s => s.trim()).filter(Boolean) : [];
    } else if (line.startsWith('Created:')) {
      created = line.slice('Created:'.length).trim();
    } else if (line.startsWith('LinearId:')) {
      linearId = line.slice('LinearId:'.length).trim();
    } else if (line.startsWith('LinearUrl:')) {
      linearUrl = line.slice('LinearUrl:'.length).trim();
    }
  }

  // --- Extract section body between two ## headings ---
  // Collects lines from the line after the target heading until the next ## heading.
  function extractSection(sectionName) {
    const heading = `## ${sectionName}`;
    let inSection = false;
    const sectionLines = [];

    for (const line of lines) {
      if (line.trim() === heading) {
        inSection = true;
        continue;
      }
      if (inSection && line.startsWith('## ')) {
        break;
      }
      if (inSection) {
        sectionLines.push(line);
      }
    }

    return sectionLines.join('\n').trim();
  }

  const description = extractSection('Description');
  const ronsNotes   = extractSection("Ron's Notes");

  return { title, type, status, clients, sources, created, linearId, linearUrl, description, ronsNotes };
}

/**
 * List all brief item files in briefDir, parse each, and return a sorted array.
 * Sorted ascending by filename (001- before 002- etc.).
 *
 * @param {string} briefDir - Absolute path to data/inputs/brief/
 * @returns {Array<{ id: string, filename: string, title: string, type: string, status: string, clients: string[], sources: string[], created: string, linearId: string, linearUrl: string, description: string, ronsNotes: string }>}
 */
function listBriefItems(briefDir) {
  if (!fs.existsSync(briefDir)) return [];

  const files = fs.readdirSync(briefDir)
    .filter(f => f.endsWith('.md'))
    .sort(); // ascending by filename (001- < 002- < ...)

  return files.map(filename => {
    const id = filename.replace(/\.md$/, '');
    const content = fs.readFileSync(path.join(briefDir, filename), 'utf-8');
    const parsed  = parseBriefItem(content);
    return { id, filename, ...parsed };
  });
}

/**
 * List all analysis (signal) files for a client, sorted newest-first.
 * Reads from data/inputs/{client}/signals/ on each call (live read, no cache).
 *
 * @param {string} clientSlug  - One of the KNOWN_CLIENTS slugs
 * @param {string} inputsDir   - Absolute path to data/inputs/
 * @returns {Array<{ filename: string, date: string, status: string }>}
 */
function listClientAnalyses(clientSlug, inputsDir) {
  const signalsDir = path.join(inputsDir, clientSlug, 'signals');
  if (!fs.existsSync(signalsDir)) return [];

  const files = fs.readdirSync(signalsDir).filter(f => f.endsWith('.md'));

  return files
    .map(filename => {
      // Parse YYYY-MM-DD from filename prefix (first 10 chars)
      const dateMatch = filename.match(/^(\d{4}-\d{2}-\d{2})/);
      const date = dateMatch ? dateMatch[1] : '';

      return { filename, date, status: 'Complete' };
    })
    .sort((a, b) => b.filename.localeCompare(a.filename)); // newest-first by timestamp prefix
}

/**
 * Read a single analysis file's content.
 * Validates filename is a safe basename (no path separators, must end in .md).
 * Mirrors readTranslation exactly.
 *
 * @param {string} clientSlug  - One of the KNOWN_CLIENTS slugs
 * @param {string} filename    - Basename only — e.g. "2026-03-09-120000-analysis.md"
 * @param {string} inputsDir   - Absolute path to data/inputs/
 * @returns {string|null}      - File content string, or null if not found / invalid
 */
function readAnalysis(clientSlug, filename, inputsDir) {
  // Safety: reject any filename containing path separators or not ending in .md
  if (!filename || filename.includes('/') || filename.includes('\\') || !filename.endsWith('.md')) {
    return null;
  }

  const filePath = path.join(inputsDir, clientSlug, 'signals', filename);
  if (!fs.existsSync(filePath)) return null;

  try {
    return fs.readFileSync(filePath, 'utf-8');
  } catch (_) {
    return null;
  }
}

/**
 * Parse the ## Items section of an analysis file into typed item entries.
 * Each item is a ### Item N: {title} block containing:
 *   **Tags:** `disciplineTag` + `intentTag` + `actionTag`
 *   **In practice:** ...
 *   **Code / standard:** ...
 *   **Typical failure mode:** ...
 *   **Product coverage:** ...
 *
 * @param {string} content - Raw markdown content of an analysis file
 * @returns {Array<{
 *   title: string,
 *   disciplineTag: string,
 *   intentTag: string,
 *   actionTag: string,
 *   inPractice: string,
 *   codeStandard: string,
 *   failureMode: string,
 *   productCoverage: string
 * }>}
 */
function parseAnalysisItems(content) {
  if (!content) return [];

  const lines = content.split('\n');
  const items = [];
  let inItemsSection = false;

  // Current item being built
  let current = null;
  let currentField = null; // which multi-line field we're accumulating

  const saveCurrentItem = () => {
    if (current && current.title) {
      // Trim all accumulated field strings
      current.inPractice     = (current.inPractice     || '').trim();
      current.codeStandard   = (current.codeStandard   || '').trim();
      current.failureMode    = (current.failureMode     || '').trim();
      current.productCoverage = (current.productCoverage || '').trim();
      items.push(current);
    }
  };

  for (const line of lines) {
    // Detect ## Items section
    if (/^##\s+Items\s*$/.test(line.trim())) {
      inItemsSection = true;
      continue;
    }

    // Stop at the next top-level ## section (other than ## Items)
    if (inItemsSection && /^##\s+/.test(line) && !/^##\s+Items\s*$/.test(line.trim())) {
      break;
    }

    if (!inItemsSection) continue;

    // ### Item N: title
    const itemHeaderMatch = line.match(/^###\s+Item\s+\d+:\s+(.+)$/);
    if (itemHeaderMatch) {
      saveCurrentItem();
      current = {
        title:           itemHeaderMatch[1].trim(),
        disciplineTag:   '',
        intentTag:       '',
        actionTag:       '',
        inPractice:      '',
        codeStandard:    '',
        failureMode:     '',
        productCoverage: '',
      };
      currentField = null;
      continue;
    }

    if (!current) continue;

    // **Tags:** `discipline` + `intent` + `action`
    const tagsMatch = line.match(/^\*\*Tags:\*\*\s*(.+)$/);
    if (tagsMatch) {
      // Extract backtick-delimited tags: `tag1` + `tag2` + `tag3`
      const tagValues = [...tagsMatch[1].matchAll(/`([^`]+)`/g)].map(m => m[1]);
      current.disciplineTag   = tagValues[0] || '';
      current.intentTag       = tagValues[1] || '';
      current.actionTag       = tagValues[2] || '';
      currentField = null;
      continue;
    }

    // **In practice:** — first line sets field, subsequent non-field lines append
    if (line.startsWith('**In practice:**')) {
      current.inPractice = line.replace(/^\*\*In practice:\*\*\s*/, '');
      currentField = 'inPractice';
      continue;
    }

    // **Code / standard:**
    if (line.startsWith('**Code / standard:**')) {
      current.codeStandard = line.replace(/^\*\*Code \/ standard:\*\*\s*/, '');
      currentField = 'codeStandard';
      continue;
    }

    // **Typical failure mode:**
    if (line.startsWith('**Typical failure mode:**')) {
      current.failureMode = line.replace(/^\*\*Typical failure mode:\*\*\s*/, '');
      currentField = 'failureMode';
      continue;
    }

    // **Product coverage:**
    if (line.startsWith('**Product coverage:**')) {
      current.productCoverage = line.replace(/^\*\*Product coverage:\*\*\s*/, '');
      currentField = 'productCoverage';
      continue;
    }

    // --- separator or blank line — clear the multi-line field accumulator
    if (line.trim() === '---' || line.trim() === '') {
      currentField = null;
      continue;
    }

    // Any other ### or ## header that's NOT an Item header — end current field accumulation
    if (line.startsWith('#')) {
      currentField = null;
      continue;
    }
  }

  // Don't forget the last item
  saveCurrentItem();

  return items;
}

/**
 * Parse the ## Summary section of an analysis file.
 * Expects bullet lines in the format produced by the analysis generator:
 *   - **Items parsed:** N
 *   - **Already covered by product:** N
 *   - **Gaps identified:** N
 *   - **Config fixes:** N
 *
 * @param {string} content - Raw markdown content of an analysis file
 * @returns {{ itemCount: number, alreadyCovered: number, productGap: number, configFix: number }}
 */
function parseAnalysisSummary(content) {
  const result = { itemCount: 0, alreadyCovered: 0, productGap: 0, configFix: 0 };
  if (!content) return result;

  const lines = content.split('\n');
  let inSummary = false;

  for (const line of lines) {
    if (/^##\s+Summary\s*$/.test(line.trim())) {
      inSummary = true;
      continue;
    }
    // Stop at the next ## section
    if (inSummary && /^##\s+/.test(line)) break;
    if (!inSummary) continue;

    // Match: - **Label:** N  (extract the integer)
    const m = line.match(/^\s*-\s+\*\*(.+?):\*\*\s+(\d+)/);
    if (!m) continue;

    const label = m[1].toLowerCase();
    const value = parseInt(m[2], 10);

    if (label.includes('items parsed'))          result.itemCount      = value;
    if (label.includes('already covered'))        result.alreadyCovered = value;
    if (label.includes('gaps identified'))        result.productGap     = value;
    if (label.includes('config fix'))             result.configFix      = value;
  }

  return result;
}

module.exports = {
  parseInputsIndex,
  parseClientSummary,
  buildInputsResponse,
  buildClientInputsResponse,
  listClientTranslations,
  readTranslation,
  parseTranslationItems,
  parseTranslationSources,
  parseBriefItem,
  listBriefItems,
  listClientAnalyses,
  readAnalysis,
  parseAnalysisItems,
  parseAnalysisSummary,
  KNOWN_CLIENTS,
};
