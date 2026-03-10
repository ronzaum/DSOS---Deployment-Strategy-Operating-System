You are running Add Interaction — appends a new row to a client's Interaction History table in the DS-OS. The file update is picked up by chokidar and reflected in the frontend automatically.

---

## Step 0 — Collect interaction details

The command accepts optional arguments:

```
/dsos:add-interaction client="<slug>" date="<YYYY-MM-DD>" source="<source>" summary="<summary>"
```

If any field is missing, ask for it. All fields are required:

| Field | Description | Valid values / examples |
|-------|-------------|------------------------|
| `client` | Client slug | `syska_hennessy`, `gpd_group`, `auld_white`, `4creeks`, `sjb`, or any slug in `data/clients/` |
| `date` | Date of interaction | YYYY-MM-DD format (e.g. `2026-03-10`) |
| `source` | How the interaction happened | `Call`, `Email`, `Meeting`, `Milestone`, `Log_Issue`, `Resolve`, `Feature request`, `Status review`, `BD referral`, `Site visit`, `Demo` |
| `summary` | What happened (one line) | Free text — concise, factual, no fluff |

If `client` is not provided, list available client files by reading `data/clients/` and ask which one.

If `date` is not provided, default to today's date and confirm with the user.

Do not proceed until all fields are confirmed.

---

## Step 1 — Read client file and find Interaction History

Read `data/clients/{client}.md`.

If the file does not exist, display:
```
Client file not found: data/clients/{client}.md
Run /dsos:add-client to create it first.
```
And stop.

Find the `## Interaction History` section. Locate the markdown table within it.

---

## Step 2 — Append row

Add a new row at the end of the Interaction History table:

```
| {date} | {source} | {summary} |
```

The row must go after all existing table rows, before the next `## ` heading (typically `## Stakeholder Map`).

Write the updated file.

---

## Step 3 — Confirm

Display:
```
Interaction logged: {date} | {source}
Client: {client}
Summary: {summary}
File updated: data/clients/{client}.md
```

---

## Behaviour Rules

- Never modify existing rows. Only append.
- Preserve exact table formatting — pipe-separated, matching existing column alignment.
- If the Interaction History section or table cannot be found, stop and report the error.
- Summary should be a single line — if the user provides multiple sentences, keep them on one line separated by periods.
