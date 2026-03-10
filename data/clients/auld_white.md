# Auld & White Constructors

> **SIMULATED DATA** — This client file contains fabricated deployment data for demonstration purposes. Company details are based on publicly available information; all deployment data, commercial terms, issues, interactions, and stakeholder details are fictional and created for the Structured AI DS-OS demo. Real company data sourced from auld-white.com and public press.

## Profile
- **Sector:** General Contractor — commercial, healthcare, and public construction
- **Size:** 170+ employees
- **Founded:** 1987
- **HQ:** Jacksonville, FL
- **Experience:** Nearly 40 years in business
- **Client retention:** 75%+ of projects from repeat clients in last 5 years
- **Ownership:** Private
- **Geography:** Southeast US (primarily Northeast Florida)
- **Notable projects:** Baptist Primary Care Beachwalk (12,000 sq ft medical facility), significant healthcare and public sector portfolio
- **Tech posture:** Traditional general contractor profile. No specific public signals of early tech adoption. Adoption of Structured AI is notable — validates the product works for contractors, not just design firms
- **Source:** Inbound via YC network referral
- **Initial contact:** Billy-Dale Tyson, VP Strategic Accounts
- **Date created:** 2025-11-20

## Commercial
- **Pipeline stage:** Active
- **Contract status:** Active — Phase 1
- **Contract value:** $65,000 annual
- **Term:** 12 months (started 2025-12-15)
- **Months in:** 3
- **Renewal date:** 2026-12-15
- **Economic buyer:** Nathaniel T. Marty, CEO
- **Success criteria:** 30% review time reduction; catch issues pre-RFI; zero missed criticals
- **Expansion potential:** $120K if expanded to estimating integration and multi-project deployment across all active jobs

## Deployment State
- **Stage:** Active Deployment
- **Phase:** Phase 1 — Contractor Drawing Review
- **Features live:** 2 features — 2D checks (received drawings), code compliance
- **Features in Phase 1 (remaining):** Standards enforcement (AWC internal review standards), cross-referencing (spec vs drawing consistency)
- **Features planned (Phase 2):** Document generation (RFI drafting assistance), cross-discipline review (coordinating received MEP + structural + architectural sets)
- **Users:** 8 project managers (5 active weekly), 3 estimators (2 active), 2 QA reviewers (both active)
- **Adoption:** 62% weekly active usage. Target: 75%
- **Baseline improvement:** 28% reduction in drawing review time (target: 30%)
- **Adoption by feature:**
  - 2D drawing checks: 69% (9/13 users)
  - Code compliance: 54% (7/13 users)

## Constraint Map

### User Map
| User Type | Count | Daily Reality | Language | Top Pain Point | Adoption Signal |
|-----------|-------|---------------|----------|----------------|-----------------|
| Project Manager | 8 | Reviews drawings received from architects/engineers before construction. Manages subcontractors. Attends coordination meetings. 1-2 drawing sets per week | "I need to know if these drawings are buildable before we price them" | Reviewing 50-100 page drawing sets they didn't produce. Looking for errors that will cause RFIs, change orders, and delays | 63% active. Understand the value but adoption uneven — some PMs are hands-on, others delegate to QA |
| Estimator | 3 | Prices projects from drawing sets. Needs accurate drawings to produce accurate bids. Reviews drawings for scope gaps | "If the drawings are wrong, my estimate is wrong, and we lose money" | Bidding on drawings with hidden errors. A missed coordination issue becomes a change order that eats the margin | 67% active. Use it during bid review to flag scope risks before pricing |
| QA Reviewer | 2 | Dedicated drawing review before construction kickoff. Produces review comments for design team. Manages RFI log | "Every issue I catch here is an RFI I don't have to write later" | Manual markup of received drawings. Cross-referencing specs against plans. Tracking which comments were addressed in resubmittals | 100% active. Power users — this is their entire job. Most engaged with the product |

### Solutions Audit
**Previous tools:** Bluebeam Revu for markup (primary), printed drawings with hand markup (still used on-site), Excel RFI trackers, PlanGrid for field coordination
**Friction points:**
- 🔴 Reviewing drawings they didn't create — no context on design intent, must infer from the documents alone
- 🔴 No automated code checking — QA reviewers must know building codes from memory or look them up manually
- 🟠 RFI tracking disconnected from drawing review — review comments in Bluebeam, RFIs in Excel, no linkage
- 🟢 PlanGrid handles field coordination well but doesn't do pre-construction QA

### Product Match
| Need | Structured Capability | Fit | Priority |
|------|----------------------|-----|----------|
| Automated drawing review (received docs) | 2D drawing checks | Strong | Delivered (Phase 1) |
| Code compliance checking | Code compliance (IBC, NEC basics) | Strong | Delivered (Phase 1) |
| Internal review standards | Standards enforcement | Partial | Phase 1 (in progress) |
| Spec-to-drawing cross-reference | Cross-referencing | Partial | Phase 1 (in progress) |
| RFI drafting from review findings | Document generation | Gap (roadmap) | Phase 2 |
| Cross-discipline coordination | Cross-discipline review | Strong | Phase 2 |

