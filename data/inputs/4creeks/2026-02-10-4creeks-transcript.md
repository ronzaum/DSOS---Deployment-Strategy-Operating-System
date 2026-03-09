# 4Creeks — Discovery Call Transcript
**Date:** 2026-02-10
**Attendees:** Marcus Webb (Director of Engineering, 4Creeks), Priya Nair (QA Lead, 4Creeks)
**Type:** Discovery Call Transcript

---

**Ron:** Tell me about your current QA process for water resource submittals.

**Marcus:** We have a checklist that Priya manages in Excel. It's per-project, she updates it manually before we submit to the county. Takes about half a day per major submittal package.

**Priya:** Sometimes longer. The county requirements vary — Marin County has different detention basin standards than Santa Clara. We maintain separate checklist tabs per county.

**Ron:** How many counties are you typically submitting to at once?

**Marcus:** Eight to ten active at any time. It's our biggest operational drag.

**Ron:** What formats are the drawings in?

**Marcus:** Civil 3D for most stormwater and grading. Some hydrology calcs come in as PDFs from our subconsultants. The county actually wants DWF submittals for some jurisdictions — we generate those from C3D.

**Priya:** We've also been asked to do field inspections where we mark up printed drawings. If the tool could produce a tablet-friendly output we could use it in the field, that would be huge.

**Ron:** What's the biggest risk in your current process?

**Marcus:** Missing a county-specific note requirement on a sheet. We had one submittal rejected last year — cost us three weeks and a client relationship. That's what we're trying to prevent.

**Priya:** And the symbol standards. We have county-specific symbol libraries in C3D. If the tool doesn't understand those, the false positives will make it useless.

**Ron:** Understood. Custom symbol library configuration is something we can support. Connectivity in the field?

**Marcus:** Spotty at best. Some of our inspection sites are remote. We'd need an offline-capable output — a PDF that works without a connection.
