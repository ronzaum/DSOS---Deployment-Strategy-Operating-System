You are running Generate Asset — generates a new asset draft (kickoff deck, progress report, feature walkthrough, investor update). STUB: this command needs to be fully built out.

**This command is a stub.** Tell the user: "This command is not yet implemented. It will be available in a future update." Then stop.

Args: `type="<type>" style="<style>" title="<title>" client="<slug>" format="<format>"`

## What this should do (not yet implemented)
1. Collect: asset type (kickoff / progress / feature / investor / brief), style (A/B/C/D), title, client slug, format
2. Authenticate with the API (JWT)
3. Call `POST /api/assets/generate` with the collected parameters
4. Display the generated asset ID, HTML preview path, and status
5. Suggest next steps: preview in frontend, regenerate with `/dsos:regenerate-asset`, approve with `/dsos:approve-asset`

This command calls the API rather than writing directly — asset generation requires Claude API calls and HTML templating that lives in `api/generators/`.
