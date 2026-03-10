# QA/QC Workflows

Quality Assurance (QA) and Quality Control (QC) in AEC design engineering firms are structured review processes used to ensure design deliverables meet regulatory codes, project requirements, and internal standards before issuance.

QA focuses on **preventing defects** through standards, processes, and design management systems.  
QC focuses on **detecting defects** through systematic review of drawings, calculations, and BIM models.

Design firms typically implement QA/QC at **milestone stages**:

- 30% Design
- 60% Design Development
- 90% Construction Documents
- IFC (Issued for Construction)

Each stage includes multiple structured review workflows across disciplines.

---

# 1. MEP Drawing Review

## Description

MEP drawing review verifies mechanical, electrical, plumbing, and fire protection designs before issuance. The workflow checks system sizing, equipment schedules, circuiting, airflow, pipe routing, and compliance with codes such as NEC, ASHRAE, NFPA, and IPC. MEP reviews combine engineering calculation verification with drawing annotation checks and BIM model coordination.

Because MEP systems are highly dense and interconnected, errors frequently propagate across multiple sheets and models. Effective QA/QC workflows therefore combine **manual engineering review**, **automated rule checking**, and **model-based coordination**.

---

## Process Flow

1. **Self-Check** — Designer reviews own drawings against project standards, equipment schedules, and code requirements.

2. **Calculation Validation** — Engineering calculations such as load calculations, airflow sizing, and voltage drop are validated.

3. **Peer Technical Review** — A second engineer reviews the system layout and technical correctness.

4. **Discipline Lead Review** — Lead engineer verifies design intent, system sizing, and coordination requirements.

5. **Model Coordination Check** — BIM models are checked for spatial conflicts.

6. **QA Documentation Review** — QA reviewer checks sheet numbering, annotation consistency, and documentation standards.

7. **Issue Resolution** — Comments are logged and addressed.

8. **Final Approval** — Discipline lead signs off before issuance.

---

## Key Data Fields

- Drawing sheet ID
- System type (HVAC, electrical, plumbing)
- Equipment tags
- Airflow rates (CFM)
- Pipe diameters
- Electrical circuit numbers
- Voltage drop calculations
- Panel schedules
- Code references
- Review status
- Reviewer comments
- Issue tracking ID

---

## Instruments & Tools

- Autodesk Revit MEP
- AutoCAD MEP
- Navisworks Manage
- Bluebeam Revu
- ETAP
- SKM Power Tools
- Carrier HAP
- Trane TRACE 700
- Excel engineering calculation sheets
- BIM 360 / Autodesk Construction Cloud
- Solibri Model Checker

---

## Common Defects

- Missing GFCI protection (NEC 210.8)
- Voltage drop exceeding 3% recommended limit
- Ducts undersized relative to airflow demand
- Incorrect pipe slopes for sanitary drainage
- Equipment clearance violations
- Lighting circuits exceeding panel capacity
- Missing fire dampers at rated wall penetrations
- Incorrect diffuser placement affecting airflow balance

---

## Deployment Notes

AI QA/QC systems typically integrate into this workflow in several ways:

- Computer vision scans electrical drawings to detect missing GFCI outlets.
- Automated rule engines validate airflow sizing against ASHRAE 62.1.
- AI models detect inconsistent equipment tags across sheets.
- Model analysis identifies clearance violations around equipment.
- Machine learning models classify common electrical errors.

---

## Worked Examples

Example 1:

An MEP engineering firm submits **120 electrical drawings** at the 90% design stage.

Automated QA software identifies **47 compliance issues**:

- 21 missing GFCI protections (NEC 210.8)
- 9 overloaded lighting circuits
- 7 inconsistent panel schedules
- 10 annotation inconsistencies

Engineers confirm **38 valid issues** and dismiss **9 false positives**.

---

Example 2:

A hospital HVAC design includes:

- 54 air handling units  
- 2,800 duct segments  
- 1,120 diffusers  

Automated airflow validation identifies **112 airflow mismatches** between duct sizing and airflow calculations. Engineers confirm **94 legitimate design errors**.

---

Example 3:

A residential tower plumbing model contains **1,450 pipe segments**. Automated QA detects **63 slope violations** where sanitary piping falls below the required **1/4 inch per foot slope** required by the IPC.

---

# 2. Structural Drawing Review

## Description

Structural QA/QC ensures that building structures safely transfer loads to foundations. Reviews verify structural analysis results, member sizing, reinforcement detailing, and connection design. Structural QA/QC workflows validate alignment between analytical models and construction drawings while ensuring compliance with standards such as AISC 360, ACI 318, and IBC.

Structural reviews focus heavily on **load path verification**, ensuring that loads transfer continuously from roof to foundation without structural discontinuities.

