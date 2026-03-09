# Feature Brief: Document Generation & Report QA
# Asset Type: Feature Brief
# Last Updated: 2026-03-08

---

## Feature Overview
- **Feature name:** Document Generation & Report QA
- **Status:** Built out — not yet deployed to clients
- **One-liner:** AI agents that ensure consistency across design documents, specifications, and schedules, and generate formatted deliverables including submittals, compliance packages, and QC reports
- **Key metric:** Projected 40%+ reduction in document preparation time based on internal testing. Planned for Syska Phase 3 and SJB Phase 2 deployments

---

## Sales-Facing Content

### Headline
Consistent Documents, Generated in Minutes

### Value Proposition
AEC teams spend hundreds of hours per project preparing submittals, compliance packages, and design reports — and inconsistencies between documents are the leading cause of RFIs during construction. Structured's AI cross-checks design documents, specifications, and schedules for internal consistency, then generates formatted deliverables that are accurate from the start. The result: faster document turnaround, fewer RFIs, and engineering hours redirected from paperwork to design.

### Key Benefits
1. **Cross-document consistency:** Automatically checks that design docs, specs, and schedules reference the same equipment, quantities, and parameters
2. **Automated generation:** Generates submittals, compliance reports, and QC packages from project data — not from scratch
3. **RFI prevention:** Catches spec-to-drawing mismatches before they reach the contractor
4. **Time savings:** Reduces document preparation from days to hours on typical projects

### Client Proof Points
- Planned: Syska Hennessy Phase 3 — document generation for MEP submittals and compliance packages
- Planned: SJB Architects Phase 2 — design report QA and specification consistency checking
- Internal testing: Cross-checked a 200-page specification against drawing sets and found 14 equipment reference mismatches that would have generated RFIs

### Demo Highlights
- Specification calls out 400V transformer but drawing shows 480V — mismatch flagged with both references shown
- Equipment schedule lists 12 VAV boxes but mechanical drawings show 14 — quantity discrepancy caught
- Submittal package generated from drawing data — formatted to firm template in under 2 minutes
- Compliance report auto-populated with code check results, violation status, and resolution notes

### Disciplines Supported
MEP (primary), Architectural (planned), Structural (planned)

---

## Internal Product Spec

### Technical Capabilities
- Cross-document consistency engine: compares equipment references, quantities, sizing, and specifications across drawings, specs, and schedules
- Document generation: produces formatted deliverables from structured project data using firm-specific templates
- Supported document types: submittals, compliance packages, QC reports, equipment schedules, design narratives
- Template system: firm-specific templates define document structure, formatting, and required fields
- Mismatch detection: identifies discrepancies between any two or more project documents (spec vs drawing, schedule vs spec, drawing vs schedule)
- Version tracking: flags when document references point to superseded drawing revisions

### Performance Characteristics
- Consistency checking: ~30-60 seconds for spec-to-drawing cross-check on typical project
- Document generation: 1-3 minutes for standard submittal or compliance package
- Mismatch detection accuracy: ~80% in internal testing (needs client deployment data for validation)
- Template formatting accuracy: 95%+ when firm template is properly configured

### Deployment Configuration
- Document templates: firm-specific templates imported during onboarding (Word, PDF, or structured format)
- Cross-check rules: configurable mappings between document types (which spec sections map to which drawing types)
- Generation profiles: submittal, compliance report, QC report, or custom
- Output formats: PDF, Word, or structured data export
- Integration: pulls data from 2D Drawing Checks and Code Compliance results when available

### Known Limitations
- Document generation quality depends heavily on template configuration — poorly structured templates produce poor output
- Cross-document consistency checking requires structured data extraction from specs (unstructured narrative specs have lower accuracy)
- Currently limited to English-language documents
- Does not generate design calculations — only documents that reference and organize existing design data
- Handwritten markups on source documents are not captured in generated output

---

## Deployment Guide

### Prerequisites
- Firm document templates for each deliverable type (submittals, reports, compliance packages)
- Sample completed documents from recent projects (for template validation)
- Specification format documentation (CSI MasterFormat divisions used, section structure)
- Existing 2D Drawing Checks and/or Code Compliance deployments (recommended — document generation pulls from these results)
- Champion project manager or document control lead identified

### Onboarding Steps
1. Collect firm document templates and sample completed deliverables
2. Configure document templates in the system (map required fields, formatting rules, header/footer standards)
3. Set up cross-check rules (spec section-to-drawing type mappings)
4. Configure generation profiles for each deliverable type
5. Run validation: generate documents from a completed project and compare against actual deliverables
6. Pilot on 1-2 active projects with champion PM — focus on submittals first (most repetitive, fastest ROI)
7. Review generated documents with senior engineer for accuracy and completeness
8. Tune template formatting and cross-check sensitivity based on feedback
9. Expand to additional deliverable types and project teams

### Key Patterns to Follow
- Start with submittals — they are the most repetitive deliverable and show ROI fastest
- Pair with Code Compliance checks — compliance packages auto-populate with violation data
- Always have a senior engineer review generated documents before submission — AI generates, human approves
- Use cross-document consistency checking as a standalone value-add even before document generation is fully configured
- Frame as "first draft generator" not "document author" — the AI handles the tedious assembly, the engineer handles the judgment

### Success Criteria
- Generated documents require <30 minutes of senior engineer review and editing (vs 2-4 hours of manual preparation)
- Cross-document consistency checking catches 5+ mismatches per project that would have become RFIs
- 50%+ reduction in document preparation time for configured deliverable types
- Champion PM requests expansion to additional deliverable types within 4 weeks

### Risks
- Template configuration complexity: poorly configured templates produce documents that require more editing than manual preparation — invest heavily in template setup
- Over-trust risk: engineers may submit generated documents without adequate review — establish mandatory review workflow
- Spec format variation: firms with inconsistent spec formatting across projects will see lower cross-check accuracy — standardize spec structure during onboarding
- Scope creep: clients may request generation of document types that require engineering judgment (calculations, design narratives with technical decisions) — keep scope to assembly-type documents
