# Resolution Patterns
# Structured AI — DS-OS
# Last Updated: 2026-03-08

Proven solutions to recurring issue types across AEC deployments. Every resolved issue feeds back here.

---

## Adoption Blockers

### Engineers Resist AI Review — "I've been doing this for 20 years"
- **Type:** Do
- **Source:** Syska Hennessy ISSUE-003 | 2025-10-28
- **Category:** Adoption blocker
- **Root cause:** Senior engineers interpret AI QA/QC as a challenge to their competence. "Checking my work" framing triggers defensive response. 20+ year veterans don't want a machine telling them they're wrong
- **Resolution that works:** Reframe from "checking your work" to "catching what slips through at 2 AM." Add "Dismiss" button to every issue card. Position dismissals as training data: "When you dismiss, the AI learns your judgment." Lead onboarding with the story of the unlabeled ground bar — a simple error that passed manual review and would have failed inspection
- **Resolution that failed:** Positioning as accuracy improvement over manual review (implies manual review is inadequate — engineers take it personally)
- **Conditions:** Any deployment with experienced engineers (10+ years). Especially MEP firms where engineers have deep code knowledge
- **Confidence:** High (Syska: trust recovered within 2 weeks of reframing)
- **Prevention:** Onboarding script updated: lead with "2 AM grunt work" framing. Never position as checking engineer competence

### False Positive Fatigue
- **Type:** Don't
- **Source:** Syska Hennessy ISSUE-001 (cross-discipline) + GPD Group ISSUE-001 (standards) | 2026-02-12
- **Category:** Adoption blocker
- **Root cause:** When the tool flags too many false positives, engineers stop trusting it and stop checking results. Threshold appears to be ~20-25% false positive rate — above that, engineers ignore the tool
- **Resolution that works:** Weekly false positive review sessions with QA leads. Use dismissed items as training data. For standards enforcement: build discipline-specific profiles. For cross-discipline: add tolerance parameters. Target: <10% false positive rate
- **Resolution that failed:** N/A — ongoing resolution across multiple clients
- **Conditions:** Any deployment where check accuracy isn't sufficient. More likely with newer check types (cross-discipline, non-MEP codes)
- **Confidence:** Medium (multiple instances, clear signal, resolution in progress)
- **Prevention:** Set accuracy expectations during onboarding. Start with most mature checks (MEP electrical). Expand to less mature checks only after trust is established

### "We've Always Done It This Way"
- **Type:** Do
- **Source:** Auld & White (PM adoption resistance) | 2026-01-05
- **Category:** Adoption blocker
- **Root cause:** Established professionals have optimized their workflow over years. Any new tool disrupts muscle memory. Project managers at AWC had a 15-year Bluebeam workflow. Adding a new tool felt like overhead, not savings
- **Resolution that works:** Position as complement, not replacement. "Run this alongside Bluebeam. It catches the code stuff — you do the judgment stuff." Don't ask them to change their workflow; add value to it. Let the power users (QA reviewers) demonstrate value, then PMs see the output and pull
- **Conditions:** Any deployment with experienced professionals who have established tools. More common in contractor firms than design firms
- **Confidence:** Medium (single instance, clear pattern)
- **Prevention:** During onboarding, ask: "What tools do you use today? What's your review workflow?" Position as additive from day one

---

## Integration Failures

