# Anticipating carry
These files use the measured profiles from Plates 11 to 13.
The common model is `readings/claude/model.json`.
From the repository root with Node 22 run `node readings/codex/carry-1836/test.mjs plain incoming through hard`.
Import `build` from machine.mjs and supply the parsed model. No browser storage is needed.
The contact solver works on shaft and wheel positions. [Changes](changes.json) lists adjustments.
See the [report](../../reports/analytical-engine-carry.md) for the controls and limitations.
