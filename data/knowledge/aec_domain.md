# AEC Domain Knowledge

This document provides operational domain knowledge for deploying AI tools, automation systems, and operational platforms within Architecture, Engineering, and Construction (AEC) firms. It explains how projects are structured, how firms operate, and where coordination failures occur. The focus is on deployment strategy: understanding where data flows, who owns decisions, and where automation can provide measurable value.

---

# Industry Structure

## Project Lifecycle Phases

AEC projects follow a structured lifecycle that moves from concept through construction and eventually building operations. Each phase increases the level of detail and coordination required between disciplines.

| Phase | Description | Typical Outputs | Key Stakeholders |
|---|---|---|---|
| Planning / Feasibility | Determine project viability | Site studies, zoning analysis, feasibility reports | Owner, developer |
| Schematic Design (SD) | Early design concept | Concept plans, massing models | Architect |
| Design Development (DD) | Technical definition of systems | Coordinated models, system layouts | Architect, engineers |
| Construction Documents (CD) | Detailed drawings for construction | Full drawing sets, specifications | Design team |
| Construction Administration (CA) | Oversight during construction | RFIs, site reports, submittal reviews | Architect, contractor |
| Operations | Building use and maintenance | Asset databases, maintenance schedules | Owner, facility manager |

---

## Planning / Feasibility

This phase determines whether a project is financially and technically viable.

Typical activities include:

- zoning and land-use analysis  
- environmental constraints assessment  
- early financial feasibility models  
- development program definition  

Deliverables commonly include:

- site studies  
- early massing models  
- high-level cost estimates  

Operational insight:

Most design information is uncertain at this stage. Automation tools must support rapid iteration rather than strict compliance validation.

---

## Schematic Design (SD)

The design concept begins to take shape.

Typical outputs:

- basic floor plans  
- conceptual building systems  
- early structural strategy  
- envelope and massing concepts  

Coordination risk begins here because engineers work with incomplete architectural information.

AI deployment opportunities include:

- early code compliance screening  
- massing and density analysis  
- concept-level energy modeling  

---

## Design Development (DD)

Systems become technically defined and coordinated.

Typical activities include:

- structural sizing  
- mechanical equipment selection  
- electrical distribution strategies  
- façade system definition  

Key deliverables:

- coordinated BIM models  
- refined cost estimates  
- updated specifications  

Risk increases due to the volume of information generated across disciplines.

Automation opportunities:

- BIM model rule checking  
- clash detection validation  
- system performance analysis  

---

## Construction Documents (CD)

This phase produces the detailed drawings required for construction.

Typical documentation includes:

- architectural drawings  
- structural framing plans  
- mechanical layouts  
- electrical distribution diagrams  
- plumbing diagrams  
- detailed specifications  

The goal is to remove ambiguity before construction begins.

Common failure modes include:

- inconsistent annotations  
- missing details  
- coordination conflicts between disciplines  

AI tools are highly effective in this phase for:

- drawing QA  
- specification validation  
- code rule automation  

---

## Construction Administration (CA)

During construction, the design team oversees implementation.

Typical processes include:

| Process | Description |
|---|---|
| RFI (Request for Information) | Contractor questions about unclear drawings |
| Submittals | Contractor product documentation requiring approval |
| Site inspections | Architect verifies construction quality |
| Change orders | Modifications to project scope |

Operational reality:

Large projects can generate thousands of RFIs and submittals.

AI deployment opportunities:

- document search automation  
- RFI classification and routing  
- submittal comparison  

---

## Operations

Once construction is complete, the building enters its operational lifecycle.

Activities include:

- maintenance scheduling  
- equipment replacement planning  
- renovation planning  
- facility management  

Digital twin systems increasingly connect design data with operational systems.

---

# Key Players in AEC Projects

| Role | Responsibility | Primary Risk |
|---|---|---|
| Owner / Developer | Project funding and objectives | Budget overruns |
| Architect | Design leadership and coordination | Design liability |
| Structural Engineer | Structural safety | Structural failure |
| MEP Engineer | Building systems design | Coordination conflicts |
| Civil Engineer | Site infrastructure | Drainage or utility issues |
| Contractor | Construction execution | Cost and schedule overruns |
| Construction Manager | Project delivery oversight | Coordination breakdown |

