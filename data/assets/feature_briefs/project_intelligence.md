# Feature Brief: Project Intelligence
# Asset Type: Feature Brief
# Last Updated: 2026-03-08

---

## Feature Overview
- **Feature name:** Project Intelligence
- **Status:** Listed on website — not yet deployed
- **One-liner:** A knowledge management layer that centralizes project data, extracts relevant building codes, and surfaces institutional knowledge across the firm's project portfolio
- **Key metric:** Long-term vision feature. Targets reduction in time engineers spend searching for project information, precedent designs, and applicable codes — estimated at 15-20% of engineering time on typical projects

---

## Sales-Facing Content

### Headline
Your Firm's Knowledge, Instantly Accessible

### Value Proposition
Engineering firms accumulate decades of project knowledge — design decisions, lessons learned, code interpretations, client preferences — but it lives in email threads, meeting notes, and the memories of senior engineers. When a senior engineer retires, that knowledge walks out the door. Structured's Project Intelligence centralizes project data across the firm's portfolio, automatically extracts applicable building codes by jurisdiction, and surfaces relevant precedent designs when engineers start new projects. The result: every engineer has access to the firm's collective expertise, and institutional knowledge becomes a permanent asset.

### Key Benefits
1. **Knowledge centralization:** All project data — drawings, specs, RFIs, submittals, correspondence — indexed and searchable in one place
2. **Code extraction:** Automatically identifies applicable building codes based on project type, jurisdiction, and occupancy classification
3. **Precedent search:** "Show me how we handled emergency power on our last three hospital projects" — answered in seconds
4. **Knowledge retention:** Institutional knowledge captured and preserved independent of individual engineers

### Client Proof Points
- Not yet deployed — long-term vision feature
- Market validation: In discovery interviews, 8 of 10 AEC firm leaders identified "knowledge retention" and "finding relevant past project data" as top-3 operational pain points
- Industry reference: Engineers spend an estimated 5.5 hours per week searching for project information (McGraw Hill Construction study)

### Demo Highlights
- New hospital project initiated — system automatically surfaces applicable IBC occupancy requirements, NEC healthcare provisions, ASHRAE healthcare ventilation standards, and FGI Guidelines
- Engineer searches "emergency generator sizing for 500-bed hospital" — system returns 3 precedent projects with design parameters, code references, and lessons learned
- Project dashboard shows all active code requirements, open RFIs, pending submittals, and design decision log in one view
- Senior engineer's code interpretation on a past project surfaces automatically when a similar design question arises on a new project

### Disciplines Supported
All disciplines (planned) — discipline-agnostic knowledge layer

---

## Internal Product Spec

### Technical Capabilities
- Document ingestion: indexes drawings, specifications, RFIs, submittals, meeting notes, correspondence, and design calculations across project portfolio
- Code knowledge base: maintains structured database of building codes (NEC, IBC, ASHRAE, FGI, ADA, local amendments) mapped to project types and jurisdictions
- Jurisdiction mapping: given a project address and occupancy type, automatically identifies applicable codes, editions, and local amendments
- Semantic search: natural language queries across entire project portfolio ("how did we handle fire alarm zoning on K-12 projects in Texas?")
- Precedent matching: identifies similar past projects based on building type, size, jurisdiction, and discipline scope
- Knowledge capture: extracts design decisions, lessons learned, and code interpretations from project documentation and tags them for future retrieval

### Performance Characteristics
- Document ingestion: processing time varies by document type (drawings: 10-30 seconds each, specs: 1-2 minutes per section, correspondence: batch processing)
- Semantic search: sub-second query response for indexed portfolio
- Jurisdiction mapping accuracy: dependent on code database coverage — major US jurisdictions targeted first
- Precedent matching relevance: not yet validated with client data — internal testing shows relevant results in top-3 for 70%+ of queries
- Knowledge extraction accuracy: estimated 65-75% for automated extraction from unstructured documents (meeting notes, emails)

