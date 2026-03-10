You are running Discard Asset — deletes/discards an asset from the registry. STUB: this command needs to be fully built out.

**This command is a stub.** Tell the user: "This command is not yet implemented. It will be available in a future update." Then stop.

Args: `id="<asset-id>"`

## What this should do (not yet implemented)
1. Collect: asset ID
2. Authenticate with the API (JWT)
3. Confirm with user before deleting: "Discard asset {id}? This removes the HTML, PDF, and registry entry. (y/n)"
4. On confirmation, call `DELETE /api/assets/{id}`
5. Confirm: "Asset {id} discarded."

This command calls the API — deletion removes files from `generated/assets/` and the registry entry.
