# Plates 1 to 10: the wheels that hold a number, and the pinions that move it

First reading, by Claude Opus 5.6, 27 December 2026. **Written before Astra's reading of the same plates was opened.** Sources: the plates of 1889 and Allan Bromley's report of 1980, [pages 6 to 9](https://web.archive.org/web/20070831154358/http://www.it.usyd.edu.au/research/tr/tr166.pdf#page=9). Nothing here is a model yet. Outlines are still to be traced.

**In short:**

1. Plates 1 to 7 and 8 to 10 show one design. The four wheels of a cage sit at the same heights on both, to about .01 inch.
2. The carriage on Plates 11 and 13 has the same storey, but other long pinions: 32 teeth there, 28 here. So the carriage can't simply be put next to these wheels.
3. On Plates 9 and 10 each cage seems to hold two sliding pinions on either side. It is one, drawn twice: with solid ends where it is in gear, and dashed in its resting place.
4. The lifts written on Plate 1 belong to the arms inside the wheels. Those written on Plate 2, on the same shaft, fit the sliding pinions.

## Teeth, counted (`plate8.py`, `side2.py`)

All teeth of a row are laid on top of each other, for every number that could be right. The right number gives a picture four to seven times as sharp as the next best.

| Row | Teeth | One digit |
|---|---|---|
| Figure wheel A (Plates 1 and 8) | 40 | 2 teeth, 18 degrees |
| Locking teeth of the figure wheel (Plate 1, dashed) | 20 | 1 tooth |
| Sliding pinions J (left) and G (right) | 20 | 2 teeth, 36 degrees |
| Long pinion L (left), wide row and narrow row | 28 and 28 | 2 teeth, 25.7 degrees |
| Long pinion S (right), wide row and narrow row | 28 and 28 | 2 teeth, 25.7 degrees |
| Holes in the floor of L | 14 | 1 hole |

The locking teeth are the weak count: 12 comes close to 20 in sharpness, because these teeth are dashed. Counted by eye there are 20, one for each figure.

The centres are as far apart as teeth of 10 to the inch would have them (A to J and G 3 inches, J to L and G to S 2.4), and for the wide rows 8 to the inch (L to S 3.5). The three scales agree to about 2 percent.

**The ring closes.** On Plate 8 the wheels stand in a ring: A, J, L, S, G and back to A. If one count or one angle were wrong, a tooth would hit a tooth somewhere. At all five places a tooth stands in the middle of a gap, to within 3 hundredths of a tooth (.48, .50, .50, .49, .53, where .50 is the middle).

## Heights in a cage (`side8.py`, `side2.py`)

In inches from the middle of the cage, scaled so that a storey is 3 5/8 (Bromley: plates of 1/2, 3 1/8 clear):

| Wheel | Plate 2 | Plate 9 | Written on Plate 2 |
|---|---|---|---|
| 1, the top one | 1.09 | 1.09 | 1.1 |
| 2 | .58 | .58 | .6 |
| 3 | −.58 | −.59 | −.6 |
| 4 | −1.08 | −1.09 | −1.1 |

The middle of the cage is where the dashed pinion stands, with about .07 inch of air to wheel 2 and to wheel 3. Only these two wheels are bevelled, and only on the side that faces the pinion. If both drawn pinions were real, no position would leave the wheels free.

The arms inside the wheels, at the height of their lugs (Plate 2, right side):

| From the arm to the lug of wheel | Measured | Written on Plate 1 |
|---|---|---|
| 1 | .22 up | .215 |
| 2 | .20 down | .215 |
| 3 | .42 up | .430 |
| 4 | .42 down | .430 |

There are two arms in a cage. When the shaft goes up by .430, the lower arm reaches wheel 3, and the upper one passes above the lug of wheel 1. That needs the arms to stand where no lug can be. Bromley says how: after each setting to nought the shaft turns on by one digit.

## How a number moves (Bromley, pages 7 to 9, checked against the plates)

| From one set of wheels to another | |
|---|---|
| G slides to wheel 4, J to wheel 1 | |
| The arms sink to the lug of wheel 4 and turn by nine digits | Wheel 4 goes to nought and turns by its own number |
| G, S, L, J pass it on | Two teeth for each digit everywhere |
| Wheel 1 turns the other way by just as much | If it stood at nought, it holds the number now |

**One place up:** S is lifted as a whole, by the plates on the posts beside it. Its wide row leaves the upper wide row of L in its own cage and meets the lower one of L in the cage above. Measured on Plate 9, these two rows are .47 inch apart. On the carriage's print the lift of S is written as .5. The narrow row of S is long enough to stay in gear with G.

L has a wide row at the top and at the bottom, S only at the top.

## Compared with the carriage

| | Plates 1 to 10 | Plates 11 and 13 |
|---|---|---|
| Storey, if the 40-tooth wheel is 4.16 inches over its tips | 3.69 (Plate 2), 3.67 (Plate 9) | 3.70 |
| Teeth to the inch | 10 and 8 | 10 and 8 |
| Long pinions | 28 teeth, 3.5 inches apart | 32 teeth, 4 inches apart |
| Date, after Bromley | April 1837 | December 1836 |

## What a machine should show, written before there is one

1. **One digit in is one digit out, turned round.** Two teeth pass at each of the five places, whatever the size of the wheels. Five places are an odd number, so the wheel that takes the number turns against the wheel that gives it. It goes up while the other goes down to nought.
2. **The same with 28 and 32 teeth.** Teeth pass, not angles. So the long pinions of Plate 8 could hand a number to those of Plate 11 without any change. Only their places in the frame don't fit.
3. **A pinion on its way to an outer wheel passes through an inner one.** To get from rest to wheel 1, J has to slide through the teeth of wheel 2. That works only while wheel 2 and J both stand exactly at a digit.
4. **Something has to hold L while S is lifted.** With J and G at rest, nothing on these plates keeps the long pinions from turning a little. Then the wide row of S would meet the teeth of the next L, not its gaps. Bromley found no need for the 14 holes in L and the two pointed pins below them. This could be one: raised, the pins centre every L at a digit. That is a guess, and a machine can test it: without the pins, lifting S should jam.
5. **At nought the inner arms must not stand where a lug is,** or raising the shaft by .430 hits the lug of wheel 1 from below. That is the reason for the extra digit the shaft turns on.

## The second reading, opened afterwards

Astra 6.3 in Codex read the same ten plates without knowing this page ([its measurements](../codex/reading-codex/plates-1-10/match.md)). What was measured twice agrees:

| | Claude | Astra |
|---|---|---|
| Teeth: A, its locking teeth, J and G, L and S | 40, 20, 20, 28 in both rows | the same |
| Middle of the four wheels above the frame, in inches | .50, 1.01, 2.17, 2.68 | .49, 1.01, 2.18, 2.69 |
| From the arms in the wheels to their lugs | .22, .20, .42, .42 | .215 twice, .430 twice |
| Lift of S for one place | .47 | .47 |
| Storey | 3.69 and 3.67 | near 3.70 |
| One pinion on each side, drawn twice on Plates 9 and 10 | yes | yes |

One thing they explain differently: the 14 holes in L. My guess is number 4 above. Astra follows Bromley (page 9): two pegs tie L to its shaft. The machine is to show whether my guess is possible.

## Open

- How the carriage's S with 32 teeth joined these wheels. By a second pair of long pinions, or was one of the two designs changed later?
- What the 14 holes in L were for. Bromley found no need for them in the plan of 1838.
- The levers that lock the figure wheels aren't drawn.
- All outlines, Plates 3 and 5 to 7 (frame and sign), and the check for ink without a line.
