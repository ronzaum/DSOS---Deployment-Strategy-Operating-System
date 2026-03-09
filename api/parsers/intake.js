/**
 * Parser for DS-OS intake signals:
 * - data/signals/index.md  (running log of all processed signals)
 * - data/signals/patterns.md (cross-client patterns from push runs)
 */

const { parseTable, splitSections } = require('./utils');

/**
 * Parse data/signals/index.md into an array of signal rows.
 * Table columns: Date | Client | Input Type | Items | Covered | Gaps | Push Status | Signal File
 */
function parseSignalsIndex(content) {
  const rows = parseTable(content);

  return rows.map(row => ({
    date:       row.date       || '',
    client:     row.client     || '',
    inputType:  row.inputType  || '',
    items:      parseInt(row.items,   10) || 0,
    covered:    parseInt(row.covered, 10) || 0,
    gaps:       parseInt(row.gaps,    10) || 0,
    pushStatus: row.pushStatus || 'unpushed',
    signalFile: row.signalFile || '',
    pushed:     (row.pushStatus || '').startsWith('pushed'),
  }));
}

/**
 * Parse data/signals/patterns.md into an array of push entries.
 * Each entry is a ## {date} section with signals, patterns, and a coverage snapshot.
 */
function parsePatternsFile(content) {
  const sections = splitSections(content, 2);
  const entries = [];

  for (const [heading, body] of sections) {
    // Each push entry heading is the push date (YYYY-MM-DD)
    if (!/^\d{4}-\d{2}-\d{2}$/.test(heading.trim())) continue;

    const date = heading.trim();

    // Extract "Signals in this push:" line
    const signalsMatch = body.match(/\*\*Signals in this push:\*\*\s*(.+)/);
    const signals = signalsMatch ? signalsMatch[1].trim() : '';

    // Extract bullet patterns under "Patterns detected:"
    const patternsBlockMatch = body.match(/\*\*Patterns detected:\*\*\n((?:- .+\n?)+)/);
    const patterns = patternsBlockMatch
      ? patternsBlockMatch[1].trim().split('\n').map(l => l.replace(/^-\s*/, '').trim()).filter(Boolean)
      : [];

    // Extract coverage snapshot numbers
    const coverage = {
      alreadyCovered: extractCovNum(body, 'Already covered'),
      productGaps:    extractCovNum(body, 'Product gaps'),
      configFixes:    extractCovNum(body, 'Config fixes'),
      knowledgeGaps:  extractCovNum(body, 'Knowledge gaps'),
      outOfScope:     extractCovNum(body, 'Out of scope'),
    };

    entries.push({ date, signals, patterns, coverage });
  }

  // Return newest first
  return entries.sort((a, b) => b.date.localeCompare(a.date));
}

function extractCovNum(text, label) {
  const re = new RegExp(`${label}:\\s*(\\d+)`);
  const m = text.match(re);
  return m ? parseInt(m[1], 10) : 0;
}

/**
 * Build the full intake response served by /api/intake.
 */
function buildIntakeResponse(indexContent, patternsContent) {
  const signals = parseSignalsIndex(indexContent);
  const patterns = parsePatternsFile(patternsContent);

  const totalItems    = signals.reduce((s, r) => s + r.items,   0);
  const totalCovered  = signals.reduce((s, r) => s + r.covered, 0);
  const totalGaps     = signals.reduce((s, r) => s + r.gaps,    0);
  const unpushedCount = signals.filter(r => !r.pushed).length;

  return {
    stats: {
      totalSignals:   signals.length,
      unpushed:       unpushedCount,
      totalItems,
      totalCovered,
      totalGaps,
    },
    signals,
    patterns,
  };
}

module.exports = { buildIntakeResponse };