**Wedge use case:** 2D drawing review on received documents. Contractors review drawings they didn't produce — they need to catch errors before they build them. First deployment caught 4 egress code violations (IBC) in a healthcare project drawing set that would have generated RFIs worth 2-3 weeks of delay.

## Deployment Plan

### Method: Remote setup
**Rationale:** Smaller user base, straightforward use case (reviewing received drawings, not producing them), budget-conscious general contractor. Tech-savvy QA team can handle remote onboarding. Weekly video call cadence.

### Phase 1 — Contractor Drawing Review (Weeks 1-6) — IN PROGRESS
- 2D drawing checks configured for contractor review workflow (received documents, not authored)
- Code compliance: IBC egress requirements, NEC electrical basics (contractor-relevant subset)
- 8 PMs + 3 estimators + 2 QA reviewers onboarded
- Standards enforcement configuration in progress (AWC internal review checklist)
- Result so far: 28% reduction in review time. 4 egress violations caught on healthcare project

### Phase 2 — Expanded Review + RFI Integration (Weeks 7-12) — PLANNED
- Cross-discipline review (coordinating received MEP + structural + architectural sets)
- Document generation: RFI drafting from review findings
- Spec-to-drawing cross-referencing
- Target: All active projects flowing through platform

### Risk Register
| Date Logged | Risk | Likelihood | Impact | Mitigation | Status |
|-------------|------|-----------|--------|-----------|--------|
| 2025-12-10 | PM adoption resistance (prefer Bluebeam workflow) | Medium | Medium | Position as complement to Bluebeam, not replacement. Code checks are additive | Active |
| 2025-12-10 | Limited code coverage for contractor needs (IBC vs NEC focus) | Medium | Low | Contractor needs are narrower — egress, fire safety, accessibility are the priorities | Monitoring |
| 2025-12-15 | Remote deployment misses workflow nuances | Low | Medium | QA reviewers are tech-savvy and provide detailed feedback. Weekly video calls | Monitoring |
| 2025-12-20 | Budget sensitivity — CEO watching ROI closely | Medium | High | Building RFI-prevention ROI case: each RFI avoided = $2-5K saved. Track and report | Active |
| 2026-02-28 | Adoption for QA/QA checking is dropping keep an eye on Electrical team | Medium | Low | To be determined | Active |

### Action Plan — 2026-03-10T10:34 | Status: Open | Deadline: 2026-03-17
## Action Plan — auld_white | QA/QC Adoption Drop (Electrical Team)

---

### 1. Recommended Response

Schedule a focused check-in with the Electrical team lead this week to diagnose the drop — distinguish between false positive fatigue, workflow friction, or competence-threat resistance before intervening. Do not wait for adoption metrics to worsen further; the Electrical team is the canary here and early intervention is cheaper than recovery. Run a quick audit of their dismissed items and flag rate to identify which pattern is driving disengagement.

---

### 2. Matched Resolution Pattern

**Primary match: False Positive Fatigue** *(Syska Hennessy ISSUE-001 + GPD Group ISSUE-001)*
Electrical engineers are a high-confidence match for this pattern — deep code knowledge means they'll quickly lose trust if the tool flags noise. Check whether their false positive rate is approaching or above the 20–25% threshold. If so, initiate weekly false positive review sessions with their QA lead and use dismissed items as training data to drive toward <10%.

**Secondary match: Engineers Resist AI Review** *(Syska Hennessy ISSUE-003)*
If the team has senior engineers (10+ years), reframe the tool from "checking your work" to "catching what slips through at 2 AM." Ensure the Dismiss button is visible and reinforce that dismissals train the AI to their judgment — this recovers trust within ~2 weeks per prior resolution.

---

### 3. Draft Comms

**Subject: Quick check-in — QA tool usage on Electrical**

Hi [Electrical Team Lead / PM name],

I wanted to connect briefly this week. We've noticed QA/QC tool usage has dipped on the Electrical side and want to get ahead of it before it becomes a habit.

A 15-minute call would help us understand what's getting in the way — whether it's the types of flags coming through, workflow fit, or something else entirely. No agenda beyond listening and making sure the tool is actually working for your team, not against them.

**Suggested call agenda (15 min):**
1. How has the tool fit into day-to-day review? What's friction-y? *(5 min)*

## Issue Log

