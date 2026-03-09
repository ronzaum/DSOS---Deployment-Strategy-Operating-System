# ISSUE-002: Intake — parse, structure, and action raw client input

- **Type:** Feature
- **Priority:** High
- **Effort:** Medium-Large
- **Status:** Exploration complete — ready for planning
- **Created:** 2026-03-08
- **Updated:** 2026-03-09

---

## Why This Exists

Raymond named Structured AI's core bottleneck directly: *"The bottleneck is understanding what that actually means"* — about client checklists. Their current approach to tracking client needs is *"quite ad hoc."* The biggest improvement Raymond wants is a faster iteration cycle. Signal gets lost. Patterns get rediscovered instead of compounded. There is no structured translation layer between what clients say and what gets built.

**What Intake builds:** The translation layer. Raw client input goes in, gets parsed into tagged, actionable items, and cross-referenced against the knowledge base. Issues accumulate automatically. When Ron is ready, he packages the findings into a structured plan — his recommendation for what should change — and pushes it to the team as a coherent proposal, not a scattered stream of individual complaints.

**The value:** Ron owns the product direction Raymond described. The iteration cycle gets faster because findings are structured, not buried in messy raw input. The team can act on a clear plan without Ron having to reconstruct context each time. Patterns compound across clients over time instead of disappearing. This is not a side tool — it is the foundational input layer for the entire DS-OS feedback loop.

---

## TL;DR

Build a system that takes raw, unstructured client input — QA/QC checklists, meeting transcripts, client conversations, workshop notes, deployment observations — and parses it into structured, tagged, actionable items cross-referenced against the AEC knowledge base. Ron reviews the parsed output, applies judgment, and can push findings to the team as a structured plan via Linear. Issues accumulate automatically. Patterns compound over time.

---

## Problem

Structured AI receives checklists and other client input but has no structured way to understand what items mean in practice, translate them into product decisions, or retain learnings over time. The same issues get rediscovered. The approach is ad hoc. Without a feedback loop, patterns from client interactions and feature deployments are lost.

Ron also has workshop transcripts from his previous startup — clients describing likes, dislikes, and what they want from AI — which serve as real test data for this system.

---

## Proposed Behaviour

### Input
- Raw text from any client touchpoint (pasted directly):
  - QA/QC checklists
  - Meeting transcripts / call notes
  - Client conversations (direct feedback, likes/dislikes)
  - Workshop transcripts
  - Feature exploration notes
  - Deployment observations
- All inputs are text format — no PDF/audio parsing required
- Source metadata: client name, discipline, date, context, input type
- **The original raw document is always saved alongside parsed output**

### Processing
1. **Parse** — break into individual actionable items (check items, feedback points, requests, observations)
2. **Tag** — hybrid tagging on every item (see Tagging section below)
3. **Clean** — normalise inconsistent terminology (e.g., "verify adequate clearance" → "check minimum clearance per code")
4. **Contextualise** — cross-reference against `data/knowledge/building_codes.md`, `data/knowledge/qaqc_workflows.md`, and `data/knowledge/aec_domain.md` to add:
   - What this item actually means in practice
   - Which code/standard it likely relates to (if applicable)
   - Typical failure modes (if applicable)
   - Whether Structured AI's product already covers this or not

### Two-Level Output

**Automatic level — always runs:**
- Structured markdown file saved to `data/signals/` (raw input preserved alongside)
- After Ron reviews the parsed output, all discoveries are created as Linear issues in the Intake project
- Summary stats: X items parsed, Y already covered by product, Z new feature opportunities
- All items retained in the feedback loop — patterns accumulate across clients and over time

**Manual level — Ron triggers when ready:**
- Ron packages accumulated findings into a structured plan: patterns observed, what they mean, what Ron recommends should change
- Generates two artifacts:
  1. **Product brief** (for Issy/leadership) — short, 3–5 bullet pattern summary with a prioritised recommendation. Readable in 2 minutes. No context required.
  2. **Linear issues** (for Bruno/Brandon/technical) — full context per item: tagged, domain-explained, actionable without Ron in the room
- Both live in a dedicated Linear Intake project
- Future state: product brief pushed to a dedicated Slack channel

### Human Layer
- Ron reviews parsed output before issues are created
- Applies architectural/coordination judgment — this judgment is Ron's, not the system's
- Decides when to trigger the manual push to the team
- Can route items into the feature request pipeline (→ Issue-003)

---

## Tagging

Every item gets three tags:

**Discipline** — what area of the built environment this touches:
- `architectural`, `structural`, `MEP`, `coordination`, `fire-life-safety`, `civil`, `general`

**Intent** — what the client is actually saying:
- `pain-point` — something that hurts them today
- `feature-request` — something they want the product to do
- `workflow-gap` — a step in their process where AI doesn't help yet
- `positive-signal` — something they like / is working
- `confusion` — they misunderstand what the product does

**Action** — what we do with this item:
- `product-gap` — needs engineering work
- `config-fix` — solvable with deployment adjustment
- `knowledge-gap` — we don't understand their domain well enough
- `already-covered` — product does this, client doesn't know
- `out-of-scope` — not something we should solve

Example: `MEP + workflow-gap + product-gap`

---

## Integration Points

- Knowledge base files in `data/knowledge/` for cross-referencing
- Client files in `data/clients/` for source tagging
- Linear Intake project — all discovered issues live here
- Feeds into Issue-003 (feature request → issue/deck pipeline)
- Feeds the institutional feedback loop — patterns retained across clients and deployments
- Future: `POST /api/signals/parse` endpoint
- Future: Slack push for product brief

---

## Test Data

- Ron's workshop transcripts from previous startup (location TBC — local files)
- Simulated QA/QC checklists to be generated from `data/knowledge/qaqc_workflows.md` content before testing

---

## Notes

- The system surfaces context and patterns — it does not make judgments about domain expertise. That is Ron's role as DS.
- This feature demonstrates to Structured AI exactly the workflow they described as missing: structured intake of messy client input, owned by someone who has been in the client's shoes.
- Intake is the foundational input layer for the entire DS-OS feedback loop, not a one-off parser.
- Raymond explicitly described wanting faster iteration and product ownership — Intake is the operational mechanism that makes both possible.
