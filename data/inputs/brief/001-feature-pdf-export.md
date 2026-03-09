# PDF Export with QA Overlay Annotations

Type: Feature
Status: In Linear
Clients: Syska Hennessy, GPD Group
Sources:
Created: 2026-03-09
LinearId: RON-120
LinearUrl: https://linear.app/thejewishastronaut/issue/RON-120/pdf-export-with-qa-overlay-annotations

## Description

Engineers need PDF export with QA overlay annotations intact for AHJ submissions. The current export strips all overlay markings — red/green pass-fail indicators, clash callouts, and compliance notes are lost entirely. AHJ submissions require these annotations to be visible on the exported document. Without this, engineers are manually re-annotating exported PDFs before submission, which defeats the purpose of the tool.

## Ron's Notes

Both Syska and GPD raised this independently. At Syska it's an AHJ submission workflow issue — their QA coordinators export drawings for permit submission and the overlays must be present. At GPD it's more about internal review handoffs. The underlying ask is the same: the export pipeline needs to composite the overlay layer onto the output document before rendering. This is table-stakes for any firm doing permit submissions through the product.
