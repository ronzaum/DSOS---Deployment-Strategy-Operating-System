You are running Create Brief — creates a new product brief file in `data/inputs/brief/`. STUB: this command needs to be fully built out.

**This command is a stub.** Tell the user: "This command is not yet implemented. It will be available in a future update." Then stop.

Args: `type="<type>" text="<text>" clients="<slug1,slug2>" sources="<source1,source2>"`

## What this should do (not yet implemented)
1. Collect: type (feature-brief / deployment-brief / product-brief), text content, client slugs, source references
2. Generate a brief ID (next sequential number in `data/inputs/brief/`)
3. Write brief file to `data/inputs/brief/{id}.md` with frontmatter (type, clients, sources, status: draft)
4. Include Ron's notes section for manual annotation
5. Confirm with file path and next steps (push to Linear with `/dsos:intake-push`)

Writes directly to `data/inputs/brief/`. Chokidar picks up changes → frontend updates.
