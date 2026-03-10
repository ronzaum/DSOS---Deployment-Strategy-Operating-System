/**
 * data-providers.js — Data extraction layer for asset generation
 *
 * Each function pulls structured data from parsed client objects (cache.clients)
 * and/or the deployments response (buildDeploymentsResponse) and shapes it into
 * the fields each content template expects.
 *
 * These functions do NOT produce HTML — they return plain objects.
 * The template layer (templates/*.js) converts these into page configs with blocks.
 */

const { buildDeploymentsResponse, FEATURES } = require('../parsers/deployments');

// ================================================================
// 1. CLIENT KICKOFF DECK
// ================================================================

/**
 * Extract data for a Client Kickoff Deck.
 * Pulls: client profile, commercial, constraint map, deployment plan, stakeholders, champions.
 *
 * @param {string} clientSlug - Client slug
 * @param {Map} cache - Object with cache.clients (Map) and optionally cache.knowledge
 * @returns {object} Structured data matching the 15-page content spec
 */
function getKickoffDeckData(clientSlug, cache) {
  const client = cache.clients.get(clientSlug);
  if (!client) return null;

  const profile = client.profile || {};
  const commercial = client.commercial || {};
  const constraintMap = client.constraintMap || {};
  const plan = client.deploymentPlan || {};
  const ds = client.deploymentState || {};
  const stakeholders = client.stakeholderMap || [];
  const champions = client.champions || [];

  // Pain points from constraint map friction points
  const frictionPoints = constraintMap.solutionsAudit?.frictionPoints || [];
  const painPoints = frictionPoints.map(fp => ({
    severity: fp.severity,
    text: fp.text,
  }));

  // User types from user map
  const userMap = (constraintMap.userMap || []).map(u => ({
    type: u.userType || u['User Type'] || '',
    count: u.count || u.Count || '',
    dailyReality: u.dailyReality || u['Daily Reality'] || '',
    topPain: u.topPainPoint || u['Top Pain Point'] || '',
    adoptionSignal: u.adoptionSignal || u['Adoption Signal'] || '',
  }));

  // Product match table
  const productMatch = (constraintMap.productMatch || []).map(pm => ({
    need: pm.need || pm.Need || '',
    capability: pm.structuredCapability || pm['Structured Capability'] || '',
    fit: pm.fit || pm.Fit || '',
    priority: pm.priority || pm.Priority || '',
  }));

  // Deployment phases
  const phases = (plan.phases || []).map(p => ({
    number: p.number || '',
    name: p.name || '',
    timeline: p.timeline || '',
    status: p.status || '',
    items: p.items || [],
  }));

  // Risk register
  const risks = (plan.riskRegister || []).map(r => ({
    risk: r.risk || r.Risk || '',
    likelihood: r.likelihood || r.Likelihood || '',
    impact: r.impact || r.Impact || '',
    mitigation: r.mitigation || r.Mitigation || '',
    status: r.status || r.Status || '',
  }));

  // Champion quotes (for proof points / quote blocks)
  const championQuotes = champions
    .filter(c => c.keyQuote || c['Key Quote'])
    .map(c => ({
      name: c.name || c.Name || '',
      role: c.role || c.Role || '',
      quote: c.keyQuote || c['Key Quote'] || '',
    }));

  // Stakeholder list
  const stakeholderList = stakeholders.map(s => ({
    name: s.name || s.Name || '',
    role: s.role || s.Role || '',
    priority: s.priority || s.Priority || '',
    communicationStyle: s.communicationStyle || s['Communication Style'] || '',
    trustLevel: s.trustLevel || s['Trust Level'] || '',
  }));

  return {
    clientName: client.name,
    clientSlug: client.slug,
    sector: profile.sector || '',
    size: profile.size || '',
    geography: profile.geography || '',
    contractValue: commercial.contractValue || '',
    term: commercial.term || '',
    successCriteria: commercial.successCriteria || '',
    expansionPotential: commercial.expansionPotential || '',
    wedgeUseCase: constraintMap.wedgeUseCase || '',
    previousTools: constraintMap.solutionsAudit?.previousTools || '',
    painPoints,
    userMap,
    productMatch,
    phases,
    risks,
    championQuotes,
    stakeholderList,
    featuresLive: ds.featuresLive || '',
    adoption: ds.adoption || '',
    adoptionPercent: ds.adoptionPercent || null,
    baselineImprovement: ds.baselineImprovement || '',
    stage: ds.stage || '',
    phase: ds.phase || '',
  };
}

