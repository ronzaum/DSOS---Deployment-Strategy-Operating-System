/**
 * Commercial aggregation functions for DS-OS.
 * Computes revenue at risk, pending adoption, urgency scores,
 * proposed actions, effort estimates, and priority queue.
 *
 * All functions operate on parsed client objects from client.js.
 */

/**
 * Compute total revenue at risk across all clients.
 * A client's contract value is at risk if:
 *   - Renewal <90 days AND adoption < target, OR
 *   - Has open blocking issues
 * @param {Object[]} clients - Parsed client objects
 * @param {Date} now - Current date
 * @returns {{ total: number, clients: Array<{ slug, name, contractValue, reason }> }}
 */
function computeRevenueAtRisk(clients, now) {
  const atRisk = [];

  for (const client of clients) {
    const commercial = client.commercial || {};
    const ds = client.deploymentState || {};
    const issues = client.issueLog || [];

    const contractValue = parseMoneyValue(commercial.contractValue || commercial.estimatedValue || '');
    if (!contractValue) continue;

    const reasons = [];

    // Check renewal proximity + adoption gap
    const renewalDate = commercial.renewalDateParsed ? new Date(commercial.renewalDateParsed) : null;
    const daysToRenewal = renewalDate ? Math.ceil((renewalDate - now) / (1000 * 60 * 60 * 24)) : null;
    const adoptionTarget = commercial.adoptionTarget || null;
    const adoptionPercent = ds.adoptionPercent || null;

    if (daysToRenewal !== null && daysToRenewal < 90 && adoptionTarget && adoptionPercent !== null && adoptionPercent < adoptionTarget) {
      reasons.push(`Renewal in ${daysToRenewal}d, adoption ${adoptionPercent}% vs ${adoptionTarget}% target`);
    }

    // Check blocking issues
    const blockingIssues = issues.filter(i =>
      i.severity === 'blocking' && i.status && !i.status.toLowerCase().includes('resolved')
    );
    if (blockingIssues.length > 0) {
      reasons.push(`${blockingIssues.length} blocking issue(s)`);
    }

    if (reasons.length > 0) {
      atRisk.push({
        slug: client.slug,
        name: client.name,
        contractValue,
        reason: reasons.join('; '),
      });
    }
  }

  return {
    total: atRisk.reduce((sum, c) => sum + c.contractValue, 0),
    clients: atRisk,
  };
}

/**
 * Compute pending adoption (users not yet active) across all active deployments.
 * AEC format: "28 engineers (22 active weekly), 4 QA leads (all active)..."
 * @param {Object[]} clients - Parsed client objects
 * @returns {{ totalUsers: number, clientCount: number, clients: Array }}
 */
