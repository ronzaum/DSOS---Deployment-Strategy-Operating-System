# Building Codes & Standards

Reference document for engineers, architects, and developers building automated QA/QC compliance systems in AEC workflows.  

This guide summarizes major international building codes and identifies sections suitable for rule-based validation and AI-driven compliance checking.

---

## 1. NEC — National Electrical Code

### Overview
- **Full name:** NFPA 70 — National Electrical Code  
- **Issued by:** National Fire Protection Association (NFPA)  
- **Governs:** Electrical installations in buildings  
- **Current edition:** NEC 2023  

The National Electrical Code defines minimum safety requirements for electrical systems including wiring, equipment, grounding, and protection from electrical hazards.

For QA/QC automation, NEC rules are particularly suitable because they contain many **numerical thresholds, tabulated values, and deterministic requirements**.

Engineering automation tools can parse electrical BIM models, panel schedules, and equipment specifications and validate them against NEC requirements.

---

### Key Sections for Automated Checking

Articles commonly implemented in automated rule engines:

- **Article 210 — Branch Circuits**
  - Required circuit ratings
  - Maximum load per circuit
  - Receptacle spacing requirements

- **Article 215 — Feeders**
  - Feeder load calculations

- **Article 220 — Load Calculations**
  - Demand factors
  - Service load calculations

- **Article 240 — Overcurrent Protection**
  - Breaker rating vs conductor ampacity

- **Article 250 — Grounding and Bonding**
  - Grounding electrode conductor sizing

- **Article 300 — Wiring Methods**
  - Raceway fill
  - Burial depth

- **Article 310 — Conductors**
  - Ampacity tables

- **Article 406 — Receptacles**
  - GFCI / AFCI requirements

---

### Classification / Severity

Automated compliance systems typically categorize violations:

**Critical**

Life safety hazards.

Examples:
- Undersized conductor
- Missing grounding
- Overloaded circuits

**Major**

Functional or regulatory violations.

Examples:
- Improper breaker sizing
- Incorrect circuit configuration

**Advisory**

Best practice warnings.

Examples:
- Voltage drop exceeding recommended limits.

---

### Inspection Intervals / Review Triggers

Typical QA review points:

**Concept design**
- Preliminary load calculations

**Design development**
- Panel schedules
- Equipment layout

**Construction documentation**
- Detailed circuit schedules
- Final conductor sizing

**Permit submission**
- Full NEC compliance validation

---

### Report Requirements

Compliance reports typically include:

- Project metadata
- Code edition used
- Electrical load summary
- Panel schedules
- List of violations
- Code references
- Suggested corrections

---

### Worked Examples

Example 1 — Conductor Ampacity

Feeder load:

150 A

NEC Table 310.16:

1 AWG copper THHN conductor rating:

130 A

Result:

130 A < 150 A

Violation: conductor undersized.

Correction:

Use **2/0 AWG copper conductor rated at 175 A**.

---

Example 2 — Receptacle Spacing

NEC 210.52(A):

Receptacle spacing requirement:

Maximum 12 ft between outlets.

Wall length:

20 ft

Minimum outlets required:

2

If only one outlet exists → violation.

---

Example 3 — Voltage Drop

Recommended NEC guidance:

- 3% branch circuit drop
- 5% total system drop

Circuit:

Load = 40 A  
Length = 150 ft  
Conductor = 8 AWG copper

Calculated voltage drop:

6.2 %

Advisory warning.

---

### Real-World Scenarios

Scenario 1 — BIM Electrical Validation

A Revit model exports panel schedules.

Automation checks:

- breaker ratings
- conductor size
- load per circuit

System identifies **14 overloaded circuits**.

---

Scenario 2 — Automated Permit Review

AI scans electrical drawings before submission.

Detected issues:

- missing grounding electrode conductor
- overloaded service panel

Review time reduced from **8 hours to under 30 minutes**.

---

## 2. ASHRAE 90.1 — Energy Standard for Buildings

### Overview

- **Full name:** ANSI/ASHRAE/IES Standard 90.1 — Energy Standard for Buildings Except Low-Rise Residential Buildings  
- **Issued by:** ASHRAE / IES  
- **Governs:** Energy efficiency of commercial buildings  
- **Current edition:** ASHRAE 90.1-2022  

This standard defines minimum energy efficiency requirements for:

