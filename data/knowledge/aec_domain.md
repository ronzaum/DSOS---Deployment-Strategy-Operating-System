# AEC Domain — Knowledge Base
# Layer 1: Industry Knowledge
# Last Updated: 2026-03-08

---

## Overview

Architecture, Engineering, and Construction (AEC) is a $13+ trillion global industry. It encompasses the design, engineering, construction, and operation of the built environment — buildings, infrastructure, roads, bridges, utilities, and everything humans construct.

Structured AI operates in the design phase of AEC, specifically at the intersection of design engineering and quality assurance.

---

## 1. Industry Structure

### The Project Lifecycle
```
Planning → Design → Construction → Operations
    ↓          ↓           ↓             ↓
 Owner     Architects   Contractors   Facility
 needs     Engineers    Builders      Managers
           Consultants  Trades
```

### Where Structured AI Plays
**Design phase** — specifically the quality assurance and compliance checking process that happens between design production and construction handoff. This is where drawings are reviewed, errors are caught (or missed), and construction documents are finalized.

### Key Players
| Role | What They Do | Relationship to Structured AI |
|------|-------------|-------------------------------|
| **Owner / Developer** | Commissions the project. Sets budget and timeline | End beneficiary — better QA/QC = fewer change orders |
| **Architect** | Designs the building. Produces architectural drawings | Potential user — architectural QA/QC checks |
| **MEP Engineer** | Designs mechanical, electrical, plumbing systems | Primary user — MEP QA/QC is core product |
| **Structural Engineer** | Designs structural system (beams, columns, foundations) | Future user — structural QA/QC in development |
| **Civil Engineer** | Designs site, grading, utilities, stormwater | Future user — civil QA/QC in early deployment |
| **General Contractor** | Builds the project. Reviews design documents | User — contractor drawing review (AWC) |
| **Subcontractor** | Executes specific trades (electrical, HVAC, plumbing) | End beneficiary — better drawings = less rework |
| **Building Official / Code Inspector** | Reviews for code compliance. Issues permits | Structured AI helps pass their review |

---

## 2. Discipline Relationships

### How Disciplines Interact
```
Architecture (spatial design, aesthetics, program)
    ↕ coordinates with
Structural Engineering (holds up the building)
    ↕ coordinates with
MEP Engineering (makes the building work)
    ↕ coordinates with
Civil Engineering (connects the building to the site)
```

### Cross-Discipline Pain Points (Why Coordination Matters)
| Conflict Type | Example | Cost if Missed |
|--------------|---------|----------------|
| MEP vs Structural | Duct routed through a structural beam | $10K-$200K change order |
| MEP vs Architecture | Electrical panel placed behind a door swing | $5K-$50K relocation |
| Structural vs Civil | Foundation depth conflicts with utility easement | $50K-$500K redesign |
| Architecture vs Civil | Building footprint doesn't fit site grading | $20K-$100K site redesign |
| MEP vs MEP (internal) | Electrical conduit conflicts with plumbing pipe | $5K-$20K rerouting |

### The Coordination Meeting
Weekly meeting where discipline leads overlay their drawings and identify conflicts. This is the primary coordination mechanism in most firms. Structured AI's cross-discipline review aims to catch these conflicts continuously, not just weekly.

---

## 3. Common Pain Points in AEC

### For Design Engineers
1. **30%+ time on grunt work** — manual documentation, report formatting, QA checklists, code lookup
2. **Code compliance from memory** — NEC is 1,000+ pages. No engineer knows every article
3. **Cross-discipline blind spots** — each discipline checks their own work but not others'
4. **Deadline pressure** — QA/QC is the first thing cut when projects run late
5. **Junior engineer ramp-up** — takes 3-5 years to develop the "eye" for catching errors

### For Contractors
1. **Reviewing others' work** — contractors receive drawings they didn't produce. Must find errors before building
2. **RFI overhead** — every error found = RFI = 2-5 day turnaround = schedule delay
3. **Bid risk** — missing details in drawings = assumptions in estimates = margin risk
4. **Change orders** — errors found during construction = change orders = cost overruns

### For Firm Leadership
1. **Liability** — errors in design documents create professional liability exposure
2. **Reputation** — repeated errors damage client relationships and win rates
3. **Efficiency** — QA/QC is essential but non-billable time. Reducing QA/QC time improves margins
4. **Talent** — engineers want to design, not check. QA/QC grunt work drives turnover

---

## 4. Industry Language Glossary

### Documents
| Term | Definition |
|------|-----------|
| **Drawing set** | Complete package of design drawings for a project or discipline. Typically 50-500+ pages |
| **Sheet** | Single page within a drawing set. Identified by sheet number (E-001, M-001, A-101, etc.) |
| **Plan** | Top-down view of a floor or level. Floor plan, electrical plan, mechanical plan, etc. |
| **Elevation** | Side view of a building or component |
| **Section** | Cut-through view showing internal structure |
| **Detail** | Enlarged view of a specific component or connection |
| **Spec / Specification** | Written document describing materials, methods, and quality requirements. Accompanies drawings |
| **Schedule** | Table of equipment, rooms, fixtures, etc. with properties (e.g., door schedule, panel schedule) |
| **Submittal** | Package of documents submitted for review (to client, contractor, or building official) |

