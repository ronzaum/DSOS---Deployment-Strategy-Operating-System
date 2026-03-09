/**
 * Parser for DS-OS knowledge base files (AEC / Structured AI domain):
 * - structured_product.md → product building blocks, architecture, performance, roadmap
 * - building_codes.md → US codes, international codes, gaps, jurisdictional complexity
 * - qaqc_workflows.md → drawing review process, discipline-specific QA/QC, coordination
 * - aec_domain.md → industry structure, discipline relationships, pain points, glossary, market
 *
 * Also embeds two data-only sections (not parsed from files):
 * - Stakeholder personas (AEC personas for DS talking points)
 * - Deployment conversation questions
 */

const { splitSections, parseKeyValueBullets, parseTable } = require('./utils');

// ---------------------------------------------------------------------------
// Generic section parser — works across all 4 knowledge files
// ---------------------------------------------------------------------------

/**
 * Parse a knowledge file into a section object.
 * Each H2 becomes a subsection with its content parsed as a mix of
 * prose, bullet lists, tables, and nested H3 sub-blocks.
 */
function parseKnowledgeFile(content, sectionId, sectionName, description) {
  if (!content) return null;

  const h2Sections = splitSections(content, 2);
  const subsections = [];

  for (const [heading, body] of h2Sections) {
    const subsection = {
      heading,
      slug: heading.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
    };

    // Check for H3 sub-blocks
    const h3Sections = splitSections(body, 3);
    if (h3Sections.size > 0) {
      subsection.blocks = [];
      for (const [subHeading, subBody] of h3Sections) {
        subsection.blocks.push(parseContentBlock(subHeading, subBody));
      }
      // Capture any prose above the first ### (intro text)
      const introText = body.split('###')[0].trim();
      if (introText) {
        subsection.intro = introText;
      }
    } else {
      // No H3 sub-blocks — parse as a single content block
      Object.assign(subsection, parseContentBlock(heading, body));
    }

    subsections.push(subsection);
  }

  return {
    id: sectionId,
    name: sectionName,
    description,
    subsections,
  };
}

/**
 * Parse a content block (text under an H2 or H3 heading) into structured data.
 * Detects tables, key-value bullets, plain bullets, and prose.
 */
function parseContentBlock(heading, body) {
  const block = { heading };

  // Try parsing as a table first
  const table = parseTable(body);
  if (table.length > 0) {
    block.type = 'table';
    block.data = table;
    // Capture any non-table prose above the table
    const proseAbove = body.split('|')[0].trim();
    if (proseAbove && !proseAbove.startsWith('-')) {
      block.intro = proseAbove;
    }
    return block;
  }

  // Try parsing as key-value bullets
  const kvBullets = parseKeyValueBullets(body);
  if (Object.keys(kvBullets).length > 0) {
    block.type = 'kv';
    block.data = kvBullets;
    // Also capture plain bullets that aren't key-value
    const plainBullets = extractPlainBullets(body);
    if (plainBullets.length > 0) {
      block.bullets = plainBullets;
    }
    return block;
  }

  // Try parsing as plain bullet list
  const bullets = extractAllBullets(body);
  if (bullets.length > 0) {
    block.type = 'bullets';
    block.data = bullets;
    // Capture any prose above the bullets
    const proseAbove = extractProseAboveBullets(body);
    if (proseAbove) {
      block.intro = proseAbove;
    }
    return block;
  }

  // Fallback: prose
  block.type = 'prose';
  block.data = body.trim();
  return block;
}

/**
 * Extract plain bullet points (lines starting with - that don't have **Key:** pattern).
 */
function extractPlainBullets(content) {
  return content
    .split('\n')
    .filter(line => line.trim().startsWith('- ') && !line.match(/^-\s+\*\*[^*]+:\*\*/))
    .map(line => line.trim().replace(/^-\s+/, ''));
}

/**
 * Extract all bullet points including nested ones.
 */
function extractAllBullets(content) {
  const bullets = [];
  const lines = content.split('\n');

  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed.startsWith('- ')) {
      const indent = line.search(/\S/);
      bullets.push({
        text: trimmed.replace(/^-\s+/, ''),
        indent: Math.floor(indent / 2),
      });
    }
  }

  return bullets;
}

/**
 * Extract prose text above bullet points.
 */
function extractProseAboveBullets(content) {
  const lines = content.split('\n');
  const proseLines = [];
  for (const line of lines) {
    if (line.trim().startsWith('- ') || line.trim().startsWith('|')) break;
    if (line.trim()) proseLines.push(line.trim());
  }
  return proseLines.join(' ');
}

// ---------------------------------------------------------------------------
// Embedded data — AEC stakeholder personas and deployment questions
// ---------------------------------------------------------------------------

