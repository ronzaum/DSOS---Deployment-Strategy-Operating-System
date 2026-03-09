---
client: Syska Hennessy Group
discipline: MEP
date: 2026-03-09
type: checklist
raw_file: data/signals/raw/2026-03-09-syska-hennessy-group-checklist.md
parsed: 2026-03-09
---

# Syska Hennessy Group — checklist — 2026-03-09

## Summary
- **Items parsed:** 15
- **Already covered by product:** 5
- **Gaps identified:** 7
- **Config fixes:** 2

---

## Items

### Item 1: Verify circuit sizing and overcurrent protection coordination on all panel schedules

**Original:** "panel schedules - check that all circuits are sized right and breakers match. we keep getting comments back on this"
**Tags:** `MEP` + `pain-point` + `already-covered`

**In practice:** During QA/QC, engineers review panel schedules to confirm that every branch circuit conductor is sized for the load it serves and that the upstream overcurrent protective device (breaker or fuse) is rated correctly. Mismatches between conductor ampacity and breaker rating are one of the most common NEC violations caught during electrical plan check.
**Code / standard:** NEC 2023 — Article 210 (Branch Circuits), Article 220 (Load Calculations), Article 240 (Overcurrent Protection). Breaker-conductor sizing coordination is a direct NEC 240.4 requirement.
**Typical failure mode:** Engineer sizes the circuit for the design load but selects a standard breaker size that exceeds the conductor's ampacity. Common under deadline pressure when the schedule is auto-populated from a template. Results in plan check comments and resubmittal delays.
**Product coverage:** SUPPORTED — NEC Articles 210, 220, 240 are in core product scope. Structured AI checks panel schedule circuit sizing and overcurrent protection coordination automatically. Client may not be aware this is already covered.

---

### Item 2: Verify grounding and bonding is shown on all panel drawings

**Original:** "verify grounding/bonding is shown on all panels. inspector always asks"
**Tags:** `MEP` + `pain-point` + `already-covered`

**In practice:** Every electrical panel must show the grounding electrode conductor, equipment grounding conductor, and bonding jumper as required by NEC Article 250. Inspectors check this on every project because omissions are common — particularly on panels added via addendum or on projects where the electrical designer and the drafter are different people.
**Code / standard:** NEC 2023 — Article 250 (Grounding and Bonding). Article 250.24 (grounding service-supplied alternating-current systems), Article 250.50 (grounding electrode system).
**Typical failure mode:** Panel drawing copied from a previous project template; the grounding/bonding callouts reference the old project's panelboard designation. Or the ground bar is shown but not labelled — common inspection failure. Inspector holds the permit until corrected.
**Product coverage:** SUPPORTED — NEC Article 250 (unlabeled ground bar detection) is explicitly listed as a deployed key article. This is a core Structured AI check. Client is describing a problem the product already solves.

---

### Item 3: Verify duct sizes on drawings match mechanical calculations

**Original:** "duct sizes - make sure they match the calc. last project someone updated the calcs but forgot to update drawings"
**Tags:** `MEP` + `pain-point` + `product-gap`

**In practice:** Mechanical engineers size ducts via Manual J/T/D calculations or proprietary software (e.g., HAP, Trane Trace). When design iterations occur — particularly after equipment substitutions or load changes — the calculations are updated but the drawings are sometimes not. The result is a drawing set where the duct shown is undersized or oversized for the actual calculated flow.
**Code / standard:** ASHRAE 62.1 (Ventilation for Acceptable Indoor Air Quality) — airflow rates must meet calculated minimums. ASHRAE 90.1 — duct leakage and sizing for energy compliance. IMC (International Mechanical Code) Section 603 for duct sizing.
**Typical failure mode:** Late-project equipment substitution triggers recalculation. New calc shows different duct sizes. Designer updates the calc file but not the drawing. GC builds the drawn (wrong) duct. Commissioning finds airflows don't match. Duct rework costs $10K–$50K depending on scope and ceiling conditions.
**Product coverage:** NOT SUPPORTED — cross-referencing calculations against drawings is not in current product scope. This requires reading the calc file alongside the drawing, which is a future capability. Clear product gap.

