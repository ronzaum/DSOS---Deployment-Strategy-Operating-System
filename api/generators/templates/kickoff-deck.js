/**
 * kickoff-deck.js — Content template for Client Kickoff Deck
 *
 * Converts data from getKickoffDeckData() into a config object for composeAssetHtml().
 * Format: landscape (16:9). Cover: standard.
 *
 * Density-aware: light mode uses split layouts + chevron points (ITAMA-style),
 * dense mode uses section headers + cards + grids (top-down hierarchy).
 *
 * Pages: Cover, The Challenge, The Problem, Structured AI, Deployment Plan,
 * Next Steps, Back Cover.
 */

/**
 * Build a Client Kickoff Deck config.
 *
 * @param {object} data - From getKickoffDeckData()
 * @param {string} [notes] - Optional notes from Ron (e.g. "focus on cost savings")
 * @param {object} [opts] - Visual options
 * @param {string} [opts.colorMode='black'] - 'black' | 'white'
 * @param {string} [opts.density='light'] - 'light' | 'dense'
 * @returns {object} Config for composeAssetHtml()
 */
function buildKickoffDeck(data, notes, opts = {}) {
  if (!data) return null;

  const colorMode = opts.colorMode || 'black';
  const density = opts.density || 'light';
  const directives = opts.feedbackDirectives || {};

  // Pick the best champion quote for the Challenge page
  const heroQuote = data.championQuotes[0] || null;

  // Build next steps from the most actionable data
  const nextSteps = [
    { title: 'Finalise deployment scope', desc: `Confirm Phase 1 features and user groups for ${data.clientName}.` },
    { title: 'Onboard pilot users', desc: `${data.userMap.length > 0 ? data.userMap[0].count + ' ' + data.userMap[0].type + 's' : 'Initial users'} begin using the platform.` },
    { title: 'Weekly check-ins', desc: 'Structured AI FDE embedded in your team. Weekly review of adoption, issues, and feedback.' },
    { title: 'Measure and expand', desc: `Hit ${data.successCriteria || 'adoption targets'}, then expand to Phase 2.` },
  ];

  const pages = [];

  // --- Page 1: The Challenge ---
  if (heroQuote) {
    if (density === 'light') {
      // Light: full-page quote with sage left-border + attribution
      pages.push({
        label: 'The Challenge',
        title: directives.shortenIntro ? `${data.clientName}'s review bottleneck, in one quote` : 'Your team said it best',
        subtitle: kickoffChallengeSubtitle(data.clientName, directives),
        blocks: [
          {
            type: 'quote',
            text: heroQuote.quote,
            attribution: `${heroQuote.name}, ${heroQuote.role}`,
          },
        ],
      });
    } else {
      // Dense: section-title as real statement + bordered quote block
      pages.push({
        label: 'The Challenge',
        title: kickoffChallengeTitle(data.clientName, directives),
        subtitle: kickoffChallengeSubtitle(data.clientName, directives),
        blocks: [
          {
            type: 'quote',
            text: heroQuote.quote,
            attribution: `${heroQuote.name}, ${heroQuote.role}`,
          },
          ...(data.wedgeUseCase ? [{
            type: 'callout',
            title: 'The moment it clicked',
            body: data.wedgeUseCase,
          }] : []),
        ],
      });
    }
  }

  // --- Page 2: The Problem ---
  const teamSize = data.userMap.reduce((sum, u) => sum + (parseInt(u.count) || 0), 0);

  if (density === 'light') {
    // Light: split layout — bold statement left, 3 chevron data points right
    pages.push({
      label: 'The Problem',
      title: kickoffProblemTitle(directives),
      subtitle: kickoffProblemSubtitle(directives),
      blocks: [
        {
          type: 'split',
          statement: kickoffProblemStatement(directives),
          points: [
            { title: '30-45 min per drawing', desc: 'Engineers skip checks under deadline pressure' },
            { title: '2,000+ review hours/year', desc: 'Senior engineering time spent on manual review' },
            { title: `${teamSize || '—'} engineers in pilot`, desc: 'QA leads and engineers checking drawings today' },
          ],
        },
      ],
    });
  } else {
    // Dense: real title statement + 2×2 metric grid with red border on error metric
    pages.push({
      label: 'The Problem',
      title: kickoffProblemTitle(directives),
      subtitle: kickoffProblemSubtitle(directives),
      blocks: [
        {
          type: 'metric-grid',
          columns: 2,
          metrics: [
            { label: 'Manual QA time', value: '30-45 min', detail: 'Per drawing — engineers skip checks under deadline pressure' },
            { label: 'Review hours/year', value: '2,000+', detail: 'Senior engineering time spent on manual review' },
            { label: 'Error rate', value: '10-20%', detail: 'Of errors reach construction — become RFIs and change orders', alert: true },
            { label: 'Team involved', value: teamSize ? teamSize.toString() : '—', detail: 'Engineers and QA leads in the pilot group' },
          ],
        },
      ],
    });
  }

  // --- Page 3: Structured AI ---
  // Top 3 capabilities for light mode points
  const topCapabilities = data.productMatch
    .filter(pm => pm.fit === 'Strong' || pm.fit === 'Partial')
    .slice(0, 3);

  if (density === 'light') {
    // Light: split layout — bold one-liner left, 3 chevron capabilities right
    pages.push({
      label: 'Structured AI',
      title: kickoffSolutionTitle(directives),
      subtitle: kickoffSolutionSubtitle(directives),
      blocks: [
        {
          type: 'split',
          statement: kickoffSolutionStatement(directives),
          points: topCapabilities.length > 0
            ? topCapabilities.map(pm => ({
                title: pm.capability,
                desc: `${pm.need} — ${pm.fit} fit`,
              }))
            : [
                { title: '2D Drawing Checks', desc: 'Automated review of plan sheets against firm standards' },
                { title: 'Code Compliance', desc: 'Building code validation in real-time' },
                { title: 'Specs Sync', desc: 'Cross-reference specs against drawings for conflicts' },
              ],
        },
      ],
    });
  } else {
    // Dense: title + subtitle + 3 solution cards with green checkmarks
    const solutionCards = topCapabilities.length > 0
      ? topCapabilities.map(pm => ({
          type: 'solution-card',
          title: pm.capability,
          body: `${pm.need} — ${pm.fit} fit. ${pm.priority}`,
        }))
      : [
          { type: 'solution-card', title: '2D Drawing Checks', body: 'Automated review of plan sheets against your firm\'s standards and codes.' },
          { type: 'solution-card', title: 'Code Compliance', body: 'Building code validation overlaid directly on drawings.' },
          { type: 'solution-card', title: 'Specs Sync', body: 'Cross-reference specification documents against drawing content.' },
        ];

    pages.push({
      label: 'Structured AI',
      title: kickoffSolutionTitle(directives),
      subtitle: kickoffSolutionSubtitle(directives),
      blocks: solutionCards,
    });
  }

  // --- Page 4: Deployment Plan ---
  if (density === 'light') {
    // Light: section title + 3-phase horizontal timeline with sage active phase
    pages.push({
      label: 'Rollout',
      title: 'Three phases — prove value, then expand',
      subtitle: `A phased rollout designed for ${data.clientName}'s team and timeline.`,
      blocks: [
        ...(data.phases.length > 0 ? [{
          type: 'timeline',
          items: data.phases.map(p => ({
            label: p.timeline || '',
            title: p.number ? `Phase ${p.number}: ${p.name}` : p.name,
            desc: p.items.slice(0, 2).join('. '),
            state: p.status === 'COMPLETE' ? 'done'
                 : p.status === 'IN PROGRESS' ? 'active'
                 : 'future',
          })),
        }] : [{
          type: 'chevron-points',
          points: [
            { title: 'Phase 1 — Pilot', desc: 'Deploy to initial user group, validate core checks' },
            { title: 'Phase 2 — Expand', desc: 'Broaden to full team, add secondary features' },
            { title: 'Phase 3 — Embed', desc: 'Full integration, automated workflows, continuous improvement' },
          ],
        }]),
      ],
    });
  } else {
    // Dense: title + 3 phase cards
    const phaseCards = data.phases.length > 0
      ? data.phases.map((p, i) => ({
          type: 'phase-card',
          number: p.number ? `Phase ${p.number}` : `Phase ${i + 1}`,
          timeline: p.timeline || '',
          title: p.name || '',
          items: p.items.slice(0, 5),
          active: p.status === 'IN PROGRESS',
        }))
      : [
          { type: 'phase-card', number: 'Phase 1', timeline: 'Weeks 1-4', title: 'Pilot', items: ['Deploy core checks', 'Onboard initial users', 'Weekly feedback loop'], active: true },
          { type: 'phase-card', number: 'Phase 2', timeline: 'Weeks 5-8', title: 'Expand', items: ['Full team rollout', 'Secondary features', 'Adoption tracking'] },
          { type: 'phase-card', number: 'Phase 3', timeline: 'Weeks 9-12', title: 'Embed', items: ['Full integration', 'Automated workflows', 'Continuous improvement'] },
        ];

    pages.push({
      label: 'Rollout',
      title: 'Phased rollout — each phase earns the next',
      subtitle: `Designed for ${data.clientName}'s team structure and adoption pace.`,
      blocks: phaseCards,
    });
  }

  // --- Page 5: Next Steps ---
  if (density === 'light') {
    // Light: section title + numbered step list
    pages.push({
      label: 'Next Steps',
      title: 'Four steps to go live',
      subtitle: 'From scoping to weekly check-ins — we handle the ramp.',
      blocks: [
        {
          type: 'next-steps',
          items: nextSteps,
        },
        ...(notes ? [{
          type: 'callout',
          title: 'Additional context',
          body: notes,
        }] : []),
      ],
    });
  } else {
    // Dense: title + 2×2 next-step cards
    pages.push({
      label: 'Next Steps',
      title: 'Here\'s exactly what happens next',
      subtitle: 'Four concrete steps from today to first results.',
      blocks: [
        {
          type: 'next-steps-grid',
          items: nextSteps,
        },
        ...(notes ? [{
          type: 'callout',
          title: 'Additional context',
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
    title: `${data.clientName} × <span class="green">Structured AI</span>`,
    subtitle: 'Deployment Strategy & Onboarding',
    meta: {
      type: 'Client Kickoff Deck',
      client: data.clientName,
      date: new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
      confidential: true,
    },
    pages,
  };
}

module.exports = { buildKickoffDeck };

function kickoffChallengeTitle(clientName, directives) {
  if (directives.emphasizeSpeed) return `${clientName}'s team is losing review time they cannot afford`;
  if (directives.emphasizeCostSavings) return `${clientName}'s team is spending senior hours on preventable QA work`;
  if (directives.emphasizeRisk) return `${clientName}'s team is carrying avoidable QA risk into construction`;
  return 'Your team checks drawings by hand. They\'re running out of hours.';
}

function kickoffChallengeSubtitle(clientName, directives) {
  if (directives.latestFeedbackSummary) return `Revision focus: ${directives.latestFeedbackSummary}`;
  if (directives.shortenIntro) return `What ${clientName}'s team needs to fix first.`;
  if (directives.emphasizeCostSavings) return `Where ${clientName} is losing engineering time and margin today.`;
  return `What ${clientName}'s engineers told us about their review process.`;
}

function kickoffProblemTitle(directives) {
  if (directives.emphasizeCostSavings) return 'Manual QA is expensive long before it becomes a change order';
  if (directives.emphasizeRisk) return 'Manual QA leaves real project risk on the table';
  if (directives.emphasizeSpeed) return 'Manual QA slows every review cycle across the team';
  return 'Every missed error becomes a change order on site';
}

function kickoffProblemSubtitle(directives) {
  if (directives.latestFeedbackSummary) return `Updated around this request: ${directives.latestFeedbackSummary}`;
  if (directives.emphasizeAdoption) return 'The case for a rollout that gets the team using it quickly.';
  if (directives.emphasizeSpeed) return 'Hours lost, decisions delayed, and senior engineers pulled from real work.';
  return 'The true cost of manual QA across your team.';
}

function kickoffProblemStatement(directives) {
  if (directives.emphasizeCostSavings) return 'Manual QA is <em>absorbing</em> senior engineering hours that should stay billable';
  if (directives.emphasizeRisk) return 'Manual QA is <em>letting</em> avoidable risk survive until site coordination';
  if (directives.emphasizeSpeed) return 'Manual QA is <em>slowing</em> every drawing review cycle';
  return 'Manual QA is <em>burning</em> your senior engineers\' time';
}

function kickoffSolutionTitle(directives) {
  if (directives.emphasizeCostSavings) return 'We reduce review effort before it turns into lost margin';
  if (directives.emphasizeRisk) return 'We catch issues before they become RFIs and field rework';
  if (directives.emphasizeAdoption) return 'We deploy AI in a way teams can actually adopt';
  if (directives.emphasizeSpeed) return 'AI review that compresses hours of checking into minutes';
  return 'We review your drawings so your engineers can design';
}

function kickoffSolutionSubtitle(directives) {
  if (directives.latestFeedbackSummary) return `This version reflects: ${directives.latestFeedbackSummary}`;
  if (directives.emphasizeAdoption) return 'Capabilities and rollout choices tuned for a faster first win.';
  if (directives.emphasizeCostSavings) return 'Three capabilities that recover engineering time inside your existing workflow.';
  return 'Three capabilities deployed inside the tools your team already uses.';
}

function kickoffSolutionStatement(directives) {
  if (directives.emphasizeCostSavings) return 'AI agents that protect <em>engineering time</em> and downstream margin';
  if (directives.emphasizeRisk) return 'AI agents that catch the issues <em>before site does</em>';
  if (directives.emphasizeSpeed) return 'AI agents that return review time back to the team';
  return 'AI agents that catch what <em>everyone</em> misses';
}
