/**
 * Parser for DS-OS deployments page.
 * Reads all 5 client markdown files (from cache) + structured_product.md,
 * computes: priority scores per client, risk register, feature status matrix,
 * and phase timeline per client.
 *
 * All functions operate on parsed client objects from client.js and the
 * raw structured_product.md content.
 */

const fs   = require('fs');
const path = require('path');

// --- 7 product features (from structured_product.md) ---
const FEATURES = [
  { id: '2d-drawing-checks',          name: '2D Drawing Checks',          status: 'Live' },
  { id: 'code-compliance',            name: 'Code Compliance',            status: 'Live' },
  { id: 'standards-enforcement',      name: 'Standards Enforcement',      status: 'Live' },
  { id: 'doc-gen',                    name: 'Document Generation',        status: 'Built' },
  { id: '3d-revit-qc',               name: '3D Revit QC',                status: 'Beta' },
  { id: 'cross-discipline',          name: 'Cross-Discipline Review',    status: 'Beta' },
  { id: 'specs-sync',                name: 'Specs Sync',                 status: 'Planned' },
];

/**
 * Priority scoring formula for the Deployment Board.
 * Weights: blocking issues (30) > declining adoption (20) > upcoming renewal (15)
 *          > open risks (10) > stale phase (5)
 *
 * @param {Object} client   - Parsed client object
 * @param {Date}   now      - Current date
 * @returns {{ score: number, factors: Array<{label: string, weight: number}>, actionItems: string[] }}
 */
function computePriorityScore(client, now) {
  const commercial = client.commercial || {};
  const ds         = client.deploymentState || {};
  const issues     = client.issueLog || [];
  const risks      = extractClientRisks(client);

  let score = 0;
  const factors = [];
  const actionItems = [];

  // --- Blocking issues (30 pts each) ---
  const blockers = issues.filter(i =>
    i.severity === 'blocking' && i.status && !i.status.toLowerCase().includes('resolved')
  );
  if (blockers.length > 0) {
    const pts = blockers.length * 30;
    score += pts;
    factors.push({ label: `${blockers.length} blocking issue(s)`, weight: pts });
    actionItems.push(`Resolve ${blockers[0].id}: ${blockers[0].title}`);
  }

  // --- Declining adoption (up to 20 pts) ---
  const adoptionTarget = commercial.adoptionTarget || null;
  const adoptionPercent = ds.adoptionPercent || null;
  if (adoptionTarget && adoptionPercent !== null) {
    const gap = adoptionTarget - adoptionPercent;
    if (gap > 0) {
      const pts = Math.min(gap, 20);
      score += pts;
      factors.push({ label: `Adoption ${adoptionPercent}% / target ${adoptionTarget}%`, weight: pts });
      actionItems.push(`Drive adoption: ${gap}% gap to target`);
    }
  }

  // --- Upcoming renewal (15 pts if <90 days) ---
  const renewalDate = commercial.renewalDateParsed ? new Date(commercial.renewalDateParsed) : null;
  if (renewalDate) {
    const daysToRenewal = Math.ceil((renewalDate - now) / (1000 * 60 * 60 * 24));
    if (daysToRenewal < 90) {
      const pts = daysToRenewal < 30 ? 15 : 10;
      score += pts;
      factors.push({ label: `Renewal in ${daysToRenewal}d`, weight: pts });
      actionItems.push(`Prepare renewal case — ${daysToRenewal} days remaining`);
    }
  }

  // --- Open risks (10 pts per active risk) ---
  const activeRisks = risks.filter(r => r.status.toLowerCase() === 'active');
  if (activeRisks.length > 0) {
    const pts = Math.min(activeRisks.length * 10, 20);
    score += pts;
    factors.push({ label: `${activeRisks.length} active risk(s)`, weight: pts });
  }

  // --- Stale phase — no interaction in 14+ days (5 pts) ---
  const interactions = client.interactionHistory || [];
  if (interactions.length > 0) {
    const latestDate = interactions
      .map(i => new Date(i.date))
      .filter(d => !isNaN(d.getTime()))
      .sort((a, b) => b - a)[0];
    if (latestDate) {
      const daysSince = Math.ceil((now - latestDate) / (1000 * 60 * 60 * 24));
      if (daysSince > 14) {
        score += 5;
        factors.push({ label: `No interaction in ${daysSince}d`, weight: 5 });
        actionItems.push(`Schedule check-in — ${daysSince} days since last contact`);
      }
    }
  }

  // Ensure at least one action item
  if (actionItems.length === 0) {
    const phase = ds.phase || ds.stage || '';
    actionItems.push(`Continue ${phase} — on track`);
  }

  return { score, factors, actionItems: actionItems.slice(0, 3) };
}

