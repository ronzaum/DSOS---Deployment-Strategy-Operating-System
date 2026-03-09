# Client Type Definitions
# Structured AI — DS-OS
# Last Updated: 2026-03-08

Segmentation rules for how AEC clients behave and what deployment approach works for each type.

---

## By Firm Type

### Enterprise MEP (Syska-Type)
- **Profile:** 500+ people, multiple offices, full-service MEP (mechanical, electrical, plumbing), ICT, commissioning
- **Examples:** Syska Hennessy Group (650-700 people, ~$200M revenue, 20+ offices)
- **Typical contract:** $120K-$200K+ annual
- **Sales cycle:** 3-6 months. Requires executive sponsor (CTO/VP Engineering level)
- **Deployment method:** Phased rollout by discipline. Start with electrical (strongest product fit). Expand to mechanical, then plumbing, then cross-discipline
- **Key success factor:** Innovation champion at executive level. Syska's Robert Ioanna (CTO) runs an innovation program — that's the ideal sponsor profile
- **Key risk:** Large firms have internal politics. Different offices may have different standards. Cross-discipline expansion depends on product maturity
- **Adoption driver:** Code compliance checking (NEC, ASHRAE). Saves 2+ hours per drawing set. Catches violations that pass manual review
- **Adoption killer:** False positives above 20%. Framing AI as "checking engineer competence." Incomplete code coverage
- **Expansion pattern:** Win one discipline at one office → expand to all MEP disciplines → expand to other offices → add 3D Revit QC
- **Evidence:** Syska Hennessy — 78% adoption at month 5, 42% turnaround improvement, Phase 2 active

### Mid-Market Multi-Discipline (GPD-Type)
- **Profile:** 200-900 people, architecture + engineering + possibly construction under one roof, multiple offices
- **Examples:** GPD Group (800-900 people, $124M+ revenue, 13 offices, architecture + civil + structural + MEP + environmental)
- **Typical contract:** $80K-$150K annual
- **Sales cycle:** 2-4 months. Cross-discipline coordination is the pain that opens the door
- **Deployment method:** Phased by discipline. Start with MEP, add structural, then civil, then architecture. Cross-discipline review is the key value milestone
- **Key success factor:** QA coordination team that manages cross-discipline process. They become the power users and internal champions
- **Key risk:** Different disciplines have different standards within the firm. If the first discipline deployed doesn't show clear value, other disciplines won't adopt. ESOP/employee-owned firms spread word fast — both good news and bad
- **Adoption driver:** Cross-discipline coordination checks. QA coordinators who currently do this manually see immediate value
- **Adoption killer:** Discipline-specific standards not configured (false positives). Cross-discipline check accuracy insufficient
- **Expansion pattern:** Win MEP at HQ → prove cross-discipline value → structural team joins → expand to other offices
- **Evidence:** GPD Group — 57% adoption at month 2, ramping. Cross-discipline review in configuration

### General Contractor (AWC-Type)
- **Profile:** 100-300 people, general contracting, reviews received drawings (does not produce drawings)
- **Examples:** Auld & White Constructors (170+ people, Jacksonville FL, healthcare and public construction)
- **Typical contract:** $50K-$80K annual
- **Sales cycle:** 1-2 months. Faster decision because use case is clearer (check received drawings) and buyer is more practical
- **Deployment method:** Remote setup. Contractor use case is narrower — reviewing received documents, not producing them. Simpler check configuration
- **Key success factor:** QA reviewer(s) who do this as their full-time job. They adopt first, produce results, pull project managers
- **Key risk:** Contractors are budget-sensitive. ROI must be demonstrated in hard dollars (RFIs prevented, change orders avoided). PM adoption may lag because they have established Bluebeam/PlanGrid workflows
- **Adoption driver:** Inspection-failure risk checks (egress, fire-rated assemblies, accessibility). Each code violation caught = one RFI avoided = $2-5K saved
- **Adoption killer:** Design-focused checks (irrelevant to contractors). Scope-gap detection missing (estimators want this)
- **Expansion pattern:** Win QA team → PM adoption follows → estimating team integration → multi-project deployment
- **Evidence:** Auld & White — 62% adoption at month 3, 28% review time reduction. QA reviewers 100% active

### International Architecture (SJB-Type)
- **Profile:** 200-500 people, architecture + interior design, international market (non-US building codes)
- **Examples:** SJB (~387 people, ~$29M revenue, Melbourne Australia, architecture + interior + town planning)
- **Typical contract:** $70K-$120K annual
- **Sales cycle:** 2-4 months. International code coverage is a prerequisite — sales can't close until code support is confirmed
- **Deployment method:** Remote setup (international — no on-site feasible). Requires timezone management and NCC/international code mapping as a product investment
- **Key success factor:** Local champion who can drive adoption across timezone difference. Australian network connection helps (Raymond is Australian)
- **Key risk:** International code coverage is a BLOCKING prerequisite. Architecture QA/QC is different from MEP — focused on spatial compliance, egress, fire rating, accessibility rather than electrical/mechanical codes. Remote deployment across 16-hour timezone difference
- **Adoption driver:** DA (Development Application) compliance. Each DA rejection costs 2-4 weeks. Automated NCC checking would save weeks per project
- **Adoption killer:** No local code coverage. Architecture-specific checks not mature. Timezone makes support difficult
- **Expansion pattern:** Win one studio → expand to second studio → become Asia-Pacific reference case
- **Evidence:** SJB — Phase 0, NCC mapping in progress. First international deployment

