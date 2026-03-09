/**
 * Structured AI DS-OS API Server
 * Reads /data/ markdown files, parses into JSON, serves over HTTP.
 * Watches for file changes and auto-refreshes cache.
 *
 * Usage: node server.js
 * Runs on port 3001 by default.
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

// --- Security layer ---
const { validRoles } = require('./config/roles');
const { authMiddleware, generateToken } = require('./middleware/auth');
const { rbacMiddleware, filterClientFields } = require('./middleware/rbac');
const { auditMiddleware, readAuditLog } = require('./middleware/audit');
const { buildRedactionMap, redact } = require('./middleware/redact');

const app = express();
const PORT = process.env.PORT || 3001;
const DATA_DIR = path.resolve(__dirname, '..', 'data');

// --- In-memory cache ---
const cache = {
  clients: new Map(),        // slug → parsed client
  playbook: null,            // full playbook response
  system: null,              // full system response
  knowledge: null,           // full knowledge response
  assets: new Map(),         // slug → parsed asset
  intake: null,              // signals index + patterns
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
  }

  // Load system
  const registryContent = readFile(path.join(DATA_DIR, 'system', 'method_registry.md'));
  const logContent = readFile(path.join(DATA_DIR, 'system', 'system_log.md'));
  if (registryContent && logContent) {
    cache.system = buildSystemResponse(registryContent, logContent);
    console.log('  Loaded system');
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
  }

  // Load intake signals
  reloadIntake();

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
    }
  } else if (relative.startsWith('playbook/')) {
    const playbookContent = readFile(path.join(DATA_DIR, 'playbook', 'deployment_playbook.md'));
    const resolutionContent = readFile(path.join(DATA_DIR, 'playbook', 'resolution_patterns.md'));
    const clientTypesContent = readFile(path.join(DATA_DIR, 'playbook', 'client_type_definitions.md'));
    if (playbookContent && resolutionContent && clientTypesContent) {
      cache.playbook = buildPlaybookResponse(playbookContent, resolutionContent, clientTypesContent);
      console.log('  Reloaded playbook');
    }
  } else if (relative.startsWith('system/')) {
    const registryContent = readFile(path.join(DATA_DIR, 'system', 'method_registry.md'));
    const logContent = readFile(path.join(DATA_DIR, 'system', 'system_log.md'));
    if (registryContent && logContent) {
      cache.system = buildSystemResponse(registryContent, logContent);
      console.log('  Reloaded system');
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
  }

  cache.lastUpdated = new Date().toISOString();
}

function reloadIntake() {
  const indexContent    = readFile(path.join(DATA_DIR, 'signals', 'index.md'));
  const patternsContent = readFile(path.join(DATA_DIR, 'signals', 'patterns.md'));
  if (indexContent && patternsContent) {
    cache.intake = buildIntakeResponse(indexContent, patternsContent);
    console.log(`  Loaded intake (${cache.intake.signals.length} signals, ${cache.intake.patterns.length} push entries)`);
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

// File watcher
const watcher = chokidar.watch(path.join(DATA_DIR, '**/*.md'), {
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
  console.log(`  GET  /api/audit`);
  console.log('');
});
