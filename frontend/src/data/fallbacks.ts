/**
 * Fallback data for Structured AI DS-OS.
 * Used when the API is unreachable so the app still renders.
 * All data reflects AEC / QA/QC construction design engineering context.
 */

export const FALLBACK_OVERVIEW = {
  stats: {
    activeDeployments: 5,
    avgOnboarding: "21 days",
    totalContractValue: 355000,
    revenueAtRisk: { total: 85000, clientCount: 1 },
    pendingAdoption: { totalUsers: 42, clientCount: 3 },
  },
  deployments: [
    {
      client: "Syska Hennessy",
      slug: "syska_hennessy",
      sector: "MEP Engineering",
      stage: "Phase 2",
      health: "green",
      contract: "$150k",
      users: "32/45",
      adoption: 72,
      openIssues: 1,
      hasBlocking: false,
      nextAction: "Expand 3D Revit QC module to LA office",
      renewalDate: "2027-01-15",
      expansionPotential: "LA office rollout — 20 additional users",
    },
    {
      client: "GPD Group",
      slug: "gpd_group",
      sector: "Multi-Discipline Engineering",
      stage: "Phase 1",
      health: "green",
      contract: "$120k",
      users: "18/30",
      adoption: 58,
      openIssues: 0,
      hasBlocking: false,
      nextAction: "Onboard structural team to 2D Drawing Checks",
      renewalDate: "2027-03-01",
      expansionPotential: "Structural team onboarding — 12 additional users",
    },
    {
      client: "Auld & White",
      slug: "auld_white",
      sector: "Structural Engineering",
      stage: "Phase 1",
      health: "amber",
      contract: "$85k",
      users: "12/25",
      adoption: 45,
      openIssues: 2,
      hasBlocking: true,
      nextAction: "Address false positive rate on steel connection details",
      renewalDate: "2027-06-01",
      expansionPotential: "Dependent on false positive resolution",
    },
    {
      client: "Four Creeks",
      slug: "4creeks",
      sector: "Civil Engineering",
      stage: "Intake",
      health: "green",
      contract: "Scoping",
      users: "—",
      adoption: null,
      openIssues: 0,
      hasBlocking: false,
      nextAction: "Discovery call scheduled March 12",
      renewalDate: "",
      expansionPotential: "",
    },
    {
      client: "SJB",
      slug: "sjb",
      sector: "Architecture",
      stage: "Intake",
      health: "green",
      contract: "Scoping",
      users: "—",
      adoption: null,
      openIssues: 0,
      hasBlocking: false,
      nextAction: "Initial scoping meeting March 18",
      renewalDate: "",
      expansionPotential: "",
    },
  ],
  signalFeed: [
    { time: "1h ago", icon: "activity", text: "Syska Hennessy adoption at 72% (up from 69%)", client: "Syska Hennessy" },
    { time: "3h ago", icon: "check", text: "GPD Group completed 2D Drawing Checks onboarding for electrical team", client: "GPD Group" },
    { time: "6h ago", icon: "alert", text: "Auld & White: false positive rate on steel connections at 18% — above 10% threshold", client: "Auld & White" },
    { time: "1d ago", icon: "activity", text: "Syska Hennessy requested custom NEC 2023 code compliance checks", client: "Syska Hennessy" },
    { time: "2d ago", icon: "email", text: "Four Creeks: Sarah Chen confirmed March 12 discovery call", client: "Four Creeks" },
    { time: "3d ago", icon: "check", text: "GPD Group milestone: 500 drawings processed through automated QC", client: "GPD Group" },
    { time: "5d ago", icon: "activity", text: "Playbook updated: 'MEP Checks First to Prove Value' pattern validated", client: "" },
    { time: "1w ago", icon: "activity", text: "SJB client file created — inbound via AEC conference referral", client: "SJB" },
  ],
  priorityQueue: [
    { slug: "auld_white", name: "Auld & White", urgency: "high" as const, score: 70, blocking: "ISSUE-003: Cross-discipline false positive rate above threshold", proposedAction: "Tune steel connection detection model and add exclusion rules for standard details", effort: "3-4 days DS time", factors: ["Adoption 45% — below 50% threshold", "2 open issues including 1 blocking", "Revenue at risk: $85k"] },
    { slug: "syska_hennessy", name: "Syska Hennessy", urgency: "medium" as const, score: 30, blocking: "None", proposedAction: "Prepare Phase 2 expansion brief for LA office rollout", effort: "Half day", factors: ["Custom NEC 2023 check request pending", "Phase 2 expansion opportunity"] },
    { slug: "gpd_group", name: "GPD Group", urgency: "low" as const, score: 15, blocking: "None", proposedAction: "Continue structural team onboarding — on track", effort: "Scheduled sessions", factors: ["Adoption trending upward"] },
    { slug: "4creeks", name: "Four Creeks", urgency: "low" as const, score: 0, blocking: "None", proposedAction: "Prep discovery call materials", effort: "1 hour", factors: [] },
    { slug: "sjb", name: "SJB", urgency: "low" as const, score: 0, blocking: "None", proposedAction: "Monitor — scoping in progress", effort: "None right now", factors: [] },
  ],
  weekAtAGlance: {
    priorities: [
      "Auld & White adoption recovery — address false positive rate on steel connection checks",
      "Syska Hennessy — scope NEC 2023 custom code compliance checks",
      "Four Creeks discovery call March 12 — prep constraint map and demo environment",
    ],
    notifications: [
      { time: "1h ago", text: "Syska Hennessy adoption ticked up to 72%" },
      { time: "3h ago", text: "GPD Group electrical team completed 2D Drawing Checks onboarding" },
      { time: "6h ago", text: "Auld & White false positive rate flagged — needs tuning" },
    ],
    recentChanges: [
      { time: "1d ago", text: "Syska Hennessy requested NEC 2023 custom checks" },
      { time: "3d ago", text: "GPD Group hit 500-drawing milestone" },
      { time: "5d ago", text: "Playbook updated with MEP-first deployment pattern" },
    ],
  },
  featureAdoptionRates: [
    { feature: "2D Drawing Checks", avgAdoption: 68, clientCount: 3, clients: [
      { slug: "syska_hennessy", name: "Syska Hennessy", adoption: 78 },
      { slug: "gpd_group", name: "GPD Group", adoption: 65 },
      { slug: "auld_white", name: "Auld & White", adoption: 60 },
    ]},
    { feature: "Code Compliance", avgAdoption: 55, clientCount: 2, clients: [
      { slug: "syska_hennessy", name: "Syska Hennessy", adoption: 62 },
      { slug: "gpd_group", name: "GPD Group", adoption: 48 },
    ]},
    { feature: "Standards Enforcement", avgAdoption: 45, clientCount: 2, clients: [
      { slug: "syska_hennessy", name: "Syska Hennessy", adoption: 55 },
      { slug: "auld_white", name: "Auld & White", adoption: 35 },
    ]},
    { feature: "3D Revit QC", avgAdoption: 22, clientCount: 1, clients: [
      { slug: "syska_hennessy", name: "Syska Hennessy", adoption: 22 },
    ]},
  ],
};