### Deployment Configuration
- Portfolio scope: configure which projects, date ranges, and document types to index
- Code database: select applicable code families (NEC, IBC, ASHRAE, etc.) and editions
- Jurisdiction database: map firm's active jurisdictions for code applicability
- Access control: role-based access to project data (project-level, discipline-level, firm-wide)
- Integration: feeds into Code Compliance, Specs Sync, and Document Generation features when deployed

### Known Limitations
- Knowledge extraction from unstructured documents (emails, meeting notes) has moderate accuracy — structured documents (specs, schedules) perform better
- Code database coverage: US codes prioritized. International codes (Eurocodes, NCC, NBC Canada) not in initial scope
- Jurisdictional amendment database requires ongoing maintenance as codes are updated and adopted
- Does not generate design recommendations — surfaces relevant precedent and codes for human decision-making
- Historical project data quality varies significantly — older projects with poor documentation yield less useful knowledge
- Privacy and confidentiality controls needed for firms with NDA-protected client projects

---

## Deployment Guide

### Prerequisites
- Firm project archive accessible in digital format (drawings, specs, RFIs, submittals)
- Project metadata: building type, jurisdiction, disciplines, key dates, team members
- Firm's active jurisdiction list (states/cities where firm has current projects)
- IT support for document storage integration (file servers, SharePoint, BIM 360, Procore, or equivalent)
- Executive sponsor who understands long-term knowledge management value
- Champion senior engineer or knowledge management lead identified

### Onboarding Steps
1. Inventory firm's project archive — assess volume, format, and quality of available documentation
2. Define portfolio scope for initial indexing (recommended: last 3-5 years of completed projects in primary building types)
3. Configure document ingestion pipeline (file server, cloud storage, or project management platform integration)
4. Index project metadata and establish project classification taxonomy (building type, jurisdiction, discipline scope)
5. Configure code database for firm's active jurisdictions and primary code families
6. Run initial indexing of scoped project portfolio
7. Validate semantic search with champion senior engineer — test 10-15 real queries they would ask
8. Tune search relevance and precedent matching based on feedback
9. Pilot with 5-10 engineers on new project kickoffs — does the system surface useful precedent?
10. Iterate on knowledge capture workflows — what knowledge should be explicitly tagged vs automatically extracted?

### Key Patterns to Follow
- Start with structured data (specs, schedules, equipment data) before tackling unstructured data (emails, meeting notes)
- Senior engineers are the validation layer — their feedback on search relevance is the primary tuning signal
- Frame as "institutional memory preservation" for firm leadership — resonates with partners concerned about succession
- Code jurisdiction mapping provides immediate standalone value even before full portfolio indexing
- Don't over-promise AI-generated design recommendations — this is a knowledge retrieval and organization tool
- Respect confidentiality boundaries — some projects cannot be cross-referenced due to client NDAs

### Success Criteria
- Engineers find relevant precedent projects within 2 minutes for 80%+ of new project kickoffs
- Applicable codes and jurisdictional requirements auto-identified correctly for 90%+ of new projects
- 30%+ reduction in time spent searching for project information (self-reported by pilot group)
- Firm leadership identifies knowledge retention value within first quarter of deployment

### Risks
- Data quality: firms with poor project documentation archives will see limited value — assess archive quality before committing to deployment
- Adoption: knowledge management tools historically have low adoption in AEC firms — needs active champion and visible wins early
- Scope creep: firm leadership may expect Project Intelligence to "answer any question" — set clear expectations on retrieval vs recommendation
- Maintenance burden: code database and jurisdiction mappings require ongoing updates — plan for maintenance resources
- Confidentiality: cross-project knowledge sharing may conflict with client NDAs — implement project-level access controls before deployment
- Long ramp-up: full portfolio indexing and tuning is a multi-month effort — set realistic timeline expectations with firm leadership
