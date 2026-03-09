# Feature Brief: 3D Model QC (Revit)
# Asset Type: Feature Brief
# Last Updated: 2026-03-08

---

## Feature Overview
- **Feature name:** 3D Model QC (Revit)
- **Status:** In development — pilot stage
- **One-liner:** AI agents that check coordination between trades in 3D BIM models, catching clashes, parameter mismatches, and last-minute updates before drawings are printed
- **Key metric:** Pilot underway at Syska Hennessy with 2 project teams. Robert Ioanna: "If you can catch coordination issues in the model before we print drawings, that's the real game changer."

---

## Sales-Facing Content

### Headline
Catch Coordination Issues Before You Print

### Value Proposition
3D BIM coordination meetings catch clashes — but only the ones someone thinks to look for. Last-minute model updates, parameter mismatches between linked models, and coordination gaps between trades slip through because no one can manually review every element in a multi-discipline model. Structured's AI scans the full BIM model across all linked disciplines, catching coordination issues that would otherwise surface as RFIs, change orders, or field conflicts. The real value: fixing a clash in the model costs minutes. Fixing it in the field costs thousands.

### Key Benefits
1. **Cross-trade coordination:** Checks mechanical, electrical, plumbing, and structural models simultaneously for inter-discipline conflicts
2. **Last-minute catch:** Detects changes made after coordination meetings that reintroduce conflicts
3. **Parameter validation:** Verifies that equipment parameters match across linked models (sizing, clearances, connection points)
4. **Pre-print QC gate:** Runs as a final quality gate before drawings are issued — catches what coordination meetings miss

### Client Proof Points
- Syska Hennessy (pilot): 2 project teams running 3D Model QC on active MEP coordination projects. Early results show detection of parameter mismatches between electrical and mechanical models that were not caught in coordination meetings
- Robert Ioanna (Syska): "If you can catch coordination issues in the model before we print drawings, that's the real game changer."

### Demo Highlights
- Duct routing through structural beam — hard clash detected between mechanical and structural linked models
- Electrical panel clearance violation — NEC 110.26 working space encroached by mechanical equipment in linked model
- VAV box connection mismatch — mechanical model shows 12" duct connection but electrical model shows controller wired to different zone
- Post-coordination change detected — plumbing riser moved after last coordination meeting, now conflicts with cable tray route

### Disciplines Supported
MEP coordination (pilot), Structural integration (planned), Architectural integration (planned)

---

## Internal Product Spec

### Technical Capabilities
- Revit API integration: reads Revit models (.rvt) and linked model references
- BIM 360 integration: pulls models from BIM 360 cloud environment for teams using cloud-based collaboration
- Clash detection: geometric clash detection between elements across linked models (hard clashes, soft clashes with configurable clearance)
- Parameter validation: cross-checks element parameters between linked models (equipment sizing, connection types, clearance requirements)
- Change tracking: compares current model state against previous coordination snapshot, flags elements modified since last coordination review
- Coordination report: generates structured report of all detected issues with model element IDs, locations, and screenshots

### Performance Characteristics
- Processing time: 2-5 minutes for typical multi-discipline MEP model (varies with model complexity)
- Clash detection accuracy: ~85% for hard clashes in pilot testing, ~70% for soft clashes (clearance-based)
- Parameter mismatch detection: ~75% accuracy in pilot (improving with each iteration)
- Change tracking: reliable for element moves, additions, and deletions. Parameter-only changes have ~80% detection rate

### Deployment Configuration
- Model source: local Revit files or BIM 360 cloud models
- Linked model configuration: specify which discipline models to cross-check
- Clash tolerance: configurable clearance thresholds for soft clash detection (default: 2" for MEP, 4" for structural)
- Check scope: full model or selected areas/levels
- Output: coordination issue cards with model element IDs, 3D screenshots, severity rating, and discipline assignment

### Known Limitations
- Revit versions: currently supports Revit 2022-2025. Older versions require export to supported format
- Model complexity: very large models (500K+ elements) may require area-based scanning rather than full-model analysis
- IFC import: not yet supported — models must be native Revit (.rvt) or accessible via BIM 360
- Architectural model integration not yet available — currently limited to MEP and structural
- Does not replace full clash detection tools (Navisworks) — positioned as a rapid pre-print coordination check
- Federated model support is limited — works best with Revit linked models, not standalone federated environments

---

## Deployment Guide

### Prerequisites
- Active Revit 2022-2025 installation or BIM 360 project access
- Multi-discipline project with linked models (minimum 2 discipline models)
- Revit API access enabled on pilot workstations
- BIM 360 API credentials if using cloud models
- Champion BIM coordinator or VDC manager identified for pilot
- 1-2 active coordination projects with known clash history for validation

### Onboarding Steps
1. Verify Revit version compatibility and API access on pilot workstations
2. Configure BIM 360 integration if using cloud models (API credentials, project mapping)
3. Set up linked model configuration (which discipline models to cross-check)
4. Configure clash tolerance thresholds for project type (MEP clearances, structural clearances)
5. Run initial scan on a model with known coordination issues — validate detection accuracy
6. Pilot with 2 project teams on active coordination projects
7. Compare AI-detected issues against coordination meeting findings — track unique catches
8. Tune clash tolerances and parameter checks based on pilot feedback
9. Integrate into pre-print QC workflow as standard coordination gate

### Key Patterns to Follow
- Position as "pre-print coordination gate" — runs after coordination meetings, catches what was missed
- Start with hard clashes (highest accuracy, most obvious value) before enabling soft clash / clearance checks
- Change tracking is the killer feature for teams — "what changed since our last coordination meeting?" surfaces surprises
- Frame as complement to Navisworks, not replacement — Navisworks for full clash detection, Structured for rapid coordination QC
- BIM coordinator is the natural champion — they own model quality and coordination workflows
- Run before every drawing issuance — make it part of the print workflow

### Success Criteria
- 5+ coordination issues caught per project that were not identified in coordination meetings
- Pre-print coordination scan becomes standard workflow step for pilot teams within 6 weeks
- 30%+ reduction in coordination-related RFIs on pilot projects
- BIM coordinator requests expansion to additional projects

### Risks
- Model access complexity: Revit API and BIM 360 integration require IT support — involve IT early in onboarding
- Performance on large models: very large models may have slow processing times — use area-based scanning for complex projects
- Navisworks comparison: teams with mature Navisworks workflows may see less incremental value — emphasize change tracking and parameter validation as differentiated features
- Pilot scope: 2 project teams is a small sample — results may not generalize. Plan for broader pilot before making adoption claims
- Revit version fragmentation: firms with mixed Revit versions across projects may need version-specific configurations
