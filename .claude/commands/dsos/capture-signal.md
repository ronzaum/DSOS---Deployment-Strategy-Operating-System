You are running Capture Signal — a quick way to log a structured client signal directly from the CLI. Creates a timestamped input file in `data/inputs/{client}/` and updates the summary files. The file update is picked up by chokidar and reflected in the frontend Inputs page automatically.

---

## Step 0 — Collect signal details

The command accepts optional arguments:

```
/dsos:capture-signal client="<slug>" type="<type>" discipline="<discipline>" description="<text>"
```

If any field is missing, ask for it. All fields are required:

| Field | Description | Valid values |
|-------|-------------|--------------|
| `client` | Client slug | `syska_hennessy`, `gpd_group`, `auld_white`, `4creeks`, `sjb`, or any slug with a directory in `data/inputs/` |
| `type` | Signal type | `checklist`, `call-notes`, `deployment-observation`, `feature-request`, `bug-report`, `meeting-notes`, `email`, `other` |
| `discipline` | AEC discipline | `MEP`, `architectural`, `structural`, `civil`, `coordination`, `fire-life-safety`, `general` |
| `description` | The signal content | Free text — can be multiple sentences. This is the substance of what was observed or communicated. |

If `client` is not provided, list available client directories by reading `data/inputs/` and ask which one.

Do not proceed until all fields are confirmed.

---

## Step 1 — Build filename and content

Generate a timestamped filename:
```
{YYYY-MM-DD}-{HHMMSS}-{type}-signal.md
```

Where the timestamp is the current date and time.

Build the file content:

```markdown
---
client: {client}
type: {type}
discipline: {discipline}
captured: {ISO datetime}
source: CLI — /dsos:capture-signal
---

# Signal — {client} — {type}

**Date:** {YYYY-MM-DD}
**Discipline:** {discipline}
**Type:** {type}

---

{description}
```

---

## Step 2 — Write signal file

Check that `data/inputs/{client}/` exists. If it does not, create the directory.

Write the file to `data/inputs/{client}/{filename}`.

---

## Step 3 — Update summaries (if they exist)

If `data/inputs/{client}/_summary.md` exists, read it and append a new entry at the end:
```
- **{YYYY-MM-DD}** | {type} | {discipline} | {first 80 chars of description}...
```

If `data/inputs/_summary.md` exists, read it and append the same entry prefixed with the client name:
```
- **{YYYY-MM-DD}** | {client} | {type} | {discipline} | {first 80 chars of description}...
```

If either summary file does not exist, skip that update silently — do not create new summary files.

---

## Step 4 — Confirm

Display:
```
Signal captured: data/inputs/{client}/{filename}
Client: {client}
Type: {type}
Discipline: {discipline}

To translate this signal into structured items: /dsos:translate client="{client}"
To run full intake processing: /dsos:intake client="{client}"
```

---

## Behaviour Rules

- Always write the signal file, even if summary updates fail.
- Never overwrite an existing file. The timestamp in the filename should guarantee uniqueness.
- Description text is preserved as-is — no cleaning, no reformatting. That's what /dsos:intake is for.
- Keep the metadata header (YAML frontmatter) clean and parseable.
