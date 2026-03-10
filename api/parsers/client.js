/**
 * Parser for DS-OS client markdown files.
 * Handles all 10 sections: Profile, Commercial, Deployment State, Constraint Map,
 * Deployment Plan, Issue Log, Interaction History, Stakeholder Map, Playbook Contributions, Champions.
 */

const {
  splitSections,
  parseKeyValueBullets,
  parseTable,
  isPlaceholder,
  extractTitle,
  toSlug,
  parseSeverity,
  parsePhaseHeading,
} = require('./utils');

/**
 * Parse a complete client markdown file into structured JSON.
 * @param {string} content - Raw markdown content
 * @param {string} filename - Filename (used for slug fallback)
 * @returns {Object} Parsed client data
 */
function parseClientFile(content, filename) {
  const name = extractTitle(content) || filename.replace('.md', '');
  // Derive slug from filename, not title — filenames are the canonical slugs
  // (e.g. syska_hennessy.md → syska_hennessy, not syska_hennessy_group from title)
  const slug = filename.replace('.md', '');
  const sections = splitSections(content, 2);

  return {
    name,
    slug,
    profile: parseProfile(sections.get('Profile')),
    commercial: parseCommercial(sections.get('Commercial')),
    deploymentState: parseDeploymentState(sections.get('Deployment State')),
    constraintMap: parseConstraintMap(sections.get('Constraint Map')),
    deploymentPlan: parseDeploymentPlan(sections.get('Deployment Plan')),
    issueLog: parseIssueLog(sections.get('Issue Log')),
    interactionHistory: parseInteractionHistory(sections.get('Interaction History')),
    stakeholderMap: parseStakeholderMap(sections.get('Stakeholder Map')),
    playbookContributions: parsePlaybookContributions(sections.get('Playbook Contributions')),
    champions: parseChampions(sections.get('Champions')),
  };
}

function parseProfile(content) {
  if (!content || isPlaceholder(content)) return null;
  return parseKeyValueBullets(content);
}

function parseCommercial(content) {
  if (!content || isPlaceholder(content)) return null;
  const parsed = parseKeyValueBullets(content);

  // Extract numeric expansion potential value (parse $X or £X string to number)
  if (parsed.expansionPotential) {
    const epMatch = parsed.expansionPotential.match(/[$£]([\d,.]+)\s*(k|m|M)?/i);
    if (epMatch) {
      let val = parseFloat(epMatch[1].replace(/,/g, ''));
      const suffix = (epMatch[2] || '').toLowerCase();
      if (suffix === 'k') val *= 1000;
      else if (suffix === 'm') val *= 1000000;
      parsed.expansionPotentialValue = val;
    }
  }

  // Parse renewal date as ISO string if valid
  if (parsed.renewalDate) {
    const d = new Date(parsed.renewalDate);
    if (!isNaN(d.getTime())) {
      parsed.renewalDateParsed = d.toISOString();
    }
  }

  // Extract adoption target from success criteria (e.g. "60% adoption" or "85% adoption")
  if (parsed.successCriteria) {
    const adoptionTargetMatch = parsed.successCriteria.match(/(\d+)%\s*(?:\w+\s+)?adoption/i);
    if (adoptionTargetMatch) {
      parsed.adoptionTarget = parseInt(adoptionTargetMatch[1], 10);
    }
  }

  return parsed;
}

function parseDeploymentState(content) {
  if (!content || isPlaceholder(content)) return null;
  const parsed = parseKeyValueBullets(content);

  // Extract numeric adoption percentage if present
  if (parsed.adoption) {
    const adoptionMatch = parsed.adoption.match(/(\d+)%/);
    if (adoptionMatch) {
      parsed.adoptionPercent = parseInt(adoptionMatch[1], 10);
    }
  }

  // Extract adoption by feature sub-bullets
  // Pattern: "  - Feature name: X% (N/M users)"
  const adoptionByFeature = [];
  const abfRegex = /^\s+-\s+(.+?):\s+(\d+)%\s+\(([^)]+)\)/gm;
  let abfMatch;
  while ((abfMatch = abfRegex.exec(content)) !== null) {
    const detail = abfMatch[3].trim();
    // Try to extract N/M users pattern
    const nmMatch = detail.match(/(\d+)\/(\d+)\s+users?/);
    adoptionByFeature.push({
      feature: abfMatch[1].trim(),
      percent: parseInt(abfMatch[2], 10),
      active: nmMatch ? parseInt(nmMatch[1], 10) : null,
      total: nmMatch ? parseInt(nmMatch[2], 10) : null,
      detail,
    });
  }
  if (adoptionByFeature.length > 0) {
    parsed.adoptionByFeature = adoptionByFeature;
  }

  return parsed;
}

