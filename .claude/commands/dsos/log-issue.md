You are running Log Issue — appends a new issue to a client's Issue Log in the DS-OS. The file update is picked up by chokidar and reflected in the frontend automatically.

---

## Step 0 — Collect issue details

The command accepts optional arguments:

```
/dsos:log-issue client="<slug>" title="<title>" severity="<severity>" category="<category>" description="<description>"
```

If any field is missing, ask for it. All fields are required:

| Field | Description | Valid values |
|-------|-------------|--------------|
| `client` | Client slug | `syska_hennessy`, `gpd_group`, `auld_white`, `4creeks`, `sjb`, or any other slug in `data/clients/` |
| `title` | Short issue title | Free text (one line) |
| `severity` | Impact level | `blocking` (🔴), `degrading` (🟠), `minor` (🟢) |
| `category` | Issue type | `Feature gap`, `Feature gap / configuration`, `Bug`, `Workflow`, `Onboarding`, `Integration`, `Performance`, `Other` |
| `description` | Full description | Free text (1-3 sentences) |

If `client` is not provided, list available client files by reading `data/clients/` and ask which one.

Do not proceed until all fields are confirmed.

---

## Step 1 — Read client file and find Issue Log

Read `data/clients/{client}.md`.

If the file does not exist, display:
```
Client file not found: data/clients/{client}.md
Run /dsos:add-client to create it first.
```
And stop.

Find the `## Issue Log` section. Count all existing `### ISSUE-` headings to determine the next issue number. If there are ISSUE-001 and ISSUE-002, the next is ISSUE-003.

If there are no existing issues (the section contains only a placeholder like "(No issues logged yet.)"), remove the placeholder text and use ISSUE-001.

---

## Step 2 — Build issue block

Build the issue block in the exact format used by existing issues:

```markdown
### ISSUE-{NNN} | {title}
- **Status:** Open
- **Logged:** {today's date YYYY-MM-DD}
- **Source:** CLI — /dsos:log-issue
- **Category:** {category}
- **Severity:** {severity_emoji} {severity_label}
- **Affected users:** TBD
- **Description:** {description}
```

Where `{severity_emoji}` is:
- `blocking` → `🔴 Blocking`
- `degrading` → `🟠 Degrading`
- `minor` → `🟢 Minor`

And `{NNN}` is zero-padded to 3 digits (001, 002, 003...).

---

## Step 3 — Append to client file

Insert the new issue block at the end of the `## Issue Log` section — after any existing issues, before the next `## ` heading (typically `## Interaction History`).

Write the updated file.

---

## Step 4 — Confirm

Display:
```
Issue logged: ISSUE-{NNN} | {title}
Client: {client}
Severity: {severity_emoji} {severity_label}
File updated: data/clients/{client}.md

To resolve this issue later, edit the file directly and update Status to "Resolved" with resolution details.
```

---

## Behaviour Rules

- Never overwrite existing issues. Only append.
- Always use the exact format — the API parser expects these field names and structure.
- Issue numbers are sequential per client (not global). Count from the file.
- If the Issue Log section cannot be found in the file, stop and report the error — do not guess where to insert.
