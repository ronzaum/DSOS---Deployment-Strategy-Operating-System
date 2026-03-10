# GPD Group

> **SIMULATED DATA** — This client file contains fabricated deployment data for demonstration purposes. Company details are based on publicly available information; all deployment data, commercial terms, issues, interactions, and stakeholder details are fictional and created for the Structured AI DS-OS demo. Real company data sourced from gpdgroup.com and public press.

## Profile
- **Sector:** Multi-disciplinary architecture, engineering, planning, and construction services
- **Size:** 800-900+ professionals across 13-14 offices (Akron, Atlanta, Cleveland, Columbus, Dallas, Houston, Indianapolis, Louisville, Phoenix, Pittsburgh, Seattle, Youngstown)
- **Revenue:** $123.8M+ reported
- **Founded:** 1961
- **HQ:** Akron, OH
- **Ownership:** Employee-owned (ESOP)
- **Geography:** National US footprint. Pilot focused on Akron HQ MEP and structural teams
- **Disciplines:** Architecture, civil engineering, structural engineering, MEP engineering, environmental engineering, transportation, telecommunications, planning, construction services
- **Notable:** One of the largest multi-disciplinary firms in the US. Ideal cross-discipline review client — all major disciplines under one roof
- **Tech posture:** No specific public AI/innovation signals. Mature BIM adoption implied by size and scope. ESOP structure suggests progressive management culture
- **Source:** Inbound via Structured AI website demo request
- **Initial contact:** Jeff Evans, SVP Operations
- **Date created:** 2025-12-10

## Commercial
- **Pipeline stage:** Active
- **Contract status:** Active — Phase 1
- **Contract value:** $110,000 annual
- **Term:** 12 months (started 2026-01-15)
- **Months in:** 2
- **Renewal date:** 2027-01-15
- **Economic buyer:** Darrin Kotecki, PE, President
- **Success criteria:** Cross-discipline value in 3 mo; 50% adoption; reduce coordination RFIs
- **Expansion potential:** $350K+ if deployed across all offices and disciplines. ESOP culture means adoption success = employee pride = expansion pull

## Deployment State
- **Stage:** Active Deployment
- **Phase:** Phase 1 — MEP Foundation + Standards
- **Features live:** 2 features — 2D checks (MEP), standards enforcement
- **Features in Phase 1 (remaining):** Code compliance (NEC, ASHRAE, IBC structural basics), cross-discipline review (MEP vs structural coordination — the key value prop)
- **Features planned (Phase 2):** Expand to structural discipline, civil engineering drawing checks, cross-discipline review across all traded disciplines
- **Features planned (Phase 3):** Architecture drawing checks, full multi-discipline deployment, multi-office rollout
- **Users:** 15 MEP engineers (10 active weekly), 4 structural engineers (observing, not yet using), 2 QA coordinators (both active)
- **Adoption:** 57% weekly active usage. Target: 70%
- **Baseline improvement:** 22% reduction in drawing review time (early — target: 35%)
- **Adoption by feature:**
  - 2D drawing checks (MEP): 67% (10/15 MEP users)
  - Standards enforcement: 52% (8/15 MEP users)

## Constraint Map

### User Map
| User Type | Count | Daily Reality | Language | Top Pain Point | Adoption Signal |
|-----------|-------|---------------|----------|----------------|-----------------|
| MEP Engineer | 15 | Produces MEP drawings, coordinates with structural and architectural teams. 2-4 drawing sets per week | "The worst thing is finding out in the coordination meeting that my duct conflicts with a beam" | Cross-discipline coordination errors discovered too late. Manual checking against structural and architectural backgrounds | 67% active. Early adopters see value in catching MEP errors. Waiting for cross-discipline feature to unlock full value |
| Structural Engineer | 4 | Produces structural drawings, reviews for code compliance. Observing MEP pilot before committing | "Show me it works for MEP first, then we'll talk about structural" | Manual code checks against AISC/ACI. Coordination with MEP is a known pain but no automated solution exists | Observing — not yet onboarded. Waiting for cross-discipline review to include structural |
| QA Coordinator | 2 | Manages cross-discipline review process. Runs coordination meetings. Tracks RFIs between internal teams | "I'm the human coordination engine. If I miss something, nobody catches it until construction" | Manual coordination across 4-5 disciplines per project. Runs weekly clash detection meetings | 100% active. See cross-discipline review as the tool that replaces their manual clash tracking |

