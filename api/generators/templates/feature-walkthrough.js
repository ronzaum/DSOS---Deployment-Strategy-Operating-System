/**
 * feature-walkthrough.js — Content template for Feature Walkthrough
 *
 * Converts data from getFeatureWalkthroughData() into a config object for composeAssetHtml().
 * Format: landscape (16:9). Cover: standard.
 *
 * Density-aware: light mode uses split layouts + chevron points,
 * dense mode uses section headers + metric grids + cards.
 *
 * Pages: Cover, What This Is, Why It Matters, How It Works,
 * What It Checks, Getting Started, Back Cover.
 */

/**
 * Build a Feature Walkthrough config.
 *
 * @param {object} data - From getFeatureWalkthroughData()
 * @param {string} [notes] - Optional notes
 * @param {object} [opts] - Visual options
 * @param {string} [opts.colorMode='black'] - 'black' | 'white'
 * @param {string} [opts.density='light'] - 'light' | 'dense'
 * @returns {object} Config for composeAssetHtml()
 */
function buildFeatureWalkthrough(data, notes, opts = {}) {
  if (!data) return null;

  const colorMode = opts.colorMode || 'black';
  const density = opts.density || 'light';
  const directives = opts.feedbackDirectives || {};

  const pages = [];

  // --- Page 1: What This Is ---
  if (density === 'light') {
    // Light: split — one-liner left, KV points right
    pages.push({
      label: 'Overview',
      title: featureOverviewTitle(data, directives),
      subtitle: featureOverviewSubtitle(data, directives),
      blocks: [
        {
          type: 'split',
          statement: featureOverviewStatement(data, directives),
          points: [
            { title: 'Product Status', desc: data.featureStatus },
            { title: 'Disciplines', desc: data.disciplines },
            ...(data.isClientSpecific ? [
              { title: data.clientName, desc: data.clientFeatureStatus || 'Planned' },
            ] : []),
          ],
        },
      ],
    });
  } else {
    // Dense: title + KV list
    pages.push({
      label: 'Overview',
      title: featureOverviewTitle(data, directives),
      subtitle: featureOverviewSubtitle(data, directives),
      blocks: [
        {
          type: 'kv',
          items: [
            { label: 'Product Status', value: data.featureStatus },
            { label: 'Disciplines', value: data.disciplines },
            ...(data.isClientSpecific ? [
              { label: 'Client', value: data.clientName },
              { label: 'Deployment Status', value: data.clientFeatureStatus || 'Planned' },
            ] : []),
          ],
        },
      ],
    });
  }

  // --- Page 2: Why It Matters ---
  if (density === 'light') {
    // Light: split — statement left, 3 metric points right
    pages.push({
      label: 'The Problem',
      title: featureProblemTitle(directives),
      subtitle: featureProblemSubtitle(data, directives),
      blocks: [
        {
          type: 'split',
          statement: featureProblemStatement(data, directives),
          points: [
            { title: '30-45 min per drawing', desc: 'Manual review time per sheet' },
            { title: '10-20% error rate', desc: 'Errors reaching construction become RFIs' },
            { title: '7+ day coordination lag', desc: 'Issues found at meetings, not in real-time' },
          ],
        },
      ],
    });
  } else {
    // Dense: title + 3-col metric grid
    pages.push({
      label: 'The Problem',
      title: featureProblemTitle(directives),
      subtitle: featureProblemSubtitle(data, directives),
      blocks: [
        {
          type: 'metric-grid',
          columns: 3,
          metrics: [
            { label: 'Manual review time', value: '30-45 min', detail: 'Per drawing sheet' },
            { label: 'Errors reaching construction', value: '10-20%', detail: 'Become RFIs and change orders', alert: true },
            { label: 'Coordination lag', value: '7+ days', detail: 'Issues found at weekly meetings, not in real-time' },
          ],
        },
        ...(data.isClientSpecific && data.clientPainPoints?.length > 0 ? [{
          type: 'bullets',
          items: data.clientPainPoints.slice(0, 3),
        }] : []),
      ],
    });
  }

  // --- Page 3: How It Works ---
  // Both densities use step-list, capped at 4 steps
  pages.push({
    label: 'Product',
    title: 'Upload, configure, run, review — that\'s it',
    subtitle: `How ${data.featureName} works from first upload to flagged results.`,
    blocks: [
      ...(data.howItWorks.length > 0 ? [{
        type: 'step-list',
        items: data.howItWorks.slice(0, 4).map(step => ({
          title: step.title,
          desc: step.desc,
        })),
      }] : [{
        type: 'step-list',
        items: [
          { title: 'Upload drawings', desc: 'Drop your drawing set into the platform.' },
          { title: 'Configure checks', desc: 'Select which rules and codes to validate against.' },
          { title: 'Run the AI', desc: 'Computer vision scans every sheet in seconds.' },
          { title: 'Review results', desc: 'Flagged issues appear with pass/fail overlays.' },
        ],
      }]),
    ],
  });

  // --- Page 4: What It Checks ---
  // Both densities use same table block, capped at 5 rows
  pages.push({
    label: 'Checks',
    title: data.checksTable.length > 0
      ? `${data.checksTable.length} automated checks — each one replaces manual redline review`
      : 'Checks configured during deployment based on your standards',
    subtitle: `Specific rules validated by ${data.featureName}.`,
    blocks: [
      ...(data.checksTable.length > 0 ? [{
        type: 'table',
        headers: ['Check', 'What It Catches', 'Severity'],
        rows: data.checksTable.slice(0, 5).map(c => [
          c.check,
          c.catches,
          { text: c.severity, badge: { text: c.severity, variant: checkSeverityVariant(c.severity) } },
        ]),
      }] : [{
        type: 'prose',
        text: 'Check definitions are configured during deployment based on your standards and codes.',
      }]),
    ],
  });

  // --- Page 5: Getting Started ---
  const gettingStartedItems = [
    { title: 'Configure checks', desc: `Set up ${data.featureName} rules for your firm's standards and applicable codes.` },
    { title: 'Upload first drawings', desc: 'Upload a drawing set to test. Results appear in seconds.' },
    { title: 'Review and tune', desc: 'Review flagged issues. Dismiss false positives — the AI learns from your feedback.' },
    { title: 'Roll out to team', desc: 'Once tuned, onboard the full user group. Weekly adoption tracking from day one.' },
  ];

  if (density === 'light') {
    // Light: numbered list
    pages.push({
      label: 'Getting Started',
      title: 'Four steps from zero to live',
      subtitle: data.isClientSpecific
        ? `How ${data.clientName} gets ${data.featureName} running.`
        : 'What it takes to go from first upload to full adoption.',
      blocks: [
        {
          type: 'next-steps',
          items: gettingStartedItems,
        },
        ...(notes ? [{
          type: 'callout',
          variant: 'dark',
          title: 'Notes',
          body: notes,
        }] : []),
      ],
    });
  } else {
    // Dense: 2×2 grid
    pages.push({
      label: 'Getting Started',
      title: 'Four steps from zero to live',
      subtitle: data.isClientSpecific
        ? `How ${data.clientName} gets ${data.featureName} running.`
        : 'What it takes to go from first upload to full adoption.',
      blocks: [
        {
          type: 'next-steps-grid',
          items: gettingStartedItems,
        },
        ...(notes ? [{
          type: 'callout',
          variant: 'dark',
          title: 'Notes',
          body: notes,
        }] : []),
      ],
    });
  }

  return {
    format: 'landscape',
    colorMode,
    density,
    coverType: 'standard',
    title: `${data.featureName} — <span class="green">Structured AI</span>`,
    subtitle: `How ${data.featureName} works${data.isClientSpecific ? ` for ${data.clientName}` : ''}`,
    meta: {
      type: 'Feature Walkthrough',
      client: data.isClientSpecific ? data.clientName : null,
      date: new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
      confidential: data.isClientSpecific,
    },
    pages,
  };
}