---

## Process Flow

1. **Self-Check** — Structural engineer reviews calculations and member sizing.

2. **Model-Drawing Comparison** — Structural analysis model compared against drawings.

3. **Peer Engineering Review** — Second engineer validates load combinations and structural logic.

4. **Connection Detail Review** — Steel connections and reinforcement detailing verified.

5. **Code Compliance Check** — Structural design verified against ACI 318 and AISC 360.

6. **Constructability Review** — Senior engineer evaluates buildability.

7. **QA Documentation Review** — Drawing standards and sheet completeness checked.

8. **Final Sign-Off** — Lead structural engineer approves issuance.

---

## Key Data Fields

- Structural member sizes
- Load combinations
- Beam reactions
- Column loads
- Reinforcement schedules
- Concrete strengths
- Steel grades
- Connection capacities
- Structural grid references
- Code references
- Review comments

---

## Instruments & Tools

- ETABS
- SAP2000
- SAFE
- RAM Structural System
- Tekla Structures
- Revit Structure
- Bluebeam Revu
- Excel structural calculation sheets

---

## Common Defects

- Structural member size mismatches between model and drawings
- Missing load paths
- Incorrect reinforcement spacing
- Missing shear reinforcement
- Steel connection bolt count errors
- Weld size miscalculations
- Incorrect anchor bolt placements
- Foundation loads exceeding soil capacity

---

## Deployment Notes

AI systems can support structural QA/QC by:

- Comparing BIM models with structural analysis outputs
- Automatically checking reinforcement spacing rules
- Detecting missing structural annotations
- Identifying load transfer inconsistencies

---

## Worked Examples

Example 1:

A structural engineering firm reviews **320 structural sheets** for a commercial tower. Automated comparison between ETABS model outputs and drawings identifies **82 inconsistencies** in beam sizing.

---

Example 2:

Rebar detailing analysis identifies **54 reinforcement spacing violations** relative to ACI 318 minimum spacing rules.

---

Example 3:

Connection review detects **17 steel beam connections** where bolt capacity is insufficient relative to calculated shear forces.

---

# 3. Architectural Drawing Review

## Description

Architectural QA/QC reviews verify spatial layouts, accessibility compliance, egress capacity, fire-rated assemblies, and annotation standards. Architectural drawings serve as the coordination reference for all disciplines, making accuracy essential.

Code checks typically reference the **International Building Code (IBC)** and **ADA accessibility standards**.

---

## Process Flow

1. **Self-Check** — Architect reviews drawings against design brief.

2. **Annotation Review** — Tags, notes, and dimensions verified.

3. **Code Compliance Review** — Occupant loads, egress capacity, and fire ratings checked.

4. **Peer Review** — Senior architect verifies spatial logic.

5. **Coordination Review** — Drawings compared with structural and MEP models.

6. **QA Documentation Check** — Drawing sheet completeness verified.

7. **Issue Resolution** — Identified issues corrected.

8. **Final Sign-Off** — Lead architect approves issuance.

---

## Key Data Fields

- Room areas
- Occupant load calculations
- Door widths
- Corridor widths
- Fire wall ratings
- Accessibility clearances
- Stair capacities
- Sheet references
- Revision numbers

---

## Instruments & Tools

- Revit Architecture
- AutoCAD
- Bluebeam Revu
- Solibri Model Checker
- BIM 360
- Adobe Acrobat

---

## Common Defects

- Insufficient egress width relative to occupant load
- Incorrect fire-rated assemblies
- Missing accessibility clearances
- Door swing conflicts
- Missing room tags
- Inconsistent dimensioning
- Misaligned grids

---

## Deployment Notes

AI QA/QC tools can:

- Automatically measure corridor widths
- Validate occupant load calculations
- Detect accessibility clearance violations
- Identify inconsistent room tags

---

## Worked Examples

Example 1:

A hotel design includes **680 rooms across 24 floors**. Automated egress analysis identifies **14 stair capacity deficiencies** relative to **IBC Table 1005.1**.

---

Example 2:

AI accessibility analysis detects **39 ADA clearance violations** around toilet fixtures and lavatories.

---

Example 3:

Annotation analysis identifies **72 missing room tags** across the architectural drawing set.

---

# 4. Civil / Site Drawing Review

## Description

Civil QA/QC workflows verify site grading, utilities, stormwater management, and road design. Civil reviews ensure compliance with drainage standards, hydraulic calculations, and municipal regulations.

Stormwater systems are often validated against **hydraulic models** to ensure runoff is properly managed during peak rainfall events.

---

## Process Flow

1. **Self-Check** — Civil engineer reviews grading and drainage layout.

2. **Hydraulic Calculation Review** — Stormwater calculations verified.

