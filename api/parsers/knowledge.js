/**
 * Parser for DS-OS knowledge base files (AEC / Structured AI domain).
 *
 * Four dedicated parsers extract domain-specific data shapes from markdown:
 *   parseProduct()       → structured_product.md  → capabilities, metrics, competitors, moat
 *   parseBuildingCodes() → building_codes.md       → Standard[] with severity, examples, scenarios
 *   parseWorkflows()     → qaqc_workflows.md       → InspectionType[] with processFlow steps
 *   parseDomain()        → aec_domain.md           → categories[] + insights[]
 *
 * Two embedded data sections (not parsed from files):
 *   STAKEHOLDER_PERSONAS   → 11 AEC personas with talking/friction points
 *   DEPLOYMENT_QUESTIONS   → 5 question groups for deployment conversations
 */

const { splitSections, parseKeyValueBullets, parseTable } = require('./utils');

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Generate a URL-safe slug from a heading string */
function toSlug(text) {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

/** Extract plain bullet items (lines starting with -) as string array */
function extractBullets(content) {
  return content
    .split('\n')
    .filter(line => line.trim().startsWith('- '))
    .map(line => line.trim().replace(/^-\s+/, ''));
}

/** Extract numbered list items: "1. **Label** — Detail" → { id, label, detail } */
function extractNumberedSteps(content) {
  const steps = [];
  const regex = /^(\d+)\.\s+\*\*([^*]+)\*\*\s*[—–-]?\s*(.*)/gm;
  let match;
  while ((match = regex.exec(content)) !== null) {
    steps.push({
      id: parseInt(match[1], 10),
      label: match[2].trim(),
      detail: match[3].trim(),
    });
  }
  return steps;
}

/** Split content by H1 headings (# Title) — used for workflows and domain */
function splitByH1(content) {
  const lines = content.split('\n');
  const sections = new Map();
  let currentHeading = null;
  let currentLines = [];

  for (const line of lines) {
    // Match lines starting with exactly "# " (H1) but NOT "## " (H2+)
    if (line.match(/^# /) && !line.startsWith('## ')) {
      if (currentHeading !== null) {
        sections.set(currentHeading, currentLines.join('\n').trim());
      }
      currentHeading = line.replace(/^#\s+/, '').trim();
      currentLines = [];
    } else if (currentHeading !== null) {
      currentLines.push(line);
    }
  }

  if (currentHeading !== null) {
    sections.set(currentHeading, currentLines.join('\n').trim());
  }

  return sections;
}

// ---------------------------------------------------------------------------
// Step 1: parseProduct() — structured_product.md
// ---------------------------------------------------------------------------

/**
 * Parse structured_product.md into the ProductSection data shape.
 * @param {string} content - Raw markdown content
 * @returns {{ id, title, icon, description, data: ProductData }}
 */
function parseProduct(content) {
  if (!content) return null;

  const h2Sections = splitSections(content, 2);

  // --- Description ---
  const description = h2Sections.get('What Structured AI Does') || '';

  // --- Capabilities from "Core Product Capabilities" ---
  const capabilitiesBlock = h2Sections.get('Core Product Capabilities') || '';
  const capH3s = splitSections(capabilitiesBlock, 3);
  const capabilities = [];

  for (const [name, body] of capH3s) {
    // Maturity from "**Status:** Live" line
    const statusMatch = body.match(/\*\*Status:\*\*\s*(.+)/);
    const maturity = statusMatch ? statusMatch[1].trim() : 'Unknown';

    // Features from "What it does" section bullets
    const whatItDoesMatch = body.match(/\*\*What it does\*\*\s*\n([\s\S]*?)(?=\n\*\*|\n---|\n###|$)/);
    const features = whatItDoesMatch ? extractBullets(whatItDoesMatch[1]) : [];

    // Disciplines
    const disciplinesMatch = body.match(/\*\*Disciplines?\*\*\s*\n([\s\S]*?)(?=\n\*\*|\n---|\n###|$)/);
    const disciplines = disciplinesMatch ? extractBullets(disciplinesMatch[1]) : [];
    // Handle single-line discipline (e.g., "All disciplines within design firms.")
    if (disciplines.length === 0 && disciplinesMatch) {
      const singleLine = disciplinesMatch[1].trim().split('\n')[0].trim();
      if (singleLine && !singleLine.startsWith('-')) disciplines.push(singleLine);
    }

    // Deployment pattern
    const deployMatch = body.match(/\*\*Deployment pattern\*\*\s*\n([\s\S]*?)(?=\n---|\n###|$)/);
    const deploymentPattern = deployMatch ? deployMatch[1].trim().split('\n').filter(l => l.trim()).join(' ') : '';

    capabilities.push({
      name,
      slug: toSlug(name),
      features,
      maturity,
      disciplines,
      deploymentPattern,
    });
  }

  // --- Performance Metrics ---
  const metricsBlock = h2Sections.get('Performance Metrics') || '';
  const metrics = [];
  const metricRegex = /^-\s+\*\*([^*]+):\*\*\s*(.+)$/gm;
  let mMatch;
  while ((mMatch = metricRegex.exec(metricsBlock)) !== null) {
    metrics.push({ label: mMatch[1].trim(), value: mMatch[2].trim() });
  }

  // Hero metrics (derived summary)
  const heroMetrics = {
    totalActiveUsers: 150,
    avgAdoptionRate: 70,
    productMaturity: 'Live + Beta',
  };

  // --- Competitors ---
  const competitorBlock = h2Sections.get('Competitive Landscape') || '';
  const competitors = parseTable(competitorBlock);

  // --- Moat ---
  const moatBlock = h2Sections.get('Moat') || '';
  const moatH3s = splitSections(moatBlock, 3);
  const moatParts = [];
  for (const [heading, body] of moatH3s) {
    moatParts.push(`${heading}: ${body.split('\n').filter(l => l.trim() && !l.startsWith('-')).join(' ').trim()}`);
  }
  const moat = moatParts.join('\n\n') || moatBlock.trim();

  // --- Revenue ---
  const revenueBlock = h2Sections.get('Revenue Model') || '';
  const revenue = revenueBlock.trim();

  return {
    id: 'structured-product',
    title: 'Structured AI Product',
    icon: 'Zap',
    description: 'Product building blocks, technical architecture, performance claims, integrations, and roadmap',
    data: {
      description: description.trim(),
      capabilities,
      heroMetrics,
      metrics,
      competitors,
      moat,
      revenue,
      companyFacts: [],
    },
  };
}

// ---------------------------------------------------------------------------
// Step 2: parseBuildingCodes() — building_codes.md
// ---------------------------------------------------------------------------

/**
 * Parse building_codes.md into Standard[] matching RegulatoryStandardsSection.
 * Each H2 is a numbered code: "1. NEC — National Electrical Code"
 * @param {string} content - Raw markdown content
 * @returns {{ id, title, icon, description, data: Standard[] }}
 */
function parseBuildingCodes(content) {
  if (!content) return null;

  const h2Sections = splitSections(content, 2);
  const standards = [];

  for (const [rawHeading, body] of h2Sections) {
    // Strip number prefix: "1. NEC — National Electrical Code" → "NEC — National Electrical Code"
    const name = rawHeading.replace(/^\d+\.\s*/, '').trim();
    const slug = toSlug(name);

    // Split by H3 subsections within each code
    const h3s = splitSections(body, 3);

    // --- Overview H3 ---
    const overviewContent = h3s.get('Overview') || '';
    const kvFields = parseKeyValueBullets(overviewContent);
    const fullName = kvFields.fullName || name;
    const issuedBy = kvFields.issuedBy || '';
    const governs = kvFields.governs || kvFields.currentEdition || '';

    // Subtitle: prose lines (not bullets, not bold KV, not empty)
    const subtitleLines = overviewContent.split('\n').filter(l => {
      const t = l.trim();
      return t && !t.startsWith('-') && !t.startsWith('**') && !t.startsWith('|');
    });
    const subtitle = subtitleLines.join(' ').trim();

    // --- Key Sections for Automated Checking ---
    const keySectionsContent = h3s.get('Key Sections for Automated Checking') || '';
    const details = [];
    if (keySectionsContent) {
      const keySectionBullets = extractBullets(keySectionsContent);
      if (keySectionBullets.length > 0) {
        details.push({
          heading: 'Key Sections for Automated Checking',
          type: 'bullets',
          data: keySectionBullets,
        });
      }
    }

    // --- Classification / Severity ---
    const severityContent = h3s.get('Classification / Severity') || '';
    if (severityContent) {
      details.push({
        heading: 'Classification / Severity',
        type: 'prose',
        data: severityContent,
      });
    }

    // --- Report Requirements ---
    const reportContent = h3s.get('Report Requirements') || '';
    const reportBullets = reportContent ? extractBullets(reportContent) : [];
    const reportRequirements = reportBullets.length > 0
      ? reportBullets.join('; ')
      : reportContent.trim();

    // --- Worked Examples ---
    const examplesContent = h3s.get('Worked Examples') || '';
    const workedExamples = [];
    if (examplesContent) {
      const exampleBlocks = examplesContent.split(/\n(?=Example\s+\d|Example\s+—)/);
      for (const block of exampleBlocks) {
        const trimmed = block.trim();
        if (trimmed) workedExamples.push(trimmed);
      }
    }

    // --- Real-World Scenarios ---
    const scenariosContent = h3s.get('Real-World Scenarios') || '';
    const scenarios = [];
    if (scenariosContent) {
      const scenarioBlocks = scenariosContent.split(/\n(?=Scenario\s+\d)/);
      for (const block of scenarioBlocks) {
        const trimmed = block.trim();
        if (trimmed) scenarios.push(trimmed);
      }
    }

    standards.push({
      name,
      slug,
      subtitle,
      fullName,
      issuedBy,
      governs,
      details,
      reportRequirements,
      externalLink: null,
      workedExamples,
      scenarios,
    });
  }

  return {
    id: 'building-codes',
    title: 'Building Codes & Standards',
    icon: 'BookOpen',
    description: 'US and international building codes supported, gaps, jurisdictional complexity, and industry standards',
    data: standards,
  };
}

// ---------------------------------------------------------------------------
// Step 3: parseWorkflows() — qaqc_workflows.md
// ---------------------------------------------------------------------------

/**
 * Parse qaqc_workflows.md into InspectionType[] matching InspectionCycleSection.
 * Uses H1 for workflow types, H2 for subsections within each type.
 * @param {string} content - Raw markdown content
 * @returns {{ id, title, icon, description, data: InspectionType[] }}
 */
function parseWorkflows(content) {
  if (!content) return null;

  const h1Sections = splitByH1(content);
  const inspectionTypes = [];

  for (const [rawHeading, body] of h1Sections) {
    // Strip number prefix: "1. MEP Drawing Review" → "MEP Drawing Review"
    const name = rawHeading.replace(/^\d+\.\s*/, '').trim();
    const slug = toSlug(name);

    const h2s = splitSections(body, 2);

    // --- Description ---
    const description = (h2s.get('Description') || '').trim();

    // --- Process Flow ---
    const processFlowContent = h2s.get('Process Flow') || '';
    const processFlow = extractNumberedSteps(processFlowContent);

    // --- Key Data Fields ---
    const keyFieldsContent = h2s.get('Key Data Fields') || '';
    const keyFields = extractBullets(keyFieldsContent);

    // --- Instruments & Tools ---
    const instrumentsContent = h2s.get('Instruments & Tools') || '';
    const instruments = extractBullets(instrumentsContent);

    // --- Common Defects ---
    const defectsContent = h2s.get('Common Defects') || '';
    const commonDefects = extractBullets(defectsContent);

    // --- Deployment Notes ---
    const deploymentContent = h2s.get('Deployment Notes') || '';
    const deploymentNotes = extractBullets(deploymentContent);

    // --- Worked Examples → attach to process steps or keep separate ---
    const examplesContent = h2s.get('Worked Examples') || '';
    const examples = [];
    if (examplesContent) {
      const exampleBlocks = examplesContent.split(/\n(?=Example\s+\d)/);
      for (const block of exampleBlocks) {
        const trimmed = block.trim();
        if (trimmed) examples.push(trimmed);
      }
    }

    // Attach examples to the first process step if available
    if (examples.length > 0 && processFlow.length > 0) {
      processFlow[0].examples = examples;
    }

    // Skip intro sections that have no process flow (e.g. the file-level H1 title)
    if (processFlow.length === 0 && !description) continue;

    inspectionTypes.push({
      name,
      slug,
      description,
      processFlow,
      keyFields,
      instruments,
      commonDefects,
      deploymentNotes,
    });
  }

  return {
    id: 'qaqc-workflows',
    title: 'QA/QC Workflows',
    icon: 'RotateCcw',
    description: 'How drawing review works in practice across MEP, architecture, and construction; coordination workflows; common failures',
    data: inspectionTypes,
  };
}

// ---------------------------------------------------------------------------
// Step 4: parseDomain() — aec_domain.md
// ---------------------------------------------------------------------------

/**
 * Parse aec_domain.md into { categories[], insights[] } matching ClientSegmentationSection.
 * Uses H1 for major sections, H2 for subsections.
 * @param {string} content - Raw markdown content
 * @returns {{ id, title, icon, description, data: { categories[], insights[] } }}
 */
function parseDomain(content) {
  if (!content) return null;

  const h1Sections = splitByH1(content);
  const categories = [];
  const insights = [];

  // --- Firm Type Segmentation → category "By Firm Type" ---
  const firmTypeContent = h1Sections.get('Firm Type Segmentation') || '';
  if (firmTypeContent) {
    const firmH2s = splitSections(firmTypeContent, 2);
    const types = [];

    for (const [heading, body] of firmH2s) {
      // Skip the table at the top level (it's the summary table)
      if (heading.toLowerCase().includes('firm type') && body.includes('|')) continue;

      const points = extractBullets(body);
      // Also grab non-bullet prose lines as points if no bullets
      if (points.length === 0) {
        const proseLines = body.split('\n').filter(l => l.trim() && !l.startsWith('#') && !l.startsWith('---'));
        points.push(...proseLines.map(l => l.trim()));
      }

      types.push({ name: heading, points });
    }

    // Parse the summary table for additional metadata
    const tableData = parseTable(firmTypeContent);

    if (types.length > 0 || tableData.length > 0) {
      // If we have table rows but few H2 types, use table rows as types
      if (types.length === 0 && tableData.length > 0) {
        for (const row of tableData) {
          types.push({
            name: row.firmType || row.type || 'Unknown',
            points: Object.entries(row).filter(([k]) => k !== 'firmType' && k !== 'type')
              .map(([k, v]) => `${k}: ${v}`),
          });
        }
      }

      categories.push({ name: 'By Firm Type', types });
    }
  }

  // --- Geographic Markets → category "By Geography" ---
  const geoContent = h1Sections.get('Geographic Markets') || '';
  if (geoContent) {
    const geoH2s = splitSections(geoContent, 2);
    const types = [];

    for (const [heading, body] of geoH2s) {
      const points = extractBullets(body);
      // Also extract from H3 subsections
      const h3s = splitSections(body, 3);
      for (const [subHeading, subBody] of h3s) {
        const subBullets = extractBullets(subBody);
        if (subBullets.length > 0) {
          points.push(`${subHeading}: ${subBullets.join(', ')}`);
        } else {
          const prose = subBody.split('\n').filter(l => l.trim() && !l.startsWith('#')).join(' ').trim();
          if (prose) points.push(`${subHeading}: ${prose}`);
        }
      }

      types.push({ name: heading, points });
    }

    if (types.length > 0) {
      categories.push({ name: 'By Geography', types });
    }
  }

  // --- Digital Maturity Tiers → category "By Digital Maturity" ---
  const maturityContent = h1Sections.get('Digital Maturity Tiers') || '';
  if (maturityContent) {
    const maturityH2s = splitSections(maturityContent, 2);
    const types = [];

    for (const [heading, body] of maturityH2s) {
      const points = extractBullets(body);
      types.push({ name: heading, points });
    }

    // Also parse the summary table
    const tableData = parseTable(maturityContent);
    if (types.length === 0 && tableData.length > 0) {
      for (const row of tableData) {
        types.push({
          name: row.tier || 'Unknown',
          points: [`Share: ${row.shareOfFirms || ''}`, `${row.characteristics || ''}`],
        });
      }
    }

    if (types.length > 0) {
      categories.push({ name: 'By Digital Maturity', types });
    }
  }

  // --- Cross-Discipline Pain Points → insight ---
  const painPointsContent = h1Sections.get('Cross-Discipline Pain Points') || '';
  if (painPointsContent) {
    const tableRows = parseTable(painPointsContent);
    const points = tableRows.map(row => {
      const failure = row.failure || row['#'] || '';
      const example = row.example || '';
      const cost = row.costImpact || '';
      return `${failure}${example ? ' — ' + example : ''}${cost ? ' (' + cost + ')' : ''}`;
    });

    // Also grab prose below table
    const proseLines = painPointsContent.split('\n')
      .filter(l => l.trim() && !l.startsWith('|') && !l.startsWith('#') && !l.startsWith('---'));
    points.push(...proseLines.map(l => l.trim()));

    if (points.length > 0) {
      insights.push({ name: 'Coordination Failures', points });
    }
  }

  // --- Where Coordination Breaks Down → insight ---
  const coordContent = h1Sections.get('Where Coordination Breaks Down') || '';
  if (coordContent) {
    const coordH3s = splitSections(coordContent, 3);
    const points = [];

    for (const [heading, body] of coordH3s) {
      const bullets = extractBullets(body);
      if (bullets.length > 0) {
        points.push(`${heading}: ${bullets.join('; ')}`);
      } else {
        const prose = body.split('\n').filter(l => l.trim() && !l.startsWith('#') && !l.startsWith('---')).join(' ').trim();
        if (prose) points.push(`${heading}: ${prose}`);
      }
    }

    // Also grab intro prose
    const introLines = coordContent.split('###')[0].split('\n')
      .filter(l => l.trim() && !l.startsWith('#') && !l.startsWith('---'));
    if (introLines.length > 0) {
      points.unshift(introLines.join(' ').trim());
    }

    if (points.length > 0) {
      insights.push({ name: 'Where Coordination Breaks Down', points });
    }
  }

  return {
    id: 'aec-domain',
    title: 'AEC Domain Knowledge',
    icon: 'Building2',
    description: 'Industry structure, discipline relationships, common pain points, glossary, and market context',
    data: { categories, insights },
  };
}

// ---------------------------------------------------------------------------
// Step 5: Stakeholder Personas — 11 enriched personas with icons & friction
// ---------------------------------------------------------------------------

const STAKEHOLDER_PERSONAS = [
  {
    id: 'senior-engineer',
    name: 'Senior Engineer',
    icon: 'Wrench',
    oneLiner: 'Quality gatekeeper — cares about liability, reputation, and catching what slips through',
    role: 'Senior engineers and principals lead technical review and carry professional liability for design accuracy. They are the final sign-off before drawings leave the firm.',
    focus: 'Quality, liability, reputation',
    successCriteria: 'Reduction in drawing review turnaround time; fewer code violations reaching construction',
    talkingPoints: [
      'Lead with code compliance catches — they care about missed violations that reach construction',
      'Emphasize "catches what slips through at 2 AM" — not replacing their expertise',
      'ROI: reduction in drawing review turnaround time',
    ],
    frictionPoints: [
      'Will not trust a tool that produces false positives above ~5%',
      'Skeptical of AI replacing engineering judgment',
      'Needs to see it catch something they personally missed before buying in',
    ],
  },
  {
    id: 'junior-engineer',
    name: 'Junior Engineer',
    icon: 'PenTool',
    oneLiner: 'Fastest adopter — wants to learn faster and avoid mistakes before senior review',
    role: 'Junior engineers and drafters produce the bulk of drawing output. They are most exposed to QA feedback loops and adopt tools that reduce rework.',
    focus: 'Speed, learning, not getting caught making mistakes',
    successCriteria: 'Fewer redlines per review cycle; faster self-check before peer review',
    talkingPoints: [
      'Lead with standards enforcement — catches their mistakes before the senior reviews',
      'Positioning: "Like having a senior engineer looking over your shoulder"',
      'They adopt fastest — lowest resistance, highest immediate value',
    ],
    frictionPoints: [
      'May feel surveilled if tool is positioned as monitoring their work',
      'Need clear UI — no patience for complex configuration',
      'Risk: they over-rely on the tool and stop learning the underlying standards',
    ],
  },
  {
    id: 'qa-lead',
    name: 'QA Lead',
    icon: 'ShieldCheck',
    oneLiner: 'Most demanding user — wants 95%+ accuracy or will not trust it',
    role: 'QA leads own the quality management system. They define review checklists, manage audit trails, and are accountable for zero-defect delivery targets.',
    focus: 'Zero-defect delivery, process efficiency, audit trails',
    successCriteria: '95%+ accuracy on automated checks; full audit trail for every flagged issue',
    talkingPoints: [
      'Most demanding users — they want 95%+ accuracy or they won\'t trust it',
      'Lead with accuracy metrics and dismiss/feedback mechanisms',
      'They become your strongest champions if you earn their trust',
    ],
    frictionPoints: [
      'Will reject the tool entirely if false positive rate is too high',
      'Needs export/integration with existing QA documentation systems',
      'Concerned about audit liability — who signs off on AI-checked drawings?',
    ],
  },
  {
    id: 'cto',
    name: 'CTO',
    icon: 'Cpu',
    oneLiner: 'Thinks firm-wide — wants competitive advantage and scaling potential',
    role: 'CTOs and innovation leads drive technology adoption strategy across the firm. They evaluate tools for multi-office scaling potential and long-term competitive advantage.',
    focus: 'Competitive advantage, firm-wide transformation, ROI metrics',
    successCriteria: 'Firm-wide adoption within 12 months; measurable ROI across project portfolio',
    talkingPoints: [
      'Lead with adoption metrics and firm-wide scaling potential',
      'They want the vision — "AI-powered QA/QC across every project"',
      'Expansion potential and multi-office deployment is their language',
    ],
    frictionPoints: [
      'Needs IT security review and data governance answers before pilot',
      'Worried about vendor lock-in and integration with existing tech stack',
      'Budget holder — needs CFO-friendly ROI narrative',
    ],
  },
  {
    id: 'project-manager',
    name: 'Project Manager',
    icon: 'ClipboardList',
    oneLiner: 'Schedule protector — every issue caught early is one fewer delay downstream',
    role: 'Project managers oversee delivery timelines, resource allocation, and client communication. They experience QA failures as schedule delays and cost overruns.',
    focus: 'Schedule protection, resource efficiency, client satisfaction',
    successCriteria: 'Fewer late-stage review cycles; reduction in RFIs caused by design errors',
    talkingPoints: [
      'Lead with "catches issues before they delay the schedule"',
      'ROI: every issue caught in design = one fewer RFI during construction',
      'Frame as risk reduction for project delivery milestones',
    ],
    frictionPoints: [
      'Will resist any tool that adds time to the review workflow',
      'Needs minimal disruption to existing project management processes',
      'Skeptical unless tied to concrete schedule impact metrics',
    ],
  },
  {
    id: 'contractor',
    name: 'Contractor',
    icon: 'HardHat',
    oneLiner: 'Buildability focus — reviews drawings they did not produce, catches what designers miss',
    role: 'Contractors review design drawings for constructability. They discover errors that should have been caught during design QA, and every missed issue becomes a change order.',
    focus: 'Buildability, avoiding RFIs, schedule protection',
    successCriteria: 'Fewer change orders from design errors; faster pre-construction review',
    talkingPoints: [
      'Lead with "catches issues before they become RFIs"',
      'ROI: every issue caught = one fewer change order',
      'They review drawings they didn\'t produce — different workflow from design firms',
    ],
    frictionPoints: [
      'Less invested in design tool workflows — needs standalone review mode',
      'Budget sensitivity — contractors operate on tighter margins than design firms',
      'Trust gap: they did not produce the drawings and may not understand design intent',
    ],
  },
  {
    id: 'estimator',
    name: 'Estimator',
    icon: 'Calculator',
    oneLiner: 'Scope accuracy is everything — drawing errors directly erode bid margins',
    role: 'Estimators price projects based on design drawings. Drawing errors that affect scope directly impact bid accuracy and project profitability.',
    focus: 'Accurate scope, risk identification, bid protection',
    successCriteria: 'Fewer scope gaps discovered post-bid; more accurate quantity takeoffs',
    talkingPoints: [
      'Lead with "flags drawing errors that affect your estimate"',
      'ROI: catching scope gaps before pricing prevents margin erosion',
      'Use during bid review to identify coordination risks',
    ],
    frictionPoints: [
      'Needs integration with estimating software (not just design tools)',
      'Time-pressured during bid periods — tool must be fast',
      'May not have access to full BIM models (often works from PDFs)',
    ],
  },
  {
    id: 'ceo',
    name: 'CEO',
    icon: 'TrendingUp',
    oneLiner: 'Business growth lens — AI QA/QC is competitive positioning and client retention',
    role: 'CEOs and firm leadership care about market positioning, client satisfaction, and talent retention. AI tools are framed as innovation investments that differentiate the firm.',
    focus: 'Business growth, competitive differentiation, client satisfaction',
    successCriteria: 'Client delivery quality improvements; talent retention through modern tooling',
    talkingPoints: [
      'Lead with client delivery improvements and competitive positioning',
      'Frame as innovation investment — "first firm in your market with AI QA/QC"',
      'Connect to talent retention — engineers prefer firms with modern tools',
    ],
    frictionPoints: [
      'Needs board-level ROI story, not technical details',
      'Risk-averse about reputational damage from AI errors on client projects',
      'May delegate evaluation entirely to CTO or QA lead',
    ],
  },
  {
    id: 'architect',
    name: 'Architect',
    icon: 'Compass',
    oneLiner: 'Design intent guardian — code compliance and documentation quality across large projects',
    role: 'Architects lead the design process and coordinate consultants. They are responsible for code compliance, design integrity, and documentation consistency across hundreds of sheets.',
    focus: 'Design intent preservation, code compliance, documentation quality',
    successCriteria: 'Fewer code compliance issues at permit review; consistent documentation across drawing sets',
    talkingPoints: [
      'Lead with code compliance (egress, accessibility, fire safety)',
      'Standards enforcement for documentation consistency across large projects',
      'International: local code compliance is the unlock (NCC for Australia, etc.)',
    ],
    frictionPoints: [
      'Design culture tension — may see automated checks as threatening creative autonomy',
      'Heavy coordination burden already — tool must reduce, not add, work',
      'Needs to work within their specific CAD/BIM environment',
    ],
  },
  {
    id: 'developer',
    name: 'Developer',
    icon: 'Building',
    oneLiner: 'Funds the project — cares about budget, programme, and getting to construction on time',
    role: 'Property developers and client-side project owners fund the project, define the brief, and hold the budget. They experience design quality failures as cost overruns and programme delays.',
    focus: 'Budget certainty, programme adherence, risk mitigation',
    successCriteria: 'Fewer design-caused change orders; faster progression through design milestones',
    talkingPoints: [
      'Lead with cost avoidance — every design error caught early saves 10x in construction',
      'Frame as project risk reduction, not design tool improvement',
      'They care about programme certainty more than technical details',
    ],
    frictionPoints: [
      'Not a direct user — they fund it but consultants use it',
      'May not understand the technical value proposition without translation',
      'Budget approval requires clear ROI tied to project-level savings',
    ],
  },
  {
    id: 'qs',
    name: 'Quantity Surveyor',
    icon: 'Receipt',
    oneLiner: 'Measures risk in pounds and dollars — cost control, value engineering, procurement',
    role: 'Quantity surveyors manage cost planning, procurement, and value engineering. They translate design decisions into financial impact and identify where drawing quality affects project cost.',
    focus: 'Cost control, value engineering, procurement accuracy',
    successCriteria: 'More accurate cost plans from better drawings; fewer post-contract variations',
    talkingPoints: [
      'Lead with "better drawings = more accurate cost plans"',
      'ROI: fewer variations caused by design coordination failures',
      'Value engineering: AI can flag over-specification as well as under-specification',
    ],
    frictionPoints: [
      'Works primarily with specifications and schedules, not drawings directly',
      'Needs output in cost-relevant formats (not just drawing markups)',
      'UK/Australian role — less common in US firms (use "cost estimator" framing instead)',
    ],
  },
];

// ---------------------------------------------------------------------------
// Step 6: Deployment Questions — 5 enriched question groups with icons
// ---------------------------------------------------------------------------

const DEPLOYMENT_QUESTIONS = [
  {
    id: 'discovery',
    name: 'Discovery',
    icon: 'Search',
    questions: [
      'What does your drawing review process look like today? Walk me through a typical project.',
      'How many people touch a drawing set between first draft and client submission?',
      'What codes and standards are you checking against? Are they US national or jurisdiction-specific?',
      'What tools do you use for QA/QC today? (Bluebeam, Excel checklists, Revit checks, manual?)',
      'Have you ever had a drawing error reach construction that should have been caught in review?',
    ],
  },
  {
    id: 'pain-validation',
    name: 'Pain Validation',
    icon: 'AlertTriangle',
    questions: [
      'How much time does your team spend on drawing review per project?',
      'What percentage of RFIs come from errors that should have been caught during design QA?',
      'When was the last time a code violation was found on-site that was in the drawings?',
      'What happens when cross-discipline coordination breaks down?',
    ],
  },
  {
    id: 'technical-fit',
    name: 'Technical Fit',
    icon: 'Settings',
    questions: [
      'What disciplines do you cover in-house vs outsource?',
      'Do you have documented drawing standards? Are they current or do legacy variants exist?',
      'What Revit version are you on? Do you use BIM 360 or another coordination platform?',
      'How many active projects run concurrently? How many drawing sets per project?',
    ],
  },
  {
    id: 'adoption-readiness',
    name: 'Adoption Readiness',
    icon: 'Rocket',
    questions: [
      'Who would champion this internally? (CTO, QA lead, innovation program?)',
      'Have you tried AI tools before? How did engineers react?',
      'Is there a recent project where better QA/QC would have saved time or money?',
      'Would your team treat AI checks as advisory or mandatory? (Advisory is correct.)',
    ],
  },
  {
    id: 'commercial',
    name: 'Commercial',
    icon: 'DollarSign',
    questions: [
      'What is the cost of a typical drawing error that reaches construction?',
      'How do you currently budget for QA/QC tooling?',
      'Is there an innovation or digital transformation initiative we should align with?',
      'What does success look like in 6 months? (Adoption %, turnaround improvement, code catches?)',
    ],
  },
];

// ---------------------------------------------------------------------------
// Step 7: Build the full knowledge response using dedicated parsers
// ---------------------------------------------------------------------------

/**
 * Build the complete knowledge base response from 4 AEC knowledge files.
 * @param {string} productContent - structured_product.md content
 * @param {string} codesContent - building_codes.md content
 * @param {string} workflowsContent - qaqc_workflows.md content
 * @param {string} domainContent - aec_domain.md content
 * @param {Map} clients - Parsed client objects (for context enrichment)
 * @param {Object} playbook - Parsed playbook response (optional)
 * @returns {{ sections, clientContext, lastUpdated }}
 */
function buildKnowledgeResponse(productContent, codesContent, workflowsContent, domainContent, clients, playbook) {
  const sections = [];

  // Section 1: Structured Product — dedicated parser
  const product = parseProduct(productContent);
  if (product) sections.push(product);

  // Section 2: Building Codes — dedicated parser
  const codes = parseBuildingCodes(codesContent);
  if (codes) sections.push(codes);

  // Section 3: QA/QC Workflows — dedicated parser
  const workflows = parseWorkflows(workflowsContent);
  if (workflows) sections.push(workflows);

  // Section 4: AEC Domain — dedicated parser
  const domain = parseDomain(domainContent);
  if (domain) sections.push(domain);

  // Section 5: Stakeholder Personas — flat Persona[] array
  sections.push({
    id: 'stakeholder-personas',
    title: 'Stakeholder Personas',
    icon: 'Users',
    description: 'AEC personas with DS talking points for deployment conversations',
    data: STAKEHOLDER_PERSONAS,
  });

  // Section 6: Deployment Conversation Questions — flat QuestionGroup[] array
  sections.push({
    id: 'deployment-questions',
    title: 'Deployment Conversation Questions',
    icon: 'HelpCircle',
    description: 'Question sets for discovery, pain validation, technical fit, adoption readiness, and commercial conversations',
    data: DEPLOYMENT_QUESTIONS,
  });

  // Enrich with client context if available
  const clientContext = {};
  if (clients && clients.size > 0) {
    for (const [slug, client] of clients) {
      clientContext[slug] = {
        name: client.name,
        sector: client.profile?.sector || '',
        phase: client.deploymentState?.phase || '',
        featuresLive: client.deploymentState?.featuresLive || '',
        adoption: client.deploymentState?.adoptionPercent || null,
      };
    }
  }

  return {
    sections,
    clientContext,
    lastUpdated: new Date().toISOString(),
  };
}

// ---------------------------------------------------------------------------
// Legacy generic parser — kept for backward compatibility, no longer used internally
// ---------------------------------------------------------------------------

function parseKnowledgeFile(content, sectionId, sectionName, description, icon) {
  if (!content) return null;

  const h2Sections = splitSections(content, 2);
  const subsections = [];

  for (const [heading, body] of h2Sections) {
    const subsection = {
      heading,
      slug: heading.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
    };

    const h3Sections = splitSections(body, 3);
    if (h3Sections.size > 0) {
      subsection.blocks = [];
      for (const [subHeading, subBody] of h3Sections) {
        subsection.blocks.push({ heading: subHeading, type: 'prose', data: subBody.trim() });
      }
      const introText = body.split('###')[0].trim();
      if (introText) subsection.intro = introText;
    } else {
      subsection.type = 'prose';
      subsection.data = body.trim();
    }

    subsections.push(subsection);
  }

  return { id: sectionId, title: sectionName, icon, description, data: subsections };
}

module.exports = {
  parseKnowledgeFile,
  parseProduct,
  parseBuildingCodes,
  parseWorkflows,
  parseDomain,
  buildKnowledgeResponse,
};
