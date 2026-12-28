# A first division

The mill tries one place at a time. For 100 divided by 33 it first tries 330, puts it back and records a zero. At the units place the carriage goes from 100 to 67, 34, 1 and then 99968. At the fourth subtraction the wire rises above the last wheel. That is the signal to stop. After a change of scale, adding 33 gives 00001 and sends a carry out of the top. Only three of the four subtractions count.

```js
import {model} from './plan/sources/analytical-engine/carriage-1836/common.mjs';
import {framed} from './plan/sources/analytical-engine/transfer-1837/common.mjs';
import {divide} from './artifacts/analytical-engine/division-1837/division.mjs';

const trial=divide(model,framed(),10879,23,{trace:true});
console.log(trial.quotient,trial.remainder);
console.table(trial.events);
```

Use whole unsigned numbers or digit strings. Give the larger input enough places, from two to ten, using `levels`. Five is the default. Leading zeros are dropped when lining up the first trial. The order program counts a failed subtraction as a trial. A nine can therefore take ten trials. By default twelve trials without a signal stop the mill for inspection. The limit can be set between 10 and 100. A stop returns no quotient or remainder. A divisor of zero gets no special branch.

## How to repeat the checks

From the repository root use Node 22. With the optional `--save` the tests also write the readings. The four groups are disjoint. Total reads the saved groups.

```
node readings/codex/division/test.mjs examples --save
node readings/codex/division/test.mjs 0 --save
node readings/codex/division/test.mjs 1 --save
node readings/codex/division/test.mjs 2 --save
node readings/codex/division/test.mjs 3 --save
node readings/codex/division/test.mjs total --save
node readings/codex/division/pause.mjs --save
```

[The readings](../../readings/codex/division/examples.json) include a missed pause and a disconnected wire. [The test](../../readings/codex/division/test.mjs) checks the remainder and the quotient against independent integer arithmetic. It also checks the carriage after each event, the wire on each carry stroke and the divisor at each place.

## What intervenes

![Changing from the subtracting marks to the adding marks](../pictures/division.png)

The [separate test of the pause](../../readings/codex/division/pause.json) puts all ten possible digits on adjacent wheels. It checks the contacting rows of teeth in the spare train during selection, travel and withdrawal. On the carriage it checks S against P and P against D while their working faces overlap in height. It also checks the reading before giving off, on the spare row, and after entry on the opposite scale. The wire heights and both readings in the diagram come from the saved examples. Regenerate it with `python -B readings/codex/division/figure.py` after saving the examples.

The first operand goes from row 3 through J. The divisor moves between rows 1 and 2, giving through G to take away and J to put back. The program orders a shift for each decimal place. The number wheels do the shifting. The arm and the carriage have two different zeros. To change scales the carriage gives its whole reading through S and a second train's J to a spare row. The arm clears the other zero lugs. The spare row gives the reading back through J on entry and ends empty. This also happens after each add-back except the last. The change costs three separate actions. No value is decoded to set the spare wheels.

The movement inside each train uses [the mill contacts](../mill-1837/README.md). Engagement between separate trains copies incremental travel from one pinion to another as in [the table trial](../table-1837/README.md). The contact search when the arm gives off has a known direction. The final wedge still searches both ways. Vertical steps on the spare and input trains are at most 0.005 inch. The order program supplies the alignment by length, the intervening connections, the pauses, detection of the top wire, the count and the emergency stop. There is no physical quotient register, sign mechanism, full selector, drive to the barrels or proof that the extra train fits in Plan 16.

This deliberately slow method uses repeated subtraction. The quotient apparatus on [A/051](https://collection.sciencemuseumgroup.org.uk/documents/aa110000185) is for selecting a multiple and correcting it. [Read the source comparison](../../readings/codex/division/reading.md).
