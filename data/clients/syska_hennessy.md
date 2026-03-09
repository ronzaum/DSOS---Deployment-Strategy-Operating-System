# Syska Hennessy Group

> **SIMULATED DATA** — This client file contains fabricated deployment data for demonstration purposes. Company details are based on publicly available information; all deployment data, commercial terms, issues, interactions, and stakeholder details are fictional and created for the Structured AI DS-OS demo. Real company data sourced from syska.com, public press, and Bricks & Bytes podcast.

## Profile
- **Sector:** MEP Engineering — full-service mechanical, electrical, plumbing, ICT, commissioning, fire/life safety, sustainability
- **Size:** 650-700+ professionals across 20+ offices (18 US, plus Shanghai and Dubai)
- **Revenue:** Approaching $200M (Bricks & Bytes podcast); ranked #19 on CSE Magazine MEP Giants list
- **Founded:** 1928
- **HQ:** New York, NY
- **Ownership:** Private
- **Geography:** National US footprint. Pilot focused on NYC headquarters engineering teams
- **Notable:** ENR #1 data center designer. ENR NY Design Firm of the Year 2021. ENR West Design Firm of the Year 2025
- **Tech posture:** Highly innovative — operates Syska Innovations LLC (seed-stage AEC startup investing), founding member of AEC Angels (16 investments), internal "AI Power Bunch" innovation program
- **Source:** Origin story client. Brandon (CTO) built AI tools in-house at Syska before co-founding Structured AI
- **Initial contact:** Robert Ioanna, Executive Principal & CTO
- **Date created:** 2025-09-15

## Commercial
- **Pipeline stage:** Active
- **Contract status:** Active — Phase 2
- **Contract value:** $150,000 annual
- **Term:** 12 months (started 2025-10-01)
- **Months in:** 5
- **Renewal date:** 2026-10-01
- **Economic buyer:** Robert Ioanna, Executive Principal & CTO
- **Success criteria:** 60% adoption across pilot engineering teams within 6 months; measurable reduction in drawing review turnaround time; zero critical code violations missed in QA/QC-checked drawings
- **Expansion potential:** $450K+ if scaled across all US offices and expanded to 3D Revit QC + document generation

## Deployment State
- **Stage:** Active Deployment
- **Phase:** Phase 2 — Cross-Discipline Expansion
- **Features live:** 2D drawing checks (electrical plans), code compliance (NEC Article 250, NEC Article 430, ASHRAE ventilation), standards enforcement (firm-specific Syska drawing standards)
- **Features in Phase 2:** 2D drawing checks (mechanical plans), cross-discipline review (MEP coordination), 3D Revit QC (pilot with 2 project teams)
- **Features planned (Phase 3):** Document generation & report QA, Specs Sync, full cross-discipline deployment across all MEP trades
- **Users:** 28 engineers (22 active weekly), 4 QA leads (all active), 2 innovation program coordinators
- **Adoption:** 78% weekly active usage in pilot group. Target: 85%
- **Baseline improvement:** 42% reduction in drawing review turnaround (target: 50%)
- **Adoption by feature:**
  - 2D drawing checks (electrical): 88% (24/28 users)
  - Code compliance: 82% (23/28 users)
  - Standards enforcement: 71% (20/28 users)
  - Cross-discipline review: 45% (Phase 2, ramping — 10/22 active users trying it)

## Constraint Map

### User Map
| User Type | Count | Daily Reality | Language | Top Pain Point | Adoption Signal |
|-----------|-------|---------------|----------|----------------|-----------------|
| Senior Engineer | 8 | Reviews junior work, coordinates across disciplines, manages project QA standards. 2-3 drawing sets per day | "Show me what's wrong before it goes to the client" | Reviewing 100+ page drawing sets manually. Cross-discipline errors caught too late (at coordination meetings, not during QA) | 75% active. Value the code compliance checks most — saves 2 hours per drawing set |
| Junior Drafter / Designer | 14 | Produces drawings, applies firm standards, runs initial self-checks. 4-6 drawings per day | "Just tell me if I made a mistake so I can fix it before my lead sees it" | Spending 30 min per drawing on manual QA checklist. Missing firm-specific standards (symbol placement, title block formatting) | 82% active. Standards enforcement was the unlock — catches their mistakes before review |
| QA Lead | 4 | Final review before client submission. Responsible for zero-defect delivery. Reviews every drawing set | "I need to trust this before I sign off" | Manually checking every sheet against NEC, ASHRAE, and firm standards. One missed code violation = project liability | 100% active. Most demanding users — push for more checks and higher accuracy |
| Innovation Coordinator | 2 | Tracks AI Power Bunch program. Measures innovation adoption metrics. Reports to Robert Ioanna | "How many engineers are using it, and what's the ROI?" | Proving innovation program ROI to leadership. Need usage data and outcome metrics | 100% active. Track adoption dashboards. Help drive internal advocacy |