- building envelope
- HVAC systems
- lighting systems
- service water heating.

---

### Key Sections for Automated Checking

Relevant sections:

- **Section 5 — Building Envelope**
  - Insulation requirements
  - Window SHGC limits

- **Section 6 — HVAC**
  - Equipment efficiency
  - Economizer requirements

- **Section 7 — Water Heating**

- **Section 9 — Lighting**
  - Lighting power density tables

- **Appendix G**
  - Energy modeling baseline.

---

### Classification / Severity

**Critical**

Energy performance below legal minimum.

**Major**

Equipment efficiency below required values.

**Advisory**

Optimization opportunities.

---

### Inspection Intervals / Review Triggers

- energy modeling stage
- HVAC equipment selection
- lighting design
- permit compliance review.

---

### Report Requirements

Energy compliance documentation must include:

- building type
- climate zone
- envelope performance
- lighting power density
- HVAC efficiency
- simulation summary.

---

### Worked Examples

Example 1 — Lighting Power Density

Office LPD limit:

0.79 W/ft²

Floor area:

20,000 ft²

Maximum allowed lighting load:

15,800 W

If design load = 18,000 W → violation.

---

Example 2 — Wall Insulation

Climate zone:

5A

Required insulation:

R-13 + R-7.5 continuous insulation.

Installed insulation:

R-11

Violation detected.

---

Example 3 — Chiller Efficiency

Required COP:

5.5

Selected chiller COP:

4.8

Major violation.

---

### Real-World Scenarios

Scenario 1 — Automated Energy Model Validation

Energy simulation results are uploaded.

AI verifies:

- envelope U values
- lighting loads
- HVAC efficiencies.

Errors detected in **20-30% of submissions**.

---

Scenario 2 — BIM Lighting Compliance

Lighting fixtures aggregated from BIM model.

Automation calculates:

- total wattage
- floor area
- LPD compliance.

---

## 3. ASHRAE 62.1 — Ventilation for Acceptable Indoor Air Quality

### Overview

- **Full name:** ANSI/ASHRAE Standard 62.1 — Ventilation for Acceptable Indoor Air Quality  
- **Issued by:** ASHRAE  
- **Governs:** Minimum ventilation rates for commercial buildings  
- **Current edition:** 2022

---

### Key Sections for Automated Checking

Important provisions:

- **Section 6.2 — Ventilation Rate Procedure**
- **Table 6-1 — Minimum ventilation rates**
- **Section 5 — System Design**
- **Section 8 — System Startup**

---

### Classification / Severity

Critical:
- insufficient ventilation

Major:
- airflow distribution problems

Advisory:
- ventilation efficiency optimization.

---

### Inspection Intervals / Review Triggers

- HVAC design
- mechanical load calculations
- commissioning.

---

### Report Requirements

- occupancy type
- outdoor air calculation
- ventilation system configuration.

---

### Worked Examples

Example — Office ventilation

Ventilation requirement:

5 cfm/person  
0.06 cfm/ft²

Office:

100 occupants  
10,000 ft²

Outdoor air required:

1100 cfm.

If system supplies 850 cfm → violation.

---

### Real-World Scenarios

AI reads airflow parameters from BIM mechanical systems.

Flags zones with ventilation rates below code requirements.

---

## 4. IBC — International Building Code

### Overview

- **Full name:** International Building Code  
- **Issued by:** International Code Council  
- **Current edition:** IBC 2024  
- **Governs:** Structural design, fire safety, occupancy classification.

---

### Key Sections for Automated Checking

- **Chapter 3 — Occupancy Classification**
- **Chapter 5 — Height and Area**
- **Chapter 6 — Construction Types**
- **Chapter 7 — Fire Resistance**
- **Chapter 10 — Means of Egress**

---

### Classification / Severity

Critical:
- life safety violations.

Major:
- egress deficiencies.

Advisory:
- coordination issues.

---

### Inspection Intervals / Review Triggers

- schematic design
- fire engineering review
- permit review.

---

### Report Requirements

- occupancy classification
- building height
- fire ratings
- exit capacity calculations.

---

### Worked Examples

Example — Stair Width

IBC 1005.3.2:

Egress width requirement:

0.2 in per occupant.

Occupant load:

500

Required width:

100 in

If provided width = 80 in → violation.

---

### Real-World Scenarios

