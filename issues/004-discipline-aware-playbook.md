# ISSUE-004: Discipline-aware playbook — tag clients by discipline, adapt deployment patterns

- **Type:** Feature
- **Priority:** High
- **Effort:** Medium
- **Status:** Incomplete — to be explored
- **Created:** 2026-03-08

---

## TL;DR

Extend the playbook system so that deployment patterns, client profiles, and preparation materials are tagged by discipline and adapt based on the client type. A contractor needs a different deployment approach than an MEP firm. The system should surface the right playbook content before a client meeting or when planning a deployment.

---

## Problem

The current playbook (`data/playbook/deployment_playbook.md`) has 4 deployment methods and 6+ patterns, but they're generic. In reality:
- An MEP firm (Syska) cares about NEC/ASHRAE compliance and symbol verification
- A general contractor (Auld & White) cares about "is this buildable?" not "is this code-compliant?"
- A multi-discipline firm (GPD) has cross-discipline coordination pain that single-discipline firms don't
- An architecture firm (SJB) cares about design quality, planning compliance, and consultant coordination
- A design-build firm (4Creeks) catches their own mistakes — different dynamic entirely

The playbook should know this and adapt.

---

## Proposed Behaviour

### Client Discipline Profiles

Each client gets tagged with:
- **Primary discipline** (MEP, Architecture, GC, Multi-discipline, Design-Build)
- **QA/QC focus** (code compliance, constructibility, coordination, design quality, planning)
- **Deployment pattern** (which of the 4 methods + which patterns apply)
- **Champion type** (senior engineer, junior drafter, project manager, principal)
- **Check priorities** (which product building blocks matter most to them)

### Playbook Adaptation

When preparing for a client meeting or deployment:
1. DS selects client (or system detects from context)
2. System surfaces:
   - Relevant deployment patterns for this client type
   - What worked/failed at similar clients
   - Which features to emphasise
   - Language to use (contractors vs engineers vs architects speak differently)
   - Risk factors specific to this discipline
3. Can be pulled into a deck (→ Issue-003) or reviewed standalone

### Discipline Comparison View

Quick reference showing how disciplines differ:

| Dimension | MEP Engineer | General Contractor | Architect | Multi-discipline | Design-Build |
|-----------|-------------|-------------------|-----------|-----------------|-------------|
| Primary pain | Code compliance, symbol accuracy | Drawing errors before construction | Design coordination, planning compliance | Cross-discipline clash detection | Internal QA across design + build |
| Adoption driver | Time saved on checks | Fewer RFIs and rework | Consultant coordination | Single platform across teams | End-to-end quality control |
| Resistance pattern | "Our codes are too specific for AI" | "We don't design, we just build" | "Design is creative, not checklistable" | "Each discipline has different needs" | "We already check our own work" |
| Champion profile | Senior MEP engineer | Project manager | Associate architect | BIM coordinator | QA/QC manager |

---

## Data Changes

### Client files (`data/clients/*.md`)
Add a `## Discipline Profile` section to each client file with:
- Discipline type
- QA/QC focus areas
- Playbook pattern tags
- Cross-discipline relationships

### Playbook files (`data/playbook/`)
Tag each deployment method and pattern with:
- Which discipline types it applies to
- Which clients validated it
- Discipline-specific modifications

### Knowledge base integration
- `data/knowledge/aec_domain.md` already has discipline relationships — link playbook patterns to this

---

## Integration Points

- Client detail page — show discipline profile in overview tab
- Playbook page — filter patterns by discipline
- Meeting prep — auto-surface relevant playbook content before a client call
- Issue-003 (feature pipeline) — deployment plan adapts per discipline
- Issue-002 (checklist parser) — discipline tags inform how checklists are parsed

---

## Open Questions

- Should discipline profiles live in the client markdown files or in a separate config?
- How granular? (MEP as one discipline vs Mechanical / Electrical / Plumbing separately?)
- Should the system auto-suggest deployment patterns or just surface options for DS judgment?
- How do we handle clients that span multiple disciplines (GPD does arch + civil + structural + MEP)?

---

## Notes

- This is where Ron's breadth across architecture, construction, and development is uniquely valuable — he's the only person who's worked across multiple discipline boundaries.
- The discipline comparison table above should be validated against real experience, not just assumed. Some of these patterns are hypothesised.
- SJB (architecture, Australia) is closest to Ron's own background — this client could be the strongest demo of discipline-aware deployment.
- Connects to the broader goal: at any given time, the DS or the system can pull up the right playbook before a client meeting.