export const FALLBACK_PLAYBOOK = {
  deploymentPatterns: [
    {
      name: "Start with Champion Engineer",
      source: "Syska Hennessy, GPD Group",
      appliesWhen: "New AEC client with distributed engineering teams",
      confidence: "High",
      pattern: "Identify one senior engineer who is curious about automation and make them the internal champion. They validate the tool with real project drawings before broader rollout, giving the product credibility within the firm.",
      recommendedAction: "During intake, ask who on the team is most interested in QA automation — start there.",
    },
    {
      name: "MEP Checks First to Prove Value",
      source: "Syska Hennessy",
      appliesWhen: "Multi-discipline engineering firm with MEP, structural, and civil teams",
      confidence: "High",
      pattern: "MEP drawings (electrical, mechanical, plumbing) have the highest density of code-checkable elements. Running 2D Drawing Checks on MEP sheets first produces the most impressive error-catch rate, building confidence before expanding to structural or civil.",
      recommendedAction: "Always start pilots with MEP drawing sets — they yield the best early ROI demonstration.",
    },
    {
      name: "Weekly Catch-Up Cadence",
      source: "Syska Hennessy, Auld & White",
      appliesWhen: "Phase 1 deployments where adoption is below 60%",
      confidence: "High",
      pattern: "A 15-minute weekly check-in with the champion engineer and QA lead sustains momentum and catches friction early. Clients who skip these consistently show slower adoption curves.",
      recommendedAction: "Lock in a recurring 15-minute weekly slot during onboarding kickoff.",
    },
    {
      name: "Custom Check Requests Accelerate Trust",
      source: "Syska Hennessy",
      appliesWhen: "Client has firm-specific standards or code interpretations beyond defaults",
      confidence: "Medium",
      pattern: "When a client requests a custom check (e.g., NEC 2023 panel schedule rules), delivering it quickly signals responsiveness and builds deep trust. These bespoke checks also increase switching costs.",
      recommendedAction: "Treat custom check requests as high-priority — aim for 5-day turnaround.",
    },
  ],
  resolutionPatterns: [
    {
      name: "Cross-Discipline False Positives",
      source: "Auld & White",
      confidence: "High",
      pattern: "When structural details are flagged by checks designed for architectural or MEP drawings, users lose trust rapidly. Solution: scope checks per discipline and add exclusion rules for known standard details.",
    },
    {
      name: "Drawing Format Inconsistency",
      source: "GPD Group",
      confidence: "Medium",
      pattern: "Firms using mixed CAD formats (AutoCAD, Revit exports, legacy MicroStation) see higher error rates in automated checks. Pre-processing normalization step required before check execution.",
    },
    {
      name: "Adoption Resistance from Senior Engineers",
      source: "Auld & White",
      confidence: "High",
      pattern: "Senior engineers with 20+ years of experience often resist automated QC, viewing it as a challenge to their expertise. Framing the tool as 'catching the things that slip through on a Friday afternoon' rather than 'replacing your judgment' resolves resistance in most cases.",
    },
    {
      name: "BIM 360 Sync Issues",
      source: "Syska Hennessy",
      confidence: "Medium",
      pattern: "When integrated with Autodesk BIM 360 / ACC, sync delays can cause checks to run on stale drawing versions. Solution: implement version-stamp verification before check execution.",
    },
  ],
  deploymentMethods: [
    { id: "M-001", name: "Phased Rollout by Discipline", status: "Active — Default", conditions: "Multi-discipline firms, 20+ engineers", lastValidated: "Syska Hennessy, Feb 2026" },
    { id: "M-002", name: "Remote Setup (International)", status: "Available", conditions: "Firms with distributed offices, flexible workflows", lastValidated: "GPD Group, Jan 2026" },
    { id: "M-003", name: "On-Site Embedding (FDE)", status: "Available", conditions: "High-value clients, adoption below target", lastValidated: "Auld & White, Mar 2026" },
    { id: "M-004", name: "Hybrid", status: "Available", conditions: "Mid-to-high value, geographically spread teams", lastValidated: "—" },
  ],
  metricsBenchmarks: [
    { metric: "Engineer adoption %", syskaHennessyMonth6: "72%", gpdGroupMonth3: "58%", target: "75%+" },
    { metric: "Checks run per week", syskaHennessyMonth6: "340", gpdGroupMonth3: "180", target: "200+" },
    { metric: "Issues caught per 100 drawings", syskaHennessyMonth6: "14.2", gpdGroupMonth3: "11.8", target: "12+" },
    { metric: "Avg onboarding time (days)", syskaHennessyMonth6: "18", gpdGroupMonth3: "24", target: "<21" },
  ],
  clientSlugs: {
    syska_hennessy: "Syska Hennessy",
    gpd_group: "GPD Group",
    auld_white: "Auld & White",
    "4creeks": "Four Creeks",
    sjb: "SJB",
  },
  metrics: {},
};

