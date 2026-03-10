/**
 * Structured AI DS-OS API Server
 * Reads /data/ markdown files, parses into JSON, serves over HTTP.
 * Watches for file changes and auto-refreshes cache.
 *
 * Dev:  cd api && npm run dev  (node --watch — auto-restarts on any file change)
 * Prod: npm start              (node server.js — static, no watch)
 * Runs on port 3001 by default. Never use `node server.js` in dev — stale process.
 */

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const chokidar = require('chokidar');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const { parseClientFile, buildClientSummary } = require('./parsers/client');
const { buildPlaybookResponse } = require('./parsers/playbook');
const { buildSystemResponse } = require('./parsers/system');
const { buildKnowledgeResponse } = require('./parsers/knowledge');
const { computeRevenueAtRisk, computePendingAdoption, buildPriorityQueue, computeTotalContractValue, computeFeatureAdoptionRates } = require('./parsers/commercial');

const { addEntry, updateEntry, getEntry, listEntries, removeEntry } = require('./generators/registry');
const { getKickoffDeckData, getProgressReportData, getFeatureWalkthroughData, getInvestorUpdateData, getWeeklyBriefData } = require('./generators/data-providers');
const { buildKickoffDeck } = require('./generators/templates/kickoff-deck');
const { buildProgressReport } = require('./generators/templates/progress-report');
const { buildFeatureWalkthrough } = require('./generators/templates/feature-walkthrough');
const { buildInvestorUpdate } = require('./generators/templates/investor-update');
const { buildWeeklyBrief } = require('./generators/templates/weekly-brief');
const { deriveFeedbackDirectives } = require('./generators/feedback-directives');
const { composeAssetHtml } = require('./generators/compose');
const { htmlToPdf } = require('./generators/pdf-puppeteer');
const logger = require('./lib/logger');
const { buildIntakeResponse } = require('./parsers/intake');
const { buildInputsResponse, buildClientInputsResponse, listClientTranslations, readTranslation, parseTranslationItems, parseTranslationSources, parseBriefItem, listBriefItems, listClientAnalyses, readAnalysis, parseAnalysisItems, parseAnalysisSummary, KNOWN_CLIENTS } = require('./parsers/inputs');
const { buildDeploymentsResponse } = require('./parsers/deployments');
const Anthropic = require('@anthropic-ai/sdk');
const multer = require('multer');
const rateLimit = require('express-rate-limit');

// --- Security layer ---
const { validRoles } = require('./config/roles');
const { authMiddleware, generateToken, generatePreviewToken } = require('./middleware/auth');
const { rbacMiddleware, filterClientFields } = require('./middleware/rbac');
const { auditMiddleware, readAuditLog } = require('./middleware/audit');
const { buildRedactionMap, redact } = require('./middleware/redact');

const app = express();
const PORT = process.env.PORT || 3001;
const DATA_DIR   = path.resolve(__dirname, '..', 'data');
const INPUTS_DIR = path.join(DATA_DIR, 'inputs');
const BRIEF_DIR  = path.join(INPUTS_DIR, 'brief');

// --- Path traversal prevention helpers ---
/** Returns true if `id` contains only alphanumeric chars, hyphens, and underscores. */
function isSafeId(id) { return /^[a-zA-Z0-9_-]+$/.test(id); }
/** Returns true if `name` is a safe filename (no path separators, no `..`). */
function isSafeFilename(name) { return /^[a-zA-Z0-9_.-]+$/.test(name) && !name.includes('..'); }

// --- Anthropic client (used by translation routes only) ---
const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY, timeout: 30_000 });

/**
 * Generate a structured translation document from one or more raw input files.
 * Calls claude-sonnet-4-6 with a product-expert system prompt.
 *
 * @param {string}   clientName      - Display name of the client (e.g. "Syska Hennessy")
 * @param {string[]} sourceFilenames - Original filenames that were translated
 * @param {string[]} sourceContents  - File contents in the same order as filenames
 * @returns {Promise<string>}         - Generated markdown document
 */
async function generateTranslation(clientName, sourceFilenames, sourceContents) {
  const today = new Date().toISOString().split('T')[0];

  // Build a clearly delimited user prompt from all source files
  const sourceSections = sourceFilenames
    .map((name, i) => `--- ${name} ---\n${sourceContents[i]}`)
    .join('\n\n');

  const userPrompt = `You are translating the following raw client input(s) for ${clientName}.

${sourceSections}

Produce a single translation document with EXACTLY this structure (do not add or remove sections):

# ${clientName} — ${today}

Source: ${sourceFilenames.join(', ')}
Status: Draft

## Summary

[2–4 sentence summary of what these documents contain and what they mean for the product team]

## Items

[For each actionable item from the source, categorise as Feature, Bug, or Question and write a clear, single-sentence description. Group by category. Format as bold category headers followed by bullet points.]

## Ron's Notes

_Add your interpretation here._`;

  const message = await anthropic.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 1024,
    system: 'You are a product expert translating raw client feedback into structured product documentation for an engineering software team. Write in the active voice. Be concise and actionable. Write as if you are an experienced product manager, not someone summarising a meeting.',
    messages: [{ role: 'user', content: userPrompt }],
  });

  return message.content[0].text;
}

/**
 * Polish an existing translation document — rewrite for clarity and conciseness
 * without changing the document structure or section headings.
 *
 * @param {string} existingContent - Current markdown content of the translation
 * @returns {Promise<string>}       - Polished markdown content
 */
async function polishTranslation(existingContent) {
  const message = await anthropic.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 1024,
    system: 'You are a product expert. Rewrite the following translation document to be crisper, more actionable, and clearer for a technical and product audience. Keep the exact same markdown structure and section headings. Do not add new sections.',
    messages: [{ role: 'user', content: existingContent }],
  });

  return message.content[0].text;
}

/**
 * Generate a full AEC analysis document from one or more raw input files.
 * Reads all four knowledge base files from data/knowledge/ and injects them
 * into the prompt as context. Calls claude-sonnet-4-6 with an AEC-expert
 * system prompt. Outputs intake-style markdown:
 *   # {Client} — Analysis — {date}
 *   Source: filename1.md, ...
 *   ## Summary
 *   ## Items
 *     ### Item N: {title}
 *     **Tags:** `discipline` + `intent` + `action`
 *     **In practice:** ...
 *     **Code / standard:** ...
 *     **Typical failure mode:** ...
 *     **Product coverage:** ...
 *
 * @param {string}   clientName      - Display name of the client
 * @param {string[]} sourceFilenames - Basenames of source files
 * @param {string[]} sourceContents  - File contents in the same order
 * @returns {Promise<string>}         - Generated markdown document
 */
async function generateAnalysis(clientName, sourceFilenames, sourceContents) {
  const today = new Date().toISOString().split('T')[0];
  const knowledgeDir = path.join(DATA_DIR, 'knowledge');

  // Load all four knowledge base files for context
  const knowledgeFiles = [
    'structured_product.md',
    'building_codes.md',
    'qaqc_workflows.md',
    'aec_domain.md',
  ];
  const knowledgeSections = knowledgeFiles
    .map(f => {
      try { return `--- Knowledge: ${f} ---\n${fs.readFileSync(path.join(knowledgeDir, f), 'utf-8')}`; }
      catch (_) { return null; }
    })
    .filter(Boolean)
    .join('\n\n');

  // Build user prompt with all source files clearly delimited
  const sourceSections = sourceFilenames
    .map((name, i) => `--- Source File: ${name} ---\n${sourceContents[i]}`)
    .join('\n\n');

  const userPrompt = `You are performing a deep AEC deployment analysis for ${clientName} on the following client input files.

${sourceSections}

Use the knowledge base below to determine product coverage for each item.

${knowledgeSections}

Produce a single analysis document with EXACTLY this structure. Do not add or remove sections or fields.

# ${clientName} — Analysis — ${today}

Source: ${sourceFilenames.join(', ')}

## Summary
- **Items parsed:** [total count of items]
- **Already covered by product:** [count with already-covered action tag]
- **Gaps identified:** [count with product-gap action tag]
- **Config fixes:** [count with config-fix action tag]

---

## Items

[For each distinct requirement, compliance check, or workflow item found in the source files, produce one entry in this exact format:]

### Item N: [Concise title describing the check]

**Tags:** \`[discipline tag]\` + \`[intent tag]\` + \`[action tag]\`

[discipline tag must be one of: MEP, coordination, fire-life-safety, civil, general, structural]
[intent tag must be one of: pain-point, workflow-gap, feature-request]
[action tag must be one of: already-covered, product-gap, config-fix, out-of-scope]

**In practice:** [1–3 sentences explaining what this check means in the real AEC workflow — what goes wrong, who is responsible, what the field consequence is]
**Code / standard:** [Relevant code articles, standards, or editions. If none, state: No specific code — this is a coordination/QA check.]
**Typical failure mode:** [Concrete failure scenario with cost estimate in dollars or time]
**Product coverage:** [One of: SUPPORTED / PARTIALLY SUPPORTED / NOT SUPPORTED / UNKNOWN / OUT OF SCOPE — followed by 1–2 sentences explaining why, referencing the knowledge base]

---`;

  const message = await anthropic.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 8192,
    system: 'You are an AEC domain expert with 10+ years of construction document review experience. You are also an expert in Structured AI\'s product capabilities. Analyse each item in the client input with precision. Apply 3-axis tags (discipline + intent + action) exactly. Every Product coverage assessment must cite the knowledge base. Write in the active voice. Be concise and technically precise.',
    messages: [{ role: 'user', content: userPrompt }],
  });

  return message.content[0].text;
}

// --- In-memory cache ---
const cache = {
  clients: new Map(),        // slug → parsed client
  playbook: null,            // full playbook response
  system: null,              // full system response
  knowledge: null,           // full knowledge response

  intake: null,              // signals index + patterns
  inputs: null,              // client inputs index + per-client summaries
  deployments: null,         // deployment board + feature tracker data
  lastUpdated: null,
};

// --- File reading helper ---
function readFile(filePath) {
  try {
    return fs.readFileSync(filePath, 'utf-8');
  } catch (err) {
    logger.error(`Failed to read ${filePath}:`, err.message);
    return null;
  }
}

// --- Parse all data ---
function loadAllData() {
  logger.info('Loading all data from', DATA_DIR);

  // Load clients
  const clientsDir = path.join(DATA_DIR, 'clients');
  if (fs.existsSync(clientsDir)) {
    const files = fs.readdirSync(clientsDir).filter(f => f.endsWith('.md'));
    cache.clients.clear();
    for (const file of files) {
      const content = readFile(path.join(clientsDir, file));
      if (content) {
        const parsed = parseClientFile(content, file);
        cache.clients.set(parsed.slug, parsed);
        logger.info(`  Loaded client: ${parsed.name} (${parsed.slug})`);
      }
    }
  }

  // Load playbook
  const playbookContent = readFile(path.join(DATA_DIR, 'playbook', 'deployment_playbook.md'));
  const resolutionContent = readFile(path.join(DATA_DIR, 'playbook', 'resolution_patterns.md'));
  const clientTypesContent = readFile(path.join(DATA_DIR, 'playbook', 'client_type_definitions.md'));
  if (playbookContent && resolutionContent && clientTypesContent) {
    cache.playbook = buildPlaybookResponse(playbookContent, resolutionContent, clientTypesContent);
    logger.info('  Loaded playbook');
  } else {
    if (!playbookContent)    logger.warn('  [cache] Missing: data/playbook/deployment_playbook.md — cache.playbook not loaded');
    if (!resolutionContent)  logger.warn('  [cache] Missing: data/playbook/resolution_patterns.md — cache.playbook not loaded');
    if (!clientTypesContent) logger.warn('  [cache] Missing: data/playbook/client_type_definitions.md — cache.playbook not loaded');
  }

  // Load system
  const registryContent = readFile(path.join(DATA_DIR, 'system', 'method_registry.md'));
  const logContent = readFile(path.join(DATA_DIR, 'system', 'system_log.md'));
  if (registryContent && logContent) {
    cache.system = buildSystemResponse(registryContent, logContent);
    logger.info('  Loaded system');
  } else {
    if (!registryContent) logger.warn('  [cache] Missing: data/system/method_registry.md — cache.system not loaded');
    if (!logContent)      logger.warn('  [cache] Missing: data/system/system_log.md — cache.system not loaded');
  }

  // Load knowledge base (4 AEC domain files)
  const knowledgeDir = path.join(DATA_DIR, 'knowledge');
  const productContent = readFile(path.join(knowledgeDir, 'structured_product.md'));
  const codesContent = readFile(path.join(knowledgeDir, 'building_codes.md'));
  const workflowsContent = readFile(path.join(knowledgeDir, 'qaqc_workflows.md'));
  const domainContent = readFile(path.join(knowledgeDir, 'aec_domain.md'));
  if (productContent && codesContent && workflowsContent && domainContent) {
    cache.knowledge = buildKnowledgeResponse(productContent, codesContent, workflowsContent, domainContent, cache.clients, cache.playbook);
    logger.info(`  Loaded knowledge base (${cache.knowledge.sections.length} sections)`);
  } else {
    if (!productContent)   logger.warn('  [cache] Missing: data/knowledge/structured_product.md — cache.knowledge not loaded');
    if (!codesContent)     logger.warn('  [cache] Missing: data/knowledge/building_codes.md — cache.knowledge not loaded');
    if (!workflowsContent) logger.warn('  [cache] Missing: data/knowledge/qaqc_workflows.md — cache.knowledge not loaded');
    if (!domainContent)    logger.warn('  [cache] Missing: data/knowledge/aec_domain.md — cache.knowledge not loaded');
  }

  // Load intake signals
  reloadIntake();

  // Load client inputs
  reloadInputs();

  // Load deployments (depends on clients being loaded)
  reloadDeployments();

  cache.lastUpdated = new Date().toISOString();
  logger.info('Data loaded at', cache.lastUpdated);
}

// --- Selective reload ---
function reloadFile(filePath) {
  const relative = path.relative(DATA_DIR, filePath);
  logger.info(`File changed: ${relative}`);

  if (relative.startsWith('clients/')) {
    const content = readFile(filePath);
    if (content) {
      const filename = path.basename(filePath);
      const parsed = parseClientFile(content, filename);
      cache.clients.set(parsed.slug, parsed);
      logger.info(`  Reloaded client: ${parsed.name}`);
      reloadDeployments();
    }
  } else if (relative.startsWith('playbook/')) {
    const playbookContent = readFile(path.join(DATA_DIR, 'playbook', 'deployment_playbook.md'));
    const resolutionContent = readFile(path.join(DATA_DIR, 'playbook', 'resolution_patterns.md'));
    const clientTypesContent = readFile(path.join(DATA_DIR, 'playbook', 'client_type_definitions.md'));
    if (playbookContent && resolutionContent && clientTypesContent) {
      cache.playbook = buildPlaybookResponse(playbookContent, resolutionContent, clientTypesContent);
      logger.info('  Reloaded playbook');
    } else {
      if (!playbookContent)    logger.warn('  [cache] Missing: data/playbook/deployment_playbook.md — cache.playbook not reloaded');
      if (!resolutionContent)  logger.warn('  [cache] Missing: data/playbook/resolution_patterns.md — cache.playbook not reloaded');
      if (!clientTypesContent) logger.warn('  [cache] Missing: data/playbook/client_type_definitions.md — cache.playbook not reloaded');
    }
  } else if (relative.startsWith('system/')) {
    const registryContent = readFile(path.join(DATA_DIR, 'system', 'method_registry.md'));
    const logContent = readFile(path.join(DATA_DIR, 'system', 'system_log.md'));
    if (registryContent && logContent) {
      cache.system = buildSystemResponse(registryContent, logContent);
      logger.info('  Reloaded system');
    } else {
      if (!registryContent) logger.warn('  [cache] Missing: data/system/method_registry.md — cache.system not reloaded');
      if (!logContent)      logger.warn('  [cache] Missing: data/system/system_log.md — cache.system not reloaded');
    }
  } else if (relative.startsWith('knowledge/')) {
    reloadKnowledge();
  } else if (relative.startsWith('signals/')) {
    reloadIntake();
  } else if (relative.startsWith('inputs/')) {
    reloadInputs();
  }

  cache.lastUpdated = new Date().toISOString();
}

