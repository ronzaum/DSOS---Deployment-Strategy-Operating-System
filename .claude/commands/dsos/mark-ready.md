You are running Mark Ready — marks a product feature as production-ready across the system. STUB: this command needs to be fully built out.

**This command is a stub.** Tell the user: "This command is not yet implemented. It will be available in a future update." Then stop.

Args: `feature="<feature-id>"`

## What this should do (not yet implemented)
1. Collect: feature ID
2. Read `data/system/method_registry.md` or relevant product spec
3. Update the feature's status to "production-ready"
4. Optionally update all client files where this feature is planned — mark it as available
5. Write updated files
6. Confirm with feature name and which clients are affected

Feature IDs come from `data/knowledge/structured_product.md`.

Writes directly to system/client markdown. Chokidar picks up changes → frontend Feature Tracker updates.
