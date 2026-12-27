# Four registers in five storeys
The code reads [model.json](model.json) from [the measured plates](../../readings/codex/reading-codex/plates-1-10/). [Adjustments](changes.json) are explicit.
Import `build` from machine.mjs and supply the parsed model and four arrays of figures, units first.
Iterate each generator to completion. The [report](../../reports/analytical-engine-transfer.md) gives the interface and limitations.
The renderer can use `pieces(model, 5)`, `section(model, piece, localZ)` and `place(model, piece, pose)` from pieces.mjs.
The extra end of L is an assumption. With `cap:false` the top S can jam on return.
From the repository root run `node readings/codex/transfer-1837/test.mjs page`.
The simulation modules have no dependencies outside this folder and perform no file or network access.
For the [framed assembly](cage.json) pass `{...model, cage}` to build, pieces, section and place. Include the two shoulder heights.
The frame is cut where its outline is unknown. The pegs lift half an inch in this version. The report explains why.