const STAKEHOLDER_PERSONAS = [
  {
    role: 'Senior Engineer / Principal',
    focus: 'Quality, liability, reputation',
    talkingPoints: [
      'Lead with code compliance catches — they care about missed violations that reach construction',
      'Emphasize "catches what slips through at 2 AM" — not replacing their expertise',
      'ROI: reduction in drawing review turnaround time',
    ],
  },
  {
    role: 'Junior Engineer / Drafter',
    focus: 'Speed, learning, not getting caught making mistakes',
    talkingPoints: [
      'Lead with standards enforcement — catches their mistakes before the senior reviews',
      'Positioning: "Like having a senior engineer looking over your shoulder"',
      'They adopt fastest — lowest resistance, highest immediate value',
    ],
  },
  {
    role: 'QA Lead / Quality Manager',
    focus: 'Zero-defect delivery, process efficiency, audit trails',
    talkingPoints: [
      'Most demanding users — they want 95%+ accuracy or they won\'t trust it',
      'Lead with accuracy metrics and dismiss/feedback mechanisms',
      'They become your strongest champions if you earn their trust',
    ],
  },
  {
    role: 'CTO / Innovation Lead',
    focus: 'Competitive advantage, firm-wide transformation, ROI metrics',
    talkingPoints: [
      'Lead with adoption metrics and firm-wide scaling potential',
      'They want the vision — "AI-powered QA/QC across every project"',
      'Expansion potential and multi-office deployment is their language',
    ],
  },
  {
    role: 'Project Manager (Contractor)',
    focus: 'Buildability, avoiding RFIs, schedule protection',
    talkingPoints: [
      'Lead with "catches issues before they become RFIs"',
      'ROI: every issue caught = one fewer change order',
      'They review drawings they didn\'t produce — different workflow from design firms',
    ],
  },
  {
    role: 'Estimator',
    focus: 'Accurate scope, risk identification, bid protection',
    talkingPoints: [
      'Lead with "flags drawing errors that affect your estimate"',
      'ROI: catching scope gaps before pricing prevents margin erosion',
      'Use during bid review to identify coordination risks',
    ],
  },
  {
    role: 'Firm Leadership / CEO',
    focus: 'Business growth, competitive differentiation, client satisfaction',
    talkingPoints: [
      'Lead with client delivery improvements and competitive positioning',
      'Frame as innovation investment — "first firm in your market with AI QA/QC"',
      'Connect to talent retention — engineers prefer firms with modern tools',
    ],
  },
  {
    role: 'Architect',
    focus: 'Design intent preservation, code compliance, documentation quality',
    talkingPoints: [
      'Lead with code compliance (egress, accessibility, fire safety)',
      'Standards enforcement for documentation consistency across large projects',
      'International: local code compliance is the unlock (NCC for Australia, etc.)',
    ],
  },
];

const DEPLOYMENT_QUESTIONS = [
  {
    category: 'Discovery',
    questions: [
      'What does your drawing review process look like today? Walk me through a typical project.',
      'How many people touch a drawing set between first draft and client submission?',
      'What codes and standards are you checking against? Are they US national or jurisdiction-specific?',
      'What tools do you use for QA/QC today? (Bluebeam, Excel checklists, Revit checks, manual?)',
      'Have you ever had a drawing error reach construction that should have been caught in review?',
    ],
  },
  {
    category: 'Pain Validation',
    questions: [
      'How much time does your team spend on drawing review per project?',
      'What percentage of RFIs come from errors that should have been caught during design QA?',
      'When was the last time a code violation was found on-site that was in the drawings?',
      'What happens when cross-discipline coordination breaks down?',
    ],
  },
  {
    category: 'Technical Fit',
    questions: [
      'What disciplines do you cover in-house vs outsource?',
      'Do you have documented drawing standards? Are they current or do legacy variants exist?',
      'What Revit version are you on? Do you use BIM 360 or another coordination platform?',
      'How many active projects run concurrently? How many drawing sets per project?',
    ],
  },
  {
    category: 'Adoption Readiness',
    questions: [
      'Who would champion this internally? (CTO, QA lead, innovation program?)',
      'Have you tried AI tools before? How did engineers react?',
      'Is there a recent project where better QA/QC would have saved time or money?',
      'Would your team treat AI checks as advisory or mandatory? (Advisory is correct.)',
    ],
  },
  {
    category: 'Commercial',
    questions: [
      'What is the cost of a typical drawing error that reaches construction?',
      'How do you currently budget for QA/QC tooling?',
      'Is there an innovation or digital transformation initiative we should align with?',
      'What does success look like in 6 months? (Adoption %, turnaround improvement, code catches?)',
    ],
  },
];

// ---------------------------------------------------------------------------
// Build the full knowledge response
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

  // Section 1: Structured Product
  const product = parseKnowledgeFile(
    productContent,
    'structured-product',
    'Structured AI Product',
    'Product building blocks, technical architecture, performance claims, integrations, and roadmap'
  );
  if (product) sections.push(product);

  // Section 2: Building Codes
  const codes = parseKnowledgeFile(
    codesContent,
    'building-codes',
    'Building Codes & Standards',
    'US and international building codes supported, gaps, jurisdictional complexity, and industry standards'
  );
  if (codes) sections.push(codes);

  // Section 3: QA/QC Workflows
  const workflows = parseKnowledgeFile(
    workflowsContent,
    'qaqc-workflows',
    'QA/QC Workflows',
    'How drawing review works in practice across MEP, architecture, and construction; coordination workflows; common failures'
  );
  if (workflows) sections.push(workflows);

  // Section 4: AEC Domain
  const domain = parseKnowledgeFile(
    domainContent,
    'aec-domain',
    'AEC Domain Knowledge',
    'Industry structure, discipline relationships, common pain points, glossary, and market context'
  );
  if (domain) sections.push(domain);

  // Section 5: Stakeholder Personas (embedded data)
  sections.push({
    id: 'stakeholder-personas',
    name: 'Stakeholder Personas',
    description: 'AEC personas with DS talking points for deployment conversations',
    subsections: STAKEHOLDER_PERSONAS.map(p => ({
      heading: p.role,
      slug: p.role.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
      type: 'persona',
      data: p,
    })),
  });

  // Section 6: Deployment Conversation Questions (embedded data)
  sections.push({
    id: 'deployment-questions',
    name: 'Deployment Conversation Questions',
    description: 'Question sets for discovery, pain validation, technical fit, adoption readiness, and commercial conversations',
    subsections: DEPLOYMENT_QUESTIONS.map(q => ({
      heading: q.category,
      slug: q.category.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      type: 'questions',
      data: q.questions,
    })),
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

module.exports = {
  parseKnowledgeFile,
  buildKnowledgeResponse,
};
