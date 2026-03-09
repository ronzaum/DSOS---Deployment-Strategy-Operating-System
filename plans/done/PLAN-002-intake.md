# PLAN-002: Intake

**Overall Progress:** `100%` (All steps complete — Groups A, B, C done)

**Addresses:** [issues/002-checklist-parser.md](../../issues/002-checklist-parser.md)

---

## TLDR

Build the Intake workflow — the translation layer between messy client input and structured product decisions. Raw text (checklists, transcripts, notes) goes in via `/intake`, gets parsed into hybrid-tagged items cross-referenced against the AEC knowledge base, and saved with the original raw document preserved. Ron reviews, then issues accumulate automatically. When Ron is ready, `/intake-push` generates a short product brief for Issy and full Linear issues for the technical team.

---

## Critical Decisions

- **Command-based workflow** — Intake lives as two Claude Code commands (`/intake`, `/intake-push`), not a script. Logic is in the prompt; outputs are markdown files.
- **Hybrid tagging** — Every item gets three tags: discipline + intent + action. Applied by Claude during parsing, not manually.
- **Two-level output** — Automatic: parsed files + index update + Ron review. Manual: Ron triggers push → product brief + Linear issues.
- **Raw document always preserved** — Saved to `data/signals/raw/` alongside parsed output in `data/signals/parsed/`.
- **`data/signals/index.md` as the feedback loop** — Running log of all signals; the source of truth for pattern detection and the push command.
- **Linear via MCP** — Linear MCP tools are already available. Intake project created there; issues pushed via `mcp__linear__save_issue`.
- **System stays neutral on domain expertise** — No flags like "needs specialist." Ron decides what to escalate.
- **Simulated test data first** — Two checklists generated from `data/knowledge/qaqc_workflows.md` before any real client input is used.

---

## Tasks

- [x] 🟩 **Step 1: Create directory structure and index schema**
  - [x] 🟩 Create `data/signals/raw/` — stores original pasted input as `{date}-{client}-{type}.md`
  - [x] 🟩 Create `data/signals/parsed/` — stores structured parsed output per signal
  - [x] 🟩 Create `data/signals/index.md` with columns: date, client, input type, item count, covered count, gap count, push status (unpushed / pushed), signal filename
  - [x] 🟩 Create `data/signals/patterns.md` — blank file with header; updated by `/intake-push` with cross-client patterns

- [x] 🟩 **Step 2: Generate simulated test checklists**
  - [x] 🟩 Read `data/knowledge/qaqc_workflows.md` and generate `data/signals/raw/test-checklist-mep-syska.md` — a realistic 10–15 item MEP QA/QC checklist in messy, inconsistent language
  - [x] 🟩 Generate `data/signals/raw/test-checklist-coordination-auld-white.md` — a realistic 10–15 item coordination checklist with items spanning architectural and structural disciplines

- [x] 🟩 **Step 3: Build the `/intake` command**
  - [x] 🟩 Create `.claude/commands/intake.md`
  - [x] 🟩 Command prompt accepts: raw text input + source metadata (client, discipline, date, input type)
  - [x] 🟩 Prompt instructs Claude to: (1) save raw input verbatim to `data/signals/raw/`, (2) parse into individual items, (3) apply hybrid tags to each item (discipline + intent + action), (4) clean terminology against AEC conventions, (5) contextualise each item by cross-referencing `data/knowledge/building_codes.md`, `data/knowledge/qaqc_workflows.md`, `data/knowledge/aec_domain.md` — adding what it means in practice, relevant code/standard, typical failure mode, and whether Structured AI's product covers it
  - [x] 🟩 Prompt produces a structured parsed output file saved to `data/signals/parsed/{date}-{client}-{type}-parsed.md` with: metadata block, summary stats (X items, Y covered, Z gaps), and a numbered item list each containing: original text, cleaned text, tags, context block
  - [x] 🟩 Prompt appends a new row to `data/signals/index.md` with push status set to `unpushed`
  - [x] 🟩 Prompt ends by presenting Ron with the parsed item list and asking: "Review complete? Type CONFIRM to create these as Linear issues, or EDIT to adjust before confirming."
  - [x] 🟩 On CONFIRM: prompt creates one Linear issue per item using `mcp__linear__save_issue` — title = cleaned item text, description = full context block, labels = tags

