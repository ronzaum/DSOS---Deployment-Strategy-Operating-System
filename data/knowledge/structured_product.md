# Structured AI — Product Knowledge

# Layer 1: Product Information

# Last Updated: 2026-03-08

---

## What Structured AI Does

AI agents that automatically review construction drawings and documents for errors. Replaces manual QA/QC — engineers checking thousands of pages by hand — with AI that detects symbols, checks codes, and catches issues in seconds.

**Not** a generic document review tool with AI bolted on. Purpose-built for AEC (architecture, engineering, construction) with a proprietary vision model trained on thousands of engineering symbols.

**Platform:** app.getstructured.ai

---

## Core Product Building Blocks

### 1. 2D Drawing Checks

- **Status:** Live — core product
- **What it does:** Computer vision agents review 2D construction drawings (floor plans, elevations, electrical plans, mechanical layouts). Detects and interprets all symbols on the drawing. Finds code violations, safety issues, and design consistency problems
- **Performance:** Analyzes 100-page blueprints in minutes. Found 5 critical issues in ~10 seconds in demo
- **Check types:** Symbol accuracy, label completeness, equipment connections, routing conflicts, drawing readability
- **Example issues caught:** Unlabeled ground bar (NEC 250 violation), overlapping symbols (constructibility nightmare), CRA system with no power source (3-4 weeks delay), missing fused disconnects (NEC 430 violation), spelling errors
- **Disciplines supported:** Electrical (most mature), mechanical (Phase 2 at Syska), civil (Phase 1 at 4Creeks), architectural (planned for SJB)

### 2. Code Compliance

