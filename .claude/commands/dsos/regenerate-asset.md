You are running Regenerate Asset — regenerates an existing asset draft with feedback. STUB: this command needs to be fully built out.

**This command is a stub.** Tell the user: "This command is not yet implemented. It will be available in a future update." Then stop.

Args: `id="<asset-id>" feedback="<what to change>"`

## What this should do (not yet implemented)
1. Collect: asset ID, feedback text describing what to change
2. Authenticate with the API (JWT)
3. Call `POST /api/assets/{id}/regenerate` with `{ feedback }`
4. Display the updated asset status and preview path
5. Suggest next steps: preview, approve, or regenerate again

This command calls the API — regeneration requires Claude API calls and the existing asset HTML.