### Solutions Audit
**Previous tools:** Manual redline review (legacy), Bluebeam Revu for markup (still used alongside), internal Excel QA checklists (per project), Revit built-in checks (limited)
**Friction points:**
- 🔴 Manual QA checklist takes 30-45 min per drawing — engineers skip checks under deadline pressure
- 🔴 Cross-discipline errors only caught during weekly coordination meetings (too late in the cycle)
- 🟠 Bluebeam marks up problems but doesn't check against codes — engineer must know the code
- 🟠 No firm-wide standard enforcement — each project team develops its own conventions
- 🟢 Revit built-in checks exist but only catch geometric/model issues, not code compliance

### Product Match
| Need | Structured Capability | Fit | Priority |
|------|----------------------|-----|----------|
| Automated drawing review | 2D drawing checks | Strong | Delivered (Phase 1) |
| Code compliance checking | Code compliance (NEC, ASHRAE) | Strong | Delivered (Phase 1) |
| Firm-specific standard enforcement | Standards enforcement | Strong | Delivered (Phase 1) |
| Cross-discipline coordination | Cross-discipline review | Strong | Phase 2 (in progress) |
| 3D model QA/QC | 3D Revit QC | Partial (in development) | Phase 2 (pilot) |
| Document/report automation | Document generation | Gap (roadmap) | Phase 3 |
| Cross-document sync | Specs Sync | Gap (roadmap) | Phase 3 |

**Wedge use case:** 2D electrical drawing checks with NEC code compliance. Proved value in the first week by catching an unlabeled ground bar (NEC Article 250 violation) that had passed manual review — the exact type of error that fails inspections on-site.

## Deployment Plan

