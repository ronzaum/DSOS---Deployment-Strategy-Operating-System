---
client: Syska Hennessy Group
discipline: MEP
date: 2026-03-09
type: checklist
raw_file: data/signals/raw/2026-03-09-syska-hennessy-group-checklist.md
parsed: 2026-03-09 (re-run)
---

# Syska Hennessy Group — Checklist — 2026-03-09

## Summary
- **Items parsed:** 15
- **Already covered by product:** 3
- **Gaps identified:** 9
- **Config fixes:** 3

---

## Items

### Item 1: Verify circuit sizing and overcurrent protection coordination on all panel schedules

**Original:** "panel schedules - check that all circuits are sized right and breakers match. we keep getting comments back on this"
**Tags:** `MEP` + `pain-point` + `already-covered`

**In practice:** Panel schedules list every circuit — breaker amperage, conductor gauge, load — and must internally reconcile. AHJ reviewers flag breaker/conductor mismatches as a code violation. Syska notes repeat comments on this, meaning it's surviving their manual QA pass.
**Code / standard:** NEC 2023 Article 210 (branch circuits), Article 220 (load calculations), Article 240 (overcurrent protection). Overcurrent device must not exceed the ampacity of the conductor it protects (NEC 240.4).
**Typical failure mode:** Engineer sizes breaker to load but selects conductor from a different calculation pass. Breaker/conductor pairing doesn't match when the schedule is compiled. AHJ flags at plan check; resubmittal cycle costs 2–4 weeks.
**Product coverage:** SUPPORTED — NEC Articles 210, 220, 240 are core deployed scope. Panel schedule circuit sizing and overcurrent protection coordination is a primary product check. Brandon built this at Syska; this is the product's strongest area. Client may not realise this is already automated.

---

### Item 2: Confirm grounding and bonding connections are depicted on all panel schedules and distribution boards

**Original:** "verify grounding/bonding is shown on all panels. inspector always asks"
**Tags:** `MEP` + `pain-point` + `already-covered`

**In practice:** Inspectors require physical evidence that equipment grounding conductors and bonding jumpers are specified on drawings. A panel schedule omitting ground bar labeling or bonding callout fails inspection regardless of whether grounding was physically installed in the field.
**Code / standard:** NEC 2023 Article 250 — Grounding and Bonding. Specifically §250.28 (main bonding jumper), §250.66 (grounding electrode conductor sizing), §250.122 (equipment grounding conductor sizing).
**Typical failure mode:** Ground bar shown on panel layout but not labeled or sized on the schedule. Bonding jumper shown schematically but not called out by wire gauge. Inspector flags at rough-in; work stops until drawing is revised and reinspected.
**Product coverage:** SUPPORTED — NEC Article 250 grounding and bonding, including unlabeled ground bar detection, is explicitly listed as a core deployed check. This is the product's flagship capability at Syska.

---

### Item 3: Verify duct sizes on drawings are consistent with mechanical load calculations

**Original:** "duct sizes - make sure they match the calc. last project someone updated the calcs but forgot to update drawings"
**Tags:** `MEP` + `pain-point` + `product-gap`

**In practice:** Mechanical engineers size ducts via load calculations (Manual D, HAP, Trane Trace). When design iterations revise the calculation — equipment substitutions, zone changes, addenda — the drawings sometimes lag. The GC fabricates duct from the drawing, not the calc; field airflow performance fails at commissioning.
**Code / standard:** ASHRAE 62.1-2022 (ventilation rates drive duct sizing); IMC Chapter 6 (duct construction). No single code article governs drawing-to-calculation consistency — this is a QA/QC coordination check, not a code check.
**Typical failure mode:** Addendum revises HVAC zone load; engineer updates the calculation model but issues drawings without redlining duct sizes. GC fabricates undersized duct. Commissioning finds airflow shortfall at TAB. Duct modification in finished ceiling: $10K–$50K.
**Product coverage:** NOT SUPPORTED — drawing-to-calculation cross-referencing requires ingesting calculation files alongside drawings. Noted as a future structural capability in the knowledge base; no indication it's deployed for MEP mechanical calculations.

