# Structured AI — Competitive Landscape

**Last updated:** 2026-03-08

---

## Threat Assessment Summary

| Company | Threat Level | Reason |
|---------|-------------|--------|
| **Nomic AI** | 5/5 — HIGHEST | Direct competitor. 380+ building codes. QA/QC + submittals + RFP. $17M raised (Coatue, Contrary). More funded, broader features. |
| **Firmus AI** (acq. Nemetschek) | 4/5 — HIGH | 2D drawing risk analysis. Acquired by Bluebeam's parent company. Now has platform distribution. |
| **Articulate** (YC F25) | 3/5 — MODERATE | Same YC batch. Clash detection + compliance. But only 2 people, earlier stage, targets GCs not designers. |
| **Autodesk** (platform) | 3/5 — MEDIUM-TERM | Building AI into Revit/ACC. But slow-moving, generalist. AEC Data Model API actually enables Structured. |
| **UpCodes** | 2/5 — LOW-MODERATE | Code research tool, not drawing review. Different product. Copilot Intelligence is text-based, not visual. |
| **Trunk Tools** | 2/5 — LOW-MODERATE | Construction-phase focus. $69.9M raised. Could move upstream into design QA. |
| **PermitFlow** | 1/5 — MARKET VALIDATOR | Permitting, not design QA. $54M raise validates AEC AI investor appetite. |

---

## 1. Direct Competitors

### Nomic AI — MOST SIGNIFICANT THREAT

| Field | Detail |
|-------|--------|
| **Website** | nomic.ai |
| **What they do** | Purpose-built AI for AEC. Understands 380+ building codes and standards. Automates code compliance, drawing QA/QC, submittal review, RFP responses. |
| **Funding** | $17M Series B (Coatue Management, Contrary Capital, Betaworks) |
| **Size** | Not confirmed publicly |
| **Product** | Code compliance analysis, drawing QA/QC, submittal review, RFP response automation, historical precedent lookup |
| **Key difference from Structured** | Broader feature set (submittals, RFPs). More codes covered (380+ vs unspecified). More funded ($17M vs ~$1M). |

**Why they're the biggest threat:**
- Overlaps on core product (code compliance + drawing QA/QC)
- Significantly more funded
- 380+ building codes is a major data moat claim
- Submittal review and RFP automation are adjacent features Structured doesn't have yet
- Series B suggests product-market fit and traction

**Where Structured may differentiate:**
- Structured's computer vision / symbol interpretation on drawings may be more advanced
- Structured's FDE model means deeper client embedding
- Structured's cross-discipline review (MEP + structural + civil + architectural) may be broader
- Firm-specific standards learning is a different approach than just code compliance

**IMPORTANT NOTE:** The existing dossier listed "Nomic AI" as "Unstructured data organization + AI models" with "$17M Series A" and described it as "Developer platform, not AEC-specific product." This appears to be a CONFUSION between two companies called Nomic. The AEC-focused Nomic AI (nomic.ai) IS an AEC-specific platform. Verify whether the Crunchbase listing refers to the same entity or a different company (there is also a Nomic.ai that does data visualization/embeddings, founded by Atlas team).

