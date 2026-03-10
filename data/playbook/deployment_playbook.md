# Deployment Playbook
# Structured AI — DS-OS
# Last Updated: 2026-03-08

This is the institutional memory of how AEC deployments work. Every resolved issue and milestone contributes here. The playbook makes each deployment better than the last.

---

## Deployment Methods

### Method 1: Phased Rollout by Discipline
- **When to use:** Multi-disciplinary firms (200+ people), multiple engineering disciplines, staged adoption preferred
- **How it works:** Start with the discipline where product is strongest (typically MEP electrical). Prove value with one team. Let adoption pull across disciplines — structural sees MEP results, architectural sees structural results
- **Success rate:** 2/2 deployments (Syska Hennessy — 78% adoption at month 5; GPD Group — 57% adoption at month 2, ramping)
- **Key learning:** Start with the champion engineer, not the whole firm. Electrical checks first to prove value (fastest, most accurate checks). MEP-heavy firms need electrical checks first because that's where Brandon built the product
- **Risk:** Cross-discipline expansion depends on product maturity in each discipline. Structural and civil checks less mature than MEP
- **Validated by:** Syska Hennessy (MEP, NYC), GPD Group (multi-disciplinary, Akron)

### Method 2: Remote Setup
- **When to use:** Smaller user base (<30), clear use case, budget-conscious client, or international (no on-site feasible)
- **How it works:** Configure checks from documentation and sample drawings. Deploy remotely. Support via video calls and async channels. Weekly check-in cadence
- **Success rate:** 1/2 deployments (Auld & White — 62% adoption at month 3; SJB — Phase 0, not yet measured)
- **Key learning:** Remote works for contractors (simpler workflow — reviewing received documents) and tech-savvy architecture firms. Does NOT work if the client's workflow is highly customized and needs observation. Ask: "Can you describe your review process in a 15-minute call?" If yes, remote is viable
- **Risk:** Misses workflow nuances that on-site observation catches. Mitigate with detailed workflow documentation requests and screen recordings
- **Validated by:** Auld & White (contractor, Jacksonville — positive); SJB (architecture, Melbourne — in progress)

### Method 3: On-Site Embedding (FDE Model)
- **When to use:** Complex enterprise workflows, high-value contract ($150K+), multiple user types with different needs, firm-specific standards that can't be learned from documentation alone
- **How it works:** Deploy on-site for 1-2 weeks. Shadow engineers during actual drawing review. Configure checks to match observed workflow, not documented workflow. Iterate with real users in real time
- **Success rate:** 0/0 (not yet used — recommended for complex multi-disciplinary deployments)
- **Key learning:** Theorised based on Syska experience — Brandon's in-house time at Syska IS the precedent. The product works because Brandon observed real MEP workflows from the inside. Replicating this for new clients requires on-site observation
- **Risk:** Expensive. Requires travel. Not scalable if every client needs it. Reserve for flagship deployments
- **Recommendation:** Reserve for Enterprise MEP ($150K+ ACV) and new discipline expansions (first structural client, first civil client, etc.)

### Method 4: Hybrid (Remote + On-Site Sprint)
- **When to use:** Mid-market firms, geographic distance, budget constraints, but needs critical hands-on moments
- **How it works:** Remote for initial configuration (weeks 1-3). One on-site sprint (3-5 days) at key milestone — typically when cross-discipline or construction handoff workflows need observation. Remote for ongoing support
- **Success rate:** 0/1 (4Creeks — Phase 1 in progress, on-site sprint planned for Phase 2)
- **Key learning:** Design-build firms need the on-site sprint during the design-construction handoff observation. Remote works for initial discipline-specific checks but cross-discipline coordination requires workflow observation
- **Recommendation:** Good default for mid-value contracts ($75-150K) and design-build firms

---

## Deployment Patterns

### Pattern: Start with the Champion Engineer
- **Type:** Do
- **Source:** Syska Hennessy | 2025-10-01
- **Applies when:** Any new deployment
- **Pattern:** Every successful deployment starts with one engineer who believes in AI-powered QA/QC. They use the tool on real projects, provide feedback, and become the internal advocate. Without a champion, adoption stalls because there's no one inside the firm saying "this actually works"
- **Recommended action:** Identify the champion during the sales process. Ask: "Who on your team would be excited to try this?" Onboard them first. Let them succeed before expanding to the team
- **Confidence:** High (Syska: Maria Santos; Auld & White: Rachel Torres; GPD: Tom Radzinski)

### Pattern: MEP Checks First to Prove Value
- **Type:** Do
- **Source:** Syska Hennessy | 2025-12-15
- **Applies when:** Multi-disciplinary firms with MEP capability
- **Pattern:** MEP electrical checks are the most mature product area (Brandon built them at Syska). Starting with electrical drawing checks produces the fastest time-to-value and most accurate results. Other disciplines (structural, civil, architecture) have less mature checks — starting there risks a poor first impression
- **Recommended action:** Always start with MEP electrical checks, even if the client's biggest pain is in another discipline. Prove the technology works, build trust, then expand to less mature check types
- **Confidence:** High (Syska: electrical first, 88% adoption. GPD: MEP first, 67% adoption. Both positive)

### Pattern: Weekly Check-in Cadence
- **Type:** Do
- **Source:** All deployments | 2026-01-01
- **Applies when:** Any active deployment
- **Pattern:** Weekly 30-minute video calls with the deployment champion and/or QA lead. Review: (1) What's working, (2) What's not, (3) New check requests, (4) Adoption blockers. This is the iteration cycle — Raymond confirmed weekly catch-ups with a few engineers at each client is the core feedback loop
- **Recommended action:** Schedule recurring weekly call from day one. Never skip. If the client cancels, reschedule — the call IS the relationship
- **Confidence:** High (standard practice across all clients)

