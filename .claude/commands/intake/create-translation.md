You are running Create Translation — a power-user shortcut that calls the DS-OS translation API directly from the Claude Code CLI, without needing the frontend.

This command generates a structured translation document from one or more raw client input files, using the same `POST /api/inputs/:client/translations` route as the frontend button.

---

## Step 0 — Collect arguments

This command accepts optional arguments:

```
/intake:create-translation client="<slug>" files="<file1>,<file2>"
```

**Valid client slugs:** `syska_hennessy`, `gpd_group`, `auld_white`, `4creeks`, `sjb`

If `client` is not provided, ask:
> Which client? (syska_hennessy / gpd_group / auld_white / 4creeks / sjb)

If `files` is not provided, list the available input files by reading `data/inputs/<client>/` and ask:
> Which files should be included? (comma-separated filenames, e.g. 2026-01-14-syska-mep-checklist.md)

Do not proceed until both values are confirmed.

---

## Step 1 — Authenticate

The API requires a JWT token. Obtain one with:

```bash
curl -s -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"name":"DS","role":"ds"}' | jq -r '.token'
```

Save the returned token as `$TOKEN`. If `jq` is not available, extract the token manually from the JSON response.

If the API is not running (connection refused), display:
```
API server is not running. Start it with:
  cd api && npm start
Then re-run this command.
```
And stop.

---

## Step 2 — Call the translation route

Build the JSON body from the confirmed filenames:

```bash
curl -s -X POST http://localhost:3001/api/inputs/<client>/translations \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"sourceFiles":["<file1>","<file2>"]}' | jq .
```

Replace `<client>` and the `sourceFiles` array with the values from Step 0.

This call invokes Claude (`claude-sonnet-4-6`) to generate the translation and may take 10–30 seconds. Display:
```
Generating translation… (this may take up to 30 seconds)
```

---

## Step 3 — Display the result

On success the API returns:
```json
{ "filename": "2026-03-09-143022-translation.md", "content": "..." }
```

Display:
```
Translation created: data/inputs/<client>/translations/<filename>

--- Preview (first 200 characters) ---
<first 200 chars of content>
...

To view or edit: open Inputs → <Client Name> → Translations in the DS-OS frontend.
To polish: click the Polish button in the frontend, or re-run /intake:create-translation with a single selected translation file and use the PUT + POST /polish routes manually.
```

On error (non-2xx), display the HTTP status and response body and stop.
