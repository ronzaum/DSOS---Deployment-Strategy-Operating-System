# Client Presentation: SJB
# Asset Type: Client Presentation
# Last Updated: 2026-03-08

---

## Presentation Metadata
- **Client:** SJB
- **Client type:** Architecture & Interior Design
- **Deployment phase:** Phase 0 — International Onboarding (Intake)
- **Contract value:** $85,000 annual (AUD $130,000)
- **Relationship depth:** Active Phase 0 — first international client, first architecture-focused (non-MEP) client, first Australian building code (NCC) deployment

---

## Sales-Facing Presentation

### Title Slide
**Structured × SJB**
*AI-Powered QA/QC for Award-Winning Australian Architecture*

### Slide Content

#### 1. Client Profile
- ~40 years in practice. ~387 employees across Melbourne and Sydney studios
- ~$29.4M estimated revenue. Private ownership
- Architecture, interior design, town planning, and urban design
- Award-winning practice. Project types: residential, mixed-use, and commercial
- International reach: Australia, Asia, and Europe. Hosts programs like MADE by the Opera House

#### 2. The Challenge
- DA (Development Application) rejections cost 2-4 weeks of rework per rejection — the #1 pain for Australian architecture firms
- NCC (National Construction Code) compliance checking is manual — architects rely on memory and checklists, miss rates increase under deadline pressure
- Accessibility compliance (AS 1428 / DDA) requirements change and aren't consistently tracked
- Fire compartmentation and egress compliance complex for multi-storey residential projects

#### 3. What Structured Delivers
- 2D drawing checks: automated review of architectural plans — floor plans, elevations, sections (Phase 1)
- Code compliance: NCC Volume 1 — fire safety (Section C), accessibility (Section D), health and amenity (Section F) (in development)
- Standards enforcement: SJB internal drawing standards (Phase 1)
- Interior design drawing checks and accessibility compliance (Phase 2)
- DA submission document generation (Phase 2, if available)

#### 4. Results (Phase 0)
- **Contract signed** — $85K annual (AUD $130K). First international client
- **4 pilot users identified** — 2 project architects, 1 architect, 1 interior designer
- **NCC Volume 1 mapping in progress** — product team building Australian code coverage (3-4 week timeline)
- **Timezone coordination established** — weekly calls at 8am AEST / 5pm EST
- Phase 0 focused on configuration and code mapping — no adoption metrics yet

#### 5. What's Next
- Phase 0 completion: NCC Volume 1 code mapping, SJB standards indexing, platform configuration
- Phase 1: 2D architectural drawing checks live, NCC compliance, standards enforcement, 4 pilot users
- Phase 2: interior design checks, AS 1428 accessibility compliance, fire compartmentation, cross-referencing, expand to 10+ users across Melbourne and Sydney
- Expansion potential: $200K across both studios and all project teams. International expansion reference case for Asia-Pacific market

---

## Internal Spec Presentation

### Title Slide
**SJB — Deployment Status Report**
*Phase 0 (Intake) | Week 1*

### Slide Content

#### 1. Deployment State
| Metric | Value | Target | Status |
|--------|-------|--------|--------|
| Deployment phase | Phase 0 — Configuration | Phase 1 go-live by week 4 | 🟡 In progress |
| NCC code coverage | In development | NCC Vol 1 Sections C, D, F | 🔴 BLOCKING — ISSUE-001 |
| Users active | 0 (configuration only) | 4 pilot users Phase 1 | 🟡 On plan |
| Standards indexing | In progress | SJB standards indexed | 🟡 On track |
| Timezone coordination | Established (8am AEST / 5pm EST) | Weekly cadence | 🟢 Met |

#### 2. Feature Readiness
- 2D drawing checks (architectural): Being configured — architectural floor plans, elevations, sections
- Code compliance (NCC): BLOCKING — product built on US codes. NCC Volume 1 mapping underway (3-4 week estimate)
- Standards enforcement: SJB drawing standards documentation collected and being indexed
- Interior design checks: Phase 2 (not yet scoped)

#### 3. Open Issues
- ISSUE-001: NCC code coverage — product built for US building codes (NEC, ASHRAE, IBC). Australian NCC not currently supported. Status: Open, BLOCKING. Product team prioritizing NCC Volume 1 mapping for key sections: fire safety (Section C), accessibility (Section D), health and amenity (Section F). Strategic investment — unlocks entire Australian market

#### 4. Stakeholder Status
- Adam Haddow (Director): Medium trust. Budget authority. Design-focused — wants tool to support design quality, not "police" architects
- Emily Wombwell (Director): High trust. Deal sponsor and champion. Pragmatic, tech-engaged. Drives operational efficiency. Providing detailed workflow documentation for remote setup
- Beaudene Fulwood (Director, Melbourne): Medium trust. Studio operations focused. Gate to Melbourne-wide deployment
- Nigel Morris (Director, Melbourne): Low engagement. Observing from a distance. Long-term expansion stakeholder

#### 5. Risks & Actions
- NCC code coverage is BLOCKING — product investment required, not just configuration. 3-4 week timeline for initial coverage
- Timezone difficulty (16-hour difference Melbourne-NYC) — established overlap window, async Slack for day-to-day
- Architecture QA/QC is different from MEP — spatial compliance, egress, fire rating vs electrical/mechanical checks. Product team scoping architecture-specific check types
- Remote deployment for international client — relying on Emily's workflow documentation and screen recordings of current QA process
- Australian regulatory environment unfamiliar to deployment team — researching NCC Volume 1 structure before configuration

---

## Deployment Guide Presentation

### Title Slide
**SJB — Deployment Playbook**
*Early Patterns & Expansion Plan*

### Slide Content

#### 1. What Worked
- Emily Wombwell as Director-level champion — provides air cover, workflow documentation, and drives adoption before the tool is even live
- Australian network connection (Raymond Zhao / Airtree Ventures) — warm introduction builds trust for international relationship
- Timezone overlap window (8am AEST / 5pm EST) + async Slack — workable cadence for 16-hour difference
- Collecting SJB drawing standards and sample architectural sets during Phase 0 — enables configuration without requiring user time

#### 2. What Didn't Work (Initially)
- Assuming US code engine would transfer to international clients — NCC is fundamentally different from IBC/NEC/ASHRAE
- Architecture QA/QC needs are different from MEP — requires product investment in architecture-specific check types (spatial compliance, DA requirements)
- Cannot deploy Phase 1 until NCC coverage is built — Phase 0 is extended by product dependency

#### 3. Playbook Patterns Contributed
- No confirmed patterns yet (Phase 0). Potential contributions:
  - International / remote deployment patterns (timezone management, async workflows)
  - Architecture-specific QA/QC workflow (different from MEP)
  - Non-US building code expansion methodology (NCC as first international case)

#### 4. Expansion Roadmap
- Phase 0 (current): NCC Volume 1 mapping, platform configuration, SJB standards indexing
- Phase 1 (planned): architectural drawing checks, NCC compliance, standards enforcement, 4 pilot users
- Phase 2 (planned): interior design checks, AS 1428 accessibility, fire compartmentation, DA submission packages, expand to 10+ users across Melbourne and Sydney
- Revenue target: $85K → $200K at full deployment. International reference case for Asia-Pacific market expansion