### Pattern: Custom Check Requests Accelerate Trust
- **Type:** Do
- **Source:** Syska Hennessy + GPD Group | 2026-02-01
- **Applies when:** Client requests a check type that doesn't exist yet
- **Pattern:** When a client asks "Can you check for X?" and you deliver within 1-2 weeks, trust accelerates dramatically. The client sees the tool as responsive to THEIR needs, not a generic product. This is the FDE model in action — bespoke deployment builds switching costs
- **Recommended action:** Track every custom check request. Prioritize the first 3 from each new client. Turn them around in 1-2 weeks maximum. Report back: "We built this because you asked for it"
- **Confidence:** High (Syska: firm-specific standards enforcement built on request. GPD: discipline-specific standards profiles built on request)

### Pattern: Framing AI as Assistant, Not Auditor
- **Type:** Do
- **Source:** Syska Hennessy ISSUE-003 | 2025-10-28
- **Applies when:** Any deployment with experienced engineers (10+ years)
- **Pattern:** Senior engineers resist AI that appears to "check their work." They have 20 years of experience and don't want a machine telling them they're wrong. The framing must be: "This catches the things that slip through at 2 AM, not the things you already know." Include a "Dismiss" button on every issue — dismissals are training data, not failures
- **Recommended action:** Onboarding script leads with "2 AM grunt work" framing. Never position as checking engineer competence. Always include dismiss/feedback mechanism. Show that dismissed items improve the AI
- **Confidence:** High (Syska: trust recovered within 2 weeks of reframing)

### Pattern: Index All Standard Versions
- **Type:** Do
- **Source:** Syska Hennessy ISSUE-002 | 2025-12-05
- **Applies when:** Client has legacy projects or historical drawings alongside current work
- **Pattern:** Firms evolve their standards over time. If the AI only knows the current standard, it flags legacy symbols/conventions as errors. Engineers working on renovation/retrofit projects (which reference legacy drawings) lose trust in the tool. Index ALL versions — current AND legacy — and differentiate between "error" and "legacy variant"
- **Recommended action:** During onboarding, ask: "How many versions of your drawing standards have you had? Do you still work on projects that use older standards?" Index all variants. Add "legacy project" flag
- **Confidence:** High (Syska: legacy symbol library caused false positives until both versions indexed)

### Pattern: Contractor vs Designer Check Profiles
- **Type:** Do
- **Source:** Auld & White ISSUE-001 | 2026-01-25
- **Applies when:** Onboarding a general contractor (as opposed to a design firm)
- **Pattern:** Contractors review drawings they didn't produce. Their perspective is "will this pass inspection?" not "is this designed correctly?" Default check configurations optimized for design firms flag design choices that are technically valid but unusual — irrelevant to contractors. Contractors need inspection-failure risk checks: egress, fire-rated assemblies, electrical panel clearances, accessibility
- **Recommended action:** Ask during onboarding: "Are you reviewing your own work or someone else's?" If someone else's, use the "contractor review" check profile
- **Confidence:** High (Auld & White: contractor profile created, adoption improved)

### Pattern: Discipline-Specific Standards Profiles
- **Type:** Do
- **Source:** GPD Group ISSUE-001 | 2026-02-12
- **Applies when:** Multi-disciplinary firms
- **Pattern:** Multi-disciplinary firms have a company-wide CAD standard, but each discipline has its own conventions within that standard. If you apply one standard across all disciplines, MEP layer naming gets flagged as non-compliant because it uses MEP-specific conventions that the structural standard doesn't recognize
- **Recommended action:** During onboarding for multi-disciplinary firms, ask: "Does each discipline have its own standards within the company standard?" Build discipline-specific profiles that inherit from the company-wide base but override discipline-specific conventions
- **Confidence:** High (GPD: discipline-specific profiles eliminated false positives)

---

## Metrics Benchmarks (from deployed clients)

| Metric | Syska Hennessy (Month 5) | Auld & White (Month 3) | GPD Group (Month 2) | 4Creeks (Month 1) | SJB (Month 0) | Target |
|--------|-------------------------|----------------------|--------------------|--------------------|----------------|--------|
| User adoption (weekly active) | 78% | 62% | 57% | 33% | N/A | 85%+ |
| Drawing review turnaround improvement | 42% | 28% | 22% | TBD | N/A | 50%+ |
| QA lead / reviewer adoption | 100% | 100% | 100% | N/A | N/A | 100% |
| Code violations caught (missed by manual) | 3 | 4 | 0 (early) | 0 (early) | N/A | 2+ per month |
| Issues resolved | 2/3 | 1/2 | 1/2 | 0/1 | 0/1 | All blocking within 2 weeks |

### Onboarding Time Benchmarks
| Client Type | Expected Time to Phase 1 Complete | Actual |
|-------------|----------------------------------|--------|
| Enterprise MEP (Syska-type) | 6-8 weeks | 6 weeks ✅ |
| General contractor (AWC-type) | 4-6 weeks | In progress (week 6) |
| Multi-disciplinary (GPD-type) | 8-10 weeks | In progress (week 8) |
| Design-build (4Creeks-type) | 6-8 weeks | In progress (week 4) |
| International architecture (SJB-type) | 8-12 weeks (code mapping adds time) | In progress (week 1) |

### Feature Adoption Rates (across all clients)
| Feature | Avg Adoption (active clients) | Notes |
|---------|------------------------------|-------|
| 2D drawing checks | 72% | Core product. Highest adoption |
| Code compliance | 68% | Strong where codes are supported (US MEP) |
| Standards enforcement | 62% | Depends on client having documented standards |
| Cross-discipline review | 45% | Phase 2 feature at most clients. Ramping |
| 3D Revit QC | 15% | Pilot at Syska only. Early |