// ================================================================
// 2. PROGRESS REPORT
// ================================================================

/**
 * Extract data for a Progress Report.
 * Pulls: deployment state, issue log (filtered by time window), interaction history,
 * risk register, adoption by feature.
 *
 * @param {string} clientSlug - Client slug
 * @param {string} timeWindow - 'last-2-weeks' | 'last-month' | 'last-quarter'
 * @param {Map} cache - Object with cache.clients
 * @returns {object} Structured data matching the 8-page content spec
 */
function getProgressReportData(clientSlug, timeWindow, cache) {
  const client = cache.clients.get(clientSlug);
  if (!client) return null;

  const ds = client.deploymentState || {};
  const commercial = client.commercial || {};
  const issues = client.issueLog || [];
  const interactions = client.interactionHistory || [];
  const plan = client.deploymentPlan || {};
  const champions = client.champions || [];

  // Time window filtering
  const now = new Date();
  const windowDays = timeWindow === 'last-2-weeks' ? 14
                   : timeWindow === 'last-quarter' ? 90
                   : 30; // default: last-month
  const windowStart = new Date(now.getTime() - windowDays * 24 * 60 * 60 * 1000);

  // Filter issues by time window (logged date)
  const windowIssues = issues.filter(i => {
    const d = new Date(i.logged);
    return !isNaN(d.getTime()) && d >= windowStart;
  });

  // Filter interactions by time window
  const windowInteractions = interactions.filter(i => {
    const d = new Date(i.date || i.Date);
    return !isNaN(d.getTime()) && d >= windowStart;
  });

  // Adoption by feature
  const adoptionByFeature = (ds.adoptionByFeature || []).map(f => ({
    feature: f.feature,
    percent: f.percent,
    active: f.active,
    total: f.total,
    detail: f.detail,
  }));

  // Risks
  const risks = (plan.riskRegister || []).map(r => ({
    risk: r.risk || r.Risk || '',
    likelihood: r.likelihood || r.Likelihood || '',
    impact: r.impact || r.Impact || '',
    mitigation: r.mitigation || r.Mitigation || '',
    status: r.status || r.Status || '',
  }));

  // Open vs resolved issues
  const openIssues = issues.filter(i => i.status && !i.status.toLowerCase().includes('resolved'));
  const resolvedIssues = windowIssues.filter(i => i.status && i.status.toLowerCase().includes('resolved'));

  // Champion quotes for the report
  const topQuote = champions.length > 0
    ? { name: champions[0].name || champions[0].Name || '', quote: champions[0].keyQuote || champions[0]['Key Quote'] || '' }
    : null;

  // Period label
  const periodLabel = timeWindow === 'last-2-weeks' ? 'Last 2 Weeks'
                    : timeWindow === 'last-quarter' ? 'Last Quarter'
                    : 'Last Month';

  return {
    clientName: client.name,
    clientSlug: client.slug,
    period: periodLabel,
    windowStart: windowStart.toISOString().split('T')[0],
    windowEnd: now.toISOString().split('T')[0],
    // Snapshot metrics (cover)
    phase: ds.phase || ds.stage || '',
    adoptionPercent: ds.adoptionPercent || null,
    adoptionTarget: commercial.adoptionTarget || null,
    baselineImprovement: ds.baselineImprovement || '',
    totalUsers: ds.users || '',
    featuresLive: ds.featuresLive || '',
    // Detail
    adoptionByFeature,
    openIssues,
    resolvedIssues,
    windowIssues,
    windowInteractions,
    risks,
    topQuote,
    // Next period
    phases: (plan.phases || []).filter(p => p.status !== 'COMPLETE'),
    actionPlans: plan.actionPlans || [],
  };
}

