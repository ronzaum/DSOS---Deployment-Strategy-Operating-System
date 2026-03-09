# Building Codes & Standards — Knowledge Base

# Layer 1: Industry Knowledge

# Last Updated: 2026-03-08

---

## Overview

Building codes govern the design, construction, and occupancy of buildings. They exist to protect public health, safety, and welfare. For Structured AI, code compliance checking is a core product capability — the AI checks drawings against these codes automatically.

Understanding which codes are supported, which are gaps, and how jurisdictional complexity works is critical for deployment planning.

---

## 1. US Building Codes — Supported

### NEC (National Electrical Code) — NFPA 70

- **Coverage status:** SUPPORTED — core product area
- **What it covers:** Electrical installation requirements for buildings. Wiring methods, overcurrent protection, grounding/bonding, motor circuits, equipment sizing
- **Key articles deployed:**
  - Article 250 — Grounding and bonding (unlabeled ground bar detection)
  - Article 430 — Motors, motor circuits, controllers (fused disconnect requirements)
  - Article 110 — Requirements for electrical installations (working clearances)
  - Article 210 — Branch circuits
  - Article 220 — Branch-circuit, feeder, and service calculations
- **Update cycle:** Updated every 3 years. Current edition: NEC 2023 (NFPA 70-2023)
- **Deployment relevance:** MEP firms (Syska, GPD) use NEC daily. Contractors (AWC) check for NEC basics on received drawings. Strongest product area — Brandon built this at Syska

### ASHRAE Standards

- **Coverage status:** PARTIALLY SUPPORTED
- **What it covers:** HVAC, refrigeration, and building environment standards
- **Key standards deployed:**
  - ASHRAE 62.1 — Ventilation for Acceptable Indoor Air Quality (outdoor air rates per occupancy, e.g., 5 CFM/person for offices)
  - ASHRAE 90.1 — Energy Standard for Buildings (efficiency requirements)
- **Update cycle:** Continuously maintained. Current: ASHRAE 62.1-2022, ASHRAE 90.1-2022
- **Deployment relevance:** MEP firms for mechanical design. Important for sustainability-focused clients

### IBC (International Building Code)

- **Coverage status:** PARTIALLY SUPPORTED — basics only
- **What it covers:** Comprehensive building code covering structural, fire safety, egress, accessibility, energy, mechanical, plumbing. Adopted (with amendments) by most US states
- **Key sections deployed:**
  - Chapter 10 — Means of Egress (corridor widths, exit doors, stairway dimensions)
  - Chapter 11 — Accessibility (ADA compliance references)
  - Chapter 7 — Fire and Smoke Protection (fire-rated assemblies, compartmentation)
  - Chapter 12 — Interior Environment (ceiling heights, ventilation)
- **Update cycle:** Every 3 years. Current: IBC 2024
- **Deployment relevance:** Foundation code for all US building projects. Contractors (AWC) need egress and fire safety checks. Architecture firms need accessibility and planning compliance

---

## 2. US Building Codes — Gaps (Not Yet Supported)

### Structural Codes

- **AISC 360** — Specification for Structural Steel Buildings. Steel design, connections, member sizing
- **ACI 318** — Building Code Requirements for Structural Concrete. Reinforcement, formwork, concrete design
- **NDS** — National Design Specification for Wood Construction
- **Gap impact:** Cannot serve structural engineering teams (GPD structural team waiting for this). Critical for Phase 2 expansion at multi-disciplinary firms
- **Priority:** HIGH — needed for GPD Phase 2

### State-Specific Building Codes

- **California Building Code (CBC)** — Extensive amendments to IBC. Seismic requirements, CalGreen (green building), hundreds of local municipal amendments
- **Florida Building Code (FBC)** — Separate code system (not IBC-based). Unique wind/hurricane requirements. High-velocity hurricane zone provisions
- **New York City Building Code** — Unique amendments for high-rise, fire safety, energy. Different from NYS Building Code
- **Gap impact:** 4Creeks (California) and AWC (Florida) both affected. Jurisdictional variation is a known deployment friction
- **Priority:** MEDIUM — being scoped per client needs

### Plumbing Codes

- **IPC** (International Plumbing Code) / **UPC** (Uniform Plumbing Code)
- **Gap impact:** Cannot serve plumbing discipline within MEP firms
- **Priority:** LOW — MEP deployments focus on electrical and mechanical first

### Fire Protection Codes

- **NFPA 13** — Sprinkler systems. **NFPA 72** — Fire alarm systems. **NFPA 101** — Life Safety Code
- **Gap impact:** Fire protection engineering is a growing discipline. Syska has fire/life safety services
- **Priority:** MEDIUM — potential expansion for Syska

---

## 3. International Building Codes

### Australia — NCC (National Construction Code)

