You are running Assign Feature — assigns a product feature to a client's deployment plan with a target phase. STUB: this command needs to be fully built out.

**This command is a stub.** Tell the user: "This command is not yet implemented. It will be available in a future update." Then stop.

Args: `feature="<feature-id>" client="<slug>" phase="<target-phase>"`

## What this should do (not yet implemented)
1. Collect: feature ID (from product spec), client slug, target phase (e.g. "Phase 2")
2. Read `data/clients/{slug}.md`
3. Find the `## Deployment Plan` section
4. Add the feature to the target phase's bullet list
5. Update `## Deployment State` → Features planned if not already listed
6. Write updated file
7. Confirm with feature name, client, and target phase

Feature IDs come from `data/knowledge/structured_product.md`. The seven capabilities: 2D drawing checks, 3D Revit QC, code compliance, document generation, project intelligence, specs sync, standards enforcement.

Writes directly to client markdown. Chokidar picks up changes → frontend updates.
