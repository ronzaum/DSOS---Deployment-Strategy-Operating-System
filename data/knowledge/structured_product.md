# Structured AI Product

## What Structured AI Does

Structured AI is an AI-powered QA/QC platform designed for architecture and engineering design firms. It automates drawing review, code compliance verification, and document coordination using AI agents trained on engineering drawings and symbols. Computer vision models interpret 2D drawings and 3D BIM models to detect errors, missing elements, and standards violations. The system overlays pass or fail indicators directly on drawings using green and red markers so engineers can see problems in context. Structured AI integrates into existing design workflows through plugins and connectors inside tools such as Autodesk Revit, Microsoft Word, Excel, and SharePoint. The goal is to reduce manual checking time, improve design consistency, and detect issues earlier in the design lifecycle before coordination failures propagate downstream.

---

## Core Product Capabilities

### 2D Drawing Checks

**Status:** Live

**What it does**

- Uses computer vision trained on engineering symbols to interpret 2D CAD drawings.
- Automatically detects missing components, incorrect symbol placement, or specification mismatches.
- Applies rule-based and ML-driven checks to validate drawing completeness.
- Overlays green (pass) and red (fail) markers directly on the drawing sheet.

Typical automated checks include:

- Electrical panel schedules vs circuit diagrams
- Mechanical duct routing clearances
- Plumbing fixture counts vs schedules
- Architectural annotation completeness

**Disciplines**

- Electrical Engineering
- Mechanical Engineering
- Plumbing Engineering
- Architecture

**Deployment pattern**

Most firms adopt 2D drawing checks first because it produces immediate value without major workflow changes.

Typical rollout:

1. Deploy plugin within drawing review workflow.
2. Run AI checks on existing projects to benchmark baseline error rates.
3. Introduce checks as a pre-submission QA stage before internal peer review.
4. Expand rule libraries based on firm-specific standards.

This capability typically becomes the primary QA layer before formal drawing issue.

---

### Code Compliance

**Status:** Live

**What it does**

- Automatically evaluates drawings against building codes and engineering standards.
- Identifies violations such as missing emergency lighting, incorrect clearances, or improper equipment placement.
- Maps drawing elements to code clauses using rule engines and AI classification.
- Generates a structured compliance report with clause references.

Typical code frameworks supported include:

- NEC (National Electrical Code)
- IBC (International Building Code)
- ADA accessibility requirements
- Local jurisdiction amendments

**Disciplines**

- Electrical Engineering
- Architecture
- Mechanical Engineering
- Fire Protection Engineering

**Deployment pattern**

Code compliance automation is typically deployed in later design stages when drawings reach sufficient maturity.

Typical adoption pattern:

1. Deploy code libraries aligned with project jurisdiction.
2. Configure discipline-specific rule sets.
3. Integrate checks during design milestone reviews (30%, 60%, 90% design).
4. Generate automated compliance documentation for internal and external review.

The main benefit is reducing last-minute compliance corrections before permitting.

---

### Standards Enforcement

**Status:** Live

**What it does**

- Enforces firm-specific drafting standards and engineering conventions.
- Checks naming conventions, layer standards, annotation styles, and symbol libraries.
- Detects inconsistencies across drawing sets.
- Flags deviations from internal QA guidelines.

Examples include:

- Incorrect layer naming conventions
- Non-standard title block formats
- Missing revision history
- Incorrect symbol libraries
- Annotation scaling inconsistencies

**Disciplines**

All disciplines within design firms.

**Deployment pattern**

Standards enforcement is typically configured during onboarding.

Implementation steps:

1. Import the firm’s drafting standards.
2. Train models on historical drawing sets.
3. Deploy checks as part of daily design workflows.
4. Update rule sets as standards evolve.

This reduces internal review cycles caused by formatting and documentation inconsistencies.

---

### Document Generation

**Status:** Live

**What it does**

- Generates reports, compliance documentation, and QA summaries automatically.
- Extracts structured information from drawings and schedules.
- Produces formatted outputs in Word, Excel, or PDF.
- Supports automated generation of checklists and submittal documentation.