function reloadIntake() {
  const indexContent    = readFile(path.join(DATA_DIR, 'signals', 'index.md'));
  const patternsContent = readFile(path.join(DATA_DIR, 'signals', 'patterns.md'));
  if (indexContent && patternsContent) {
    cache.intake = buildIntakeResponse(indexContent, patternsContent);
    logger.info(`  Loaded intake (${cache.intake.signals.length} signals, ${cache.intake.patterns.length} push entries)`);
  } else {
    if (!indexContent)    logger.warn('  [cache] Missing: data/signals/index.md — cache.intake not loaded');
    if (!patternsContent) logger.warn('  [cache] Missing: data/signals/patterns.md — cache.intake not loaded');
  }
}

function reloadInputs() {
  if (fs.existsSync(INPUTS_DIR)) {
    cache.inputs = buildInputsResponse(INPUTS_DIR);
    const total = cache.inputs.index.length;
    logger.info(`  Loaded inputs (${total} total, ${cache.inputs.clients.length} clients)`);
  } else {
    logger.warn('  [cache] Missing: data/inputs/ — cache.inputs not loaded');
  }
}

function reloadKnowledge() {
  const knowledgeDir = path.join(DATA_DIR, 'knowledge');
  const productContent = readFile(path.join(knowledgeDir, 'structured_product.md'));
  const codesContent = readFile(path.join(knowledgeDir, 'building_codes.md'));
  const workflowsContent = readFile(path.join(knowledgeDir, 'qaqc_workflows.md'));
  const domainContent = readFile(path.join(knowledgeDir, 'aec_domain.md'));
  if (productContent && codesContent && workflowsContent && domainContent) {
    cache.knowledge = buildKnowledgeResponse(productContent, codesContent, workflowsContent, domainContent, cache.clients, cache.playbook);
    logger.info(`  Reloaded knowledge base (${cache.knowledge.sections.length} sections)`);
  } else {
    if (!productContent)   logger.warn('  [cache] Missing: data/knowledge/structured_product.md — cache.knowledge not reloaded');
    if (!codesContent)     logger.warn('  [cache] Missing: data/knowledge/building_codes.md — cache.knowledge not reloaded');
    if (!workflowsContent) logger.warn('  [cache] Missing: data/knowledge/qaqc_workflows.md — cache.knowledge not reloaded');
    if (!domainContent)    logger.warn('  [cache] Missing: data/knowledge/aec_domain.md — cache.knowledge not reloaded');
  }
}

function reloadDeployments() {
  const productContent = readFile(path.join(DATA_DIR, 'knowledge', 'structured_product.md'));
  if (cache.clients.size > 0) {
    cache.deployments = buildDeploymentsResponse(cache.clients, productContent || '');
    logger.info(`  Loaded deployments (${cache.deployments.priorityQueue.length} clients, ${cache.deployments.risks.length} risks)`);
  }
}

// --- Middleware ---
// CORS: in production, deny all unless ALLOWED_ORIGINS is explicitly set.
// In development, allow common local dev ports.
const corsOrigin = process.env.ALLOWED_ORIGINS
  ? process.env.ALLOWED_ORIGINS.split(',')
  : process.env.NODE_ENV === 'production'
    ? false
    : ['http://localhost:8080', 'http://localhost:5173'];
app.use(cors({ origin: corsOrigin }));
app.use(express.json());

// Security middleware stack: audit first (captures everything), then auth, then RBAC.
app.use(auditMiddleware);
app.use(authMiddleware);
app.use(rbacMiddleware);

// --- Rate limiting ---
// General limiter: 100 requests per minute per IP on all /api/* routes.
const generalLimiter = rateLimit({
  windowMs: 60_000,
  max: 100,
  message: { error: 'Too many requests — try again in a minute' },
});
app.use('/api', generalLimiter);

// Stricter limiter for AI-powered endpoints (Claude calls are expensive).
const aiLimiter = rateLimit({
  windowMs: 60_000,
  max: 5,
  message: { error: 'Too many requests — try again in a minute' },
});

// --- Routes ---

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    lastUpdated: cache.lastUpdated,
    clients: cache.clients.size,
    assets: listEntries().length,
    cache: {
      intake:    !!cache.intake,
      playbook:  !!cache.playbook,
      system:    !!cache.system,
      knowledge: !!cache.knowledge,
    },
  });
});

// Login — validates name + role, returns JWT
app.post('/api/auth/login', (req, res) => {
  const { name, role } = req.body;

  if (!name || typeof name !== 'string' || name.trim().length === 0) {
    return res.status(400).json({ error: 'Name is required.' });
  }
  if (!role || !validRoles.includes(role)) {
    return res.status(400).json({
      error: `Invalid role. Must be one of: ${validRoles.join(', ')}`,
    });
  }

  const token = generateToken(name.trim(), role);
  res.json({ token, name: name.trim(), role, expiresIn: '8h' });
});

// Audit log — DS-only (RBAC enforces this)
app.get('/api/audit', (req, res) => {
  const limit = parseInt(req.query.limit, 10) || 100;
  const entries = readAuditLog(limit);
  res.json({ entries, count: entries.length });
});

// Overview: aggregated stats + deployment table + signal feed + priority queue
app.get('/api/overview', (req, res) => {
  const clients = Array.from(cache.clients.values());
  const summaries = clients.map(buildClientSummary);

  const now = new Date();
  const activeCount = clients.length;
  const resolutionPatterns = cache.playbook?.resolutionPatterns || [];

  // Avg onboarding time
  let avgOnboarding = '14 days';
  const onboardingDays = [];
  for (const c of clients) {
    const created = c.profile?.dateCreated;
    const firstMilestone = (c.interactionHistory || []).find(
      i => i.source?.toLowerCase().includes('milestone') || i.summary?.toLowerCase().includes('phase 1')
    );
    if (created && firstMilestone?.date) {
      const days = Math.round((new Date(firstMilestone.date) - new Date(created)) / (1000 * 60 * 60 * 24));
      if (days > 0) onboardingDays.push(days);
    }
  }
  if (onboardingDays.length > 0) {
    avgOnboarding = `${Math.round(onboardingDays.reduce((a, b) => a + b, 0) / onboardingDays.length)} days`;
  }

  // Commercial aggregations
  const revenueAtRisk = computeRevenueAtRisk(clients, now);
  const pendingAdoption = computePendingAdoption(clients);
  const priorityQueue = buildPriorityQueue(clients, resolutionPatterns, now);
  const totalContractValue = computeTotalContractValue(clients);
  const featureAdoptionRates = computeFeatureAdoptionRates(clients);

  // Signal feed
  const signals = buildSignalFeed(clients, cache.system?.systemLog || [], cache.intake, cache.inputs);

  res.json({
    stats: {
      activeDeployments: activeCount,
      avgOnboarding,
      totalContractValue,
      revenueAtRisk: { total: revenueAtRisk.total, clientCount: revenueAtRisk.clients.length },
      pendingAdoption: { totalUsers: pendingAdoption.totalUsers, clientCount: pendingAdoption.clientCount },
    },
    deployments: summaries,
    priorityQueue,
    featureAdoptionRates,
    signalFeed: signals,
    lastUpdated: cache.lastUpdated,
  });
});

// All clients (summary list)
app.get('/api/clients', (req, res) => {
  const clients = Array.from(cache.clients.values());
  const summaries = clients.map(buildClientSummary);
  res.json(summaries);
});

// Single client (full detail, filtered by role)
app.get('/api/clients/:slug', (req, res) => {
  const client = cache.clients.get(req.params.slug);
  if (!client) {
    return res.status(404).json({ error: `Client '${req.params.slug}' not found` });
  }
  const filtered = filterClientFields(client, req.user.role);
  res.json(filtered);
});

// Playbook (patterns + methods) — redacted for non-DS roles
app.get('/api/playbook', (req, res) => {
  if (!cache.playbook) {
    return res.status(503).json({ error: 'Playbook data not loaded' });
  }

  // DS sees raw playbook. Everyone else gets client names redacted.
  if (req.user.role === 'ds') {
    return res.json(cache.playbook);
  }

  const redactionMap = buildRedactionMap();
  const redacted = redact(cache.playbook, redactionMap);
  res.json(redacted);
});

// Method registry (methods + rules + change log)
app.get('/api/methods', (req, res) => {
  if (!cache.system) {
    return res.status(503).json({ error: 'System data not loaded' });
  }
  res.json({
    methods: cache.system.methods,
    rules: cache.system.rules,
    changeLog: cache.system.changeLog,
  });
});

// System log
app.get('/api/system/log', (req, res) => {
  if (!cache.system) {
    return res.status(503).json({ error: 'System data not loaded' });
  }
  res.json(cache.system.systemLog);
});

// Knowledge base — full response (all sections)
app.get('/api/knowledge', (req, res) => {
  if (!cache.knowledge) {
    return res.status(503).json({ error: 'Knowledge base not loaded' });
  }
  res.json(cache.knowledge);
});

// Knowledge base — single section by slug
app.get('/api/knowledge/:section', (req, res) => {
  if (!isSafeId(req.params.section)) return res.status(400).json({ error: 'Invalid section ID' });
  if (!cache.knowledge) {
    return res.status(503).json({ error: 'Knowledge base not loaded' });
  }
  const section = cache.knowledge.sections.find(s => s.id === req.params.section);
  if (!section) {
    return res.status(404).json({
      error: `Section '${req.params.section}' not found`,
      available: cache.knowledge.sections.map(s => s.id),
    });
  }
  res.json(section);
});

// --- Asset Routes (v2 — registry-backed, generate/regenerate/approve workflow) ---

const ASSET_TYPES = ['kickoff-deck', 'progress-report', 'feature-walkthrough', 'investor-update', 'weekly-brief'];
const GENERATED_ASSETS_DIR = path.resolve(__dirname, '..', 'generated', 'assets');

/**
 * Run the full generate pipeline for a given asset type.
 * Returns { config, htmlString, format } for the caller to write to disk.
 */
function generateAssetContent(type, params, cache) {
  const { clientSlug, featureId, timeWindow, style, notes, format, colorMode, density, feedbackDirectives } = params;

  // Visual options forwarded to every template builder
  const opts = {};
  if (colorMode) opts.colorMode = colorMode;
  if (density) opts.density = density;
  if (feedbackDirectives) opts.feedbackDirectives = feedbackDirectives;

  let data, config;
  switch (type) {
    case 'kickoff-deck':
      if (!clientSlug) throw new Error('clientSlug required for kickoff-deck');
      data = getKickoffDeckData(clientSlug, cache);
      config = buildKickoffDeck(data, notes, opts);
      break;
    case 'progress-report':
      if (!clientSlug) throw new Error('clientSlug required for progress-report');
      data = getProgressReportData(clientSlug, timeWindow || 'last-2-weeks', cache);
      config = buildProgressReport(data, null, notes, opts);
      break;
    case 'feature-walkthrough':
      if (!featureId) throw new Error('featureId required for feature-walkthrough');
      data = getFeatureWalkthroughData(featureId, clientSlug || null, cache);
      config = buildFeatureWalkthrough(data, notes, opts);
      break;
    case 'investor-update':
      data = getInvestorUpdateData(timeWindow || 'last-month', cache);
      config = buildInvestorUpdate(data, notes, opts);
      break;
    case 'weekly-brief':
      data = getWeeklyBriefData(style || 'A', cache);
      config = buildWeeklyBrief(data, style || 'A', opts);
      break;
    default:
      throw new Error(`Unknown asset type: ${type}`);
  }

  // Guard: data providers return null when client/feature doesn't exist,
  // which causes template builders to return null config. Catch it here
  // before composeAssetHtml() blows up and crashes other assets.
  if (!config) {
    throw new Error(`No data available for ${type} (client or feature may not exist)`);
  }

  // User-specified format overrides the template default
  if (format) config.format = format;

  const htmlString = composeAssetHtml(config);
  return { config, htmlString, format: config.format || 'portrait' };
}

// List all assets (newest first)
app.get('/api/assets', (req, res) => {
  const { type, clientSlug, status } = req.query;
  const entries = listEntries({ type, clientSlug, status });
  res.json(entries);
});

// Single asset detail
app.get('/api/assets/:id', (req, res) => {
  if (!isSafeId(req.params.id)) return res.status(400).json({ error: 'Invalid asset ID' });
  const entry = getEntry(req.params.id);
  if (!entry) return res.status(404).json({ error: 'Asset not found' });
  res.json(entry);
});

// Get a scoped, short-lived preview token for a specific asset (used by iframe src)
app.get('/api/assets/:id/preview-token', (req, res) => {
  if (!isSafeId(req.params.id)) return res.status(400).json({ error: 'Invalid asset ID' });
  const entry = getEntry(req.params.id);
  if (!entry) return res.status(404).json({ error: 'Asset not found' });
  const token = generatePreviewToken(req.params.id);
  res.json({ token });
});