- **Status:** Live
- **What it does:** Flags code compliance issues and links to relevant building codes. AI checks drawings against building codes and standards automatically
- **Codes supported (US):** NEC (National Electrical Code) — Articles 250, 430, and others; ASHRAE 62.1 (ventilation rates), ASHRAE 90.1 (energy); IBC (International Building Code) — egress, fire safety, accessibility
- **Codes in progress:** NCC Volume 1 (Australian National Construction Code) — for SJB deployment; California Building Code (CBC) amendments — for 4Creeks
- **Example checks:** Exit corridor minimum width (36"), stairway clear width (36"), ceiling heights (7' min habitable), ventilation rates (5 CFM/person offices), electrical panel clearances
- **Gap:** Structural codes (AISC, ACI), civil codes (local municipal), planning/zoning codes not yet supported

### 3. Standards Enforcement

- **Status:** Live
- **What it does:** AI indexes existing drawings, templates, and project files to learn firm-specific naming conventions, symbology, and quality requirements. Then enforces those standards on new drawings
- **How it learns:** Ingests client's symbol library, title block templates, abbreviation standards, layer naming conventions. Builds a firm-specific standards model
- **Key learning:** Must index ALL standard versions (current + legacy) to avoid false positives on legacy projects
- **Key learning:** Multi-disciplinary firms need discipline-specific standards profiles, not one company-wide profile
- **Deployed at:** Syska Hennessy (firm-specific MEP standards), GPD Group (company-wide + discipline profiles), 4Creeks (in progress)

### 4. Document Generation & Report QA

- **Status:** Built out (per Issy interview)
- **What it does:** Ensures design documents, specifications, Excel/Revit schedules are consistent. Also generates documents — submittals, reports, compliance packages
- **Deployment status:** Not yet deployed to clients. Planned for Syska Phase 3 (project submittals) and SJB Phase 2 (DA submission packages)

### 5. 3D Model QC (Revit)

- **Status:** In development
- **What it does:** Checks coordination between trades in 3D BIM models (Revit). Catches last-minute updates not communicated between disciplines. Cross-discipline clash detection at the model level
- **Deployment status:** Pilot at Syska Hennessy — 2 project teams testing. Robert Ioanna: "If you can catch coordination issues in the model before we print drawings, that's the real game changer"
- **Integration:** Revit API, BIM 360

### 6. Specs Sync

- **Status:** Listed on website (Fondo launch page)
- **What it does:** Automatically synchronizes Revit models, specifications, and schedules across disciplines. Ensures spec callouts match drawing annotations match model properties
- **Deployment status:** Not yet deployed. Planned for Syska Phase 3

### 7. Project Intelligence

- **Status:** Listed on website (Fondo launch page)
- **What it does:** Centralizes project data, extracts relevant building codes and standards. Knowledge management layer that connects drawings, specs, codes, and project requirements
- **Deployment status:** Not yet deployed

---

## Technical Architecture

### AI Stack


| Layer                     | Detail                                                                                                                  | Confidence                                                |
| ------------------------- | ----------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------- |
| Computer vision           | Proprietary foundational vision model trained on thousands of engineering symbols. Reads plans "like an expert"         | CONFIRMED — YC page, Fondo, website                       |
| LLM / reasoning           | Generates natural language summaries of issues, recommended solutions, and code references. "Ask in Chat" for follow-up | CONFIRMED from demo — unclear if proprietary or API-based |
| RAG / document processing | Brandon's Chroma DB research likely informs building code document processing. 476-star chunking evaluation framework   | INFERRED                                                  |
| Rule engine               | Criteria cards have specific check IDs (SP-1, CRAC-1, etc.). Structured rule definitions, not purely generative         | INFERRED from demo UI                                     |


### Platform Stack

- **Frontend:** SvelteKit + Tailwind CSS
- **Backend:** FastAPI + Python
- **Infrastructure:** Azure, Docker, Kubernetes
- **Database:** PostgreSQL
- **Integrations:** Revit API, BIM 360
- **Platform URL:** app.getstructured.ai/projects/{project-id}/qaqc/1

### UI Design Patterns


| Element             | Detail                                                                                       |
| ------------------- | -------------------------------------------------------------------------------------------- |
| Color coding        | Red = failure/issue, Green = pass, Blue = currently checking, White/gray = not yet evaluated |
| Criteria cards      | ID code (SP-1, CRAC-1, SC-1, etc.), checklist items, AI Summary box (red/green background)   |
| Issue cards         | Issue ID, description, numbered recommended solutions, "Ask in Chat" / "Dismiss" buttons     |
| Drawing annotations | Red labels with text + red dashed bounding boxes pinpointing issues on actual drawings       |
| Navigation          | Sheets / Criteria / Issues / Chat tabs + Re-run Check button                                 |


---

## Performance Claims


| Claim                                                                         | Source      | Confidence                                  |
| ----------------------------------------------------------------------------- | ----------- | ------------------------------------------- |
| Analyzes 100-page blueprints against 2,000 pages of building codes in minutes | Website, YC | MARKETING — no independent verification     |
| 150% more error detection than manual review                                  | Website     | MARKETING — no methodology disclosed        |
| Found 5 critical issues in ~10 seconds                                        | Demo video  | CONFIRMED in demo (demo conditions)         |
| "Issue guarantee"                                                             | Website     | MARKETING — no details on what this entails |


---

## Security & Compliance


| Feature                    | Status  | Notes                                                             |
| -------------------------- | ------- | ----------------------------------------------------------------- |
| Bank-grade encryption      | Claimed | No specifics on implementation                                    |
| SOC 2 compliance           | Claimed | No evidence of completed Type II audit. Aspirational for pre-seed |
| On-premise / private cloud | Claimed | "Data remains in client's environment"                            |


---

## Integrations


| Integration     | Function                                          | Depth                         |
| --------------- | ------------------------------------------------- | ----------------------------- |
| Autodesk Revit  | 3D BIM model QA/QC, cross-discipline coordination | Core — 3D QC building block   |
| Microsoft Word  | Document automation, template generation          | Core — doc gen building block |
| Microsoft Excel | Schedule synchronization, data consistency        | Listed                        |
| SharePoint      | Document management                               | Listed                        |
| Google Drive    | File storage                                      | Listed                        |
| Gmail           | Communication                                     | Listed                        |
| Outlook         | Communication                                     | Listed                        |


---

## Product Roadmap


| Area                             | Status             | Evidence                            |
| -------------------------------- | ------------------ | ----------------------------------- |
| 2D drawing QA/QC                 | Live, core product | Demo, website, 4 client deployments |
| Document generation & report QA  | Built out          | Issy interview                      |
| Code compliance checking         | Live               | Demo, website, 3 client deployments |
| Standards enforcement            | Live               | Website, 2 client deployments       |
| Custom check requests            | Live               | Patra call                          |
| 3D model QC (Revit)              | In development     | Issy interview, Syska pilot         |
| Specs Sync                       | Listed on website  | Fondo launch page                   |
| Project Intelligence             | Listed on website  | Fondo launch page                   |
| Cross-discipline expansion       | In progress        | Raymond call, GPD/Syska Phase 2     |
| International codes (NCC)        | In progress        | SJB deployment requirement          |
| Generative design / AI co-design | Long-term vision   | Careers page                        |


### Known Gaps

- Structural engineering code checks (AISC, ACI, NDS)
- Civil engineering code checks (local municipal, DOT)
- Architectural compliance beyond IBC basics (planning/zoning)
- Cross-jurisdiction support (local code amendments)
- Historical drawing comparison (revision-to-revision)
- Field integration (as-built vs design comparison)

