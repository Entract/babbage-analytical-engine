# Keeping a table of multiples

Try the first two multiplications in the elimination of two unknowns in [L/001](../../readings/codex/programs/L-001.json). The tests include a table swept to zero after the first operation and a table that receives no carries.

```
node readings/codex/table/test.mjs
```

[Read the evidence and predictions](../../readings/codex/table/reading.md) and [inspect the readings](../../readings/codex/table/results.json). Add `--save` to replace the readings.

`makeTable(model,framed(),237)` accepts the same source models as [the mill](../mill-1837/README.md). Two options are `levels` from 2 to 10 and `count` from 1 to 9. Use enough levels for the combined lengths of the two operands. The default is five levels and all nine multiples. Call `multiply(12)`, then `multiply(23)` on the same table. Each returns a decimal string in `result`, with leading zeros, and the successive readings in `passes`. Inspect the active rows with `snapshot()`, the others with `unused()`, and the two source rows and calculating carriage with `source()`. Calling `destroy()` sweeps both sets of wheels on every axis. No replacement factor is supplied when a table is empty.

The experiment assembles separate copies of the early mill. Each table uses two rows. All the wheel travel inside a train comes from the same contacts as the mill, including the return of a carry to S. In making a table the program gives each engaged S the change in angle of the source S each step. The short pinion engages the receiving row alone. The movement ceases for one more table after each stroke. On the last stroke the source gives through J with no receiving row. When a multiple is selected its S in turn gives motion to a cleared carriage.

The [selector](../selector/README.md) now models insertion and release of the units wire at each digit step. Repeating a digit preserves the wire position. Try `multiply(222,{trace:true})` to see which lifter rises. The placement and timing of the physical linkage remain open. Equal travel at the connections, the handling of the store and the order of strokes are our test arrangements. The trains have no measured positions relative to each other. Each read transfers to a spare row. The others transfer too to keep them in step. Then all step up for the next place. At the end they step down again to undo those shifts. No significant figure may go over the top. This avoids inventing the top return, spiral gearing and a double-length product. It costs extra strokes and carries immediately. It cannot give the time for a Plan 16 multiplication.