export const FALLBACK_METHODS = {
  methods: [
    { id: "M-001", name: "Phased Rollout by Discipline", status: "Active — Default", conditions: "Multi-discipline firms, 20+ engineers", lastValidated: "Syska Hennessy, Feb 2026" },
    { id: "M-002", name: "Remote Setup (International)", status: "Available", conditions: "Distributed offices, flexible workflows", lastValidated: "GPD Group, Jan 2026" },
    { id: "M-003", name: "On-Site Embedding (FDE)", status: "Available", conditions: "High-value, adoption below target", lastValidated: "Auld & White, Mar 2026" },
    { id: "M-004", name: "Hybrid", status: "Available", conditions: "Mid-to-high value, geographically spread", lastValidated: "—" },
  ],
  rules: [
    { id: "R-001", rule: "All Phase 1 deployments must include at least 1 session observing the client's actual drawing review workflow before configuring checks." },
    { id: "R-002", rule: "Remote-only deployment is restricted to clients with standardized CAD formats and existing cloud-based document management." },
    { id: "R-003", rule: "Every resolved blocking issue must trigger a playbook update and cross-client scan for similar patterns." },
    { id: "R-004", rule: "Adoption below 50% at Phase 1 midpoint triggers automatic review and intervention plan." },
  ],
  changeLog: [],
};

