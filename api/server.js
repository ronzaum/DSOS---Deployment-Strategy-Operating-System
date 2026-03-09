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
const fs = require('fs');
const path = require('path');

const { parseClientFile, buildClientSummary } = require('./parsers/client');
const { buildPlaybookResponse } = require('./parsers/playbook');
const { buildSystemResponse } = require('./parsers/system');
const { buildKnowledgeResponse } = require('./parsers/knowledge');
const { computeRevenueAtRisk, computePendingAdoption, buildPriorityQueue, computeTotalContractValue, computeFeatureAdoptionRates } = require('./parsers/commercial');
const { loadAllAssets, buildAssetList } = require('./parsers/asset');
const { buildIntakeResponse } = require('./parsers/intake');
const { buildInputsResponse, buildClientInputsResponse, listClientTranslations, readTranslation, parseTranslationItems, parseTranslationSources, parseBriefItem, listBriefItems, listClientAnalyses, readAnalysis, parseAnalysisItems, parseAnalysisSummary, KNOWN_CLIENTS } = require('./parsers/inputs');
const { buildDeploymentsResponse } = require('./parsers/deployments');
const Anthropic = require('@anthropic-ai/sdk');
const multer = require('multer');

// --- Security layer ---
const { validRoles } = require('./config/roles');
const { authMiddleware, generateToken } = require('./middleware/auth');
const { rbacMiddleware, filterClientFields } = require('./middleware/rbac');
const { auditMiddleware, readAuditLog } = require('./middleware/audit');
const { buildRedactionMap, redact } = require('./middleware/redact');

const app = express();
const PORT = process.env.PORT || 3001;
const DATA_DIR   = path.resolve(__dirname, '..', 'data');
const INPUTS_DIR = path.join(DATA_DIR, 'inputs');
const BRIEF_DIR  = path.join(INPUTS_DIR, 'brief');

// --- Anthropic client (used by translation routes only) ---
const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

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
  assets: new Map(),         // slug → parsed asset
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
    console.error(`Failed to read ${filePath}:`, err.message);
    return null;
  }
}

// --- Parse all data ---
function loadAllData() {
  console.log('Loading all data from', DATA_DIR);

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
        console.log(`  Loaded client: ${parsed.name} (${parsed.slug})`);
      }
    }
  }

  // Load playbook
  const playbookContent = readFile(path.join(DATA_DIR, 'playbook', 'deployment_playbook.md'));
  const resolutionContent = readFile(path.join(DATA_DIR, 'playbook', 'resolution_patterns.md'));
  const clientTypesContent = readFile(path.join(DATA_DIR, 'playbook', 'client_type_definitions.md'));
  if (playbookContent && resolutionContent && clientTypesContent) {
    cache.playbook = buildPlaybookResponse(playbookContent, resolutionContent, clientTypesContent);
    console.log('  Loaded playbook');
  } else {
    if (!playbookContent)    console.warn('  [cache] Missing: data/playbook/deployment_playbook.md — cache.playbook not loaded');
    if (!resolutionContent)  console.warn('  [cache] Missing: data/playbook/resolution_patterns.md — cache.playbook not loaded');
    if (!clientTypesContent) console.warn('  [cache] Missing: data/playbook/client_type_definitions.md — cache.playbook not loaded');
  }

  // Load system
  const registryContent = readFile(path.join(DATA_DIR, 'system', 'method_registry.md'));
  const logContent = readFile(path.join(DATA_DIR, 'system', 'system_log.md'));
  if (registryContent && logContent) {
    cache.system = buildSystemResponse(registryContent, logContent);
    console.log('  Loaded system');
  } else {
    if (!registryContent) console.warn('  [cache] Missing: data/system/method_registry.md — cache.system not loaded');
    if (!logContent)      console.warn('  [cache] Missing: data/system/system_log.md — cache.system not loaded');
  }

  // Load knowledge base (4 AEC domain files)
  const knowledgeDir = path.join(DATA_DIR, 'knowledge');
  const productContent = readFile(path.join(knowledgeDir, 'structured_product.md'));
  const codesContent = readFile(path.join(knowledgeDir, 'building_codes.md'));
  const workflowsContent = readFile(path.join(knowledgeDir, 'qaqc_workflows.md'));
  const domainContent = readFile(path.join(knowledgeDir, 'aec_domain.md'));
  if (productContent && codesContent && workflowsContent && domainContent) {
    cache.knowledge = buildKnowledgeResponse(productContent, codesContent, workflowsContent, domainContent, cache.clients, cache.playbook);
    console.log(`  Loaded knowledge base (${cache.knowledge.sections.length} sections)`);
  } else {
    if (!productContent)   console.warn('  [cache] Missing: data/knowledge/structured_product.md — cache.knowledge not loaded');
    if (!codesContent)     console.warn('  [cache] Missing: data/knowledge/building_codes.md — cache.knowledge not loaded');
    if (!workflowsContent) console.warn('  [cache] Missing: data/knowledge/qaqc_workflows.md — cache.knowledge not loaded');
    if (!domainContent)    console.warn('  [cache] Missing: data/knowledge/aec_domain.md — cache.knowledge not loaded');
  }

  // Load intake signals
  reloadIntake();

  // Load client inputs
  reloadInputs();

  // Load deployments (depends on clients being loaded)
  reloadDeployments();

  // Load assets
  const assetsDir = path.join(DATA_DIR, 'assets');
  if (fs.existsSync(assetsDir)) {
    cache.assets = loadAllAssets(assetsDir);
    console.log(`  Loaded ${cache.assets.size} assets`);
  }

  cache.lastUpdated = new Date().toISOString();
  console.log('Data loaded at', cache.lastUpdated);
}