---

### Item 4: Verify minimum equipment clearances are dimensioned on drawings for HVAC units and mechanical room equipment

**Original:** "equipment clearances - MEP needs minimum clearances shown, this is a constant issue especially for HVAC units in mechanical rooms"
**Tags:** `MEP` + `pain-point` + `product-gap`

**In practice:** Code and manufacturer requirements mandate minimum clearances around HVAC equipment for service access, airflow, and safety. Mechanical rooms pack multiple pieces of equipment into constrained space. Engineers frequently show the equipment footprint but omit clearance dimensions — drawings pass visual review but fail field constructibility.
**Code / standard:** NEC 2023 Article 110.26 (working clearances for electrical equipment); IMC Chapter 3 (mechanical equipment service clearances); manufacturer installation requirements (model-specific, vary widely).
**Typical failure mode:** Mechanical room plan shows AHU, boiler, and pumps fitting within the footprint — but without clearance annotations. GC installs to plan. Service technician cannot access unit. Owner demands modification post-occupancy: $20K–$100K in built-out space.
**Product coverage:** PARTIALLY SUPPORTED — NEC Article 110 working clearances are deployed for electrical equipment. HVAC/mechanical equipment clearance checking (IMC-based and manufacturer-based) is not confirmed as covered. This is a gap on the mechanical side of MEP.

---

### Item 5: Verify outdoor air ventilation rates comply with ASHRAE 62.1 current edition; flag drawings using outdated rate values

**Original:** "check ventilation rates match ASHRAE. we use 62.1 but some engineers still default to the old numbers"
**Tags:** `MEP` + `pain-point` + `config-fix`

**In practice:** ASHRAE 62.1 specifies minimum outdoor air rates per occupancy type (e.g., offices: 5 CFM/person + 0.06 CFM/ft²). The standard is updated periodically with revised values. Engineers working from memory or old templates use superseded rates — creating a compliance gap that isn't visually obvious on the drawing.
**Code / standard:** ASHRAE 62.1-2022 — Ventilation for Acceptable Indoor Air Quality. Tables 6.2.2.1 and 6.2.2.2 set outdoor air rates by occupancy. IMC adopts ASHRAE 62.1 by reference.
**Typical failure mode:** Engineer specifies 15 CFM/person for conference rooms from memory (outdated rule of thumb) rather than the 62.1-2022 composite rate. Building passes design review, fails commissioning LEED ventilation credit check. Mechanical system reconfiguration: $5K–$30K.
**Product coverage:** PARTIALLY SUPPORTED — ASHRAE 62.1 is listed as deployed. Whether the system checks against the current edition (62.1-2022 vs older) depends on deployment configuration. Confirmable with the product team — likely a config adjustment to pin the correct edition, not new development.

---

### Item 6: Verify domestic water pipe sizing against total fixture unit count, including fixtures added by addenda

**Original:** "pipe sizing for domestic water - verify against fixture count. someone always forgets to count the new fixtures when there's an addendum"
**Tags:** `MEP` + `workflow-gap` + `product-gap`

**In practice:** Domestic water pipe sizing uses the fixture unit method (WSFU). Each fixture type carries an assigned WSFU value; pipe sizes are selected from code tables based on cumulative load. When addenda add fixtures, the pipe sizing must be recalculated. This step is commonly skipped, leaving undersized supply mains.
**Code / standard:** IPC 2021 Chapter 6 (water supply and distribution); Table 604.3 (pipe sizing based on fixture units). UPC Chapter 6 is equivalent for UPC jurisdictions.
**Typical failure mode:** Addendum adds 8 fixtures on a floor. Engineer updates fixture schedule but not pipe sizing calcs or drawings. Undersized supply main causes low pressure at fixtures — identified at commissioning. Pipe replacement in finished walls: $50K–$150K.
**Product coverage:** NOT SUPPORTED — plumbing codes (IPC/UPC) are listed as a known product gap. MEP deployments focus on electrical and mechanical first. Pipe sizing verification against fixture count is not a current capability.