// --- Helpers ---

function checkSeverityVariant(severity) {
  if (severity === 'Critical') return 'fail';
  if (severity === 'High') return 'warning';
  if (severity === 'Medium') return 'info';
  return 'neutral';
}

module.exports = { buildFeatureWalkthrough };

function featureOverviewTitle(data, directives) {
  if (directives.emphasizeSpeed) return `${data.featureName} cuts manual review work before it slows the team`;
  if (directives.emphasizeRisk) return `${data.featureName} reduces the issues that escape manual review`;
  if (directives.emphasizeAdoption) return `${data.featureName} is built for practical team rollout`;
  return data.oneLiner;
}

function featureOverviewSubtitle(data, directives) {
  if (directives.latestFeedbackSummary) return `Revision focus: ${directives.latestFeedbackSummary}`;
  if (directives.clientSpecific && data.isClientSpecific) return `What ${data.featureName} changes inside ${data.clientName}'s workflow.`;
  if (directives.shortenIntro) return `The shortest version of why ${data.featureName} matters.`;
  return `What ${data.featureName} does and where it fits in your workflow.`;
}

function featureOverviewStatement(data, directives) {
  if (directives.emphasizeCostSavings) return `${data.featureName} helps teams protect <em>engineering time</em> on every review cycle`;
  if (directives.emphasizeRisk) return `${data.featureName} catches issues <em>before coordination and site work</em>`;
  return data.oneLiner;
}

function featureProblemTitle(directives) {
  if (directives.emphasizeCostSavings) return 'Manual checking burns time that should stay on design work';
  if (directives.emphasizeSpeed) return 'Manual checks slow every drawing package review';
  if (directives.emphasizeRisk) return 'Manual checks miss issues that become expensive downstream';
  return 'Manual checks miss errors that cost real money on site';
}

function featureProblemSubtitle(data, directives) {
  if (directives.latestFeedbackSummary) return `Updated to address: ${directives.latestFeedbackSummary}`;
  if (directives.emphasizeAdoption) return `Why teams adopt ${data.featureName.toLowerCase()} once manual review starts to bottleneck.`;
  return `Why ${data.featureName.toLowerCase()} automation matters for engineering teams.`;
}

function featureProblemStatement(data, directives) {
  if (directives.emphasizeSpeed) return 'Manual review is <em>too slow</em> for teams shipping drawing sets under deadline';
  if (directives.emphasizeRisk) return 'Manual review is <em>too fragile</em> to catch every critical issue';
  return data.problem || 'Manual review is <em>slow</em>, error-prone, and unscalable';
}