---

### Item 4: Verify minimum clearances are shown for HVAC equipment in mechanical rooms

**Original:** "equipment clearances - MEP needs minimum clearances shown, this is a constant issue especially for HVAC units in mechanical rooms"
**Tags:** `MEP` + `pain-point` + `product-gap`

**In practice:** Mechanical equipment (AHUs, chillers, boilers, cooling towers) requires minimum service clearances on all sides per manufacturer requirements and codes. These clearances must be shown on the drawings so the contractor can verify they're achievable. Mechanical rooms are often planned at the last minute and equipment clearances collide with structure, adjacent MEP, or building envelope.
**Code / standard:** NEC Article 110.26 (Electrical clearances for working space), IMC Section 1101 (equipment access and service clearances). Manufacturer-specific clearance requirements vary.
**Typical failure mode:** Designer places equipment on plan to fit the room footprint but doesn't annotate clearances or verify them against the structure and other equipment. Contractor installs per drawing; service technician cannot access the unit for maintenance. Change order to relocate equipment after installation.
**Product coverage:** PARTIALLY SUPPORTED — NEC Article 110 (working clearances) is deployed for electrical equipment. Mechanical equipment clearances (HVAC) are not explicitly confirmed as covered. This is likely a gap for the mechanical side of MEP.

---

### Item 5: Verify outdoor air ventilation rates comply with ASHRAE 62.1 current edition

**Original:** "check ventilation rates match ASHRAE. we use 62.1 but some engineers still default to the old numbers"
**Tags:** `MEP` + `pain-point` + `config-fix`

**In practice:** ASHRAE 62.1 specifies minimum outdoor air ventilation rates by occupancy type (e.g., offices: 5 CFM/person + 0.06 CFM/ft²). The standard is updated every few years and the ventilation rate tables change. Engineers who learned the old rates or have old templates continue using superseded values. This is particularly common on firms with mixed tenure where juniors copy from senior templates.
**Code / standard:** ASHRAE 62.1-2022 (current edition). Table 6-1 (Minimum Ventilation Rates in Breathing Zone). IMC adopts ASHRAE 62.1 by reference.
**Typical failure mode:** Designer uses ASHRAE 62.1-2016 occupancy-based rates (now superseded). Current edition has different values for certain space types. Plan checker or commissioning agent flags the discrepancy. Mechanical schedule must be revised to show current code-compliant values.
**Product coverage:** PARTIALLY SUPPORTED — ASHRAE 62.1 is listed as deployed. Whether the system checks against the current edition specifically (62.1-2022 vs older versions) depends on configuration. This may be solvable by configuring which edition is used — config-fix rather than a product gap.

---

### Item 6: Verify domestic water pipe sizing against current fixture count including all addendum items

**Original:** "pipe sizing for domestic water - verify against fixture count. someone always forgets to count the new fixtures when there's an addendum"
**Tags:** `MEP` + `pain-point` + `product-gap`

