# Clash Detection False Positives on MEP Penetrations

Type: Bug
Status: In Linear
Clients: Syska Hennessy, 4Creeks
Sources:
Created: 2026-03-09
LinearId: RON-121
LinearUrl: https://linear.app/thejewishastronaut/issue/RON-121/clash-detection-false-positives-on-mep-penetrations

## Description

Clash detection misidentifies MEP service penetrations through structural members as unresolved clashes, producing false positives on approximately 15% of penetrations. Penetrations through structural members are an expected and compliant condition when properly sleeved and fire-rated — the model is incorrectly flagging them as non-compliant clashes. Engineers are spending significant time manually clearing these false positives on every run.

## Ron's Notes

This one is a trust issue more than a workflow issue. If engineers can't rely on the output, they stop trusting the tool entirely — false positives are corrosive. Syska raised this first and 4Creeks confirmed they see it in their steel-framed projects. The CV model likely needs a penetration sleeve classification to distinguish designed penetrations from actual clashes. Worth a focused bug-bash before either client's next major QA cycle.
