/**
 * weekly-brief.js — Content template for Weekly Deployment Brief
 *
 * Converts data from getWeeklyBriefData() into a config object for composeAssetHtml().
 * Format: portrait (A4). Cover: data-forward.
 *
 * 4 style options:
 *   A — Dashboard (tables + metrics, scannable in 2 min)
 *   B — Narrative (written memo, one paragraph per client)
 *   C — Action-Oriented (pure task list, zero narrative)
 *   D — Full (A + B + C combined)
 *
 * Density-aware: density controls spacing and header treatment via CSS.
 * Weekly briefs are inherently data-dense, so both modes use similar block
 * types with density affecting visual weight.
 */

/**
 * Build a Weekly Deployment Brief config.
 *
 * @param {object} data - From getWeeklyBriefData()
 * @param {string} style - 'A' | 'B' | 'C' | 'D'
 * @param {object} [opts] - Visual options
 * @param {string} [opts.colorMode='black'] - 'black' | 'white'
 * @param {string} [opts.density='light'] - 'light' | 'dense'
 * @returns {object} Config for composeAssetHtml()
 */
function buildWeeklyBrief(data, style, opts = {}) {
  if (!data) return null;

  const colorMode = opts.colorMode || 'black';
  const density = opts.density || 'light';
  const effectiveStyle = (style || 'A').toUpperCase();

  // Cover snapshot — same for all styles
  const coverSnapshot = [
    { label: 'Clients', value: `${data.healthCounts.green + data.healthCounts.amber + data.healthCounts.red}`, sub: `${data.healthCounts.green} green, ${data.healthCounts.amber} amber, ${data.healthCounts.red} red` },
    { label: 'Priority Issues', value: `${data.urgentActions.length}`, sub: 'overdue actions' },
    { label: 'Active Risks', value: `${data.risks.filter(r => (r.status || '').toLowerCase() === 'active').length}` },
    { label: 'Features Tracked', value: `${data.featureMatrix.length}` },
  ];

  let pages = [];

  if (effectiveStyle === 'A' || effectiveStyle === 'D') {
    pages.push(...buildDashboardPages(data));
  }
  if (effectiveStyle === 'B' || effectiveStyle === 'D') {
    pages.push(...buildNarrativePages(data));
  }
  if (effectiveStyle === 'C' || effectiveStyle === 'D') {
    pages.push(...buildActionPages(data, density));
  }

  // Fallback: if somehow no pages, use dashboard
  if (pages.length === 0) {
    pages = buildDashboardPages(data);
  }

  return {
    format: 'portrait',
    colorMode,
    density,
    coverType: 'data-forward',
    title: 'Weekly Deployment Brief',
    subtitle: data.weekLabel,
    meta: {
      type: 'Weekly Brief',
      date: new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
      period: data.weekLabel,
    },
    coverSnapshot,
    pages,
  };
}

// ================================================================
// STYLE A — Dashboard Pages
// 4 pages: metric grid, priority table, feature matrix, risks + actions
// One block type per page.
// ================================================================