function computePendingAdoption(clients) {
  const pending = [];

  for (const client of clients) {
    const ds = client.deploymentState || {};
    const stage = (ds.stage || '').toLowerCase();

    // Only count clients with active deployments
    if (stage.includes('intake') || !ds.users || ds.users === 'TBD') continue;

    // Parse total and active users from the users field
    // Patterns: "28 engineers (22 active weekly)", "4 QA leads (all active)", "2 coordinators"
    const userStr = ds.users;
    let totalUsers = 0;
    let activeUsers = 0;

    // Match each "N role (M active)" or "N role (both/all active)" group
    const groups = userStr.split(',').map(s => s.trim());
    for (const group of groups) {
      const totalMatch = group.match(/^(\d+)\s+/);
      if (!totalMatch) continue;
      const groupTotal = parseInt(totalMatch[1], 10);
      totalUsers += groupTotal;

      // Check for active count
      const activeMatch = group.match(/\((\d+)\s+active/i);
      const allActiveMatch = group.match(/\((?:both|all)\s+active\)/i);
      if (activeMatch) {
        activeUsers += parseInt(activeMatch[1], 10);
      } else if (allActiveMatch) {
        activeUsers += groupTotal;
      }
    }

    const pendingUsers = totalUsers - activeUsers;
    if (pendingUsers > 0) {
      const issues = client.issueLog || [];
      const blocker = issues.find(i =>
        i.severity === 'blocking' && i.status && !i.status.toLowerCase().includes('resolved')
      );

      pending.push({
        slug: client.slug,
        name: client.name,
        totalUsers,
        activeUsers,
        pendingUsers,
        blocker: blocker ? `${blocker.id}: ${blocker.title}` : null,
      });
    }
  }

  return {
    totalUsers: pending.reduce((sum, c) => sum + c.pendingUsers, 0),
    clientCount: pending.length,
    clients: pending,
  };
}

/**
 * Compute urgency score for a single client.
 * Weighted composite of: renewal proximity, adoption gap, blocking issues, champion risk.
 * @param {Object} client - Parsed client object
 * @param {Date} now - Current date
 * @returns {{ score: number, factors: string[] }}
 */
function computeUrgencyScore(client, now) {
  const commercial = client.commercial || {};
  const ds = client.deploymentState || {};
  const issues = client.issueLog || [];
  const stakeholders = client.stakeholderMap || [];

  let score = 0;
  const factors = [];

  // Renewal proximity
  const renewalDate = commercial.renewalDateParsed ? new Date(commercial.renewalDateParsed) : null;
  if (renewalDate) {
    const daysToRenewal = Math.ceil((renewalDate - now) / (1000 * 60 * 60 * 24));
    if (daysToRenewal < 30) {
      score += 40;
      factors.push(`Renewal in ${daysToRenewal}d (critical)`);
    } else if (daysToRenewal < 90) {
      score += 25;
      factors.push(`Renewal in ${daysToRenewal}d`);
    }
  }

  // Adoption gap
  const adoptionTarget = commercial.adoptionTarget || null;
  const adoptionPercent = ds.adoptionPercent || null;
  if (adoptionTarget && adoptionPercent !== null) {
    const gap = adoptionTarget - adoptionPercent;
    if (gap > 0) {
      score += Math.min(gap, 30);
      factors.push(`Adoption ${gap}% below target`);
    }
  }

  // Open blocking issues
  const blockingIssues = issues.filter(i =>
    i.severity === 'blocking' && i.status && !i.status.toLowerCase().includes('resolved')
  );
  if (blockingIssues.length > 0) {
    score += blockingIssues.length * 20;
    factors.push(`${blockingIssues.length} blocking issue(s)`);
  }

  // Open degrading issues (lower weight than blocking)
  const degradingIssues = issues.filter(i =>
    i.severity === 'degrading' && i.status && !i.status.toLowerCase().includes('resolved')
  );
  if (degradingIssues.length > 0) {
    score += degradingIssues.length * 8;
    factors.push(`${degradingIssues.length} degrading issue(s)`);
  }

  // Champion risk — check stakeholder trust levels
  for (const sh of stakeholders) {
    const trust = (sh.trustLevel || '').toLowerCase();
    if (trust.includes('low') || trust.includes('declining') || trust.includes('very low')) {
      score += 15;
      factors.push(`Champion risk: ${sh.name} (trust: ${sh.trustLevel})`);
      break;
    }
  }

  // Feature adoption gaps — if any feature is significantly below average
  const adoptionByFeature = ds.adoptionByFeature || [];
  if (adoptionByFeature.length > 0 && adoptionPercent) {
    for (const feat of adoptionByFeature) {
      const gap = adoptionPercent - feat.percent;
      if (gap > 20) {
        score += 5;
        factors.push(`${feat.feature} adoption lagging (${feat.percent}% vs ${adoptionPercent}% avg)`);
        break;
      }
    }
  }

  return { score, factors };
}

/**
 * Generate a proposed action for a client based on hard rules + playbook pattern matching.
 */
function generateProposedAction(client, resolutionPatterns) {
  const commercial = client.commercial || {};
  const ds = client.deploymentState || {};
  const issues = client.issueLog || [];
  const stage = (ds.stage || '').toLowerCase();

  const adoptionTarget = commercial.adoptionTarget || null;
  const adoptionPercent = ds.adoptionPercent || null;
  const economicBuyer = commercial.economicBuyer || 'economic buyer';
  const expansionPotential = commercial.expansionPotential || '';

  const openBlockers = issues.filter(i =>
    i.severity === 'blocking' && i.status && !i.status.toLowerCase().includes('resolved')
  );
  const openIssues = issues.filter(i =>
    i.status && !i.status.toLowerCase().includes('resolved')
  );

  const renewalDate = commercial.renewalDateParsed ? new Date(commercial.renewalDateParsed) : null;
  const now = new Date();
  const daysToRenewal = renewalDate ? Math.ceil((renewalDate - now) / (1000 * 60 * 60 * 24)) : null;

  // Hard rules (priority order)
  if (openBlockers.length > 0) {
    const blocker = openBlockers[0];
    let action = `Resolve ${blocker.id}: ${blocker.title}`;

    // Playbook pattern matching
    if (resolutionPatterns && resolutionPatterns.length > 0) {
      const matchingPattern = resolutionPatterns.find(p =>
        blocker.category && p.issueCategory &&
        blocker.category.toLowerCase().includes(p.issueCategory.toLowerCase())
      );
      if (matchingPattern) {
        action += `. Precedent: ${matchingPattern.name} — ${matchingPattern.resolutionThatWorks || 'see playbook'}`;
      }
    }
    return action;
  }

  if (adoptionTarget && adoptionPercent !== null && adoptionPercent < adoptionTarget && daysToRenewal !== null && daysToRenewal < 90) {
    return `Resolve blockers before renewal conversation with ${economicBuyer}`;
  }

  if (stage.includes('stalled')) {
    const phase = ds.phase || 'current phase';
    return `Re-engage champion, unblock ${phase}`;
  }

  if (adoptionTarget && adoptionPercent !== null && adoptionPercent >= adoptionTarget && openBlockers.length === 0) {
    return `Prepare expansion brief for ${economicBuyer} (${expansionPotential})`;
  }

  // Default: if there are open non-blocking issues
  if (openIssues.length > 0) {
    return `Address ${openIssues.length} open issue(s) to maintain momentum`;
  }

  return 'Monitor — on track';
}

/**
 * Estimate effort for a proposed action.
 */
function estimateEffort(proposedAction) {
  const action = proposedAction.toLowerCase();
  if (action.includes('resolve') && action.includes('issue')) return '2-3 days DS time';
  if (action.includes('resolve') && action.includes('blocker')) return '2-3 days DS time';
  if (action.startsWith('resolve')) return '2-3 days DS time';
  if (action.includes('re-engage') || action.includes('champion')) return '1 day DS + 1 AE call';
  if (action.includes('expansion brief') || action.includes('prepare')) return 'Half day';
  if (action.includes('monitor') || action.includes('on track')) return 'None right now';
  if (action.includes('address')) return '1-2 days DS time';
  if (action.includes('renewal conversation')) return '1 day DS + 1 AE call';
  return '1 day DS time';
}

/**
 * Build the priority queue: urgency-ranked list of all clients with actions.
 */
function buildPriorityQueue(clients, resolutionPatterns, now) {
  const queue = [];

  for (const client of clients) {
    const { score, factors } = computeUrgencyScore(client, now);
    const proposedAction = generateProposedAction(client, resolutionPatterns);
    const effort = estimateEffort(proposedAction);

    let urgency = 'low';
    if (score >= 50) urgency = 'high';
    else if (score >= 20) urgency = 'medium';

    const issues = client.issueLog || [];
    const openBlockers = issues.filter(i =>
      i.severity === 'blocking' && i.status && !i.status.toLowerCase().includes('resolved')
    );
    const blocking = openBlockers.length > 0
      ? openBlockers.map(i => `${i.id}: ${i.title}`).join('; ')
      : 'None';

    queue.push({
      slug: client.slug,
      name: client.name,
      urgency,
      score,
      blocking,
      proposedAction,
      effort,
      factors,
    });
  }

  queue.sort((a, b) => b.score - a.score);
  return queue;
}

/**
 * Compute total contract value across all clients.
 * @param {Object[]} clients - Parsed client objects
 * @returns {number} Total contract value
 */
function computeTotalContractValue(clients) {
  let total = 0;
  for (const client of clients) {
    const val = parseMoneyValue((client.commercial || {}).contractValue || '');
    if (val) total += val;
  }
  return total;
}

/**
 * Compute feature adoption rates across all active clients.
 * @param {Object[]} clients - Parsed client objects
 * @returns {Array<{ feature, avgAdoption, clientCount, clients }>}
 */
function computeFeatureAdoptionRates(clients) {
  const featureMap = new Map();

  for (const client of clients) {
    const ds = client.deploymentState || {};
    const features = ds.adoptionByFeature || [];
    for (const feat of features) {
      if (!featureMap.has(feat.feature)) {
        featureMap.set(feat.feature, { total: 0, count: 0, clients: [] });
      }
      const entry = featureMap.get(feat.feature);
      entry.total += feat.percent;
      entry.count += 1;
      entry.clients.push({ name: client.name, slug: client.slug, percent: feat.percent });
    }
  }

  const rates = [];
  for (const [feature, data] of featureMap) {
    rates.push({
      feature,
      avgAdoption: Math.round(data.total / data.count),
      clientCount: data.count,
      clients: data.clients,
    });
  }

  rates.sort((a, b) => b.avgAdoption - a.avgAdoption);
  return rates;
}

/**
 * Parse a money string like "$150,000", "$1.2M", "$400k", "£250k" into a number.
 * Supports both $ and £.
 */
function parseMoneyValue(str) {
  if (!str) return null;
  const match = str.match(/[$£]([\d,.]+)\s*(k|m|M)?/i);
  if (!match) return null;
  let val = parseFloat(match[1].replace(/,/g, ''));
  const suffix = (match[2] || '').toLowerCase();
  if (suffix === 'k') val *= 1000;
  else if (suffix === 'm') val *= 1000000;
  return val;
}

module.exports = {
  computeRevenueAtRisk,
  computePendingAdoption,
  computeUrgencyScore,
  generateProposedAction,
  estimateEffort,
  buildPriorityQueue,
  computeTotalContractValue,
  computeFeatureAdoptionRates,
  parseMoneyValue,
};
