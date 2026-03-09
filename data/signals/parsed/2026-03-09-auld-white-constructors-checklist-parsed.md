---
client: Auld & White Constructors
discipline: coordination
date: 2026-03-09
type: checklist
raw_file: data/signals/raw/2026-03-09-auld-white-constructors-checklist.md
parsed: 2026-03-09
---

# Auld & White Constructors — checklist — 2026-03-09

## Summary
- **Items parsed:** 15
- **Already covered by product:** 2
- **Gaps identified:** 9
- **Config fixes:** 1

---

## Items

### Item 1: Verify structural grid lines are consistent between architectural and structural drawings

**Original:** "Do the structural grid lines on the architectural match what's on the structural drawings? This causes so many problems"
**Tags:** `coordination` + `pain-point` + `product-gap`

**In practice:** Structural grid lines define the column grid that all disciplines reference. When the structural engineer revises their model (a common occurrence after design development), they may renumber or reposition grid lines. If the architectural drawings are not updated to match, every grid reference in both sets is misaligned. Contractors bidding and building from both sets simultaneously encounter systematic discrepancies in dimensions and column locations.
**Code / standard:** No specific code requirement. This is a drawing consistency and coordination requirement. AIA document standards require grid lines to be consistent across all discipline drawings.
**Typical failure mode:** Structural engineer updates their model in Revit, renaming column grid from "A–H" to "1.0–8.0" style. Architectural drawings still reference old grid. Contractor dimensions from old architectural grid; structural connection is at a different location. Discovered during steel fabrication. $50K–$200K in rework and schedule delay.
**Product coverage:** PARTIALLY SUPPORTED — Cross-discipline coordination is a stated product capability. Whether the system specifically compares grid line designations and positions across architectural and structural drawing sets is a configuration question. High-value check to confirm is deployed for AWC.

---

### Item 2: Verify achievable ceiling height accounts for structural depth, MEP routing, and finish thickness

**Original:** "ceiling heights — arch says 9'-0" but after structure, MEP, and finishes there's no way that's achievable, happens every project"
**Tags:** `coordination` + `pain-point` + `product-gap`