---

### Item 7: Verify overcurrent protection coordination on all switchgear and distribution boards per NEC requirements

**Original:** "NEC compliance check on all switchgear and distribution boards - overcurrent protection coordination"
**Tags:** `MEP` + `feature-request` + `already-covered`

**In practice:** Overcurrent protection coordination ensures that a fault in a downstream circuit trips the nearest upstream protective device, not a higher-level device. Without coordination, a branch fault can trip the main breaker for the entire floor or building. Checking requires verifying the trip curve relationship between series-connected devices.
**Code / standard:** NEC 2023 Article 240 (overcurrent protection); Article 230.95 (ground fault protection of equipment); Article 408 (switchboards, switchgear, and panelboards). IEEE 242 recommended practice applies for coordination studies.
**Typical failure mode:** Specifying breakers without verifying selectivity with upstream devices. Fault at branch panel trips main distribution board breaker. Entire floor loses power. Requires post-event coordination study and possible device replacement: $30K–$200K.
**Product coverage:** SUPPORTED — NEC Article 240 overcurrent protection and Article 408 switchgear/distribution equipment are explicitly listed as core deployed checks. This is a primary Structured AI capability. Client is describing a workflow where the product adds direct value.

---

### Item 8: Verify fire damper callouts are provided at all duct penetrations through fire-rated wall and floor assemblies

**Original:** "make sure all duct penetrations through fire-rated walls are noted with proper damper callouts, this gets missed constantly"
**Tags:** `fire-life-safety` + `pain-point` + `product-gap`

**In practice:** Any duct penetrating a fire-rated wall or floor/ceiling assembly must have a listed fire damper (or combination fire/smoke damper) installed and called out on the mechanical drawing with UL listing reference. Missing callouts mean the penetration is unprotected — a life safety violation that fails inspection and requires field installation in a finished assembly.
**Code / standard:** IBC 2024 Section 717 (fire and smoke dampers); NFPA 90A (installation of air-conditioning and ventilating systems); UL 555 (fire dampers listing). Exemptions exist for specific shaft wall constructions.
**Typical failure mode:** Mechanical engineer routes duct through rated walls but omits damper symbols and callouts — common when routing is adjusted late in design. Inspector flags during rough-in. Dampers must be cut into already-framed and partially closed walls: $5K–$40K per occurrence.
**Product coverage:** PARTIALLY SUPPORTED — IBC Chapter 7 (fire and smoke protection) is within product scope. However, fire damper callout detection at duct penetrations is a cross-discipline check — requires reading the mechanical plan (duct routing) and the architectural plan (fire-rated wall locations) simultaneously. Unclear if this specific cross-discipline check is deployed. Product gap until confirmed otherwise.

---

### Item 9: Check electrical conduit routing for conflicts with structural members

**Original:** "conduit routing - check for conflicts with structure, we had a beam clash last month that wasnt caught until the GC flagged it"
**Tags:** `coordination` + `pain-point` + `product-gap`

**In practice:** Electrical conduit runs through the ceiling plenum space shared with structural beams, joists, and other MEP. On 2D drawings, each discipline draws independently. Conduit-beam conflicts are invisible until the GC overlays drawings — or until the trade contractor arrives on site.
**Code / standard:** No specific code — this is a constructibility and coordination issue. NEC Article 300 governs conduit installation methods (bend allowances, fill limits) which can be affected by routing constraints around structure.
**Typical failure mode:** Electrical designer routes conduit at an elevation that intersects a structural beam web. Conflict isn't caught in design. GC identifies conflict when steel is erected. Electrical rerouted — additional conduit, fittings, junction boxes, rescheduled crews: $10K–$200K.
**Product coverage:** PARTIALLY SUPPORTED — Structured AI's cross-discipline coordination checks are described in the knowledge base. However, conduit-structural beam conflict detection in 2D drawings requires reading electrical plans and structural framing plans simultaneously at matching elevations. Whether this specific check type is deployed is not confirmed. High-value gap to resolve.

