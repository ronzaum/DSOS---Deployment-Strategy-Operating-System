# Structured AI — Product & Features

**Last updated:** 2026-03-08

---

## 1. Core Platform

AI agents that automatically review construction drawings and documents for errors. Deployed at `app.getstructured.ai`.

### What the Agents Do

1. **Detect and interpret all symbols** on engineering drawings using a proprietary foundational vision model trained on thousands of engineering symbols
2. **Check against three categories:**
  - Code violations (NEC, ASHRAE, building codes)
  - Safety issues (would fail inspection)
  - Design consistency / constructibility problems
3. **Cross-discipline review:** Looks across MEP, civil, structural, and architectural sets to catch inconsistencies
4. **Standards learning:** Indexes existing drawings, templates, and project files to learn firm-specific naming conventions, symbology, and quality requirements
5. **Custom check requests:** Clients can request new checks specific to their workflows (confirmed live, per Patra call)

### Performance Claims


| Claim                                                                         | Source           | Confidence                                              |
| ----------------------------------------------------------------------------- | ---------------- | ------------------------------------------------------- |
| Analyzes 100-page blueprints against 2,000 pages of building codes in minutes | Website, YC page | MARKETING — no independent verification                 |
| 150% more error detection than manual review                                  | Website          | MARKETING — no methodology disclosed                    |
| Found 5 critical issues in ~10 seconds                                        | Demo video       | CONFIRMED in demo (but demo conditions, not production) |
| "Issue guarantee"                                                             | Website          | MARKETING — no details on what this entails             |


---

## 2. Product Building Blocks

From Issy's Startup Strides interview — these are the modular components deployed in different configurations per firm:


| Block                               | Description                                                                                               | Status             | Source              |
| ----------------------------------- | --------------------------------------------------------------------------------------------------------- | ------------------ | ------------------- |
| **Document generation & report QA** | Ensures design documents, specifications, Excel/Revit schedules are consistent; also generates documents  | Built out          | Issy interview      |
| **2D drawing checks**               | Computer vision to verify exhausts, symbols, labels on drawings; building code compliance                 | Live, core product | Demo video, website |
| **3D model QC (Revit)**             | Checks coordination between trades in 3D models; catches last-minute updates not communicated             | In development     | Issy interview      |
| **Specs Sync**                      | Automatically synchronizes Revit models, specifications, and schedules across disciplines                 | Listed on website  | Fondo launch page   |
| **Project Intelligence**            | Centralizes project data, extracts relevant building codes and standards                                  | Listed on website  | Fondo launch page   |
| **Standards Enforcement**           | AI learns firm-specific standards by indexing existing drawings, templates, and project files             | Listed on website  | Website             |
| **Code Compliance**                 | Flags code compliance issues and links to relevant building codes, ASHRAE standards, and NEC requirements | Live               | Website, demo       |


---

## 3. Technical Architecture

### AI Approach


| Layer                         | What's known                                                                                                                                    | Confidence                                                    |
| ----------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| **Computer vision**           | Proprietary foundational vision model trained on thousands of engineering symbols. Reads plans "like an expert."                                | CONFIRMED — YC page, Fondo, website                           |
| **LLM / reasoning**           | Generates natural language summaries of issues, recommended solutions, and code references. "Ask in Chat" feature for conversational follow-up. | CONFIRMED from demo — but unclear which LLM or if proprietary |
| **RAG / document processing** | Brandon's RAG chunking research at Chroma DB likely informs how they process lengthy building code documents                                    | INFERRED — not confirmed                                      |
| **Rule engine**               | Criteria cards have specific check IDs (SP-1, CRAC-1, etc.) suggesting structured rule definitions, not purely generative                       | INFERRED from demo UI                                         |


### What Building Codes Are Covered

The website specifically mentions:

- **NEC** (National Electrical Code)
- **ASHRAE** standards
- **Building codes** (general reference)

**Not confirmed:** Specific code editions, IBC (International Building Code), specific jurisdictions, state/local amendments. The claim is "2,000 pages of building codes" but no enumerated list of supported codes exists publicly.

**Specific compliance examples cited in public materials:**
- Exit corridors: minimum width 36 inches, net clear width 32 inches
- Stairway dimensions: minimum clear width 36 inches
- Ceiling heights: habitable spaces and hallways minimum 7 feet
- Ventilation rates: outdoor air per occupancy (e.g., 5 CFM/person for offices)

### Brandon's Technical Background — Signals About the Stack

**GitHub (@brandonstarxel) — 9 public repos:**


