You are running Setup Ingest — a fast onsite command for ingesting any data Structured AI hands Ron during the day. Accepts pasted text, transcripts, product info, screenshots descriptions, meeting notes — classifies it and routes it to the right place in `data/`.

---

## Step 0 — Collect the data

Ask two questions:

1. **"What are you ingesting?"** — Ron pastes or describes the data. Accept raw text of any length: transcripts, product notes, meeting notes, feature descriptions, screenshots context, emails, anything.

2. **"Which client is this about, or is it general?"** — Accept a client slug (`syska_hennessy`, `gpd_group`, `auld_white`, `four_creeks`, `sjb`) or `general`. If Ron says a company name, resolve it to the slug. If unclear, list the available clients from `data/clients/` and ask.

Do not proceed until both are answered.

---

## Step 1 — Classify the content

Read the pasted data and classify it into one or both categories:

| Category | Description | Examples |
|----------|-------------|---------|
| **Product/Company knowledge** | Information about Structured AI's product, features, capabilities, architecture, team, strategy, or the AEC domain itself | Product screenshots context, feature explanations, how the product works, team updates, competitive info, domain knowledge |
| **Client signal** | Information about a specific client's needs, feedback, issues, requests, deployment status, or meeting content that contains actionable items | Client meeting transcript, checklist, email, feature request, bug report, deployment observation |

**If the content is mixed** (e.g. a meeting transcript where Raymond explains a product feature AND discusses a client's specific needs):
- Split it into two chunks. Product/company info in one, client-specific signals in the other.
- Tell Ron: "This contains both product info and client signals. I'll route them separately."
- Process each chunk through its respective path below.

**If the content is purely general** (client was set to `general`):
- Treat it all as product/company knowledge regardless of content.

---

## Step 2a — Route product/company knowledge to `data/knowledge/`

Read the existing knowledge files to determine the best destination:

| File | Covers |
|------|--------|
| `data/knowledge/structured_product.md` | Structured AI product features, capabilities, deployment model, known gaps |
| `data/knowledge/aec_domain.md` | AEC industry fundamentals, discipline relationships, terminology |
| `data/knowledge/building_codes.md` | Code coverage, jurisdictional complexity, compliance mapping |
| `data/knowledge/qaqc_workflows.md` | QA/QC process, where checks happen, pain points, cost of failure |

**If the content fits an existing file:** Append a new section at the end of that file with a timestamped header:

```markdown

---

### Onsite Update — {YYYY-MM-DD HH:MM}

{content — preserved verbatim}
```

**If the content does not fit any existing file** (e.g. competitive intelligence, team org info, go-to-market notes): Create a new file in `data/knowledge/` with a descriptive name:

```markdown
# {Descriptive Title}

> Added during onsite — {YYYY-MM-DD}

{content — preserved verbatim}
```

Use kebab-case for the filename: `data/knowledge/{descriptive-slug}.md`

---

## Step 2b — Route client signals to `data/inputs/{client}/`

Follow the same format as `/dsos:capture-signal`. Determine the signal type from the content:

| Type | Use when |
|------|----------|
| `meeting-notes` | From a meeting or conversation |
| `call-notes` | From a phone/video call |
| `transcript` | Verbatim transcript |
| `checklist` | Client's QA/QC checklist or standards doc |
| `email` | Email content |
| `feature-request` | Explicit request for something new |
| `bug-report` | Something broken or not working |
| `deployment-observation` | Something observed during deployment |
| `other` | Doesn't fit above |

Determine the discipline from content context: `MEP`, `architectural`, `structural`, `civil`, `coordination`, `fire-life-safety`, or `general`.

Generate the signal file:

**Filename:** `{YYYY-MM-DD}-{HHMMSS}-{type}-signal.md`

**Content:**
```markdown
---
client: {client}
type: {type}
discipline: {discipline}
captured: {ISO datetime}
source: CLI — /dsos:setup-ingest (onsite)
---

# Signal — {client} — {type}

**Date:** {YYYY-MM-DD}
**Discipline:** {discipline}
**Type:** {type}

---

{content — preserved verbatim}
```

Check that `data/inputs/{client}/` exists. If not, create the directory.

Write the file to `data/inputs/{client}/{filename}`.

**Update summaries (if they exist):**

If `data/inputs/{client}/_summary.md` exists, append:
```
- **{YYYY-MM-DD}** | {type} | {discipline} | {first 80 chars of content}...
```

If `data/inputs/_summary.md` exists, append the same entry prefixed with client:
```
- **{YYYY-MM-DD}** | {client} | {type} | {discipline} | {first 80 chars of content}...
```

If either summary file doesn't exist, skip silently.

---

## Step 3 — Confirm

Display a summary of everything that was written:

```
Ingested: {brief description of what was captured}

Written to:
  - {path 1} ({category})
  - {path 2} ({category}, if mixed content)

Client: {client or "general"}
```

If any client signals were written, suggest:
```
Next: /dsos:intake client="{client}" to parse this into structured items
```

If only knowledge was written, suggest:
```
Ready — knowledge base updated. Run /dsos:setup-ingest again to add more.
```

---

## Behaviour Rules

- Never overwrite an existing file. Append to knowledge files; create new signal files with unique timestamps.
- Preserve raw text verbatim — no cleaning, reformatting, or summarising. Ron's exact words and the source's exact words are the record.
- Timestamps on everything. Use current date and time.
- If Ron pastes something ambiguous (can't tell if it's product info or client signal), ask — don't guess.
- Keep YAML frontmatter clean and parseable on signal files.
- This command is for speed. Minimise back-and-forth. Two questions up front, then route and confirm.