---

### Item 10: Verify mechanical equipment schedules are consistent with plan drawings for model numbers, capacities, and equipment designations

**Original:** "verify mechanical equipment schedules are consistent with what's shown on plan - model numbers, capacities"
**Tags:** `MEP` + `workflow-gap` + `product-gap`

**In practice:** Mechanical equipment schedules list equipment by designation, model number, and performance data. The plan drawing must reference the same equipment with consistent tags and capacities. Discrepancies appear when schedules are updated (equipment substitution, value engineering) but plan notations are not — or vice versa.
**Code / standard:** No single code article — this is a drawing coordination standard. IBC and IMC require that construction documents accurately represent the equipment being installed. AIA drawing standards recommend consistent equipment tagging between schedules and plans.
**Typical failure mode:** Equipment substitution late in design. Mechanical schedule updated with new model. Plan symbol still shows old capacity or tag. Contractor orders from schedule (correct); inspector or commissioning agent finds plan shows something different. RFI and potential delay.
**Product coverage:** UNKNOWN — schedule-to-plan consistency checking is conceptually within Structured AI's drawing review scope, but cross-referencing equipment schedules against plan designations for MEP equipment has not been confirmed in the knowledge base. Requires clarification from the product team.

---

### Item 11: Cross-check plumbing isometric drawings against plan drawings for consistency of layout and pipe routing

**Original:** "plumbing isometrics cross-check vs plan - are they actually showing the same thing"
**Tags:** `MEP` + `workflow-gap` + `product-gap`

**In practice:** Plumbing isometrics show the same piping system in 3D schematic form for inspection and permit purposes. Discrepancies between isometric and plan arise when one is updated without updating the other — common when different drafters produce each view.
**Code / standard:** IPC 2021 requires isometric drawings for complex systems in many jurisdictions (§106.3.3). No specific code governs consistency between isometric and plan — ambiguity creates RFIs rather than code violations.
**Typical failure mode:** Riser diagram shows a 3" main; plan shows a 4" main. Inspector reviews the isometric, sees a configuration that doesn't match the plan, stops the permit. Drawing revision and re-review: 1–3 weeks delay.
**Product coverage:** NOT SUPPORTED — plumbing is a known product gap. Cross-referencing isometrics against plans also requires understanding both 2D plan and schematic pseudo-3D drawing types simultaneously. Not a current product capability.

---

### Item 12: Verify exhaust airflow rates for toilet rooms, kitchens, and other exhaust-required spaces match project specifications and code minimums

**Original:** "exhaust rates for bathrooms, kitchens, etc - match spec"
**Tags:** `MEP` + `workflow-gap` + `config-fix`

**In practice:** Code sets minimum exhaust rates per space type (ASHRAE 62.1 Table 6.5: e.g., 70 CFM per toilet room). Project specifications then set project-specific rates that may exceed code minimums. Drawings must satisfy both the code floor and the spec requirement. Engineers often copy rates from previous projects without checking against the current spec.
**Code / standard:** ASHRAE 62.1-2022 Table 6.5 (exhaust rates by space type); IMC 2021 Table 403.3.1.1; IBC 2024 Section 1202.7 (toilet room exhaust). Project specifications Division 23 set project-specific minimums.
**Typical failure mode:** Template spec requires 75 CFM per water closet. Engineer specifies 50 CFM fans from a prior project template. Spec review during submittals flags the discrepancy. Fan replacement required: $3K–$15K per space.
**Product coverage:** PARTIALLY SUPPORTED — ASHRAE 62.1 is deployed. The code minimum check (ASHRAE 62.1 Table 6.5 exhaust rates) is likely in scope. Spec-to-drawing cross-referencing requires the project specification to be a known input — a configuration question, not new product development.

---

### Item 13: Verify all electrical symbols are drawn from the current Syska Hennessy standard symbol library; flag legacy symbols