3. **Peer Engineering Review** — Drainage and utility routing checked.

4. **Regulatory Compliance Check** — Designs reviewed against local stormwater codes.

5. **Constructability Review** — Site grading evaluated for feasibility.

6. **Coordination Review** — Utility conflicts identified.

7. **QA Documentation Review** — Sheet completeness verified.

8. **Final Approval** — Civil lead approves drawings.

---

## Key Data Fields

- Stormwater flow rates
- Pipe diameters
- Invert elevations
- Catch basin locations
- Site slopes
- Utility alignments
- Manhole elevations
- Drainage basin boundaries

---

## Instruments & Tools

- Autodesk Civil 3D
- InfoDrainage
- HEC-RAS
- Bluebeam Revu
- GIS systems
- Excel hydraulic calculation sheets

---

## Common Defects

- Incorrect grading slopes
- Ponding areas in parking lots
- Undersized stormwater pipes
- Incorrect pipe invert elevations
- Utility conflicts
- Missing detention calculations

---

## Deployment Notes

AI systems can:

- Detect grading anomalies in digital terrain models
- Validate stormwater pipe sizing
- Identify missing drainage structures
- Analyze catchment areas automatically

---

## Worked Examples

Example 1:

Civil QA review identifies **21 grading errors** that create potential ponding conditions across the parking lot.

---

Example 2:

Stormwater analysis detects **14 pipe segments undersized** relative to peak runoff flow.

---

Example 3:

Utility coordination review identifies **9 conflicts between water lines and electrical conduits**.

---

# 5. Cross-Discipline Coordination

## Description

Cross-discipline coordination ensures architectural, structural, and MEP systems integrate without conflicts. BIM coordination meetings typically review clash detection reports and resolve design conflicts.

---

## Process Flow

1. **Model Aggregation** — Discipline models combined into a federated model.

2. **Automated Clash Detection** — Software identifies geometric conflicts.

3. **Clash Review Meeting** — Teams evaluate clashes.

4. **Issue Assignment** — Conflicts assigned to responsible discipline.

5. **Design Correction** — Designers update models.

6. **Re-Run Clash Detection** — Verification performed.

7. **Coordination Approval** — Clash-free model approved.

---

## Key Data Fields

- Clash ID
- Element types
- Model coordinates
- Responsible discipline
- Severity classification
- Status (open/resolved)

---

## Instruments & Tools

- Navisworks Manage
- Solibri
- Revit
- BIM 360

---

## Common Defects

- Ducts intersecting beams
- Pipes clashing with structural columns
- Equipment clearance violations
- Ceiling congestion
- Cable trays intersecting HVAC ducts

---

## Deployment Notes

AI systems can:

- Prioritize clashes by severity
- Automatically classify clash types
- Suggest routing adjustments
- Predict coordination risks earlier in design

---

## Worked Examples

Example 1:

Clash detection identifies **420 conflicts** in a hospital BIM model. Engineers resolve **275 clashes through routing adjustments**.

---

Example 2:

Automated clash classification flags **58 high-severity clashes** requiring structural redesign.

---

# 6. Code Compliance Review

## Description

Code compliance review verifies that designs meet applicable building codes such as the National Electrical Code (NEC), International Building Code (IBC), ASHRAE standards, and International Plumbing Code (IPC).

This review ensures safety, accessibility, and performance compliance before submission to authorities.

---

## Process Flow

1. **Code Requirement Identification** — Applicable codes identified.

2. **Design Mapping** — Design elements mapped to code requirements.

3. **Automated Rule Checking** — Software checks design rules.

4. **Manual Engineering Review** — Engineers confirm compliance.

5. **Documentation Generation** — Compliance report generated.

6. **Issue Resolution** — Design corrected.

7. **Final Certification** — Engineer signs compliance documentation.

---

## Key Data Fields

- Code section references
- Compliance status
- Engineering justification
- Review comments
- Approval status

---

## Instruments & Tools

- Solibri Model Checker
- BIM rule engines
- Code compliance databases
- Bluebeam Revu

---

## Common Defects

- Missing fire separations
- Insufficient ventilation rates
- Stair capacity deficiencies
- Electrical safety violations
- Plumbing vent sizing errors

---

## Deployment Notes

AI systems can:

- Map BIM elements to code rules
- Automatically check ventilation rates
- Detect fire separation violations
- Generate compliance reports

---

## Worked Examples

Example 1:

Automated code analysis of a hospital design identifies **52 ventilation violations** relative to **ASHRAE 62.1 Table 6-1**.

---

Example 2:

Electrical rule checking identifies **31 NEC violations** across power distribution drawings.

---

Example 3:

Egress analysis detects **6 stair capacity violations** relative to **IBC occupant load calculations**.

---