/**
 * Extract risks from a client's Risk Register table.
 * @param {Object} client - Parsed client object
 * @returns {Array<{risk: string, likelihood: string, impact: string, mitigation: string, status: string, clientSlug: string, clientName: string}>}
 */
function extractClientRisks(client) {
  const plan = client.deploymentPlan || {};
  const riskRegister = plan.riskRegister || [];

  return riskRegister.map(r => ({
    risk:        r.risk || '',
    likelihood:  r.likelihood || '',
    impact:      r.impact || '',
    mitigation:  r.mitigation || '',
    status:      r.status || 'Monitoring',
    clientSlug:  client.slug,
    clientName:  client.name,
  }));
}

/**
 * Determine which features are deployed/planned per client.
 * Reads the Deployment State section for keywords matching each feature.
 * Returns a status per feature per client: 'live' | 'in-progress' | 'planned' | 'not-deployed'
 *
 * @param {Object} client - Parsed client object
 * @returns {Object<string, string>} featureId → status
 */
function computeClientFeatureStatus(client) {
  const ds = client.deploymentState || {};
  const statuses = {};

  // Build a single searchable string per deployment phase
  const liveStr    = (ds.featuresLive || '').toLowerCase();
  const phase2Str  = (ds.featuresInPhase2 || ds.featuresInPhase1Remaining || ds.featuresInPhase1 || '').toLowerCase();
  const plannedStr = (ds.featuresPlanned || ds.featuresPlannedPhase2 || ds.featuresPlannedPhase3 || '').toLowerCase();

  // Also check raw deployment state content for broader matching
  const allText = JSON.stringify(ds).toLowerCase();

  for (const feature of FEATURES) {
    const keywords = getFeatureKeywords(feature.id);
    const matchesLive    = keywords.some(kw => liveStr.includes(kw));
    const matchesPhase2  = keywords.some(kw => phase2Str.includes(kw));
    const matchesPlanned = keywords.some(kw => plannedStr.includes(kw));
    const matchesAnywhere = keywords.some(kw => allText.includes(kw));

    if (matchesLive) {
      statuses[feature.id] = 'live';
    } else if (matchesPhase2 || (matchesAnywhere && allText.includes('in progress'))) {
      statuses[feature.id] = 'in-progress';
    } else if (matchesPlanned || matchesAnywhere) {
      statuses[feature.id] = 'planned';
    } else {
      statuses[feature.id] = 'not-deployed';
    }
  }

  return statuses;
}

/**
 * Keyword patterns for matching features in deployment state text.
 */
function getFeatureKeywords(featureId) {
  const map = {
    '2d-drawing-checks':     ['2d drawing', 'drawing checks', 'drawing check'],
    'code-compliance':       ['code compliance'],
    'standards-enforcement':  ['standards enforcement'],
    'doc-gen':               ['document generation', 'doc gen', 'report qa', 'rfi drafting'],
    '3d-revit-qc':           ['3d revit', '3d model', 'revit qc'],
    'cross-discipline':      ['cross-discipline', 'cross discipline', 'coordination'],
    'specs-sync':            ['specs sync', 'spec sync'],
  };
  return map[featureId] || [featureId];
}

/**
 * Parse general (non-client) action plans from data/general_action_plans.md.
 * Reuses the same heading format as client action plans so the frontend
 * handles them identically.
 *
 * @returns {Array<{date: string, status: string, deadline: string, body: string, clientSlug: string, clientName: string}>}
 */
function parseGeneralActionPlans() {
  const filePath = path.join(__dirname, '..', '..', 'data', 'general_action_plans.md');
  if (!fs.existsSync(filePath)) return [];

  const content = fs.readFileSync(filePath, 'utf-8');
  const plans = [];

  // Split on ### headings (same logic as client.js parseDeploymentPlan)
  const lines = content.split('\n');
  let currentHeading = null;
  let currentLines = [];

  for (const line of lines) {
    if (line.startsWith('### ')) {
      if (currentHeading !== null) {
        plans.push({ heading: currentHeading, body: currentLines.join('\n').trim() });
      }
      currentHeading = line.slice(4).trim();
      currentLines = [];
    } else if (currentHeading !== null) {
      currentLines.push(line);
    }
  }
  if (currentHeading !== null) {
    plans.push({ heading: currentHeading, body: currentLines.join('\n').trim() });
  }

  // Parse each action plan heading using the same regex as client.js
  return plans
    .filter(p => p.heading.startsWith('Action Plan'))
    .map(p => {
      const newFmt = p.heading.match(
        /^Action Plan\s*—\s*(.+?)\s*\|\s*Status:\s*(\w[\w ]*\w)\s*\|\s*Deadline:\s*(.*)$/
      );
      const oldFmt = p.heading.match(/^Action Plan\s*—\s*(.+)$/);

      let date = '';
      let status = 'Open';
      let deadline = '';

      if (newFmt) {
        date = newFmt[1].trim();
        status = newFmt[2].trim();
        deadline = newFmt[3].trim();
      } else if (oldFmt) {
        date = oldFmt[1].trim();
      }

      return { date, status, deadline, body: p.body, clientSlug: 'general', clientName: 'General' };
    });
}

