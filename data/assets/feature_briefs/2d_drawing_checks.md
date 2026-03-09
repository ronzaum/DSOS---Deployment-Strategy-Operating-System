# Feature Brief: 2D Drawing Checks
# Asset Type: Feature Brief
# Last Updated: 2026-03-08

---

## Feature Overview
- **Feature name:** 2D Drawing Checks
- **Status:** Live — core product
- **One-liner:** AI agents that automatically review 2D construction drawings for errors, code violations, and design inconsistencies
- **Key metric:** Found 5 critical issues in ~10 seconds in demo. 42% reduction in drawing review turnaround at Syska Hennessy

---

## Sales-Facing Content

### Headline
Stop Missing Critical Drawing Errors

### Value Proposition
Engineers spend 30%+ of their time manually checking drawings — and still miss 10-20% of errors. Structured's AI agents review entire drawing sets in minutes, catching code violations, safety issues, and design inconsistencies that human review misses.

### Key Benefits
1. **Speed:** Review 100-page drawing sets in minutes, not hours
2. **Accuracy:** 150% more error detection than manual review
3. **Code compliance:** Checks against NEC, ASHRAE, and IBC automatically
4. **Cost prevention:** A single missed error can cost $50K-$500K+ in construction rework

### Client Proof Points
- Syska Hennessy: 42% reduction in drawing review turnaround. 3 code violations caught that passed manual review
- Auld & White: 4 egress violations caught on healthcare project — would have generated 2-3 weeks of RFI delays
- GPD Group: MEP drawing checks deployed across 15 engineers in first 2 months

### Demo Highlights
- Unlabeled ground bar (NEC 250 violation) — fails inspection
- CRA system with no power source — 3-4 weeks delay, massive cost
- Missing fused disconnects on shared circuit — NEC 430 violation
- Overlapping symbols — constructibility nightmare, full day of rework

### Disciplines Supported
Electrical (mature), Mechanical (Phase 2), Civil (early), Architectural (planned)

---

## Internal Product Spec

### Technical Capabilities
- Proprietary foundational vision model trained on thousands of engineering symbols
- Detects and interprets all symbols on engineering drawings
- Check types: symbol accuracy, label completeness, equipment connections, routing conflicts, drawing readability
- Criteria card system with structured check IDs (SP-1, CRAC-1, SC-1, CL-1, XR-1, OC-1, DR-1)
- AI Summary generation for each check (pass/fail with natural language explanation)
- Issue cards with recommended solutions and "Ask in Chat" follow-up

### Performance Characteristics
- Processing time: ~10 seconds for initial scan, minutes for full drawing set analysis
- False positive rate: <15% for electrical checks (most mature), ~25-30% for cross-discipline (needs tuning)
- Accuracy: Catches code violations that pass manual review in 60%+ of drawing sets reviewed

### Deployment Configuration
- Check profiles: Design firm (default), Contractor review, Discipline-specific
- Standards: Client-specific symbol libraries indexed during onboarding
- Codes: NEC articles, ASHRAE standards, IBC provisions configurable per project
- Output: Criteria results, issue cards with solutions, drawing annotations

### Known Limitations
- Civil engineering checks less mature than MEP
- Architectural checks in early development
- Jurisdictional code variation not yet handled (state/local amendments)
- Legacy drawing formats may need additional symbol library indexing

---

## Deployment Guide

### Prerequisites
- Client drawing samples (minimum 3 representative drawing sets)
- Client symbol library documentation (current + legacy versions)
- Relevant building codes identified per project jurisdiction
- Champion engineer identified for pilot

### Onboarding Steps
1. Collect sample drawings and symbol library documentation
2. Index symbol library (current + legacy variants — see "Index All Standard Versions" pattern)
3. Configure check profile (design firm vs contractor review)
4. Configure code checks (NEC articles, ASHRAE standards, IBC provisions)
5. Pilot with champion engineer on 2-3 real projects
6. Review false positives weekly — tune check parameters
7. Expand to pilot cohort (10-15 users)

### Key Patterns to Follow
- Start with MEP electrical checks (most mature, fastest time-to-value)
- Frame AI as assistant, not auditor ("catches what slips through at 2 AM")
- Include Dismiss button — dismissals are training data
- Ask: "Are you reviewing your own work or someone else's?" (design vs contractor profile)
- Index ALL standard versions (current + legacy)

### Success Criteria
- 60%+ adoption in pilot group within 4 weeks
- 30%+ reduction in drawing review turnaround
- 2+ code violations caught that passed manual review
- False positive rate <15% for primary check types

### Risks
- Engineer resistance ("I've been doing this for 20 years") — use assistant framing
- False positive fatigue — start with most accurate checks, tune weekly
- Legacy symbol variants causing false flags — index all versions