// --- Selective reload ---
function reloadFile(filePath) {
  const relative = path.relative(DATA_DIR, filePath);
  console.log(`File changed: ${relative}`);

  if (relative.startsWith('clients/')) {
    const content = readFile(filePath);
    if (content) {
      const filename = path.basename(filePath);
      const parsed = parseClientFile(content, filename);
      cache.clients.set(parsed.slug, parsed);
      console.log(`  Reloaded client: ${parsed.name}`);
      reloadDeployments();
    }
  } else if (relative.startsWith('playbook/')) {
    const playbookContent = readFile(path.join(DATA_DIR, 'playbook', 'deployment_playbook.md'));
    const resolutionContent = readFile(path.join(DATA_DIR, 'playbook', 'resolution_patterns.md'));
    const clientTypesContent = readFile(path.join(DATA_DIR, 'playbook', 'client_type_definitions.md'));
    if (playbookContent && resolutionContent && clientTypesContent) {
      cache.playbook = buildPlaybookResponse(playbookContent, resolutionContent, clientTypesContent);
      console.log('  Reloaded playbook');
    } else {
      if (!playbookContent)    console.warn('  [cache] Missing: data/playbook/deployment_playbook.md — cache.playbook not reloaded');
      if (!resolutionContent)  console.warn('  [cache] Missing: data/playbook/resolution_patterns.md — cache.playbook not reloaded');
      if (!clientTypesContent) console.warn('  [cache] Missing: data/playbook/client_type_definitions.md — cache.playbook not reloaded');
    }
  } else if (relative.startsWith('system/')) {
    const registryContent = readFile(path.join(DATA_DIR, 'system', 'method_registry.md'));
    const logContent = readFile(path.join(DATA_DIR, 'system', 'system_log.md'));
    if (registryContent && logContent) {
      cache.system = buildSystemResponse(registryContent, logContent);
      console.log('  Reloaded system');
    } else {
      if (!registryContent) console.warn('  [cache] Missing: data/system/method_registry.md — cache.system not reloaded');
      if (!logContent)      console.warn('  [cache] Missing: data/system/system_log.md — cache.system not reloaded');
    }
  } else if (relative.startsWith('knowledge/')) {
    reloadKnowledge();
  } else if (relative.startsWith('assets/')) {
    // Reload all assets (simple approach — asset files are small)
    const assetsDir = path.join(DATA_DIR, 'assets');
    cache.assets = loadAllAssets(assetsDir);
    console.log(`  Reloaded ${cache.assets.size} assets`);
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
    console.log(`  Loaded intake (${cache.intake.signals.length} signals, ${cache.intake.patterns.length} push entries)`);
  } else {
    if (!indexContent)    console.warn('  [cache] Missing: data/signals/index.md — cache.intake not loaded');
    if (!patternsContent) console.warn('  [cache] Missing: data/signals/patterns.md — cache.intake not loaded');
  }
}