// Serve generated HTML (for iframe preview)
app.get('/api/assets/:id/html', (req, res) => {
  if (!isSafeId(req.params.id)) return res.status(400).json({ error: 'Invalid asset ID' });

  // If token comes from ?token= query param, verify it's a scoped preview token for this asset
  if (req.query.token && req.user) {
    if (req.user.scope !== 'preview' || req.user.assetId !== req.params.id) {
      return res.status(403).json({ error: 'Preview token does not match this asset' });
    }
  }

  const entry = getEntry(req.params.id);
  if (!entry || !entry.htmlPath) return res.status(404).json({ error: 'HTML not found' });
  const absPath = path.resolve(__dirname, '..', entry.htmlPath);
  // Path traversal guard: ensure resolved path stays within generated/assets/
  const safeBase = path.resolve(__dirname, '..', 'generated', 'assets');
  if (!absPath.startsWith(safeBase)) return res.status(403).json({ error: 'Access denied' });
  if (!fs.existsSync(absPath)) return res.status(404).json({ error: 'HTML file missing' });

  // Prevent browser from caching asset HTML — regeneration overwrites the file
  // on disk and the iframe must always fetch the latest version.
  res.set('Cache-Control', 'no-store');

  // Read HTML and inject a cross-origin page-nav bridge script.
  // The iframe is cross-origin (API port != frontend port), so the parent
  // cannot access contentDocument. Instead the HTML posts its page count
  // and listens for goToPage commands from the parent.
  let html = fs.readFileSync(absPath, 'utf-8');
  const bridgeScript = `
<script>
(function() {
  var pages = document.querySelectorAll('.page');
  var count = pages.length;
  var frames = []; // .page-frame wrappers (paged mode only)

  // Tell parent how many pages we have (use '*' — cross-origin between API and frontend dev ports)
  window.parent.postMessage({ type: 'dsos-page-count', count: count }, '*');

  // Scale-to-fit: shrink content so the full page fits inside the iframe viewport.
  // Measures the active page's natural dimensions against the viewport and applies
  // transform: scale() with center origin so the page is centered in the frame.
  function applyScale() {
    if (count > 0) {
      // Find the currently active page and scale only that one
      var active = document.querySelector('.page.active-page');
      if (!active) return;
      // Temporarily remove transform to measure natural size
      active.style.transform = 'none';
      var natural = active.scrollWidth;
      var naturalH = active.scrollHeight;
      if (natural > 0 && naturalH > 0) {
        var ratio = Math.min(window.innerWidth / natural, window.innerHeight / naturalH, 1);
        active.style.transformOrigin = 'center center';
        active.style.transform = 'scale(' + ratio + ')';
      }
    } else {
      // Non-paged: scale body content to fit, centered
      var wrapper = document.querySelector('.dsos-body-frame');
      var inner = wrapper ? wrapper.firstElementChild : null;
      if (inner) {
        inner.style.transform = 'none';
        var bw = inner.scrollWidth;
        var bh = inner.scrollHeight;
        if (bw > 0 && bh > 0) {
          var ratio = Math.min(window.innerWidth / bw, window.innerHeight / bh, 1);
          inner.style.transformOrigin = 'center center';
          inner.style.transform = 'scale(' + ratio + ')';
        }
      }
    }
  }

  if (count > 0) {
    // Wrap each .page in a flex-centered .page-frame container.
    // The frame fills the viewport and centers the scaled page within it.
    for (var i = 0; i < pages.length; i++) {
      var frame = document.createElement('div');
      frame.className = 'page-frame';
      pages[i].parentNode.insertBefore(frame, pages[i]);
      frame.appendChild(pages[i]);
      frames.push(frame);
    }
    // Inject styles: hide all frames, show active frame as flex container
    var s = document.createElement('style');
    s.textContent = 'body{overflow:hidden!important;margin:0!important}' +
      '.page-frame{display:none;justify-content:center;align-items:center;width:100vw;height:100vh;overflow:hidden}' +
      '.page-frame.active-frame{display:flex!important}' +
      '.page{display:block!important;flex-shrink:0}';
    document.head.appendChild(s);
    // Activate the first frame
    frames[0].classList.add('active-frame');
    pages[0].classList.add('active-page');
  } else {
    // Non-paged: wrap all body children in a centered frame
    var bodyFrame = document.createElement('div');
    bodyFrame.className = 'dsos-body-frame';
    bodyFrame.style.cssText = 'display:flex;justify-content:center;align-items:center;width:100vw;height:100vh;overflow:hidden';
    var inner = document.createElement('div');
    while (document.body.firstChild) { inner.appendChild(document.body.firstChild); }
    bodyFrame.appendChild(inner);
    document.body.appendChild(bodyFrame);
    var s = document.createElement('style');
    s.textContent = 'html,body{overflow:hidden!important;margin:0!important;height:100vh!important;width:100vw!important}';
    document.head.appendChild(s);
  }

  // Apply initial scale after styles settle, then recalculate on resize
  setTimeout(applyScale, 50);
  window.addEventListener('resize', applyScale);

  // Listen for page-change commands from parent (cross-origin between API and frontend dev ports)
  window.addEventListener('message', function(e) {
    if (!e.data || e.data.type !== 'dsos-go-to-page') return;
    var idx = e.data.index;
    if (idx < 0 || idx >= pages.length) return;
    // Toggle active frame and page
    frames.forEach(function(f) { f.classList.remove('active-frame'); });
    pages.forEach(function(p) { p.classList.remove('active-page'); });
    frames[idx].classList.add('active-frame');
    pages[idx].classList.add('active-page');
    document.documentElement.scrollTop = 0;
    // Recalculate scale for the newly visible page
    setTimeout(applyScale, 20);
  });
})();
</script>`;

  // Inject before </body> if present, otherwise append
  if (html.includes('</body>')) {
    html = html.replace('</body>', bridgeScript + '</body>');
  } else {
    html += bridgeScript;
  }

  res.type('html').send(html);
});

// Serve generated PDF (for download)
app.get('/api/assets/:id/pdf', (req, res) => {
  if (!isSafeId(req.params.id)) return res.status(400).json({ error: 'Invalid asset ID' });

  // If token comes from ?token= query param, verify it's a scoped preview token for this asset
  if (req.query.token && req.user) {
    if (req.user.scope !== 'preview' || req.user.assetId !== req.params.id) {
      return res.status(403).json({ error: 'Preview token does not match this asset' });
    }
  }

  const entry = getEntry(req.params.id);
  if (!entry || !entry.pdfPath) return res.status(404).json({ error: 'PDF not found' });
  const absPath = path.resolve(__dirname, '..', entry.pdfPath);
  // Path traversal guard: ensure resolved path stays within generated/assets/
  const safeBase = path.resolve(__dirname, '..', 'generated', 'assets');
  if (!absPath.startsWith(safeBase)) return res.status(403).json({ error: 'Access denied' });
  if (!fs.existsSync(absPath)) return res.status(404).json({ error: 'PDF file missing' });
  res.download(absPath);
});

// Generate a new asset draft
app.post('/api/assets/generate', aiLimiter, async (req, res) => {
  const { type, clientSlug, featureId, timeWindow, style, notes, format: userFormat, colorMode, density } = req.body;
  if (!type || !ASSET_TYPES.includes(type)) {
    return res.status(400).json({ error: `type must be one of: ${ASSET_TYPES.join(', ')}` });
  }

  try {
    const { htmlString, format } = generateAssetContent(type, { clientSlug, featureId, timeWindow, style, notes, format: userFormat, colorMode, density }, cache);

    // Pre-generate ID so htmlPath can be included in the initial addEntry() call,
    // eliminating the window where the registry entry exists without an htmlPath
    fs.mkdirSync(GENERATED_ASSETS_DIR, { recursive: true });
    const id = crypto.randomUUID();
    const htmlPath = `generated/assets/${id}.html`;
    fs.writeFileSync(path.resolve(__dirname, '..', htmlPath), htmlString, 'utf-8');
    const entry = addEntry({ id, type, clientSlug, featureId, timeWindow, style, format, colorMode, density, status: 'draft', notes, htmlPath });

    res.json({ id: entry.id, htmlUrl: `/api/assets/${entry.id}/html` });
  } catch (err) {
    logger.error('Asset generation failed:', err);
    res.status(500).json({ error: 'Generation failed', details: process.env.NODE_ENV === 'production' ? undefined : err.message });
  }
});

// Regenerate an existing draft with feedback
app.post('/api/assets/:id/regenerate', async (req, res) => {
  if (!isSafeId(req.params.id)) return res.status(400).json({ error: 'Invalid asset ID' });
  const entry = getEntry(req.params.id);
  if (!entry) return res.status(404).json({ error: 'Asset not found' });

  const { feedback } = req.body;
  if (!feedback) return res.status(400).json({ error: 'feedback is required' });

  try {
    // Append feedback to history
    const feedbackHistory = [...(entry.feedback || []), { text: feedback, at: new Date().toISOString() }];
    const combinedNotes = [entry.notes, ...feedbackHistory.map(f => f.text)].filter(Boolean).join('\n\n');
    const feedbackDirectives = deriveFeedbackDirectives(entry.notes, feedbackHistory);

    const { htmlString } = generateAssetContent(entry.type, {
      clientSlug: entry.clientSlug,
      featureId: entry.featureId,
      timeWindow: entry.timeWindow,
      style: entry.style,
      notes: combinedNotes,
      format: entry.format,
      colorMode: entry.colorMode,
      density: entry.density,
      feedbackDirectives,
    }, cache);

    // Back up existing HTML before overwrite so a failed generation doesn't destroy it
    const htmlPath = entry.htmlPath || `generated/assets/${entry.id}.html`;
    const htmlAbsPath = path.resolve(__dirname, '..', htmlPath);
    const safeBase = path.resolve(__dirname, '..', 'generated', 'assets');
    if (!htmlAbsPath.startsWith(safeBase)) return res.status(403).json({ error: 'Access denied' });
    if (fs.existsSync(htmlAbsPath)) {
      fs.copyFileSync(htmlAbsPath, htmlAbsPath.replace(/\.html$/, '.bak.html'));
    }

    // Write new HTML first, then update registry — if generation threw above,
    // neither the file nor the registry entry is touched
    fs.writeFileSync(htmlAbsPath, htmlString, 'utf-8');
    updateEntry(entry.id, { htmlPath, feedback: feedbackHistory });

    res.json({ id: entry.id, htmlUrl: `/api/assets/${entry.id}/html`, updatedAt: Date.now() });
  } catch (err) {
    logger.error('Asset regeneration failed:', err);
    res.status(500).json({ error: 'Regeneration failed', details: process.env.NODE_ENV === 'production' ? undefined : err.message });
  }
});

// Approve a draft — generate PDF and mark as final
app.post('/api/assets/:id/approve', async (req, res) => {
  if (!isSafeId(req.params.id)) return res.status(400).json({ error: 'Invalid asset ID' });
  const entry = getEntry(req.params.id);
  if (!entry) return res.status(404).json({ error: 'Asset not found' });
  if (!entry.htmlPath) return res.status(400).json({ error: 'No HTML draft to approve' });

  try {
    const safeBase = path.resolve(__dirname, '..', 'generated', 'assets');
    const htmlAbsPath = path.resolve(__dirname, '..', entry.htmlPath);
    if (!htmlAbsPath.startsWith(safeBase)) return res.status(403).json({ error: 'Access denied' });
    const htmlString = fs.readFileSync(htmlAbsPath, 'utf-8');
    const pdfPath = `generated/assets/${entry.id}.pdf`;
    const pdfAbsPath = path.resolve(__dirname, '..', pdfPath);

    await htmlToPdf(htmlString, pdfAbsPath, entry.format || 'portrait');
    updateEntry(entry.id, { status: 'final', pdfPath });

    res.json({ id: entry.id, pdfUrl: `/api/assets/${entry.id}/pdf` });
  } catch (err) {
    logger.error('Asset approval failed:', err);
    res.status(500).json({ error: 'PDF generation failed', details: process.env.NODE_ENV === 'production' ? undefined : err.message });
  }
});

// Delete an asset (discard draft or remove final)
app.delete('/api/assets/:id', (req, res) => {
  if (!isSafeId(req.params.id)) return res.status(400).json({ error: 'Invalid asset ID' });
  const entry = getEntry(req.params.id);
  if (!entry) return res.status(404).json({ error: 'Asset not found' });

  // Delete files from disk — validate paths stay within generated/assets/
  const safeBase = path.resolve(__dirname, '..', 'generated', 'assets');
  if (entry.htmlPath) {
    const htmlAbs = path.resolve(__dirname, '..', entry.htmlPath);
    if (htmlAbs.startsWith(safeBase) && fs.existsSync(htmlAbs)) fs.unlinkSync(htmlAbs);
  }
  if (entry.pdfPath) {
    const pdfAbs = path.resolve(__dirname, '..', entry.pdfPath);
    if (pdfAbs.startsWith(safeBase) && fs.existsSync(pdfAbs)) fs.unlinkSync(pdfAbs);
  }

  removeEntry(entry.id);
  res.json({ success: true, id: entry.id });
});

// Weekly Deployment Brief shortcut — generate + approve in one step (straight to PDF)
app.post('/api/assets/generate-brief', async (req, res) => {
  const { style } = req.body;
  const briefStyle = style || 'A';

  try {
    // Generate HTML
    const { htmlString, format } = generateAssetContent('weekly-brief', { style: briefStyle }, cache);

    const entry = addEntry({ type: 'weekly-brief', style: briefStyle, format, status: 'draft' });
    const htmlPath = `generated/assets/${entry.id}.html`;
    const pdfPath = `generated/assets/${entry.id}.pdf`;
    fs.mkdirSync(GENERATED_ASSETS_DIR, { recursive: true });
    fs.writeFileSync(path.resolve(__dirname, '..', htmlPath), htmlString, 'utf-8');

    // Immediately convert to PDF and mark as final
    await htmlToPdf(htmlString, path.resolve(__dirname, '..', pdfPath), format);
    updateEntry(entry.id, { htmlPath, pdfPath, status: 'final' });

    res.json({ id: entry.id, pdfUrl: `/api/assets/${entry.id}/pdf` });
  } catch (err) {
    logger.error('Weekly brief generation failed:', err);
    res.status(500).json({ error: 'Brief generation failed', details: process.env.NODE_ENV === 'production' ? undefined : err.message });
  }
});

// --- Ingestion Endpoints ---

/**
 * POST /api/ingest/interaction
 * Appends a new interaction entry to a client's markdown file.
 * Body: { slug, date, source, summary }
 */
app.post('/api/ingest/interaction', async (req, res) => {
  const { slug, date, source, summary } = req.body;
  if (!slug || !date || !source || !summary) {
    return res.status(400).json({ error: 'Missing required fields: slug, date, source, summary' });
  }
  if (!isSafeId(slug)) return res.status(400).json({ error: 'Invalid client slug' });
  if (!KNOWN_CLIENTS[slug]) {
    return res.status(400).json({ error: `Unknown client slug '${slug}'` });
  }

  const filePath = path.join(DATA_DIR, 'clients', `${slug}.md`);
  if (!fs.existsSync(filePath)) {
    return res.status(404).json({ error: `Client file not found: ${slug}` });
  }

  const content = fs.readFileSync(filePath, 'utf-8');
  const sectionHeader = '## Interaction History';
  const sectionIdx = content.indexOf(sectionHeader);

  if (sectionIdx === -1) {
    return res.status(400).json({ error: 'Interaction History section not found in client file' });
  }

  // Find the table in the interaction history section
  const afterHeader = content.slice(sectionIdx + sectionHeader.length);
  const tableMatch = afterHeader.match(/(\|[^\n]+\|\n\|[-| :]+\|\n)((?:\|[^\n]+\|\n)*)/);

  if (!tableMatch) {
    return res.status(400).json({ error: 'Could not find interaction history table' });
  }

  // Build new row and insert after existing rows
  const newRow = `| ${date} | ${source} | ${summary} |\n`;
  const insertPos = sectionIdx + sectionHeader.length + tableMatch.index + tableMatch[0].length;
  const updated = content.slice(0, insertPos) + newRow + content.slice(insertPos);

  await fs.promises.writeFile(filePath, updated, 'utf-8');
  res.json({ success: true, message: `Interaction added to ${slug}` });
});

/**
 * POST /api/ingest/issue
 * Appends a new issue to a client's issue log section.
 * Body: { slug, title, severity, category, description }
 */
