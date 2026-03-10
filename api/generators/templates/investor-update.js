/**
 * investor-update.js — Content template for Investor / Advisory Update
 *
 * Converts data from getInvestorUpdateData() into a config object for composeAssetHtml().
 * Format: portrait (A4). Cover: data-forward (snapshot metrics on cover).
 *
 * Density-aware: investor updates are table-heavy by nature. Both densities
 * use the same block types (tables, metric grids) — density affects spacing
 * and header treatment via CSS.
 *
 * Pages: Cover, TL;DR, Portfolio Snapshot, Feature Coverage, Risks.
 */

/**
 * Build an Investor Update config.
 *
 * @param {object} data - From getInvestorUpdateData()
 * @param {string} [notes] - Optional notes (e.g. "Raymond wants ARR focus")
 * @param {object} [opts] - Visual options
 * @param {string} [opts.colorMode='black'] - 'black' | 'white'
 * @param {string} [opts.density='light'] - 'light' | 'dense'
 * @returns {object} Config for composeAssetHtml()
 */
function buildInvestorUpdate(data, notes, opts = {}) {
  if (!data) return null;

  const colorMode = opts.colorMode || 'black';
  const density = opts.density || 'light';
  const directives = opts.feedbackDirectives || {};

  // Format contract value for display
  const contractDisplay = formatCurrency(data.totalContractValue);

  // Cover snapshot metrics
  const coverSnapshot = [
    { label: 'Active Clients', value: `${data.activeClients}/${data.totalClients}` },
    { label: 'Portfolio ACV', value: contractDisplay },
    { label: 'Avg Adoption', value: data.avgAdoption != null ? `${data.avgAdoption}%` : '—' },
    { label: 'Features Live', value: `${data.totalFeaturesLive}`, sub: 'across all clients' },
  ];

  const pages = [];

  // --- Page 1: TL;DR ---
  // 4-col metric grid + 3 bullets max
  pages.push({
    label: 'Summary',
    title: investorSummaryTitle(data, contractDisplay, directives),
    subtitle: investorSummarySubtitle(data, directives),
    blocks: [
      {
        type: 'metric-grid',
        columns: 4,
        metrics: [
          { label: 'Clients', value: `${data.activeClients} active`, detail: `${data.totalClients} total` },
          { label: 'ACV', value: contractDisplay, detail: 'Annual contract value' },
          { label: 'Avg Adoption', value: data.avgAdoption != null ? `${data.avgAdoption}%` : '—', detail: 'Across active deployments' },
          { label: 'Features Deployed', value: `${data.totalFeaturesLive}`, detail: 'Live across all clients' },
        ],
      },
      {
        type: 'bullets',
        items: buildTldrBullets(data, directives).slice(0, 3),
      },
      ...(notes ? [{
        type: 'callout',
        variant: 'dark',
        title: 'Focus',
        body: notes,
      }] : []),
    ],
  });

  // --- Page 2: Portfolio Snapshot ---
  // Table only. Truncate "Top Action" to 30 chars.
  pages.push({
    label: 'Portfolio',
    title: investorPortfolioTitle(data, directives),
    subtitle: investorPortfolioSubtitle(directives),
    blocks: [
      {
        type: 'table',
        headers: ['Client', 'Phase', 'Health', 'Adoption', 'Contract', 'Top Action'],
        rows: data.clientSummaries.map(c => [
          { text: c.name, bold: true },
          c.phase,
          { text: '', badge: { text: c.health, variant: healthVariant(c.health) } },
          c.adoption != null ? `${c.adoption}%` : '—',
          c.contract,
          c.topAction.substring(0, 30),
        ]),
      },
    ],
  });

  // --- Page 3: Feature Coverage ---
  // Table only. No quote on same page.
  pages.push({
    label: 'Product',
    title: `${data.featureMatrix.filter(f => f.liveCount > 0).length} of ${data.featureMatrix.length} capabilities deployed to at least one client`,
    subtitle: 'Feature-level deployment status across the portfolio.',
    blocks: [
      {
        type: 'table',
        headers: ['Feature', 'Product Status', 'Live', 'In Progress', 'Coverage'],
        rows: data.featureMatrix.map(f => [
          f.name,
          { text: f.productStatus, badge: { text: f.productStatus, variant: productStatusVariant(f.productStatus) } },
          `${f.liveCount}/${f.totalClients}`,
          `${f.inProgressCount}`,
          { text: `${Math.round((f.liveCount / f.totalClients) * 100)}%`, bold: true },
        ]),
      },
    ],
  });

  // --- Page 4: Risks ---
  // Risks table (max 6 rows)
  pages.push({
    label: 'Risk',
    title: data.risks.length > 0
      ? `${data.risks.filter(r => (r.status || '').toLowerCase() === 'active').length} active risks across ${new Set(data.risks.map(r => r.client)).size} clients`
      : 'No active risks — all deployments in monitoring status',
    subtitle: 'Portfolio-level risk register and recent issues.',
    blocks: [
      ...(data.risks.length > 0 ? [{
        type: 'table',
        headers: ['Risk', 'Client', 'Likelihood', 'Impact', 'Status'],
        rows: data.risks.slice(0, 6).map(r => [
          r.risk,
          r.client,
          r.likelihood,
          r.impact,
          { text: r.status, badge: { text: r.status, variant: r.status.toLowerCase() === 'active' ? 'warning' : 'neutral' } },
        ]),
      }] : [{
        type: 'callout',
        title: 'No active risks',
        body: 'All risks are currently in monitoring status.',
      }]),
    ],
  });

  return {
    format: 'portrait',
    colorMode,
    density,
    coverType: 'data-forward',
    title: 'Deployment Update',
    subtitle: `Structured AI — ${data.period}`,
    meta: {
      type: 'Investor Update',
      date: new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
      period: data.period,
      confidential: true,
    },
    coverSnapshot,
    pages,
  };
}