### Method: Phased rollout by discipline
**Rationale:** Large MEP firm with multiple disciplines. Start with electrical (Brandon's deep expertise, strongest product fit), prove value, then expand to mechanical, plumbing, and cross-discipline. Innovation program provides executive air cover for the pilot.

### Phase 1 — Electrical Foundation (Weeks 1-6) ✅ COMPLETE
- 2D drawing checks deployed for electrical plans
- Code compliance configured: NEC Article 250 (grounding/bonding), NEC Article 430 (motor circuits), ASHRAE 62.1 (ventilation rates)
- Standards enforcement: Syska drawing standards (symbol library, title block format, abbreviation conventions) indexed and learned
- 12 engineers onboarded (electrical team)
- Result: 42% reduction in drawing review turnaround. 3 code violations caught that passed manual review

### Phase 2 — Cross-Discipline Expansion (Weeks 7-14) — IN PROGRESS
- 2D drawing checks expanded to mechanical plans (HVAC layouts, ductwork)
- Cross-discipline review: MEP coordination checks (electrical vs mechanical vs plumbing interference detection)
- 3D Revit QC pilot: 2 project teams testing Revit model checks
- Expanded from 12 to 28 engineers (added mechanical team + additional electrical)
- Innovation program tracking adoption metrics and preparing internal case study

### Phase 3 — Full MEP + Document Automation (Weeks 15-20+) — PLANNED
- Document generation & report QA for project submittals
- Specs Sync across disciplines
- Expand to plumbing discipline
- Target: All NYC MEP engineering teams on platform
- Expansion business case for multi-office deployment

### Risk Register
| Risk | Likelihood | Impact | Mitigation | Status |
|------|-----------|--------|-----------|--------|
| Cross-discipline false positives | High | Medium | Tuning coordination rules with QA leads. Weekly false positive review sessions | Active |
| 3D Revit QC not mature enough for production | Medium | Medium | Positioned as pilot, not production. Clear expectations with users | Active |
| Champion dependency (Robert Ioanna) | Low | High | Building relationships with QA leads as secondary champions. Innovation coordinators also invested | Monitoring |
| Mechanical team slower adoption than electrical | Medium | Low | Mechanical checks less mature — managing expectations. Electrical success creates pull | Active |

## Issue Log

### ISSUE-001 | Cross-discipline false positives on MEP coordination checks
- **Status:** Open
- **Logged:** 2026-02-10
- **Source:** QA Lead feedback during weekly review
- **Category:** Feature gap / accuracy
- **Severity:** 🟠 Degrading
- **Affected users:** Senior engineers, QA leads
- **Description:** Cross-discipline coordination checks are flagging valid design choices as potential conflicts. Example: an electrical conduit routed above a mechanical duct is flagged as interference when both are within tolerance. False positive rate estimated at 25-30% for coordination checks.
- **Resolution:** In progress — working with product team to add tolerance parameters and firm-specific routing rules. QA leads reviewing flagged items weekly to build training data for the model
- **Cross-client scan:** No precedent (first cross-discipline deployment)

### ISSUE-002 | Standards enforcement not recognizing legacy Syska symbol variants
- **Status:** Resolved
- **Logged:** 2025-11-20
- **Source:** Junior drafters reporting false flags on valid drawings
- **Category:** Integration failure
- **Severity:** 🟠 Degrading
- **Affected users:** Junior drafters
- **Description:** Syska has used two generations of their symbol library. The standards enforcement engine was trained on the current standard but older projects use legacy symbols. Junior drafters working on renovation/retrofit projects (which reference legacy drawings) were getting flagged for using "incorrect" symbols that are actually valid legacy variants.
- **Resolution date:** 2025-12-05
- **Root cause:** Standards enforcement indexed the current symbol library only. Legacy variants not included in the training set
- **Resolution:** Indexed both current and legacy symbol libraries. Added "legacy project" flag that accepts legacy variants without flagging. Created a "suggested update" note instead of a failure flag for legacy symbols
- **Prevention:** During onboarding, ask clients about symbol library versions and legacy standards. Index ALL variants, not just current
- **Playbook update:** Yes — contributed "Index all standard versions" pattern

### ISSUE-003 | Initial onboarding friction — engineers treating AI checks as mandatory vs advisory
- **Status:** Resolved
- **Logged:** 2025-10-15
- **Source:** DS observation during first 2 weeks
- **Category:** Adoption blocker
- **Severity:** 🟠 Degrading
- **Affected users:** All engineers
- **Description:** Engineers assumed AI check results were mandatory pass/fail gates. When the system flagged items they believed were correct, they lost trust in the tool rather than treating flags as advisory items to review. Senior engineers in particular pushed back: "The AI is wrong, I've been doing this for 20 years."
- **Resolution date:** 2025-10-28
- **Root cause:** Messaging during onboarding positioned the tool as "checking your work" rather than "helping you catch what everyone misses." Engineers heard "replacement" instead of "assistant"
- **Resolution:** Reframed onboarding messaging: "This catches the things that slip through at 2 AM, not the things you already know." Added "Dismiss" button to every issue card (visible in product UI). Positioned dismissals as training data: "When you dismiss, the AI learns your judgment." Trust rebuilt within 2 weeks
- **Prevention:** Onboarding script updated: lead with the "2 AM grunt work" framing. Never position as checking engineer competence. Always include dismiss/feedback mechanism
- **Playbook update:** Yes — contributed "Framing AI as assistant, not auditor" pattern

## Interaction History
| Date | Source | Summary |
|------|--------|---------|
| 2025-09-15 | Origin | Client file created. Brandon's in-house AI tools at Syska became the foundation for Structured AI. Robert Ioanna (CTO) agreed to be first external deployment |
| 2025-09-25 | Call | Kick-off call with Robert Ioanna and 2 QA leads. Defined pilot scope: electrical drawings, NEC compliance, Syska standards. Robert: "If this works for our electrical team, I want it everywhere" |
| 2025-10-01 | Milestone | Contract signed. $150K annual. 12-month term. Robert confirmed as exec sponsor and innovation program champion |
| 2025-10-15 | Log_Issue | ISSUE-003 logged: engineers treating AI as mandatory gate. Severity: degrading |
| 2025-10-28 | Resolve | ISSUE-003 resolved. Onboarding reframed. Trust rebuilt. Playbook updated with "Framing AI as assistant" pattern |
| 2025-11-10 | Call | Week 6 check-in. 12 engineers active. First code violation caught that passed manual review (unlabeled ground bar, NEC 250). Robert: "That alone pays for itself" |
| 2025-11-20 | Log_Issue | ISSUE-002 logged: legacy symbol variants not recognized. Severity: degrading |
| 2025-12-05 | Resolve | ISSUE-002 resolved. Legacy + current symbol libraries indexed. Playbook updated with "Index all standard versions" pattern |
| 2025-12-15 | Milestone | Phase 1 complete. 42% reduction in drawing review turnaround. 3 code violations caught that passed manual review |
| 2026-01-10 | Call | Phase 2 kick-off. Expanded to mechanical team (16 additional engineers). Cross-discipline review piloting. Robert shared results with Syska Innovations — exploring investment angle |
| 2026-02-10 | Log_Issue | ISSUE-001 logged: cross-discipline false positives. Severity: degrading. Working with product team on tolerance tuning |
| 2026-02-20 | Feature request | Robert Ioanna requested 3D Revit QC pilot for 2 active projects. "If you can catch coordination issues in the model before we print drawings, that's the real game changer" |
| 2026-03-01 | Status review | 78% adoption (28 users), 42% turnaround improvement. Phase 2 on track. 3D Revit QC pilot starting with 2 project teams. Cross-discipline false positive rate being addressed |

## Stakeholder Map
| Name | Role | Priority | Communication Style | Trust Level | Notes |
|------|------|----------|-------------------|-------------|-------|
| Robert Ioanna, PE, LEED AP | Executive Principal, CTO & Board Member | Primary — exec sponsor & champion | Vision-driven, innovation-minded, wants to see the big picture and ROI data. Leads AI Power Bunch | Very High | Gave public testimonial for Structured AI. Leads Syska Innovations (AEC startup investing). His backing is why this deployment exists. Quote: "Top 1% of professionals I've worked with" |
| David Kim | Director of QA, NYC Office | Secondary — operational lead | Detail-oriented, skeptical until shown proof, wants every check to be accurate | High | Initially skeptical. Converted after the ground bar catch. Now the most demanding user — pushes for more checks and higher accuracy. "If I'm going to trust this, it needs to be right 95% of the time" |
| Maria Santos | Senior Electrical Engineer | Champion — power user | Pragmatic, gives direct feedback, tests edge cases proactively | High | First engineer to adopt. Runs the tool on every drawing before her own review. Sends detailed bug reports and feature requests. "This is what Bluebeam should have built 10 years ago" |
| James Park | Innovation Program Coordinator | Enabler — internal advocacy | Data-driven, tracks metrics, creates internal case studies | Medium-High | Reports adoption metrics to Robert. Building the internal ROI case for multi-office expansion. Helpful for getting time on engineering team calendars |

## Playbook Contributions
- 2025-10-28 | "Framing AI as assistant, not auditor" pattern added to resolution_patterns.md. Confidence: High (strong signal — trust recovery within 2 weeks)
- 2025-12-05 | "Index all standard versions" pattern added to deployment_playbook.md. Confidence: Medium (single instance, clear causal chain)
- 2025-12-15 | "Start with the discipline where product is strongest" pattern added to deployment_playbook.md. Confidence: Medium (single instance — electrical first because Brandon built it there)
- 2026-02-10 | "Cross-discipline checks need tolerance tuning per firm" observation logged. Not yet a pattern — needs resolution first

## Champions
| Name | Role | Adoption Driver | Internal Influence | Key Quote |
|------|------|----------------|-------------------|-----------|
| Maria Santos | Senior Electrical Engineer | Uses tool on every drawing. Sends detailed feedback. Tests edge cases. Advocates to peers | High — respected by junior and senior engineers | "This is what Bluebeam should have built 10 years ago" |
| David Kim | Director of QA | Demands accuracy. Pushes for more checks. Validates results against his own review | Very High — QA approval is required for all submittals | "If I'm going to trust this, it needs to be right 95% of the time" |
| Robert Ioanna | CTO | Executive air cover. Innovation program champion. Exploring investment angle | Very High — CTO and board member | "If this works for our electrical team, I want it everywhere" |
