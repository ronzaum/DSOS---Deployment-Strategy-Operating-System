# SJB

> **SIMULATED DATA** — This client file contains fabricated deployment data for demonstration purposes. Company details are based on publicly available information; all deployment data, commercial terms, issues, interactions, and stakeholder details are fictional and created for the Structured AI DS-OS demo. Real company data sourced from sjb.com.au and public press.

## Profile
- **Sector:** Architecture & design — multi-disciplinary practice
- **Size:** ~387 employees across Melbourne and Sydney studios
- **Revenue:** ~$29.4M (estimated)
- **Founded:** ~40 years ago (founders: Synman, Justin, and Bialek — "SJB")
- **HQ:** Melbourne, Australia
- **Offices:** Melbourne, Sydney
- **Ownership:** Private
- **Geography:** Australia, Asia, and Europe. Award-winning practice
- **Disciplines:** Architecture, interior design, town planning, urban design
- **Project types:** Primarily residential, mixed-use, and commercial. Hosts programs like MADE by the Opera House
- **Notable:** International client — proves Structured AI works beyond the US market. Architecture-focused (not MEP) — broadens product applicability. Australian building codes (NCC) are different from US codes
- **Tech posture:** Award-winning architectural practice. Likely mature BIM workflows. Not on the cutting edge of construction tech adoption
- **Source:** Inbound — likely via Australian network connection (Raymond is Australian, Airtree Ventures is Australian)
- **Initial contact:** Emily Wombwell, Director
- **Date created:** 2026-02-01

## Commercial
- **Pipeline stage:** Active
- **Contract status:** Active — Intake / Phase 0
- **Contract value:** $85,000 annual (AUD $130,000)
- **Term:** 12 months (started 2026-03-01)
- **Months in:** 0.3 (just started)
- **Renewal date:** 2027-03-01
- **Economic buyer:** Adam Haddow, Director
- **Success criteria:** Remote setup success; architectural QA/QC value in 3 mo; NCC coverage
- **Expansion potential:** $200K if expanded across both studios and all project teams. International expansion reference case for Asia-Pacific market

## Deployment State
- **Stage:** Intake / Phase 0 — Setup & Configuration
- **Phase:** Phase 0 — International Onboarding
- **Features live:** None yet — configuration in progress
- **Features in Phase 0:** Platform access provisioned. 2D drawing checks being configured for architectural plans. NCC (National Construction Code, Australia) code mapping in progress
- **Features planned (Phase 1):** 2D drawing checks (architectural floor plans, elevations, sections), code compliance (NCC Volume 1 — building code), standards enforcement (SJB internal drawing standards)
- **Features planned (Phase 2):** Interior design drawing checks, cross-referencing (drawing schedule consistency), document generation (DA submission packages)
- **Users:** 0 active (Phase 0 — configuration only). 4 designated pilot users identified (2 architects, 1 interior designer, 1 project architect)
- **Adoption:** N/A (not yet deployed)
- **Baseline:** To be measured after Phase 1 go-live

## Constraint Map

### User Map
| User Type | Count (planned) | Daily Reality | Language | Top Pain Point | Adoption Signal |
|-----------|-----------------|---------------|----------|----------------|-----------------|
| Project Architect | 2 | Leads design teams. Reviews drawings before DA (Development Application) submission. Coordinates with consultants (structural, MEP, landscape). 1-2 projects active | "DA submissions get bounced if the drawings don't comply with the planning scheme. Every rejection costs us weeks" | Manual compliance checking against NCC and local planning scheme requirements. DA rejections due to non-compliant drawings | High interest — DA compliance checking is the key value proposition for architecture firms |
| Architect | 6 (Phase 1 expansion) | Produces architectural drawings — plans, elevations, sections, details. Works in Revit/ArchiCAD | "I check my own work against the NCC checklist, but I always miss something under deadline pressure" | Manual QA checklist (internal). NCC compliance checking done from memory or manual lookup | Medium — will follow project architect adoption |
| Interior Designer | 2 | Produces interior design drawings. Focused on finishes, FF&E, spatial layouts. Compliance with accessibility (AS 1428) and fire rating requirements | "Accessibility compliance is the thing that catches us out. DDA requirements change and we miss the updates" | Manual accessibility compliance (AS 1428) and fire compartmentation checking | Medium — different discipline, different compliance requirements |
| Town Planner | 1 | Prepares planning reports and compliance statements. Reviews designs against planning scheme | "I need the architects to give me compliant designs. If they don't, I'm writing exceptions all day" | Reviewing architectural output for planning compliance before DA submission | Observing — may benefit from compliance reporting features later |

