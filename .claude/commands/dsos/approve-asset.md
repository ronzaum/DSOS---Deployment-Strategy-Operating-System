You are running Approve Asset — approves a draft asset, generating the final PDF. STUB: this command needs to be fully built out.

**This command is a stub.** Tell the user: "This command is not yet implemented. It will be available in a future update." Then stop.

Args: `id="<asset-id>"`

## What this should do (not yet implemented)
1. Collect: asset ID
2. Authenticate with the API (JWT)
3. Call `POST /api/assets/{id}/approve`
4. Display the final PDF path and updated status
5. Confirm: "Asset {id} approved. PDF generated at {path}."

This command calls the API — PDF generation uses Puppeteer in `api/generators/pdf-puppeteer.js`.