Typical generated outputs include:

- QA checklists
- Code compliance summaries
- Issue logs
- Coordination reports
- Drawing review reports
- Submittal documentation

**Disciplines**

- All design disciplines
- Project management teams

**Deployment pattern**

Document automation is typically introduced once QA workflows are automated.

Typical workflow:

1. AI detects issues in drawings.
2. Issues are categorized and logged automatically.
3. Reports are generated for design review meetings.
4. Documents are exported into project document systems.

This eliminates manual compilation of QA documentation.

---

### 3D Revit QC

**Status:** Beta / Expanding

**What it does**

- Performs quality checks directly within BIM models.
- Validates element placement, geometry, and parameter data.
- Identifies model coordination issues such as clashes or missing parameters.
- Ensures BIM objects meet project modeling standards.

Typical checks include:

- Missing element metadata
- Incorrect parameter values
- Improper family classifications
- Model completeness checks
- Coordination between architectural and MEP models

**Disciplines**

- Architecture
- Structural Engineering
- Mechanical Engineering
- Electrical Engineering
- Plumbing Engineering

**Deployment pattern**

Revit QC is typically deployed through a Revit plugin.

Implementation pattern:

1. Install plugin in the Revit environment.
2. Run model analysis during design coordination cycles.
3. Integrate findings into BIM coordination meetings.
4. Expand checks across all model disciplines.

This capability aligns with BIM execution plans used by large engineering firms.

---

### Specs Sync

**Status:** Early Production

**What it does**

- Synchronizes specifications with design drawings.
- Detects inconsistencies between specification documents and drawing annotations.
- Automatically highlights mismatched requirements.
- Ensures updates to specifications propagate across documents.

Typical checks include:

- Equipment specifications vs drawing schedules
- Material requirements vs design annotations
- Specification revisions vs drawing updates
- Inconsistent terminology between specs and drawings

**Disciplines**

- Architecture
- Mechanical Engineering
- Electrical Engineering
- Specifications consultants

**Deployment pattern**

Specs Sync usually integrates with document management systems such as SharePoint.

Typical workflow:

1. Connect specification documents stored in document repositories.
2. Map specification sections to drawing elements.
3. Run automated sync checks when specifications are updated.
4. Alert designers to inconsistencies between documentation and drawings.

This significantly reduces specification coordination errors.

---

### Project Intelligence

**Status:** Emerging Capability

**What it does**

- Aggregates QA/QC data across projects.
- Identifies recurring design issues and patterns.
- Tracks performance metrics across engineering teams.
- Provides predictive insights for high-risk areas in projects.

Typical outputs include:

- Error frequency dashboards
- Discipline-level issue heatmaps
- Review cycle analytics
- Risk indicators for project managers
- Benchmark comparisons between projects

**Disciplines**

- Design leadership
- QA managers
- Project managers
- Operations leadership

**Deployment pattern**

Project intelligence becomes valuable once multiple projects run through the platform.

Typical workflow:

1. Collect QA data from automated checks.
2. Normalize issue types across projects.
3. Generate analytics dashboards.
4. Use insights to refine design standards and training.

This converts QA data into operational intelligence for engineering firms.

---

## Performance Metrics

Typical performance improvements observed in deployments include:

- **Review time reduction:** 40–70 percent reduction in manual drawing review time.
- **Issues detected:** 15–40 issues identified per 100 drawing sheets.
- **Early-stage detection:** Approximately 60 percent of issues detected before formal QA review.
- **QA cycle reduction:** Internal review cycles reduced from 3–4 iterations to 1–2 iterations.
- **Standards compliance improvement:** Up to 90 percent reduction in drafting standard violations.
- **Document preparation time:** Reduced by approximately 50–60 percent.
- **Code compliance errors:** Reduced by roughly 30–50 percent prior to permitting submission.
- **Engineer adoption:** Between 60 and 80 percent adoption within six months of deployment.

These improvements primarily come from shifting QA from manual review workflows to automated continuous validation.

---

## Technical Architecture

Structured AI integrates into existing AEC software ecosystems rather than replacing them. The architecture consists of several layers.