export const FALLBACK_KNOWLEDGE = {
  sections: [
    {
      id: "structured-product",
      title: "Structured AI Product",
      icon: "Zap",
      description: "Core capabilities of the Structured AI QA/QC platform for AEC design engineering",
      data: {
        description: "AI-powered QA/QC automation for construction design engineering firms. Checks 2D drawings and 3D models against building codes, firm standards, and best practices.",
        capabilities: [
          { name: "2D Drawing Checks", slug: "2d-drawing-checks", features: ["Automated review of 2D CAD drawings for code violations and drafting errors", "Supports AutoCAD DWG, PDF, and Revit sheet exports", "Checks annotation consistency, dimension accuracy, and symbol placement"], maturity: "Live" },
          { name: "Code Compliance", slug: "code-compliance", features: ["Automated checking against NEC, ASHRAE, IBC, and other building codes", "Configurable code editions and local amendments", "Generates compliance reports with clause references"], maturity: "Live" },
          { name: "Standards Enforcement", slug: "standards-enforcement", features: ["Enforce firm-specific drafting standards across all projects", "Customizable rule sets per client, discipline, and project type", "Detects deviations from title block, layer naming, and annotation conventions"], maturity: "Live" },
          { name: "3D Revit QC", slug: "3d-revit-qc", features: ["Model health checks on Revit BIM models", "Clash detection integration and element validation", "Parameter completeness and naming convention checks"], maturity: "Beta" },
          { name: "Cross-Discipline Coordination", slug: "cross-discipline-coordination", features: ["Flag conflicts between MEP, structural, and architectural drawings", "Identify mismatched references across discipline sheet sets", "Automated RFI generation for unresolved coordination issues"], maturity: "Beta" },
          { name: "Integration Layer", slug: "integration-layer", features: ["BIM 360 / Autodesk Construction Cloud integration", "Bluebeam Studio session sync", "API for custom workflow connections"], maturity: "Beta" },
        ],
        heroMetrics: { totalActiveUsers: 62, avgAdoptionRate: 58, productMaturity: "Growth" },
        metrics: [{ metric: "Avg issues caught per 100 drawings", value: "13.2" }, { metric: "Drawing review time reduction", value: "40%" }],
        revenue: "Enterprise SaaS with per-seat pricing for engineering firms",
        companyFacts: [],
        moat: "Depth of AEC domain knowledge. Custom check libraries built per client that encode firm-specific standards and institutional knowledge.",
        competitors: [{ name: "Newforma", focus: "Project information management" }, { name: "Bluebeam", focus: "PDF markup and review" }, { name: "Assemble Systems", focus: "BIM data extraction" }, { name: "Procore", focus: "Construction project management" }],
        coreTension: "Each client's standards and code interpretations require bespoke check configuration that does not scale linearly.",
      },
    },
    {
      id: "building-codes",
      title: "Building Codes",
      icon: "BookOpen",
      description: "Key building codes and standards relevant to Structured AI's automated checking capabilities",
      data: [
        { name: "NEC", slug: "nec", subtitle: "National Electrical Code", fullName: "NFPA 70 — National Electrical Code (NEC 2023)", issuedBy: "National Fire Protection Association (NFPA)", governs: "Electrical installations in buildings and structures", details: ["Panel schedule sizing and circuit loading", "Conductor sizing and voltage drop calculations", "Overcurrent protection coordination", "Grounding and bonding requirements"], reportRequirements: "Structured AI checks: panel schedule validation, circuit loading against NEC Table 220, conductor sizing per NEC Chapter 310, GFCI/AFCI protection requirements per NEC 210.8/210.12", externalLink: "https://www.nfpa.org/codes-and-standards/nfpa-70-standard-development/70", workedExamples: ["A 20A branch circuit with 14 AWG conductors serving a kitchen counter — NEC 210.8(A) requires GFCI protection. NEC 210.52(C) requires at least two 20A small-appliance circuits. Automated check flags 14 AWG on 20A circuit as a violation of NEC 240.4(D)."], scenarios: ["An MEP firm submits electrical drawings for a commercial office fit-out. Structured AI flags 6 panels where the calculated load exceeds 80% of the panel rating — a violation of NEC 408.36 continuous load provisions."], reportExcerpts: [] },
        { name: "ASHRAE", slug: "ashrae", subtitle: "ASHRAE Standards (90.1, 62.1, 55)", fullName: "ASHRAE 90.1 (Energy), 62.1 (Ventilation), 55 (Thermal Comfort)", issuedBy: "American Society of Heating, Refrigerating and Air-Conditioning Engineers", governs: "Energy efficiency, ventilation rates, and thermal comfort in buildings", details: ["HVAC load calculations and equipment sizing", "Minimum ventilation rates per occupancy type", "Envelope performance requirements", "Lighting power density limits"], reportRequirements: "Structured AI checks: ventilation rate calculations against 62.1 Table 6-1, lighting power density against 90.1 Table 9.5.1, envelope U-factor compliance per climate zone", externalLink: "https://www.ashrae.org/technical-resources/standards-and-guidelines", workedExamples: ["An open-plan office with 50 occupants at 150 sq ft per person. ASHRAE 62.1 Table 6-1 requires 5 cfm/person outdoor air + 0.06 cfm/sq ft area rate. Total required OA = (50 x 5) + (7500 x 0.06) = 700 cfm. Drawing shows AHU-3 with 500 cfm OA — automated check flags 29% shortfall."], scenarios: ["A mechanical engineer's HVAC schedule shows an RTU serving a conference room wing with outdoor air damper sized for 400 cfm. Structured AI calculates the required ventilation at 620 cfm based on room occupancy counts on the architectural plans — cross-discipline check catches the mismatch."], reportExcerpts: [] },
        { name: "IBC", slug: "ibc", subtitle: "International Building Code", fullName: "International Building Code (IBC 2021)", issuedBy: "International Code Council (ICC)", governs: "Building construction, fire safety, structural integrity, accessibility, and egress", details: ["Occupancy classification and construction type", "Egress width and travel distance calculations", "Fire-resistance rating requirements", "Structural load path verification"], reportRequirements: "Structured AI checks: egress width calculations per IBC Table 1005.1, travel distance limits per IBC Table 1017.2, fire-resistance ratings per IBC Table 601, occupant load calculations per IBC Table 1004.5", externalLink: "https://www.iccsafe.org/products-and-services/i-codes/2021-i-codes/ibc/", workedExamples: ["A Business (Group B) occupancy on floor 3 of a Type IIA building. IBC Table 601 requires 1-hour floor assembly. Drawing detail shows floor assembly rated at 45 minutes — automated check flags non-compliance."], scenarios: ["An architectural floor plan shows a corridor serving an occupant load of 300 with a 36-inch exit door. IBC Table 1005.1 requires 0.2 inches per occupant for stairways = 60 inches minimum. Structured AI flags the undersized exit width."], reportExcerpts: [] },
      ],
    },
    {
      id: "qaqc-workflows",
      title: "QA/QC Workflows",
      icon: "RotateCcw",
      description: "Drawing review and quality control processes in AEC design engineering firms",
      data: [
        { name: "2D Drawing Review Process", slug: "2d-drawing-review", description: "Standard workflow for reviewing 2D construction drawings before issuance", keyFields: ["Drawing number", "Revision", "Discipline", "Checker", "Review status"], instruments: ["Bluebeam Revu", "AutoCAD", "PDF markup tools"], commonDefects: ["Missing dimensions", "Incorrect scale notation", "Unresolved cloud markups from prior revision", "Inconsistent layer naming", "Title block errors"], deploymentNotes: ["Most common entry point for Structured AI — automate the tedious first-pass checks so engineers focus on design judgment"], processFlow: [
          { id: 1, label: "Self-Check", detail: "Design engineer reviews own work against project standards and code requirements", examples: ["Engineer runs Structured AI 2D checks before submitting to QA — catches 8 annotation errors and 2 dimension discrepancies"] },
          { id: 2, label: "Peer Review", detail: "A second engineer reviews the drawing set for technical accuracy and code compliance", examples: ["Peer reviewer uses Structured AI compliance report as a starting checklist, then applies engineering judgment to flagged items"] },
          { id: 3, label: "QA/QC Lead Review", detail: "Senior QA lead performs final review focusing on cross-discipline coordination and firm standards", examples: [] },
          { id: 4, label: "Backcheck", detail: "Original designer verifies all review comments have been addressed in the revised drawing", examples: [] },
          { id: 5, label: "Issue for Construction", detail: "Drawing set is stamped, sealed, and issued as IFC documents", examples: [] },
        ]},
        { name: "Code Compliance Review", slug: "code-compliance-review", description: "Checking design drawings against applicable building codes and standards", keyFields: ["Code edition", "Jurisdiction", "Applicable sections", "Compliance status"], instruments: ["Code reference library", "Calculation spreadsheets", "Structured AI Code Compliance module"], commonDefects: ["Outdated code edition referenced", "Missing GFCI protection per NEC", "Ventilation rate below ASHRAE minimum", "Egress width undersized per IBC"], deploymentNotes: ["High-value check — code violations caught in design save 10-50x the cost of catching them in construction"], processFlow: [
          { id: 1, label: "Identify Applicable Codes", detail: "Determine which codes and editions apply based on jurisdiction and project type", examples: ["New York City project requires NYC Building Code (based on IBC 2014 with NYC amendments) plus NEC 2020"] },
          { id: 2, label: "Run Automated Checks", detail: "Execute Structured AI code compliance checks against the drawing set", examples: ["Structured AI processes 120 electrical drawings and generates 47 findings across NEC compliance categories"] },
          { id: 3, label: "Engineer Review", detail: "Licensed engineer reviews automated findings, confirms valid issues, dismisses false positives", examples: [] },
          { id: 4, label: "Resolution", detail: "Design team resolves confirmed code violations and documents rationale for any variances", examples: [] },
        ]},
        { name: "Cross-Discipline Coordination", slug: "cross-discipline-coordination", description: "Ensuring consistency between MEP, structural, and architectural drawing sets", keyFields: ["Discipline pair", "Conflict type", "Drawing references", "Resolution status"], instruments: ["BIM coordination software", "Navisworks", "Structured AI Cross-Discipline module"], commonDefects: ["Structural penetration not shown on architectural plan", "Duct routing conflicts with structural beam", "Electrical panel location mismatched between single-line and floor plan", "Plumbing riser not coordinated with structural openings"], deploymentNotes: ["Cross-discipline errors are the most expensive to fix in construction — this is the highest-ROI check category"], processFlow: [
          { id: 1, label: "Overlay Check", detail: "Superimpose drawings from different disciplines to identify spatial conflicts", examples: [] },
          { id: 2, label: "Reference Verification", detail: "Verify that cross-references between discipline drawings are consistent", examples: ["Architectural reflected ceiling plan shows diffuser at grid B-4, but mechanical drawing shows it at B-5 — Structured AI flags the mismatch"] },
          { id: 3, label: "Coordination Meeting", detail: "Disciplines meet to resolve flagged conflicts and assign drawing revisions", examples: [] },
          { id: 4, label: "Verification", detail: "Confirm all coordination items are resolved in the next drawing revision", examples: [] },
        ]},
      ],
    },
    {
      id: "aec-domain",
      title: "AEC Domain",
      icon: "Building2",
      description: "Industry structure, client types, and pain points in AEC construction design engineering",
      data: {
        insights: [
          { name: "Engineering Firm Segmentation", points: ["MEP firms (Syska, GPD) have highest density of code-checkable content", "Structural firms need specialized steel/concrete detail checks", "Multi-discipline firms offer largest expansion potential but complex rollout", "Architecture firms are interested but lower immediate ROI — focus on code compliance and coordination"] },
          { name: "QA/QC Pain Points", points: ["Senior engineers spend 30-40% of time on drawing review — mostly catching repetitive errors", "Code compliance checking is manual, tedious, and error-prone", "Cross-discipline coordination errors account for 40% of construction RFIs", "Experienced QA engineers are retiring faster than juniors are trained", "Drawing review is the bottleneck in most project delivery timelines"] },
        ],
        categories: [
          { name: "By Firm Type", types: [
            { name: "MEP Engineering (50-500 engineers)", points: ["Examples: Syska Hennessy, GPD Group, WSP MEP division", "Typical contract: $100k-$200k annual", "Deployment: Start with 2D Drawing Checks on electrical, expand to mechanical/plumbing", "Key driver: NEC/ASHRAE compliance checking saves most time"] },
            { name: "Structural Engineering (20-200 engineers)", points: ["Examples: Auld & White, Thornton Tomasetti", "Typical contract: $60k-$120k annual", "Deployment: Standards enforcement and connection detail checks", "Key risk: False positives on standard details erode trust quickly"] },
            { name: "Multi-Discipline / Full-Service (100-2000 engineers)", points: ["Examples: AECOM, Arup, HDR", "Typical contract: $200k-$500k annual", "Deployment: Phased by discipline — MEP first, then structural, then architectural", "Key driver: Cross-discipline coordination is the killer feature"] },
            { name: "Architecture (20-500 staff)", points: ["Examples: SJB, Gensler, HOK", "Typical contract: $50k-$100k annual", "Deployment: Code compliance (IBC egress, accessibility) and coordination", "Key risk: Architects less accustomed to automated checking workflows"] },
          ]},
          { name: "By Geography", types: [
            { name: "United States", points: ["IBC, NEC, ASHRAE are primary codes", "State and city amendments add complexity (NYC vs LA vs Chicago)", "Largest market for Structured AI"] },
            { name: "Australia / New Zealand", points: ["NCC (National Construction Code) and AS/NZS standards", "SJB and other clients operate here", "Different code structure but similar QA/QC workflows"] },
          ]},
        ],
        stakeholders: [
          { id: "senior-engineer", name: "Senior Engineer", icon: "HardHat", oneLiner: "20+ years experience — performs or oversees drawing QA/QC reviews", role: "Reviews drawings for technical accuracy and code compliance. Often the QA bottleneck.", successCriteria: "Fewer repetitive catches, more time for engineering judgment", talkingPoints: ["Automates the tedious first-pass checks", "Catches things that slip through on busy weeks"], frictionPoints: ["May see tool as questioning their expertise", "Skeptical of AI accuracy in engineering context"] },
          { id: "junior-drafter", name: "Junior Drafter / Designer", icon: "PenTool", oneLiner: "1-5 years experience — produces drawings, receives QA redlines", role: "Creates drawings in CAD/Revit. Receives and incorporates review comments.", successCriteria: "Fewer redline cycles, faster turnaround, learning from automated feedback", talkingPoints: ["Self-check before submitting to QA saves revision cycles", "Automated feedback accelerates learning curve"], frictionPoints: ["May feel surveilled or judged by automation", "Needs clear UI to understand and act on findings"] },
          { id: "qa-lead", name: "QA/QC Lead", icon: "ShieldCheck", oneLiner: "Owns the firm's quality process — gatekeeper for drawing issuance", role: "Defines QA standards, manages review workflows, signs off on drawing packages.", successCriteria: "Consistent quality across all projects and teams, fewer post-issue errors", talkingPoints: ["Firm-wide consistency in checking standards", "Dashboard visibility into QA status across projects"], frictionPoints: ["Needs to trust the tool before delegating checks", "Concerned about liability if automated check misses something"] },
          { id: "cto", name: "CTO / Technology Director", icon: "Server", oneLiner: "Evaluates and deploys technology across the firm", role: "Manages IT infrastructure, evaluates new tools, oversees integrations.", successCriteria: "Clean integration with BIM 360/ACC, no security incidents, measurable ROI", talkingPoints: ["API-first architecture", "SOC 2 compliance and data security", "Integration with existing Autodesk ecosystem"], frictionPoints: ["Integration complexity with legacy systems", "Data residency and security requirements"] },
          { id: "project-manager", name: "Project Manager", icon: "ClipboardCheck", oneLiner: "Manages project delivery — cares about schedule and budget", role: "Coordinates disciplines, manages deadlines, controls project budget.", successCriteria: "Faster drawing review cycles, fewer construction RFIs", talkingPoints: ["40% reduction in QA review time means faster IFC dates", "Fewer coordination errors = fewer costly RFIs during construction"], frictionPoints: ["Does not want to slow down the process for tool adoption", "Needs to see schedule impact before advocating internally"] },
          { id: "principal", name: "Principal / Managing Director", icon: "TrendingUp", oneLiner: "Firm leadership — cares about profitability, reputation, and talent retention", role: "Sets firm strategy, approves technology investments, owns client relationships.", successCriteria: "Higher margins on projects, competitive differentiation, attract younger talent", talkingPoints: ["Reduce rework costs that eat into project margins", "Position firm as technology-forward for talent recruitment", "Competitive advantage in proposals and interviews"], frictionPoints: ["ROI must be proven before firm-wide commitment", "Cultural change required across the firm"] },
        ],
      },
    },
    {
      id: "success-questions",
      title: "Success Questions",
      icon: "HelpCircle",
      description: "5 question groups for AEC deployment conversations",
      data: [
        { id: "discovery", name: "Discovery & Scoping", icon: "Search", questions: ["How many engineers and drafters produce drawings across your offices?", "Which disciplines (MEP, structural, architectural) make up the majority of your drawing output?", "What does your current QA/QC review workflow look like — who reviews, how many passes?", "How long does a typical drawing set take from design completion to IFC issuance?", "What CAD/BIM tools are you standardized on (AutoCAD, Revit, MicroStation)?"] },
        { id: "pain-points", name: "Pain Points & Priorities", icon: "AlertTriangle", questions: ["Where do you see the most errors slipping through your current QA process?", "How much senior engineer time is spent on drawing review vs. design work?", "How often do coordination errors between disciplines cause RFIs during construction?", "What would it mean for your project margins if you could cut QA review time by 40%?", "Are you losing experienced QA engineers to retirement? How are you backfilling that knowledge?"] },
        { id: "technical-fit", name: "Technical Fit & Integration", icon: "Puzzle", questions: ["Are you on Autodesk BIM 360 or Autodesk Construction Cloud?", "Do your teams use Bluebeam for markup and review workflows?", "What are your data security and residency requirements?", "Do you have standardized CAD templates and layer naming conventions across the firm?", "How do you currently manage drawing transmittals and revision tracking?"] },
        { id: "commercial", name: "Commercial & Decision-Making", icon: "DollarSign", questions: ["What does your procurement process look like for new engineering tools?", "Who needs to sign off on a pilot? On a firm-wide deployment?", "What is your current technology budget cycle?", "Have you evaluated other QA/QC automation tools? What did you find?"] },
        { id: "deployment", name: "Deployment & Change Management", icon: "Rocket", questions: ["How have past technology rollouts gone at your firm — what worked, what didn't?", "Which office or team would be the best pilot group?", "Who are your internal champions for technology adoption?", "How do you handle change management with senior engineers who have established workflows?", "Would you prefer a phased rollout by discipline or by office location?"] },
      ],
    },
  ],
};

