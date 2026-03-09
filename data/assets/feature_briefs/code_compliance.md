# Feature Brief: Code Compliance Checking
# Asset Type: Feature Brief
# Last Updated: 2026-03-08

---

## Feature Overview
- **Feature name:** Code Compliance Checking
- **Status:** Live — core product
- **One-liner:** AI agents that automatically check construction drawings against NEC, ASHRAE, IBC, and other building codes, linking violations directly to specific code articles
- **Key metric:** Checks against 2,000+ pages of building codes in seconds. Engineers relying on memory miss edge cases that the AI catches consistently

---

## Sales-Facing Content

### Headline
Never Miss a Code Violation Again

### Value Proposition
Engineers check building codes from memory — and memory has blind spots. A senior electrical engineer might know NEC Chapter 250 cold but miss an edge case in Chapter 700 emergency systems. Structured's AI checks every drawing against 2,000+ pages of NEC, ASHRAE, IBC, and other applicable codes simultaneously, linking every flagged issue to the specific code article and clause. The result: fewer RFIs, fewer failed inspections, and fewer costly change orders.

### Key Benefits
1. **Comprehensive coverage:** Checks against full code text, not just the articles engineers remember
2. **Traceability:** Every violation links to the specific code article, section, and clause
3. **Multi-code checking:** NEC, ASHRAE, and IBC checked in a single pass
4. **Inspection readiness:** Catch violations before the AHJ does — avoid failed inspections and project delays

### Client Proof Points
- Syska Hennessy: NEC compliance checks deployed across electrical team. Caught Article 700 emergency system violations missed during peer review on a hospital project
- Auld & White: IBC egress compliance checks caught 4 egress width violations on a healthcare facility — would have failed plan review
- GPD Group: Combined NEC + ASHRAE checks deployed for MEP teams. Identified ASHRAE 90.1 envelope violations on 3 consecutive projects that manual review missed

### Demo Highlights
- NEC 250.64 grounding conductor routing violation — inspector would catch, 2-week delay
- ASHRAE 62.1 ventilation rate shortfall — occupancy health risk, design rework required
- IBC 1005.1 egress width non-compliance — life safety issue, immediate plan rejection
- NEC 430.52 motor branch circuit overcurrent protection mismatch — equipment damage risk

### Disciplines Supported
Electrical/NEC (mature), Mechanical/ASHRAE (mature), Architectural/IBC (Phase 2), Structural (planned)

---

## Internal Product Spec

### Technical Capabilities
- Full-text code indexing: NEC 2020/2023, ASHRAE 62.1/90.1, IBC 2021 currently supported
- Code article linking: every flagged violation maps to article, section, clause, and exception
- Multi-code cross-referencing: detects when a single design element triggers violations across multiple codes
- Exception-aware: recognizes when code exceptions apply (e.g., NEC 210.12 AFCI exceptions for specific occupancies)
- Code edition management: supports checking against specific code editions per project jurisdiction
- Natural language explanations: AI generates plain-English summaries of why each violation matters and what the fix looks like

### Performance Characteristics
- Processing time: Code compliance scan completes in 15-30 seconds per drawing sheet
- False positive rate: <12% for NEC electrical checks, ~20% for ASHRAE mechanical checks, ~25% for IBC architectural checks
- Code coverage: ~85% of commonly cited NEC articles, ~70% of ASHRAE 90.1 provisions, ~60% of IBC egress provisions

### Deployment Configuration
- Code profiles: Configure applicable codes and editions per project (NEC 2020 vs 2023, IBC 2018 vs 2021)
- Jurisdiction mapping: Select state/city to apply known amendments (limited coverage — see gaps)
- Discipline filtering: Electrical-only, mechanical-only, or multi-discipline code checks
- Output: Violation cards with code article references, severity rating, recommended remediation, and "Ask in Chat" follow-up

### Known Limitations
- Structural codes (ACI 318, AISC 360) not yet supported — planned for future release
- Jurisdictional variation: state and local code amendments have limited coverage (only major metros mapped)
- International codes: NCC (Australia), Eurocodes, and other international standards not yet indexed
- Performance-based code paths: AI checks prescriptive requirements only, does not evaluate alternative compliance methods
- Code commentary and annex notes not yet indexed — only enforceable code text

---

## Deployment Guide

### Prerequisites
- Identify applicable codes and editions for each project jurisdiction
- Obtain client project list with jurisdiction assignments
- Collect 3-5 representative drawing sets with known code violations for validation
- Champion engineer identified who has recent plan review or inspection experience

### Onboarding Steps
1. Determine applicable codes and editions per client project type and jurisdiction
2. Configure code profile (NEC edition, ASHRAE standards, IBC edition)
3. Map jurisdiction if available (state/local amendments)
4. Run validation against drawing sets with known violations to confirm detection accuracy
5. Pilot with champion engineer on 2-3 active projects
6. Review false positives weekly — tune code check sensitivity and exception handling
7. Expand to broader engineering team once false positive rate stabilizes below 15%

### Key Patterns to Follow
- Start with NEC electrical checks (highest accuracy, fastest validation)
- Show code article links in every violation card — engineers trust it more when they can verify the source
- Frame as "second pair of eyes before the AHJ review" — not a replacement for code knowledge
- Include Dismiss button — dismissals train the model on legitimate exceptions
- Pair with 2D Drawing Checks for maximum value (symbol errors + code violations in one pass)

### Success Criteria
- 80%+ of flagged violations confirmed as real issues by champion engineer
- 3+ code violations caught per project that passed manual review
- Reduction in plan review rejections within 2 project cycles
- False positive rate <15% for primary code types within 4 weeks of tuning

### Risks
- Code edition mismatch: wrong edition configured leads to false flags — verify jurisdiction requirements during onboarding
- Over-reliance risk: engineers may reduce manual code checking — frame as supplement, not replacement
- Jurisdictional gaps: clients in jurisdictions with heavy local amendments may see higher false positive rates
- Exception handling: some NEC/IBC exceptions require engineering judgment the AI cannot replicate — train engineers to use "Ask in Chat" for ambiguous flags
