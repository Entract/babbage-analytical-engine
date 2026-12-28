# Selecting and correcting a multiple

[What Babbage wrote](../../readings/codex/selector/reading.md) · [Results and controls](../../readings/codex/selector/results.json) · [The earlier division](../division-1837/README.md)

From the repository root, use a current Node.js version. The first command checks just the logic. The second runs the assembled trials, too.

```sh
node readings/codex/selector/test.mjs --logic
node readings/codex/selector/test.mjs
```

The test reads the archived results and checks them. Use `--save` to replace that record. To try other numbers, run this in a module at the root.

```js
import {model} from './plan/sources/analytical-engine/carriage-1836/common.mjs';
import {framed} from './plan/sources/analytical-engine/transfer-1837/common.mjs';
import {divideSelected} from './artifacts/analytical-engine/selector/trial.mjs';

const result=divideSelected(model,framed(),515516,129);
console.table(result.passes.map(p=>({station:p.station,wire:p.runUp,
  digit:p.count.quotient,remainder:p.remainder})));
console.log(result.quotient,result.remainder);
```

### How the trial works

For 515,516 divided by 129, align 129,000 and give the table one spare place at the top. Only the leading pair of places on each train reaches the selector. The nine pairs begin 01, 02, 03, 05, 06, 07, 09, 10, 11. The dividend starts at 05. Four lifters begin to act. Each displaces the interrupted wire of its lower neighbour. Only the fourth completes its lift.

The fourth train gives 516,000 to the subtracting carriage. Its last wire rises. The receiving counter backs up from four to three and the table gets one count back. The carriage changes scale through a spare row and takes 129,000 from the first train in the opposite direction. It now reads 128,516. The receiver returns its three steps to the fourth counter while giving three to the quotient. A lost contact here could leave the quotient right and the next use of the table wrong.

The table moves down a place. Repeat with the next aligned pair and retain the other multiples. The four quotient digits are 3, 9, 9, 6 and the final remainder is 32. Each pass records the comparison, both stages of the lift, the wire height, any return across zero and the counter positions. In the compact sequence records the five fields in a stroke are the place, selected multiple, run-up flag, registered digit and remainder.

### Why the correction is enough in this test

The alignment leaves one extra place before the divisor. If the divisor is 129, the lower two places are hidden. The true answer fits one digit because the current dividend is below ten divisors. Discarding lower places can make an excessive multiple appear equal to the dividend. The excess must be smaller than 100, the width of one interval. Since the divisor is at least 100, the next lower multiple must fit. The same argument applies when the width is any power of ten and the divisor begins in that place. This depends on alignment, an unsigned number and an intact table.

### What decides each movement

- **Wheel contact.** The earlier mill makes the nine multiples, passes the selected number, subtracts it, signals an overrun above the highest wheel, changes scale, restores one divisor and shifts the table. The program still imposes equal travel between separate trains while they communicate.
- **Discrete reconstruction.** The selector reads the aligned pair from each train. The program models individual digit steps, wire insertion, passage through zero, suppression by a neighbour and the count through a reversible connection. It supplies the common lift and the connection to the surviving station. The route from the top wire to that connection is assumed. The counter resets within the logical trace. Its time relative to the carriage’s restoring stroke has not been measured.
- **External control.** The input alignment, order, spare train and assembly of quotient digits are supplied. The divisor may have up to nine significant decimal places, likewise the dividend. Inputs are unsigned, whole and exact. A zero divisor is rejected. No coordinates of the selector, axial clearances, turns per answer or running time in metal are implied.

Multiplication uses only the fixed lifter. A wheel that reaches zero stays connected until it leaves zero. There is no selection for a zero digit. See [the table trial](../table-1837/README.md). Removing that persistence breaks 473 × 222. Keeping the movable lifters active instead can attempt to connect more than one axis.

### Results

All 10,000 four-digit sequences and all 4,995,000 single-place choices for divisors 1–999 passed their logic checks. Of those choices, 398,835 needed correction. The full model was run on 47 single-place examples (15 corrections), 16 whole divisions and six traced products. It also passed the 240 products in the earlier table test. The logic counts and contact counts measure different things.

The pair 47 and 50 against 12 was also tried with a deliberately forced selection of four. Ordinarily 47 selects three. A disconnected third wire admitted two lifters in the 515 trial. Without the correction the count stayed at four. Leaving the table counter disconnected during reversal left it at three after reset. Disabling the loop linking the two high places lost the ninth selection for 1,000 divided by 109.

At lift increment 0.02 the sequence 999, 1,000, 1,089 against 109 exceeded the existing 0.25° limit on D at peg insertion in the third trial. The observed increment was 0.2623°. The division table now uses 0.005, as do the earlier division feed and spare row. The same sequence at 0.0025 gave the same three answers. This checks resolution for that failure only. The guard has not been widened.