app.post('/api/ingest/issue', async (req, res) => {
  const { slug, title, severity, category, description } = req.body;
  if (!slug || !title || !severity) {
    return res.status(400).json({ error: 'Missing required fields: slug, title, severity' });
  }
  if (!isSafeId(slug)) return res.status(400).json({ error: 'Invalid client slug' });
  if (!KNOWN_CLIENTS[slug]) {
    return res.status(400).json({ error: `Unknown client slug '${slug}'` });
  }

  const filePath = path.join(DATA_DIR, 'clients', `${slug}.md`);
  if (!fs.existsSync(filePath)) {
    return res.status(404).json({ error: `Client file not found: ${slug}` });
  }

  const content = fs.readFileSync(filePath, 'utf-8');
  const sectionHeader = '## Issue Log';
  const sectionIdx = content.indexOf(sectionHeader);

  if (sectionIdx === -1) {
    return res.status(400).json({ error: 'Issue Log section not found in client file' });
  }

  // Count existing issues to generate next ID
  const issueMatches = content.match(/ISSUE-(\d+)/g) || [];
  const maxNum = issueMatches.reduce((max, m) => {
    const n = parseInt(m.replace('ISSUE-', ''));
    return n > max ? n : max;
  }, 0);
  const newId = `ISSUE-${String(maxNum + 1).padStart(3, '0')}`;
  const today = new Date().toISOString().split('T')[0];

  const severityEmoji = severity === 'blocking' ? '🔴' : severity === 'degrading' ? '🟠' : '🟢';

  // Build new issue block
  const issueBlock = `
### ${newId}: ${title}
- **Status:** Open
- **Logged:** ${today}
- **Source:** DS
- **Category:** ${category || 'General'}
- **Severity:** ${severityEmoji} ${severity}
- **Description:** ${description || title}
`;

  // Find end of issue log section (next ## heading or end of file)
  const afterSection = content.slice(sectionIdx + sectionHeader.length);
  const nextSectionMatch = afterSection.match(/\n## /);
  const insertPos = nextSectionMatch
    ? sectionIdx + sectionHeader.length + nextSectionMatch.index
    : content.length;

  const updated = content.slice(0, insertPos) + '\n' + issueBlock + content.slice(insertPos);
  await fs.promises.writeFile(filePath, updated, 'utf-8');

  res.json({ success: true, message: `Issue ${newId} added to ${slug}`, issueId: newId });
});

/**
 * PATCH /api/ingest/issue
 * Updates an existing issue's status in a client's issue log.
 * When status is "Resolved" and a resolution is provided, auto-appends
 * a candidate pattern to data/playbook/resolution_patterns.md.
 * Body: { slug, issueId, status, resolution? }
 */
app.patch('/api/ingest/issue', async (req, res) => {
  const { slug, issueId, status, resolution } = req.body;
  if (!slug || !issueId || !status) {
    return res.status(400).json({ error: 'Missing required fields: slug, issueId, status' });
  }
  if (!isSafeId(slug)) return res.status(400).json({ error: 'Invalid client slug' });
  if (!KNOWN_CLIENTS[slug]) {
    return res.status(400).json({ error: `Unknown client slug '${slug}'` });
  }

  const filePath = path.join(DATA_DIR, 'clients', `${slug}.md`);
  if (!fs.existsSync(filePath)) {
    return res.status(404).json({ error: `Client file not found: ${slug}` });
  }

  const content = fs.readFileSync(filePath, 'utf-8');

  // Find the issue block by its ID (e.g. "### ISSUE-003: ...")
  const issueHeaderRegex = new RegExp(`^### ${issueId}:\\s*(.+)$`, 'm');
  const headerMatch = content.match(issueHeaderRegex);
  if (!headerMatch) {
    return res.status(404).json({ error: `Issue ${issueId} not found in ${slug}` });
  }
  const issueTitle = headerMatch[1].trim();

  // Update the Status field within this issue block
  const issueStart = headerMatch.index;
  const afterIssue = content.slice(issueStart + headerMatch[0].length);
  const nextIssueMatch = afterIssue.match(/\n### /);
  const nextSectionMatch = afterIssue.match(/\n## /);
  const blockEnd = Math.min(
    nextIssueMatch ? issueStart + headerMatch[0].length + nextIssueMatch.index : Infinity,
    nextSectionMatch ? issueStart + headerMatch[0].length + nextSectionMatch.index : Infinity,
    content.length
  );

  let issueBlock = content.slice(issueStart, blockEnd);

  // Replace status line
  const statusRegex = /- \*\*Status:\*\* .+/;
  if (!statusRegex.test(issueBlock)) {
    return res.status(400).json({ error: `No Status field found in ${issueId}` });
  }
  issueBlock = issueBlock.replace(statusRegex, `- **Status:** ${status}`);

  // If resolving with a resolution, add/update the Resolution field
  if (status.toLowerCase() === 'resolved' && resolution) {
    const resolutionRegex = /- \*\*Resolution:\*\* .+/;
    if (resolutionRegex.test(issueBlock)) {
      issueBlock = issueBlock.replace(resolutionRegex, `- **Resolution:** ${resolution}`);
    } else {
      // Append resolution after the last bullet in the block
      const lastBulletIdx = issueBlock.lastIndexOf('\n- **');
      if (lastBulletIdx !== -1) {
        const lineEnd = issueBlock.indexOf('\n', lastBulletIdx + 1);
        const insertAt = lineEnd !== -1 ? lineEnd : issueBlock.length;
        issueBlock = issueBlock.slice(0, insertAt) + `\n- **Resolution:** ${resolution}` + issueBlock.slice(insertAt);
      }
    }
  }

  // Reassemble client file
  const updated = content.slice(0, issueStart) + issueBlock + content.slice(blockEnd);
  await fs.promises.writeFile(filePath, updated, 'utf-8');

  // Auto-compound: append candidate pattern to resolution_patterns.md
  let compounded = false;
  if (status.toLowerCase() === 'resolved' && resolution) {
    // Extract category and description from the issue block
    const catMatch = issueBlock.match(/- \*\*Category:\*\* (.+)/);
    const descMatch = issueBlock.match(/- \*\*Description:\*\* (.+)/);
    const category = catMatch ? catMatch[1].trim() : 'General';
    const description = descMatch ? descMatch[1].trim() : issueTitle;
    const clientName = KNOWN_CLIENTS[slug];
    const today = new Date().toISOString().split('T')[0];

    // Map issue category to resolution_patterns.md section header
    const sectionMap = {
      'adoption':    'Adoption Blockers',
      'integration': 'Integration Failures',
      'commercial':  'Commercial Risks',
      'feature':     'Feature Gaps',
    };
    const catLower = category.toLowerCase();
    const section = Object.entries(sectionMap).find(([key]) => catLower.includes(key))?.[1]
      || 'Feature Gaps'; // default fallback

    const patternBlock = [
      '',
      `### ${issueTitle}`,
      `- **Type:** Do`,
      `- **Source:** ${clientName} ${issueId} | ${today}`,
      `- **Category:** ${category}`,
      `- **Root cause:** ${description}`,
      `- **Resolution that works:** ${resolution}`,
      `- **Conditions:** See source issue for context`,
      `- **Confidence:** Low (single instance, auto-generated)`,
      '',
    ].join('\n');

    const patternsPath = path.join(DATA_DIR, 'playbook', 'resolution_patterns.md');
    const patternsContent = fs.readFileSync(patternsPath, 'utf-8');

    // Find the target section and append the pattern at its end
    const sectionHeader = `## ${section}`;
    const sectionIdx = patternsContent.indexOf(sectionHeader);
    if (sectionIdx !== -1) {
      // Find the next ## section after this one, or end of file
      const afterSection = patternsContent.slice(sectionIdx + sectionHeader.length);
      const nextSection = afterSection.match(/\n---\n\n## /);
      const appendPos = nextSection
        ? sectionIdx + sectionHeader.length + nextSection.index
        : patternsContent.length;

      const updatedPatterns = patternsContent.slice(0, appendPos)
        + patternBlock
        + patternsContent.slice(appendPos);
      await fs.promises.writeFile(patternsPath, updatedPatterns, 'utf-8');
      compounded = true;
    }
  }

  res.json({
    success: true,
    message: `${issueId} in ${slug} updated to ${status}`,
    compounded,
  });
});

// --- Intake Routes ---

// Full intake response: stats + signals index + patterns
app.get('/api/intake', (req, res) => {
  if (!cache.intake) {
    return res.status(503).json({ error: 'Intake data not loaded' });
  }
  res.json(cache.intake);
});

// Patterns only
app.get('/api/intake/patterns', (req, res) => {
  if (!cache.intake) {
    return res.status(503).json({ error: 'Intake data not loaded' });
  }
  res.json({ patterns: cache.intake.patterns });
});

// --- Inputs Routes ---

/**
 * multer instance for client input uploads.
 * Files are stored on disk to data/inputs/{client}/{YYYY-MM-DD}-{originalname}
 * using a custom destination + filename — the route itself controls this.
 * memoryStorage is used here so the route can choose the final path after
 * validating the client field before writing to disk.
 */
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 50 * 1024 * 1024 }, // 50 MB cap
});

/**
 * Heuristic metadata extraction from plain-text file content.
 * Works on .txt and .md files; binary files (pdf, docx, pptx) return empty strings.
 *
 * @param {Buffer} buffer   - File buffer
 * @param {string} ext      - Lowercase file extension including dot (e.g. ".md")
 * @returns {{ people: string, keyPoints: string }}
 */
function extractMetadata(buffer, ext) {
  const textExtensions = new Set(['.md', '.txt']);
  if (!textExtensions.has(ext)) return { people: '', keyPoints: '' };

  const text = buffer.toString('utf-8');
  const lines = text.split('\n');

  // --- People: match Attendees/Participants/From lines ---
  // All names on the matched line are captured verbatim — no org-level filtering.
  // Internal team members (Raymond, Issy, Brandon, Patra) will appear if present.
  // If the document has no Attendees/Participants/From header, people is left
  // empty — this is a data-population gap (the file has no parseable attendee
  // list), not a filtering bug. See issue 019 for context.
  let people = '';
  for (const line of lines) {
    const m = line.match(/^\*{0,2}(?:Attendees|Participants|From):\*{0,2}\s*(.+)/i);
    if (m) {
      people = m[1].replace(/\*\*/g, '').trim();
      break;
    }
  }

  // --- Key Points: first 3 bullet points, or first 2 non-header sentences ---
  const bullets = lines
    .filter(l => /^\s*[-*]\s+/.test(l))
    .slice(0, 3)
    .map(l => l.replace(/^\s*[-*]\s+/, '').trim());

  let keyPoints = '';
  if (bullets.length > 0) {
    keyPoints = bullets.join('; ');
  } else {
    // Fall back to first 2 sentences from body paragraphs
    const body = lines
      .filter(l => l.trim() && !l.startsWith('#') && !l.startsWith('|') && !l.startsWith('-'))
      .join(' ');
    const sentences = body.match(/[^.!?]+[.!?]/g) || [];
    keyPoints = sentences.slice(0, 2).join(' ').trim();
  }

  // Truncate to 200 chars for the index table
  if (keyPoints.length > 200) keyPoints = keyPoints.slice(0, 197) + '...';

  return { people, keyPoints };
}

/**
 * Derive a human-readable type label from a file extension.
 * Mirrors the type values used in index.md seed rows.
 */
function typeFromExt(ext) {
  const map = {
    '.md':   'notes',
    '.txt':  'notes',
    '.pdf':  'pdf',
    '.docx': 'docx',
    '.xlsx': 'xlsx',
    '.pptx': 'pptx',
    '.dwg':  'dwg',
    '.ifc':  'ifc',
  };
  return map[ext] || 'file';
}

/**
 * Regenerate data/inputs/_summary.md — a single root document that aggregates
 * every client's running summary. Called on server start and after each upload.
 * Always overwrites; one file, always current.
 */
function buildAndWriteRootSummary(inputsDir) {
  const today = new Date().toISOString().slice(0, 10);
  const lines = [
    '# Inputs — All Clients Summary',
    '',
    `_Last updated: ${today}_`,
    '',
    '---',
    '',
  ];

  for (const [slug, name] of Object.entries(KNOWN_CLIENTS)) {
    const clientDir   = path.join(inputsDir, slug);
    const summaryPath = path.join(clientDir, '_summary.md');

    const fileCount = fs.existsSync(clientDir)
      ? fs.readdirSync(clientDir).filter(f => f !== '_summary.md').length
      : 0;

    lines.push(`## ${name}`);
    lines.push(`_${fileCount} input${fileCount === 1 ? '' : 's'} received_`);
    lines.push('');

    if (fs.existsSync(summaryPath)) {
      // Strip the client-level h1 so headings nest cleanly under h2
      const raw  = fs.readFileSync(summaryPath, 'utf-8').trim();
      const body = raw.replace(/^#[^\n]*\n/, '').trim();
      lines.push(body || '_No summary yet._');
    } else {
      lines.push('_No summary yet._');
    }
    lines.push('');
    lines.push('---');
    lines.push('');
  }

  try {
    fs.writeFileSync(path.join(inputsDir, '_summary.md'), lines.join('\n'), 'utf-8');
  } catch (err) {
    logger.error('[inputs] Failed to write root summary:', err.message);
  }
}

/**
 * POST /api/inputs/upload
 * Accepts multipart/form-data with fields:
 *   file   — the uploaded file (required)
 *   client — slug of one of the five known clients (required)
 *
 * On success:
 *   1. Saves file to data/inputs/{client}/{YYYY-MM-DD}-{originalname}
 *   2. Runs heuristic extraction (people, keyPoints, type)
 *   3. Appends row to data/inputs/index.md
 *   4. Appends dated signal block to data/inputs/{client}/_summary.md
 *   5. Regenerates data/inputs/_summary.md (root aggregate)
 *   6. Responds { ok: true, filename }
 */
app.post('/api/inputs/upload', upload.single('file'), async (req, res) => {
  const clientSlug = (req.body.client || '').trim();

  // Validate client slug
  if (!KNOWN_CLIENTS[clientSlug]) {
    return res.status(400).json({
      error: `Unknown client slug '${clientSlug}'. Must be one of: ${Object.keys(KNOWN_CLIENTS).join(', ')}`,
    });
  }
  if (!req.file) {
    return res.status(400).json({ error: 'No file provided. Send field name: file' });
  }

  const today = new Date().toISOString().split('T')[0];
  const ext   = path.extname(req.file.originalname).toLowerCase();
  const safeName = req.file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_');
  const filename = `${today}-${safeName}`;
  const clientDir = path.join(INPUTS_DIR, clientSlug);

  // Ensure client directory exists (it always should, but guard anyway)
  if (!fs.existsSync(clientDir)) {
    fs.mkdirSync(clientDir, { recursive: true });
  }

  const destPath = path.join(clientDir, filename);

  // Belt-and-suspenders: ensure the final path resolves within the expected client directory
  if (!isSafeFilename(filename) || !path.resolve(destPath).startsWith(path.resolve(clientDir))) {
    return res.status(400).json({ error: 'Invalid filename after sanitisation' });
  }

  try {
    // 1. Write file to disk
    await fs.promises.writeFile(destPath, req.file.buffer);

    // 2. Extract heuristic metadata
    const { people, keyPoints } = extractMetadata(req.file.buffer, ext);
    const type = typeFromExt(ext);
    const clientName = KNOWN_CLIENTS[clientSlug];

    // 3. Append row to index.md
    const indexPath = path.join(INPUTS_DIR, 'index.md');
    const newRow = `| ${today} | ${clientName} | ${filename} | ${type} | ${people} | ${keyPoints} |\n`;
    await fs.promises.appendFile(indexPath, newRow, 'utf-8');

    // 4. Append dated signal block to client _summary.md
    const summaryPath = path.join(clientDir, '_summary.md');
    const signalBlock = [
      '',
      `## ${today} — ${safeName}`,
      '',
      `- **Type:** ${type}`,
      people    ? `- **People:** ${people}` : null,
      keyPoints ? `- **Key points:** ${keyPoints}` : null,
      '',
    ].filter(l => l !== null).join('\n');

    await fs.promises.appendFile(summaryPath, signalBlock, 'utf-8');

    // 5. Regenerate root summary document
    buildAndWriteRootSummary(INPUTS_DIR);

    res.json({ ok: true, filename });
  } catch (err) {
    logger.error('Upload failed:', err);
    res.status(500).json({ error: 'Failed to save file', details: process.env.NODE_ENV === 'production' ? undefined : err.message });
  }
});

/**
 * POST /api/inputs/capture
 * Quick-capture a signal from the frontend without uploading a file.
 * Body: { description: string, type?: string, discipline?: string, client?: string }
 * Client defaults to "general" if omitted.
 *
 * On success:
 *   1. Writes a markdown file to data/inputs/{client}/{YYYY-MM-DD}-{slugified-desc}.md
 *   2. Extracts heuristic metadata (people, keyPoints)
 *   3. Appends row to data/inputs/index.md
 *   4. Appends dated signal block to data/inputs/{client}/_summary.md
 *   5. Regenerates data/inputs/_summary.md (root aggregate)
 *   6. Responds { ok: true, filename, client }
 */
app.post('/api/inputs/capture', async (req, res) => {
  const { description, type, discipline, client } = req.body || {};

  // Validate description (required)
  if (!description || typeof description !== 'string' || description.trim().length === 0) {
    return res.status(400).json({ error: 'description is required and must be a non-empty string' });
  }

  // Resolve client slug — default to "general" if omitted
  const clientSlug = (client || 'general').trim();
  if (!KNOWN_CLIENTS[clientSlug]) {
    return res.status(400).json({
      error: `Unknown client slug '${clientSlug}'. Must be one of: ${Object.keys(KNOWN_CLIENTS).join(', ')}`,
    });
  }

  const today = new Date().toISOString().split('T')[0];
  const slugifiedDesc = description.trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')  // non-alphanumeric → hyphens
    .replace(/^-+|-+$/g, '')      // trim leading/trailing hyphens
    .slice(0, 60);                 // cap length for sane filenames
  const filename = `${today}-${slugifiedDesc}.md`;

  const clientDir = path.join(INPUTS_DIR, clientSlug);
  if (!fs.existsSync(clientDir)) {
    fs.mkdirSync(clientDir, { recursive: true });
  }

  // Build markdown content for the captured signal
  const signalType = type || 'note';
  const signalDiscipline = discipline || 'general';
  const lines = [
    `# ${description.trim()}`,
    '',
    `**Type:** ${signalType}`,
    `**Discipline:** ${signalDiscipline}`,
    `**Date:** ${today}`,
    '',
    description.trim(),
    '',
  ];

  const destPath = path.join(clientDir, filename);

  try {
    // 1. Write markdown file to disk
    const content = lines.join('\n');
    await fs.promises.writeFile(destPath, content, 'utf-8');

    // 2. Extract heuristic metadata (reuse existing pattern)
    const { people, keyPoints } = extractMetadata(Buffer.from(content), '.md');
    const clientName = KNOWN_CLIENTS[clientSlug];

    // 3. Append row to index.md
    const indexPath = path.join(INPUTS_DIR, 'index.md');
    const newRow = `| ${today} | ${clientName} | ${filename} | ${signalType} | ${people} | ${keyPoints} |\n`;
    await fs.promises.appendFile(indexPath, newRow, 'utf-8');

    // 4. Append dated signal block to client _summary.md
    const summaryPath = path.join(clientDir, '_summary.md');
    const signalBlock = [
      '',
      `## ${today} — ${signalType}`,
      '',
      `- **Type:** ${signalType}`,
      `- **Discipline:** ${signalDiscipline}`,
      `- **Signal:** ${description.trim()}`,
      '',
    ].join('\n');

    await fs.promises.appendFile(summaryPath, signalBlock, 'utf-8');

    // 5. Regenerate root summary document
    buildAndWriteRootSummary(INPUTS_DIR);

    res.json({ ok: true, filename, client: clientSlug });
  } catch (err) {
    logger.error('Capture failed:', err);
    res.status(500).json({ error: 'Failed to capture signal', details: process.env.NODE_ENV === 'production' ? undefined : err.message });
  }
});

/**
 * GET /api/inputs
 * Returns all-clients index + per-client summary cards.
 * Served from cache; reloads automatically via chokidar on any data/inputs change.
 */
app.get('/api/inputs', (req, res) => {
  if (!cache.inputs) {
    return res.status(503).json({ error: 'Inputs data not loaded' });
  }
  res.json(cache.inputs);
});

/**
 * GET /api/inputs/_summary
 * Returns the root all-clients summary document (data/inputs/_summary.md).
 * Registered before /:client routes so "_summary" is never treated as a client slug.
 */
app.get('/api/inputs/_summary', (req, res) => {
  const summaryPath = path.join(INPUTS_DIR, '_summary.md');
  if (!fs.existsSync(summaryPath)) {
    return res.json({ content: '' });
  }
  try {
    const content = fs.readFileSync(summaryPath, 'utf-8');
    res.json({ content });
  } catch (err) {
    res.status(500).json({ error: 'Could not read summary' });
  }
});

/**
 * GET /api/inputs/translations
 * Cross-client list of all translations with their parsed Items arrays.
 * Reads fresh from disk on each request — no cache involvement.
 * Responds { translations: [{ filename, date, status, client, clientName, items }] }
 * sorted by date descending (filename prefix is YYYY-MM-DD-HHmmss, so lex sort works).
 *
 * Must be registered BEFORE /api/inputs/:client to prevent Express matching
 * the literal "translations" segment as a client slug.
 */
app.get('/api/inputs/translations', authMiddleware, (req, res) => {
  const allRows = [];

  for (const [slug, clientName] of Object.entries(KNOWN_CLIENTS)) {
    const translationList = listClientTranslations(slug, INPUTS_DIR);

    for (const { filename, date, status } of translationList) {
      // Read the file so we can parse items out of the ## Items section
      const content = readTranslation(slug, filename, INPUTS_DIR);
      const items   = content ? parseTranslationItems(content) : [];

      allRows.push({ filename, date, status, client: slug, clientName, items });
    }
  }

  // Sort newest-first using the full filename prefix (YYYY-MM-DD-HHmmss)
  allRows.sort((a, b) => b.filename.localeCompare(a.filename));

  res.json({ translations: allRows });
});

/**
 * GET /api/inputs/coverage
 * Per-client lists of translated vs. untranslated input files.
 * "Translated" = filename appears in at least one Source: line across all
 * translations for that client. Reads fresh from disk on each request.
 * Responds { clients: [{ slug, name, untranslated: string[], translated: string[] }] }
 *
 * Must be registered BEFORE /api/inputs/:client for the same routing reason above.
 */
app.get('/api/inputs/coverage', authMiddleware, (req, res) => {
  const result = [];

  for (const [slug, name] of Object.entries(KNOWN_CLIENTS)) {
    // --- Input file list from the per-client parser ---
    const clientData    = buildClientInputsResponse(slug, INPUTS_DIR);
    const inputFilenames = clientData
      ? clientData.inputs.map(row => path.basename(row.file))
      : [];

    // --- Accumulate all filenames referenced in any Source: line ---
    const covered = new Set();
    const translationList = listClientTranslations(slug, INPUTS_DIR);

    for (const { filename } of translationList) {
      const content = readTranslation(slug, filename, INPUTS_DIR);
      if (content) {
        for (const sourceName of parseTranslationSources(content)) {
          covered.add(sourceName);
        }
      }
    }

    // --- Partition input files into translated / untranslated ---
    const translated   = inputFilenames.filter(f => covered.has(f));
    const untranslated = inputFilenames.filter(f => !covered.has(f));

    result.push({ slug, name, untranslated, translated });
  }

  res.json({ clients: result });
});

// ─── Brief Routes ────────────────────────────────────────────────────────────
// All registered BEFORE /api/inputs/:client so 'brief' is never matched as a
// client slug by Express.

/**
 * GET /api/inputs/brief
 * List all brief items from data/inputs/brief/, parsed and sorted ascending.
 * Responds { items: [{ id, filename, title, type, status, clients, sources,
 *   created, linearId, linearUrl, description, ronsNotes }] }
 */
app.get('/api/inputs/brief', authMiddleware, (req, res) => {
  const items = listBriefItems(BRIEF_DIR);
  res.json({ items });
});

/**
 * GET /api/inputs/brief/:id
 * Return a single brief item by its ID (filename minus .md extension).
 * Responds { id, filename, title, type, status, clients, sources,
 *   created, linearId, linearUrl, description, ronsNotes }
 */
app.get('/api/inputs/brief/:id', authMiddleware, (req, res) => {
  if (!isSafeId(req.params.id)) return res.status(400).json({ error: 'Invalid brief ID' });
  const filename = `${req.params.id}.md`;
  const filePath = path.join(BRIEF_DIR, filename);

  if (!fs.existsSync(filePath)) {
    return res.status(404).json({ error: `Brief item not found: ${req.params.id}` });
  }

  const content = fs.readFileSync(filePath, 'utf-8');
  const parsed  = parseBriefItem(content);
  res.json({ id: req.params.id, filename, ...parsed });
});

/**
 * PUT /api/inputs/brief/:id
 * Update Ron's Notes for a brief item.
 * Body: { ronsNotes: string }
 * Responds { id, ronsNotes }
 */
app.put('/api/inputs/brief/:id', authMiddleware, async (req, res) => {
  if (!isSafeId(req.params.id)) return res.status(400).json({ error: 'Invalid brief ID' });
  const filename = `${req.params.id}.md`;
  const filePath = path.join(BRIEF_DIR, filename);

  if (!fs.existsSync(filePath)) {
    return res.status(404).json({ error: `Brief item not found: ${req.params.id}` });
  }

  const ronsNotes = (req.body.ronsNotes || '').trim();
  let content = fs.readFileSync(filePath, 'utf-8');

  // Replace everything after "## Ron's Notes\n" with the new notes
  const marker = "## Ron's Notes";
  const markerIdx = content.indexOf(marker);

  if (markerIdx === -1) {
    // Heading not found — append a new section
    content = content.trimEnd() + `\n\n${marker}\n\n${ronsNotes}\n`;
  } else {
    content = content.slice(0, markerIdx + marker.length) + `\n\n${ronsNotes}\n`;
  }

  await fs.promises.writeFile(filePath, content, 'utf-8');
  res.json({ id: req.params.id, ronsNotes });
});

/**
 * POST /api/inputs/brief
 * Create a new brief item promoted from the Signal Board.
 * Body: { type: string, text: string, clients: string[], sources: string[] }
 * Derives next zero-padded ID from existing file count.
 * Responds { id, filename }
 */
app.post('/api/inputs/brief', authMiddleware, async (req, res) => {
  const { type = 'Feature', text = '', clients = [], sources = [] } = req.body;

  if (!text.trim()) {
    return res.status(400).json({ error: 'text is required' });
  }

  // Derive next ID from existing .md file count (zero-padded to 3 digits)
  let existing = [];
  if (fs.existsSync(BRIEF_DIR)) {
    existing = fs.readdirSync(BRIEF_DIR).filter(f => f.endsWith('.md'));
  } else {
    fs.mkdirSync(BRIEF_DIR, { recursive: true });
  }
  const nextNum = existing.length + 1;
  const paddedId = String(nextNum).padStart(3, '0');

  // Generate slug: lowercase, non-alphanumeric → '-', collapse runs, truncate to 30
  const slug = text.toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 30);

  const typeSlug = (type || 'feature').toLowerCase().replace(/[^a-z0-9]+/g, '-');
  const filename = `${paddedId}-${typeSlug}-${slug}.md`;
  const id       = filename.replace(/\.md$/, '');
  const today    = new Date().toISOString().split('T')[0];

  const clientLine  = clients.join(', ');
  const sourceLine  = sources.join(', ');
  const titleText   = text.length > 60 ? text.slice(0, 60).trim() + '…' : text;

  const mdContent = `# ${titleText}

Type: ${type}
Status: New
Clients: ${clientLine}
Sources: ${sourceLine}
Created: ${today}
LinearId:
LinearUrl:

## Description

${text}

## Ron's Notes

`;

  await fs.promises.writeFile(path.join(BRIEF_DIR, filename), mdContent, 'utf-8');
  res.json({ id, filename });
});

/**
 * POST /api/inputs/brief/:id/push
 * Push a brief item to Linear via the GraphQL API.
 * Creates a new issue and writes LinearId, LinearUrl, Status back to the file.
 * Responds { linearId, linearUrl }
 * On Linear API error responds 502 { error: 'Linear push failed' }
 */
app.post('/api/inputs/brief/:id/push', authMiddleware, async (req, res) => {
  if (!isSafeId(req.params.id)) return res.status(400).json({ error: 'Invalid brief ID' });
  const filename = `${req.params.id}.md`;
  const filePath = path.join(BRIEF_DIR, filename);

  if (!fs.existsSync(filePath)) {
    return res.status(404).json({ error: `Brief item not found: ${req.params.id}` });
  }

  const content = fs.readFileSync(filePath, 'utf-8');
  const { title, description, clients } = parseBriefItem(content);

  // Build Linear GraphQL mutation
  const mutation = `
    mutation IssueCreate($input: IssueCreateInput!) {
      issueCreate(input: $input) {
        success
        issue {
          identifier
          url
        }
      }
    }
  `;

  const variables = {
    input: {
      title,
      description: `${description}\n\nClients: ${clients.join(', ')}`,
      teamId:      process.env.LINEAR_TEAM_ID,
      projectId:   process.env.LINEAR_PROJECT_ID,
      assigneeId:  process.env.LINEAR_ASSIGNEE_ID,
    },
  };

  try {
    const response = await fetch('https://api.linear.app/graphql', {
      method:  'POST',
      headers: {
        'Content-Type':  'application/json',
        'Authorization': process.env.LINEAR_API_KEY,
      },
      body: JSON.stringify({ query: mutation, variables }),
    });

    const json = await response.json();

    if (!json.data?.issueCreate?.success) {
      logger.error('[brief/push] Linear API error:', JSON.stringify(json.errors || json));
      return res.status(502).json({ error: 'Linear push failed' });
    }

    const issue = json.data.issueCreate.issue;

    // Write LinearId, LinearUrl, Status back to the markdown file
    let updated = content
      .replace(/^LinearId:.*$/m,  `LinearId: ${issue.identifier}`)
      .replace(/^LinearUrl:.*$/m, `LinearUrl: ${issue.url}`)
      .replace(/^Status:.*$/m,    `Status: In Linear`);

    await fs.promises.writeFile(filePath, updated, 'utf-8');

    res.json({ linearId: issue.identifier, linearUrl: issue.url });
  } catch (err) {
    logger.error('[brief/push] fetch error:', err);
    res.status(502).json({ error: 'Linear push failed' });
  }
});

// ─── End Brief Routes ─────────────────────────────────────────────────────────

// ─── Analyse Routes ───────────────────────────────────────────────────────────
// All registered BEFORE /api/inputs/:client so 'analyse' is never matched as
// a client slug by Express.

/**
 * GET /api/inputs/analyse
 * Cross-client list of all analyses with their parsed Items arrays.
 * Reads fresh from disk on each request — no cache involvement.
 * Responds { analyses: [{ client, clientName, filename, date, items: [...] }] }
 * sorted newest-first by filename prefix.
 *
 * Must be registered BEFORE /api/inputs/:client.
 */
app.get('/api/inputs/analyse', authMiddleware, (req, res) => {
  const allRows = [];

  for (const [slug, clientName] of Object.entries(KNOWN_CLIENTS)) {
    const analysisList = listClientAnalyses(slug, INPUTS_DIR);

    for (const { filename, date } of analysisList) {
      const content = readAnalysis(slug, filename, INPUTS_DIR);
      const items   = content ? parseAnalysisItems(content) : [];

      // Attach clientName to each item for downstream display
      const decoratedItems = items.map(item => ({ ...item, clientName, date }));

      allRows.push({ client: slug, clientName, filename, date, items: decoratedItems });
    }
  }

  // Sort newest-first using the full filename prefix (YYYY-MM-DD-HHmmss)
  allRows.sort((a, b) => b.filename.localeCompare(a.filename));

  res.json({ analyses: allRows });
});

/**
 * GET /api/inputs/analyse/coverage
 * Per-client lists of analysed vs. unanalysed input files.
 * "Analysed" = filename appears in the Source: line of at least one signal file.
 * Uses the same Source:-scanning logic as /api/inputs/coverage.
 * Responds { clients: [{ slug, name, unanalysed: string[], analysed: string[] }] }
 *
 * Must be registered BEFORE /api/inputs/:client.
 */
app.get('/api/inputs/analyse/coverage', authMiddleware, (req, res) => {
  const result = [];

  for (const [slug, name] of Object.entries(KNOWN_CLIENTS)) {
    // Input file list for this client
    const clientData     = buildClientInputsResponse(slug, INPUTS_DIR);
    const inputFilenames = clientData
      ? clientData.inputs.map(row => path.basename(row.file))
      : [];

    // Accumulate all filenames referenced in any Source: line of signal files
    const covered = new Set();
    const analysisList = listClientAnalyses(slug, INPUTS_DIR);

    for (const { filename } of analysisList) {
      const content = readAnalysis(slug, filename, INPUTS_DIR);
      if (content) {
        // Reuse parseTranslationSources — same Source: field format
        for (const sourceName of parseTranslationSources(content)) {
          covered.add(sourceName);
        }
      }
    }

    const analysed   = inputFilenames.filter(f => covered.has(f));
    const unanalysed = inputFilenames.filter(f => !covered.has(f));

    result.push({ slug, name, unanalysed, analysed });
  }

  res.json({ clients: result });
});

/**
 * POST /api/inputs/:client/analyse
 * Generate a new analysis document from one or more existing input files.
 * Body: { sourceFiles: string[] }  — basenames of files in data/inputs/{client}/
 *
 * 1. Validates client slug and sourceFiles list
 * 2. Reads file contents (skips binary)
 * 3. Calls generateAnalysis (claude-sonnet-4-6 + knowledge base)
 * 4. Writes result to data/inputs/{client}/signals/{timestamp}-analysis.md
 * 5. Responds { ok: true, filename, content }
 *
 * Must be registered BEFORE GET /api/inputs/:client to avoid route shadowing.
 */
app.post('/api/inputs/:client/analyse', aiLimiter, async (req, res) => {
  const clientSlug = req.params.client;

  if (!KNOWN_CLIENTS[clientSlug]) {
    return res.status(400).json({ error: `Unknown client slug '${clientSlug}'` });
  }

  const { sourceFiles } = req.body;
  if (!Array.isArray(sourceFiles) || sourceFiles.length === 0) {
    return res.status(400).json({ error: 'sourceFiles must be a non-empty array of filenames' });
  }

  // Validate each filename: basename only, no path separators
  for (const f of sourceFiles) {
    if (!f || typeof f !== 'string' || f.includes('/') || f.includes('\\')) {
      return res.status(400).json({ error: `Invalid filename: '${f}'. Must be a basename with no path separators.` });
    }
  }

  const clientDir = path.join(INPUTS_DIR, clientSlug);
  if (!fs.existsSync(clientDir)) {
    return res.status(404).json({ error: `Client directory not found: ${clientSlug}` });
  }

  // Read text files; skip binary (mirrors POST /api/inputs/:client/translations)
  const textExtensions = new Set(['.md', '.txt']);
  const sourceContents = [];
  const validFilenames = [];

  for (const filename of sourceFiles) {
    const filePath = path.join(clientDir, filename);
    if (!fs.existsSync(filePath)) {
      return res.status(400).json({ error: `Source file not found: ${filename}` });
    }
    const ext = path.extname(filename).toLowerCase();
    if (textExtensions.has(ext)) {
      sourceContents.push(fs.readFileSync(filePath, 'utf-8'));
      validFilenames.push(filename);
    }
    // Binary files silently skipped
  }

  if (validFilenames.length === 0) {
    return res.status(400).json({ error: 'No readable text files found in sourceFiles. Only .md and .txt are supported.' });
  }

  try {
    const clientName = KNOWN_CLIENTS[clientSlug];
    const content = await generateAnalysis(clientName, validFilenames, sourceContents);

    // Write to signals/ with YYYY-MM-DD-HHmmss timestamp to prevent collisions
    const now = new Date();
    const pad = n => String(n).padStart(2, '0');
    const timestamp = `${now.getFullYear()}-${pad(now.getMonth()+1)}-${pad(now.getDate())}-${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`;
    const filename = `${timestamp}-analysis.md`;

    const signalsDir = path.join(clientDir, 'signals');
    if (!fs.existsSync(signalsDir)) fs.mkdirSync(signalsDir, { recursive: true });
    await fs.promises.writeFile(path.join(signalsDir, filename), content, 'utf-8');

    res.json({ ok: true, filename, content });
  } catch (err) {
    logger.error('Analysis generation failed:', err);
    res.status(500).json({ error: 'Analysis generation failed', details: process.env.NODE_ENV === 'production' ? undefined : err.message });
  }
});

/**
 * GET /api/inputs/:client/analyse
 * List all analysis files for a client, sorted newest-first.
 * Responds { analyses: [{ filename, date, status }] }
 */
app.get('/api/inputs/:client/analyse', (req, res) => {
  const clientSlug = req.params.client;

  if (!KNOWN_CLIENTS[clientSlug]) {
    return res.status(400).json({ error: `Unknown client slug '${clientSlug}'` });
  }

  const analyses = listClientAnalyses(clientSlug, INPUTS_DIR);
  res.json({ analyses });
});

/**
 * GET /api/inputs/:client/analyse/:filename
 * Return the raw content of a single analysis file.
 * 404 if not found.
 * Responds { filename, content }
 */
app.get('/api/inputs/:client/analyse/:filename', (req, res) => {
  const clientSlug = req.params.client;
  const filename   = req.params.filename;

  if (!KNOWN_CLIENTS[clientSlug]) {
    return res.status(400).json({ error: `Unknown client slug '${clientSlug}'` });
  }
  if (!isSafeFilename(filename)) return res.status(400).json({ error: 'Invalid filename' });

  const content = readAnalysis(clientSlug, filename, INPUTS_DIR);
  if (content === null) {
    return res.status(404).json({ error: `Analysis file not found: ${filename}` });
  }

  res.json({ filename, content });
});

// ─── End Analyse Routes ───────────────────────────────────────────────────────

/**
 * GET /api/inputs/:client/:filename
 * Returns the raw content of a single input file.
 * Must be registered BEFORE /api/inputs/:client to avoid Express swallowing the second segment.
 */
const BINARY_EXTENSIONS = new Set(['.pdf', '.docx', '.doc', '.xlsx', '.xls', '.pptx', '.ppt', '.png', '.jpg', '.jpeg', '.gif', '.zip']);

app.get('/api/inputs/:client/:filename', (req, res) => {
  const slug     = req.params.client;
  const filename = req.params.filename;
  if (!KNOWN_CLIENTS[slug]) return res.status(400).json({ error: `Unknown client slug '${slug}'` });
  if (!isSafeFilename(filename)) return res.status(400).json({ error: 'Invalid filename' });
  const filePath = path.join(INPUTS_DIR, slug, filename);

  if (!fs.existsSync(filePath)) {
    return res.status(404).json({ error: 'File not found' });
  }

  const ext    = path.extname(filename).toLowerCase();
  const binary = BINARY_EXTENSIONS.has(ext);

  if (binary) {
    return res.json({ filename, content: null, binary: true, type: ext.replace('.', '') });
  }

  try {
    const content = fs.readFileSync(filePath, 'utf8');
    res.json({ filename, content, binary: false, type: ext.replace('.', '') || 'txt' });
  } catch (err) {
    res.status(500).json({ error: 'Could not read file' });
  }
});

/**
 * GET /api/inputs/:client
 * Returns full summary + inputs table for a single client.
 * Read live from disk (not cache) so newly uploaded files appear immediately.
 */
app.get('/api/inputs/:client', (req, res) => {
  const slug = req.params.client;
  if (!KNOWN_CLIENTS[slug]) return res.status(400).json({ error: `Unknown client slug '${slug}'` });
  const result = buildClientInputsResponse(slug, INPUTS_DIR);
  if (!result) {
    return res.status(404).json({ error: `Client '${slug}' not found in inputs directory` });
  }
  res.json(result);
});

// --- Translation Routes ---
// All routes read from / write to data/inputs/{client}/translations/ on each request.
// No cache involvement — translations are always served fresh from disk.

/**
 * POST /api/inputs/:client/translations
 * Generate a new translation document from one or more existing input files.
 * Body: { sourceFiles: string[] }   — basenames of files in data/inputs/{client}/
 *
 * 1. Validates client slug and sourceFiles list
 * 2. Reads file contents (skips binary files)
 * 3. Calls Claude to generate a structured translation
 * 4. Writes result to data/inputs/{client}/translations/{timestamp}-translation.md
 * 5. Responds { ok: true, filename, content }
 */
app.post('/api/inputs/:client/translations', aiLimiter, async (req, res) => {
  const clientSlug = req.params.client;

  if (!KNOWN_CLIENTS[clientSlug]) {
    return res.status(400).json({ error: `Unknown client slug '${clientSlug}'` });
  }

  const { sourceFiles } = req.body;
  if (!Array.isArray(sourceFiles) || sourceFiles.length === 0) {
    return res.status(400).json({ error: 'sourceFiles must be a non-empty array of filenames' });
  }

  // Validate each filename: basename only, no path separators
  for (const f of sourceFiles) {
    if (!f || typeof f !== 'string' || f.includes('/') || f.includes('\\')) {
      return res.status(400).json({ error: `Invalid filename: '${f}'. Must be a basename with no path separators.` });
    }
  }

  const clientDir = path.join(INPUTS_DIR, clientSlug);
  if (!fs.existsSync(clientDir)) {
    return res.status(404).json({ error: `Client directory not found: ${clientSlug}` });
  }

  // Read text files; skip binary
  const textExtensions = new Set(['.md', '.txt']);
  const sourceContents = [];
  const validFilenames = [];

  for (const filename of sourceFiles) {
    const filePath = path.join(clientDir, filename);
    if (!fs.existsSync(filePath)) {
      return res.status(400).json({ error: `Source file not found: ${filename}` });
    }
    const ext = path.extname(filename).toLowerCase();
    if (textExtensions.has(ext)) {
      sourceContents.push(fs.readFileSync(filePath, 'utf-8'));
      validFilenames.push(filename);
    }
    // Binary files are silently skipped (they provide no text to translate)
  }

  if (validFilenames.length === 0) {
    return res.status(400).json({ error: 'No readable text files found in sourceFiles. Only .md and .txt are supported.' });
  }

  try {
    const clientName = KNOWN_CLIENTS[clientSlug];
    const content = await generateTranslation(clientName, validFilenames, sourceContents);

    // Write to translations/ with YYYY-MM-DD-HHmmss timestamp to prevent collisions
    const now = new Date();
    const pad = n => String(n).padStart(2, '0');
    const timestamp = `${now.getFullYear()}-${pad(now.getMonth()+1)}-${pad(now.getDate())}-${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`;
    const filename = `${timestamp}-translation.md`;

    const translationsDir = path.join(clientDir, 'translations');
    if (!fs.existsSync(translationsDir)) fs.mkdirSync(translationsDir, { recursive: true });
    await fs.promises.writeFile(path.join(translationsDir, filename), content, 'utf-8');

    res.json({ ok: true, filename, content });
  } catch (err) {
    logger.error('Translation generation failed:', err);
    res.status(500).json({ error: 'Translation generation failed', details: process.env.NODE_ENV === 'production' ? undefined : err.message });
  }
});

/**
 * GET /api/inputs/:client/translations
 * List all translation files for a client, sorted newest-first.
 * Responds { translations: [{ filename, date, status }] }
 */
app.get('/api/inputs/:client/translations', (req, res) => {
  const clientSlug = req.params.client;

  if (!KNOWN_CLIENTS[clientSlug]) {
    return res.status(400).json({ error: `Unknown client slug '${clientSlug}'` });
  }

  const clientDir = path.join(INPUTS_DIR, clientSlug);
  if (!fs.existsSync(clientDir)) {
    return res.status(404).json({ error: `Client directory not found: ${clientSlug}` });
  }

  const translations = listClientTranslations(clientSlug, INPUTS_DIR);
  res.json({ translations });
});

/**
 * GET /api/inputs/:client/translations/:filename
 * Return the raw content of a single translation file.
 * Responds { filename, content }
 */
app.get('/api/inputs/:client/translations/:filename', (req, res) => {
  const clientSlug = req.params.client;
  const filename   = req.params.filename;

  if (!KNOWN_CLIENTS[clientSlug]) {
    return res.status(400).json({ error: `Unknown client slug '${clientSlug}'` });
  }
  if (!isSafeFilename(filename) || !filename.endsWith('.md')) {
    return res.status(400).json({ error: 'Invalid filename. Must be a .md basename with no path separators.' });
  }

  const content = readTranslation(clientSlug, filename, INPUTS_DIR);
  if (content === null) {
    return res.status(404).json({ error: `Translation not found: ${filename}` });
  }

  res.json({ filename, content });
});

/**
 * PUT /api/inputs/:client/translations/:filename
 * Overwrite a translation file with edited content.
 * Body: { content: string }
 */
app.put('/api/inputs/:client/translations/:filename', async (req, res) => {
  const clientSlug = req.params.client;
  const filename   = req.params.filename;

  if (!KNOWN_CLIENTS[clientSlug]) {
    return res.status(400).json({ error: `Unknown client slug '${clientSlug}'` });
  }
  if (!isSafeFilename(filename) || !filename.endsWith('.md')) {
    return res.status(400).json({ error: 'Invalid filename. Must be a .md basename with no path separators.' });
  }

  const { content } = req.body;
  if (!content || typeof content !== 'string' || content.trim().length === 0) {
    return res.status(400).json({ error: 'content must be a non-empty string' });
  }

  const filePath = path.join(INPUTS_DIR, clientSlug, 'translations', filename);
  if (!fs.existsSync(filePath)) {
    return res.status(404).json({ error: `Translation not found: ${filename}` });
  }

  try {
    await fs.promises.writeFile(filePath, content, 'utf-8');
    res.json({ ok: true });
  } catch (err) {
    logger.error('Translation save failed:', err);
    res.status(500).json({ error: 'Failed to save translation', details: process.env.NODE_ENV === 'production' ? undefined : err.message });
  }
});

/**
 * POST /api/inputs/:client/translations/:filename/polish
 * Rewrite an existing translation using Claude for clarity and conciseness.
 * Overwrites the file with the polished content.
 * Responds { ok: true, content }
 */
app.post('/api/inputs/:client/translations/:filename/polish', aiLimiter, async (req, res) => {
  const clientSlug = req.params.client;
  const filename   = req.params.filename;

  if (!KNOWN_CLIENTS[clientSlug]) {
    return res.status(400).json({ error: `Unknown client slug '${clientSlug}'` });
  }
  if (!isSafeFilename(filename) || !filename.endsWith('.md')) {
    return res.status(400).json({ error: 'Invalid filename. Must be a .md basename with no path separators.' });
  }

  const existing = readTranslation(clientSlug, filename, INPUTS_DIR);
  if (existing === null) {
    return res.status(404).json({ error: `Translation not found: ${filename}` });
  }

  try {
    const polished = await polishTranslation(existing);
    const filePath = path.join(INPUTS_DIR, clientSlug, 'translations', filename);
    await fs.promises.writeFile(filePath, polished, 'utf-8');
    res.json({ ok: true, content: polished });
  } catch (err) {
    logger.error('Translation polish failed:', err);
    res.status(500).json({ error: 'Polish failed', details: process.env.NODE_ENV === 'production' ? undefined : err.message });
  }
});

// --- Signal Feed Builder ---
function buildSignalFeed(clients, systemLog, intake, inputs) {
  const events = [];
  const now = new Date();
  const today = now.toISOString().split('T')[0];

  // 1. Client interactions — short summary
  for (const client of clients) {
    for (const ix of (client.interactionHistory || [])) {
      if (!ix.date) continue;
      // Truncate summary to first sentence or 80 chars
      const short = truncSignal(ix.summary);
      events.push({ date: ix.date, client: client.name, text: `${client.name}: ${short}`, icon: mapSourceToIcon(ix.source) });
    }
  }

  // 2. Client issues — open/resolved
  for (const client of clients) {
    for (const issue of (client.issueLog || [])) {
      const date = issue.logged || issue.date;
      if (!date) continue;
      const status = (issue.status || '').toLowerCase();
      const verb = status.includes('resolved') ? 'Resolved' : 'Open';
      events.push({ date, client: client.name, text: `${client.name}: ${verb} — ${truncSignal(issue.title)}`, icon: verb === 'Resolved' ? 'check' : 'issue' });
    }
  }

  // 3. Intake signals (parsed checklists)
  if (intake && intake.signals) {
    for (const sig of intake.signals) {
      if (!sig.date) continue;
      const gaps = sig.gaps ? `${sig.gaps} gaps` : '';
      const items = sig.items ? `${sig.items} items` : '';
      const detail = [items, gaps].filter(Boolean).join(', ');
      const clientName = sig.client || 'Unknown';
      events.push({ date: sig.date, client: clientName, text: `${clientName}: Intake — ${sig.inputType || 'signal'}${detail ? ' (' + detail + ')' : ''}`, icon: 'activity' });
    }
  }

  // 4. Inputs (captures, notes, briefs)
  if (inputs && inputs.index) {
    for (const inp of inputs.index) {
      if (!inp.date) continue;
      const clientName = inp.client || 'General';
      const type = inp.type || 'note';
      const points = inp.keyPoints || '';
      const short = truncSignal(points || inp.file || '');
      events.push({ date: inp.date, client: clientName, text: `${clientName}: ${type} — ${short}`, icon: 'email' });
    }
  }

  // 5. System log
  for (const entry of systemLog) {
    if (!entry.date) continue;
    events.push({ date: entry.date, client: null, text: truncSignal(entry.description), icon: mapTypeToIcon(entry.type) });
  }

  // 6. Commercial signals (renewal, expansion, adoption gaps)
  for (const client of clients) {
    const commercial = client.commercial || {};
    const ds = client.deploymentState || {};
    const issues = client.issueLog || [];
    const renewalDate = commercial.renewalDateParsed ? new Date(commercial.renewalDateParsed) : null;
    const adoptionTarget = commercial.adoptionTarget || null;
    const adoptionPercent = ds.adoptionPercent || null;

    if (renewalDate) {
      const days = Math.ceil((renewalDate - now) / 86400000);
      if (days > 0 && days < 90) {
        events.push({ date: today, client: client.name, text: `${client.name}: Renewal in ${days}d${adoptionPercent != null ? `, ${adoptionPercent}% adoption` : ''}`, icon: 'renewal' });
      }
    }

    const openBlockers = issues.filter(i => i.severity === 'blocking' && i.status && !i.status.toLowerCase().includes('resolved'));
    const daysToRenewal = renewalDate ? Math.ceil((renewalDate - now) / 86400000) : null;
    if (adoptionTarget && adoptionPercent != null && adoptionPercent >= adoptionTarget
        && openBlockers.length === 0 && (daysToRenewal == null || daysToRenewal > 90)) {
      events.push({ date: today, client: client.name, text: `${client.name}: Expansion ready — ${commercial.expansionPotential || 'talk to buyer'}`, icon: 'expansion' });
    }

    const adoptionByFeature = ds.adoptionByFeature || [];
    if (adoptionByFeature.length > 0 && adoptionPercent != null) {
      for (const feat of adoptionByFeature) {
        const gap = adoptionPercent - feat.percent;
        if (gap > 15) {
          events.push({ date: today, client: client.name, text: `${client.name}: ${feat.feature} at ${feat.percent}%, ${gap}% below avg`, icon: 'alert' });
        }
      }
    }
  }

  // Sort newest first, take top 20
  events.sort((a, b) => b.date.localeCompare(a.date));
  return events.slice(0, 20).map(e => ({ ...e, time: relativeTime(e.date, now) }));
}

/** Truncate a string to ~80 chars at a word boundary */
function truncSignal(str) {
  if (!str) return '';
  const clean = str.replace(/\n/g, ' ').trim();
  if (clean.length <= 80) return clean;
  return clean.slice(0, 77).replace(/\s+\S*$/, '') + '…';
}

function mapSourceToIcon(source) {
  const s = (source || '').toLowerCase();
  if (s.includes('email')) return 'email';
  if (s.includes('call')) return 'call';
  if (s.includes('issue') || s.includes('log_issue')) return 'alert';
  if (s.includes('resolve')) return 'check';
  if (s.includes('milestone')) return 'milestone';
  if (s.includes('status')) return 'chart';
  if (s.includes('deploy') || s.includes('plan')) return 'plan';
  if (s.includes('intel')) return 'search';
  if (s.includes('feature')) return 'feature';
  if (s.includes('bd') || s.includes('referral')) return 'inbox';
  if (s.includes('origin')) return 'plus';
  return 'activity';
}

function mapTypeToIcon(type) {
  switch ((type || '').toUpperCase()) {
    case 'PIVOT': return 'warning';
    case 'PLAYBOOK': return 'book';
    case 'RULE': return 'shield';
    case 'REVIEW': return 'review';
    case 'INIT': return 'plus';
    default: return 'activity';
  }
}

function relativeTime(dateStr, now) {
  const date = new Date(dateStr);
  if (isNaN(date.getTime())) return dateStr;

  const diffMs = now - date;
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  const diffWeeks = Math.floor(diffDays / 7);

  if (diffHours < 1) return 'just now';
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  if (diffWeeks < 4) return `${diffWeeks}w ago`;
  return dateStr;
}

// --- Deployments Routes ---

// Full deployments response: priority queue + risks + features + client timelines
app.get('/api/deployments', (req, res) => {
  if (!cache.deployments) {
    return res.status(503).json({ error: 'Deployments data not loaded' });
  }
  res.json(cache.deployments);
});

/**
 * POST /api/deployments/reprioritize
 * Writes a priority override to a client's markdown file.
 * Body: { clientSlug, manualPriority?, reason }
 */
app.post('/api/deployments/reprioritize', (req, res) => {
  const { clientSlug, manualPriority, reason } = req.body;
  if (!clientSlug || !reason) {
    return res.status(400).json({ error: 'Missing required fields: clientSlug, reason' });
  }

  const filePath = path.join(DATA_DIR, 'clients', `${clientSlug}.md`);
  if (!fs.existsSync(filePath)) {
    return res.status(404).json({ error: `Client file not found: ${clientSlug}` });
  }

  const content = fs.readFileSync(filePath, 'utf-8');
  const today = new Date().toISOString().split('T')[0];

  // Check if Priority Override section already exists
  const overrideHeader = '## Priority Override';
  const overrideIdx = content.indexOf(overrideHeader);

  const overrideBlock = [
    '',
    overrideHeader,
    `- **Set:** ${today}`,
    manualPriority ? `- **Priority:** ${manualPriority}` : null,
    `- **Reason:** ${reason}`,
    `- **Set by:** DS`,
    '',
  ].filter(l => l !== null).join('\n');

  let updated;
  if (overrideIdx !== -1) {
    // Replace existing override section (up to next ## heading or EOF)
    const afterOverride = content.slice(overrideIdx + overrideHeader.length);
    const nextSection = afterOverride.match(/\n## /);
    const endPos = nextSection
      ? overrideIdx + overrideHeader.length + nextSection.index
      : content.length;
    updated = content.slice(0, overrideIdx) + overrideBlock + content.slice(endPos);
  } else {
    // Append before the last section (Playbook Contributions or Champions)
    const playbookIdx = content.indexOf('## Playbook Contributions');
    const insertPos = playbookIdx !== -1 ? playbookIdx : content.length;
    updated = content.slice(0, insertPos) + overrideBlock + '\n' + content.slice(insertPos);
  }

  fs.writeFileSync(filePath, updated, 'utf-8');
  res.json({ success: true, message: `Priority override set for ${clientSlug}` });
});

/**
 * POST /api/deployments/flag-risk
 * Appends a new risk to the client's Risk Register table.
 * Calls Claude to generate an action plan.
 * Body: { clientSlug, description, severity }
 */
app.post('/api/deployments/flag-risk', async (req, res) => {
  const { clientSlug, description, severity } = req.body;
  if (!clientSlug || !description || !severity) {
    return res.status(400).json({ error: 'Missing required fields: clientSlug, description, severity' });
  }
  if (!['blocking', 'degrading', 'monitoring'].includes(severity)) {
    return res.status(400).json({ error: 'severity must be: blocking, degrading, or monitoring' });
  }

  const filePath = path.join(DATA_DIR, 'clients', `${clientSlug}.md`);
  if (!fs.existsSync(filePath)) {
    return res.status(404).json({ error: `Client file not found: ${clientSlug}` });
  }

  // Read resolution patterns for context
  let resolutionContent = '';
  try {
    resolutionContent = fs.readFileSync(path.join(DATA_DIR, 'playbook', 'resolution_patterns.md'), 'utf-8');
  } catch (_) { /* proceed without patterns */ }

  // Append risk row to Risk Register table
  const content = fs.readFileSync(filePath, 'utf-8');
  const riskHeader = '### Risk Register';
  const riskIdx = content.indexOf(riskHeader);

  if (riskIdx !== -1) {
    // Find the end of the risk table (next ### or ## heading)
    const afterRisk = content.slice(riskIdx + riskHeader.length);
    const tableEnd = afterRisk.match(/\n(?:###? )/);
    const insertPos = tableEnd
      ? riskIdx + riskHeader.length + tableEnd.index
      : content.length;

    const impactMap = { blocking: 'High', degrading: 'Medium', monitoring: 'Low' };
    const newRow = `| ${description} | Medium | ${impactMap[severity]} | To be determined | Active |\n`;
    const updated = content.slice(0, insertPos) + newRow + content.slice(insertPos);
    fs.writeFileSync(filePath, updated, 'utf-8');
  }

  // Generate action plan via Claude
  const clientName = cache.clients.get(clientSlug)?.name || clientSlug;
  try {
    const message = await anthropic.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 512,
      system: 'You are a deployment strategist for an AEC construction tech company. Generate a concise action plan for a deployment risk. Include: 1) Recommended response (2-3 sentences), 2) Matched resolution pattern from the playbook if applicable, 3) Draft comms (short email template or call agenda). Be direct and actionable. End your response with a line: `Suggested deadline: YYYY-MM-DD` — choose a date based on the risk severity and specifics.',
      messages: [{
        role: 'user',
        content: `Client: ${clientName}\nRisk: ${description}\nSeverity: ${severity}\n\nPlaybook resolution patterns:\n${resolutionContent.slice(0, 3000)}`,
      }],
    });

    const rawActionPlanText = message.content[0].text;

    // Extract Claude-suggested deadline from the response, fall back to today + 7 days
    const deadlineMatch = rawActionPlanText.match(/Suggested deadline:\s*(\d{4}-\d{2}-\d{2})/);
    let deadline;
    if (deadlineMatch) {
      deadline = deadlineMatch[1];
    } else {
      const fallbackDate = new Date();
      fallbackDate.setDate(fallbackDate.getDate() + 7);
      deadline = fallbackDate.toISOString().split('T')[0];
    }

    // Strip the deadline line from the body so it's not duplicated
    const actionPlanText = rawActionPlanText
      .replace(/\n?Suggested deadline:\s*\d{4}-\d{2}-\d{2}\s*$/, '')
      .trimEnd();

    // Persist action plan to client markdown under the risk entry
    try {
      const currentContent = fs.readFileSync(filePath, 'utf-8');
      const now = new Date();
      const datetime = `${now.toISOString().split('T')[0]}T${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
      const actionPlanBlock = `\n### Action Plan — ${datetime} | Status: Open | Deadline: ${deadline}\n${actionPlanText}\n`;

      // Append after the Risk Register section (before the next ## heading)
      const riskHeaderPos = currentContent.indexOf('### Risk Register');
      if (riskHeaderPos !== -1) {
        const afterRiskHeader = currentContent.slice(riskHeaderPos + '### Risk Register'.length);
        const nextSection = afterRiskHeader.match(/\n(?:## )/);
        const insertAt = nextSection
          ? riskHeaderPos + '### Risk Register'.length + nextSection.index
          : currentContent.length;
        const withPlan = currentContent.slice(0, insertAt) + actionPlanBlock + currentContent.slice(insertAt);
        fs.writeFileSync(filePath, withPlan, 'utf-8');
      }
    } catch (writeErr) {
      logger.error('Failed to persist action plan:', writeErr.message);
    }

    res.json({
      success: true,
      actionPlan: actionPlanText,
      risk: { clientSlug, description, severity },
    });
  } catch (err) {
    logger.error('Action plan generation failed:', err.message);
    res.json({
      success: true,
      actionPlan: `Risk flagged for ${clientName}. Action plan generation unavailable — review manually.`,
      risk: { clientSlug, description, severity },
      error: 'AI generation failed',
    });
  }
});

/**
 * PATCH /api/deployments/action-plans/status
 * Updates the status of an action plan in the client markdown file.
 * Body: { clientSlug, date, status } where status is "Open" | "In Progress" | "Completed"
 */
app.post('/api/deployments/action-plans/status', (req, res) => {
  const { clientSlug, date, status } = req.body;
  if (!clientSlug || !date || !status) {
    return res.status(400).json({ error: 'Missing required fields: clientSlug, date, status' });
  }
  const validStatuses = ['Open', 'In Progress', 'Completed'];
  if (!validStatuses.includes(status)) {
    return res.status(400).json({ error: `status must be one of: ${validStatuses.join(', ')}` });
  }

  const filePath = path.join(DATA_DIR, 'clients', `${clientSlug}.md`);
  if (!fs.existsSync(filePath)) {
    return res.status(404).json({ error: `Client file not found: ${clientSlug}` });
  }

  const content = fs.readFileSync(filePath, 'utf-8');

  // Find the action plan heading that contains this datetime
  const escapedDate = date.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const headingRegex = new RegExp(
    `(### Action Plan — ${escapedDate}\\s*\\|\\s*Status:\\s*)(\\w[\\w ]*\\w)(\\s*\\|)`,
  );
  const match = content.match(headingRegex);

  if (!match) {
    return res.status(404).json({ error: `Action plan not found for date: ${date}` });
  }

  const updated = content.replace(headingRegex, `$1${status}$3`);
  fs.writeFileSync(filePath, updated, 'utf-8');

  res.json({ success: true, clientSlug, date, status });
});

/**
 * POST /api/deployments/advance-phase
 * Checks success criteria and returns eligibility + gaps.
 * If eligible, advances the phase in the client markdown.
 * Body: { clientSlug }
 */
app.post('/api/deployments/advance-phase', async (req, res) => {
  const { clientSlug } = req.body;
  if (!clientSlug) {
    return res.status(400).json({ error: 'Missing required field: clientSlug' });
  }

  const client = cache.clients.get(clientSlug);
  if (!client) {
    return res.status(404).json({ error: `Client not found: ${clientSlug}` });
  }

  const ds = client.deploymentState || {};
  const commercial = client.commercial || {};
  const adoptionPercent = ds.adoptionPercent || 0;
  const adoptionTarget = commercial.adoptionTarget || 75;

  // Check success criteria
  const gaps = [];
  if (adoptionPercent < adoptionTarget) {
    gaps.push({ criteria: 'Adoption', current: `${adoptionPercent}%`, target: `${adoptionTarget}%` });
  }

  // Check for open blocking issues
  const issues = client.issueLog || [];
  const blockers = issues.filter(i =>
    i.severity === 'blocking' && i.status && !i.status.toLowerCase().includes('resolved')
  );
  if (blockers.length > 0) {
    gaps.push({ criteria: 'Blocking issues', current: `${blockers.length} open`, target: '0' });
  }

  const eligible = gaps.length === 0;

  if (!eligible) {
    return res.json({ eligible: false, gaps });
  }

  // Generate kickoff brief via Claude
  try {
    const message = await anthropic.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 512,
      system: 'You are a deployment strategist. Generate a concise Phase kickoff brief for a client phase transition. Include: features coming next, new targets, what the client needs to know. Format as markdown with clear sections.',
      messages: [{
        role: 'user',
        content: `Client: ${client.name}\nCurrent phase: ${ds.phase}\nAdoption: ${adoptionPercent}%\nFeatures live: ${ds.featuresLive || 'N/A'}\nPlanned features: ${ds.featuresPlanned || ds.featuresPlannedPhase2 || 'N/A'}`,
      }],
    });

    res.json({
      eligible: true,
      gaps: [],
      brief: message.content[0].text,
    });
  } catch (err) {
    logger.error('Phase brief generation failed:', err.message);
    res.json({
      eligible: true,
      gaps: [],
      brief: `Phase transition approved for ${client.name}. Brief generation unavailable — draft manually.`,
      error: 'AI generation failed',
    });
  }
});

/**
 * POST /api/deployments/assign-feature
 * Assigns a feature to a client's target phase.
 * Body: { featureId, clientSlug, targetPhase }
 */
app.post('/api/deployments/assign-feature', (req, res) => {
  const { featureId, clientSlug, targetPhase } = req.body;
  if (!featureId || !clientSlug || !targetPhase) {
    return res.status(400).json({ error: 'Missing required fields: featureId, clientSlug, targetPhase' });
  }

  const filePath = path.join(DATA_DIR, 'clients', `${clientSlug}.md`);
  if (!fs.existsSync(filePath)) {
    return res.status(404).json({ error: `Client file not found: ${clientSlug}` });
  }

  // Find the feature name from its ID
  const { FEATURES } = require('./parsers/deployments');
  const feature = FEATURES.find(f => f.id === featureId);
  if (!feature) {
    return res.status(400).json({ error: `Unknown feature: ${featureId}` });
  }

  const content = fs.readFileSync(filePath, 'utf-8');

  // Find the deployment plan section and append to the target phase
  const phaseHeader = `### ${targetPhase}`;
  const phaseIdx = content.indexOf(phaseHeader);

  if (phaseIdx === -1) {
    // If exact phase header not found, append to Deployment Plan section
    const planHeader = '## Deployment Plan';
    const planIdx = content.indexOf(planHeader);
    if (planIdx === -1) {
      return res.status(400).json({ error: 'Deployment Plan section not found in client file' });
    }

    // Find end of deployment plan section
    const afterPlan = content.slice(planIdx + planHeader.length);
    const nextSection = afterPlan.match(/\n## /);
    const insertPos = nextSection
      ? planIdx + planHeader.length + nextSection.index
      : content.length;

    const assignBlock = `\n- ${feature.name} (assigned ${new Date().toISOString().split('T')[0]})\n`;
    const updated = content.slice(0, insertPos) + assignBlock + content.slice(insertPos);
    fs.writeFileSync(filePath, updated, 'utf-8');
  } else {
    // Find end of the target phase section
    const afterPhase = content.slice(phaseIdx + phaseHeader.length);
    const nextPhaseOrSection = afterPhase.match(/\n###? /);
    const insertPos = nextPhaseOrSection
      ? phaseIdx + phaseHeader.length + nextPhaseOrSection.index
      : content.length;

    const assignLine = `\n- ${feature.name} (assigned ${new Date().toISOString().split('T')[0]})`;
    const updated = content.slice(0, insertPos) + assignLine + content.slice(insertPos);
    fs.writeFileSync(filePath, updated, 'utf-8');
  }

  res.json({
    success: true,
    message: `${feature.name} assigned to ${clientSlug} in ${targetPhase}`,
  });
});

/**
 * POST /api/deployments/mark-ready
 * Updates a feature's status to "Ready to pilot" in structured_product.md.
 * Body: { featureId }
 */
app.post('/api/deployments/mark-ready', (req, res) => {
  const { featureId } = req.body;
  if (!featureId) {
    return res.status(400).json({ error: 'Missing required field: featureId' });
  }

  const { FEATURES } = require('./parsers/deployments');
  const feature = FEATURES.find(f => f.id === featureId);
  if (!feature) {
    return res.status(400).json({ error: `Unknown feature: ${featureId}` });
  }

  // Read structured_product.md and update the feature status
  const productPath = path.join(DATA_DIR, 'knowledge', 'structured_product.md');
  if (!fs.existsSync(productPath)) {
    return res.status(404).json({ error: 'structured_product.md not found' });
  }

  const content = fs.readFileSync(productPath, 'utf-8');

  // Find the feature's status line and update it
  // Features in structured_product.md have format: ### N. Feature Name\n\n- **Status:** X
  const featureNamePattern = feature.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const statusRegex = new RegExp(
    `(### \\d+\\.\\s+${featureNamePattern}[\\s\\S]*?- \\*\\*Status:\\*\\*)\\s+(.+)`,
    'i'
  );

  const match = content.match(statusRegex);
  if (match) {
    const updated = content.replace(statusRegex, `$1 Ready to pilot`);
    fs.writeFileSync(productPath, updated, 'utf-8');
  }

  // Return notification payload
  res.json({
    success: true,
    message: `${feature.name} marked as ready to pilot`,
    notification: {
      type: 'feature-ready',
      featureId,
      featureName: feature.name,
      timestamp: new Date().toISOString(),
    },
  });
});

// --- Static file serving (production) ---
const FRONTEND_DIST = path.resolve(__dirname, '..', 'frontend', 'dist');
app.use(express.static(FRONTEND_DIST));

// Generated assets are NOT served statically — all access goes through
// authenticated /api/assets/:id/html and /api/assets/:id/pdf routes.

app.get('*', (req, res) => {
  res.sendFile(path.join(FRONTEND_DIST, 'index.html'));
});

// --- Startup ---
loadAllData();
buildAndWriteRootSummary(INPUTS_DIR);

// File watcher
// Watch markdown and text files across data/ (narrowed to avoid triggering on binary files)
const watcher = chokidar.watch([
  path.join(DATA_DIR, '**/*.md'),
  path.join(DATA_DIR, 'inputs', '**/*.{md,txt}'),
], {
  ignoreInitial: true,
  awaitWriteFinish: { stabilityThreshold: 300, pollInterval: 100 },
});

watcher.on('change', reloadFile);
watcher.on('add', reloadFile);
watcher.on('unlink', (filePath) => {
  const relative = path.relative(DATA_DIR, filePath);
  if (relative.startsWith('clients/')) {
    const filename = path.basename(filePath, '.md');
    cache.clients.delete(filename);
    logger.info(`  Removed client: ${filename}`);
  }
});

// ── Feedback → Linear ──────────────────────────────────────────────────────
app.post('/api/feedback', authMiddleware, async (req, res) => {
  const { message } = req.body;
  if (!message || !message.trim()) {
    return res.status(400).json({ error: 'Message is required' });
  }

  // Create Linear issue in DS-OS Requests project
  const mutation = `
    mutation IssueCreate($input: IssueCreateInput!) {
      issueCreate(input: $input) {
        success
        issue { identifier url }
      }
    }
  `;

  const variables = {
    input: {
      title: message.trim().slice(0, 120),
      description: message.trim(),
      teamId: process.env.LINEAR_TEAM_ID,
      ...(process.env.LINEAR_REQUESTS_PROJECT_ID && { projectId: process.env.LINEAR_REQUESTS_PROJECT_ID }),
      assigneeId: process.env.LINEAR_ASSIGNEE_ID,
    },
  };

  try {
    const response = await fetch('https://api.linear.app/graphql', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': process.env.LINEAR_API_KEY,
      },
      body: JSON.stringify({ query: mutation, variables }),
    });

    const data = await response.json();
    if (data.errors) {
      logger.error('Linear API error:', data.errors);
      return res.status(502).json({ error: 'Failed to create Linear issue' });
    }

    const issue = data.data.issueCreate.issue;
    logger.info(`Feedback → Linear: ${issue.identifier}`);
    res.json({ linearId: issue.identifier, linearUrl: issue.url });
  } catch (err) {
    logger.error('Linear request failed:', err.message);
    res.status(502).json({ error: 'Failed to reach Linear' });
  }
});

// --- Startup env var validation (warn, don't crash — keeps demo runnable) ---
if (!process.env.ANTHROPIC_API_KEY) {
  logger.warn('[STARTUP] ANTHROPIC_API_KEY not set — AI features will fail');
}
if (!process.env.LINEAR_API_KEY) {
  logger.warn('[STARTUP] LINEAR_API_KEY not set — Linear push will fail');
}

app.listen(PORT, () => {
  logger.info(`\nStructured AI DS-OS API running on http://localhost:${PORT}`);
  logger.info(`Auth: JWT (Bearer token)`);
  logger.info(`Watching ${DATA_DIR} for changes\n`);
  logger.info('Endpoints:');
  logger.info(`  GET  /api/health`);
  logger.info(`  POST /api/auth/login`);
  logger.info(`  GET  /api/overview`);
  logger.info(`  GET  /api/clients`);
  logger.info(`  GET  /api/clients/:slug`);
  logger.info(`  GET  /api/playbook`);
  logger.info(`  GET  /api/methods`);
  logger.info(`  GET  /api/system/log`);
  logger.info(`  GET  /api/knowledge`);
  logger.info(`  GET  /api/knowledge/:section`);
  logger.info(`  GET  /api/assets`);
  logger.info(`  GET  /api/assets/:id`);
  logger.info(`  GET  /api/assets/:id/html`);
  logger.info(`  GET  /api/assets/:id/pdf`);
  logger.info(`  POST /api/assets/generate`);
  logger.info(`  POST /api/assets/:id/regenerate`);
  logger.info(`  POST /api/assets/:id/approve`);
  logger.info(`  POST /api/assets/generate-brief`);
  logger.info(`  DELETE /api/assets/:id`);
  logger.info(`  GET  /api/intake`);
  logger.info(`  GET  /api/intake/patterns`);
  logger.info(`  POST /api/inputs/upload`);
  logger.info(`  GET  /api/inputs`);
  logger.info(`  GET  /api/inputs/translations`);
  logger.info(`  GET  /api/inputs/coverage`);
  logger.info(`  GET  /api/inputs/brief`);
  logger.info(`  GET  /api/inputs/brief/:id`);
  logger.info(`  PUT  /api/inputs/brief/:id`);
  logger.info(`  POST /api/inputs/brief`);
  logger.info(`  POST /api/inputs/brief/:id/push`);
  logger.info(`  GET  /api/inputs/:client/:filename`);
  logger.info(`  GET  /api/inputs/:client`);
  logger.info(`  POST /api/inputs/:client/translations`);
  logger.info(`  GET  /api/inputs/:client/translations`);
  logger.info(`  GET  /api/inputs/:client/translations/:filename`);
  logger.info(`  PUT  /api/inputs/:client/translations/:filename`);
  logger.info(`  POST /api/inputs/:client/translations/:filename/polish`);
  logger.info(`  GET  /api/inputs/analyse`);
  logger.info(`  GET  /api/inputs/analyse/coverage`);
  logger.info(`  POST /api/inputs/:client/analyse`);
  logger.info(`  GET  /api/inputs/:client/analyse`);
  logger.info(`  GET  /api/inputs/:client/analyse/:filename`);
  logger.info(`  GET  /api/deployments`);
  logger.info(`  POST /api/deployments/reprioritize`);
  logger.info(`  POST /api/deployments/flag-risk`);
  logger.info(`  POST /api/deployments/action-plans/status`);
  logger.info(`  POST /api/deployments/advance-phase`);
  logger.info(`  POST /api/deployments/assign-feature`);
  logger.info(`  POST /api/deployments/mark-ready`);
  logger.info(`  GET  /api/audit`);
  logger.info(`  POST /api/feedback`);
  logger.info('');
});
