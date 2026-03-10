You are running Intake — the translation layer between raw client input and structured product decisions.

Raw client text goes in (checklist, transcript, notes, conversation). You parse it into hybrid-tagged, contextualised items cross-referenced against the AEC knowledge base, save both the raw and parsed outputs, update the signals index, present the results to Ron for review, and — on his confirmation — create Linear issues.

---

## Step 0 — Collect Metadata (if not provided in arguments)

The command accepts arguments in this format:

```
/dsos:intake client="<name>" discipline="<discipline>" date="<YYYY-MM-DD>" type="<type>"

<paste raw text here>
```

If any of the four metadata fields are missing, ask for them before proceeding. The raw text must also be present — do not proceed without it.

**Valid discipline values:** MEP, architectural, structural, civil, coordination, general
**Valid type values:** checklist, transcript, call-notes, client-conversation, workshop-transcript, deployment-observation, other

Once you have metadata + raw text, proceed through Steps 1–7 in sequence.

---

## Step 1 — Save Raw Input

Save the raw text verbatim (no edits, no formatting changes) to:

```
data/signals/raw/{date}-{client-slug}-{type-slug}.md
```

Where:
- `{date}` = the date provided in metadata (YYYY-MM-DD)
- `{client-slug}` = client name lowercased, spaces replaced with hyphens (e.g. "Syska Hennessy Group" → "syska-hennessy-group")
- `{type-slug}` = type lowercased, spaces replaced with hyphens (e.g. "QA/QC checklist" → "checklist")

Prepend a metadata header block before the raw text:

```markdown
---
client: {client}
discipline: {discipline}
date: {date}
type: {type}
saved: {current date/time}
---

{raw text verbatim}
```

---

## Step 2 — Parse into Individual Items

Read the raw text and extract every distinct actionable item. Each item should be a single check, concern, request, observation, or feedback point.

Rules for parsing:
- One item = one atomic action or concern. Do not merge distinct items. Do not split a single coherent item.
- Strip filler language ("basically", "you know", "its not super organised but") — preserve the substance.
- Numbered lists, bullet points, and free-form paragraphs all produce items.
- Notes or commentary at the end of a document (e.g. "Brandon's notes") may produce items if they contain distinct points — include them.
- If an item is ambiguous or could be interpreted multiple ways, capture the most specific interpretation.

Assign each item a sequential number: 1, 2, 3, ...

---

## Step 3 — Apply Hybrid Tags

For each parsed item, assign exactly three tags:

### Discipline tag — what area of the built environment this touches:
- `architectural` — spatial design, aesthetics, accessibility, planning/zoning
- `structural` — load-bearing elements, beams, columns, connections, foundations
- `MEP` — mechanical, electrical, plumbing systems
- `coordination` — cross-discipline conflicts or alignment issues
- `fire-life-safety` — fire ratings, egress, life safety systems
- `civil` — site, grading, drainage, utilities
- `general` — process, workflow, or document management (not discipline-specific)

