/**
 * progress-report.js — Content template for Progress Report
 *
 * Converts data from getProgressReportData() into a config object for composeAssetHtml().
 * Format: portrait (A4). Cover: data-forward (snapshot metrics on cover).
 *
 * Density-aware: both densities use the same data-heavy layout (tables, metrics,
 * status bars) since progress reports are inherently dense. Light mode gets slightly
 * more whitespace; dense mode packs tighter.
 *
 * Pages: Cover, Executive Summary, Key Metrics, Findings & Actions.
 */

/**
 * Build a Progress Report config.
 *
 * @param {object} data - From getProgressReportData()
 * @param {string} [highlights] - Ron's selected highlights (freeform text)
 * @param {string} [notes] - Optional notes
 * @param {object} [opts] - Visual options
 * @param {string} [opts.colorMode='black'] - 'black' | 'white'
 * @param {string} [opts.density='light'] - 'light' | 'dense'
 * @returns {object} Config for composeAssetHtml()
 */
function buildProgressReport(data, highlights, notes, opts = {}) {
  if (!data) return null;

  const colorMode = opts.colorMode || 'black';
  const density = opts.density || 'light';
  const directives = opts.feedbackDirectives || {};

  // Determine health status
  const hasBlocking = data.openIssues.some(i => i.severity === 'blocking');
  const health = hasBlocking ? 'red'
    : data.openIssues.some(i => i.severity === 'degrading') ? 'amber'
    : 'green';
  const healthLabel = health === 'red' ? 'At Risk' : health === 'amber' ? 'Needs Attention' : 'On Track';

  // Cover snapshot metrics
  const coverSnapshot = [
    { label: 'Phase', value: data.phase || 'Active', sub: data.period },
    { label: 'Adoption', value: data.adoptionPercent != null ? `${data.adoptionPercent}%` : '—', sub: data.adoptionTarget ? `Target: ${data.adoptionTarget}%` : '' },
    { label: 'Issues', value: `${data.openIssues.length} open`, sub: `${data.resolvedIssues.length} resolved this period` },
    { label: 'Status', value: healthLabel, small: true },
  ];

  const pages = [];

  // --- Page 1: Executive Summary ---
  // Title is a real statement about deployment status, not generic
  const summaryTitle = hasBlocking
    ? `${data.clientName} has blocking issues that need immediate attention`
    : data.adoptionPercent >= (data.adoptionTarget || 70)
    ? `${data.clientName} is on track — adoption ahead of target`
    : `${data.clientName} deployment is progressing through ${data.phase || 'active phase'}`;
  const summaryTitleOverride = progressSummaryTitle(data, directives, summaryTitle, hasBlocking);

  pages.push({
    label: 'Executive Summary',
    title: summaryTitleOverride,
    subtitle: progressSummarySubtitle(data, directives),
    blocks: [
      {
        type: 'status-bar',
        label: 'Deployment Status',
        badge: { text: healthLabel, variant: health === 'red' ? 'fail' : health === 'amber' ? 'warning' : 'pass' },
        desc: data.phase,
      },
      {
        type: 'bullets',
        items: buildSummaryBullets(data, highlights, directives),
      },
    ],
  });

  // --- Page 2: Key Metrics ---
  // Title states the insight, not just "Key Metrics"
  const adoptionGap = data.adoptionTarget && data.adoptionPercent
    ? data.adoptionPercent >= data.adoptionTarget
    : null;
  const metricsTitle = adoptionGap === true
    ? `Adoption at ${data.adoptionPercent}% — exceeding the ${data.adoptionTarget}% target`
    : adoptionGap === false
    ? `Adoption at ${data.adoptionPercent}% — ${data.adoptionTarget - data.adoptionPercent}% gap to close`
    : 'Feature adoption and usage across the deployment';

  pages.push({
    label: 'Performance',
    title: progressMetricsTitle(data, directives, metricsTitle),
    subtitle: progressMetricsSubtitle(directives),
    blocks: [
      {
        type: 'metric-grid',
        columns: 4,
        metrics: [
          {
            label: 'Adoption Rate',
            value: data.adoptionPercent != null ? `${data.adoptionPercent}%` : '—',
            detail: data.adoptionTarget ? `Target: ${data.adoptionTarget}%` : '',
            trend: data.adoptionTarget && data.adoptionPercent
              ? `${data.adoptionPercent >= data.adoptionTarget ? '✓ On target' : `${data.adoptionTarget - data.adoptionPercent}% gap`}`
              : '',
            trendDir: data.adoptionPercent >= (data.adoptionTarget || 0) ? 'up' : 'down',
          },
          {
            label: 'Turnaround',
            value: data.baselineImprovement || '—',
            detail: 'Reduction in review time',
          },
          {
            label: 'Features Live',
            value: data.featuresLive ? data.featuresLive.split(',').length.toString() : '0',
            detail: 'Active capabilities',
          },
          {
            label: 'Active Users',
            value: data.totalUsers || '—',
            detail: 'Engineers + QA leads',
          },
        ],
      },
      ...(data.adoptionByFeature.length > 0 ? [{
        type: 'progress-list',
        items: data.adoptionByFeature.map(f => ({
          label: f.feature,
          value: `${f.percent}%`,
          percent: f.percent,
          variant: f.percent >= 70 ? 'default' : f.percent >= 50 ? 'warn' : 'fail',
        })),
      }] : []),
    ],
  });

  // --- Page 3: Findings & Actions ---
  pages.push({
    label: 'Findings',
    title: data.openIssues.length > 0
      ? `${data.openIssues.length} open issues — ${data.resolvedIssues.length} resolved this period`
      : 'All issues resolved — no open blockers',
    subtitle: 'Issues addressed, risks monitored, and next actions.',
    blocks: [
      // Open issues table (max 4 rows)
      ...(data.openIssues.length > 0 ? [{
        type: 'table',
        headers: ['Issue', 'Severity', 'Status', 'Description'],
        rows: data.openIssues.slice(0, 4).map(i => [
          i.id,
          { text: i.severityText || i.severity, badge: { text: i.severity, variant: severityVariant(i.severity) } },
          i.status,
          i.title.substring(0, 60),
        ]),
      }] : [{
        type: 'callout',
        title: 'No open issues',
        body: 'All issues from this period have been resolved.',
      }]),
      // Risks table
      ...(data.risks.length > 0 ? [{
        type: 'table',
        headers: ['Risk', 'Likelihood', 'Impact', 'Status'],
        rows: data.risks.slice(0, 4).map(r => [
          r.risk,
          r.likelihood,
          r.impact,
          { text: r.status, badge: { text: r.status, variant: r.status.toLowerCase() === 'active' ? 'warning' : 'neutral' } },
        ]),
      }] : []),
      ...(notes ? [{
        type: 'callout',
        variant: 'dark',
        title: 'Notes',
        body: notes,
      }] : []),
    ],
  });

  return {
    format: 'portrait',
    colorMode,
    density,
    coverType: 'data-forward',
    title: 'Progress Report',
    subtitle: `${data.clientName} — Deployment Update`,
    meta: {
      type: 'Progress Report',
      client: data.clientName,
      date: new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
      period: data.period,
      confidential: true,
    },
    coverSnapshot,
    pages,
  };
}