**Original:** "check all electrical symbols are consistent - we have a few engineers still using the old symbol library"
**Tags:** `general` + `pain-point` + `config-fix`

**In practice:** Firms maintain internal drawing standards including symbol libraries for electrical elements (outlets, switches, panels, equipment tags). When standards are updated, engineers on legacy projects or returning from leave carry forward outdated symbol sets. Mixed symbol versions create contractor ambiguity about device type.
**Code / standard:** No code requirement — this is a firm standard enforcement issue. AIA drawing standard conventions apply for drawing legibility.
**Typical failure mode:** Engineer copies a block from a 2018 project. Legacy outlet symbol differs from current standard in meaning. Contractor installs wrong device type (e.g., standard outlet where GFCI is required). Inspector flags. Field correction: $500–$5K per occurrence plus re-inspection.
**Product coverage:** PARTIALLY SUPPORTED — Standards Enforcement (indexing firm-specific symbol libraries and flagging deviations) is a listed Structured AI feature. However, this requires Syska's current symbol library to be indexed and legacy version(s) identified. Once configured, it's a direct product capability — config-fix, not a product gap.

---

### Item 14: Verify lighting power density complies with ASHRAE 90.1 before project submittal

**Original:** "ASHRAE 90.1 lighting power density — nobody checks this until the commissioning agent flags it"
**Tags:** `MEP` + `workflow-gap` + `product-gap`

**In practice:** ASHRAE 90.1 sets maximum allowed W/ft² for lighting by space type. The lighting designer specifies fixtures and quantities; LPD compliance requires summing total connected load from the fixture schedule and dividing by floor area per space. This calculation is skipped during design review because no one is explicitly assigned to it — until the commissioning agent runs it post-construction.
**Code / standard:** ASHRAE 90.1-2022 Section 9.6 (lighting power limits); Table 9.5.1 (LPD limits by space type). Referenced in IECC (International Energy Conservation Code) by most jurisdictions.
**Typical failure mode:** Lighting is designed to aesthetic and egress requirements, but LPD is never calculated during design. Commissioning finds total installed power exceeds ASHRAE 90.1 limit by 15%. Fixture replacement or dimming control upgrade post-construction: $20K–$100K depending on building size.
**Product coverage:** PARTIALLY SUPPORTED — ASHRAE 90.1 is listed as deployed. However, LPD calculation requires reading the fixture schedule (type, wattage, count per space) and computing W/ft² — a computation beyond symbol detection. Knowledge base lists ASHRAE 90.1 as "partially supported" without confirming LPD specifically. Gap until product team confirms this calculation is implemented.

---

### Item 15: Verify mechanical and electrical equipment located in floodplain areas is identified on drawings with base flood elevation noted

**Original:** "any equipment in the floodplain? should be shown on drawings with elevation noted"
**Tags:** `civil` + `feature-request` + `product-gap`

**In practice:** In FEMA-designated flood zones, mechanical and electrical equipment must be installed above the base flood elevation (BFE) or flood-proofed. The drawings must show the BFE and the installed equipment elevation to demonstrate compliance for permit. Missing callouts result in instant permit rejection in flood-zone jurisdictions.
**Code / standard:** IBC 2024 Section 1612 (flood loads); ASCE 7-22 Chapter 5 (flood design requirements); ASCE 24 (Flood Resistant Design and Construction); FEMA NFIP regulations (44 CFR Part 60). Specific BFE determined by FEMA FIRM maps — project- and site-specific.
**Typical failure mode:** MEP engineer designs equipment layout without reference to the site's FEMA flood zone designation. Electrical switchgear placed in basement mechanical room below BFE with no elevation annotation. Building official flags it; equipment must be relocated or room flood-proofed: $50K–$500K.
**Product coverage:** NOT SUPPORTED — floodplain compliance requires cross-referencing FEMA FIRM maps against the project site location, plus jurisdictional floodplain ordinances. External data integration not in current scope. Civil/site checks are listed as future scope. ASCE 24 and FEMA NFIP are not in the knowledge base — knowledge gap precedes product gap.

---
