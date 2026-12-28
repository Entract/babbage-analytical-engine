# Multiplication with the two sets of long pinions

The head of L drives the carriage's S through the fitted outlines on the two machines. S can drive it back. There is no prescribed speed ratio, clutch, added wheel or arithmetic in the contact. The arrangement of the axes, the fitted profiles and the orders are a reconstruction. The [report](../../reports/analytical-engine-transfer.md) separates these choices from the plates and gives the limits of the test.

## Run one operation

Use ES modules. This example runs from this folder with Node. The working models are the same inputs as the separate machines.

```js
import {readFileSync} from 'node:fs';
import {build} from './machine.mjs';

const read = path => JSON.parse(readFileSync(path));
const t = read('../../readings/claude/model.json');
const w = read('../transfer-1837/model.json');
w.cage = read('../transfer-1837/cage.json');
const c = build(t, w, {levels: 8, record: false});
for (const {summary: s} of c.multiply(473, 23)) {
  console.log(s.pass, s.read, s.sets, s.carried);
}
```

The carriage is cleared first. After that it reads 4730, 9460, 9933, 10406 and 10879. The second register ends on 473.

- Each call starts a separate calculation. Within it every part starts a pass where it finished the last one. Drain one generator before starting the next.
- `multiply(a,b)` starts with a placed high enough for the leftmost digit of b. The order reader counts passes, highest digit first. J gives on each pass. The last pass for a column also steps down, except at units. An internal zero gets a transfer with P down. If b is zero, only the clearing stroke is needed.
- `takeAway(a,b,count=1)` clears to the subtractive zero. The first transfer through J enters a from register 3 into register 4 without carrying. Thereafter G gives b alternately from registers 1 and 2, once per subtraction. The answer is read modulo the carriage capacity. The simulation has no sign display.
- Use unsigned digit strings or exact nonnegative integers. The normal five number levels allow a five-digit source including its initial shift, e.g. 473 × 23. Both operands in a subtraction must fit individually. The carriage has `levels` storeys, default 30, at least the number of transfer levels. A result can run past the top. `start` sets the initial carriage from the adding marks before clearing. The optional `registers` is the number of **vertical levels** of each of the four sets, 5 to 10 for tests. The drawn cage and the worker have five. The top cap has only a foot. There is no sixth head touching S.
- `record` defaults to true. Each frame has `pass`, `order`, `stage`, `unitBlock`, `tower`, `wheels`. Use the outer stage as the shared clock. Within each pose, shafts and storeys have the same layout as in their separate engines. The last frame of every pass carries `summary`. With recording off only those summaries are yielded.
- In the summary, `read` and the four `sets` are zero-padded strings, most significant digit first. Vectors are in the opposite order, units at index 0. `L` is the signed travel led from the transfer side, including centring. `back` is the travel forced by the carriage. `net` adds these angles. `carried` lists the zero-based **receiving** storeys whose S moved during the sector stroke, including borrows. It can include levels above the transfer frame.
- For tests only, use `distance`, `bearing`, `back` (mounting angle on the wheel sheet), or `damage` as in [the damage trials](../../readings/codex/multiply-1837/damage.mjs). Both shafts stay at the drawn angles in their own local frames at rest. `c.placement` gives the turn in clockwise degrees and the origin of the wheel sheet on the carriage sheet in inches. Apply the rotation first. The plan is y down, height positive up.

## Stream to a page

Keep the sibling module directories together. Start a module worker at `worker.mjs` and supply the parsed data with its first request. No model is downloaded by the worker.

```js
const worker = new Worker(new URL('./worker.mjs', import.meta.url), {type: 'module'});
worker.onmessage = ({data: p}) => {
  if (p.type === 'pass') console.log(p.id, p.pass, p.read, p.n, p.seconds);
  if (p.type === 'stop') console.warn(p.id, p.pass, p.message);
};
worker.postMessage({id: 1, models: {tower: t, wheels: w, cage: w.cage},
                    a: '473', b: '23', op: '*'});
// A later request can reuse the parsed data and the cached flanks.
worker.postMessage({id: 2, a: '10000', b: '1', op: '-', count: 1});
```

The worker handles requests in order. Match replies to the request id. An exception gives one `stop` with the first unfinished pass and a message. The last complete table remains usable. A normal run ends in `{id, type:'done', passes}`, including pass 0 for clearing. Each complete pass transfers both buffers immediately.

| Member of a pass | Meaning |
|---|---|
| `id, type, pass, order` | `type` is `pass`. Orders have `op` equal to clear, enter, +, - or idle. `from` and `to` are one-based sets. `down` marks a step. |
| `tower, wheels` | Each has `data` (row-major Float32Array), `wide` (values per row) and the same `n`. The two existing stage layouts use 548 and 94 floats respectively with 30 storeys. |
| `n, seconds, stages` | One clock, 60 frames per second. Each stage is [pass, name, local start seconds, local end seconds]. The first and last rows are included. Keep just one copy of a shared endpoint if concatenating. |
| `read, sets, L, back, net, carried` | The summary above. The first packet also has `placement`. |
| `steps, indices, ms, setupMs` | Raw pose count, the index of the actual pose used by each row, and computation times in milliseconds. First-pass time includes setup. |

Each pair in a row is angle then lift. The tower repeats D, both pins, W, E, N, M, S and P, then has four common shafts E, G, K and D. The wheels repeat the four figure sets, G, J, S and L, then have the arm shaft, c, pegs, wedge (outward travel), the G and J shafts and the upper foot. The `passes(t,w,request)` export gives the same packets without message transport.
