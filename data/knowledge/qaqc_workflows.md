# QA/QC Workflows — Knowledge Base
# Layer 1: Industry Knowledge
# Last Updated: 2026-03-08

---

## Overview

Quality Assurance / Quality Control (QA/QC) in AEC is the process of reviewing design documents — drawings, specifications, models, and calculations — to catch errors before they reach construction. Every engineering and architecture firm does QA/QC. Every firm does it differently. Understanding how QA/QC works in practice is essential for configuring Structured AI's checks to match real workflows.

---

## 1. Drawing Review Process — How It Actually Works

### The Standard Flow (Design Firms)

```
Designer produces drawing
    ↓
Self-check (designer reviews own work against checklist)
    ↓
Peer review (another engineer reviews — fresh eyes)
    ↓
QA lead / senior engineer review (final quality gate)
    ↓
Coordination review (cross-discipline — does this conflict with other trades?)
    ↓
Submittal to client or construction
```

### Where Errors Get Caught
| Stage | % of Errors Caught | Reality |
|-------|-------------------|---------|
| Self-check | 40-50% | Designers know their own work but miss what they've been staring at for hours |
| Peer review | 20-30% | Fresh eyes catch different things. But peer reviewers are also busy engineers |
| QA lead review | 15-20% | Most thorough but time-constrained. Reviews 5-8 drawing sets per day |
| Coordination review | 5-10% | Only catches cross-discipline issues. Happens too late in most firms |
| **Total caught before construction** | **80-90%** | |
| **Errors that reach construction** | **10-20%** | These become RFIs, change orders, rework, delays |

### Where Structured AI Fits
- **Self-check augmentation:** Run AI checks before submitting for peer review. Catches code violations and standards deviations that the designer missed
- **Peer review acceleration:** AI handles the mechanical checking (code compliance, standards) so the peer reviewer can focus on design judgment
- **QA lead efficiency:** AI pre-screens drawings so the QA lead reviews AI-flagged issues, not every sheet from scratch
- **Coordination supplement:** Cross-discipline checks between the weekly coordination meeting

---

## 2. QA/QC by Discipline

### MEP Engineering QA/QC
**What they check:**
- Electrical: circuit sizing, panel schedules, grounding/bonding, overcurrent protection, NEC compliance
- Mechanical: duct sizing, equipment schedules, ventilation rates, ASHRAE compliance
- Plumbing: pipe sizing, fixture counts, drainage calculations, IPC/UPC compliance
- Cross-discipline: duct-beam conflicts, pipe-conduit routing, equipment clearances

**How they check:**
- Bluebeam Revu for redline markup on 2D drawings
- Navisworks for 3D clash detection in BIM models
- Manual NEC/ASHRAE code lookup (or memory)
- Internal checklists (Excel or Word) per project type
- Weekly coordination meetings with other disciplines

**Pain points:**
- Code checking from memory — engineers know the common codes but miss edge cases
- Cross-discipline coordination happens too late (at meetings, not during design)
- Manual checklists are skipped under deadline pressure
- No automated code-to-drawing verification

**Structured AI value:** Automated NEC/ASHRAE compliance, symbol detection, cross-discipline coordination checks

### Architecture QA/QC
**What they check:**
- Spatial compliance: room dimensions, ceiling heights, egress paths
- Code compliance: IBC/NCC for fire safety, accessibility, energy
- Drawing consistency: plan vs elevation vs section alignment
- Planning/zoning: setbacks, height limits, FAR, parking requirements
- DA/permit compliance: local authority requirements

**How they check:**
- Internal QA checklists (usually Word document or spreadsheet)
- Manual code lookup (IBC, NCC, local planning scheme)
- Redline review by senior architect before client submission
- Plan checking software (some firms use BCA Logic in Australia)

**Pain points:**
- DA (Development Application) rejections cost 2-4 weeks per rejection
- Planning compliance is manual and error-prone
- Accessibility (ADA/DDA/AS 1428) requirements change and aren't consistently tracked
- Fire compartmentation on multi-storey projects is complex

**Structured AI value:** Automated egress/accessibility/fire compliance, drawing consistency checks

### Structural Engineering QA/QC
**What they check:**
- Load path integrity from roof to foundation
- Connection details match structural calculations
- Reinforcement schedules match drawing details
- Structural calculations cross-referenced against design drawings
- Foundation design matches geotechnical recommendations

**How they check:**
- Engineering judgment (most critical — structural QA/QC is highly experience-dependent)
- Manual calculation verification
- Peer review of structural models (RAM, ETABS, SAP2000)
- Redline review of structural drawings

**Pain points:**
- Calculation-to-drawing discrepancies (engineer changes calc, forgets to update drawing)
- Connection detail omissions (assumed "typical" but not shown)
- Cross-discipline impacts (MEP penetrations through structural members)

**Structured AI value:** Drawing-to-calculation cross-referencing (future), structural-MEP coordination

### Civil Engineering QA/QC
**What they check:**
- Grading plans: slopes, drainage, site accessibility
- Utility layouts: clearances, connection points, easements
- Stormwater management: detention, retention, calculations
- Jurisdictional compliance: local municipal standards, DOT requirements
- Survey data accuracy