function parseConstraintMap(content) {
  if (!content || isPlaceholder(content)) return null;

  const subsections = splitSections(content, 3);

  // User Map is a table
  const userMapContent = subsections.get('User Map');
  const userMap = userMapContent ? parseTable(userMapContent) : [];

  // Solutions Audit is a mix of bold key-value and emoji bullets
  const solutionsAuditContent = subsections.get('Solutions Audit');
  const solutionsAudit = parseSolutionsAudit(solutionsAuditContent);

  // Product Match is a table
  const productMatchContent = subsections.get('Product Match');
  const productMatch = productMatchContent ? parseTable(productMatchContent) : [];

  // Wedge use case is a bold-prefixed line after the product match table
  let wedgeUseCase = null;
  if (content) {
    const wedgeMatch = content.match(/\*\*Wedge use case:\*\*\s*(.+)/);
    if (wedgeMatch) wedgeUseCase = wedgeMatch[1].trim();
  }

  return { userMap, solutionsAudit, productMatch, wedgeUseCase };
}

function parseSolutionsAudit(content) {
  if (!content) return { previousTools: '', frictionPoints: [] };

  const toolsMatch = content.match(/\*\*Previous tools:\*\*\s*(.+)/);
  const previousTools = toolsMatch ? toolsMatch[1].trim() : '';

  // Parse friction points with emoji severity
  const frictionPoints = [];
  const frictionRegex = /^-\s+(🔴|🟠|🟢)\s+(.+)$/gm;
  let match;
  while ((match = frictionRegex.exec(content)) !== null) {
    const severity = parseSeverity(match[1]);
    frictionPoints.push({
      severity: severity.level,
      emoji: match[1],
      text: match[2].trim(),
    });
  }

  return { previousTools, frictionPoints };
}

function parseDeploymentPlan(content) {
  if (!content || isPlaceholder(content)) return null;

  const subsections = splitSections(content, 3);
  let method = null;
  const phases = [];
  let riskRegister = [];
  const actionPlans = [];

  for (const [heading, body] of subsections) {
    if (heading.startsWith('Method:') || heading.startsWith('Method ')) {
      const name = heading.replace(/^Method:\s*/, '').replace(/^Method\s*/, '').trim();
      const rationaleMatch = body.match(/\*\*Rationale:\*\*\s*(.+)/);
      method = {
        name: name || heading,
        rationale: rationaleMatch ? rationaleMatch[1].trim() : '',
      };
    } else if (heading.startsWith('Phase')) {
      const phaseInfo = parsePhaseHeading(heading);
      // Parse bullet features (lines starting with -)
      const features = body
        .split('\n')
        .filter(line => line.trim().startsWith('-'))
        .map(line => line.trim().replace(/^-\s+/, ''));

      phases.push({ ...phaseInfo, features });
    } else if (heading === 'Risk Register') {
      riskRegister = parseTable(body);
    } else if (heading.startsWith('Action Plan')) {
      // New format: "Action Plan — 2026-03-10T14:32 | Status: Open | Deadline: 2026-03-17"
      // Old format: "Action Plan — 2026-03-10" (backward compat)
      const newFmt = heading.match(
        /^Action Plan\s*—\s*(.+?)\s*\|\s*Status:\s*(\w[\w ]*\w)\s*\|\s*Deadline:\s*(.*)$/
      );
      const oldFmt = heading.match(/^Action Plan\s*—\s*(.+)$/);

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

      actionPlans.push({ date, status, deadline, body: body.trim() });
    }
  }

  return { method, phases, riskRegister, actionPlans };
}

function parseIssueLog(content) {
  if (!content || isPlaceholder(content)) return [];

  const subsections = splitSections(content, 3);
  const issues = [];

  for (const [heading, body] of subsections) {
    // Parse heading: "ISSUE-001 | Data format inconsistency..."
    const headingMatch = heading.match(/^(ISSUE-\d+)\s*\|\s*(.+)$/);
    if (!headingMatch) continue;

    const fields = parseKeyValueBullets(body);
    const severity = parseSeverity(fields.severity || '');

    issues.push({
      id: headingMatch[1],
      title: headingMatch[2].trim(),
      status: fields.status || '',
      logged: fields.logged || '',
      source: fields.source || '',
      category: fields.category || '',
      severity: severity.level,
      severityEmoji: severity.emoji,
      severityText: severity.text || '',
      affectedUsers: fields.affectedUsers || '',
      description: fields.description || '',
      resolutionDate: fields.resolutionDate || '',
      crossClientScan: fields.crossClientScan || '',
      rootCause: fields.rootCause || '',
      resolution: fields.resolution || '',
      prevention: fields.prevention || '',
      playbookUpdate: fields.playbookUpdate || '',
      note: fields.note || '',
    });
  }

  return issues;
}

function parseInteractionHistory(content) {
  if (!content || isPlaceholder(content)) return [];
  return parseTable(content);
}