| Repo                    | Language         | Stars | Relevance                                                                                                                                                                               |
| ----------------------- | ---------------- | ----- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `chunking_evaluation`   | Python           | 476   | RAG chunking evaluation framework for Chroma Technical Report. Novel synthetic evaluation set generation. Directly relevant to how Structured AI might process building code documents. |
| `semantic-chunker`      | Jupyter Notebook | 5     | Original Chroma DB semantic chunking code                                                                                                                                               |
| `genderbias`            | Python           | —     | Gender bias metrics for image-language models. Relevant to vision model expertise.                                                                                                      |
| `quantum_rust`          | Rust             | —     | Quantum simulation. Shows breadth but not directly relevant.                                                                                                                            |
| `fraunhoferdiffraction` | C# / Unity       | —     | Physics simulation                                                                                                                                                                      |
| `personalweb`           | JavaScript       | —     | Personal website                                                                                                                                                                        |


**Research papers:**

- "Evaluating Chunking Strategies for Retrieval" — Chroma Technical Report. Novel synthetic evaluation methodology for RAG.
- "Balancing the Picture: Debiasing Vision-Language Datasets with Synthetic Contrast Sets" — NeurIPS Workshop, 22 citations, arXiv: 2305.15407. Uses Stable Diffusion for bias reduction in vision-language models.

**Work at Syska Hennessy:**

- Built FastAPI chatbot POC with Docker on GCP
- Led Kubernetes production deployment scaling to 200+ concurrent users
- This suggests: Python backend, containerized, Google Cloud infrastructure

**Work at Chroma DB (Apr-Sep 2024):**

- AI Researcher in Residence
- RAG chunking research
- This is directly applicable to processing building codes and specifications

### Tech Stack

**From public job listings (Work at a Startup page) and other sources:**