// ================================================================
// 3. FEATURE WALKTHROUGH
// ================================================================

/**
 * Extract data for a Feature Walkthrough.
 * Pulls from FEATURES constant + knowledge content. If client-specific,
 * also pulls constraint map, deployment state, issue log.
 *
 * @param {string} featureId - Feature ID from FEATURES constant
 * @param {string|null} clientSlug - Client slug (null for general)
 * @param {Map} cache - Object with cache.clients
 * @returns {object} Structured data matching the 12-page content spec
 */
function getFeatureWalkthroughData(featureId, clientSlug, cache) {
  const feature = FEATURES.find(f => f.id === featureId);
  if (!feature) return null;

  // Feature metadata from the FEATURES constant
  const data = {
    featureId: feature.id,
    featureName: feature.name,
    featureStatus: feature.status,
    isClientSpecific: !!clientSlug,
    clientName: null,
    clientSlug: null,
  };

  // Feature descriptions — hardcoded summaries derived from structured_product.md
  const featureDescriptions = {
    '2d-drawing-checks': {
      oneLiner: 'AI agents that review 2D construction drawings and catch errors in seconds.',
      problem: 'Manual drawing review takes 30-45 minutes per sheet. Engineers miss errors under deadline pressure. 10-20% of errors reach construction.',
      howItWorks: [
        { title: 'Upload drawings', desc: 'Upload drawing sheets (PDF, DWG) to the platform. Supports floor plans, elevations, electrical plans, mechanical layouts.' },
        { title: 'AI scans every symbol', desc: 'Computer vision identifies and interprets all symbols, labels, equipment, and connections on each sheet.' },
        { title: 'Check against rules', desc: 'Each element is checked against configured code compliance rules, firm standards, and drawing conventions.' },
        { title: 'Review flagged issues', desc: 'Issues appear as annotated cards with severity, description, code reference, and recommended fix. Dismiss or accept.' },
      ],
      checksTable: [
        { check: 'Symbol accuracy', catches: 'Unlabeled or incorrectly labeled equipment', severity: 'High' },
        { check: 'Equipment connections', catches: 'Missing connections between components', severity: 'High' },
        { check: 'Label completeness', catches: 'Equipment without required labels or tags', severity: 'Medium' },
        { check: 'Routing conflicts', catches: 'Overlapping or conflicting routing paths', severity: 'Medium' },
        { check: 'Drawing readability', catches: 'Illegible text, overlapping annotations', severity: 'Low' },
      ],
      disciplines: 'Electrical (most mature), Mechanical (Phase 2), Civil (early), Architectural (planned)',
    },
    'code-compliance': {
      oneLiner: 'Automated building code compliance checking against NEC, ASHRAE, IBC, and more.',
      problem: 'Engineers must memorize thousands of code requirements across multiple jurisdictions. Manual code checking is slow and error-prone. One missed violation can fail inspection.',
      howItWorks: [
        { title: 'Configure codes', desc: 'Select applicable codes and jurisdictions for the project (NEC, ASHRAE, IBC, local amendments).' },
        { title: 'Upload drawings', desc: 'Upload design drawings for the relevant discipline.' },
        { title: 'AI checks compliance', desc: 'Each element is checked against applicable code requirements with specific article references.' },
        { title: 'Review violations', desc: 'Violations flagged with code article, requirement description, and recommendation. Link to code text.' },
      ],
      checksTable: [
        { check: 'NEC Article 250', catches: 'Grounding and bonding violations', severity: 'Critical' },
        { check: 'NEC Article 430', catches: 'Motor circuit protection violations', severity: 'High' },
        { check: 'ASHRAE 62.1', catches: 'Insufficient ventilation rates', severity: 'High' },
        { check: 'IBC Chapter 10', catches: 'Egress width and exit door violations', severity: 'Critical' },
        { check: 'ASHRAE 90.1', catches: 'Energy efficiency non-compliance', severity: 'Medium' },
      ],
      disciplines: 'Electrical (NEC), Mechanical (ASHRAE), Architectural (IBC)',
    },
    'standards-enforcement': {
      oneLiner: 'AI learns your firm\'s standards and enforces them on every drawing automatically.',
      problem: 'No firm-wide standard enforcement — each project team develops its own conventions. New engineers don\'t know legacy standards. Standards drift over time.',
      howItWorks: [
        { title: 'Index your standards', desc: 'Upload your symbol library, title block templates, abbreviation lists, and layer naming conventions.' },
        { title: 'AI builds your profile', desc: 'The system learns your firm-specific standards model including legacy variants.' },
        { title: 'Check new drawings', desc: 'Every new drawing is checked against your indexed standards automatically.' },
        { title: 'Review deviations', desc: 'Deviations flagged with expected vs actual, severity, and suggested fix. Legacy variants handled gracefully.' },
      ],
      checksTable: [
        { check: 'Symbol library', catches: 'Non-standard or outdated symbols', severity: 'Medium' },
        { check: 'Title block format', catches: 'Missing fields, wrong format', severity: 'Low' },
        { check: 'Abbreviation standards', catches: 'Inconsistent abbreviations across sheets', severity: 'Low' },
        { check: 'Layer naming', catches: 'Non-compliant layer names in CAD files', severity: 'Medium' },
        { check: 'Legacy variants', catches: 'Flagged as suggestions, not errors', severity: 'Info' },
      ],
      disciplines: 'All — firm-specific, not discipline-specific',
    },
    'doc-gen': {
      oneLiner: 'Automated document generation and report QA for project submittals.',
      problem: 'Design documents, specs, and schedules go out of sync. Manual document assembly is tedious and error-prone. Submittal packages take days to compile.',
      howItWorks: [
        { title: 'Select document type', desc: 'Choose submittal package, compliance report, or spec document.' },
        { title: 'AI assembles content', desc: 'Pulls from project data, drawings, and specifications to compile the document.' },
        { title: 'QA check', desc: 'Cross-references all elements for consistency (drawing refs match specs, schedule values match model).' },
        { title: 'Export', desc: 'Generate final document in required format (PDF, Word, Excel).' },
      ],
      checksTable: [
        { check: 'Cross-reference consistency', catches: 'Drawing refs that don\'t match spec callouts', severity: 'High' },
        { check: 'Schedule accuracy', catches: 'Values that differ between Revit and Excel schedules', severity: 'Medium' },
        { check: 'Completeness', catches: 'Missing required sections in submittal packages', severity: 'High' },
      ],
      disciplines: 'All disciplines — document-level, not drawing-level',
    },
    '3d-revit-qc': {
      oneLiner: 'Cross-discipline clash detection and coordination checking in 3D BIM models.',
      problem: 'Last-minute coordination issues found too late. Cross-discipline clashes caught at construction, not design. Revit built-in checks only catch geometric issues.',
      howItWorks: [
        { title: 'Connect Revit model', desc: 'Link your Revit project via the API or BIM 360 integration.' },
        { title: 'Configure disciplines', desc: 'Select which trades to check for coordination (MEP, structural, architectural).' },
        { title: 'AI runs coordination', desc: 'Checks for cross-discipline clashes, clearance violations, and routing conflicts in 3D space.' },
        { title: 'Review in model', desc: 'Issues highlighted in the 3D view with trade, severity, and recommended resolution.' },
      ],
      checksTable: [
        { check: 'MEP coordination', catches: 'Pipe/duct/conduit clashes between trades', severity: 'High' },
        { check: 'Clearance violations', catches: 'Insufficient maintenance access around equipment', severity: 'Medium' },
        { check: 'Routing conflicts', catches: 'Overlapping routing paths in 3D space', severity: 'High' },
        { check: 'Model consistency', catches: 'Disconnected or orphaned model elements', severity: 'Low' },
      ],
      disciplines: 'MEP coordination (primary), Structural (planned), Architectural (planned)',
    },
    'cross-discipline': {
      oneLiner: 'Automated cross-discipline coordination review between MEP trades.',
      problem: 'Cross-discipline errors only caught during weekly coordination meetings — too late in the cycle. Manual coordination is ad hoc and error-prone.',
      howItWorks: [
        { title: 'Upload multi-discipline set', desc: 'Upload drawing sets from multiple disciplines (electrical, mechanical, plumbing).' },
        { title: 'AI cross-references', desc: 'Compares elements across disciplines for spatial conflicts, routing interference, and specification mismatches.' },
        { title: 'Flag coordination issues', desc: 'Issues categorized by severity and trades involved. Tolerance-aware to reduce false positives.' },
        { title: 'Review and resolve', desc: 'Each issue shows the conflicting elements from each discipline with recommended resolution.' },
      ],
      checksTable: [
        { check: 'Spatial conflicts', catches: 'Elements from different trades occupying same space', severity: 'High' },
        { check: 'Routing interference', catches: 'Conduit/pipe/duct routing conflicts across disciplines', severity: 'Medium' },
        { check: 'Spec mismatches', catches: 'Conflicting specifications between discipline documents', severity: 'Medium' },
      ],
      disciplines: 'MEP (electrical vs mechanical vs plumbing)',
    },
    'specs-sync': {
      oneLiner: 'Automatically synchronize Revit models, specifications, and schedules across disciplines.',
      problem: 'Specs say one thing, drawings say another, schedules say a third. Cross-document inconsistency is the #1 source of RFIs during construction.',
      howItWorks: [
        { title: 'Connect data sources', desc: 'Link Revit models, specification documents, and Excel schedules.' },
        { title: 'AI maps relationships', desc: 'Identifies which spec callouts correspond to which drawing annotations and model properties.' },
        { title: 'Check for sync', desc: 'Flags any mismatches between documents — spec value vs drawing annotation vs model property.' },
        { title: 'Resolve and sync', desc: 'View each mismatch with the conflicting values. Accept the correct value to sync across all documents.' },
      ],
      checksTable: [
        { check: 'Spec vs drawing', catches: 'Spec callouts that don\'t match drawing annotations', severity: 'High' },
        { check: 'Drawing vs model', catches: 'Drawing annotations that don\'t match Revit model properties', severity: 'High' },
        { check: 'Schedule vs model', catches: 'Excel schedule values that differ from Revit schedules', severity: 'Medium' },
      ],
      disciplines: 'All disciplines — cross-document, not discipline-specific',
    },
  };

  const desc = featureDescriptions[featureId] || {
    oneLiner: `${feature.name} — automated QA/QC capability.`,
    problem: 'Manual processes are slow and error-prone.',
    howItWorks: [],
    checksTable: [],
    disciplines: 'TBD',
  };

  data.oneLiner = desc.oneLiner;
  data.problem = desc.problem;
  data.howItWorks = desc.howItWorks;
  data.checksTable = desc.checksTable;
  data.disciplines = desc.disciplines;

  // If client-specific, add client context
  if (clientSlug) {
    const client = cache.clients.get(clientSlug);
    if (client) {
      data.clientName = client.name;
      data.clientSlug = client.slug;

      const cm = client.constraintMap || {};
      const ds = client.deploymentState || {};
      const plan = client.deploymentPlan || {};

      // Client's pain points relevant to this feature
      data.clientPainPoints = (cm.solutionsAudit?.frictionPoints || []).map(fp => fp.text);

      // Client's user types
      data.clientUserMap = (cm.userMap || []).map(u => ({
        type: u.userType || u['User Type'] || '',
        count: u.count || u.Count || '',
        topPain: u.topPainPoint || u['Top Pain Point'] || '',
      }));

      // Client's deployment status for this feature
      data.clientFeatureStatus = ds.featuresLive?.toLowerCase().includes(feature.name.toLowerCase()) ? 'live'
        : ds.featuresInPhase2?.toLowerCase().includes(feature.name.toLowerCase()) ? 'in-progress'
        : 'planned';

      // Client's relevant issues
      data.clientIssues = (client.issueLog || []).filter(i =>
        i.description?.toLowerCase().includes(feature.name.toLowerCase()) ||
        i.title?.toLowerCase().includes(feature.name.toLowerCase())
      );

      // Client's deployment phases
      data.clientPhases = plan.phases || [];
    }
  }

  return data;
}

