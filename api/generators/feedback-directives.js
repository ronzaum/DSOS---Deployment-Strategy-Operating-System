/**
 * Convert freeform feedback history into deterministic template directives.
 * This keeps regenerate server-side and predictable without introducing LLMs.
 */

function deriveFeedbackDirectives(baseNotes, feedbackHistory) {
  const latestFeedback = normalizeLatestFeedback(feedbackHistory);
  const allTexts = [baseNotes, ...(feedbackHistory || []).map((item) => item && typeof item === 'object' ? item.text : item)]
    .filter(Boolean)
    .join('\n')
    .toLowerCase();

  const directives = {
    shortenIntro: hasAny(allTexts, ['shorter intro', 'shorten intro', 'make intro shorter', 'intro shorter', 'make it shorter', 'more concise', 'less text', 'tighten']),
    emphasizeCostSavings: hasAny(allTexts, ['cost savings', 'save money', 'roi', 'return on investment', 'budget', 'efficiency']),
    emphasizeRisk: hasAny(allTexts, ['risk', 'blocker', 'issue', 'urgent', 'attention']),
    emphasizeAdoption: hasAny(allTexts, ['adoption', 'rollout', 'usage', 'engagement', 'onboarding']),
    emphasizeSpeed: hasAny(allTexts, ['faster', 'speed', 'faster review', 'time savings', 'hours', 'quicker']),
    investorAudience: hasAny(allTexts, ['investor', 'board', 'advisory', 'executive']),
    clientSpecific: hasAny(allTexts, ['client', 'customer', 'their team', 'their workflow']),
  };

  directives.latestFeedbackSummary = latestFeedback ? truncateSentence(latestFeedback, 88) : null;
  directives.primaryTheme = pickPrimaryTheme(directives);
  directives.summaryPrefix = buildSummaryPrefix(directives);

  return directives;
}

function hasAny(text, phrases) {
  return phrases.some((phrase) => text.includes(phrase));
}

function pickPrimaryTheme(directives) {
  if (directives.emphasizeCostSavings) return 'cost';
  if (directives.emphasizeRisk) return 'risk';
  if (directives.emphasizeAdoption) return 'adoption';
  if (directives.emphasizeSpeed) return 'speed';
  if (directives.investorAudience) return 'investor';
  return 'default';
}

function buildSummaryPrefix(directives) {
  if (directives.latestFeedbackSummary) {
    return `Revision focus: ${directives.latestFeedbackSummary}`;
  }

  switch (directives.primaryTheme) {
    case 'cost':
      return 'Focus the story on time recovered and downstream cost avoided.';
    case 'risk':
      return 'Lead with the current blockers, exposure, and the actions required next.';
    case 'adoption':
      return 'Lead with rollout momentum, user uptake, and what unlocks broader deployment.';
    case 'speed':
      return 'Lead with review speed, cycle-time reduction, and faster decision-making.';
    case 'investor':
      return 'Lead with portfolio health, ACV, and deployment traction.';
    default:
      return null;
  }
}

function normalizeLatestFeedback(feedbackHistory) {
  const items = feedbackHistory || [];
  const latest = items.length > 0 ? items[items.length - 1] : null;
  if (!latest) return null;
  if (typeof latest === 'string') return latest.trim();
  return (latest.text || '').trim();
}

function truncateSentence(text, max) {
  if (text.length <= max) return text;
  return `${text.slice(0, max - 1).trimEnd()}…`;
}

module.exports = { deriveFeedbackDirectives };