### Solutions Audit
**Previous tools:** Revit/ArchiCAD for design, Bluebeam for markup, internal Word-based QA checklists, manual NCC/planning scheme lookups, BCA Logic (Australian building code software — lookup tool, not AI-powered)
**Friction points:**
- 🔴 NCC compliance checking is manual — architects rely on memory and checklists. Miss rates increase under deadline pressure
- 🔴 DA rejections cost weeks of rework. Each rejection requires plan amendments and resubmission
- 🟠 Accessibility compliance (AS 1428 / DDA) requirements change and aren't consistently tracked
- 🟠 Fire compartmentation and egress compliance complex for multi-storey residential projects
- 🟢 BCA Logic exists for code lookup but doesn't automate checking against drawings

### Product Match
| Need | Structured Capability | Fit | Priority |
|------|----------------------|-----|----------|
| Automated architectural drawing checks | 2D drawing checks | Strong | Phase 1 |
| NCC code compliance | Code compliance (Australian codes) | Gap (needs NCC coverage) | Phase 1 — critical dependency |
| Internal drawing standards | Standards enforcement | Strong | Phase 1 |
| Accessibility compliance (AS 1428) | Code compliance | Gap (Australian standard) | Phase 2 |
| Fire compartmentation checks | Code compliance (fire) | Partial | Phase 2 |
| DA submission document generation | Document generation | Gap (roadmap) | Phase 2 |
| Planning scheme compliance | Code compliance (planning) | Gap | Phase 3 |

**Wedge use case:** Architectural drawing checks with NCC Volume 1 compliance. For Australian architecture firms, the biggest pain is DA rejections caused by non-compliant drawings. Automated NCC checking would save weeks of rework per project.

## Deployment Plan

### Method: Remote setup (international)
**Rationale:** Australian client — no on-site embedding feasible. Remote configuration with video calls across Melbourne/NYC timezone overlap (AEST morning = NYC evening). SJB's architecture workflow is well-documented in their internal standards. Emily Wombwell is tech-engaged and can drive adoption internally.

### Phase 0 — International Setup (Weeks 1-3) — IN PROGRESS
- Platform provisioned. User accounts created for pilot group
- NCC (National Construction Code) Volume 1 code mapping in progress with product team
- SJB internal drawing standards documentation collected and being indexed
- Timezone coordination established: weekly calls at 8am AEST / 5pm EST
- 4 pilot users identified

### Phase 1 — Architectural Foundation (Weeks 4-8) — PLANNED
- 2D drawing checks deployed for architectural plans (floor plans, elevations, sections)
- Code compliance: NCC Volume 1 (building code) configured
- Standards enforcement: SJB drawing standards indexed
- 4 pilot users live (2 project architects, 1 architect, 1 interior designer)
- Target: 60% adoption in pilot group within 4 weeks

### Phase 2 — Interior Design + Document Gen (Weeks 9-14) — PLANNED
- Interior design drawing checks deployed
- Accessibility compliance: AS 1428 (Access for people with disabilities) configured
- Fire compartmentation checks added
- Cross-referencing: drawing schedule consistency
- Expand to 10+ users across both Melbourne and Sydney studios
- Document generation: DA submission package drafting (if available)

### Risk Register
| Date Logged | Risk | Likelihood | Impact | Mitigation | Status |
|-------------|------|-----------|--------|-----------|--------|
| 2026-02-15 | NCC code coverage not ready — product built on US codes (NEC, ASHRAE, IBC) | High | Critical | Working with product team on NCC Volume 1 mapping. This is a product investment, not just configuration | Active — BLOCKING |
| 2026-02-15 | Timezone difficulty — 16-hour difference between Melbourne and NYC | Medium | Medium | Established overlap window (8am AEST / 5pm EST). Async communication via Slack for day-to-day | Active |
| 2026-02-18 | Architecture QA/QC is different from MEP QA/QC — product may not be optimized | Medium | High | Architecture checks focus on spatial compliance, egress, fire rating — different from electrical/mechanical code checks. Product team scoping architecture-specific check types | Active |
| 2026-02-18 | Remote deployment misses architectural workflow nuances | Medium | Medium | Emily Wombwell providing detailed workflow documentation. Requesting screen recordings of their current QA process | Active |
| 2026-02-20 | Australian regulatory environment unfamiliar to deployment team | High | Medium | Research NCC Volume 1 structure. Identify key compliance areas: fire safety, accessibility, egress, energy efficiency. Build knowledge before configuration | Active |