- **Frontend:** SvelteKit + Tailwind CSS (responsive interface for reviewing AI findings)
- **Backend:** FastAPI + Python
- **Infrastructure:** Azure cloud, Docker, Kubernetes (Brandon's Syska work used GCP — may have migrated)
- **Database:** PostgreSQL
- **Vision:** Custom foundational vision model trained on thousands of engineering symbols (not off-the-shelf OCR)
- **Document processing:** RAG-based, informed by Brandon's Chroma DB chunking research
- **LLM layer:** Unknown — could be Claude, GPT-4, or fine-tuned model
- **Integrations:** Revit API, BIM 360
- **Platform:** Web app at app.getstructured.ai

**Sources:** Work at a Startup page (SvelteKit, Tailwind, FastAPI, Azure, PostgreSQL); YC job listings; Brandon's background.

**CAVEAT:** Some elements are inferred from public signals. The actual stack may differ.

---

## 4. UI / UX

From demo video and screenshots — primary reference for the platform interface.

### Platform URL Pattern

`app.getstructured.ai/projects/{project-id}/qaqc/1`

### Layout

- **Header:** "Structured AI" logo (top-left), user avatar + name (top-right)
- **Navigation:** "Back to Project" link → "QAQC Check" page title
- **Left panel:** Drawing viewer — sheets grid view, zoom controls (30%, 50%), page navigation (1/6)
- **Right panel tabs:** `Sheets` | `Criteria` | `Issues` | `Chat` | `Re-run Check` (button)

### Color Coding System


| Color      | Meaning                  |
| ---------- | ------------------------ |
| Red        | Failure / issue detected |
| Green      | Pass                     |
| Blue       | Currently checking       |
| White/gray | Not yet evaluated        |


### Criteria Cards

Each check has a structured card with:

- **ID code** (SP-1 = Spelling, CRAC-1 = CRAC system, SC-1 = Scales, CL-1 = Clarity, XR-1 = Cross-referencing, OC-1 = Over-current, DR-1 = Door annotations)
- **Checklist items** within each criteria (e.g., CRAC-1 has 8 sub-checks)
- **AI Summary box** — red background for failures, green for passes
- Natural language explanation of what passed/failed and why

### Issue Cards

When failures are found, issue cards include:

- **Issue ID** (e.g., issue-gb-03, issue-fd-04)
- **Description** of the problem
- **Numbered recommended solutions** (typically 3-4 specific actions)
- **Action buttons:** "Ask in Chat" | "Dismiss"

### Drawing Annotations

Issues are visually pinpointed on the actual drawings:

- Red labels with text descriptions (e.g., "CRAC Shown Without Electrical Connection")
- Red dashed bounding boxes around the problem area
- Users can click/zoom to each issue

### Demo Results — Issues Found


| #   | Issue                                       | Category                                  | Impact                           |
| --- | ------------------------------------------- | ----------------------------------------- | -------------------------------- |
| 1   | Unlabeled ground bar                        | Safety / Code violation (NEC Article 250) | Would fail inspection            |
| 2   | Overlapping symbols                         | Constructibility                          | On-site confusion, ~1 day rework |
| 3   | CRA system with no power source             | Design error                              | Massive cost, 3-4 weeks delay    |
| 4   | Missing fused disconnects on shared circuit | NEC Article 430                           | Code violation                   |
| 5   | Spelling error ("ELECTICAL" → "ELECTRICAL") | Quality / professionalism                 | Drawing error                    |


---

## 5. Integrations

Lives inside the tools engineers already use — described as agents that work within these platforms:


| Integration         | Function                                                        | Depth                                     |
| ------------------- | --------------------------------------------------------------- | ----------------------------------------- |
| **Autodesk Revit**  | 3D BIM model QA/QC, cross-discipline coordination checking      | Core — 3D model QC building block         |
| **Microsoft Word**  | Document automation, template generation, specification writing | Core — document generation building block |
| **Microsoft Excel** | Schedule synchronization, data consistency                      | Listed                                    |
| **SharePoint**      | Document management and collaboration                           | Listed                                    |
| **Google Drive**    | File storage integration                                        | Listed                                    |
| **Gmail**           | Communication integration                                       | Listed                                    |
| **Outlook**         | Communication integration                                       | Listed                                    |


**Note:** The claim is these agents "live inside" existing tools, suggesting deep plugin/add-in level integration, not just file import/export. The actual depth of integration is not publicly demonstrated beyond the web platform.

---

## 6. Security & Compliance


| Feature                               | Status  | Confidence                                       |
| ------------------------------------- | ------- | ------------------------------------------------ |
| Bank-grade encryption                 | Claimed | Website — no specifics on implementation         |
| SOC 2 compliance                      | Claimed | Website — no evidence of completed Type II audit |
| On-premise / private cloud deployment | Claimed | Website: "Data remains in client's environment"  |


**Note:** SOC 2 compliance is claimed on the website, but no evidence of a completed SOC 2 Type II audit report was found. This may be aspirational or in-progress. For a pre-seed company of ~10 people, a completed SOC 2 audit would be unusual.

---

## 7. Product Roadmap


| Area                                    | Status             | Signal source                                        |
| --------------------------------------- | ------------------ | ---------------------------------------------------- |
| 2D drawing QA/QC                        | Live, core product | Demo video, website                                  |
| Document generation & report QA         | Built out          | Issy interview                                       |
| Code compliance checking                | Live               | Demo video, website                                  |
| Standards enforcement (firm-specific)   | Live               | Website                                              |
| Custom check requests                   | Live               | Patra call                                           |
| 3D model QC (Revit)                     | In development     | Issy interview                                       |
| Specs Sync (cross-document)             | Listed on website  | Fondo launch page                                    |
| Project Intelligence                    | Listed on website  | Fondo launch page                                    |
| Cross-discipline expansion (beyond MEP) | Planned            | Raymond call, hiring structural/civil engineers      |
| Knowledge repository within firms       | Aspirational       | Raymond call (Ron's observation about "dream thing") |
| Generative design / AI co-design tools  | Long-term vision   | Careers page                                         |


### What's Not Built Yet (Gaps)

- **Structural engineering checks** — no evidence of structural code compliance (steel, concrete, timber design codes)
- **Civil engineering checks** — no evidence of site/grading/drainage code checks
- **Architectural compliance** — no evidence of planning/zoning code checks
- **Cross-jurisdiction support** — unclear how they handle different local code amendments
- **Historical drawing comparison** — no evidence of comparing current vs previous drawing revisions
- **Field integration** — no connection to construction phase (as-built vs design comparison)

---

## 8. Public Content

### Videos

- **QAQC Platform Demo** — narrated by Brandon, shows full platform walkthrough with electrical plan review
- **Vision/Lego video** — emotional brand video about engineers buried in grunt work
- **Launch video** — referenced on YC page ([https://youtu.be/CRFsqOTynng](https://youtu.be/CRFsqOTynng))
- **Upcoming:** Another launch/fundraise video mentioned by Raymond as "more traditional"

### Podcasts

- **Startup Strides** — Issy Greenslade interview (full product/team/strategy discussion)

### Blog
- **"Engineering Data in PDFs: How AI Extracts Specs and Building Codes"** — long-form article explaining how AI agents extract and link data from specs, codes, and submittals into drawing QA/QC workflows. URL: getstructured.ai/blog/construction-specs-building-codes-manual-workflows/