### Solutions Audit
**Previous tools:** Navisworks for 3D clash detection (model-level only), Bluebeam for 2D markup, internal Excel coordination trackers, weekly coordination meetings (primary method)
**Friction points:**
- 🔴 Cross-discipline errors caught in coordination meetings (too late — drawings often 80% complete)
- 🔴 Navisworks only works in 3D models — most coordination happens on 2D drawings before models are complete
- 🟠 Each discipline has different CAD standards — no automated enforcement
- 🟠 QA coordinators manually track which disciplines have reviewed which drawings
- 🟢 BIM processes mature but not AI-augmented

### Product Match
| Need | Structured Capability | Fit | Priority |
|------|----------------------|-----|----------|
| Automated MEP drawing checks | 2D drawing checks | Strong | Delivered (Phase 1) |
| Internal CAD standards | Standards enforcement | Strong | Delivered (Phase 1) |
| Code compliance (NEC, ASHRAE) | Code compliance | Strong | Phase 1 (in progress) |
| Cross-discipline coordination (2D) | Cross-discipline review | Strong | Phase 1 (in progress — key value prop) |
| Structural code checks | Code compliance (structural) | Gap (not built yet) | Phase 2 |
| Civil drawing checks | 2D drawing checks (civil) | Partial | Phase 3 |
| Architectural compliance | Code compliance (arch) | Gap | Phase 3 |

**Wedge use case:** Cross-discipline coordination on 2D drawings. GPD's biggest pain is catching conflicts between MEP and structural before the weekly coordination meeting. Structured AI can review an MEP drawing against structural backgrounds and flag potential conflicts in minutes vs the manual review that takes a QA coordinator hours.

## Deployment Plan

### Method: Phased rollout by discipline
**Rationale:** Multi-disciplinary firm — start with MEP (strongest product fit), prove cross-discipline value with MEP-structural coordination, then expand discipline by discipline. ESOP culture means success stories spread fast internally.

### Phase 1 — MEP Foundation (Weeks 1-8) — IN PROGRESS
- 2D drawing checks deployed for MEP (electrical + mechanical)
- Standards enforcement configured for GPD internal CAD standards
- Code compliance: NEC, ASHRAE (MEP-relevant codes)
- 15 MEP engineers onboarded + 2 QA coordinators
- Cross-discipline review (MEP vs structural) being configured — this is the key milestone
- Structural team observing, providing input on coordination check rules

### Phase 2 — Structural Expansion (Weeks 9-14) — PLANNED
- Structural discipline onboarded
- Cross-discipline review expanded: structural vs MEP, structural vs architectural
- Code compliance expanded: IBC structural provisions, AISC/ACI references
- Target: Full MEP + structural coverage at Akron HQ

### Phase 3 — Multi-Discipline + Multi-Office (Weeks 15-24) — PLANNED
- Civil engineering and architecture teams onboarded
- Full cross-discipline review across all traded disciplines
- Multi-office rollout starting with Columbus and Cleveland offices
- Target: Company-wide adoption at 3+ offices

