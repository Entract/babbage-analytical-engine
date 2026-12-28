# Evidence for the permanent engagement of L and S

[Report](../../../reports/analytical-engine-transfer.md) · [Machine and worker](../../../machines/multiply-1837/README.md) · [Predictions](predictions.md)

Run these from this folder. The JS trials use Node 22 and its standard modules. The solid check also needs Python, NumPy and Shapely 2. Bring the carriage model, the figure wheel model and its measured cage along with the two sets of readings. No site or network access is needed.

| Command | Record and test |
|---|---|
| `node probe.mjs` | [probe.json](probe.json) tests both limiting angles against the polygons at each of 23,040 positions. Runs the separate carriage in both directions, including giving off, and the original transfer engine with L leading. |
| `python -B room.py` | [room.json](room.json) first checks all cross-machine pairs over full travel, then runs [poses.mjs](poses.mjs) and intersects the actual working pairs with Shapely. Use `--rest` for the first part alone. |
| `node random.mjs 5` | [random-5.json](random-5.json) tests 500 multiplications and 500 subtraction sequences on five number levels and six carriage levels. |
| `node random.mjs 10` | [random-10.json](random-10.json) tests 500 of each on ten levels each. The extra transfer levels repeat the working rows. This checks the calculation, with no claim for a taller physical cage. |
| `node damage.mjs` | [damage.json](damage.json) lists the controls, stops, intervening readings, displacements from intact motion and distances. A failed stroke has no invented end reading. |
| `node edges.mjs` | [edges.json](edges.json) measures both ranges of play, including the rephased 3.79-inch pair, and tries long sequences and zeros. It also checks the readings in [room.json](room.json) at finer resolution. |
| `node worker.mjs` | [worker.json](worker.json) gives the measured timings, counts, stopped request and final readings. The test starts the module in a worker thread and compares the transferred tables with raw frames in the main thread. Timings vary. |
| `node legacy.mjs` | [legacy.json](legacy.json) records the digests of the original motion streams. The default check verifies these and compares the old transfer tests with the original four records without overwriting them. |
| `node ../carriage-1836/test.mjs` | The existing clearing, entry, addition, subtraction and repeat tests. |
| `node ../../../machines/transfer-1837/site/test.mjs` | The separate transfer worker, intact and damaged. |

Except for the legacy checks, the first eight commands replace their corresponding measurement record. Run `node legacy.mjs --before` only in the original work repository with its local Git history. It reads both engines at `eac917f3`, compares every value of the old and new poses and final diagnostics directly and recreates the reference digests. The ordinary test works without that history. A digest covers the sequence of iterator results including stops and distinguishes negative zero.

The random generators have separate fixed seeds. Both use a mix of one- to four-digit multipliers and widths chosen so the product fits. Their arithmetic is an oracle outside the machine. They check the carriage and all occupied and empty registers at every pass, check the return of the unshifted multiplicand, and subtract one to three times. Negative results are checked modulo the capacity. Use the saved seeds and widths to reproduce a whole batch. The record gives the inputs of any failed trial.

For tooth damage, S32 tooth 0 is centred near −5.625° at rest and the numbering increases clockwise. L tooth 0 is the first tooth at the recorded mounting phase. A cut follows its row around the shaft. On S32 this includes the encounter with the sector, and on the L head it includes the encounter with S28. The foot of L is a different row. In the angle traces `peakLSD` gives the separate peak deviations of L, S32 and D in degrees from the intact run, with zero-based sweep indices in `at`. The output digits can coincide even when the motion differs.
