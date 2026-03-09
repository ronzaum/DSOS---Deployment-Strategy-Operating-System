# Feature Brief: Specs Sync
# Asset Type: Feature Brief
# Last Updated: 2026-03-08

---

## Feature Overview
- **Feature name:** Specs Sync
- **Status:** Listed on website — not yet deployed
- **One-liner:** AI agents that automatically synchronize Revit models, specifications, and schedules across disciplines, ensuring spec callouts match drawing annotations match model properties
- **Key metric:** Planned for Syska Hennessy Phase 3 deployment. Targets elimination of spec-to-drawing mismatches — the #1 source of avoidable RFIs in MEP projects

---

## Sales-Facing Content

### Headline
One Source of Truth Across Every Document

### Value Proposition
On a typical MEP project, the same piece of equipment is referenced in the Revit model, the specification, the equipment schedule, and multiple drawing annotations. When one changes, the others don't — and the resulting mismatches generate RFIs that cost weeks of delay. Structured's Specs Sync continuously monitors Revit models, specifications, and schedules for cross-document alignment, flagging mismatches the moment they appear. The result: every document tells the same story, and contractors never have to ask "which one is right?"

### Key Benefits
1. **Cross-document alignment:** Ensures Revit model properties, spec callouts, drawing annotations, and equipment schedules stay synchronized
2. **Mismatch detection:** Flags discrepancies in real time — equipment sizes, model numbers, quantities, ratings, and connection types
3. **Multi-discipline coordination:** Syncs across electrical, mechanical, and plumbing disciplines — catches cross-discipline reference conflicts
4. **RFI elimination:** Removes the #1 source of avoidable contractor RFIs — conflicting information across documents

### Client Proof Points
- Planned: Syska Hennessy Phase 3 — Specs Sync deployment for MEP project teams, targeting elimination of spec-to-drawing mismatches
- Industry reference: A 2023 FMI study found that 30%+ of RFIs on commercial projects stem from inconsistencies between specifications and drawings — Specs Sync directly addresses this gap

### Demo Highlights
- Specification Section 23 05 00 calls out Trane CenTraVac chiller — Revit model shows York YZ — mismatch flagged with both sources shown
- Equipment schedule lists 480V/3-phase for AHU-1 — drawing annotation shows 208V/1-phase — voltage discrepancy caught
- Spec Section 26 24 16 references 225A panelboard — Revit model property shows 200A — rating mismatch flagged
- Plumbing fixture schedule shows 12 lavatories — architectural plan shows 14 — quantity discrepancy across disciplines

### Disciplines Supported
Electrical (planned), Mechanical (planned), Plumbing (planned)

---

## Internal Product Spec

### Technical Capabilities
- Tri-source synchronization: monitors Revit model element properties, specification text (CSI MasterFormat sections), and schedule data simultaneously
- Entity resolution: maps the same physical equipment across all three document types using naming conventions, tags, and contextual matching
- Mismatch categories: equipment model/manufacturer, sizing/capacity, voltage/phase, quantity, connection type, material specification, finish/color
- Revit integration: reads model element properties via Revit API or exported data
- Specification parsing: extracts equipment references from CSI MasterFormat-structured specs (Divisions 21-28 for MEP)
- Schedule extraction: reads equipment schedules from drawings or standalone schedule documents
- Continuous monitoring: re-scans when any source document is updated, flags new mismatches immediately

### Performance Characteristics
- Entity resolution accuracy: ~80% for well-structured projects (consistent naming conventions), ~60% for projects with inconsistent naming
- Mismatch detection: estimated 85%+ for explicit parameter mismatches (voltage, sizing), ~65% for implicit mismatches (material grades, finish specifications)
- Processing time: 1-3 minutes for full tri-source sync on typical MEP project
- Not yet validated with client deployment data — performance estimates based on internal testing

### Deployment Configuration
- Revit source: local files, BIM 360, or Revit Server
- Specification format: CSI MasterFormat (preferred), non-standard formats require custom parsing configuration
- Schedule source: embedded in drawings (extracted via 2D Drawing Checks) or standalone documents
- Sync scope: configurable by discipline, division, or equipment type
- Output: mismatch cards showing all source references, discrepancy detail, and recommended resolution

### Known Limitations
- Entity resolution is the core technical challenge — inconsistent equipment naming across documents degrades matching accuracy significantly
- Non-MasterFormat specifications require custom parsing configuration and have lower extraction accuracy
- Does not resolve mismatches automatically — flags for human decision on which source is correct
- Performance specifications (vs prescriptive) are harder to sync — parameter extraction from performance language is less reliable
- Addenda and revision tracking not yet integrated — syncs against latest document versions only
- Requires structured specification text — handwritten markups and scanned specs are not supported

---

## Deployment Guide

### Prerequisites
- Active Revit project with populated element properties (equipment families with parameters filled)
- Project specifications in CSI MasterFormat structure (Word or PDF)
- Equipment schedules (embedded in drawings or standalone)
- Consistent equipment naming convention documentation (or willingness to establish one)
- Champion MEP coordinator or spec writer identified
- Existing 2D Drawing Checks deployment recommended (schedule extraction pipeline)

### Onboarding Steps
1. Assess client naming conventions across Revit models, specs, and schedules — determine entity resolution difficulty
2. Configure Revit integration (API access or export pipeline)
3. Parse and index project specifications (MasterFormat section mapping)
4. Extract equipment schedules from drawings or standalone documents
5. Run initial tri-source sync on a completed project with known mismatches for validation
6. Map entity resolution rules based on client naming patterns
7. Pilot on 1-2 active projects with champion MEP coordinator
8. Tune entity resolution and mismatch sensitivity based on false positive feedback
9. Integrate into project milestone workflow (run sync at each major issuance)

### Key Patterns to Follow
- Naming convention consistency is make-or-break — assess this first, and help client standardize if needed
- Start with a single discipline (electrical recommended — most structured parameter data in Revit) before attempting cross-discipline sync
- Position as "pre-issuance consistency check" — run before every major drawing/spec issuance
- Pair with Document Generation feature when available — synced data feeds directly into generated deliverables
- Frame as RFI prevention — "every mismatch we catch is an RFI that never gets written"
- Involve spec writers early — they are often isolated from the Revit model and appreciate the connection

### Success Criteria
- Entity resolution accuracy >80% for primary equipment types within 2 weeks of tuning
- 10+ spec-to-drawing mismatches caught per project that would have generated RFIs
- Specs Sync becomes standard step in pre-issuance QC workflow within 6 weeks
- 30%+ reduction in specification-related RFIs on pilot projects (measured over 2 project cycles)

### Risks
- Naming convention chaos: firms with inconsistent naming across documents will have low entity resolution accuracy — invest in naming standardization during onboarding or accept higher manual review burden
- Spec writer adoption: spec writers may not be the same team using Structured for drawing checks — requires cross-team buy-in
- Data quality dependency: Revit models with incomplete element properties will produce incomplete sync results — assess model maturity before deployment
- Scope expectations: clients may expect automatic mismatch resolution — clarify that the AI flags, the engineer decides
- Integration complexity: tri-source integration requires more onboarding effort than single-document features — plan for longer ramp-up