### Risk Register
| Date Logged | Risk | Likelihood | Impact | Mitigation | Status |
|-------------|------|-----------|--------|-----------|--------|
| 2026-01-10 | Cross-discipline review accuracy insufficient for multi-discipline firm | High | High | Starting with MEP-structural only (most mature product area). QA coordinators validating results weekly | Active |
| 2026-01-10 | Structural team won't adopt if MEP pilot doesn't demonstrate clear value | Medium | High | Structural engineers observing from week 1. Including them in check rule design for buy-in | Active |
| 2026-01-15 | ESOP culture cuts both ways — if pilot fails, word spreads fast across all offices | Low | High | Managing expectations carefully. No company-wide announcement until Phase 1 milestones met | Active |
| 2026-01-20 | Different offices have different CAD standards | Medium | Medium | Akron standards first. Building standards library for each office during Phase 2-3 expansion | Monitoring |
| 2026-02-18 | Passing through electrical files lags they wont keep using it | Medium | High | To be determined | Active |
| 2026-02-25 | They can't work out how to turn all checks to green | Medium | High | To be determined | Active |

### Action Plan — 2026-03-10T10:29 | Status: Completed | Deadline: 2026-03-17
## Action Plan: GPD Group — Can't Turn All Checks Green (Blocking)

---

### 1. Recommended Response

Schedule an emergency screen-share session within 24 hours to walk GPD through each failing check category and identify whether the blockers are false positives, configuration gaps, or genuine model issues. Triage the checks into three buckets: fixable by GPD today, fixable by us today, and items requiring a threshold/profile adjustment. Don't let this sit — a blocking severity on a green-check workflow means the product is effectively unusable for them right now.

---

### 2. Matched Resolution Pattern

**False Positive Fatigue** (GPD Group ISSUE-001 / Syska Henneshy ISSUE-001)

This maps directly. GPD has a prior instance in the playbook around standards enforcement. The likely root cause is discipline-specific profiles haven't been tuned, causing persistent flags that GPD can't action or dismiss their way out of. Apply the resolution: run a live false positive review session with their QA lead, build out a GPD-specific discipline profile, and target getting their false positive rate below 10% as the first milestone. Give them a visible "Dismiss" path for anything that's legitimately not applicable to their standards.

---

### 3. Draft Comms

**Subject: GPD — Let's unblock your checks today**

Hi [GPD Contact],

We know you're stuck on getting checks to green — that's our top priority right now.

Can we get 45 minutes on a screen share today or first thing tomorrow? Here's what we'll do in that session:

**Agenda:**
1. Screen share your current check results (10 min) — walk us through exactly where you're hitting walls
2. Triage together (15 min) — sort flags into: false positives to dismiss, config we fix on our side, genuine model items
3. Profile tuning (15 min) — we'll adjust your discipline-specific settings live where we can
4. Clear owners + deadlines on anything we can't resolve in the call (5 min)

We'll leave the session with either green checks or a written list of exactly what's blocking them and who's fixing each item by when.

[Calendar link] — or reply and

## Issue Log

### ISSUE-001 | Standards enforcement flagging discipline-specific conventions as errors
- **Status:** Resolved
- **Logged:** 2026-02-01
- **Source:** MEP engineers reporting false flags
- **Category:** Configuration / accuracy
- **Severity:** 🟠 Degrading
- **Affected users:** MEP engineers
- **Description:** GPD's MEP team uses discipline-specific layer naming conventions that differ from the company-wide CAD standard. Standards enforcement was flagging MEP-standard layer names as non-compliant because it was trained on the general company standard, not the MEP-specific variant.
- **Resolution date:** 2026-02-12
- **Root cause:** Single standards profile applied across all disciplines. Multi-disciplinary firms have discipline-specific conventions within their overall standards
- **Resolution:** Created discipline-specific standards profiles (MEP standards, structural standards, etc.) that inherit from the company-wide base but override discipline-specific conventions
- **Prevention:** During onboarding for multi-disciplinary firms, ask: "Does each discipline have its own standards within the company standard?" Build discipline profiles from day one
- **Playbook update:** Yes — contributed "Discipline-specific standards profiles" pattern