// --- Helpers ---

/**
 * Build executive summary bullets from data + optional highlights.
 * Max 3 bullets to keep the page scannable.
 */
function buildSummaryBullets(data, highlights, directives) {
  const bullets = [];

  // Phase status
  bullets.push(`Deployment is in ${data.phase || 'active phase'}. Adoption at ${data.adoptionPercent ?? '—'}%${data.adoptionTarget ? ` against a ${data.adoptionTarget}% target` : ''}.`);

  // Issues summary
  if (data.openIssues.length > 0) {
    const blocking = data.openIssues.filter(i => i.severity === 'blocking');
    if (blocking.length > 0) {
      bullets.push(`${blocking.length} blocking issue(s) require immediate attention: ${blocking[0].title}.`);
    } else {
      bullets.push(`${data.openIssues.length} open issue(s), none blocking. ${data.resolvedIssues.length} resolved this period.`);
    }
  } else {
    bullets.push('No open issues. All items resolved.');
  }

  // Highlights from Ron (or what's next)
  if (highlights) {
    bullets.push(highlights);
  } else if (data.phases.length > 0) {
    bullets.push(`Next: ${data.phases[0].name || 'Continue current phase.'}`);
  }

  if (directives?.summaryPrefix) {
    bullets.unshift(directives.summaryPrefix);
  }

  return bullets.slice(0, 3);
}

function severityVariant(severity) {
  if (severity === 'blocking') return 'fail';
  if (severity === 'degrading') return 'warning';
  return 'neutral';
}

module.exports = { buildProgressReport };

function progressSummaryTitle(data, directives, fallback, hasBlocking) {
  if (directives.emphasizeRisk && hasBlocking) return `${data.clientName} needs blocker resolution before rollout can accelerate`;
  if (directives.emphasizeAdoption) return `${data.clientName} adoption momentum is the main deployment story`;
  if (directives.emphasizeSpeed) return `${data.clientName} is reducing review cycle time through deployment`;
  return fallback;
}

function progressSummarySubtitle(data, directives) {
  if (directives.emphasizeCostSavings) return `${data.period} — focus on time recovered and the work it unlocks.`;
  if (directives.emphasizeRisk) return `${data.period} — blockers, exposure, and immediate actions.`;
  return `${data.period} — ${data.windowStart} to ${data.windowEnd}`;
}

function progressMetricsTitle(data, directives, fallback) {
  if (directives.emphasizeCostSavings) return `Review time reduction and adoption are the clearest value signals for ${data.clientName}`;
  if (directives.emphasizeSpeed) return `Cycle time and team usage show where deployment is accelerating`;
  return fallback;
}

function progressMetricsSubtitle(directives) {
  if (directives.emphasizeAdoption) return 'Adoption rates first, then the operating impact behind them.';
  if (directives.emphasizeRisk) return 'Usage, throughput, and the risks that may slow rollout.';
  return 'Adoption rates, turnaround improvements, and feature-level breakdown.';
}