/**
 * Build the full deployments response.
 * Called from server.js with the clients cache + product content.
 *
 * @param {Map} clientsMap       - cache.clients (slug → parsed client)
 * @param {string} productContent - Raw content of structured_product.md (for feature metadata)
 * @returns {{ clients: Array, features: Array, priorityQueue: Array, risks: Array }}
 */
function buildDeploymentsResponse(clientsMap, productContent) {
  const now     = new Date();
  const clients = Array.from(clientsMap.values());

  // --- Priority queue (sorted by score descending) ---
  const priorityQueue = clients
    .map(client => {
      const { score, factors, actionItems } = computePriorityScore(client, now);
      const ds         = client.deploymentState || {};
      const commercial = client.commercial || {};
      const health     = computeHealth(client);

      return {
        slug:        client.slug,
        name:        client.name,
        phase:       ds.phase || ds.stage || 'Unknown',
        health,
        adoption:    ds.adoptionPercent || null,
        contract:    commercial.contractValue || 'Scoping',
        score,
        factors,
        actionItems,
      };
    })
    .sort((a, b) => b.score - a.score);

  // --- Risk register (all clients, flattened) ---
  const risks = clients.flatMap(extractClientRisks);

  // --- Feature status matrix ---
  const featureMatrix = {};
  for (const client of clients) {
    featureMatrix[client.slug] = computeClientFeatureStatus(client);
  }

  const features = FEATURES.map(f => {
    // Count deployments
    let liveCount = 0;
    let inProgressCount = 0;
    const clientStatuses = {};

    for (const client of clients) {
      const status = featureMatrix[client.slug][f.id];
      clientStatuses[client.slug] = status;
      if (status === 'live') liveCount++;
      if (status === 'in-progress') inProgressCount++;
    }

    return {
      id:            f.id,
      name:          f.name,
      productStatus: f.status,
      liveCount,
      inProgressCount,
      totalClients:  clients.length,
      clientStatuses,
    };
  });

  // --- Per-client deployment timeline ---
  const clientTimelines = clients.map(client => {
    const plan = client.deploymentPlan || {};
    const ds   = client.deploymentState || {};
    const commercial = client.commercial || {};

    return {
      slug:       client.slug,
      name:       client.name,
      method:     plan.method || 'TBD',
      phase:      ds.phase || ds.stage || 'Unknown',
      adoption:   ds.adoptionPercent || null,
      users:      ds.users || 'N/A',
      contract:   commercial.contractValue || 'Scoping',
      monthsIn:   commercial.monthsIn || null,
      phases:     plan.phases || [],
    };
  });

  // --- Action plans (all clients, flattened, newest first) ---
  const actionPlans = clients
    .flatMap(client => {
      const plans = (client.deploymentPlan || {}).actionPlans || [];
      return plans.map(p => ({
        ...p,
        clientSlug: client.slug,
        clientName: client.name,
      }));
    });

  // --- General action plans (non-client-specific, from intake) ---
  const generalPlans = parseGeneralActionPlans();
  actionPlans.push(...generalPlans);

  // Sort all action plans newest first
  actionPlans.sort((a, b) => (b.date || '').localeCompare(a.date || ''));

  return {
    clients:       clientTimelines,
    features,
    priorityQueue,
    risks,
    actionPlans,
  };
}

/**
 * Simple health indicator derived from adoption + issues.
 * @returns {'green' | 'amber' | 'red'}
 */
function computeHealth(client) {
  const ds     = client.deploymentState || {};
  const issues = client.issueLog || [];
  const adoption = ds.adoptionPercent;

  const blockers = issues.filter(i =>
    i.severity === 'blocking' && i.status && !i.status.toLowerCase().includes('resolved')
  );

  if (blockers.length > 0) return 'red';
  if (adoption !== null && adoption !== undefined && adoption < 50) return 'amber';

  const degrading = issues.filter(i =>
    i.severity === 'degrading' && i.status && !i.status.toLowerCase().includes('resolved')
  );
  if (degrading.length > 0) return 'amber';

  return 'green';
}

module.exports = {
  buildDeploymentsResponse,
  computePriorityScore,
  extractClientRisks,
  computeClientFeatureStatus,
  FEATURES,
};
