/**
 * registry.js — Asset registry CRUD helpers
 *
 * All generated assets are tracked in data/asset-registry.json.
 * Each entry stores metadata (type, client, status, file paths, feedback)
 * so the API and frontend can list, filter, and manage assets without
 * scanning the filesystem.
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const REGISTRY_PATH = path.resolve(__dirname, '..', '..', 'data', 'asset-registry.json');

/**
 * Load the full registry from disk.
 * Returns an empty array if the file doesn't exist or is malformed.
 */
function loadRegistry() {
  try {
    const raw = fs.readFileSync(REGISTRY_PATH, 'utf-8');
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

/**
 * Save the full registry array to disk.
 * @param {Array} entries - complete registry array
 */
function saveRegistry(entries) {
  fs.writeFileSync(REGISTRY_PATH, JSON.stringify(entries, null, 2) + '\n', 'utf-8');
}

/**
 * Add a new entry to the registry. Generates a unique ID.
 * @param {Object} entry - partial entry (type, clientSlug, featureId, format, status, htmlPath, notes, etc.)
 * @returns {Object} the full entry with id and createdAt
 */
function addEntry(entry) {
  const entries = loadRegistry();
  const full = {
    id: entry.id || crypto.randomUUID(),
    type: entry.type,
    clientSlug: entry.clientSlug || null,
    featureId: entry.featureId || null,
    timeWindow: entry.timeWindow || null,
    style: entry.style || null,
    format: entry.format || 'portrait',
    colorMode: entry.colorMode || null,
    density: entry.density || null,
    status: entry.status || 'draft',
    htmlPath: entry.htmlPath || null,
    pdfPath: entry.pdfPath || null,
    createdAt: new Date().toISOString(),
    feedback: entry.feedback || [],
    notes: entry.notes || null,
  };
  entries.push(full);
  saveRegistry(entries);
  return full;
}

/**
 * Update fields on an existing entry by ID.
 * @param {string} id - entry ID
 * @param {Object} updates - partial object with fields to overwrite
 * @returns {Object|null} the updated entry, or null if not found
 */
function updateEntry(id, updates) {
  const entries = loadRegistry();
  const idx = entries.findIndex(e => e.id === id);
  if (idx === -1) return null;
  entries[idx] = { ...entries[idx], ...updates };
  saveRegistry(entries);
  return entries[idx];
}

/**
 * Get a single entry by ID.
 * @param {string} id
 * @returns {Object|null}
 */
function getEntry(id) {
  return loadRegistry().find(e => e.id === id) || null;
}

/**
 * List entries, optionally filtered.
 * @param {Object} [filter] - optional { type, clientSlug, status }
 * @returns {Array} matching entries, newest first
 */
function listEntries(filter = {}) {
  let entries = loadRegistry();
  if (filter.type) entries = entries.filter(e => e.type === filter.type);
  if (filter.clientSlug) entries = entries.filter(e => e.clientSlug === filter.clientSlug);
  if (filter.status) entries = entries.filter(e => e.status === filter.status);
  // Newest first
  return entries.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

/**
 * Remove an entry by ID.
 * @param {string} id
 * @returns {Object|null} the removed entry, or null if not found
 */
function removeEntry(id) {
  const entries = loadRegistry();
  const idx = entries.findIndex(e => e.id === id);
  if (idx === -1) return null;
  const [removed] = entries.splice(idx, 1);
  saveRegistry(entries);
  return removed;
}

module.exports = { loadRegistry, saveRegistry, addEntry, updateEntry, getEntry, listEntries, removeEntry };