// --- Helpers ---

function buildTldrBullets(data, directives) {
  const bullets = [];

  if (directives?.summaryPrefix) {
    bullets.push(directives.summaryPrefix);
  }

  bullets.push(`${data.activeClients} of ${data.totalClients} clients in active deployment. Portfolio ACV: ${formatCurrency(data.totalContractValue)}.`);

  // Biggest win — highest adoption
  const topClient = data.clientSummaries.reduce((best, c) =>
    (c.adoption || 0) > (best.adoption || 0) ? c : best
  , data.clientSummaries[0]);
  if (topClient) {
    bullets.push(`Strongest deployment: ${topClient.name} at ${topClient.adoption || '—'}% adoption.`);
  }

  // Biggest risk
  const atRisk = data.clientSummaries.filter(c => c.health === 'red');
  if (atRisk.length > 0) {
    bullets.push(`${atRisk.length} client(s) at risk: ${atRisk.map(c => c.name).join(', ')}.`);
  }

  return bullets;
}

function formatCurrency(value) {
  if (value >= 1000000) return `$${(value / 1000000).toFixed(1)}M`;
  if (value >= 1000) return `$${Math.round(value / 1000)}k`;
  return `$${value}`;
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

module.exports = { buildInvestorUpdate };

function investorSummaryTitle(data, contractDisplay, directives) {
  if (directives.emphasizeAdoption) return `${data.activeClients} active deployments — adoption is the portfolio lever to watch`;
  if (directives.emphasizeRisk) return `${data.activeClients} active deployments — portfolio risk needs active management`;
  if (directives.emphasizeCostSavings || directives.investorAudience) return `${data.activeClients} active deployments — ${contractDisplay} ACV tied to execution quality`;
  return `${data.activeClients} active deployments — ${contractDisplay} ACV`;
}

function investorSummarySubtitle(data, directives) {
  if (directives.emphasizeRisk) return `${data.period} — portfolio health, exposure, and the accounts that need intervention.`;
  if (directives.emphasizeAdoption) return `${data.period} — deployment traction and where rollout momentum is strongest.`;
  return `${data.period} — portfolio health and deployment velocity.`;
}

function investorPortfolioTitle(data, directives) {
  if (directives.emphasizeRisk) return `${data.totalClients} clients from pilot to production — focus on the accounts at risk`;
  if (directives.emphasizeAdoption) return `${data.totalClients} clients from pilot to production — adoption determines expansion`;
  return `${data.totalClients} clients from pilot to production`;
}

function investorPortfolioSubtitle(directives) {
  if (directives.emphasizeCostSavings) return 'Phase, adoption, contract value, and where execution protects revenue.';
  return 'Phase, health, adoption, and contract value at a glance.';
}
