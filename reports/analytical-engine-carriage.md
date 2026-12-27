# The carriage of 1836

The carriage clears its wheels, takes in a number and adds or subtracts by contact. All 1,000 six-digit trials gave the right reading. Only one of the two slanted arms brings the spring into its notch. The other gets the prong under the lug, but its hold under vibration is unknown. I chose the starting angle of the clearing shaft, approximated the action of a drawn bevel and used .3 inch as the point where the weight takes over.

## The two arms

| Push | Predicted | First t | Opposite t |
|---|---:|---:|---:|
| Touch / within .02° of full push | 3.1° / 12.2° | 3.113° / 12.07° | 3.411° / 13.40° |
| Lever / warning | −4.1° / 11.2° | −4.109° / 11.518° | −4.539° / 12.763° |
| Margin at the left lip, 12.053° | −.85° | **−.535°** | **+.710°** |

With spring flex the margins are −.648° and +.609°. The first miss amounts to one pixel. At lift the warning stands at 11.517° or 16.818°. [Prong k reaches in both cases](../machines/pictures/carriage1836-arm.png), even without spring pull.

In 1000000 − 1 the units moved first. W0–5 rose together at subtraction step 548. One stroke of G turned all six receiving wheels to give 0999999. Play delayed the highest by one or five steps. All 28 wire removals matched predictions. Only an aligned wire missing at 1–5 interrupted the chain above it. Removing k or the active t gave 1000009. Half a turn round, the other t was active.

## Clearing and giving off

K finishes both zeroes. With u tried alone at the drawn angle, the lower lugs stop 1.546° or 1.270° short. K reduces this to .446° or .437°. At 0° an arm can clip an upper lug on descent. I parked u at −.5°, inside the common free interval −1.179° to −.491° at the lock limits. The strokes remain 162° and 18°. The bevel under D guides P back into gear over .080 inch. See `changes.json`.

With P raised, all ten digits transferred on both rows. S lost 1.08–1.13° overall on nonzero digits, exceeding my one-degree prediction. For 9 it turned 201.371° against 202.5° nominal.

## Forty storeys

With .003 inch missing at each end, W39 lost .234 and rose .330 inch, as predicted. This supports Bromley's quarter-inch estimate. W38 lifts the last sector after 38 losses. [Measured loss limits per loose pin](../machines/pictures/carriage1836-pins.png) matched .001684, .006947 and .012211 inch at thresholds .5, .3 and .1. The first held 11 sectors and the others all 39. At .3 the limit per end is .003474 inch.

## Tests against predictions in commit `601ad24`

| Trial | Expected and achieved | u at 0° | D square underneath |
|---|---:|---:|---:|
| 50 random starts, both rows | 100/100 | 54 | 100 |
| Sums / differences, 250 negative | 500 / 500 | 254 / 233 | 0 / 0 |
| Middle digit, no borrow / direct / through two places | 100 / 100 / 100 | 74 / 70 / 58 | 0 / 0 / 0 |
| One machine cleared each time, 103 sums and 97 differences | 200/200 | stopped on 9 | stopped on 1 |

No first entry set a warning. The top pin rose .564 inch for 3 − 5 (999998) and 999999 + 1, staying down for 5 − 3 and 999998 + 1. As predicted, 27 + 3 shows 000030 and 111141. Subtracting 1 without clearing gives 000039 and 111140.

Python accounted for 57,129 movements in three complete cycles and detected six planted faults in each. All 11,254 poses including Dshaft passed the .02-inch interference check with opening springs and the carry study’s arm relief.

Use `machines/carriage-1836/machine.mjs`, plus `giveOff(row)` and `diagnostics.top`. Start at the repository root with Node 22 and Python.

```powershell
Set-Location readings/codex/carriage-1836
node bench.mjs
node test.mjs zero plain borrow through take add
node test.mjs chain
node test.mjs --controls
node forty.mjs
python -B causes.py
python -B check.py
python -B figures.py
```