### Design-Build (4Creeks-Type)
- **Profile:** 150-300 people, both design and construction under one roof (or parent company), dual QA/QC needs
- **Examples:** 4Creeks (200+ people, Visalia CA, civil + architecture + surveying + construction via 4CG subsidiary)
- **Typical contract:** $60K-$100K annual
- **Sales cycle:** 2-3 months. Design-build firms understand the pain immediately because errors are self-inflicted (design errors hit their own construction team)
- **Deployment method:** Hybrid (remote + on-site sprint). Remote for initial discipline-specific checks. On-site sprint to observe design-construction handoff workflow
- **Key success factor:** Getting BOTH design and construction teams to see value. Design team needs QA/QC on their output. Construction team needs to review design output before building. The handoff is where most value is created
- **Adoption driver:** Design-construction handoff error prevention. Self-inflicted errors are the most painful — no one to blame but yourself
- **Adoption killer:** California jurisdictional code variation (hundreds of local amendments). Architecture/civil checks less mature than MEP
- **Expansion pattern:** Win civil at HQ → add architecture → construction team reviews design output → outsourced CAD QA (Sentinel VPS subsidiary)
- **Evidence:** 4Creeks — Phase 1 early, 33% adoption at month 1. On-site sprint planned for Phase 2

---

## By Discipline

### MEP Engineering
- **QA/QC focus:** Code compliance (NEC, ASHRAE), symbol accuracy, cross-discipline coordination, equipment sizing, circuit analysis
- **Key codes:** NEC (electrical), ASHRAE 62.1/90.1 (mechanical), IPC/UPC (plumbing)
- **Product maturity:** HIGH — core product area. Brandon built this at Syska
- **Deployment recommendation:** Start here at every multi-disciplinary firm. Fastest time-to-value

### Architecture
- **QA/QC focus:** Spatial compliance, egress, fire compartmentation, accessibility, planning/zoning, drawing consistency
- **Key codes:** IBC (building), ADA/ANSI A117.1 (accessibility), NFPA (fire), NCC Volume 1 (Australia)
- **Product maturity:** MEDIUM — 2D drawing checks work but code coverage is less deep than MEP
- **Deployment recommendation:** Deploy after MEP success at multi-disciplinary firms. For architecture-only firms (SJB), deploy with managed expectations

### Structural Engineering
- **QA/QC focus:** Load path integrity, connection details, reinforcement schedules, cross-referencing structural calcs to drawings
- **Key codes:** IBC structural provisions, AISC (steel), ACI 318 (concrete), NDS (wood)
- **Product maturity:** LOW — no structural deployments yet. GPD structural team observing
- **Deployment recommendation:** Wait for GPD Phase 2 results before deploying structural at other clients

### Civil Engineering
- **QA/QC focus:** Grading plans, utility layouts, stormwater management, jurisdictional compliance
- **Key codes:** Local municipal codes, state DOT standards, ADA site accessibility, stormwater regulations
- **Product maturity:** LOW — 4Creeks Phase 1 is the first civil deployment
- **Deployment recommendation:** Deploy at 4Creeks first. Learn jurisdictional complexity before expanding

---

## By Geography

### US — Northeast (NYC, Boston)
- **Code framework:** NYS Building Code (based on IBC), NYC Building Code (unique amendments), NEC, ASHRAE
- **Client profile:** Dense MEP engineering market. High-rise, data center, institutional projects
- **Notable:** Syska Hennessy HQ is here. Strongest market position
- **Deployment considerations:** NYC Building Code has unique amendments not in IBC — need NYC-specific checks

### US — Southeast (Florida, Georgia)
- **Code framework:** Florida Building Code (FBC — unique, not standard IBC adoption), NEC
- **Client profile:** Healthcare, public construction, coastal construction
- **Notable:** Auld & White is here. FBC has unique wind/hurricane requirements
- **Deployment considerations:** Florida Building Code is separate from IBC — needs specific coverage

### US — Midwest (Ohio)
- **Code framework:** Ohio Building Code (based on IBC with amendments), NEC
- **Client profile:** Large multi-disciplinary firms, industrial, infrastructure
- **Notable:** GPD Group HQ is here
- **Deployment considerations:** Standard IBC base works well. Industrial projects may need additional standards (API, ASME)

### US — West (California)
- **Code framework:** California Building Code (CBC — extensive amendments to IBC), CalGreen, local municipal codes (hundreds)
- **Client profile:** Design-build, civil engineering, seismic design considerations
- **Notable:** 4Creeks is here. Jurisdictional variation is extreme in California
- **Deployment considerations:** CBC amendments are extensive. Each municipality has unique requirements. Jurisdictional code database needed

### Australia
- **Code framework:** NCC (National Construction Code), AS (Australian Standards), state planning schemes
- **Client profile:** Architecture practices, residential and mixed-use focused
- **Notable:** SJB is here. First international market
- **Deployment considerations:** NCC is structurally different from IBC. Product investment required. Accessibility standards (AS 1428) differ from ADA. Fire safety (NCC Section C) approach differs from NFPA
