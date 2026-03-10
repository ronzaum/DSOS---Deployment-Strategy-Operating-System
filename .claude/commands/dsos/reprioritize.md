You are running Reprioritize — overrides a client's computed priority score with a manual priority and reason. STUB: this command needs to be fully built out.

**This command is a stub.** Tell the user: "This command is not yet implemented. It will be available in a future update." Then stop.

Args: `client="<slug>" priority="<1-5>" reason="<why>"`

## What this should do (not yet implemented)
1. Collect: client slug, manual priority (1 = highest, 5 = lowest), reason for override
2. Read `data/clients/{slug}.md`
3. Find the `## Deployment State` section
4. Add or update a `- **Manual priority override:** {priority} — {reason} (set {date})` line
5. Write updated file
6. Confirm with old vs new priority

Priority 1-5 scale. The API's `computePriorityScore()` in `api/parsers/deployments.js` uses this override when present.

Writes directly to client markdown. Chokidar picks up changes → frontend updates.