**Sources:** [Nomic AI Platform](https://www.nomic.ai/platform)

---

### Firmus AI — ACQUIRED BY NEMETSCHEK/BLUEBEAM

| Field | Detail |
|-------|--------|
| **Website** | firmus.ai |
| **HQ** | Tel Aviv, Israel |
| **What they do** | Analyzes 2D construction drawing PDFs for design risks, missing info, scope gaps, inconsistencies |
| **Size** | 35 employees |
| **Funding** | $11.5M raised before acquisition |
| **Acquired by** | Nemetschek Group (parent company of Bluebeam) |

**Why they matter:**
- Direct competitor on 2D drawing review
- Now backed by Nemetschek — one of the largest AEC software companies
- Bluebeam Revu is widely used for PDF markup in construction — Firmus could be integrated directly
- Platform distribution via Bluebeam gives them access Structured doesn't have

**Where Structured may differentiate:**
- Structured does 3D model QC (Revit) not just 2D PDFs
- Structured covers code compliance, not just design risk/gaps
- Structured's FDE model means customization Firmus may not offer
- Firmus being acquired may slow innovation (corporate integration)

**Sources:** [Firmus AI](https://firmus.ai/), [Calcalist acquisition report](https://www.calcalistech.com/ctechnews/article/hj3e2up9lg)

---

### Articulate — YC F25 (SAME BATCH)

| Field | Detail |
|-------|--------|
| **Website** | usearticulate.com |
| **What they do** | AI-powered automatic construction drawing clash detection and code compliance analysis |
| **Founded** | 2025, San Francisco |
| **Size** | 2 employees (founder Milind Sagaram) |
| **Funding** | YC only (~$500K) |
| **Founder** | Milind Sagaram — ex-SpaceX, Northrop Grumman, BMW |

**What they detect:**
- Coordination issues between trades
- Missing information on drawings
- Dimension discrepancies
- Code compliance problems
- Auto-generates RFIs

**Key differences from Structured:**
- Articulate targets **general contractors** (downstream). Structured targets **design engineering firms** (upstream).
- Articulate integrates with **Procore** (construction PM). Structured integrates with **Revit, Word, Excel, SharePoint** (design tools).
- Articulate uses **three leading AI models combined** for accuracy. Structured uses **proprietary vision model** trained on engineering symbols.
- Structured also does **document automation and specs sync** — broader product scope.
- Structured has **5 named clients and ~$440K revenue**. Articulate appears much earlier stage (2 employees).

**Long-term vision:** Aims to become a "Lovable for architecture" — generate safe, buildable, code-compliant buildings from text prompts.

**Assessment:** Same problem space, different buyer. Less of a direct threat than Nomic AI, but worth watching. Could be a future acquisition target or merge candidate.

**Sources:** [Articulate YC](https://www.ycombinator.com/companies/articulate), [usearticulate.com](https://usearticulate.com/)

---

### UpCodes — Code Research Platform

| Field | Detail |
|-------|--------|
| **Website** | up.codes |
| **What they do** | AI platform for building code research and compliance |
| **Funding** | ~$7.6-8M total. Series A ($3.5M, May 2023, led by Building Ventures) |
| **Size** | ~30 employees |
| **Valuation** | Estimated $20M |

**Platform scale:**
- 6,000+ state and city codes unified
- 5M+ code sections indexed
- 1,700+ state and city codes
- 160,000+ local amendments
- ~800,000 monthly active users
- Estimated valuation ~$20M

**Copilot Intelligence features:**
- Project Memory (carries context across sessions)
- AI-generated compliance checklists with code references
- Document/image uploads for tailored answers
- 93% code compliance accuracy (2x generic AI)

**Key difference from Structured:**
- UpCodes is a **code research/lookup tool** (text-based code interpretation)
- Structured AI reviews **actual drawings and models** (vision-based)
- UpCodes helps you understand codes; Structured checks your drawings against codes
- UpCodes does NOT do drawing review, clash detection, or Revit model analysis

**Assessment:** Different product category. UpCodes is a research tool; Structured is a QA/QC automation tool. They could be complementary rather than competitive.

**Sources:** [UpCodes Copilot](https://up.codes/features/ai), [TechCrunch](https://techcrunch.com/2023/05/30/upcodes-copilot-series-a/)

---

### CodeComply.ai — Automated Plan Review

| Field | Detail |
|-------|--------|
| **What they do** | Automated plan review for permitting |
| **Funding** | $2M seed |
| **Focus** | Plan review / permitting process, not design QA |

**Key difference:** Focused on the permitting/plan review submission process. Government-facing, not engineering-firm-facing. Different buyer, different workflow stage.

---

### mbue — Architectural QA/QC

| Field | Detail |
|-------|--------|
| **What they do** | AI-powered QA/QC platform focused on architectural review; automatically catches drawing errors |
| **Notable claim** | Single-digit changes saving customers over $100K |
| **Overlap** | MODERATE — similar QA/QC thesis but architecture-focused, not MEP/structural |

**Source:** BuiltWorlds 2025 AI/ML Conference Demo Day

---

### struct.digital — Document Analysis

| Field | Detail |
|-------|--------|
| **Product** | struct.answer — AI document analysis for construction documents |
| **Features** | Knowledge retrieval, report generation, onboarding use cases |
| **Overlap** | LOW-MODERATE — document analysis, not drawing QA/QC |

**Source:** BuiltWorlds 2025 AI/ML Conference

---

### Modalina AI — Jobsite Vision

| Field | Detail |
|-------|--------|
| **What they do** | Vision-AI agents for jobsite visual data, turning imagery into QA and logistics insights |
| **Overlap** | LOW — field/construction phase, not design phase |

---

### Riskpector QA — Revit Plugin

| Field | Detail |
|-------|--------|
| **What they do** | AI-powered QA/QC Revit plugin that runs tests for clashes and design compliance |
| **Distribution** | Autodesk App Store |
| **Overlap** | MODERATE — similar QA/QC function inside Revit, but plugin vs full platform |

---

### InspectMind — Field Reports

| Field | Detail |
|-------|--------|
| **What they do** | AI-powered field report automation |
| **Overlap** | LOW — post-design/construction phase focus |

---

## 2. Platform Owners Building AI (Existential Risk)

### Autodesk — THE PLATFORM RISK

**Current AI capabilities:**
- **Autodesk Assistant:** Conversational AI being embedded in Revit, AutoCAD, Civil 3D, Fusion, Vault. Can automate compliance checking in AutoCAD (demonstrated at Autodesk University). Revit integration via Autodesk Assistant in beta launching ~2026.
- **Model Checker for Revit:** Already exists — automatically checks Revit models against BIM requirements with pre-built checksets. Rule-based, NOT AI-powered.
- **AEC Data Model API:** Breaks monolithic RVT/DWG files into granular object data. Enables third-party AI tools (like Structured AI) to access richer data.

**Risk assessment:**
- **MEDIUM-TERM risk, not immediate.** Autodesk is building compliance checking into its platform, but it's generalist and slow-moving.
- The AEC Data Model API actually **enables** startups like Structured AI — it gives them programmatic access to model data they couldn't get before.
- Autodesk's approach is **horizontal** (across all use cases); Structured AI's is **vertical** (deep domain-specific QA/QC).
- Historical pattern: Autodesk acquires successful AEC startups rather than building in-house (PlanGrid, BuildingConnected, Spacemaker).

**Possible outcomes:**
1. Autodesk builds good-enough QA/QC into Revit → threat to Structured
2. Autodesk's AI remains generic → Structured wins on depth
3. Autodesk acquires Structured or a competitor → exit opportunity

**Sources:** [AEC Magazine](https://aecmag.com/features/autodesk-shows-its-ai-hand/), [Autodesk Assistant](https://www.autodesk.com/solutions/autodesk-ai/autodesk-assistant)

---

### Bluebeam / Nemetschek Group

- **Bluebeam Revu** is the dominant PDF markup tool in construction
- **Nemetschek acquired Firmus AI** (direct Structured competitor — see above)
- This means a direct competitor now has distribution through one of the most widely used AEC tools
- **Risk level:** HIGH via Firmus integration, not Bluebeam itself

### Procore

- Construction management platform with AI features
- Articulate integrates with Procore (not Structured)
- **No specific QA/QC AI moves identified** — more focused on project management, field, and financial workflows
- **Risk level:** LOW for now

### Bentley Systems

- iTwin platform for digital twins
- AI capabilities growing but focused on infrastructure (roads, bridges, utilities) more than building design
- **Risk level:** LOW

---

## 3. Adjacent Companies (Different Workflow Stage)

### PermitFlow — MARKET VALIDATOR

| Field | Detail |
|-------|--------|
| **What they do** | AI that automates the entire pre-construction permitting workflow |
| **Founded** | 2021, NYC |
| **Funding** | $54M Series B (Dec 2025, led by Accel). Total $90.5M raised. ~$500M valuation. |
| **Overlap** | LOW — permitting is government-facing, not engineering-firm-facing |

**Why they matter:**
- $90.5M raised / $500M valuation validates massive investor appetite for AEC AI
- Adjacent in the pre-construction workflow — permits come after design QA/QC
- Shows the "construction's biggest bottleneck" narrative resonates with top-tier VCs (Accel)
- Could be a partnership opportunity (Structured checks drawings → PermitFlow submits for permits)

**Sources:** [AlleyWatch](https://www.alleywatch.com/2025/12/permitflow-permit-automation-software-construction-ai-platform-francis-thumpasery/)

---

### Trunk Tools — Construction Document AI

| Field | Detail |
|-------|--------|
| **What they do** | AI for construction project management. TrunkReview scans drawing revisions. TrunkSubmittal reviews submittals. |
| **Funding** | $69.9M raised (Series B). NYC-based. |
| **Overlap** | LOW-MODERATE — construction-phase focus, not design-phase QA/QC |

**Sources:** [Trunk Tools](https://trunktools.com/), [CNBC](https://www.cnbc.com/2025/08/01/trunk-tools-ai-reduce-construction-error-waste.html)

---

### Other Adjacent Companies

| Company | Focus | Overlap with Structured |
|---------|-------|------------------------|
| **Togal.AI** | AI-powered takeoff/estimating from drawings | LOW — estimating, not QA/QC |
| **Buildots** | Computer vision for construction progress tracking | LOW — field/construction phase |
| **OpenSpace** | 360° capture + AI for construction documentation | LOW — field capture |
| **Doxel** | AI construction progress tracking | LOW — field/construction phase |
| **Boon** | AI workflow automation for construction | LOW — broad construction workflows |
| **Bynaus** | Field activity capture → documentation | LOW — field-focused |
| **Constructable** | All-in-one construction management | LOW — project management |
| **Alice Technologies** | AI construction scheduling/simulation | LOW — scheduling |
| **nPlan** | AI construction planning and risk | LOW — planning/risk |
| **Dusty Robotics** | Robotic layout from BIM | LOW — hardware + field |
| **Briq** | AI financial automation for construction | LOW — financial |
| **Document Crunch** | AI contract/spec analysis for risk | LOW-MODERATE — document analysis but contracts, not drawings |
| **Drawer AI** | Electrical quantity takeoffs from PDFs | LOW — estimation, not QA/QC |

---

## 4. Structured AI's Competitive Positioning

### Where Structured Is Strongest

1. **Embedded in design tools** — Revit, Word, Excel, SharePoint. Not a new platform.
2. **Computer vision on drawings** — interprets engineering symbols, not just text
3. **Cross-discipline review** — MEP + structural + civil + architectural simultaneously
4. **Firm-specific standards learning** — adapts to each client's conventions
5. **Forward deployed engineer model** — deep customization per firm
6. **Origin story credibility** — built inside a top MEP firm (Syska)

### Where Structured Is Vulnerable

1. **Funding gap** — ~$1M raised vs Nomic's $17M, Trunk Tools' $69.9M, PermitFlow's $90.5M
2. **Narrow code coverage** — NEC, ASHRAE mentioned but no enumerated list. Nomic claims 380+ codes.
3. **Platform risk** — Autodesk building AI into Revit. Firmus acquired by Bluebeam's parent.
4. **Scalability** — FDE model is high-touch, high-cost. Hard to scale without domain experts (which they're hiring for).
5. **Single-discipline concentration** — most clients appear to be MEP-focused. Cross-discipline promise not yet proven at scale.
6. **Team experience** — youngest, least-funded team among direct competitors. No senior AEC operator.

---

## 5. AEC AI Market Context

### Market Size

| Source | 2025-2026 | 2030-2034 | CAGR |
|--------|-----------|-----------|------|
| Precedence Research | $2.18B (2026) | $20.6B (2034) | 32.76% |
| Mordor Intelligence | $11.1B (2025) | $24.3B (2030) | 16.9% |
| SNS Insider | $5.13B (2025) | $33.31B (2033) | 26.38% |
| Fortune Business Insights | $4.86B (2025) | $22.68B (2032) | 24.6% |

North America contributes ~43% of the global market.

**Structured AI's addressable slice (FYI Combinator estimates):**
- AEC design services: ~$108B (2023)
- Construction and design software: ~$11B (2024)
- BIM software: $8-9B (2024)
- QA/coordination TAM (~10-25% of BIM): ~$0.85-2.1B/year

**Additional market data:**
- Global AI in construction: $3.93B (2024), 24.6% CAGR to 2035
- $50B invested in AEC technology 2020-2022 (85% increase over prior period)
- Construction labor vacancies doubled 2017-2023
- 40% of pre-2020 AEC workforce on track to retire by 2030
- Global infrastructure demand projected to grow 70% by 2040 ($22T market)

### Industry Signals

- $177B annual cost of fixing late-discovered construction mistakes (Structured AI's core problem)
- AEC represents 5%+ of US GDP
- ENR Top 500 firms with in-house innovation teams: 25% → 70% in last 3 years
- Everyone using ChatGPT → knows change is coming → more open to AI
- PermitFlow's $500M valuation validates the construction AI category for VCs

### YC AEC/Construction Companies

- **Structured AI** (F25) — QA/QC, code compliance, document sync
- **Articulate** (F25) — clash detection, code compliance, RFI generation
- Both in the same batch, similar problem space, different buyer