### QA/QC Terms
| Term | Definition |
|------|-----------|
| **QA/QC** | Quality Assurance / Quality Control. Review process for design documents |
| **Redline** | Markup showing corrections needed. Traditionally in red pen, now digital (Bluebeam) |
| **RFI** | Request for Information. Formal question from contractor to designer about unclear drawings |
| **Change order** | Modification to construction contract due to design change or error. Costs money and time |
| **Coordination** | Process of aligning drawings across disciplines to avoid conflicts |
| **Clash** | Physical conflict between elements from different disciplines (e.g., duct hits beam) |
| **As-built** | Drawing updated to reflect what was actually constructed (vs what was designed) |
| **Punch list** | List of items to fix before project completion |

### Code & Compliance Terms
| Term | Definition |
|------|-----------|
| **Building code** | Legal requirements for building design and construction. IBC, NCC, etc. |
| **NEC** | National Electrical Code (NFPA 70). US electrical installation standard |
| **ASHRAE** | American Society of Heating, Refrigerating and Air-Conditioning Engineers. Sets HVAC standards |
| **IBC** | International Building Code. Adopted (with amendments) by most US states |
| **NCC** | National Construction Code. Australian building code |
| **ADA** | Americans with Disabilities Act. Accessibility requirements (US) |
| **DDA** | Disability Discrimination Act. Accessibility requirements (Australia) |
| **DA** | Development Application. Planning approval process (Australia) |
| **Egress** | Path of exit from a building. Critical life safety requirement |
| **Fire rating** | Time a building element resists fire (e.g., 2-hour fire-rated wall) |

### Technology Terms
| Term | Definition |
|------|-----------|
| **BIM** | Building Information Modeling. 3D digital representation of a building |
| **Revit** | Autodesk's BIM software. Industry standard for 3D building design |
| **AutoCAD** | Autodesk's 2D drafting software. Still widely used for civil and some MEP work |
| **Navisworks** | Autodesk's clash detection software. Combines models from different disciplines |
| **Bluebeam Revu** | PDF markup software. Industry standard for drawing review and redlining |
| **BIM 360** | Autodesk's cloud collaboration platform for BIM projects |
| **PlanGrid** | Field collaboration tool (acquired by Autodesk). Used by contractors for on-site drawing access |
| **CAD** | Computer-Aided Design. General term for digital design tools |

### Business Terms
| Term | Definition |
|------|-----------|
| **ACV** | Annual Contract Value. Revenue per client per year |
| **FDE** | Forward Deployed Engineer. On-site engineering resource embedded at client (Palantir model) |
| **TIC** | Testing, Inspection, and Certification. Adjacent industry to AEC |
| **MEP** | Mechanical, Electrical, Plumbing. Combined building systems discipline |
| **GC** | General Contractor. Builds the project |
| **Subconsultant** | Specialty firm hired by lead designer for specific discipline work |
| **ESOP** | Employee Stock Ownership Plan. GPD and 4Creeks are employee-owned |

---

## 5. Market Context

### Market Size
- **Global AEC market:** $13+ trillion
- **AI in construction market:** $3.1B (2024) → projected $15.8B+ by 2030 (CAGR ~30%)
- **AEC design software market:** ~$12B

### Industry Characteristics
- **Conservative adoption:** AEC is one of the least digitized industries. Manual processes persist
- **High fragmentation:** Millions of firms, most small (<50 people). Enterprise firms (500+) are a minority
- **Regulation-heavy:** Every project must comply with building codes. Compliance is non-negotiable
- **Project-based:** Revenue tied to individual projects, not recurring subscriptions (traditionally)
- **Liability-driven:** Errors create professional liability. E&O insurance is mandatory. This drives QA/QC investment

### Why AI Is Coming to AEC Now
1. **Computer vision maturity** — vision models can now read engineering drawings accurately
2. **LLM capability** — natural language understanding can process building codes and specifications
3. **Cloud infrastructure** — processing power for large drawing sets is now accessible
4. **Industry pressure** — $177B annual cost of construction rework. Investors pushing for efficiency
5. **Talent shortage** — not enough engineers to do the work. AI augments, doesn't replace

### Competitive Landscape (Key Players)
| Company | Focus | Threat Level |
|---------|-------|-------------|
| Nomic AI | 380+ building codes, QA/QC + submittals + RFP | 5/5 |
| Firmus AI | 2D drawing review (acquired by Bluebeam parent) | 4/5 |
| Articulate | Same YC batch, targets GCs | 3/5 |
| Autodesk | Building AI into Revit | 3/5 (medium-term) |
| UpCodes | Building code search + AI copilot | 2/5 |
| Trunk Tools | AI for construction workflows | 2/5 |
| mbue | AI QA/QC for architectural review | 2/5 |
