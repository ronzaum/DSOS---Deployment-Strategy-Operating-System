export interface ClientData {
  name: string;
  slug: string;
  stage: string;
  health: string;
  contract: string;
  sector: string;
  size: string;
  disciplines: string;
  geography: string;
  source: string;
  dateCreated: string;
  contractStatus: string;
  contractValue: string;
  term: string;
  renewal: string;
  economicBuyer: string;
  expansionPotential: string;
  features: { live: string[]; configured: string[]; planned: string[] };
  usersActive: number | null;
  usersTotal: number | null;
  adoption: number | null;
  baselineImprovement: string;
  constraintMap: {
    users: { type: string; count: number; painPoint: string; adoptionSignal: string }[];
    tools: { name: string; friction: string; severity: string }[];
    productMatch: { need: string; capability: string; fit: string; priority: string }[];
    wedge: string;
  };
  deploymentPlan: {
    method: string;
    rationale: string;
    phases: { name: string; status: string; duration: string; features: string[] }[];
    risks: { risk: string; likelihood: string; impact: string; mitigation: string; status: string }[];
  };
  issues: {
    id: string;
    title: string;
    severity: string;
    status: string;
    date: string;
    description: string;
    rootCause: string;
    resolution: string;
    crossClientScan: string;
    playbookUpdate: string;
  }[];
  interactions: { date: string; source: string; summary: string }[];
  stakeholders: {
    name: string;
    role: string;
    priority: string;
    trustLevel: number;
    communicationStyle: string;
    notes: string;
  }[];
}