// ================================================================
// 4. INVESTOR UPDATE
// ================================================================

/**
 * Extract data for an Investor / Advisory Update.
 * Cross-client rollup: all client summaries, feature matrix, risks,
 * computed portfolio metrics from buildDeploymentsResponse().
 *
 * @param {string} timeWindow - 'last-month' | 'last-quarter'
 * @param {Map} cache - Object with cache.clients
 * @returns {object} Structured data matching the 10-page content spec
 */
function getInvestorUpdateData(timeWindow, cache) {
  const clients = Array.from(cache.clients.values());
  if (clients.length === 0) return null;

  // Build deployments response for cross-client data
  const deployments = buildDeploymentsResponse(cache.clients, '');

  // Period label
  const periodLabel = timeWindow === 'last-quarter' ? 'Last Quarter' : 'Last Month';
  const now = new Date();
  const windowDays = timeWindow === 'last-quarter' ? 90 : 30;
  const windowStart = new Date(now.getTime() - windowDays * 24 * 60 * 60 * 1000);

  // Portfolio-level metrics
  const totalClients = clients.length;
  const activeClients = clients.filter(c => {
    const stage = (c.deploymentState?.stage || '').toLowerCase();
    return stage.includes('active') || stage.includes('phase');
  }).length;

  // Total contract value
  let totalContractValue = 0;
  for (const c of clients) {
    const cv = c.commercial?.contractValue || '';
    const match = cv.match(/[$£]([\d,]+)/);
    if (match) totalContractValue += parseInt(match[1].replace(/,/g, ''), 10);
  }

  // Average adoption across clients with data
  const adoptionValues = clients
    .map(c => c.deploymentState?.adoptionPercent)
    .filter(v => v != null);
  const avgAdoption = adoptionValues.length > 0
    ? Math.round(adoptionValues.reduce((a, b) => a + b, 0) / adoptionValues.length)
    : null;

  // Total features live across all clients
  const totalFeaturesLive = deployments.features.reduce((sum, f) => sum + f.liveCount, 0);

  // Client summaries for portfolio table
  const clientSummaries = deployments.priorityQueue.map(pq => ({
    name: pq.name,
    slug: pq.slug,
    phase: pq.phase,
    health: pq.health,
    adoption: pq.adoption,
    contract: pq.contract,
    score: pq.score,
    topAction: pq.actionItems[0] || '',
  }));

  // Feature matrix
  const featureMatrix = deployments.features.map(f => ({
    name: f.name,
    productStatus: f.productStatus,
    liveCount: f.liveCount,
    inProgressCount: f.inProgressCount,
    totalClients: f.totalClients,
    clientStatuses: f.clientStatuses,
  }));

  // All risks across clients
  const risks = deployments.risks.map(r => ({
    risk: r.risk,
    client: r.clientName,
    likelihood: r.likelihood,
    impact: r.impact,
    mitigation: r.mitigation,
    status: r.status,
  }));

  // Recent issues across all clients (within time window)
  const recentIssues = clients.flatMap(c =>
    (c.issueLog || []).map(i => ({ ...i, clientName: c.name, clientSlug: c.slug }))
  ).filter(i => {
    const d = new Date(i.logged);
    return !isNaN(d.getTime()) && d >= windowStart;
  });

  // Champion quotes across clients
  const championQuotes = clients.flatMap(c =>
    (c.champions || [])
      .filter(ch => ch.keyQuote || ch['Key Quote'])
      .map(ch => ({
        name: ch.name || ch.Name || '',
        role: ch.role || ch.Role || '',
        quote: ch.keyQuote || ch['Key Quote'] || '',
        client: c.name,
      }))
  );

  return {
    period: periodLabel,
    windowStart: windowStart.toISOString().split('T')[0],
    windowEnd: now.toISOString().split('T')[0],
    // Portfolio headline metrics
    totalClients,
    activeClients,
    totalContractValue,
    avgAdoption,
    totalFeaturesLive,
    // Detail
    clientSummaries,
    featureMatrix,
    risks,
    recentIssues,
    championQuotes,
  };
}