AI checks BIM model geometry for:

- exit widths
- travel distance
- stair counts.

---

## 5. IPC — International Plumbing Code

### Overview

- **Full name:** International Plumbing Code  
- **Issued by:** ICC  
- **Current edition:** IPC 2024  

Regulates plumbing system design including drainage, water supply, and fixture requirements.

---

### Key Sections for Automated Checking

- **Chapter 4 — Fixtures**
- **Chapter 6 — Water Supply**
- **Chapter 7 — Sanitary Drainage**
- **Chapter 9 — Venting**

---

### Classification / Severity

Critical:
- sanitation risks.

Major:
- insufficient fixtures.

Advisory:
- coordination issues.

---

### Inspection Intervals / Review Triggers

- plumbing design
- permit review
- site inspection.

---

### Report Requirements

- fixture counts
- pipe sizing
- drainage slope verification.

---

### Worked Examples

Example — Fixture Count

Required:

1 toilet per 50 occupants.

Occupancy:

200

Required toilets:

4

Installed:

3

Violation.

---

### Real-World Scenarios

Automated BIM check identifies:

- insufficient fixtures
- pipe slope violations
- missing vent connections.

---

## 6. NFPA 13 — Sprinkler Systems

### Overview

- **Full name:** NFPA 13 — Standard for Installation of Sprinkler Systems  
- **Issued by:** NFPA  
- **Current edition:** 2022  

Defines requirements for automatic fire sprinkler systems.

---

### Key Sections for Automated Checking

- **Chapter 8 — Sprinkler Placement**
- **Chapter 11 — Design Density**
- **Chapter 19 — Water Supply**

---

### Classification / Severity

Critical:
- insufficient sprinkler coverage.

Major:
- hydraulic capacity deficiencies.

---

### Inspection Intervals / Review Triggers

- fire protection design
- hydraulic calculations
- permit review.

---

### Report Requirements

- hazard classification
- sprinkler spacing
- hydraulic calculations.

---

### Worked Examples

Example — Sprinkler Coverage

Maximum coverage:

225 ft² per sprinkler.

Room area:

600 ft²

Minimum sprinklers required:

3.

If layout provides only 2 → violation.

---

### Real-World Scenarios

AI analyzes sprinkler layout and detects:

- missing coverage areas
- excessive spacing.

---

## 7. ADA / ICC A117.1 — Accessibility

### Overview

- **Full name:** ADA Standards for Accessible Design + ICC A117.1  
- **Issued by:** U.S. Department of Justice / ICC  
- **Governs:** Accessibility requirements.

---

### Key Sections for Automated Checking

- clear floor space
- door clearances
- ramp slope
- restroom layouts.

---

### Classification / Severity

Critical:
- accessibility barrier.

Major:
- insufficient clearance.

Advisory:
- usability improvements.

---

### Inspection Intervals / Review Triggers

- architectural design
- permit review.

---

### Report Requirements

- accessible routes
- clearances
- fixture heights.

---

### Worked Examples

Example — Ramp slope

Maximum ramp slope:

1:12

Ramp rise:

30 in

Minimum run required:

360 in.

---

### Real-World Scenarios

AI evaluates BIM models for:

- door clearances
- ramp slopes
- restroom accessibility compliance.

---

## 8. NCC — National Construction Code (Australia)

### Overview

- **Full name:** National Construction Code  
- **Issued by:** Australian Building Codes Board  
- **Current edition:** NCC 2022  

The NCC governs building safety, structural design, and energy performance in Australia.

---

### Key Sections for Automated Checking

- **Volume 1 — Building Code of Australia**
- **Section C — Fire Resistance**
- **Section D — Access and Egress**
- **Section J — Energy Efficiency**

---

### Classification / Severity

Critical:
- life safety violations.

Major:
- fire protection deficiencies.

Advisory:
- energy efficiency optimization.

---

### Inspection Intervals / Review Triggers

- design phase
- permit submission
- regulatory review.

---

### Report Requirements

- building classification
- fire resistance level
- energy compliance documentation.

---

### Worked Examples

Example — Fire Separation

Required Fire Resistance Level:

120/120/120

Specified wall:

60/60/60

Violation.

---

### Real-World Scenarios

Automated rule engines validate BIM models against NCC requirements including:

- fire separation
- egress geometry
- energy efficiency thresholds.

---
