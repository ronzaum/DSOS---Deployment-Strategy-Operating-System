# 4Creeks

> **SIMULATED DATA** — This client file contains fabricated deployment data for demonstration purposes. Company details are based on publicly available information; all deployment data, commercial terms, issues, interactions, and stakeholder details are fictional and created for the Structured AI DS-OS demo. Real company data sourced from 4-creeks.com and public press.

## Profile
- **Sector:** Architecture, engineering, and construction (design-build)
- **Size:** 200+ team members
- **Founded:** ~2008 (16+ years)
- **HQ:** Visalia, CA
- **Ownership:** Employee-owned (ESOP since 2023 under parent company 4C Holdings / 4CH)
- **Subsidiaries:** 4CG Construction (general contracting), Sentinel VPS (outsourced CAD drafting), Topograph (marketing)
- **Geography:** California and Colorado
- **Disciplines:** Civil engineering, architecture, surveying, planning, construction management, general contracting (via 4CG Construction)
- **Notable:** Design-build model means both design QA/QC and construction coordination needs. Sentinel VPS subsidiary (outsourced CAD) suggests high volume of drawing production
- **Tech posture:** No specific AI adoption signals. Sentinel VPS engagement with digital workflows suggests drawing production at scale — making QA/QC automation valuable
- **Source:** Inbound via Structured AI website
- **Initial contact:** Nathan Jefferson, Dir. Business Development
- **Date created:** 2026-01-20

## Commercial
- **Pipeline stage:** Active
- **Contract status:** Active — Phase 1 (early)
- **Contract value:** $75,000 annual
- **Term:** 12 months (started 2026-02-10)
- **Months in:** 1
- **Renewal date:** 2027-02-10
- **Economic buyer:** Matt Ainley, President/CEO of 4CH
- **Success criteria:** Demonstrate value for design-build workflow within 3 months; adoption by both design team and construction team; reduction in design-construction coordination issues
- **Expansion potential:** $180K if expanded across all disciplines and 4CG Construction subsidiary

## Deployment State
- **Stage:** Active Deployment
- **Phase:** Phase 1 — Onboarding (early)
- **Features live:** 2D drawing checks (civil engineering plans — grading, utilities)
- **Features in Phase 1 (remaining):** Standards enforcement (4Creeks CAD standards), code compliance (California Building Code, local municipality requirements)
- **Features planned (Phase 2):** Architecture drawing checks, cross-discipline review (civil-architecture coordination), construction-side review (4CG reviewing design team output)
- **Users:** 6 civil engineers (3 active weekly), 2 architects (observing), 1 construction PM (observing)
- **Adoption:** 33% weekly active usage. Target: 60% (Phase 1 target)
- **Baseline improvement:** Too early to measure (week 4)
- **Adoption by feature:**
  - 2D drawing checks (civil): 50% (3/6 civil engineers)

## Constraint Map

### User Map
| User Type | Count | Daily Reality | Language | Top Pain Point | Adoption Signal |
|-----------|-------|---------------|----------|----------------|-----------------|
| Civil Engineer | 6 | Produces grading plans, utility layouts, stormwater designs. Reviews against California codes and local municipality requirements. 1-3 drawing sets per week | "Every municipality has different requirements. I can't keep them all in my head" | Jurisdictional code variation — California has hundreds of local amendments to the building code. Manual lookup for each project | 50% active. Early adopters see value in code checking. Others waiting for jurisdiction-specific coverage |
| Architect | 2 | Produces architectural plans. Coordinates with civil and construction. Concerned about planning compliance | "I need to know my design meets the planning conditions before the client review" | Manual planning compliance checking. Different from building code — zoning, setbacks, height limits, parking requirements | Observing — waiting for architecture features |
| Construction PM (4CG) | 1 | Reviews design team output before construction. Manages subcontractors. Coordinates design-build handoff | "When design hands me drawings with errors, my subs find them on-site and I eat the cost" | Design-to-construction handoff errors. As a design-build firm, both sides are internal — coordination issues are self-inflicted | Observing — very interested. Sees potential for catching design errors before construction handoff |

### Solutions Audit
**Previous tools:** AutoCAD Civil 3D for design, Bluebeam for markup, manual code lookups (California Building Code online + local municipality websites), Sentinel VPS for CAD drafting production
**Friction points:**
- 🔴 Jurisdictional variation — each California municipality has different code amendments. Manual lookup per project
- 🔴 Design-build handoff errors are self-inflicted — both teams are internal but coordination still fails
- 🟠 High drawing volume from Sentinel VPS outsourced drafting — QA bottleneck on checking outsourced work
- 🟢 AutoCAD Civil 3D handles design well but has no QA/QC automation

### Product Match
| Need | Structured Capability | Fit | Priority |
|------|----------------------|-----|----------|
| Automated civil drawing checks | 2D drawing checks | Strong | Phase 1 (delivered) |
| California code compliance | Code compliance | Partial (California-specific codes needed) | Phase 1 (in progress) |
| Internal CAD standards | Standards enforcement | Strong | Phase 1 (in progress) |
| Architecture drawing checks | 2D drawing checks | Partial | Phase 2 |
| Design-construction coordination | Cross-discipline review | Strong | Phase 2 |
| Planning/zoning compliance | Code compliance (planning) | Gap | Phase 3 |
| Outsourced CAD QA (Sentinel VPS) | 2D drawing checks | Strong | Phase 2 expansion |

**Wedge use case:** Civil engineering drawing checks with California code compliance. Design-build firms have a unique pain: when design errors reach their own construction team, the cost is internal. QA/QC on the design side directly protects construction margins.

## Deployment Plan