### ISSUE-001 | Code compliance checks too design-focused for contractor workflow
- **Status:** Resolved
- **Logged:** 2026-01-10
- **Source:** QA reviewer feedback
- **Category:** Feature gap / configuration
- **Severity:** 🟠 Degrading
- **Affected users:** QA reviewers, project managers
- **Description:** Initial code compliance checks were configured for design engineers (checking if the design meets code). Contractors need a different perspective: "Will this pass inspection as built?" The checks were flagging design choices that are technically valid but unusual, rather than focusing on inspection-failure risks.
- **Resolution date:** 2026-01-25
- **Root cause:** Default check configuration optimized for design firms (Syska profile). Contractor review workflow is fundamentally different — they're checking someone else's work, not their own
- **Resolution:** Created "contractor review" check profile that focuses on inspection-failure risks: egress compliance, fire-rated assembly marking, accessibility, electrical panel clearances. Removed design-optimization checks that aren't relevant to contractors
- **Prevention:** Ask client during onboarding: "Are you reviewing your own work or someone else's?" Configure check profiles accordingly
- **Playbook update:** Yes — contributed "Contractor vs designer check profiles" pattern

### ISSUE-002 | Estimators want scope-gap detection, not just code compliance
- **Status:** Open
- **Logged:** 2026-02-15
- **Source:** Feature request from estimating team
- **Category:** Feature gap
- **Severity:** 🟢 Minor (not blocking, enhancement request)
- **Affected users:** Estimators
- **Description:** Estimators use the drawing review tool but want it to flag scope gaps (missing details that will require assumptions in the bid), not just code violations. Example: "This drawing shows an HVAC unit but doesn't specify the model — I need to assume, and assumptions cost money."
- **Resolution:** Logged as feature request with product team. Scope-gap detection is adjacent to cross-referencing (spec vs drawing) planned for Phase 1 completion

## Interaction History
| Date | Source | Summary |
|------|--------|---------|
| 2025-11-20 | BD referral | Client file created. Inbound via YC network. Billy-Dale Tyson (VP Strategic Accounts) interested in AI-powered drawing review for bid package evaluation |
| 2025-12-01 | Call | Discovery call with Billy-Dale and Jared Vincent (Dir. Estimating). Key insight: contractors review drawings they didn't create. Different workflow from design firms. Jared: "If the drawings are wrong, my estimate is wrong" |
| 2025-12-15 | Milestone | Contract signed. $65K annual. 12-month term. Nathaniel Marty (CEO) approved. Budget-conscious — clear ROI expectations |
| 2026-01-05 | Call | Week 3 check-in. QA reviewers active and engaged. PMs slower to adopt — still using Bluebeam for most review. Estimators interested but want scope-gap features |
| 2026-01-10 | Log_Issue | ISSUE-001 logged: code checks too design-focused. Severity: degrading |
| 2026-01-25 | Resolve | ISSUE-001 resolved. Contractor review profile created. Playbook updated with "Contractor vs designer check profiles" pattern |
| 2026-02-15 | Feature request | Estimating team requested scope-gap detection. Logged as enhancement. Adjacent to spec-vs-drawing cross-referencing on roadmap |
| 2026-03-01 | Status review | 62% adoption, 28% review time reduction. QA reviewers are power users (100% active). PM adoption needs work — planning "lunch and learn" sessions |

## Stakeholder Map
| Name | Role | Priority | Communication Style | Trust Level | Notes |
|------|------|----------|-------------------|-------------|-------|
| Nathaniel T. Marty | CEO | Executive — budget authority | ROI-focused, wants hard numbers, asks "what did it save us this month?" | Medium | Approved the deal but watching closely. Needs quarterly ROI reports to justify renewal |
| Billy-Dale Tyson | VP Strategic Accounts | Primary — deal sponsor | Relationship-oriented, sees the strategic value, patient with adoption ramp | High | Brought the deal in. Advocates internally. Understands this is a long-term play |
| Jared Vincent | Dir. Estimating | Secondary — expansion champion | Numbers-driven, wants the tool to make bids more accurate | Medium | Engaged but wants scope-gap features before full adoption. Key to expansion case |
| Rachel Torres | Senior QA Reviewer | Champion — power user | Detail-oriented, proactive feedback, tests every feature thoroughly | High | Uses the tool on every drawing set. Provides the most actionable feedback. "Every issue I catch here is an RFI I don't have to write later" |

## Playbook Contributions
- 2026-01-25 | "Contractor vs designer check profiles" pattern added to deployment_playbook.md. Confidence: High (clear signal — contractor workflow is fundamentally different from design firm workflow)
- 2026-01-25 | "Ask during onboarding: reviewing own work or someone else's?" added to onboarding checklist. Confidence: High

## Champions
| Name | Role | Adoption Driver | Internal Influence | Key Quote |
|------|------|----------------|-------------------|-----------|
| Rachel Torres | Senior QA Reviewer | Uses tool on every drawing set. Provides detailed feedback. Tracks RFIs prevented | High — QA sign-off required before construction | "Every issue I catch here is an RFI I don't have to write later" |
| Billy-Dale Tyson | VP Strategic Accounts | Internal advocate. Connects tool value to strategic accounts and repeat client retention | High — reports to CEO, manages key client relationships | "If we catch errors before we build, we keep our clients happy and our margins intact" |