- [x] 🟩 **Step 4: Test `/intake` with simulated checklists**
  - [x] 🟩 Run `/intake` against `test-checklist-mep-syska.md`
  - [x] 🟩 Verify: raw file saved, parsed file created, tags applied to all items, context blocks populated from knowledge base, index updated, Ron review prompt displayed
  - [x] 🟩 Confirm and verify Linear issues created in Intake project with correct titles, descriptions, and labels (RON-69–83)
  - [x] 🟩 Run `/intake` against `test-checklist-coordination-auld-white.md` and repeat verification (RON-84–98)

- [x] 🟩 **Step 5: Build the `/intake-push` command**
  - [x] 🟩 Create `.claude/commands/intake-push.md`
  - [x] 🟩 Command reads `data/signals/index.md` and collects all rows with push status `unpushed`
  - [x] 🟩 Command reads the corresponding parsed files and aggregates all items
  - [x] 🟩 Prompt generates **Product Brief** artifact: 3–5 bullet pattern summary of what was observed across the unpushed signals, what it means for product direction, and one prioritised recommendation — written for Issy, no AEC context assumed, readable in 2 minutes
  - [x] 🟩 Prompt generates **Technical Issues** artifact: full list of actionable items with complete context, grouped by action tag (`product-gap` first, then `config-fix`, etc.) — written for Bruno/Brandon, no explanation needed from Ron
  - [x] 🟩 Product Brief is saved as a Linear document in the Intake project using `mcp__linear__create_document`
  - [x] 🟩 Prompt updates `data/signals/patterns.md` — appends a dated entry summarising any cross-client patterns detected in this push (e.g., "2 clients flagged coordination gaps at MEP/structural interface")
  - [x] 🟩 Prompt updates push status in `data/signals/index.md` for all processed rows from `unpushed` → `pushed-{date}`

- [x] 🟩 **Step 6: Set up Linear Intake project**
  - [x] 🟩 Create a new Linear project named "Intake" using `mcp__linear__save_project`
  - [x] 🟩 Verify project is accessible and issues from Step 4 are visible within it

- [x] 🟩 **Step 7: Test `/intake-push` end-to-end**
  - [x] 🟩 Run `/intake-push` against the two confirmed signals from Step 4
  - [x] 🟩 Verify: product brief created as Linear document, patterns.md updated, index rows marked as pushed
  - [x] 🟩 Verify product brief is readable without AEC context (test: read it as if you are Issy)

---

## Execution Groups

This plan splits into three sequential groups. Group A must complete before B; B must complete before C.

---

### Group A — Foundation
**Steps 1–2.** Create directory structure, index schema, patterns file, and two simulated test checklists.

```
/execute Group A — Foundation: Create data/signals/ directory structure (raw/, parsed/, index.md, patterns.md) and generate two simulated test checklists from the knowledge base. Steps 1–2 in plans/todo/PLAN-002-intake.md. Addresses issues/002-checklist-parser.md.
```

---

### Group B — Intake Command
**Steps 3–4.** Build the `/intake` command and validate it end-to-end with both test checklists, including Linear issue creation.

```
/execute Group B — Intake Command: Build .claude/commands/intake.md — the full parse → tag → clean → contextualise → save → review → Linear issue creation workflow. Validate against both simulated test checklists. Steps 3–4 in plans/todo/PLAN-002-intake.md. Addresses issues/002-checklist-parser.md.
```

---

### Group C — Push Command + Linear Project
**Steps 5–7.** Build the `/intake-push` command, set up the Linear Intake project, and validate the full push producing a product brief document and pattern update.

```
/execute Group C — Push Command + Linear Project: Build .claude/commands/intake-push.md — generates a product brief (for Issy) and Linear issues (for technical team) from accumulated unpushed signals. Set up Linear Intake project. Validate end-to-end. Steps 5–7 in plans/todo/PLAN-002-intake.md. Addresses issues/002-checklist-parser.md.
```
