# ISSUE-003: Feature brief and deployment plan generator

- **Type:** Feature
- **Priority:** High
- **Effort:** Large
- **Status:** Exploration complete — ready for planning
- **Created:** 2026-03-08
- **Updated:** 2026-03-09

---

## TL;DR

When the DS identifies a feature gap (from intake output, a client call, or their own judgment), they input a description and the system generates four structured documents: an internal engineering brief (HTML), an external client brief (PDF), and a deployment plan in both HTML and markdown. All outputs are enriched with AEC context, client data, and deployment playbook patterns.

---

## Problem

Once a feature gap is identified, there is no structured process to:
1. Translate it into a clear engineering direction
2. Package it as a client-facing value document
3. Plan how and when to deploy it across clients
4. Do any of this quickly — everything is written from scratch each time

The DS needs to input a feature description and get production-ready documents out, not spend hours writing briefs manually.

---

## Proposed Behaviour

### Input
- Feature description (free text — DS writes it directly, informed by intake output or their own observation)
- Source: which client, call, checklist, or observation triggered this
- Discipline tags
- Priority/urgency signal

### Processing
Cross-reference with existing data to enrich outputs:
- `data/knowledge/` — which AEC disciplines, building codes, and QA/QC workflows are affected
- `data/clients/` — which clients would benefit; used to determine rollout order and positioning
- `data/playbook/deployment_playbook.md` — rollout phase structure and templates
- `data/playbook/client_type_definitions.md` — how to position the feature per client type
- `data/playbook/resolution_patterns.md` — relevant risk patterns and mitigations

### Outputs

| # | Document | Format | Audience | Purpose |
|---|----------|--------|----------|---------|
| 1 | **Engineering brief** | HTML | Internal — engineers | Technical walkthrough: expected behaviour, affected disciplines, AEC context, what to build and why |
| 2 | **Client brief** | PDF | External — clients | Value-first: problem, solution, what they'll see, why it matters to them |
| 3 | **Deployment plan** | HTML | Internal | Rollout phases, staggering, risks/mitigations, pricing strategy framework, milestones, success criteria |
| 4 | **Deployment plan** | Markdown | Internal | Same content as above — archivable, editable, commitable |

### Deployment Plan Contents
- Feature value, problem, solution summary
- Staggered rollout: which clients get it first (based on `data/clients/` profiles), in what phases
- Risk and mitigation log
- Pricing strategy framework (structured placeholder — DS fills actuals)
- Milestones and success criteria

### Workflow
1. DS inputs feature description via slash command or frontend page
2. System enriches with AEC context, client fit, playbook patterns
3. DS reviews enriched draft, edits, approves
4. System generates all four output documents
5. Outputs saved to `data/outputs/`

---

## Two Access Points

### A) Slash command (`/feature-brief`)
- For use mid-session in Claude Code
- Terminal-based input, same pipeline
- Quick capture when already in a workflow

### B) Frontend page
- Simple input form: text box, client selector, discipline tags, priority
- Preview of generated outputs before saving
- Faster for day-to-day use without opening Claude Code

---

## Integration Points

- `data/knowledge/` — AEC context enrichment
- `data/clients/` — client impact and rollout ordering
- `data/playbook/` — deployment structure and risk patterns
- `api/generators/html.js` — HTML document generation
- `api/generators/pdf.js` — PDF generation with Structured AI branding
- `data/outputs/` — saved output directory

---

## Out of Scope

- Linear issue creation (handled by Issue 002 — Intake)
- Loom script generation (future state)
- Automatic pipeline from Issue 002 — DS manually triggers this when ready

---

## Notes

- This is the downstream complement to Issue 002. Intake captures and structures raw signals. This pipeline turns a known feature decision into actionable documents.
- Pricing strategy output is a structured framework, not actual numbers — the DS provides pricing; the system provides the structure and rationale scaffold.
- The client brief (PDF) is external-facing — it should use Structured AI branding and be suitable for sharing directly with AEC clients.