### Intent tag — what the client is actually saying:
- `pain-point` — something that hurts them today (they're complaining about a problem)
- `feature-request` — something they want the product to do that it doesn't yet
- `workflow-gap` — a step in their process where AI doesn't help yet
- `positive-signal` — something they like / is working / they want preserved
- `confusion` — they misunderstand what the product does or how it works

### Action tag — what Structured AI should do with this item:
- `product-gap` — needs engineering work to address
- `config-fix` — solvable with a deployment configuration adjustment (no new code)
- `knowledge-gap` — we don't understand their domain well enough to act on this yet
- `already-covered` — the product already does this; client may not know
- `out-of-scope` — not something Structured AI should solve (contractor process, client internal, etc.)

Format: `{discipline} + {intent} + {action}`
Example: `MEP + workflow-gap + product-gap`

---

## Step 4 — Clean Terminology

For each item, produce a **cleaned text** version:
- Normalise informal, inconsistent, or ambiguous language to standard AEC terminology
- Use the glossary and conventions from `data/knowledge/aec_domain.md`
- Keep it concise — one sentence or a short phrase. This is the issue title.
- Do not change the meaning. Do not add interpretation. Only clean the language.

Examples:
- "check that all circuits are sized right and breakers match" → "Verify circuit sizing and overcurrent protection coordination on all panel schedules"
- "ceiling heights - arch says 9'-0" but after structure, MEP, and finishes there's no way" → "Verify achievable ceiling height accounts for structural depth, MEP routing, and finish thickness"

---

## Step 5 — Contextualise Each Item

For each item, produce a **context block** by cross-referencing the knowledge base files:
- `data/knowledge/building_codes.md` — relevant code/standard, coverage status
- `data/knowledge/qaqc_workflows.md` — where this fits in the QA/QC process, pain point category
- `data/knowledge/aec_domain.md` — domain terminology, discipline relationships, cost of failure

Each context block must contain all four of the following fields. If a field is not applicable, write "N/A":

```
**In practice:** [What this item actually means in the day-to-day work. 1-2 sentences.]
**Code / standard:** [The specific code article, standard, or specification this relates to. Or N/A.]
**Typical failure mode:** [How this commonly goes wrong. What the consequence is. 1-2 sentences. Or N/A.]
**Product coverage:** [Does Structured AI's product already check this? Use knowledge base coverage status — SUPPORTED / PARTIALLY SUPPORTED / NOT SUPPORTED / UNKNOWN. Add one sentence of explanation.]
```

---

## Step 6 — Build the Parsed Output File

Create the structured parsed output file at:

```
data/signals/parsed/{date}-{client-slug}-{type-slug}-parsed.md
```

File structure:

```markdown
---
client: {client}
discipline: {discipline}
date: {date}
type: {type}
raw_file: data/signals/raw/{date}-{client-slug}-{type-slug}.md
parsed: {current date/time}
---

# {client} — {type} — {date}

## Summary
- **Items parsed:** {total item count}
- **Already covered by product:** {count of items tagged `already-covered`}
- **Gaps identified:** {count of items tagged `product-gap`}
- **Config fixes:** {count of items tagged `config-fix`}

---

## Items

### Item {n}: {cleaned text}

**Original:** "{original text verbatim}"
**Tags:** `{discipline}` + `{intent}` + `{action}`

**In practice:** ...
**Code / standard:** ...
**Typical failure mode:** ...
**Product coverage:** ...

---

[repeat for each item]
```

---

## Step 7 — Update the Signals Index

Append a new row to `data/signals/index.md`:

```
| {date} | {client} | {type} | {total items} | {already-covered count} | {product-gap count} | unpushed | {parsed filename} |
```

The parsed filename is the filename only (not full path): `{date}-{client-slug}-{type-slug}-parsed.md`

---

## Step 8 — Present for Review

Display the full parsed item list to Ron in this format:

```
## Intake Review — {client} ({type}, {date})

**{total} items parsed.** {already-covered count} already covered · {product-gap count} gaps · {config-fix count} config fixes

---

### 1. {cleaned text}
Tags: `{discipline}` + `{intent}` + `{action}`
> Original: "{original text}"
> In practice: {in-practice text}
> Code/standard: {code/standard}
> Product coverage: {product coverage}

[repeat for all items]

---

Raw file saved: data/signals/raw/{raw filename}
Parsed file saved: data/signals/parsed/{parsed filename}
Index updated: data/signals/index.md

---

Review complete?
- Type **CONFIRM** to create these as Linear issues in the Intake project.
- Type **EDIT {item number}: {correction}** to adjust an item before confirming.
- Type **SKIP** to save without creating Linear issues now.
```

Wait for Ron's response before proceeding.

---

## Step 9 — Handle Response

### On CONFIRM:

Create one Linear issue per item using `mcp__linear__save_issue`. For each issue:

- **Title:** The cleaned text (from Step 4)
- **Description:** The full context block formatted as markdown:
  ```
  **Original client text:** "{original text}"

  **In practice:** {in-practice}

  **Code / standard:** {code/standard}

  **Typical failure mode:** {typical failure mode}

  **Product coverage:** {product coverage}

  ---
  *Source: {client} — {type} — {date}*
  *Tags: {discipline} + {intent} + {action}*
  ```
- **Labels:** Use the three tags as labels. If a label doesn't exist in Linear, create it using `mcp__linear__create_issue_label` before creating the issue.

After all issues are created, confirm: "✓ {n} Linear issues created in the Intake project."

### On EDIT {item number}: {correction}:

Apply the correction to the specified item (update cleaned text, tags, or context as specified). Re-display only the edited item and ask for confirmation before re-creating that item's issue. Then proceed as CONFIRM for all remaining items.

### On SKIP:

Acknowledge: "Saved. Run `/dsos:intake-push` when you're ready to package these signals for the team."

---

## Behaviour Rules

- Always complete Steps 1–8 in full before presenting the review prompt. Do not ask for confirmation mid-process.
- Never modify the raw input file after saving. It is the verbatim source record.
- The parsed file must be complete and self-contained — readable without the raw file.
- If a knowledge base file cannot be read, note "knowledge base unavailable" in the relevant context fields and continue.
- If a Linear MCP call fails, note the failure and continue creating remaining issues. Report all failures at the end.
- If the Intake project does not yet exist in Linear, use `mcp__linear__list_projects` to check, and `mcp__linear__save_project` to create it with name "Intake" before creating issues.