function parseStakeholderMap(content) {
  if (!content || isPlaceholder(content)) return [];
  return parseTable(content);
}

function parsePlaybookContributions(content) {
  if (!content || isPlaceholder(content)) return [];

  // Check for "No contributions yet." type text
  if (content.trim().toLowerCase().includes('no contributions')) return [];

  // Parse: "- 2025-12-18 | "Template normalisation" pattern added..."
  const contributions = [];
  const lines = content.split('\n').filter(line => line.trim().startsWith('-'));

  for (const line of lines) {
    const match = line.match(/^-\s+(\d{4}-\d{2}-\d{2})\s*\|\s*(.+)$/);
    if (match) {
      contributions.push({ date: match[1], description: match[2].trim() });
    } else {
      contributions.push({ date: '', description: line.trim().replace(/^-\s+/, '') });
    }
  }

  return contributions;
}

/**
 * Parse the Champions section (table of internal advocates driving adoption).
 */
function parseChampions(content) {
  if (!content || isPlaceholder(content)) return [];
  return parseTable(content);
}

/**
 * Build a summary object for the overview table from a parsed client.
 */
function buildClientSummary(client) {
  const ds = client.deploymentState || {};
  const commercial = client.commercial || {};
  const issues = client.issueLog || [];

  const openIssues = issues.filter(i => i.status && !i.status.toLowerCase().includes('resolved'));
  const hasBlocking = openIssues.some(i => i.severity === 'blocking');

  // Determine health from stage and issues
  let health = 'green';
  if (hasBlocking) health = 'red';
  else if (ds.stage && ds.stage.toLowerCase().includes('at risk')) health = 'red';
  else if (ds.stage && ds.stage.toLowerCase().includes('stalled')) health = 'red';
  else if (openIssues.some(i => i.severity === 'degrading')) health = 'amber';

  // Determine display stage from phase
  let stage = 'Intake';
  if (ds.phase) {
    if (ds.phase.includes('Phase 1')) stage = 'Phase 1';
    else if (ds.phase.includes('Phase 2')) stage = 'Phase 2';
    else if (ds.phase.includes('Phase 3')) stage = 'Phase 3';
  }
  if (health === 'red' && stage !== 'Intake') stage = 'At Risk';

  // Parse users — AEC format: "28 engineers (22 active weekly), 4 QA leads (all active), 2 coordinators"
  // Split by comma, extract leading count from each group
  let users = null;
  if (ds.users && ds.users !== 'TBD') {
    const groups = ds.users.split(',');
    let totalUsers = 0;
    let activeUsers = 0;
    for (const group of groups) {
      const g = group.trim();
      const leadingCount = g.match(/^(\d+)\s+/);
      if (!leadingCount) continue;
      const groupTotal = parseInt(leadingCount[1], 10);
      totalUsers += groupTotal;
      // Check for active count in parentheses
      const activeMatch = g.match(/\((\d+)\s+active/i);
      const allActiveMatch = g.match(/\((?:both|all)\s+active\)/i);
      if (activeMatch) {
        activeUsers += parseInt(activeMatch[1], 10);
      } else if (allActiveMatch) {
        activeUsers += groupTotal;
      }
    }
    if (totalUsers > 0) {
      users = `${activeUsers}/${totalUsers}`;
    }
  }

  // Contract display — supports both $ and £
  let contract = commercial.contractValue || commercial.estimatedValue || 'Scoping';
  const currencyMatch = contract.match(/([$£])([\d,]+)/);
  if (currencyMatch) {
    const symbol = currencyMatch[1];
    const num = parseInt(currencyMatch[2].replace(/,/g, ''), 10);
    if (num >= 1000000) contract = `${symbol}${(num / 1000000).toFixed(1)}M`;
    else if (num >= 1000) contract = `${symbol}${Math.round(num / 1000)}k`;
  }

  // Next action from most recent interaction
  const interactions = client.interactionHistory || [];
  const lastInteraction = interactions[interactions.length - 1];
  const nextAction = lastInteraction ? lastInteraction.summary.substring(0, 60) : '';

  // Features live count
  const featuresLive = ds.featuresLive
    ? ds.featuresLive.split(',').map(f => f.trim()).filter(Boolean).length
    : 0;

  return {
    client: client.name,
    slug: client.slug,
    sector: client.profile?.sector?.split('—')[0]?.trim() || 'AEC',
    stage,
    health,
    contract,
    users: users || '—',
    adoption: ds.adoptionPercent || null,
    openIssues: openIssues.length,
    hasBlocking,
    nextAction,
    featuresLive,
    pipelineStage: commercial.pipelineStage || null,
    renewalDate: commercial.renewalDate || null,
    expansionPotential: commercial.expansionPotential || null,
    adoptionTarget: commercial.adoptionTarget || null,
  };
}

module.exports = { parseClientFile, buildClientSummary };
