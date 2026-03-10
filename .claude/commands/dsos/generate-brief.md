You are running Generate Brief — generates the weekly deployment brief PDF. STUB: this command needs to be fully built out.

**This command is a stub.** Tell the user: "This command is not yet implemented. It will be available in a future update." Then stop.

Args: `style="<A|B|C|D>"`

## What this should do (not yet implemented)
1. Collect: style variant (A/B/C/D, default A)
2. Authenticate with the API (JWT)
3. Call `POST /api/assets/generate-brief` with `{ style }`
4. Save the returned PDF to a known location or display the download path
5. Confirm with file path and brief summary

This command calls the API — brief generation requires reading all client data, computing priorities, and rendering to PDF via `api/generators/`.