function reloadInputs() {
  if (fs.existsSync(INPUTS_DIR)) {
    cache.inputs = buildInputsResponse(INPUTS_DIR);
    const total = cache.inputs.index.length;
    console.log(`  Loaded inputs (${total} total, ${cache.inputs.clients.length} clients)`);
  } else {
    console.warn('  [cache] Missing: data/inputs/ — cache.inputs not loaded');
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
    console.log(`  Reloaded knowledge base (${cache.knowledge.sections.length} sections)`);
  } else {
    if (!productContent)   console.warn('  [cache] Missing: data/knowledge/structured_product.md — cache.knowledge not reloaded');
    if (!codesContent)     console.warn('  [cache] Missing: data/knowledge/building_codes.md — cache.knowledge not reloaded');
    if (!workflowsContent) console.warn('  [cache] Missing: data/knowledge/qaqc_workflows.md — cache.knowledge not reloaded');
    if (!domainContent)    console.warn('  [cache] Missing: data/knowledge/aec_domain.md — cache.knowledge not reloaded');
  }
}

function reloadDeployments() {
  const productContent = readFile(path.join(DATA_DIR, 'knowledge', 'structured_product.md'));
  if (cache.clients.size > 0) {
    cache.deployments = buildDeploymentsResponse(cache.clients, productContent || '');
    console.log(`  Loaded deployments (${cache.deployments.priorityQueue.length} clients, ${cache.deployments.risks.length} risks)`);
  }
}

// --- Middleware ---
app.use(cors({ origin: process.env.ALLOWED_ORIGINS ? process.env.ALLOWED_ORIGINS.split(',') : true }));
app.use(express.json());

// Security middleware stack: audit first (captures everything), then auth, then RBAC.
app.use(auditMiddleware);
app.use(authMiddleware);
app.use(rbacMiddleware);

// --- Routes ---

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    lastUpdated: cache.lastUpdated,
    clients: cache.clients.size,
    assets: cache.assets.size,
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
  const signals = buildSignalFeed(clients, cache.system?.systemLog || []);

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

// --- Asset Routes ---

// List all assets
app.get('/api/assets', (req, res) => {
  const list = buildAssetList(cache.assets);
  res.json(list);
});

// Single asset detail
app.get('/api/assets/:slug', (req, res) => {
  const asset = cache.assets.get(req.params.slug);
  if (!asset) {
    return res.status(404).json({
      error: `Asset '${req.params.slug}' not found`,
      available: [...cache.assets.keys()],
    });
  }
  res.json(asset);
});

// Generate PDF or HTML for a specific asset + output type
app.post('/api/assets/:slug/generate', async (req, res) => {
  const asset = cache.assets.get(req.params.slug);
  if (!asset) {
    return res.status(404).json({ error: `Asset '${req.params.slug}' not found` });
  }

  const { outputType, format } = req.body;
  if (!outputType || !['sales', 'internal', 'deployment'].includes(outputType)) {
    return res.status(400).json({ error: 'outputType must be: sales, internal, or deployment' });
  }
  if (!format || !['pdf', 'html'].includes(format)) {
    return res.status(400).json({ error: 'format must be: pdf or html' });
  }

  const outputContent = asset.outputTypes[outputType];
  if (!outputContent) {
    return res.status(400).json({ error: `Asset has no ${outputType} content defined` });
  }

  try {
    // Load theme
    const themePath = path.resolve(__dirname, 'generators', 'themes', 'structured.json');
    const theme = JSON.parse(fs.readFileSync(themePath, 'utf-8'));

    const outputDir = path.resolve(__dirname, '..', 'generated', 'assets');
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
    const filename = `${asset.slug}_${outputType}_${timestamp}`;

    if (format === 'pdf') {
      const { generateAssetPdf } = require('./generators/pdf');
      const outputPath = path.join(outputDir, `${filename}.pdf`);
      await generateAssetPdf(asset, outputType, theme, outputPath);
      res.json({ success: true, file: `/generated/assets/${filename}.pdf`, format: 'pdf' });
    } else {
      const { generateAssetHtml } = require('./generators/html');
      const outputPath = path.join(outputDir, `${filename}.html`);
      await generateAssetHtml(asset, outputType, theme, outputPath);
      res.json({ success: true, file: `/generated/assets/${filename}.html`, format: 'html' });
    }
  } catch (err) {
    console.error('Asset generation failed:', err);
    res.status(500).json({ error: 'Generation failed', details: err.message });
  }
});

