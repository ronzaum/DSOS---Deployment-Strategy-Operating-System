# Feature Brief: Standards Enforcement
# Asset Type: Feature Brief
# Last Updated: 2026-03-08

---

## Feature Overview
- **Feature name:** Standards Enforcement
- **Status:** Live — core product
- **One-liner:** AI agents that index and enforce firm-specific drawing standards — symbol libraries, title blocks, naming conventions, layer standards — across every project and discipline
- **Key metric:** Eliminated standards drift across 15+ concurrent projects at GPD Group. Reduced standards-related redlines by 60% at Syska Hennessy

---

## Sales-Facing Content

### Headline
End Standards Drift Across Your Firm

### Value Proposition
Every AEC firm has drawing standards. Every AEC firm also has standards drift — the slow erosion of consistency as projects multiply, new engineers join, and legacy conventions linger alongside current ones. Structured's AI indexes your firm's complete standards library (current and legacy versions, across all disciplines) and enforces them automatically on every drawing. The result: consistent, professional output that doesn't depend on which engineer or which office produced the work.

### Key Benefits
1. **Consistency at scale:** Enforce standards across every project, office, and discipline automatically
2. **Multi-discipline support:** Discipline-specific standard profiles for electrical, mechanical, plumbing, and architectural teams
3. **Legacy handling:** Indexes both current and legacy standard versions — flags legacy usage without breaking in-progress projects
4. **Onboarding accelerator:** New engineers produce standards-compliant work from day one

### Client Proof Points
- Syska Hennessy: Standards enforcement deployed across electrical and mechanical teams. 60% reduction in standards-related redlines during internal QC. New hires reached standards compliance 3x faster
- GPD Group: Multi-discipline standards profiles deployed for MEP teams across 3 offices. Eliminated cross-office inconsistencies that previously required senior engineer review on every project

### Demo Highlights
- Non-standard symbol detected on power plan — maps to correct symbol from firm library with one click
- Title block field missing project number format — flags deviation from firm template
- Layer naming convention violation — wrong discipline prefix used on mechanical drawing
- Legacy symbol variant detected — flags as deprecated with current standard equivalent

### Disciplines Supported
Electrical (mature), Mechanical (mature), Plumbing (Phase 2), Architectural (planned)

---

## Internal Product Spec

### Technical Capabilities
- Standards indexing engine: ingests firm CAD standards documents, symbol libraries (blocks/families), title block templates, layer naming conventions, and abbreviation dictionaries
- Version-aware indexing: tracks current vs legacy standard versions, flags legacy usage with migration path
- Discipline-specific profiles: separate standard configurations for each discipline within a firm
- Check types: symbol accuracy (correct block/family used), title block completeness, layer naming compliance, text style consistency, abbreviation standardization, line weight conformance
- Deviation cards: each flagged item shows the detected element, the applicable standard, and the correct alternative
- Batch processing: checks entire drawing sets against standards in a single pass

### Performance Characteristics
- Processing time: ~5-10 seconds per sheet for standards compliance scan
- False positive rate: <10% once firm standards are fully indexed (initial indexing period may show 20-25% until tuning)
- Symbol matching accuracy: 92%+ for firms with well-documented symbol libraries

### Deployment Configuration
- Standards profiles: one profile per discipline per firm (e.g., "Syska Electrical v3.2", "Syska Mechanical v2.1")
- Symbol library format: AutoCAD blocks (.dwg), Revit families (.rfa), or PDF symbol sheets (OCR-indexed)
- Title block templates: indexed from firm template files
- Layer standards: imported from firm CAD standards document or manually configured
- Output: deviation cards with standard reference, correct alternative, and severity (critical/warning/info)

### Known Limitations
- Symbol matching accuracy degrades for firms without well-documented symbol libraries — requires manual symbol mapping during onboarding
- Handwritten annotations on legacy drawings are not checked against standards
- Revit family standards enforcement less mature than AutoCAD block standards
- Cross-firm standards (joint ventures, subconsultant coordination) require separate profile configuration
- Dynamic block variants in AutoCAD may require additional indexing passes

---

## Deployment Guide

### Prerequisites
- Complete firm CAD standards documentation (current version)
- Legacy standard versions if firm has projects using previous standards
- Symbol library files (AutoCAD blocks, Revit families, or PDF symbol sheets)
- Title block templates for each discipline
- Layer naming convention document
- Champion engineer or CAD manager identified for standards validation

### Onboarding Steps
1. Collect all firm standards documentation — current AND legacy versions (critical: index ALL standard versions)
2. Index symbol libraries for each discipline (blocks, families, symbol sheets)
3. Index title block templates and layer naming conventions
4. Create discipline-specific profiles (one per discipline)
5. For multi-discipline firms: configure cross-discipline rules (shared layers, coordination symbols)
6. Run validation against 3-5 known drawing sets — verify detection of intentional deviations
7. Pilot with CAD manager or senior engineer for 2-3 weeks
8. Tune false positives — especially legacy symbol variants that are acceptable on in-progress projects
9. Roll out to project teams discipline by discipline

### Key Patterns to Follow
- Index ALL standard versions — current AND legacy. Missing legacy versions is the #1 source of false positives
- Multi-discipline firms need discipline-specific profiles — do not use a single profile across disciplines
- Start with the discipline that has the most complete standards documentation (usually electrical)
- Involve the CAD manager early — they are the natural champion and standards authority
- Use the "legacy flag" feature for in-progress projects — don't force mid-project standard migrations
- Frame as quality consistency tool, not enforcement police — "same quality regardless of who drew it"

### Success Criteria
- 90%+ of flagged deviations confirmed as real standards violations by CAD manager
- 50%+ reduction in standards-related redlines during internal QC
- New engineers achieve standards compliance within first 2 projects (vs typical 4-6 project learning curve)
- False positive rate <10% within 3 weeks of deployment

### Risks
- Incomplete standards indexing: if legacy versions are missing, engineers on in-progress projects will see excessive false flags — index ALL versions upfront
- CAD manager resistance: if the CAD manager feels bypassed, adoption stalls — make them the champion
- Multi-office inconsistency: some firms have office-level standard variations — identify and reconcile during onboarding
- Over-indexing risk: indexing too many legacy versions can create confusion about which standard is current — use version labeling clearly
