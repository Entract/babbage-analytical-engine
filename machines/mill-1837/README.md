# A mill with one shared long pinion

This local trial joins the 1836 carriage to five or ten levels of number wheels. The long pinion S in the two trains is the same body. Its angle and its lift agree on every frame. The earlier two-S trial stays available for comparison. [Measurements and interpretation](../../reports/analytical-engine-transfer.md) · [Trials](../../readings/codex/one-s/first.md).

From the repository root with Node 22, run the following as a module.

```js
import {model} from './plan/sources/analytical-engine/carriage-1836/common.mjs';
import {framed} from './plan/sources/analytical-engine/transfer-1837/common.mjs';
import {build} from './artifacts/analytical-engine/mill-1837/machine.mjs';

const mill=build(model,framed(),{levels:8,record:false});
for(const {summary:s} of mill.multiply(473,23)) console.log(s.read,s.sets);
for(const {summary:s} of mill.takeAway(10000,1)) console.log(s.read,s.top);
```

- Supply digits or unsigned decimal strings. The first number shifted by the length of the multiplier less one must fit the registers. The last wheel wraps. For subtraction use the second reading row, including when clearing. A negative result appears as its complement. The third argument repeats the subtraction. The first operand and the subtrahend must each fit one register.
- The default gives five register levels and thirty carriage levels. Set `registers` between five and ten and `levels` between that and thirty. With recording, each frame gives both poses, the order, pass, stage and time block. The final frame of a pass includes its summary. The first pass clears. With `record:false` only summaries leave the generator. Exhaust it before starting another operation.
- Angles are clockwise degrees in plan, heights in inches. For the registers rotate by `placement.angle` then translate by `placement.origin`. Use `pieces` from layout.mjs for the register solids, plus the single S and Slift from `models.t`. The bridge translates with S and does not rotate. The carriage above the registers has S and P but no further L. The cap on L ends after the socket of the next storey.
- The worker accepts `{id,models:{tower,wheels,cage},a,b,op:'*'}` or `op:'-'` and optional count. The three inputs are the carriage model, the transfer model and its separate frame. Later requests reuse them. A pass has two tables, float32 angles and lifts at sixty rows per second, including both endpoints. Tower width is 18 × levels + 8, register width 94. Each stage lists pass, name, start second and end second. The 6 or 8 seconds are viewing times. See [the equality test](../../readings/codex/one-s/worker.mjs) for the full layout. The worker sends done after all passes or stop with the first obstruction. The user-facing page uses its own playback speed.
- The order strip, shaft drives, wedge locks, stop position, weight and spring rules, shaft ends, relief and registration choices belong to this trial. There is no card reader, table of multiples or working sign mechanism here. Read the report for the disagreement between drawings and limits of the contact checks.