// List generated outputs for an asset
app.get('/api/assets/:slug/outputs', (req, res) => {
  const outputDir = path.resolve(__dirname, '..', 'generated', 'assets');
  if (!fs.existsSync(outputDir)) {
    return res.json({ outputs: [] });
  }

  const slug = req.params.slug;
  const files = fs.readdirSync(outputDir)
    .filter(f => f.startsWith(slug))
    .map(f => ({
      filename: f,
      url: `/generated/assets/${f}`,
      format: f.endsWith('.pdf') ? 'pdf' : 'html',
      created: fs.statSync(path.join(outputDir, f)).mtime.toISOString(),
    }))
    .sort((a, b) => b.created.localeCompare(a.created));

  res.json({ outputs: files });
});

// --- Ingestion Endpoints ---

/**
 * POST /api/ingest/interaction
 * Appends a new interaction entry to a client's markdown file.
 * Body: { slug, date, source, summary }
 */
app.post('/api/ingest/interaction', (req, res) => {
  const { slug, date, source, summary } = req.body;
  if (!slug || !date || !source || !summary) {
    return res.status(400).json({ error: 'Missing required fields: slug, date, source, summary' });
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

  fs.writeFileSync(filePath, updated, 'utf-8');
  res.json({ success: true, message: `Interaction added to ${slug}` });
});

/**
 * POST /api/ingest/issue
 * Appends a new issue to a client's issue log section.
 * Body: { slug, title, severity, category, description }
 */
app.post('/api/ingest/issue', (req, res) => {
  const { slug, title, severity, category, description } = req.body;
  if (!slug || !title || !severity) {
    return res.status(400).json({ error: 'Missing required fields: slug, title, severity' });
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
  fs.writeFileSync(filePath, updated, 'utf-8');

  res.json({ success: true, message: `Issue ${newId} added to ${slug}`, issueId: newId });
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
    console.error('[inputs] Failed to write root summary:', err.message);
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
app.post('/api/inputs/upload', upload.single('file'), (req, res) => {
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

  try {
    // 1. Write file to disk
    fs.writeFileSync(destPath, req.file.buffer);

    // 2. Extract heuristic metadata
    const { people, keyPoints } = extractMetadata(req.file.buffer, ext);
    const type = typeFromExt(ext);
    const clientName = KNOWN_CLIENTS[clientSlug];

    // 3. Append row to index.md
    const indexPath = path.join(INPUTS_DIR, 'index.md');
    const newRow = `| ${today} | ${clientName} | ${filename} | ${type} | ${people} | ${keyPoints} |\n`;
    fs.appendFileSync(indexPath, newRow, 'utf-8');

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

    fs.appendFileSync(summaryPath, signalBlock, 'utf-8');

    // 5. Regenerate root summary document
    buildAndWriteRootSummary(INPUTS_DIR);

    res.json({ ok: true, filename });
  } catch (err) {
    console.error('Upload failed:', err);
    res.status(500).json({ error: 'Failed to save file', details: err.message });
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
app.put('/api/inputs/brief/:id', authMiddleware, (req, res) => {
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

  fs.writeFileSync(filePath, content, 'utf-8');
  res.json({ id: req.params.id, ronsNotes });
});

/**
 * POST /api/inputs/brief
 * Create a new brief item promoted from the Signal Board.
 * Body: { type: string, text: string, clients: string[], sources: string[] }
 * Derives next zero-padded ID from existing file count.
 * Responds { id, filename }
 */
app.post('/api/inputs/brief', authMiddleware, (req, res) => {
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

  fs.writeFileSync(path.join(BRIEF_DIR, filename), mdContent, 'utf-8');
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
      console.error('[brief/push] Linear API error:', JSON.stringify(json.errors || json));
      return res.status(502).json({ error: 'Linear push failed' });
    }

    const issue = json.data.issueCreate.issue;

    // Write LinearId, LinearUrl, Status back to the markdown file
    let updated = content
      .replace(/^LinearId:.*$/m,  `LinearId: ${issue.identifier}`)
      .replace(/^LinearUrl:.*$/m, `LinearUrl: ${issue.url}`)
      .replace(/^Status:.*$/m,    `Status: In Linear`);

    fs.writeFileSync(filePath, updated, 'utf-8');

    res.json({ linearId: issue.identifier, linearUrl: issue.url });
  } catch (err) {
    console.error('[brief/push] fetch error:', err);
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
app.post('/api/inputs/:client/analyse', async (req, res) => {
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
    fs.writeFileSync(path.join(signalsDir, filename), content, 'utf-8');

    res.json({ ok: true, filename, content });
  } catch (err) {
    console.error('Analysis generation failed:', err);
    res.status(500).json({ error: 'Analysis generation failed', details: err.message });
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
app.post('/api/inputs/:client/translations', async (req, res) => {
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
    fs.writeFileSync(path.join(translationsDir, filename), content, 'utf-8');

    res.json({ ok: true, filename, content });
  } catch (err) {
    console.error('Translation generation failed:', err);
    res.status(500).json({ error: 'Translation generation failed', details: err.message });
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
  if (!filename || filename.includes('/') || filename.includes('\\') || !filename.endsWith('.md')) {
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
app.put('/api/inputs/:client/translations/:filename', (req, res) => {
  const clientSlug = req.params.client;
  const filename   = req.params.filename;

  if (!KNOWN_CLIENTS[clientSlug]) {
    return res.status(400).json({ error: `Unknown client slug '${clientSlug}'` });
  }
  if (!filename || filename.includes('/') || filename.includes('\\') || !filename.endsWith('.md')) {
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
    fs.writeFileSync(filePath, content, 'utf-8');
    res.json({ ok: true });
  } catch (err) {
    console.error('Translation save failed:', err);
    res.status(500).json({ error: 'Failed to save translation', details: err.message });
  }
});

/**
 * POST /api/inputs/:client/translations/:filename/polish
 * Rewrite an existing translation using Claude for clarity and conciseness.
 * Overwrites the file with the polished content.
 * Responds { ok: true, content }
 */
app.post('/api/inputs/:client/translations/:filename/polish', async (req, res) => {
  const clientSlug = req.params.client;
  const filename   = req.params.filename;

  if (!KNOWN_CLIENTS[clientSlug]) {
    return res.status(400).json({ error: `Unknown client slug '${clientSlug}'` });
  }
  if (!filename || filename.includes('/') || filename.includes('\\') || !filename.endsWith('.md')) {
    return res.status(400).json({ error: 'Invalid filename. Must be a .md basename with no path separators.' });
  }

  const existing = readTranslation(clientSlug, filename, INPUTS_DIR);
  if (existing === null) {
    return res.status(404).json({ error: `Translation not found: ${filename}` });
  }

  try {
    const polished = await polishTranslation(existing);
    const filePath = path.join(INPUTS_DIR, clientSlug, 'translations', filename);
    fs.writeFileSync(filePath, polished, 'utf-8');
    res.json({ ok: true, content: polished });
  } catch (err) {
    console.error('Translation polish failed:', err);
    res.status(500).json({ error: 'Polish failed', details: err.message });
  }
});

// --- Signal Feed Builder ---
function buildSignalFeed(clients, systemLog) {
  const events = [];
  const now = new Date();

  // Pull recent interactions from all clients
  for (const client of clients) {
    for (const interaction of (client.interactionHistory || [])) {
      if (!interaction.date) continue;
      events.push({
        date: interaction.date,
        client: client.name,
        source: interaction.source,
        text: `${client.name}: ${interaction.summary}`,
        icon: mapSourceToIcon(interaction.source),
      });
    }
  }

  // Pull system log entries
  for (const entry of systemLog) {
    if (!entry.date) continue;
    events.push({
      date: entry.date,
      client: null,
      source: entry.type,
      text: entry.description,
      icon: mapTypeToIcon(entry.type),
    });
  }

  // Commercial signals — computed from client data, dated today
  const today = now.toISOString().split('T')[0];
  for (const client of clients) {
    const commercial = client.commercial || {};
    const ds = client.deploymentState || {};
    const issues = client.issueLog || [];

    const renewalDate = commercial.renewalDateParsed ? new Date(commercial.renewalDateParsed) : null;
    const adoptionTarget = commercial.adoptionTarget || null;
    const adoptionPercent = ds.adoptionPercent || null;

    // Renewal signal
    if (renewalDate) {
      const daysToRenewal = Math.ceil((renewalDate - now) / (1000 * 60 * 60 * 24));
      if (daysToRenewal > 0 && daysToRenewal < 90) {
        const adoptionText = adoptionPercent !== null && adoptionTarget
          ? ` Adoption at ${adoptionPercent}% (target ${adoptionTarget}%)`
          : '';
        events.push({
          date: today,
          client: client.name,
          source: 'commercial',
          text: `${client.name}: Renewal in ${daysToRenewal} days.${adoptionText}`,
          icon: 'renewal',
        });
      }
    }

    // Expansion criteria met
    const openBlockers = issues.filter(i =>
      i.severity === 'blocking' && i.status && !i.status.toLowerCase().includes('resolved')
    );
    const daysToRenewal = renewalDate ? Math.ceil((renewalDate - now) / (1000 * 60 * 60 * 24)) : null;

    if (adoptionTarget && adoptionPercent !== null && adoptionPercent >= adoptionTarget
        && openBlockers.length === 0 && (daysToRenewal === null || daysToRenewal > 90)) {
      const economicBuyer = commercial.economicBuyer || 'economic buyer';
      const expansionPotential = commercial.expansionPotential || '';
      events.push({
        date: today,
        client: client.name,
        source: 'commercial',
        text: `${client.name}: Expansion criteria met. Prepare brief for ${economicBuyer} (${expansionPotential})`,
        icon: 'expansion',
      });
    }

    // Feature adoption gaps
    const adoptionByFeature = ds.adoptionByFeature || [];
    if (adoptionByFeature.length > 0 && adoptionPercent !== null) {
      for (const feat of adoptionByFeature) {
        const gap = adoptionPercent - feat.percent;
        if (gap > 15) {
          events.push({
            date: today,
            client: client.name,
            source: 'commercial',
            text: `${client.name}: ${feat.feature} adoption (${feat.percent}%) is ${gap}% below client average`,
            icon: 'alert',
          });
        }
      }
    }
  }

  // Sort newest first, take top 15
  events.sort((a, b) => b.date.localeCompare(a.date));
  const recent = events.slice(0, 15);

  return recent.map(event => ({
    ...event,
    time: relativeTime(event.date, now),
  }));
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
      system: 'You are a deployment strategist for an AEC construction tech company. Generate a concise action plan for a deployment risk. Include: 1) Recommended response (2-3 sentences), 2) Matched resolution pattern from the playbook if applicable, 3) Draft comms (short email template or call agenda). Be direct and actionable.',
      messages: [{
        role: 'user',
        content: `Client: ${clientName}\nRisk: ${description}\nSeverity: ${severity}\n\nPlaybook resolution patterns:\n${resolutionContent.slice(0, 3000)}`,
      }],
    });

    const actionPlanText = message.content[0].text;

    // Persist action plan to client markdown under the risk entry
    try {
      const currentContent = fs.readFileSync(filePath, 'utf-8');
      const today = new Date().toISOString().split('T')[0];
      const actionPlanBlock = `\n### Action Plan — ${today}\n${actionPlanText}\n`;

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
      console.error('Failed to persist action plan:', writeErr.message);
    }

    res.json({
      success: true,
      actionPlan: actionPlanText,
      risk: { clientSlug, description, severity },
    });
  } catch (err) {
    console.error('Action plan generation failed:', err.message);
    res.json({
      success: true,
      actionPlan: `Risk flagged for ${clientName}. Action plan generation unavailable — review manually.`,
      risk: { clientSlug, description, severity },
      error: 'AI generation failed',
    });
  }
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
    console.error('Phase brief generation failed:', err.message);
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

// Serve generated assets
const GENERATED_DIR = path.resolve(__dirname, '..', 'generated');
app.use('/generated', express.static(GENERATED_DIR));

app.get('*', (req, res) => {
  res.sendFile(path.join(FRONTEND_DIST, 'index.html'));
});

// --- Startup ---
loadAllData();
buildAndWriteRootSummary(INPUTS_DIR);

// File watcher
// Watch both markdown files across data/ and any file type under data/inputs/
// (inputs may include .pdf, .docx, .txt etc. in addition to .md)
const watcher = chokidar.watch([
  path.join(DATA_DIR, '**/*.md'),
  path.join(DATA_DIR, 'inputs', '**'),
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
    console.log(`  Removed client: ${filename}`);
  }
});

app.listen(PORT, () => {
  console.log(`\nStructured AI DS-OS API running on http://localhost:${PORT}`);
  console.log(`Auth: JWT (Bearer token)`);
  console.log(`Watching ${DATA_DIR} for changes\n`);
  console.log('Endpoints:');
  console.log(`  GET  /api/health`);
  console.log(`  POST /api/auth/login`);
  console.log(`  GET  /api/overview`);
  console.log(`  GET  /api/clients`);
  console.log(`  GET  /api/clients/:slug`);
  console.log(`  GET  /api/playbook`);
  console.log(`  GET  /api/methods`);
  console.log(`  GET  /api/system/log`);
  console.log(`  GET  /api/knowledge`);
  console.log(`  GET  /api/knowledge/:section`);
  console.log(`  GET  /api/assets`);
  console.log(`  GET  /api/assets/:slug`);
  console.log(`  POST /api/assets/:slug/generate`);
  console.log(`  GET  /api/assets/:slug/outputs`);
  console.log(`  GET  /api/intake`);
  console.log(`  GET  /api/intake/patterns`);
  console.log(`  POST /api/inputs/upload`);
  console.log(`  GET  /api/inputs`);
  console.log(`  GET  /api/inputs/translations`);
  console.log(`  GET  /api/inputs/coverage`);
  console.log(`  GET  /api/inputs/brief`);
  console.log(`  GET  /api/inputs/brief/:id`);
  console.log(`  PUT  /api/inputs/brief/:id`);
  console.log(`  POST /api/inputs/brief`);
  console.log(`  POST /api/inputs/brief/:id/push`);
  console.log(`  GET  /api/inputs/:client/:filename`);
  console.log(`  GET  /api/inputs/:client`);
  console.log(`  POST /api/inputs/:client/translations`);
  console.log(`  GET  /api/inputs/:client/translations`);
  console.log(`  GET  /api/inputs/:client/translations/:filename`);
  console.log(`  PUT  /api/inputs/:client/translations/:filename`);
  console.log(`  POST /api/inputs/:client/translations/:filename/polish`);
  console.log(`  GET  /api/inputs/analyse`);
  console.log(`  GET  /api/inputs/analyse/coverage`);
  console.log(`  POST /api/inputs/:client/analyse`);
  console.log(`  GET  /api/inputs/:client/analyse`);
  console.log(`  GET  /api/inputs/:client/analyse/:filename`);
  console.log(`  GET  /api/deployments`);
  console.log(`  POST /api/deployments/reprioritize`);
  console.log(`  POST /api/deployments/flag-risk`);
  console.log(`  POST /api/deployments/advance-phase`);
  console.log(`  POST /api/deployments/assign-feature`);
  console.log(`  POST /api/deployments/mark-ready`);
  console.log(`  GET  /api/audit`);
  console.log('');
});