---

## Owner / Developer

The owner defines the project program and provides funding.

Typical responsibilities:

- defining project goals  
- selecting consultants  
- approving budgets and schedules  

Owners often lack technical expertise and rely heavily on consultants.

---

## Architect

Architects usually lead the design process and coordinate consultants.

Responsibilities include:

- overall design leadership  
- consultant coordination  
- drawing production  
- code compliance oversight  

Architects act as the primary information hub during design.

---

## Engineering Consultants

Engineering disciplines provide technical systems design.

Major types include:

- structural engineering  
- mechanical engineering  
- electrical engineering  
- plumbing engineering  
- civil engineering  

Each discipline produces its own drawing set.

---

## Contractor

Contractors manage construction execution.

Responsibilities include:

- scheduling construction activities  
- procuring materials  
- managing subcontractors  
- coordinating site operations  

Contractors depend heavily on clear and complete design documentation.

---

## Construction Manager

Construction managers oversee the delivery process.

Responsibilities include:

- cost control  
- schedule management  
- subcontractor coordination  

They are often involved early in complex projects.

---

# Where Coordination Breaks Down

Coordination failures typically occur at three interfaces.

### Architecture ↔ Engineering

Common problems:

- incomplete architectural details  
- inconsistent design assumptions  

Example:

A change to ceiling height requires redesign of mechanical duct routing.

---

### Engineering ↔ Engineering

Engineering disciplines often design independently.

Typical conflicts include:

- mechanical ducts intersecting structural beams  
- electrical equipment rooms undersized  

---

### Design ↔ Construction

Contractors frequently discover issues not identified during design.

Examples include:

- constructability problems  
- missing specifications  
- dimensional conflicts  

---

# Firm Type Segmentation

| Firm Type | Size Range | Typical Contract | Entry Point | Key Risk |
|---|---|---|---|---|
| Architecture | 10–500 staff | Design services agreement | Concept design | Coordination complexity |
| MEP Engineering | 5–300 staff | Engineering services contract | Design development | System routing conflicts |
| Structural Engineering | 5–200 staff | Engineering consultancy | Early design | Structural constraints |
| Civil Engineering | 5–200 staff | Infrastructure design | Site planning | Regulatory approvals |
| Multi-Discipline | 200–5000 staff | Integrated services contract | Multiple phases | Organizational complexity |

---

## Architecture Firms

Typical characteristics:

- design-focused culture  
- responsible for coordination across consultants  
- heavy drawing production workload  

Operational challenges:

- managing consultant information flows  
- maintaining drawing consistency across hundreds of sheets  

---

## MEP Engineering Firms

MEP systems represent the most spatially complex building systems.

Typical deliverables include:

- HVAC layouts  
- electrical distribution diagrams  
- plumbing systems  

Challenges include:

- limited ceiling space  
- high coordination requirements  

---

## Structural Engineering Firms

Structural engineers design the load-bearing systems of buildings.

Typical outputs:

- structural framing plans  
- beam and column sizing  
- foundation design  

Key risks:

- late architectural changes affecting structural design  

---

## Civil Engineering Firms

Civil engineers focus on site infrastructure.

Responsibilities include:

- grading and drainage  
- utilities and stormwater  
- road access and parking  

---

## Multi-Discipline Firms

Large firms combine multiple disciplines under one organization.

Advantages:

- integrated design teams  
- shared BIM environments  

Challenges:

- internal communication complexity  
- departmental silos  

---

# Geographic Markets

## United States

### Code Framework

Primary codes include:

- International Building Code (IBC)  
- International Mechanical Code (IMC)  
- International Plumbing Code (IPC)  
- National Electrical Code (NEC)  

Local jurisdictions often modify these codes.

### Regulatory Landscape

Permits are typically issued by municipal building departments.

Typical process:

1. permit submission  
2. plan review  
3. correction cycles  
4. permit issuance  

### Deployment Considerations

- decentralized regulatory environment  
- high BIM adoption in large firms  
- significant regional variation in requirements  

---

## Australia and New Zealand

### Code Framework