export const FALLBACK_CLIENT = null;

export const FALLBACK_INTAKE = {
  stats: { totalSignals: 0, unpushed: 0, totalItems: 0, totalCovered: 0, totalGaps: 0 },
  signals: [],
  patterns: [],
};

export const FALLBACK_INPUTS = {
  index: [] as Array<{ date: string; client: string; file: string; type: string; people: string; keyPoints: string }>,
  clients: [] as Array<{ slug: string; name: string; summary: string; inputCount: number }>,
};

export const FALLBACK_DEPLOYMENTS = {
  clients: [
    { slug: "syska_hennessy", name: "Syska Hennessy", method: "Phased rollout by discipline", phase: "Phase 2 — Cross-Discipline Expansion", adoption: 78, users: "28 engineers", contract: "$150,000 annual", monthsIn: 5, phases: [] },
    { slug: "gpd_group", name: "GPD Group", method: "Phased rollout by discipline", phase: "Phase 1 — MEP Foundation", adoption: 57, users: "15 MEP engineers", contract: "$110,000 annual", monthsIn: 2, phases: [] },
    { slug: "auld_white", name: "Auld & White", method: "Remote setup", phase: "Phase 1 — Contractor Drawing Review", adoption: 62, users: "8 PMs + 3 estimators", contract: "$65,000 annual", monthsIn: 3, phases: [] },
    { slug: "4creeks", name: "4Creeks", method: "Hybrid", phase: "Phase 1 — Onboarding", adoption: 33, users: "6 civil engineers", contract: "$75,000 annual", monthsIn: 1, phases: [] },
    { slug: "sjb", name: "SJB", method: "Remote setup (international)", phase: "Phase 0 — Setup", adoption: null, users: "0 active", contract: "$85,000 annual", monthsIn: 0, phases: [] },
  ],
  features: [
    { id: "2d-drawing-checks", name: "2D Drawing Checks", productStatus: "Live", liveCount: 4, inProgressCount: 0, totalClients: 5, clientStatuses: { syska_hennessy: "live", gpd_group: "live", auld_white: "live", "4creeks": "live", sjb: "planned" } },
    { id: "code-compliance", name: "Code Compliance", productStatus: "Live", liveCount: 3, inProgressCount: 1, totalClients: 5, clientStatuses: { syska_hennessy: "live", gpd_group: "in-progress", auld_white: "live", "4creeks": "in-progress", sjb: "planned" } },
    { id: "standards-enforcement", name: "Standards Enforcement", productStatus: "Live", liveCount: 2, inProgressCount: 2, totalClients: 5, clientStatuses: { syska_hennessy: "live", gpd_group: "live", auld_white: "in-progress", "4creeks": "in-progress", sjb: "planned" } },
    { id: "doc-gen", name: "Document Generation", productStatus: "Built", liveCount: 0, inProgressCount: 0, totalClients: 5, clientStatuses: { syska_hennessy: "planned", gpd_group: "not-deployed", auld_white: "planned", "4creeks": "not-deployed", sjb: "planned" } },
    { id: "3d-revit-qc", name: "3D Revit QC", productStatus: "Beta", liveCount: 0, inProgressCount: 1, totalClients: 5, clientStatuses: { syska_hennessy: "in-progress", gpd_group: "not-deployed", auld_white: "not-deployed", "4creeks": "not-deployed", sjb: "not-deployed" } },
    { id: "cross-discipline", name: "Cross-Discipline Review", productStatus: "Beta", liveCount: 0, inProgressCount: 2, totalClients: 5, clientStatuses: { syska_hennessy: "in-progress", gpd_group: "in-progress", auld_white: "planned", "4creeks": "not-deployed", sjb: "not-deployed" } },
    { id: "specs-sync", name: "Specs Sync", productStatus: "Planned", liveCount: 0, inProgressCount: 0, totalClients: 5, clientStatuses: { syska_hennessy: "planned", gpd_group: "not-deployed", auld_white: "not-deployed", "4creeks": "not-deployed", sjb: "not-deployed" } },
  ],
  priorityQueue: [
    { slug: "4creeks", name: "4Creeks", phase: "Phase 1 — Onboarding", health: "amber" as const, adoption: 33, contract: "$75,000 annual", score: 27, factors: [{ label: "Adoption 33% / target 60%", weight: 20 }, { label: "No interaction in 15d", weight: 5 }], actionItems: ["Drive adoption: 27% gap to target", "Schedule check-in — 15 days since last contact"] },
    { slug: "auld_white", name: "Auld & White", phase: "Phase 1 — Contractor Drawing Review", health: "green" as const, adoption: 62, contract: "$65,000 annual", score: 23, factors: [{ label: "Adoption 62% / target 75%", weight: 13 }, { label: "1 active risk(s)", weight: 10 }], actionItems: ["Drive adoption: 13% gap to target"] },
    { slug: "gpd_group", name: "GPD Group", phase: "Phase 1 — MEP Foundation", health: "green" as const, adoption: 57, contract: "$110,000 annual", score: 13, factors: [{ label: "Adoption 57% / target 70%", weight: 13 }], actionItems: ["Drive adoption: 13% gap to target"] },
    { slug: "syska_hennessy", name: "Syska Hennessy", phase: "Phase 2 — Cross-Discipline Expansion", health: "green" as const, adoption: 78, contract: "$150,000 annual", score: 17, factors: [{ label: "Adoption 78% / target 85%", weight: 7 }, { label: "1 active risk(s)", weight: 10 }], actionItems: ["Drive adoption: 7% gap to target"] },
    { slug: "sjb", name: "SJB", phase: "Phase 0 — Setup", health: "green" as const, adoption: null, contract: "$85,000 annual", score: 0, factors: [], actionItems: ["Continue Phase 0 — International Onboarding — on track"] },
  ],
  risks: [
    { risk: "Cross-discipline false positives", likelihood: "High", impact: "Medium", mitigation: "Tuning coordination rules with QA leads", status: "Active", clientSlug: "syska_hennessy", clientName: "Syska Hennessy" },
    { risk: "3D Revit QC not mature enough for production", likelihood: "Medium", impact: "Medium", mitigation: "Positioned as pilot, not production", status: "Active", clientSlug: "syska_hennessy", clientName: "Syska Hennessy" },
    { risk: "PM adoption resistance", likelihood: "Medium", impact: "Medium", mitigation: "Position as complement to Bluebeam", status: "Active", clientSlug: "auld_white", clientName: "Auld & White" },
    { risk: "Budget sensitivity — CEO watching ROI closely", likelihood: "Medium", impact: "High", mitigation: "Building RFI-prevention ROI case", status: "Active", clientSlug: "auld_white", clientName: "Auld & White" },
  ],
  actionPlans: [],
};