// ================================================================
// 5. WEEKLY DEPLOYMENT BRIEF
// ================================================================

/**
 * Extract data for a Weekly Deployment Brief.
 * Pulls from buildDeploymentsResponse(): priority queue, feature matrix,
 * risks, action plans, client timelines.
 *
 * @param {string} style - 'A' | 'B' | 'C' | 'D'
 * @param {Map} cache - Object with cache.clients
 * @returns {object} Structured data — shape varies slightly per style but all fields present
 */
function getWeeklyBriefData(style, cache) {
  const clients = Array.from(cache.clients.values());
  if (clients.length === 0) return null;

  const deployments = buildDeploymentsResponse(cache.clients, '');
  const now = new Date();
  const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

  // Priority queue (sorted by score)
  const priorityQueue = deployments.priorityQueue;

  // Feature matrix
  const featureMatrix = deployments.features;

  // Risks
  const risks = deployments.risks;

  // Action plans (all clients)
  const actionPlans = deployments.actionPlans || [];

  // Per-client recent activity (interactions within last 7 days)
  const clientUpdates = clients.map(c => {
    const interactions = (c.interactionHistory || []).filter(i => {
      const d = new Date(i.date || i.Date);
      return !isNaN(d.getTime()) && d >= weekAgo;
    });
    const ds = c.deploymentState || {};
    const openIssues = (c.issueLog || []).filter(i =>
      i.status && !i.status.toLowerCase().includes('resolved')
    );

    // Days since last interaction
    const allInteractions = c.interactionHistory || [];
    let daysSinceContact = null;
    if (allInteractions.length > 0) {
      const latest = allInteractions
        .map(i => new Date(i.date || i.Date))
        .filter(d => !isNaN(d.getTime()))
        .sort((a, b) => b - a)[0];
      if (latest) daysSinceContact = Math.ceil((now - latest) / (1000 * 60 * 60 * 24));
    }

    return {
      name: c.name,
      slug: c.slug,
      phase: ds.phase || ds.stage || '',
      adoption: ds.adoptionPercent || null,
      health: priorityQueue.find(pq => pq.slug === c.slug)?.health || 'green',
      score: priorityQueue.find(pq => pq.slug === c.slug)?.score || 0,
      openIssueCount: openIssues.length,
      hasBlocking: openIssues.some(i => i.severity === 'blocking'),
      recentInteractions: interactions,
      daysSinceContact,
      topAction: priorityQueue.find(pq => pq.slug === c.slug)?.actionItems[0] || '',
    };
  });

  // Overdue / urgent action plans
  const urgentActions = actionPlans.filter(p => {
    if (p.status?.toLowerCase() === 'resolved' || p.status?.toLowerCase() === 'done') return false;
    if (p.deadline) {
      const d = new Date(p.deadline);
      return !isNaN(d.getTime()) && d <= now;
    }
    return false;
  });

  // This week's actions (deadline within next 7 days)
  const nextWeek = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
  const thisWeekActions = actionPlans.filter(p => {
    if (p.status?.toLowerCase() === 'resolved' || p.status?.toLowerCase() === 'done') return false;
    if (p.deadline) {
      const d = new Date(p.deadline);
      return !isNaN(d.getTime()) && d > now && d <= nextWeek;
    }
    return false;
  });

  // Portfolio health summary
  const healthCounts = { green: 0, amber: 0, red: 0 };
  for (const pq of priorityQueue) {
    healthCounts[pq.health] = (healthCounts[pq.health] || 0) + 1;
  }

  return {
    style,
    date: now.toISOString().split('T')[0],
    weekLabel: `Week of ${now.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}`,
    // Portfolio
    healthCounts,
    priorityQueue,
    featureMatrix,
    risks,
    actionPlans,
    // Per-client
    clientUpdates,
    // Actions
    urgentActions,
    thisWeekActions,
    // Client timelines from deployments
    clientTimelines: deployments.clients,
  };
}

module.exports = {
  getKickoffDeckData,
  getProgressReportData,
  getFeatureWalkthroughData,
  getInvestorUpdateData,
  getWeeklyBriefData,
};