### Method: Hybrid (remote + on-site sprint)
**Rationale:** Mid-size firm in Visalia, CA (not a major metro). Remote for most configuration, with one on-site sprint planned during the design-build handoff workflow observation. Need to understand how design and construction teams coordinate internally.

### Phase 1 — Civil Foundation (Weeks 1-6) — IN PROGRESS
- 2D drawing checks deployed for civil engineering plans (grading, utilities, stormwater)
- Standards enforcement: 4Creeks CAD standards being indexed
- Code compliance: California Building Code (CBC) baseline being configured. Local municipality codes scoped
- 6 civil engineers onboarded
- Architecture and construction teams observing

### Phase 2 — Design-Build Integration (Weeks 7-12) — PLANNED
- Architecture drawing checks deployed
- Cross-discipline review: civil-architecture coordination
- Construction PM access: reviewing design output before handoff
- Sentinel VPS integration: QA checks on outsourced CAD work
- On-site sprint (1 week in Visalia): observe design-build handoff workflow

### Phase 3 — Full Design-Build Coverage (Weeks 13-18) — PLANNED
- Planning/zoning compliance (if product supports by then)
- Full cross-discipline review across design and construction
- 4CG Construction team fully onboarded
- Multi-project deployment across active jobs

### Risk Register
| Risk | Likelihood | Impact | Mitigation | Status |
|------|-----------|--------|-----------|--------|
| California jurisdictional variation too complex for initial deployment | High | Medium | Start with state-level CBC. Add top 5 jurisdictions by project volume in Phase 1 | Active |
| Architecture features not ready for Phase 2 timeline | Medium | Medium | Architecture features in product roadmap. Coordinate timeline with product team | Monitoring |
| Design-build handoff workflow is unique — no precedent in other deployments | Medium | High | On-site sprint in Phase 2 to observe and understand before configuring | Active |
| Small firm, budget-conscious — need quick ROI proof | Medium | High | Focus Phase 1 on measurable time savings for civil team. Build ROI case before Phase 2 commitment | Active |

## Issue Log

### ISSUE-001 | California Building Code coverage too general — missing jurisdiction-specific requirements
- **Status:** Open
- **Logged:** 2026-03-01
- **Source:** Civil engineer feedback
- **Category:** Feature gap / coverage
- **Severity:** 🟠 Degrading
- **Affected users:** Civil engineers
- **Description:** California Building Code compliance checks cover state-level requirements but miss local municipality amendments. 4Creeks works across dozens of California jurisdictions, each with different setback requirements, utility easement rules, and stormwater management standards. Engineers still manually look up local codes even after running AI checks.
- **Resolution:** Logged with product team. Scoping jurisdictional code database starting with 4Creeks' top 10 jurisdictions by project volume. Interim: engineers flag municipality-specific items manually, tagged for future automation

## Interaction History
| Date | Source | Summary |
|------|--------|---------|
| 2026-01-20 | Inbound | Client file created. Nathan Jefferson (Dir. Business Development) submitted demo request. Interested in QA/QC for design-build workflow |
| 2026-01-30 | Call | Discovery call with Nathan and Eric Riley (Chief Marketing/BD Officer). Key insight: design-build means errors are self-inflicted — QA/QC protects their own construction margins. Eric: "We need to catch our own mistakes before our own guys find them on-site" |
| 2026-02-10 | Milestone | Contract signed. $75K annual. 12-month term. Matt Ainley (President/CEO) approved |
| 2026-02-15 | Call | Technical onboarding with civil engineering team lead. Configured 2D drawing checks for civil plans. Identified California jurisdictional variation as key challenge |
| 2026-03-01 | Log_Issue | ISSUE-001 logged: California code coverage too general. Severity: degrading. Scoping jurisdiction-specific database |
| 2026-03-05 | Status review | Week 4. 33% adoption (early). 3 of 6 civil engineers active. Architecture and construction teams observing. Jurisdictional code gap is the main friction |

## Stakeholder Map
| Name | Role | Priority | Communication Style | Trust Level | Notes |
|------|------|----------|-------------------|-------------|-------|
| Matt Ainley | President/CEO (4CH) | Executive — budget authority | Practical, ESOP-minded, wants to see value for employees. Not deeply technical | Medium | Approved based on Nathan's recommendation. Needs quarterly update on ROI |
| Nathan Jefferson | Dir. Business Development | Primary — deal sponsor | Enthusiastic, strategic thinker, sees the design-build differentiation angle | High | Brought the deal in. Sees Structured AI as a competitive advantage for winning design-build contracts |
| Eric Riley | Chief Marketing/BD Officer | Secondary — expansion advocate | Marketing-minded, wants case study material if deployment succeeds | Medium | Interested in using deployment results for marketing the design-build practice |
| Carlos Mendez | Senior Civil Engineer | Champion — early adopter | Detail-oriented, hands-on, gives direct honest feedback | Medium-High | First to adopt. Provides technical feedback on civil-specific checks. Tests jurisdictional coverage actively |

## Playbook Contributions
- No contributions yet (deployment too early). Potential contributions:
  - Design-build handoff workflow patterns (Phase 2)
  - Jurisdictional code management approach (if resolved)

## Champions
| Name | Role | Adoption Driver | Internal Influence | Key Quote |
|------|------|----------------|-------------------|-----------|
| Carlos Mendez | Senior Civil Engineer | First adopter. Tests every feature. Reports jurisdictional gaps with specific examples | Medium — respected by civil team but not senior leadership | "If this can handle California's code maze, it can handle anything" |
| Nathan Jefferson | Dir. Business Development | Internal advocate. Connects tool to design-build competitive positioning | High — reports to CEO, manages BD | "We need to catch our own mistakes before our own guys find them on-site" |