## Issue Log

### ISSUE-001 | NCC code coverage — product built for US building codes
- **Status:** Open — BLOCKING
- **Logged:** 2026-02-15
- **Source:** Technical scoping during intake
- **Category:** Feature gap / international coverage
- **Severity:** 🔴 Blocking
- **Affected users:** All planned users
- **Description:** Structured AI's code compliance engine is built on US building codes (NEC, ASHRAE, IBC). Australian National Construction Code (NCC) is not currently supported. NCC Volume 1 covers building design and construction requirements. Without NCC support, the core value proposition (code compliance checking) cannot be delivered to SJB.
- **Resolution:** Product team has prioritized NCC Volume 1 mapping. Estimated 3-4 weeks to build initial coverage for key sections: fire safety (Section C), accessibility (Section D), health and amenity (Section F). This investment is strategic — NCC support unlocks the entire Australian market
- **Cross-client scan:** First international code requirement. Establishes the pattern for non-US market expansion

## Interaction History
| Date | Source | Summary |
|------|--------|---------|
| 2026-02-01 | Inbound | Client file created. Emily Wombwell (Director) reached out via Raymond Zhao's Australian network connection. Interested in architectural QA/QC with Australian code compliance |
| 2026-02-10 | Call | Discovery call with Emily Wombwell and Beaudene Fulwood (Director, Melbourne). Key insight: DA (Development Application) rejections are the #1 pain — each rejection costs 2-4 weeks. Emily: "If you can check our drawings against the NCC before we submit the DA, that alone is worth the investment" |
| 2026-02-15 | Log_Issue | ISSUE-001 logged: NCC code coverage not supported. Severity: blocking. Product team engaged |
| 2026-02-20 | Call | Technical scoping with Emily and SJB's BIM coordinator. Collected SJB drawing standards documentation. Discussed NCC compliance priorities: fire safety (Section C), accessibility (Section D), egress (Section D). Emily provided sample architectural drawing sets for testing |
| 2026-03-01 | Milestone | Contract signed. $85K annual (AUD $130K). 12-month term. Adam Haddow (Director) approved. Phase 0 started — platform provisioned, NCC mapping in progress |
| 2026-03-05 | Status update | Phase 0 in progress. NCC Volume 1 mapping underway with product team. 4 pilot users identified. Weekly calls established at 8am AEST / 5pm EST |

## Stakeholder Map
| Name | Role | Priority | Communication Style | Trust Level | Notes |
|------|------|----------|-------------------|-------------|-------|
| Adam Haddow | Director | Executive — budget authority | Design-focused, respected in Australian architecture community. Wants the tool to support design quality, not just compliance | Medium | Approved based on Emily's recommendation. Cares about design integrity — tool must not feel like it's "policing" architects |
| Emily Wombwell | Director | Primary — deal sponsor & champion | Pragmatic, tech-engaged, drives operational efficiency. Understands the compliance pain viscerally | High | Brought the deal in. Australian connection via Raymond. Most engaged stakeholder. Will drive internal adoption |
| Beaudene Fulwood | Director (Melbourne) | Secondary — Melbourne studio lead | Detail-oriented, focused on studio operations and project delivery | Medium | Needs to see value for Melbourne studio specifically. Gate to Melbourne-wide deployment |
| Nigel Morris | Director (Melbourne) | Tertiary — observing | Senior leadership, observing from a distance. Will engage when results are proven | Low | Long-term expansion stakeholder. Not yet engaged directly |


## Priority Override
- **Set:** 2026-03-10
- **Priority:** high
- **Reason:** foundational product not working
- **Set by:** DS

## Playbook Contributions
- No contributions yet (Phase 0). Potential contributions:
  - International / remote deployment patterns
  - Architecture-specific QA/QC workflow (different from MEP)
  - Non-US building code expansion methodology (NCC as first case)

## Champions
| Name | Role | Adoption Driver | Internal Influence | Key Quote |
|------|------|----------------|-------------------|-----------|
| Emily Wombwell | Director | Deal sponsor. Drives operational efficiency across studios. Provides detailed workflow documentation for remote setup | Very High — Director-level, trusted by Adam Haddow | "If you can check our drawings against the NCC before we submit the DA, that alone is worth the investment" |