**How they check:**
- AutoCAD Civil 3D built-in analysis tools
- Manual code lookup (varies by jurisdiction)
- Peer review by senior civil engineer
- Municipality plan check (pre-submission review)

**Pain points:**
- Jurisdictional variation — each municipality has different standards
- Utility coordination with existing infrastructure
- Stormwater calculations must match design intent

**Structured AI value:** Automated drawing checks for civil plans, jurisdictional code compliance (future)

### Contractor QA/QC (Reviewing Received Documents)
**What they check:**
- Constructibility: can this be built as drawn?
- Code compliance: will this pass inspection?
- Scope completeness: is everything needed for bidding shown?
- Coordination: do the drawings from different consultants align?
- Specification-to-drawing consistency

**How they check:**
- Bluebeam/PlanGrid markup
- Experience-based review (project managers and estimators)
- RFI generation for unclear or conflicting items
- Pre-construction coordination meetings

**Pain points:**
- Reviewing drawings they didn't create (no design context)
- Missing scope = bid assumptions = margin risk
- Every error found = RFI = delay

**Structured AI value:** Automated inspection-failure risk checking on received documents, spec-drawing cross-referencing (future)

---

## 3. Coordination Workflows

### Traditional Coordination (Weekly Meeting Model)
1. Each discipline produces drawings independently
2. QA coordinator collects all discipline drawings
3. Backgrounds overlaid (MEP on structural, structural on architectural, etc.)
4. Weekly coordination meeting: all discipline leads in a room
5. Walk through overlaid drawings, identify conflicts
6. Issue resolution tracked in meeting minutes or Excel
7. Designers update drawings, resubmit for next week's review

**Problems:**
- Errors found at 80% design completion — expensive to fix
- Meeting is reactive, not proactive
- QA coordinator is the bottleneck — manual process
- Only catches what's visible on the overlay — doesn't check code compliance

### BIM Coordination (3D Clash Detection)
1. Disciplines create 3D models (Revit, ArchiCAD)
2. Models combined in Navisworks or BIM 360
3. Automated clash detection identifies geometric conflicts
4. Clash report reviewed in coordination meeting
5. Clashes assigned to responsible discipline for resolution

**Problems:**
- Only works when models exist (many projects still 2D-heavy)
- Catches geometry clashes but not code compliance issues
- High false positive rate (cosmetic clashes, tolerance issues)
- Doesn't work for contractor review (contractors receive 2D drawings, not models)

### Structured AI Coordination (AI-Augmented)
1. 2D drawings from different disciplines uploaded
2. AI cross-references drawings across disciplines
3. Flags potential conflicts, code violations, and standards deviations
4. Results available continuously (not waiting for weekly meeting)
5. QA coordinator reviews flagged items, generates coordination agenda

**Advantages:**
- Catches issues during design, not after (proactive, not reactive)
- Works on 2D drawings (doesn't require 3D models)
- Checks code compliance AND coordination simultaneously
- Available 24/7 — not limited to weekly meeting cadence

---

## 4. Common QA/QC Failures (Why Errors Reach Construction)

### 1. Deadline Pressure
Engineers skip self-check and peer review under deadline. "We'll catch it in the next submission." They don't.

### 2. Code Knowledge Gaps
No engineer knows every code article. NEC alone is 1,000+ pages. ASHRAE 62.1 is 100+ pages. Engineers check what they know and miss what they don't.

### 3. Cross-Discipline Blind Spots
MEP engineers don't check structural drawings. Structural engineers don't check MEP. Conflicts between disciplines are only visible when someone overlays the drawings — which happens once a week, if at all.

### 4. Standard Drift
Firms update their drawing standards over time. Engineers working on legacy projects use old standards. QA reviewers check against current standards. False conflicts between legacy and current.

### 5. "It's Always Been Done This Way"
Engineers check what they've always checked. New code requirements, updated standards, or unusual project conditions require different checks. Manual checklists don't adapt.

### 6. Checker Fatigue
QA leads reviewing 5-8 drawing sets per day. By the afternoon, attention degrades. Critical errors on page 87 of a 100-page set get missed because the checker is exhausted.

---

## 5. QA/QC Metrics

### Industry Benchmarks (Before AI)
| Metric | Typical Value |
|--------|--------------|
| Drawing review time per set (manual) | 4-8 hours for 50-100 page set |
| Error detection rate (manual) | 80-90% of total errors |
| Errors reaching construction | 10-20% of total errors |
| RFIs per project (medium commercial) | 200-500 |
| Cost per RFI | $2,000-$5,000 (direct cost, not including delay) |
| Average code violations per drawing set | 3-8 (varies by firm quality) |

### Structured AI Impact (Measured)
| Metric | Before | After | Improvement |
|--------|--------|-------|-------------|
| Drawing review turnaround | 4-8 hours | 2-4 hours | 42% (Syska), 28% (AWC) |
| Code violations caught (missed by manual) | 0 (by definition) | 2-4 per project | New capability |
| QA lead review time | 2-3 hours per set | 1-1.5 hours (review flags only) | ~50% estimated |
| Cross-discipline coordination time | 1-2 hours/week (meeting) | Continuous (AI checks) | Workflow shift |
