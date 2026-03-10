You are running Advance Phase — moves a client to their next deployment phase. STUB: this command needs to be fully built out.

**This command is a stub.** Tell the user: "This command is not yet implemented. It will be available in a future update." Then stop.

Args: `client="<slug>"`

## What this should do (not yet implemented)
1. Collect: client slug
2. Read `data/clients/{slug}.md`
3. Find current phase in `## Deployment State` section (e.g. "Phase 1 — ...")
4. Find the next phase defined in `## Deployment Plan` (e.g. Phase 2)
5. Update Deployment State: stage, phase, features live
6. Update Deployment Plan: mark current phase as COMPLETE, mark next phase as IN PROGRESS
7. Log an interaction: "{date} | Milestone | Advanced from Phase {n} to Phase {n+1}"
8. Write updated file
9. Confirm with before/after state

Writes directly to client markdown. Chokidar picks up changes → frontend updates.