### ISSUE-002 | QA coordinators requesting coordination meeting integration
- **Status:** Open
- **Logged:** 2026-02-20
- **Source:** Feature request from QA coordination team
- **Category:** Feature gap
- **Severity:** 🟢 Minor (enhancement, not blocking)
- **Affected users:** QA coordinators
- **Description:** QA coordinators want to generate a "coordination meeting agenda" from cross-discipline review results — a summary of flagged issues organized by discipline pairs (MEP-structural, MEP-architectural, etc.) that they can bring to their weekly coordination meeting.
- **Resolution:** Logged as feature request. Adjacent to document generation capability

## Interaction History
| Date | Source | Summary |
|------|--------|---------|
| 2025-12-10 | Inbound | Client file created. Jeff Evans (SVP Operations) submitted demo request via website. Mentioned cross-discipline coordination as primary interest |
| 2025-12-20 | Call | Discovery call with Jeff Evans and Becky McAdams (VP Operations). GPD covers architecture through construction — cross-discipline review is their #1 pain. Jeff: "We have all the disciplines under one roof, and we still miss coordination issues" |
| 2026-01-10 | Call | Technical scoping with MEP team lead and 2 QA coordinators. Defined Phase 1 scope: MEP first, structural observing, cross-discipline as key Phase 1 milestone |
| 2026-01-15 | Milestone | Contract signed. $110K annual. 12-month term. Darrin Kotecki (President) approved. ESOP board briefed |
| 2026-02-01 | Log_Issue | ISSUE-001 logged: discipline-specific standards flagged as errors. Severity: degrading |
| 2026-02-12 | Resolve | ISSUE-001 resolved. Discipline-specific standards profiles created. Playbook updated |
| 2026-02-20 | Feature request | QA coordinators requested coordination meeting agenda generation from review results |
| 2026-03-01 | Status review | 57% adoption, 22% review time reduction. Cross-discipline review configuration in progress — expected live by week 8. Structural team engaged but waiting |

## Stakeholder Map
| Name | Role | Priority | Communication Style | Trust Level | Notes |
|------|------|----------|-------------------|-------------|-------|
| Darrin Kotecki, PE | President | Executive — budget authority | Data-driven, ESOP-minded (thinks about employee value, not just cost). Wants to see adoption metrics and employee feedback | Medium-High | Approved deal based on cross-discipline coordination promise. Will judge success by whether engineers voluntarily use it |
| Jeff Evans | SVP Operations | Primary — deal sponsor | Strategic thinker, sees the long-term multi-office potential. Patient with Phase 1 ramp | High | Brought the deal in. Understands multi-disciplinary complexity firsthand. Key advocate for expansion |
| Becky McAdams | VP Operations | Secondary — operational lead | Pragmatic, detail-oriented, wants the tool to fit into existing project workflows | Medium | Ensures deployment doesn't disrupt active projects. Gate to scheduling onboarding sessions |
| Tom Radzinski | QA Coordination Lead | Champion — power user | Process-driven, tracks everything in spreadsheets, excited about automation | High | Sees cross-discipline review as the tool that replaces his manual coordination tracking. Most engaged non-engineering user |

## Playbook Contributions
- 2026-02-12 | "Discipline-specific standards profiles" pattern added to deployment_playbook.md. Confidence: High (clear signal — multi-disciplinary firms need per-discipline standards configuration)
- 2026-02-12 | "Ask during onboarding: does each discipline have its own standards?" added to onboarding checklist. Confidence: High

## Champions
| Name | Role | Adoption Driver | Internal Influence | Key Quote |
|------|------|----------------|-------------------|-----------|
| Tom Radzinski | QA Coordination Lead | Tracks every coordination issue. Tests cross-discipline features actively. Provides weekly feedback | High — manages cross-discipline process for all projects | "I'm the human coordination engine. If this tool can do even half of what I do manually, it pays for itself" |
| Jeff Evans | SVP Operations | Internal advocate. Connects tool to company-wide efficiency initiatives | Very High — SVP, reports to President | "We have all the disciplines under one roof, and we still miss coordination issues. That's the problem worth solving" |