- **Coverage status:** IN PROGRESS — product team mapping NCC Volume 1
- **What it covers:** Building design and construction requirements for Australia. Two volumes: Volume 1 (commercial/multi-residential), Volume 2 (residential)
- **Key sections being mapped:**
  - Section C — Fire Resistance (fire compartmentation, egress, fire-rated construction)
  - Section D — Access and Egress (accessibility, egress paths, exits)
  - Section F — Health and Amenity (natural light, ventilation, sanitary facilities)
  - Section J — Energy Efficiency
- **Related standards:** AS 1428 (Access for people with disabilities), AS 1530 (Fire testing), AS 3600 (Concrete structures)
- **Deployment relevance:** SJB (Melbourne) requires NCC compliance. First international code. Unlocks Australian/NZ market
- **Key difference from IBC:** NCC uses a performance-based approach (outcomes) vs IBC's prescriptive approach (specific requirements). Checking performance compliance is harder than checking prescriptive requirements
- **Priority:** CRITICAL — blocking SJB deployment

### UK — Building Regulations

- **Coverage status:** NOT SUPPORTED
- **What it covers:** Approved Documents A-S covering structure, fire, accessibility, energy, etc.
- **Relevance:** No current UK clients but Structured AI has London origins. Potential future market
- **Priority:** LOW — no immediate client need

---

## 4. Jurisdictional Complexity

### How US Building Codes Work (Hierarchy)

1. **Model code** published by ICC (International Code Council) — IBC, IRC, IPC, IECC
2. **State adoption** — state legislature adopts model code with state-level amendments
3. **Local amendments** — municipalities add their own requirements on top of state code
4. **Result:** The "building code" for any project is a layered combination of model + state + local

### Why This Matters for Structured AI

- A code compliance check that passes at the IBC level may fail at the state or local level
- California has hundreds of local amendments across its municipalities
- New York City has a separate code from New York State
- Florida has its own code system entirely (not IBC-based)
- Each project has a specific jurisdiction — "check against the building code" means a different thing for every project

### Current Approach

- **US MEP (NEC, ASHRAE):** Supported at national level. NEC is adopted nationally with minimal state variation. ASHRAE is performance-based and jurisdiction-neutral
- **US Building (IBC):** Supported at model code level. State and local amendments not yet handled
- **California (CBC):** Being scoped for 4Creeks — top 10 jurisdictions by project volume
- **Australia (NCC):** Being mapped for SJB — national code, state variation is minimal

### Future Approach Needed

- Jurisdictional code database keyed by project location
- User selects jurisdiction per project, system applies correct code stack
- Priority jurisdictions determined by client portfolio analysis

---

## 5. Industry Standards (Non-Code)

### Professional Standards


| Standard          | Issuing Body                         | Relevance                                                              |
| ----------------- | ------------------------------------ | ---------------------------------------------------------------------- |
| AIA Standards     | American Institute of Architects     | Drawing standards, project delivery methods                            |
| ASHRAE Guidelines | ASHRAE                               | HVAC design guidelines beyond code minimums                            |
| IEEE Standards    | IEEE                                 | Electrical design for specific applications (data centers, industrial) |
| NFPA Standards    | National Fire Protection Association | Fire protection beyond IBC minimums                                    |


### Firm-Specific Standards

- Every AEC firm has internal drawing standards: symbol libraries, layer naming, title block formats, abbreviation conventions
- These are NOT building codes — they're quality and consistency standards
- Structured AI's Standards Enforcement feature handles these via indexing
- **Key learning from deployments:** Firms have multiple versions of their standards. Must index ALL versions (current + legacy). Multi-disciplinary firms have discipline-specific variants within the company-wide standard

---

## 6. Code Compliance in Practice

### What Engineers Actually Check


| Check Type                         | Frequency                     | Time Spent            | Error Rate (Manual)         |
| ---------------------------------- | ----------------------------- | --------------------- | --------------------------- |
| Code compliance (NEC, IBC, ASHRAE) | Every drawing set             | 2-4 hours per set     | 5-15% of violations missed  |
| Firm standards compliance          | Every drawing                 | 30-60 min per drawing | 10-20% of deviations missed |
| Cross-discipline coordination      | Weekly (coordination meeting) | 1-2 hours per meeting | 20-30% of conflicts missed  |
| Constructibility review            | Before submittal              | 1-2 hours per set     | Highly variable             |


### Where Errors Cost the Most


| Error Type                                          | Typical Cost               | Example                                           |
| --------------------------------------------------- | -------------------------- | ------------------------------------------------- |
| Code violation caught during inspection             | $5K-$50K rework            | Unlabeled ground bar (NEC 250) — fails inspection |
| Cross-discipline conflict found during construction | $10K-$200K change order    | Duct-beam conflict — 3-4 weeks delay              |
| Missing equipment connection                        | $50K-$500K+                | CRA system with no power source — massive rework  |
| Drawing error discovered by client                  | Loss of trust, repeat work | Spelling error, wrong scale — unprofessional      |