**In practice:** The architectural ceiling height shown on plans is the finished ceiling elevation. To achieve it, the floor-to-floor height must accommodate: structural deck/beam depth, MEP routing space (ducts, pipes, conduits), insulation, and ceiling finish thickness. Each discipline designs to its own reference; the coordination check verifies that all of them fit within the available floor-to-floor height. This is one of the most common coordination failures on commercial projects.
**Code / standard:** IBC Chapter 12 — minimum ceiling heights (7'-0" for occupiable spaces, 6'-8" for corridors and bathrooms). The issue here is not the minimum but the achievability of the designed height across disciplines.
**Typical failure mode:** Architect designs 9'-0" finished ceiling. Structural beam depth is 18". MEP routing occupies 24". Finish is 1". Total required floor-to-floor height: 12'-7". Available floor-to-floor: 11'-6". Conflict found during construction. Ducts must be rerouted or ceiling lowered. $20K–$100K cost depending on scope.
**Product coverage:** NOT SUPPORTED — Verifying achievable ceiling heights requires reading finished ceiling elevations from architectural drawings, structural member depths from structural drawings, and MEP routing elevations from MEP drawings simultaneously. This multi-discipline, elevation-based check is not confirmed as a current product capability.

---

### Item 3: Verify column locations are consistent between architectural and structural drawings

**Original:** "column locations on arch plan vs structural plan — they NEED to match, and often they don't when the struct engineer updates their model"
**Tags:** `coordination` + `pain-point` + `product-gap`

**In practice:** Every column must appear in the same location on both the architectural and structural drawings. When the structural engineer revises the structural model (adding a column, shifting a grid, modifying the framing plan), architectural drawings must be updated to match. Discrepancies create conflicts during construction when the contractor encounters a column in a different location than shown on one of the discipline drawings.
**Code / standard:** No specific code — constructibility and coordination requirement. Discrepancies constitute a design error requiring RFI resolution.
**Typical failure mode:** Structural engineer adds a transfer column to handle a cantilever condition. Structural drawing updated. Architectural drawing not updated. Contractor frames a wall where the column needs to be. Column cannot be installed without demolishing the framing. Change order and schedule delay.
**Product coverage:** NOT SUPPORTED — Comparing column locations across discipline drawings requires geometric cross-referencing of structural and architectural plans. Not confirmed as a current product capability. Part of a broader multi-discipline coordination capability needed.

---

### Item 4: Verify MEP penetrations through structural beams and joists have structural engineering approval

**Original:** "penetrations through beams and joists for MEP — has this been approved? structural needs to sign off. we've had issues where MEP just shows a pipe and structural never reviewed it"
**Tags:** `coordination` + `pain-point` + `product-gap`

**In practice:** Any opening cut through a structural beam, joist, or other structural member for MEP routing must be reviewed and approved by the structural engineer of record. This is because penetrations reduce the member's capacity and may require reinforcement. MEP engineers often show penetrations on their drawings without coordinating with the structural team; the structural drawings don't show the penetration at all.
**Code / standard:** AISC 360 (Structural Steel Buildings) and ACI 318 (Structural Concrete) both address member penetrations. IBC Section 1604 (structural analysis) implicitly requires that all structural modifications be engineered. Most structural firms require a formal penetration request and approval process.
**Typical failure mode:** MEP designer shows a 6" pipe through a W18x50 beam web. Structural drawings show no penetration. Contractor cuts the beam in the field based on MEP drawing. Structural engineer notified after the fact; member is now understrength. Requires field-welded reinforcement plates. $10K–$80K per penetration depending on complexity.
**Product coverage:** PARTIALLY SUPPORTED — AWC's notes explicitly name this as their #1 coordination failure mode. Cross-discipline coordination is a Structured AI capability. Whether the system specifically flags MEP penetrations through structural members in 2D drawings depends on whether the check reads structural members and MEP routing simultaneously. High priority to confirm.

---

### Item 5: Verify slab depressions for wet areas are shown consistently on architectural and structural drawings

**Original:** "slab depressions for showers, wet areas — are they shown on both the arch and structural drawings?"
**Tags:** `coordination` + `pain-point` + `product-gap`

**In practice:** Wet areas (showers, toilet rooms, commercial kitchens) typically require a slab depression to accommodate drain slope and waterproofing systems while maintaining a level finished floor. The depression must be shown on both the architectural drawings (to define the finished floor condition) and the structural drawings (to define the slab thickness change and reinforcement transition). When only one discipline shows it, the other trade builds the wrong condition.
**Code / standard:** IPC Chapter 4 (Fixtures — installation requirements for shower and wet area drainage). ACI 318 for slab thickness changes and transitions. No specific code requiring cross-discipline consistency, but a design error results.
**Typical failure mode:** Architectural drawings show shower with recessed floor. Structural drawings show uniform slab thickness. Concrete contractor pours a flat slab. Plumber cannot achieve required drain slope. Shower floor must be built up with mortar bed instead of slab depression — different structural load, different finish, potential code issue. $5K–$30K rework.
**Product coverage:** NOT SUPPORTED — Detecting slab depression consistency between architectural and structural drawings requires reading both drawing types and cross-referencing specific floor area conditions. Not confirmed as a current product capability.

---

### Item 6: Verify architectural stair dimensions are achievable given structural constraints

**Original:** "stair dimensions — the architectural stair vs what's actually achievable structurally, this is a classic coordination failure"
**Tags:** `coordination` + `pain-point` + `product-gap`

**In practice:** Stair design involves both architectural intent (riser height, tread depth, width, handrail clearances) and structural reality (stair framing, landing beams, supporting structure). Architectural drawings may show a stair configuration that physically cannot be framed as drawn — particularly at landings, where structural members and architectural finish dimensions often conflict.
**Code / standard:** IBC Chapter 10 (Means of Egress) — stair dimensions (minimum 7" riser, 11" tread, 44" width for occupant load >49). Any stair configuration must also comply with structural requirements. The architectural dimension must be achievable within the structural frame.
**Typical failure mode:** Architectural drawings show stair with 6" structural landing beam depth accounted for. Structural engineer details a 12" deep landing beam. Stair headroom is reduced below the IBC 80" minimum. Change order to redesign stair framing and potentially revise architectural layout.
**Product coverage:** NOT SUPPORTED — Stair dimension verification against structural framing constraints is a multi-discipline geometric check. Not confirmed as a current product capability.

---

### Item 7: Verify load-bearing wall locations are correctly identified on architectural drawings

**Original:** "load bearing wall locations — do the architectural drawings correctly identify which walls are structural? non-structural walls sometimes get shown wrong"
**Tags:** `coordination` + `pain-point` + `product-gap`

**In practice:** Architectural drawings must correctly identify which walls are load-bearing (structural) and which are non-load-bearing (partition). This distinction drives construction sequence, structural detailing, and MEP routing decisions. When non-structural walls are mislabelled as structural (or vice versa), contractors make incorrect assumptions about what can be removed, modified, or penetrated.
**Code / standard:** IBC Section 1604 — structural system requirements. Identification of load-bearing elements is implicit in the structural drawings, but architectural drawings must be consistent with structural intent. No specific code article mandates labelling, but inaccuracy constitutes a design error.
**Typical failure mode:** Architectural plan shows a partition wall. Contractor bids the project assuming it can be relocated if needed. Structural drawings reveal the wall is a shear wall. Contractor proposes relocation; structural engineer says no. Architectural layout must change. Late-stage redesign cost: $10K–$50K.
**Product coverage:** NOT SUPPORTED — Comparing wall designations between architectural and structural drawings to verify load-bearing status requires reading structural intent from both drawing types simultaneously. Not confirmed as current product capability.

---

### Item 8: Verify floor-to-floor heights are consistent across architectural, structural, and MEP drawings

**Original:** "floor-to-floor heights: arch, struct, and MEP need to all agree. we have a current project where there's a 6" discrepancy nobody noticed until steel was being fabricated"
**Tags:** `coordination` + `pain-point` + `product-gap`

**In practice:** Floor-to-floor height is a foundational dimension that every discipline references. Architectural drawings set it based on program and aesthetic intent. Structural drawings set it based on beam depths and slab thicknesses. MEP engineers route systems within the resulting plenum space. A discrepancy in this dimension — even a few inches — cascades across all disciplines: stair geometry, façade panel heights, MEP clearances, and elevator shaft dimensions all change.
**Code / standard:** No specific code requirement. This is a coordination and constructibility issue. The cost of discovering a floor-to-floor discrepancy after structural steel is fabricated is exceptionally high.
**Typical failure mode:** Architect models floor-to-floor at 14'-0". Structural engineer, working from an earlier reference, models at 13'-6". The 6" difference is absorbed in the structural drawings via a different slab thickness assumption. Neither team notices. Steel is fabricated to structural dimensions. Architectural cladding panels are fabricated to 14'-0". Steel arrives on site; panels don't fit. $100K–$500K in re-fabrication and delay.
**Product coverage:** NOT SUPPORTED — Comparing floor-to-floor dimensions across discipline drawings requires reading elevation callouts from multiple drawing types simultaneously. Not confirmed as a current product capability. This is AWC's most costly coordination failure mode.

---

### Item 9: Verify expansion joints are shown and coordinated across all discipline drawings

**Original:** "expansion joints — are they shown on all disciplines? architectural has them, does structural? does MEP account for movement?"
**Tags:** `coordination` + `workflow-gap` + `product-gap`

**In practice:** Expansion joints in large buildings allow thermal movement without cracking or distortion. The architectural drawings define where they occur. The structural drawings must show expansion joint detailing. MEP systems must be designed to accommodate movement at each joint — flexible connections, expansion loops in piping, and flexible duct connections. When only one discipline shows the expansion joint, the others build rigid connections across it, which fail over time.
**Code / standard:** ASCE 7 (Minimum Design Loads) addresses thermal movement. IBC Chapter 16 references structural movement requirements. ASHRAE design guidelines recommend flexible connections at expansion joints for MEP systems.
**Typical failure mode:** Architect shows expansion joint at building midpoint. Structural shows expansion joint detailing. MEP routes rigid duct and pipe across the joint because MEP drawings don't reference the architectural expansion joint location. Thermal cycling cracks the duct joint and breaks the pipe connection. Water damage in the ceiling. $20K–$100K in remediation.
**Product coverage:** NOT SUPPORTED — Checking that expansion joints appear on all discipline drawings requires cross-referencing architectural, structural, and MEP drawings for the same building element. Not confirmed as a current product capability.

---

### Item 10: Verify equipment pads and housekeeping pads are shown on both architectural and structural drawings with clear scope responsibility

**Original:** "equipment pads and housekeeping pads — does arch show them? are they structurally designed? who's coordinating this"
**Tags:** `coordination` + `workflow-gap` + `already-covered`

**In practice:** Mechanical and electrical equipment requires concrete housekeeping pads (typically 4" high, 6" larger than equipment on all sides). These pads must appear on the architectural drawings (for space planning), be structurally designed (local loading on the slab), and be included in the concrete scope. Scope ambiguity between architectural, structural, and mechanical/electrical is common — each discipline assumes another is responsible.
**Code / standard:** No specific code requirement for the pads themselves, but equipment manufacturer clearance requirements (NEC Article 110 for electrical) apply. Structural adequacy of the slab under concentrated equipment loads must be verified by the structural engineer.
**Typical failure mode:** AHU housekeeping pad is shown on the mechanical drawing. Architectural drawing does not show it. Structural drawing does not account for the concentrated load. GC pours a standard slab. AHU is installed; slab cracks under the concentrated load. Structural remediation required under installed equipment.
**Product coverage:** PARTIALLY SUPPORTED — Equipment schedules and plan consistency is a general product capability. Whether the system specifically cross-references housekeeping pads between architectural, structural, and mechanical drawings is not confirmed, but equipment coordination is within the product scope. Likely config-fix territory.

---

### Item 11: Verify structural opening sizes in door schedule are consistent with architectural door schedule and beam depths

**Original:** "architectural door schedule vs structural openings — lintels specified? beam depths correct for door heights?"
**Tags:** `coordination` + `pain-point` + `product-gap`

**In practice:** Large openings in structural walls and masonry require lintels (spanning elements over the opening). The lintel must be sized for the opening width and the load above. Architectural door schedules define the opening size; structural drawings must show lintels sized for those openings. If the structural drawings use a different opening dimension or specify a lintel that is too shallow for the door height plus structural depth, the door won't fit.
**Code / standard:** ACI 318 (masonry lintels), AISC 360 (steel lintels). IBC Section 1604 requires structural elements to be designed for the loads they carry. Lintel design is the structural engineer's scope.
**Typical failure mode:** Architectural schedule shows 8'-0" door. Structural lintel is designed for a 7'-4" clear opening (accounting for a jamb condition that was later changed). Door doesn't fit. Field modification to the lintel is required — either a new larger lintel or a doorframe modification.
**Product coverage:** NOT SUPPORTED — Cross-referencing door schedule opening dimensions against structural lintel specifications requires reading both architectural schedules and structural details simultaneously. Not confirmed as a current product capability.

---

### Item 12: Confirm masonry lintel design responsibility is assigned to either architectural or structural scope

**Original:** "masonry lintels — specified by arch or struct? we've had both take the position it was the other person's scope"
**Tags:** `coordination` + `pain-point` + `out-of-scope`

**In practice:** Masonry lintels sit at a scope boundary between architectural (specifying the masonry system and finishes) and structural (designing structural elements). In practice, either discipline may take responsibility, and the project scope of work document should define which. When neither does, the lintel is omitted from both drawing sets and only discovered when the contractor asks for structural approval on their shop drawing.
**Code / standard:** TMS 402 (Building Code Requirements for Masonry Structures) governs masonry lintel design. This is a structural engineering function. However, architectural specifications (Division 04 — Masonry) may reference lintel requirements without providing structural design.
**Typical failure mode:** Both structural and architectural disclaim responsibility in their respective drawing sets. Contractor submits masonry shop drawings with lintel design by the masonry contractor. Structural engineer reviews and requires a different design. Delay and potential conflict over professional liability for the discrepancy.
**Product coverage:** OUT OF SCOPE — This is a professional scope and contract issue, not a drawing check issue. Structured AI cannot resolve scope ambiguity between design professionals. The appropriate fix is a pre-construction scope confirmation meeting. Not a product problem.

---

### Item 13: Verify lateral system elements (braced frames, shear walls) are shown accurately and completely on architectural drawings

**Original:** "lateral system — braced frames, shear walls — are the architectural drawings showing them correctly or trying to hide them for aesthetic reasons (this happens more than you'd think)"
**Tags:** `coordination` + `pain-point` + `product-gap`

**In practice:** Lateral force-resisting system elements (shear walls, braced frames, moment frames) must be shown on architectural drawings accurately because they define walls that cannot be modified, penetrated, or relocated. Architects sometimes alter the appearance of these elements on the architectural drawings — showing them as a finish material rather than a structural element — in order to reduce their visual impact. This creates discrepancies between architectural and structural drawings and misleads contractors.
**Code / standard:** IBC Section 1604 (structural analysis) and ASCE 7 (seismic and wind loads) require that the lateral system be complete and buildable. Any architectural drawing that misrepresents a structural element creates a design document error.
**Typical failure mode:** Structural drawings show a concrete shear wall. Architectural drawings show the same wall as a glass curtain wall (the architect preferred the aesthetics). GC builds the architectural version. No lateral resistance at that wall line. Structural engineer discovers during construction inspection. Entire wall must be demolished and rebuilt as concrete. $100K–$500K depending on scope.
**Product coverage:** NOT SUPPORTED — Detecting architectural misrepresentation of structural lateral system elements requires reading structural intent from structural drawings and comparing it against architectural drawings. This is a high-value coordination check that is not confirmed as a current product capability.

---

### Item 14: Implement pre-meeting coordination check to catch issues before weekly coordination meeting

**Original:** "would be good if we had a way to catch these before the weekly meeting instead of AT the weekly meeting" (Brandon's notes)
**Tags:** `coordination` + `feature-request` + `already-covered`

**In practice:** The weekly coordination meeting is the primary coordination mechanism at most firms. Issues discovered at the meeting require a week to resolve before the next review. Brandon is explicitly describing the value proposition of continuous AI-augmented coordination checks: catching issues during design, not only at the weekly meeting.
**Code / standard:** N/A — this is a workflow improvement request, not a code compliance issue.
**Typical failure mode:** The status quo: coordination issues discovered at the weekly meeting are resolved by the next week, but only the issues visible on that week's drawing revision. Systematic issues that span multiple weeks accumulate.
**Product coverage:** SUPPORTED — Structured AI's core value proposition for contractors is described explicitly in qaqc_workflows.md: "Coordination supplement: Cross-discipline checks between the weekly coordination meeting" and "Catches issues during design, not after (proactive, not reactive). Available 24/7 — not limited to weekly meeting cadence." Brandon is asking for exactly what the product does. This is a strong positive signal and selling point.

---

### Item 15: Prioritise beam/MEP penetration detection and arch/structural grid line mismatch as highest-priority coordination checks

**Original:** "the beam/MEP penetration thing is our #1 coordination failure mode right now — arch vs struct grid line mismatch is a close second" (Brandon's notes)
**Tags:** `coordination` + `pain-point` + `config-fix`

**In practice:** Brandon has explicitly ranked their coordination failures: (1) MEP penetrations through structural beams without approval, (2) architectural/structural grid line mismatch. Both are described in Items 4 and 1 above. This note adds the prioritisation signal — if Structured AI's product can check these two things, that alone addresses AWC's top two failure modes.
**Code / standard:** N/A — this is a prioritisation signal, not a new technical item.
**Typical failure mode:** N/A
**Product coverage:** PARTIALLY SUPPORTED — Both checks are described as within Structured AI's coordination capability scope. Whether they are configured and deployed for AWC is the question. This item signals that configuring these two checks as priority items would immediately demonstrate product value for AWC. A config-fix and deployment priority.
