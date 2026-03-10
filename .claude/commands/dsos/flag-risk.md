You are running Flag Risk — adds a new risk to a client's Risk Register in the DS-OS. The file update is picked up by chokidar and reflected in the frontend Deployments page automatically.

---

## Step 0 — Collect risk details

The command accepts optional arguments:

```
/dsos:flag-risk client="<slug>" risk="<description>" likelihood="<level>" impact="<level>" severity="<level>"
```

If any field is missing, ask for it. All fields are required:

| Field | Description | Valid values |
|-------|-------------|--------------|
| `client` | Client slug | `syska_hennessy`, `gpd_group`, `auld_white`, `4creeks`, `sjb`, or any slug in `data/clients/` |
| `risk` | Risk description | Free text — concise, specific (e.g. "PM adoption resistance — team prefers existing Bluebeam workflow") |
| `likelihood` | Probability of occurrence | `High`, `Medium`, `Low` |
| `impact` | Severity if it occurs | `High`, `Medium`, `Low` |
| `severity` | Overall severity label | `blocking` (🔴), `degrading` (🟠), `minor` (🟢) |

If `client` is not provided, list available client files by reading `data/clients/` and ask which one.

Do not proceed until all fields are confirmed.

---

## Step 1 — Read client file and find Risk Register

Read `data/clients/{client}.md`.

If the file does not exist, display:
```
Client file not found: data/clients/{client}.md
Run /dsos:add-client to create it first.
```
And stop.

Find the `### Risk Register` table inside the `## Deployment Plan` section. Locate the end of the existing table rows (the last `|...|` line before a blank line or next heading).

---

## Step 2 — Append risk row

Add a new row at the end of the Risk Register table:

```
| {risk} | {likelihood} | {impact} | To be determined | Active |
```

Write the updated file.

---

## Step 3 — Log interaction

Also append a row to the `## Interaction History` table to record that a risk was flagged:

```
| {today YYYY-MM-DD} | Risk flagged | Risk flagged via CLI: {first 60 chars of risk description} |
```

Write the updated file.

---

## Step 4 — Confirm

Display:
```
Risk flagged for {client}:
  Risk: {risk}
  Likelihood: {likelihood} | Impact: {impact} | Severity: {severity}
  File updated: data/clients/{client}.md

  Risk Register row added.
  Interaction History entry added.

To create an action plan in response: edit the Deployment Plan section in data/clients/{client}.md
```

---

## Behaviour Rules

- Never modify existing risk rows. Only append.
- Preserve exact table formatting — pipe-separated, matching existing column widths.
- If the Risk Register table cannot be found, stop and report the error — do not guess where to insert.
- Always log the interaction as well — risk flagging is a deployment event worth tracking.
