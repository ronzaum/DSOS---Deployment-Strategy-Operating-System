# Client Presentation: Auld & White Constructors
# Asset Type: Client Presentation
# Last Updated: 2026-03-08

---

## Presentation Metadata
- **Client:** Auld & White Constructors
- **Client type:** General Contractor
- **Deployment phase:** Phase 1 — Contractor Drawing Review
- **Contract value:** $65,000 annual
- **Relationship depth:** Active Phase 1 — first general contractor client, validates product for non-design firms

---

## Sales-Facing Presentation

### Title Slide
**Structured × Auld & White Constructors**
*AI-Powered QA/QC for General Contractors Reviewing Received Drawings*

### Slide Content

#### 1. Client Profile
- Founded 1987. 170+ employees. Jacksonville, FL (Southeast US)
- Nearly 40 years in commercial, healthcare, and public construction
- 75%+ of projects from repeat clients in the last 5 years
- Notable projects: Baptist Primary Care Beachwalk (12,000 sq ft medical facility), significant healthcare and public sector portfolio

#### 2. The Challenge
- Project managers reviewing 50-100 page drawing sets they didn't produce — no context on design intent
- QA reviewers manually checking received drawings against building codes from memory or manual lookup
- Every error missed becomes an RFI, a change order, or a construction delay
- No automated code checking — review quality depends entirely on individual experience

#### 3. What Structured Delivers
- 2D drawing checks: automated review of received drawings from design teams (contractor workflow)
- Code compliance: IBC egress requirements, NEC electrical basics — contractor-relevant subset
- Contractor review profile: checks focused on inspection-failure risks, not design optimization
- Standards enforcement: AWC internal review checklist (in progress)
- Spec-to-drawing cross-referencing (Phase 1, in progress)

#### 4. Results (Month 3)
- **62% weekly adoption** across project managers, estimators, and QA reviewers
- **28% reduction** in drawing review turnaround time
- **4 egress code violations caught** (IBC) on a healthcare project that would have generated RFIs worth 2-3 weeks of delay
- QA reviewers at 100% adoption — power users who run every drawing set through the tool

#### 5. What's Next
- Phase 1 completion: standards enforcement (AWC checklist), spec-to-drawing cross-referencing
- Phase 2: cross-discipline review (coordinating received MEP + structural + architectural sets), RFI drafting from review findings
- Expansion potential: $120K+ if expanded to estimating integration and multi-project deployment across all active jobs

---

## Internal Spec Presentation

### Title Slide
**Auld & White — Deployment Status Report**
*Phase 1 Active | Month 3*

### Slide Content

#### 1. Deployment State
| Metric | Value | Target | Status |
|--------|-------|--------|--------|
| User adoption | 62% | 75% | 🟡 Ramping |
| Review turnaround improvement | 28% | 30% | 🟡 On track |
| QA reviewer adoption | 100% | 100% | 🟢 Met |
| Code violations caught | 4 (IBC egress) | 2+/quarter | 🟢 Met |
| PM adoption | 63% | 75% | 🟡 Needs push |

#### 2. Feature Adoption Breakdown
- 2D drawing checks (received docs): 69% (9/13 users)
- Code compliance (IBC, NEC basics): 54% (7/13 users)
- Standards enforcement: In progress (not yet live)
- Spec-to-drawing cross-referencing: In progress (not yet live)

#### 3. Open Issues
- ISSUE-001: Code checks too design-focused for contractor workflow. Status: Resolved (2026-01-25). Created contractor review profile
- ISSUE-002: Estimators want scope-gap detection, not just code compliance. Status: Open — feature request logged with product team

#### 4. Stakeholder Status
- Nathaniel T. Marty (CEO): Medium trust. Budget authority — watching ROI closely. Wants hard numbers monthly
- Billy-Dale Tyson (VP Strategic Accounts): High trust. Deal sponsor. Advocates internally for the strategic value
- Jared Vincent (Dir. Estimating): Medium trust. Engaged but wants scope-gap features before full adoption
- Rachel Torres (Senior QA Reviewer): Champion. Uses tool on every drawing set. Provides the most actionable feedback

#### 5. Risks & Actions
- PM adoption uneven (63%) — some PMs are hands-on, others delegate to QA. Planning lunch-and-learn sessions
- CEO watching ROI closely — building RFI-prevention ROI case: each RFI avoided = $2-5K saved
- Estimator engagement depends on scope-gap detection (adjacent to cross-referencing feature)
- Remote deployment working well — QA reviewers are tech-savvy and provide detailed feedback

---

## Deployment Guide Presentation

### Title Slide
**Auld & White — Deployment Playbook**
*Lessons Learned & Expansion Plan*

### Slide Content

#### 1. What Worked
- Contractor review profile — checks focused on inspection-failure risks (egress, fire-rated assembly, accessibility, panel clearances) vs design optimization
- QA reviewers as power users — 100% adoption, provide the most engaged and detailed feedback
- Healthcare project as proof point — 4 egress violations caught on a real project, quantifiable RFI savings
- Remote deployment viable for smaller, tech-savvy QA teams with weekly video call cadence

#### 2. What Didn't Work (Initially)
- Default code checks configured for design engineers (Syska profile) — flagged design choices rather than inspection-failure risks
- Single check profile applied to contractors and designers — fundamentally different workflows
- PM adoption slower than QA reviewers — Bluebeam workflow entrenched, need to position as complement not replacement

#### 3. Playbook Patterns Contributed
- "Contractor vs designer check profiles" — High confidence (contractor workflow is fundamentally different from design firm workflow)
- "Ask during onboarding: reviewing own work or someone else's?" — High confidence (determines check profile configuration)

#### 4. Expansion Roadmap
- Phase 1 (current): complete standards enforcement, spec-to-drawing cross-referencing
- Phase 2 (planned): cross-discipline review, RFI drafting, all active projects flowing through platform
- Revenue target: $65K → $120K+ at full deployment across all active jobs and estimating integration