export const clientsData: Record<string, ClientData> = {
  "syska-hennessy": {
    name: "Syska Hennessy Group",
    slug: "syska-hennessy",
    stage: "Phase 2",
    health: "green",
    contract: "$150K",
    sector: "MEP / ICT Engineering",
    size: "650-700 employees",
    disciplines: "Mechanical, Electrical, Plumbing, ICT",
    geography: "New York (HQ), 15+ US offices",
    source: "Direct outreach — Robert Ioanna connection",
    dateCreated: "Aug 2025",
    contractStatus: "Active",
    contractValue: "$150,000",
    term: "12 months",
    renewal: "Aug 2026",
    economicBuyer: "Robert Ioanna (CTO)",
    expansionPotential: "High — 3D Revit QC expansion, multi-office rollout",
    features: {
      live: ["2D Drawing Checks", "Code Compliance (NEC)"],
      configured: ["Standards Enforcement", "Document Generation"],
      planned: ["3D Revit QC", "Specs Sync", "Project Intelligence"],
    },
    usersActive: 38,
    usersTotal: 45,
    adoption: 84,
    baselineImprovement: "42% reduction in drawing review turnaround",
    constraintMap: {
      users: [
        { type: "Senior MEP Engineer", count: 20, painPoint: "Repetitive code compliance checks", adoptionSignal: "High — daily use" },
        { type: "Junior Drafter", count: 15, painPoint: "Standards inconsistencies across offices", adoptionSignal: "High — daily use" },
        { type: "QA Lead", count: 6, painPoint: "Manual cross-discipline coordination", adoptionSignal: "Medium — weekly review" },
        { type: "Project Manager", count: 4, painPoint: "No visibility into QC status", adoptionSignal: "Medium — dashboard checks" },
      ],
      tools: [
        { name: "Revit + Navisworks", friction: "No automated QA layer, manual clash detection", severity: "High" },
        { name: "Bluebeam for markups", friction: "Time-consuming manual redlining", severity: "High" },
        { name: "Excel checklists", friction: "Version control issues, not linked to drawings", severity: "Medium" },
      ],
      productMatch: [
        { need: "Automated drawing review", capability: "2D Drawing Checks", fit: "Strong", priority: "P1" },
        { need: "NEC/ASHRAE compliance", capability: "Code Compliance", fit: "Strong", priority: "P1" },
        { need: "Cross-office standards", capability: "Standards Enforcement", fit: "Strong", priority: "P1" },
        { need: "BIM model QA", capability: "3D Revit QC", fit: "Partial (piloting)", priority: "P2" },
      ],
      wedge: "NEC code compliance checks on electrical drawings — immediate value, high-visibility pain point",
    },
    deploymentPlan: {
      method: "Phased Rollout by Discipline",
      rationale: "Start with electrical (highest regulatory pressure), expand to mechanical/plumbing, then 3D.",
      phases: [
        { name: "Phase 1", status: "complete", duration: "8 weeks", features: ["2D Drawing Checks (electrical)", "NEC Code Compliance", "12 pilot users"] },
        { name: "Phase 2", status: "in-progress", duration: "10 weeks", features: ["Standards Enforcement", "Document Generation", "All MEP disciplines", "45 users"] },
        { name: "Phase 3", status: "planned", duration: "12 weeks", features: ["3D Revit QC", "Specs Sync", "Multi-office expansion"] },
      ],
      risks: [
        { risk: "Cross-discipline false positives", likelihood: "Medium", impact: "High", mitigation: "Discipline-specific rule tuning", status: "Active" },
        { risk: "Revit version fragmentation across offices", likelihood: "High", impact: "Medium", mitigation: "Version compatibility layer", status: "Planned" },
        { risk: "Engineer resistance to AI review", likelihood: "Low", impact: "Medium", mitigation: "Champion-led adoption, senior engineer buy-in", status: "Mitigated" },
      ],
    },
    issues: [
      { id: "SH-001", title: "Cross-discipline false positives on shared duct routes", severity: "degrading", status: "Open", date: "Feb 18, 2026", description: "Mechanical and electrical checks flagging the same duct routing issues with conflicting recommendations.", rootCause: "Rule sets don't account for shared MEP coordination zones.", resolution: "", crossClientScan: "GPD Group may encounter similar with their multi-discipline setup.", playbookUpdate: "Added to cross-discipline check tuning playbook." },
      { id: "SH-002", title: "NEC 2023 update delta missing 3 articles", severity: "degrading", status: "Resolved", date: "Jan 15, 2026", description: "Code compliance checks missing NEC 2023 updates for Articles 210, 230, and 250.", rootCause: "Initial code library based on NEC 2020 with incomplete 2023 delta.", resolution: "Updated code library with full NEC 2023 coverage. Verified against ICC database.", crossClientScan: "Affects all clients using NEC compliance.", playbookUpdate: "Quarterly code update verification process established." },
      { id: "SH-003", title: "Standards template import from Bluebeam failing", severity: "blocking", status: "Resolved", date: "Dec 10, 2025", description: "Custom markup standards exported from Bluebeam not importing correctly into Standards Enforcement module.", rootCause: "Bluebeam XML format version incompatibility.", resolution: "Built Bluebeam format converter. Import success rate now 98%.", crossClientScan: "4Creeks also uses Bluebeam.", playbookUpdate: "Added Bluebeam import to onboarding checklist." },
    ],
    interactions: [
      { date: "Mar 3, 2026", source: "Call", summary: "Weekly check-in with Robert Ioanna. Phase 2 on track. Discussed 3D Revit QC pilot timeline for Phase 3." },
      { date: "Feb 24, 2026", source: "Email", summary: "Sent cross-discipline false positive analysis report. Robert acknowledged — agreed to rule tuning sprint." },
      { date: "Feb 18, 2026", source: "Support", summary: "SH-001 logged: cross-discipline false positives reported by QA lead Sarah Kim." },
      { date: "Feb 10, 2026", source: "On-site", summary: "NYC office visit. Observed 3 engineers using 2D checks in real workflow. Captured feedback for UX improvements." },
      { date: "Jan 15, 2026", source: "Call", summary: "Milestone review: Phase 1 complete. 12 users active, 42% review time reduction measured." },
    ],
    stakeholders: [
      { name: "Robert Ioanna", role: "CTO", priority: "Critical", trustLevel: 5, communicationStyle: "Direct, technical, weekly cadence", notes: "Executive champion. Founded the QA/QC improvement initiative. Personally reviews adoption metrics." },
      { name: "Sarah Kim", role: "QA Lead, Electrical", priority: "High", trustLevel: 4, communicationStyle: "Detail-oriented, Slack-first", notes: "Day-to-day power user. Drives adoption among junior drafters. Reports cross-discipline issues." },
      { name: "David Chen", role: "VP Engineering", priority: "High", trustLevel: 3, communicationStyle: "Monthly summaries, ROI-focused", notes: "Economic influencer. Needs ROI data for Phase 3 budget approval." },
      { name: "Maria Santos", role: "IT Director", priority: "Medium", trustLevel: 3, communicationStyle: "Technical docs, security reviews", notes: "Gatekeeper for Revit integration. Manages BIM 360 environment." },
    ],
  },
  "auld-white": {
    name: "Auld & White Constructors",
    slug: "auld-white",
    stage: "Phase 1",
    health: "green",
    contract: "$65K",
    sector: "General Contractor",
    size: "170+ employees",
    disciplines: "Construction management, drawing review (received docs)",
    geography: "Jacksonville, FL (HQ), Southeast US",
    source: "Referral — AEC industry event",
    dateCreated: "Nov 2025",
    contractStatus: "Active",
    contractValue: "$65,000",
    term: "12 months",
    renewal: "Nov 2026",
    economicBuyer: "Mike Auld (President)",
    expansionPotential: "Medium — limited by contractor scope, but high value per check",
    features: {
      live: ["2D Drawing Checks"],
      configured: ["Standards Enforcement"],
      planned: ["Document Generation"],
    },
    usersActive: 8,
    usersTotal: 12,
    adoption: 67,
    baselineImprovement: "28% faster drawing review turnaround",
    constraintMap: {
      users: [
        { type: "Project Manager", count: 6, painPoint: "Reviewing received drawings for errors before construction", adoptionSignal: "High — per-project use" },
        { type: "Estimator", count: 4, painPoint: "Drawing inconsistencies cause bid errors", adoptionSignal: "Medium — spot checks" },
        { type: "Field Superintendent", count: 2, painPoint: "RFIs from drawing conflicts", adoptionSignal: "Low — indirect benefit" },
      ],
      tools: [
        { name: "Bluebeam Revu", friction: "Manual markup, no automated checks", severity: "High" },
        { name: "Procore", friction: "Document management only, no QA layer", severity: "Medium" },
      ],
      productMatch: [
        { need: "Automated received-drawing review", capability: "2D Drawing Checks", fit: "Strong", priority: "P1" },
        { need: "Consistency checks across submittals", capability: "Standards Enforcement", fit: "Strong", priority: "P1" },
        { need: "Automated RFI generation", capability: "Document Generation", fit: "Partial", priority: "P2" },
      ],
      wedge: "Catching errors in received drawings before construction starts — directly prevents costly rework",
    },
    deploymentPlan: {
      method: "Phased Rollout",
      rationale: "Contractor workflow is narrower — prove value on active projects, then expand to all PMs.",
      phases: [
        { name: "Phase 1", status: "in-progress", duration: "6 weeks", features: ["2D Drawing Checks on 3 active projects", "8 pilot users", "Standards Enforcement config"] },
        { name: "Phase 2", status: "planned", duration: "8 weeks", features: ["All active projects", "Document Generation", "Full PM team"] },
      ],
      risks: [
        { risk: "Drawing format variability from different design firms", likelihood: "High", impact: "Medium", mitigation: "Format normalization pipeline", status: "Active" },
        { risk: "Limited IT support for tool adoption", likelihood: "Medium", impact: "Low", mitigation: "Lightweight deployment, cloud-only", status: "Mitigated" },
      ],
    },
    issues: [
      { id: "AWC-001", title: "PDF drawing format inconsistencies from subcontractors", severity: "degrading", status: "Open", date: "Feb 5, 2026", description: "Drawings received from different design firms have inconsistent layer naming and scale conventions.", rootCause: "No industry-wide PDF drawing standard for contractor submissions.", resolution: "", crossClientScan: "Unique to GC workflow — design firms don't have this issue.", playbookUpdate: "GC-specific: need format normalization step before automated checks." },
    ],
    interactions: [
      { date: "Mar 1, 2026", source: "Call", summary: "Bi-weekly check-in with Mike Auld. Phase 1 on track. 3 active projects now running through 2D checks." },
      { date: "Feb 15, 2026", source: "Email", summary: "Sent drawing format normalization proposal to address AWC-001." },
      { date: "Feb 5, 2026", source: "Support", summary: "AWC-001 logged: PDF format inconsistencies from subcontractor drawings." },
      { date: "Jan 20, 2026", source: "On-site", summary: "Jacksonville office onboarding session. Trained 8 PMs on 2D Drawing Checks workflow." },
    ],
    stakeholders: [
      { name: "Mike Auld", role: "President", priority: "Critical", trustLevel: 4, communicationStyle: "Bi-weekly calls, results-focused", notes: "Economic buyer and executive sponsor. Wants measurable rework reduction." },
      { name: "Tom Bradley", role: "VP Construction", priority: "High", trustLevel: 3, communicationStyle: "Project-specific updates", notes: "Oversees PM team. Needs to see value on active projects before wider buy-in." },
      { name: "Lisa Chen", role: "Senior PM", priority: "High", trustLevel: 4, communicationStyle: "Hands-on, quick Slack messages", notes: "Power user champion. First to adopt, trains other PMs." },
    ],
  },
  "gpd-group": {
    name: "GPD Group",
    slug: "gpd-group",
    stage: "Phase 1",
    health: "yellow",
    contract: "$120K",
    sector: "Multi-Discipline Engineering",
    size: "800-900 employees",
    disciplines: "Architecture, Civil, Structural, MEP, Environmental",
    geography: "Akron, OH (HQ), 20+ US offices",
    source: "Direct outreach — multi-discipline angle",
    dateCreated: "Oct 2025",
    contractStatus: "Active",
    contractValue: "$120,000",
    term: "12 months",
    renewal: "Oct 2026",
    economicBuyer: "James Paxos (COO)",
    expansionPotential: "Very High — 5 disciplines, 20+ offices, cross-discipline is the differentiator",
    features: {
      live: ["2D Drawing Checks", "Standards Enforcement"],
      configured: ["Code Compliance"],
      planned: ["3D Revit QC", "Project Intelligence"],
    },
    usersActive: 22,
    usersTotal: 35,
    adoption: 63,
    baselineImprovement: "31% standards compliance improvement",
    constraintMap: {
      users: [
        { type: "MEP Engineer", count: 15, painPoint: "Cross-discipline coordination delays", adoptionSignal: "High — daily use" },
        { type: "Structural Engineer", count: 10, painPoint: "Standards vary by office", adoptionSignal: "Medium — evaluating" },
        { type: "Architect", count: 6, painPoint: "Drawing review bottleneck", adoptionSignal: "Low — waiting for arch-specific checks" },
        { type: "Civil Engineer", count: 4, painPoint: "Code compliance manual process", adoptionSignal: "Low — planned for Phase 2" },
      ],
      tools: [
        { name: "Revit + AutoCAD", friction: "No automated cross-discipline QA", severity: "High" },
        { name: "Newforma for project info", friction: "Document management only", severity: "Medium" },
        { name: "Manual coordination meetings", friction: "Time-consuming, issues found late", severity: "High" },
      ],
      productMatch: [
        { need: "Cross-discipline QA", capability: "2D Drawing Checks + Standards Enforcement", fit: "Strong", priority: "P1" },
        { need: "Office-wide standards", capability: "Standards Enforcement", fit: "Strong", priority: "P1" },
        { need: "Code compliance automation", capability: "Code Compliance", fit: "Strong", priority: "P2" },
        { need: "BIM coordination QA", capability: "3D Revit QC", fit: "Partial", priority: "P3" },
      ],
      wedge: "Cross-discipline coordination — finding conflicts between MEP, structural, and architectural drawings before they hit the field",
    },
    deploymentPlan: {
      method: "Phased by Discipline",
      rationale: "Start with MEP (highest pain), expand to structural, then civil and architecture.",
      phases: [
        { name: "Phase 1", status: "in-progress", duration: "10 weeks", features: ["2D Drawing Checks (MEP)", "Standards Enforcement (all offices)", "35 pilot users"] },
        { name: "Phase 2", status: "planned", duration: "12 weeks", features: ["Code Compliance", "Structural discipline onboarding", "Cross-discipline checks"] },
        { name: "Phase 3", status: "planned", duration: "14 weeks", features: ["Civil + Architecture", "3D Revit QC", "Full firm rollout"] },
      ],
      risks: [
        { risk: "Discipline-specific rule sets incomplete", likelihood: "Medium", impact: "High", mitigation: "Priority rule development with discipline leads", status: "Active" },
        { risk: "20+ office deployment logistics", likelihood: "High", impact: "Medium", mitigation: "Hub-and-spoke model: train office leads first", status: "Planned" },
        { risk: "Architecture team skepticism", likelihood: "Medium", impact: "Medium", mitigation: "Defer to Phase 3, build proof from MEP success", status: "Monitoring" },
      ],
    },
    issues: [
      { id: "GPD-001", title: "Standards Enforcement rules conflict between offices", severity: "degrading", status: "Open", date: "Feb 12, 2026", description: "Akron and Columbus offices have different title block standards. Standards Enforcement flags Columbus drawings as non-compliant.", rootCause: "No unified firm-wide standard — each office evolved independently.", resolution: "", crossClientScan: "Unique to multi-office firms. Syska may encounter similar.", playbookUpdate: "Multi-office: need standards unification phase before enforcement." },
      { id: "GPD-002", title: "MEP check performance slow on large drawing sets", severity: "minor", status: "Resolved", date: "Jan 22, 2026", description: "Drawing sets with 100+ sheets taking 15+ minutes for full check.", rootCause: "Sequential processing, no parallelization.", resolution: "Implemented parallel check processing. Now under 4 minutes for 100-sheet sets.", crossClientScan: "Syska has similar large sets but hadn't reported slowness.", playbookUpdate: "Performance benchmark: <5 min for 100-sheet sets." },
    ],
    interactions: [
      { date: "Feb 28, 2026", source: "Call", summary: "Weekly check-in with James Paxos. Discussed office standards unification challenge. He's convening discipline leads meeting." },
      { date: "Feb 12, 2026", source: "Support", summary: "GPD-001 logged: standards conflict between Akron and Columbus offices." },
      { date: "Feb 1, 2026", source: "On-site", summary: "Akron office visit. Trained MEP team on 2D Drawing Checks. Good engagement from senior engineers." },
      { date: "Jan 15, 2026", source: "Call", summary: "Kickoff call. Aligned on phased-by-discipline approach. MEP first, structural second." },
    ],
    stakeholders: [
      { name: "James Paxos", role: "COO", priority: "Critical", trustLevel: 3, communicationStyle: "Weekly calls, strategic focus", notes: "Economic buyer. Sees cross-discipline QA as firm differentiator. Wants measurable ROI before Phase 2." },
      { name: "Rachel Torres", role: "MEP Division Lead", priority: "High", trustLevel: 4, communicationStyle: "Technical, detail-oriented", notes: "Champion for MEP adoption. Driving Phase 1 usage." },
      { name: "Kevin O'Brien", role: "Standards Director", priority: "High", trustLevel: 3, communicationStyle: "Documentation-first", notes: "Key for office standards unification. Has authority to mandate firm-wide standards." },
      { name: "Amy Liu", role: "IT Director", priority: "Medium", trustLevel: 3, communicationStyle: "Technical specs, security review", notes: "Manages Newforma and Revit infrastructure. Needs integration specs." },
    ],
  },
  "four-creeks": {
    name: "4Creeks",
    slug: "four-creeks",
    stage: "Intake",
    health: "green",
    contract: "Scoping",
    sector: "Design-Build",
    size: "200+ employees",
    disciplines: "Civil, Survey, Landscape Architecture, Construction",
    geography: "Visalia, CA (HQ), Central California",
    source: "Inbound — design-build conference",
    dateCreated: "Jan 2026",
    contractStatus: "Scoping",
    contractValue: "TBD (~$80K est.)",
    term: "TBD",
    renewal: "TBD",
    economicBuyer: "Derek Chambers (VP Engineering)",
    expansionPotential: "Medium — design-build dual QA needs, but smaller firm",
    features: {
      live: [],
      configured: [],
      planned: ["2D Drawing Checks", "Standards Enforcement", "Code Compliance"],
    },
    usersActive: null,
    usersTotal: null,
    adoption: null,
    baselineImprovement: "N/A",
    constraintMap: {
      users: [
        { type: "Civil Engineer", count: 40, painPoint: "QA between design and construction handoff", adoptionSignal: "TBD" },
        { type: "Construction Manager", count: 20, painPoint: "Design errors caught too late in field", adoptionSignal: "TBD" },
        { type: "Surveyor", count: 15, painPoint: "Drawing accuracy vs field conditions", adoptionSignal: "TBD" },
      ],
      tools: [
        { name: "Civil 3D + AutoCAD", friction: "No automated QA between design and construction docs", severity: "High" },
        { name: "Bluebeam for markups", friction: "Manual process, no consistency checks", severity: "Medium" },
      ],
      productMatch: [
        { need: "Design-to-construction QA", capability: "2D Drawing Checks", fit: "Strong", priority: "P1" },
        { need: "Firm-wide standards", capability: "Standards Enforcement", fit: "Strong", priority: "P1" },
        { need: "Local code compliance (CA)", capability: "Code Compliance", fit: "Partial", priority: "P2" },
      ],
      wedge: "Catching design errors before construction handoff — the design-build pain point",
    },
    deploymentPlan: {
      method: "TBD — likely Phased Rollout",
      rationale: "Awaiting intake completion. Design-build workflow suggests starting with design QA, then adding construction coordination.",
      phases: [
        { name: "Intake", status: "in-progress", duration: "3-4 weeks", features: ["Client intel", "Constraint mapping", "Workflow observation", "Proposal development"] },
        { name: "Phase 1", status: "planned", duration: "TBD", features: ["2D Drawing Checks (civil)", "Standards Enforcement", "Pilot team"] },
        { name: "Phase 2", status: "planned", duration: "TBD", features: ["Code Compliance", "Construction coordination checks"] },
      ],
      risks: [
        { risk: "Design-build workflow complexity", likelihood: "Medium", impact: "Medium", mitigation: "On-site workflow observation before deployment", status: "Planned" },
        { risk: "California-specific code requirements", likelihood: "Medium", impact: "Low", mitigation: "CA code set development", status: "Planned" },
      ],
    },
    issues: [],
    interactions: [
      { date: "Mar 2, 2026", source: "Call", summary: "Intake call with Derek Chambers. Discussed design-build workflow and QA pain points. On-site visit planned for March 15." },
      { date: "Feb 20, 2026", source: "Email", summary: "Derek Chambers responded to outreach. Interested in design-to-construction QA automation." },
      { date: "Feb 10, 2026", source: "Internal", summary: "Client file created from design-build conference lead." },
    ],
    stakeholders: [
      { name: "Derek Chambers", role: "VP Engineering", priority: "Critical", trustLevel: 3, communicationStyle: "Practical, wants to see demos on real projects", notes: "Initial champion. Understands the design-build QA gap firsthand." },
      { name: "Karen Walsh", role: "Construction Director", priority: "High", trustLevel: 2, communicationStyle: "Field-oriented, skeptical of office tools", notes: "Key for construction-side adoption. Needs to see field relevance." },
    ],
  },
  "sjb": {
    name: "SJB",
    slug: "sjb",
    stage: "Intake",
    health: "green",
    contract: "Scoping",
    sector: "Architecture & Interior Design",
    size: "~387 employees",
    disciplines: "Architecture, Interior Design, Urban Design",
    geography: "Melbourne (HQ), Sydney, Adelaide — Australia",
    source: "Inbound — international inquiry",
    dateCreated: "Feb 2026",
    contractStatus: "Scoping",
    contractValue: "TBD (~$90K est.)",
    term: "TBD",
    renewal: "TBD",
    economicBuyer: "Tim Harris (Design Director)",
    expansionPotential: "High — international expansion proof point, architecture-focused differentiation",
    features: {
      live: [],
      configured: [],
      planned: ["2D Drawing Checks", "Standards Enforcement", "Code Compliance (Australian)"],
    },
    usersActive: null,
    usersTotal: null,
    adoption: null,
    baselineImprovement: "N/A",
    constraintMap: {
      users: [
        { type: "Architect", count: 80, painPoint: "Manual BCA compliance checking", adoptionSignal: "TBD" },
        { type: "Interior Designer", count: 40, painPoint: "Standards consistency across offices", adoptionSignal: "TBD" },
        { type: "Project Lead", count: 20, painPoint: "Drawing review bottleneck before DA submission", adoptionSignal: "TBD" },
      ],
      tools: [
        { name: "Revit", friction: "No automated compliance layer for Australian codes", severity: "High" },
        { name: "Manual BCA checklists", friction: "Time-consuming, error-prone, not linked to drawings", severity: "High" },
      ],
      productMatch: [
        { need: "BCA compliance automation", capability: "Code Compliance", fit: "Partial (AU codes needed)", priority: "P1" },
        { need: "Drawing quality checks", capability: "2D Drawing Checks", fit: "Strong", priority: "P1" },
        { need: "Multi-office standards", capability: "Standards Enforcement", fit: "Strong", priority: "P2" },
      ],
      wedge: "BCA compliance checking — Australian codes are complex, manual process is painful, no existing automation",
    },
    deploymentPlan: {
      method: "Remote Setup (international)",
      rationale: "Australian client requires remote deployment method. Architecture-focused checks are more standardized than MEP, suitable for remote config.",
      phases: [
        { name: "Intake", status: "in-progress", duration: "4-6 weeks", features: ["Client intel", "Australian code assessment", "Remote workflow observation", "Proposal development"] },
        { name: "Phase 1", status: "planned", duration: "TBD", features: ["2D Drawing Checks (architecture)", "Standards Enforcement", "Melbourne pilot"] },
        { name: "Phase 2", status: "planned", duration: "TBD", features: ["BCA Code Compliance", "Sydney + Adelaide expansion"] },
      ],
      risks: [
        { risk: "Australian building code (BCA) not yet supported", likelihood: "High", impact: "High", mitigation: "BCA code development sprint before deployment", status: "Planned" },
        { risk: "Timezone coordination (AEDT)", likelihood: "Medium", impact: "Low", mitigation: "Async-first support, overlap hours for calls", status: "Planned" },
        { risk: "Remote deployment limitations", likelihood: "Medium", impact: "Medium", mitigation: "Video workflow observation, local champion training", status: "Planned" },
      ],
    },
    issues: [],
    interactions: [
      { date: "Feb 28, 2026", source: "Call", summary: "Intro call with Tim Harris. Discussed BCA compliance needs and architecture-specific QA workflows. Very engaged." },
      { date: "Feb 15, 2026", source: "Email", summary: "Tim Harris initial inquiry about Structured AI for Australian architecture practice." },
      { date: "Feb 20, 2026", source: "Internal", summary: "Client file created. Assessed Australian code requirements — BCA development needed." },
    ],
    stakeholders: [
      { name: "Tim Harris", role: "Design Director", priority: "Critical", trustLevel: 3, communicationStyle: "Design-thinking, visual demos preferred", notes: "Initial champion. Architecture-focused — cares about design quality, not just compliance." },
      { name: "Sarah Nguyen", role: "Head of Quality", priority: "High", trustLevel: 2, communicationStyle: "Process-oriented, documentation-heavy", notes: "Will drive adoption if BCA compliance is credible. Skeptical until proven." },
    ],
  },
};