**In practice:** Domestic water pipe sizing is calculated using fixture unit counts (IPC Table 604.1 / Hunter's Curve). When an addendum adds fixtures (additional restrooms, break rooms, lab sinks), the fixture count increases and the affected pipe runs must be upsized. This recalculation is manual and easy to miss under deadline pressure.
**Code / standard:** IPC (International Plumbing Code) — Chapter 6 (Water Supply and Distribution), Table 604.1 (Water Supply Fixture Units). UPC equivalent for states using Uniform Plumbing Code.
**Typical failure mode:** Addendum adds fixtures to a zone. Designer updates the fixture schedule but not the pipe sizing calculation or the drawing note. Pipe is undersized. Low flow pressure at point of use; may fail inspection. Rework requires opening finished ceilings.
**Product coverage:** NOT SUPPORTED — Plumbing code (IPC/UPC) is listed as a gap in building_codes.md. MEP deployments focus on electrical and mechanical first. Plumbing pipe sizing verification is not a current product capability.

---

### Item 7: Verify NEC overcurrent protection coordination on all switchgear and distribution boards

**Original:** "NEC compliance check on all switchgear and distribution boards - overcurrent protection coordination"
**Tags:** `MEP` + `workflow-gap` + `already-covered`

**In practice:** Overcurrent protection coordination ("coordination study") ensures that when a fault occurs, only the nearest upstream protective device trips — not devices further upstream. This protects against nuisance tripping and system-wide outages. On large projects with multiple distribution boards, this requires checking the trip curve relationships between all series-connected devices.
**Code / standard:** NEC 2023 — Article 240 (Overcurrent Protection), Article 230 (Service entrance equipment), Article 408 (Switchboards, switchgear, and panelboards). Coordination study requirements referenced in 240.12 and NFPA 70E.
**Typical failure mode:** Engineer sizes each protective device independently without verifying selectivity with the upstream device. Under a fault condition, the main breaker trips instead of the branch breaker. Entire building loses power; root cause requires a coordination study after the fact.
**Product coverage:** SUPPORTED — NEC Articles 210, 220, 240, and Article 408 are in core product scope. Overcurrent protection on distribution equipment is a primary Structured AI check. Client is describing a workflow where the product adds value.

---

### Item 8: Verify fire-rated wall penetrations for ductwork include fire damper callouts

**Original:** "make sure all duct penetrations through fire-rated walls are noted with proper damper callouts, this gets missed constantly"
**Tags:** `fire-life-safety` + `pain-point` + `already-covered`

**In practice:** Where ductwork penetrates a fire-rated wall or floor/ceiling assembly, a fire damper (and/or smoke damper) must be installed to maintain the rated assembly. The damper must be called out on the drawing with the correct type, rating, and UL listing reference. Missing damper callouts are a critical life safety deficiency that inspectors flag and that can cause serious harm if missed in construction.
**Code / standard:** IBC 2024 — Section 717 (Ducts and Air Transfer Openings), requiring fire dampers at fire barrier penetrations. NFPA 90A (Standard for the Installation of Air-Conditioning and Ventilating Systems). UMC/IMC also reference damper requirements.
**Typical failure mode:** MEP designer draws duct routing without explicitly calling out each fire-rated wall crossing. Drafter doesn't add damper symbols. Contractor doesn't install dampers. Fire inspector fails the building. Dampers must be cut into existing ductwork — expensive and disruptive.
**Product coverage:** PARTIALLY SUPPORTED — IBC Chapter 7 (fire and smoke protection) is in core product scope. Whether the system specifically checks for fire damper callouts at duct penetrations depends on deployment configuration. This is a strong candidate for being already-covered or config-fix.

---

### Item 9: Verify conduit routing does not conflict with structural members

**Original:** "conduit routing - check for conflicts with structure, we had a beam clash last month that wasnt caught until the GC flagged it"
**Tags:** `coordination` + `pain-point` + `product-gap`

**In practice:** Electrical conduit runs are often routed through the ceiling plenum space. Where beams, joists, and other structural members occupy this space, conduits must be coordinated to avoid conflicts. In 2D drawing workflows, each discipline draws independently — the structural drawing and the electrical drawing are separate. Conflicts are only visible when both drawings are overlaid.
**Code / standard:** No specific code — this is a constructibility and coordination requirement. NEC clearance requirements apply at equipment locations (Article 110) but not to general routing. The conflict is physical, not code-based.
**Typical failure mode:** Electrical designer routes conduit at a specific elevation. Structural beam is at the same elevation in the same bay. Neither discipline checks the other's drawings. GC finds the conflict during installation. Conduit must be rerouted, which may require additional supports, junction boxes, and rescheduling.
**Product coverage:** PARTIALLY SUPPORTED — Cross-discipline coordination is described as a Structured AI capability (qaqc_workflows.md: "Coordination supplement: Cross-discipline checks between the weekly coordination meeting"). However, detecting conduit-structural beam conflicts in 2D drawings is a specific check type that may not be fully deployed. This is a high-value gap to confirm.

---

### Item 10: Verify mechanical equipment schedules are consistent with plan drawings in model numbers and capacities

**Original:** "verify mechanical equipment schedules are consistent with what's shown on plan - model numbers, capacities"
**Tags:** `MEP` + `pain-point` + `product-gap`

**In practice:** Mechanical equipment schedules list all equipment (AHUs, fan coils, exhaust fans, etc.) with model numbers, capacities, electrical characteristics, and service data. The same equipment must appear on the plans with consistent tags and capacities. Discrepancies occur when the schedule is updated (equipment substitution, value engineering) but the plan notation is not — or vice versa.
**Code / standard:** No specific code requirement, but IBC and IMC require that construction documents accurately represent the equipment being installed. Equipment schedule-to-plan consistency is a QA/QC standard requirement at all firms.
**Typical failure mode:** Equipment substitution late in design. Mechanical schedule updated with new model. Plan symbol still shows old capacity or tag. Contractor orders the model in the schedule; inspector or commissioning agent finds the plan shows something different. RFI required; may delay inspections.
**Product coverage:** NOT SUPPORTED — Cross-referencing equipment schedules against plan drawings is a document-to-document consistency check that is not confirmed as a current product capability. This is similar to the duct sizing calculation cross-check gap and likely requires the same future capability.

---

### Item 11: Verify plumbing isometric drawings are consistent with plan drawings

**Original:** "plumbing isometrics cross-check vs plan - are they actually showing the same thing"
**Tags:** `MEP` + `pain-point` + `product-gap`

**In practice:** Plumbing isometric drawings show the three-dimensional routing of pipe systems (domestic water, sanitary, waste). They must depict the same system as shown on the floor plans. Discrepancies arise when one is updated and the other isn't — particularly on projects where the isometrics are produced by a different drafter than the plans.
**Code / standard:** IPC/UPC require that construction documents clearly show the plumbing system. No specific consistency requirement between isometric and plan views, but any discrepancy creates an ambiguity that the contractor must resolve via RFI.
**Typical failure mode:** Riser diagram or isometric shows a 3" main; plan shows a 4" main. Contractor submits shop drawings based on the isometric. Inspector questions the discrepancy. RFI resolves it, but the delay costs schedule time.
**Product coverage:** NOT SUPPORTED — Plumbing is not a current product area. Cross-referencing isometrics against plans is also a multi-view consistency check that would require a future capability beyond current scope.

---

### Item 12: Verify mechanical exhaust rates match specification for bathrooms, kitchens, and other exhaust spaces

**Original:** "exhaust rates for bathrooms, kitchens, etc - match spec"
**Tags:** `MEP` + `workflow-gap` + `config-fix`

**In practice:** Bathroom exhaust (minimum 50 CFM intermittent or 20 CFM continuous per ASHRAE 62.1 Table 4-1), commercial kitchen exhaust (IMC Chapter 5), and other dedicated exhaust systems must be specified and the drawings must show equipment sized to meet those rates. Mismatch between spec and drawn equipment is common when specs are templated and equipment is specified to match the drawing rather than the calculation.
**Code / standard:** ASHRAE 62.1-2022 Table 4-1 (exhaust rates for specific applications). IMC Chapter 5 (Exhaust Systems). IPC requirements for residential sanitary exhaust.
**Typical failure mode:** Template spec specifies 50 CFM exhaust fans for bathrooms. Designer places 30 CFM fans on the plan because that's what fit the ceiling and the space looked small. Spec and drawing disagree. Contractor submits the 30 CFM fan; spec review requires 50 CFM. Change order for larger fans.
**Product coverage:** PARTIALLY SUPPORTED — ASHRAE 62.1 is deployed. Whether spec-to-drawing exhaust rate verification is implemented depends on whether the system reads specification documents. If the spec is a known input, this may be configurable. Likely a config-fix.

---

### Item 13: Verify electrical symbols are consistent with current firm standard symbol library

**Original:** "check all electrical symbols are consistent - we have a few engineers still using the old symbol library"
**Tags:** `MEP` + `pain-point` + `already-covered`

**In practice:** AEC firms maintain internal drawing standards including symbol libraries for electrical elements (outlets, switches, panels, equipment tags). When a firm updates its standards, legacy symbols from older projects are sometimes carried forward. Mixed symbol versions in a drawing set create confusion for contractors and inspectors who may interpret different symbols as different device types.
**Code / standard:** No code requirement — this is a firm QA/QC and drawing standards issue. Consistent with AIA drawing standard conventions.
**Typical failure mode:** New engineer copies a block from a 2018 project. Old outlet symbol looks similar to new one but has a slightly different meaning in the current legend. Contractor installs wrong device type (e.g., standard outlet vs GFCI). Inspector flags. Correction requires field rework.
**Product coverage:** SUPPORTED — Standards Enforcement (indexing firm-specific drawing standards, including symbol libraries) is an explicitly described Structured AI feature in qaqc_workflows.md and aec_domain.md. This is a direct product capability. The client's problem is exactly what the product solves.

---

### Item 14: Verify lighting power density complies with ASHRAE 90.1 before commissioning

**Original:** "ASHRAE 90.1 lighting power density — nobody checks this until the commissioning agent flags it"
**Tags:** `MEP` + `workflow-gap` + `already-covered`

**In practice:** ASHRAE 90.1 sets maximum lighting power density (LPD) limits by building type and space type (e.g., open office: 0.61 W/ft²). The lighting designer specifies fixtures and quantities; the LPD compliance calculation must be checked against the total connected load shown on the electrical drawings. This check is commonly skipped during design review because it requires a calculation that no one is explicitly assigned to do until commissioning.
**Code / standard:** ASHRAE 90.1-2022 — Section 9 (Lighting). Table 9.5.1 (LPD limits by space type). Also referenced in IECC (International Energy Conservation Code) by jurisdiction.
**Typical failure mode:** Lighting design is completed, reviewed for aesthetics and code compliance on egress and accessibility, but LPD is never calculated during design. Commissioning agent runs the calc after construction. LPD exceeds the limit. Light fixtures must be replaced or dimmed — expensive post-construction change.
**Product coverage:** SUPPORTED — ASHRAE 90.1 is listed as deployed (energy standard for buildings). LPD checking is within the scope of the energy compliance checks Structured AI runs. This is an item the product covers that the client doesn't realise is automated.

---

### Item 15: Identify equipment located in floodplain and verify floor elevation is noted on drawings

**Original:** "any equipment in the floodplain? should be shown on drawings with elevation noted"
**Tags:** `civil` + `workflow-gap` + `knowledge-gap`

**In practice:** Building equipment (electrical switchgear, mechanical equipment, emergency generators) located below the base flood elevation (BFE) must be elevated or flood-proofed per the local floodplain management ordinance and ASCE 24 (Flood Resistant Design). The drawings must show the BFE and the installed equipment elevation to demonstrate compliance. This is particularly relevant for ground-floor mechanical rooms in flood zones.
**Code / standard:** ASCE 24 (Flood Resistant Design and Construction). IBC Section 1612 (Flood Loads). FEMA floodplain management regulations (44 CFR Part 60). Local floodplain ordinance varies by municipality.
**Typical failure mode:** Project is in a flood zone; the architect notes it but MEP designers don't verify their equipment elevation against the BFE. Electrical switchgear is placed in a basement mechanical room below BFE with no elevation annotation. Building official flags it; equipment must be relocated or the room must be flood-proofed. Significant redesign cost.
**Product coverage:** NOT SUPPORTED — Floodplain compliance involves site-specific FEMA flood maps and jurisdictional ordinances. This is outside current product scope. It touches civil/site engineering territory, and the knowledge base does not include ASCE 24 or FEMA floodplain standards. This is a knowledge gap before it's a product gap.
