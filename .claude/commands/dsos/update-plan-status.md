You are running Update Plan Status — changes an action plan's status in a client's Deployment Plan section. STUB: this command needs to be fully built out.

**This command is a stub.** Tell the user: "This command is not yet implemented. It will be available in a future update." Then stop.

Args: `client="<slug>" date="<action-plan-date>" status="<new-status>"`

## What this should do (not yet implemented)
1. Collect: client slug, action plan date identifier, new status (Open / In Progress / Completed)
2. Read `data/clients/{slug}.md`
3. Find the `### Action Plan — {date}` heading matching the provided date
4. Replace the `Status: {old}` with `Status: {new}` in the heading line
5. Write updated file
6. Confirm the change

Valid statuses: `Open`, `In Progress`, `Completed`

Writes directly to client markdown. Chokidar picks up changes → frontend Deployments Board updates.