function buildDashboardPages(data) {
  const pages = [];

  // Page 1: Portfolio Health (metric grid only)
  pages.push({
    label: 'Portfolio',
    title: `${data.healthCounts.red > 0 ? data.healthCounts.red + ' client(s) at risk — ' : ''}Portfolio health this week`,
    subtitle: `${data.healthCounts.green} green, ${data.healthCounts.amber} amber, ${data.healthCounts.red} red across all deployments.`,
    blocks: [
      {
        type: 'metric-grid',
        columns: 3,
        metrics: [
          { label: 'Green', value: `${data.healthCounts.green}`, detail: 'On track', accent: false },
          { label: 'Amber', value: `${data.healthCounts.amber}`, detail: 'Needs attention', ...(data.healthCounts.amber > 0 ? {} : {}) },
          { label: 'Red', value: `${data.healthCounts.red}`, detail: 'At risk', ...(data.healthCounts.red > 0 ? { alert: true } : {}) },
        ],
      },
    ],
  });

  // Page 2: Priority Table
  pages.push({
    label: 'Priority',
    title: 'Client priority queue — highest urgency first',
    subtitle: 'Sorted by composite score: health, overdue actions, days since contact.',
    blocks: [
      {
        type: 'table',
        headers: ['Client', 'Health', 'Score', 'Adoption', 'Phase', '#1 Action'],
        rows: data.priorityQueue.map(pq => [
          { text: pq.name, bold: true },
          { text: '', badge: { text: pq.health, variant: healthVariant(pq.health) } },
          `${pq.score}`,
          pq.adoption != null ? `${pq.adoption}%` : '—',
          pq.phase,
          pq.actionItems[0]?.substring(0, 40) || '—',
        ]),
      },
    ],
  });

  // Page 3: Feature Matrix
  pages.push({
    label: 'Features',
    title: `${data.featureMatrix.length} capabilities tracked across ${data.clientUpdates.length} clients`,
    subtitle: 'Feature deployment status and coverage.',
    blocks: [
      {
        type: 'table',
        headers: ['Feature', 'Status', 'Live', 'In Progress', ...data.clientUpdates.map(c => c.name.split(' ')[0])],
        rows: data.featureMatrix.map(f => [
          f.name,
          { text: f.productStatus, badge: { text: f.productStatus, variant: productStatusVariant(f.productStatus) } },
          `${f.liveCount}`,
          `${f.inProgressCount}`,
          ...data.clientUpdates.map(c => {
            const status = f.clientStatuses?.[c.slug] || 'not-deployed';
            return { text: '', badge: { text: statusShort(status), variant: statusVariant(status) } };
          }),
        ]),
      },
    ],
  });

  // Page 4: Risks + Actions
  pages.push({
    label: 'Risks',
    title: data.risks.length > 0
      ? `${data.risks.filter(r => (r.status || '').toLowerCase() === 'active').length} active risks this week`
      : 'No active risks — all deployments stable',
    subtitle: 'Risk register and overdue action items.',
    blocks: [
      ...(data.risks.length > 0 ? [{
        type: 'table',
        headers: ['Risk', 'Client', 'Likelihood', 'Impact', 'Status'],
        rows: data.risks.slice(0, 6).map(r => [
          r.risk,
          r.clientName,
          r.likelihood,
          r.impact,
          { text: r.status, badge: { text: r.status, variant: r.status?.toLowerCase() === 'active' ? 'warning' : 'neutral' } },
        ]),
      }] : [{
        type: 'callout',
        body: 'No active risks this week.',
      }]),
      ...(data.urgentActions.length > 0 ? [{
        type: 'callout',
        variant: 'dark',
        title: `${data.urgentActions.length} overdue action(s)`,
        body: data.urgentActions.slice(0, 3).map(a => `${a.clientName}: ${a.body?.substring(0, 60) || 'Action required'}`).join('. '),
      }] : []),
    ],
  });

  return pages;
}

// ================================================================
// STYLE B — Narrative Pages
// Per-client callouts (3 lines each max) + patterns page
// ================================================================

function buildNarrativePages(data) {
  const pages = [];

  // Page: Per-Client Updates
  pages.push({
    label: 'Client Updates',
    title: 'What happened at each client this week',
    subtitle: 'Ordered by priority — highest urgency first.',
    blocks: data.clientUpdates
      .sort((a, b) => b.score - a.score)
      .map(c => ({
        type: 'callout',
        title: `${c.name} — ${c.health.toUpperCase()}`,
        body: buildClientNarrative(c),
      })),
  });

  // Page: Cross-Client Patterns
  pages.push({
    label: 'Patterns',
    title: 'Recurring themes across the portfolio',
    subtitle: 'Signals that appear in more than one deployment.',
    blocks: [
      {
        type: 'bullets',
        items: buildPatternBullets(data),
      },
    ],
  });

  return pages;
}

// ================================================================
// STYLE C — Action Pages
// Action items (cap 6 per page) + check-in schedule table
// ================================================================