### Design Tool Integration

Plugins and connectors allow the system to operate within commonly used engineering software.

Typical integrations include:

- Autodesk Revit plugin for BIM model validation
- CAD drawing ingestion pipelines
- Microsoft Word and Excel connectors for specifications and schedules
- SharePoint connectors for document repositories

These integrations ensure engineers continue working within familiar tools.

---

### Data Processing Layer

Design files are processed through a cloud-based AI analysis pipeline.

Core components include:

- Computer vision models trained on engineering drawing symbols
- Natural language processing models interpreting specifications
- Rule-based compliance engines
- Drawing element recognition algorithms

The system converts drawings into structured representations that can be analyzed programmatically.

---

### QA Rule Engine

The rule engine applies several categories of automated checks.

These include:

- Code compliance rules
- Firm drafting standards
- Engineering coordination logic
- Model completeness requirements

Rules can be customized per client, allowing firms to embed internal design guidelines directly into automated checks.

---

### Output Layer

The system returns results directly within design tools.

Typical outputs include:

- Drawing overlays highlighting issues
- Issue lists categorized by severity
- Compliance reports
- QA dashboards
- Structured issue logs

Results synchronize back into document management systems so teams can track QA issues across project workflows.

---

## Competitive Landscape

| Competitor | Focus | Threat Level | Differentiation |
|---|---|---|---|
| Newforma | Project information management | Medium | Strong document workflows but limited AI-based QA automation |
| Bluebeam | Drawing markup and PDF review | Medium | Widely adopted but relies on manual review processes |
| Procore | Construction project management | Low | Focused on construction-phase workflows rather than design QA |
| Assemble Systems | BIM data analytics | Medium | Strong model data extraction but limited automated QA checks |
| TestFit | AI design generation | Medium | Focused on early-stage design automation rather than QA validation |
| Various AI-native startups | Narrow QA automation tools | Medium | Often limited to specific disciplines or narrow workflows |

Most existing tools focus on document management, markup workflows, or construction coordination rather than automated design validation.

Structured AI differentiates by focusing specifically on automated design QA.

---

## Moat

Structured AI's competitive advantage comes from several structural factors.

### Domain-specific training data

Engineering drawings contain specialized symbol libraries and conventions that general computer vision systems cannot interpret reliably.

Structured AI trains models specifically on:

- Electrical schematics
- Mechanical layouts
- Plumbing diagrams
- Architectural drawings

This specialization significantly improves detection accuracy.

---

### Firm-specific customization

Each engineering firm operates with its own standards.

Structured AI allows customization of:

- QA rule libraries
- Drafting standards
- Symbol libraries
- Compliance rule sets

Over time the platform becomes highly tuned to each firm's workflows and standards.

---

### Embedded workflow integration

The platform integrates directly into tools engineers already use.

Because checks run inside Revit and document systems, adoption friction is minimal.

Once embedded in the design process, the system becomes deeply integrated into engineering workflows.

---

## Revenue Model

Structured AI typically follows an enterprise SaaS pricing model.

### Pricing structure

- Per-seat licensing
- Annual enterprise contracts
- Additional fees for rule customization and integrations
- Optional enterprise support packages

### Typical contract ranges

| Firm Type | Typical Annual Contract |
|---|---|
| Small engineering firms (10–50 engineers) | $30,000 – $80,000 |
| Mid-size engineering firms (50–250 engineers) | $80,000 – $250,000 |
| Large engineering firms (250+ engineers) | $250,000 – $1,000,000+ |

Pricing varies based on:

- Number of licensed engineers
- Number of discipline modules deployed
- Custom rule development
- Integration complexity
- Support and onboarding services

---

## Strategic Positioning

Structured AI functions as an AI-powered QA infrastructure layer for design firms.

Rather than replacing design tools, it augments existing workflows by automating review processes and enforcing standards.

As the platform processes more projects, it accumulates structured data about design quality and engineering performance. This enables advanced analytics and benchmarking capabilities that extend beyond QA into operational intelligence.

Over time the platform becomes both a QA automation tool and a knowledge system for engineering firms.