### Standards Enforcement — Legacy Symbol Variants Not Recognized
- **Type:** Do
- **Source:** Syska Hennessy ISSUE-002 | 2025-12-05
- **Category:** Integration failure
- **Root cause:** Standards enforcement trained on current symbol library only. Firms have multiple generations of standards. Legacy projects use legacy symbols — flagged as errors
- **Resolution that works:** Index ALL symbol library versions (current + legacy). Add "legacy project" flag. Differentiate between "error" (wrong per current standard) and "legacy variant" (valid for the project's era). Display as "suggested update" instead of failure
- **Conditions:** Any firm with 10+ years of history and legacy projects (renovation, retrofit, adaptive reuse)
- **Confidence:** High (Syska: false positives eliminated after indexing both libraries)
- **Prevention:** During onboarding, ask: "How many versions of your standards have you had? Do you work on legacy projects?" Index all variants

### Discipline-Specific Conventions Flagged as Errors
- **Type:** Do
- **Source:** GPD Group ISSUE-001 | 2026-02-12
- **Category:** Integration failure
- **Root cause:** Single standards profile applied across all disciplines. Multi-disciplinary firms have discipline-specific conventions (layer naming, abbreviations, title block fields) within their company-wide standard
- **Resolution that works:** Build discipline-specific standards profiles that inherit from company-wide base but override discipline-specific conventions. MEP standards, structural standards, civil standards, architecture standards — each a child of the parent company standard
- **Conditions:** Any multi-disciplinary firm (2+ disciplines under one roof)
- **Confidence:** High (GPD: discipline-specific profiles eliminated false positives)
- **Prevention:** Ask during onboarding: "Does each discipline have its own standards within the company standard?"

### Code Checks Too Design-Focused for Contractor Workflow
- **Type:** Don't
- **Source:** Auld & White ISSUE-001 | 2026-01-25
- **Category:** Integration failure
- **Root cause:** Default check configuration optimized for design firms. Contractor review workflow is fundamentally different — reviewing someone else's work, not their own. Design-focused checks flag unusual design choices that are technically valid
- **Resolution that works:** "Contractor review" check profile focused on inspection-failure risks: egress compliance, fire-rated assembly marking, accessibility, electrical panel clearances. Remove design-optimization checks (symbol placement, design consistency) that aren't relevant to contractors
- **Conditions:** Any general contractor client
- **Confidence:** High (Auld & White: adoption improved after contractor profile created)
- **Prevention:** Ask during onboarding: "Are you reviewing your own work or someone else's?"

---

## Commercial Risks

### Jurisdictional Code Variation Too Complex
- **Type:** Don't
- **Source:** 4Creeks ISSUE-001 | 2026-03-01
- **Category:** Commercial risk / coverage gap
- **Root cause:** US building codes vary by jurisdiction. California alone has hundreds of local code amendments. State-level code compliance is necessary but insufficient — engineers still manually check local codes after running AI checks
- **Resolution that works:** TBD — scoping jurisdictional code database starting with client's top 10 jurisdictions by project volume. Interim: engineers flag municipality-specific items manually
- **Conditions:** Any client that works across multiple jurisdictions within a state (especially California, New York, Texas)
- **Confidence:** Low (single instance, no resolution yet)
- **Prevention:** During onboarding, ask: "How many jurisdictions do you work in? Do local amendments matter for your projects?"

### International Code Coverage Gap
- **Type:** Don't
- **Source:** SJB ISSUE-001 | 2026-02-15
- **Category:** Commercial risk / international coverage
- **Root cause:** Product built on US building codes (NEC, ASHRAE, IBC). International markets use different code systems entirely. Australian NCC is structurally different from US IBC — not a simple translation
- **Resolution that works:** TBD — product team mapping NCC Volume 1. This is a strategic investment: NCC support unlocks the entire Australian/NZ market. Estimated 3-4 weeks for initial coverage
- **Conditions:** Any non-US client
- **Confidence:** Low (first international deployment, no resolution yet)
- **Prevention:** During sales for international clients, explicitly scope code coverage as a prerequisite. Don't promise code compliance without confirming the specific code system is supported

---

## Feature Gaps

### Cross-Discipline Coordination Accuracy
- **Type:** Don't
- **Source:** Syska Hennessy ISSUE-001 | 2026-02-10
- **Category:** Feature gap
- **Root cause:** Cross-discipline coordination checks flag valid design choices as potential conflicts. Tolerance parameters and firm-specific routing rules needed
- **Resolution that works:** In progress — weekly false positive review sessions with QA leads to build training data. Product team adding tolerance parameters
- **Conditions:** Any deployment deploying cross-discipline review
- **Confidence:** Medium (single instance, in progress)

### Scope-Gap Detection for Estimating
- **Type:** Don't
- **Source:** Auld & White ISSUE-002 | 2026-02-15
- **Category:** Feature gap
- **Root cause:** Estimators want the tool to flag missing details that require bid assumptions, not just code violations. Adjacent to cross-referencing (spec vs drawing) but requires different detection logic
- **Resolution:** Logged as product feature request. Adjacent to cross-referencing capability
- **Conditions:** Any contractor client with estimating team

### Coordination Meeting Agenda Generation
- **Type:** Don't
- **Source:** GPD Group ISSUE-002 | 2026-02-20
- **Category:** Feature gap
- **Root cause:** QA coordinators want to generate a formatted summary of cross-discipline review results organized by discipline pairs for weekly coordination meetings
- **Resolution:** Logged as product feature request. Adjacent to document generation capability
- **Conditions:** Multi-disciplinary firms with formal cross-discipline coordination processes