The National Construction Code (NCC) governs most projects.

Supporting standards include:

- Australian Standards (AS series)

### Regulatory Environment

Performance-based compliance frameworks are common.

### Deployment Considerations

- strong engineering culture  
- relatively standardized national codes  

---

## United Kingdom

### Code Framework

Key regulations include:

- Building Regulations  
- Approved Documents  
- British Standards  

Recent regulatory changes include:

- Building Safety Act  
- Gateway approval process  

### Regulatory Landscape

Planning permission is handled by local planning authorities, while building control checks technical compliance.

### Deployment Considerations

- planning system complexity  
- extensive documentation requirements  

---

## Middle East and Asia

### Code Framework

Many regions combine international standards with local regulations.

Examples include:

- Dubai Building Code  
- Singapore Building Control Act  

### Regulatory Landscape

Large international projects often follow global design standards.

### Deployment Considerations

- rapid development cycles  
- centralized project governance  

---

# Cross-Discipline Pain Points

The following coordination failures are common across AEC projects.

| # | Failure | Example | Cost Impact |
|---|---|---|---|
| 1 | Mechanical duct clash | HVAC duct intersects structural beam | redesign and delay |
| 2 | Electrical room undersized | Equipment cannot fit in allocated space | redesign |
| 3 | Ceiling space conflicts | Mechanical systems exceed available space | layout revisions |
| 4 | Structural penetration conflicts | Pipe openings not coordinated | structural changes |
| 5 | Fire protection conflicts | Sprinkler routing blocked | installation delay |
| 6 | Equipment access ignored | Maintenance access impossible | redesign |
| 7 | Shaft misalignment | Vertical systems not aligned between floors | rework |
| 8 | Late architectural change | Engineering redesign required | schedule impact |
| 9 | Code compliance gaps | Egress width insufficient | redesign |
| 10 | Specification mismatches | Materials unavailable | procurement delay |

Typical cost impact:

- $20,000 to $200,000 per coordination failure  
- schedule delays ranging from 1 to 4 weeks  

---

# Digital Maturity Tiers

AEC firms vary widely in technological maturity.

| Tier | Share of Firms | Characteristics |
|---|---|---|
| Leaders | 10–15% | BIM-first workflows, cloud collaboration |
| Middle | 50–60% | Mixed CAD and BIM workflows |
| Laggards | 30–40% | Manual QA processes |

---

## Leaders

Characteristics include:

- integrated BIM workflows  
- automated clash detection  
- cloud collaboration platforms  

Typical tools:

- Revit  
- BIM 360  
- Navisworks  

---

## Middle Tier

Most firms fall into this category.

Characteristics include:

- mixed CAD and BIM workflows  
- Excel-based coordination tracking  

---

## Laggards

Characteristics include:

- paper-based drawing reviews  
- manual QA checklists  

Adoption barriers include:

- cost  
- training requirements  
- cultural resistance  

---

# Industry Glossary

## Documents

| Term | Definition |
|---|---|
| Construction Documents | Final drawings used for construction |
| Specifications | Detailed material and system requirements |
| Shop Drawings | Fabrication drawings from contractors |
| RFIs | Questions submitted by contractors |
| Submittals | Product documentation submitted for approval |

---

## QA / QC

| Term | Definition |
|---|---|
| Quality Assurance | Process-oriented review procedures |
| Quality Control | Verification of design accuracy |
| Peer Review | Independent internal review |
| Clash Detection | Identifying model conflicts |
| Redlining | Annotating drawing corrections |

---

## Codes and Compliance

| Term | Definition |
|---|---|
| IBC | International Building Code |
| NEC | National Electrical Code |
| Fire Rating | Required fire resistance of assemblies |
| Egress | Safe building exit requirements |
| Occupancy Classification | Category of building use |

---

## Technology

| Term | Definition |
|---|---|
| BIM | Building Information Modeling |
| Digital Twin | Operational building model |
| IFC | Interoperable BIM data format |
| Parametric Design | Rule-based geometry generation |
| AI QA | Automated design validation |

---

This reference document summarizes the operational structure of the AEC industry for teams deploying AI systems, data platforms, and automation tools within design and engineering firms.