function buildActionPages(data, density) {
  const pages = [];

  // Build action items list
  const actionItems = [];

  // Urgent (overdue)
  for (const a of data.urgentActions.slice(0, 5)) {
    actionItems.push({ title: `OVERDUE — ${a.clientName}`, desc: a.body?.substring(0, 80) || 'Action required' });
  }

  // This week
  for (const a of data.thisWeekActions.slice(0, 5)) {
    actionItems.push({ title: `THIS WEEK — ${a.clientName}`, desc: a.body?.substring(0, 80) || 'Due this week' });
  }

  // Priority actions from clients
  for (const pq of data.priorityQueue.slice(0, 3)) {
    if (pq.actionItems[0]) {
      actionItems.push({ title: pq.name, desc: pq.actionItems[0] });
    }
  }

  // Cap at 6 items per page
  const cappedActions = actionItems.slice(0, 6);

  pages.push({
    label: 'Actions',
    title: cappedActions.length > 0
      ? `${cappedActions.filter(a => a.title.startsWith('OVERDUE')).length} overdue, ${cappedActions.length - cappedActions.filter(a => a.title.startsWith('OVERDUE')).length} upcoming`
      : 'No overdue actions — all plans on track',
    subtitle: 'Prioritized action items for this week.',
    blocks: [
      {
        type: 'next-steps',
        items: cappedActions.length > 0 ? cappedActions : [
          { title: 'No overdue actions', desc: 'All action plans on track.' },
        ],
      },
    ],
  });

  // Page: Check-in Schedule
  pages.push({
    label: 'Schedule',
    title: 'Client contact status and next touchpoints',
    subtitle: 'Sorted by days since last contact — stalest first.',
    blocks: [
      {
        type: 'table',
        headers: ['Client', 'Last Contact', 'Days Since', 'Status', 'Phase'],
        rows: data.clientUpdates
          .sort((a, b) => (b.daysSinceContact || 0) - (a.daysSinceContact || 0))
          .map(c => [
            { text: c.name, bold: true },
            c.daysSinceContact != null ? `${c.daysSinceContact}d ago` : 'Unknown',
            c.daysSinceContact != null ? `${c.daysSinceContact}` : '—',
            { text: '', badge: {
              text: c.daysSinceContact > 14 ? 'Stale' : c.daysSinceContact > 7 ? 'Due' : 'OK',
              variant: c.daysSinceContact > 14 ? 'fail' : c.daysSinceContact > 7 ? 'warning' : 'pass',
            }},
            c.phase,
          ]),
      },
    ],
  });

  return pages;
}

// ================================================================
// HELPERS
// ================================================================

function buildClientNarrative(client) {
  const parts = [];
  parts.push(`${client.phase}. Adoption: ${client.adoption != null ? `${client.adoption}%` : '—'}.`);
  if (client.openIssueCount > 0) {
    parts.push(`${client.openIssueCount} open issue(s)${client.hasBlocking ? ' (includes blocking)' : ''}.`);
  }
  if (client.daysSinceContact != null) {
    parts.push(`Last contact: ${client.daysSinceContact} days ago.`);
  }
  // Cap at ~3 lines
  return parts.slice(0, 3).join(' ');
}

function buildPatternBullets(data) {
  const bullets = [];

  // Health distribution
  const { green, amber, red } = data.healthCounts;
  bullets.push(`Portfolio health: ${green} green, ${amber} amber, ${red} red.`);

  // Stale clients
  const stale = data.clientUpdates.filter(c => c.daysSinceContact > 14);
  if (stale.length > 0) {
    bullets.push(`${stale.length} client(s) with no contact in 14+ days: ${stale.map(c => c.name).join(', ')}.`);
  }

  // Blocking issues
  const blocking = data.clientUpdates.filter(c => c.hasBlocking);
  if (blocking.length > 0) {
    bullets.push(`Blocking issues at: ${blocking.map(c => c.name).join(', ')}.`);
  }

  // Feature coverage observation
  const fullyDeployed = data.featureMatrix.filter(f => f.liveCount === data.clientUpdates.length);
  if (fullyDeployed.length > 0) {
    bullets.push(`${fullyDeployed.length} feature(s) live at all clients: ${fullyDeployed.map(f => f.name).join(', ')}.`);
  }

  if (bullets.length === 1) {
    bullets.push('No significant cross-client patterns this week.');
  }

  return bullets;
}

function healthVariant(health) {
  if (health === 'red') return 'fail';
  if (health === 'amber') return 'warning';
  return 'pass';
}

function productStatusVariant(status) {
  if (status === 'Live') return 'pass';
  if (status === 'Built') return 'info';
  if (status === 'Beta') return 'warning';
  return 'neutral';
}

function statusShort(status) {
  if (status === 'live') return 'Live';
  if (status === 'in-progress') return 'WIP';
  if (status === 'planned') return 'Plan';
  return '—';
}

function statusVariant(status) {
  if (status === 'live') return 'pass';
  if (status === 'in-progress') return 'warning';
  if (status === 'planned') return 'info';
  return 'neutral';
}

module.exports = { buildWeeklyBrief };
