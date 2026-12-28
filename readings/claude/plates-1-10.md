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

## A number can be given several times (`passes.mjs`)

Giving a number brings its wheels to nought, and a multiplication has to add the same number again and again. The wheels can do that as they are. One set gives, another one takes, and in the next pass the number goes back. In every pass the long wheels L turn by its digits, always the same way round. At the first pass for each further digit of the multiplier, S is raised, and the number moves up by one place on its way.

| Trial, 27 December 2026 | Result |
|---|---|
| `passes.mjs many 1200 1`: multipliers of one to three digits, five storeys, 11,349 passes in all | The turns of L made the product in 1,200 of 1,200, and the number still stood on the wheels, moved up by as many places as the multiplier has digits after the first |
| `passes.mjs once 473 3`: nobody takes the number, the arms only bring its wheels to nought | 473 could be given once, and nothing after that |

The program added up what L had turned, with ordinary sums. No carriage is joined. A nought in the multiplier takes one pass that only moves the number up, and a carriage would have to stand aside for it.

**Babbage did exactly this.** We found it in Bromley only after the trial, and had first called it ours. In the plan of November 1837 (Plan 16, notation BAB.[F]74/2) a multiplication begins with a table, from one to nine times the number Q, made by adding Q again and again ([TR 167, printed page 12](https://web.archive.org/web/20070831160050/http://www.it.usyd.edu.au/research/tr/tr167.pdf#page=15)):

> In turn 5 (d) Q is given off from "A.1 to "A.2 and via the central wheels to T<2> through T<9> and to F, being in all cases added to the quantity Q already there.

"A.1 and "A.2 are two sets of number wheels on one axis, T the wheels of the table, F a carriage. In the next turn Q goes back, and "this process is repeated with Q being transferred backwards and forwards" between the two sets ([page 13](https://web.archive.org/web/20070831160050/http://www.it.usyd.edu.au/research/tr/tr167.pdf#page=16)). So one turn keeps the number and adds it. In the last turn it is no longer needed, "and both sets of figure wheels are left at zero".

**He did it for moving a number up, too.** A number that is to be stepped needs two sets of wheels: one goes to nought while its digits are added to the other set in the next cage, "then the roles of the two sets of figure wheels must be reversed for the next stepping" ([printed page 17](https://web.archive.org/web/20070831154358/http://www.it.usyd.edu.au/research/tr/tr166.pdf#page=20)). In Plan 16 of November 1837 each multiple "is given off alternately from one set to the other and back again" ([page 18](https://web.archive.org/web/20070831154358/http://www.it.usyd.edu.au/research/tr/tr166.pdf#page=21)). And his earliest designs multiplied as our trial does, by adding again and again and then stepping (page 17).

In that plan the carriage got its numbers "via the long pinions L rather than with S" ([page 15](https://web.archive.org/web/20070831154358/http://www.it.usyd.edu.au/research/tr/tr166.pdf#page=18)). On the sheet of December 1836, which our carriage is made from, it still was S.

What is ours in the trial: that it's done with the wheels of April 1837 on Plates 1 to 10, and that L does the telling. In the table making of Plan 16 the number reaches the other wheels by way of the central wheels. How his earliest designs kept it between two additions, the pages we have read don't say.

Page 17 also names a use for four sets in each cage: to step a product together with the carries that wait on wheels of their own. Plates 1 to 10 have four sets. Whether that is what they were for, nobody says.

## The first multiplication, at first with a rule instead of the joint (`tied.mjs`)

This trial came first, on the evening of 27 December. Two hours later the rule was no longer needed: see the next section.

The number wheels keep the number, and the carriage adds and carries, each with its own shapes and by contact. Between them stands a rule of ours: S of the carriage turns by -28/32 of what the long wheel L beside it turns, as if the 28 teeth of L drove the 32 of S. It lets go before the carriage carries. There is no pair of wheels, no bearing and no way in and out of gear.

| Trial, 27 December 2026 | Result |
|---|---|
| `tied.mjs say 473 23` | After its five passes the carriage reads 4,730, then 9,460, 9,933, 10,406 and 10,879. The number wheels still hold 473 |
| `tied.mjs many`, 18 seeds, multipliers of one to three digits, on five, eight and ten storeys | 413 of 413 right in 3,858 passes: the sum on the carriage, the number on its wheels, the other set at nought ([results](tied.json)) |
| `tied.mjs loose`, three multiplications: S loses some degrees in every pass | Up to 8 of the 22.5 degrees of a digit, the lock of the carriage puts the wheels right again. From 9 on the trial stops, because a wheel would have to jump |

**Which way round.** Codex pointed out that a direct pair of wheels would turn S the wrong way: with G giving, the carriage would take away instead of adding (step T, in `reports/analytical-engine-transfer.md`). But J can give just as well, and then everything turns the other way round. One place down J gives anyway. So the multiplier is taken from its highest digit downwards. The number starts high and steps down in the last pass for each digit, and L tells it at the height it comes from. No wheel for reversing is needed, and no extra pass except for a nought.

**What is ours:** the rule, the order of the passes, and that these two designs stand together at all, the wheels of April 1837 and the carriage of December 1836. The program gives the orders that cards and barrels would have given. Whether Babbage's earliest designs began with the highest or the lowest digit, we don't know yet. The plan of November 1837 began with the lowest.

## No joint was missing (`joint.py`, `joined.mjs`)

**The wheels that Babbage drew drive each other.** On Plate 8 the long wheel L has a broad row of 28 teeth at the top of each storey, and with it drives the broad row of the S beside it. The S of the carriage, on Plates 11 and 13, has a broad row too, with 32 teeth, at the same height to within about .03 inch. Put next to each other, the L of the one sheet drives the S of the other. No wheel had to be added, changed or turned on its shaft.

We had looked for a pair of wheels that goes in and out of gear, because the carriage turns S when it carries. That was the mistake. The two can stay in gear all the time. When a number is given, L pushes S. When the carriage carries, S pushes L back, and L can turn then: its pegs are out, and neither pinion touches it.

| Trial, 27 December 2026 | Result |
|---|---|
| `joint.py teeth`: both traced outlines, 3.81 inches between the axes | S is free at every position of L, with .27 to .34 degrees of play |
| `joined.mjs say 473 23` | 4,730, then 9,460, 9,933, 10,406 and 10,879 on the carriage. The number wheels still hold 473 |
| `joined.mjs many` and `noughts`, 3.81 inches, five to ten storeys, four positions of the teeth | 748 of 748 right in 7,233 passes: the product on the carriage, the number on its wheels, the other set at nought ([results](joined.json)) |
| `joined.mjs lesses`: the number is taken away one to five times. G gives instead of J | 385 of 385 right |
| Nearer and farther apart: 3.79 to 3.88 inches | 1,080 of 1,080 multiplications right, those at 3.81 among them, and all the subtractions |
| Too far apart: 3.90, 3.94, 3.97 inches | 140 of 145. The five that stopped all had a nought in the middle of the multiplier. P stays down in that pass, S turns with too much play, and afterwards P doesn’t find its gap. At 3.98 inches nearly all stop |
| `joined.mjs see`, `joint.py over`: both outlines laid over each other at 8,081 recorded positions of a run | The largest overlap is .000011 square inch |
| `joint.py stand 3.81`: is there room for everything else? Whatever turns takes its whole circle, whatever rises its whole stroke | 960 ways to put the two machines together with all teeth as drawn. In 233 of them nothing else touches. In the roomiest, everything apart from L and S themselves stays .79 inch clear |

**The distance.** Eight teeth to the inch would put 28 and 32 teeth 3.75 inches apart. There they bind as we read them. But Babbage's own broad wheels on Plate 8 don't stand at their nominal distance either: two of 28 teeth stand 3.5565 inches apart, not 3.5. The same proportion gives 3.81 for 28 and 32, and that is what we use.

**Both signs without a further wheel.** If J gives, L turns so that the carriage adds. If G gives, the number goes by way of the S beside it to L, L turns the other way, and the carriage takes away. Bromley writes that in Plan 16, of November 1837, another set of pinions made both directions possible "without the inconvenience of different routes from the source to the long pinions having to be found to give the same effect" ([TR 166, printed page 15](https://web.archive.org/web/20070831154358/http://www.it.usyd.edu.au/research/tr/tr166.pdf#page=18)). So before that, different routes were the way to do it.

**This is the way Babbage meant, as far as Bromley tells it.** The wheels of the carriage "are geared through transfer pinions on axis P to the long pinions", and a number usually comes "from a figure axis associated with the long pinions" ([printed page 11](https://web.archive.org/web/20070831154358/http://www.it.usyd.edu.au/research/tr/tr166.pdf#page=14)). While it's added, "it may be stored on another set of wheels on the figure axis if desired". That is our to and fro, and he says it of this very carriage. In its plan S was the connection to the figure axes, and L in the later one (page 15).

**What is ours.** Babbage would have had one S for both. Our two sheets come from different months, and S has 32 teeth in December 1836 and 28 in April 1837. So our machine has both, with L between them. Where the two machines stand to each other is our choice, within the room there is. The framing plate of the carriage needs an opening towards L, and Plate 13 doesn't show one, because the cut doesn't run there. The order of the passes is ours as well.

**What to look for on sheet A/034:** where the carriage stands beside four wheels in each storey, and whether one S serves both.

## Open

- Where Babbage put the carriage and the number wheels to each other, and whether one S served both. S has 32 teeth in December 1836 and 28 in April 1837.
- What the 14 holes in L were for. Bromley found no need for them in the plan of 1838.
- The levers that lock the figure wheels aren't drawn.
- All outlines, Plates 3 and 5 to 7 (frame and sign), and the check for ink without a line.
