# How could a figure wheel reach the carriage?

**Update, 27 December 2026.** The first route in §4 now works with the two sets of **fitted** teeth already in the machines. The head of L (28 teeth) stays in gear with the carriage’s S (32) at 3.81 inches. The selectors let go of the figure wheels before the carry. S then turns L back through the same contact. No sliding joint is required in this trial. Giving through J adds, including on a downward step. Giving through G subtracts. The opening in the carriage plate towards L remains unknown.

The following study records the earlier tests. The 3.836-inch threshold in §5 used the two profiles before relief. A spacing taken from one test cannot be carried across to the other without checking the profiles and the mounting angles. See the [combined machine and the measurements](../../reports/analytical-engine-transfer.md) and [full-stroke checks](multiply-1837/room.json).

## Earlier study

**The axes can be placed on paper, but the existing teeth bottom out at the nominal spacing.** A second problem is visible on the 1840 plan. At all three carriages the small pinions beside F meet the **outside** circle of L. The four-register transmission and the 1836 carriage cannot simply share a long pinion. No connection has been built.

[Compass and three circle groups](../../machines/pictures/transfer1837-joint.png) · [Measurements](transfer-1837/joint.json) · [Method](transfer-1837/joint.py) · [Transfer report](../../reports/analytical-engine-transfer.md)

## 1. A compass on the print of 1836

In inches from D, x right and y down on Plate 11, S is at (6.0336, 1.2848). With 8 teeth per inch of pitch diameter, L28 and S32 want (28 + 32)/16 = **3.750 inches** between centres. Possible centres of L are therefore (6.0336 + 3.750 cos θ, 1.2848 + 3.750 sin θ). Positive θ runs clockwise. A convenient trial point due east is **(9.7836, 1.2848)**. For two teeth at the mesh, L turns 25.714° and S turns 22.5° in the opposite direction.

I swept the compass in 0.1° divisions. At each position I compared the **tip envelopes** of the long fine course and both broad courses of L with every standing outline at a common height, including the adjoining repeats. I excluded the mating S and its spindle. This checks only static space for one axis. Empty space on the print need not be free in a complete machine.

| What occupies the space | Result on the 3.750-inch circle |
|---|---|
| Two lifting posts of S, their eyes and bridge | The envelopes meet these from −105.0° to −42.8° and +74.2° to +136.6°. At the east trial point the closest drawn support is .726 inch clear. |
| Carrying sector and its axis, warning and weight | The sector rules out −175.2° to −72.3°. Its shaft and the weight also occupy part of that side. The sector is 3.320 inches clear at the east point. |
| P, D and the frame fittings | Towards the left P obstructs −180° to −132.8° and +127° to +180°. D, the frame bosses and wire support also occupy the west. At the east point the spare distances are 3.795, 6.142 and 5.427 inches. |
| Counting wheels | Neither their wheels nor their shafts reach this locus. On the east radius the remaining space is 8.103 inches. The L of the counting apparatus is a different wheel. |
| Result for these stationary outlines | The continuous clear sector runs from **−42.7° through east to +74.1°**. No allowance here for the rest of the register train, changing heights of the fittings, bearings or manufacturing clearance. |

Three tests still stand in the way.

- **Frame.** The plate above a cage spans 3.210 to 3.697. The head of L reaches 3.3683, or .1583 into it. The foot of L above comes .1989 down into the same slab. The print shows openings only at its cuts. A swept opening in these bands needs room for at least 3.7954 inches of outside diameter at L, even before running clearance. The compass cannot certify such an opening.
- **Root.** The actual [standing S](../claude/model.json) has root and tip radii 1.85685 and 2.09052. [Our L](../../machines/transfer-1837/model.json) has 1.65445 and 1.89772. L tip plus S root is **3.75457**, .00457 too much. S tip plus L root is 3.74497, leaving .00503. This is a geometric warning smaller than one pixel in either print. Opening the centres just enough to avoid bottoming would still leave the flanks to check. The actual broad spacing on 8 was 3.5565 for two 28s, implying 3.8106 for 28 and 32 at that scale. Neither value establishes a working pitch.
- **Height and direction.** Down, S overlaps the L head by .3293. Up .50, it spans 3.539–3.901 and meets the higher foot at 3.4981–3.8422 for .3032. These are credible overlaps. One must still select the sense of rotation. The direct A–J–L–S–P–D path has five reversing contacts. To use the shorter A–G–S–P–D path, G would have to move about .186 inch away from S compared with Plate 8. Changing this one distance would disturb the other mesh with A.

## 2. Three carriages on 6 August 1840

I measured the [photograph of Plan 25 by ArnoldReinhold](https://commons.wikimedia.org/wiki/File:Babbage_Analytical_Engine_Plan_1840_CHM.agr.jpg) at 3000 × 2021. The [four-corner correction](book-1889/measure.py) uses the printed three-foot rule. Its three foot intervals give 11.991, 11.983 and 12.026 inches. A radial search on the red line followed by a robust circle fit gives these diameters. The two corrected diameters of each circle, pixel centres, radii, numbers of supported rays and residuals are in the data. A few hundredths matter for comparing scales but **allow at least .1–.2 inch** when inferring sizes. No teeth are drawn on these circles.

| Axis or ring | Lower left | Upper left | Upper right | Plausible teeth if these are pitch circles |
|---|---:|---:|---:|---|
| F | 4.93 | 4.93 | 4.92 | 40 at 8 per inch. At 10 the diameter alone would suggest 49 or 50. |
| Small I beside F | 2.52 | 2.50 | 2.53 | 20 at 8. |
| Companion I₁ | 2.52 | 2.58 | 2.54 | About 20 at 8. |
| L outer / inner | 4.80 / 3.85 | 4.81 / 3.85 | 4.80 / 3.86 | 38–40 on both courses at 8 and 10. |
| J facing nearest numbered wheel | 2.53 | 2.78 | 2.60 | About 25–26, 28 and 26 respectively at 10. The extra J₁ on the upper left measures 2.53. |
| S outer / inner | 3.79 / 3.06 | 3.79 / 3.06 | 4.71 / 3.89 | About 30–32 on the left. About 38–40 on the right, with a larger inner circle. |
| G | 2.61 | 2.64 | 2.62 | About 26 at 10. |
| A and its counterpart | 7.89 | 7.94 | 3.93 **I** | 80, 80 and 40 at 10. The right carriage faces the large I. A separate small A below the rack measures 3.92. |

The large I in the right group is distinct from the small interposed I. The tick marks give another check. The strongest dark repetition just inside F is 20 at all three, inside the large left A wheels 40, and inside the large right I 20. Two teeth per mark would favour 40, 80 and 40. They are **marks**, not counted tooth tips.

| Centre distance | Lower left | Upper left | Upper right |
|---|---:|---:|---:|
| F to small I | 3.77 | 3.76 | 3.78 |
| Small I to companion I₁ | 2.49 | 2.53 | 2.50 |
| Small I to L | 3.62 | 3.63 | 3.67 |
| I₁ to L | 3.61 | 3.64 | 3.64 |
| L to S | 4.31 | 4.31 | 4.76 |
| J to L | 3.19 | 3.30 | 3.20 |
| G to S | 2.83 | 2.83 | 3.24 |

I to L misses tangency to the inner ring by **.46–.48 inch**, while both little pinions lie within .057 of the outer ring. J fits the inner ring within .034. Both outside rings of L and S meet within .022. This supports two pitches and a possible reversal by choosing one intervening pinion or two. The plan does not tell which are raised together. These L–S spacings exceed the 1837 measurement by about .75 and 1.20 inches.

## 3. The two passages in Bromley

[TR 166, printed p. 9, scan 12](https://web.archive.org/web/20070831154358/http://www.it.usyd.edu.au/research/tr/tr166.pdf#page=12) describes raising the pegged axis to couple some or all L wheels to it. Fourteen holes make engagement possible at successive figure positions. He questions whether Plan 16[a] still needs this, except possibly for spiral axes. He gives the long pinions as the usual way to the carriage and store. The later arrangement has two registers per cage, a reduced spacing and some eight-inch wheels to find room for more connections. He does not specify pegging before every shift. Our centring test establishes a possible use of the coupling.

[Printed p. 15, scan 18](https://web.archive.org/web/20070831154358/http://www.it.usyd.edu.au/research/tr/tr166.pdf#page=18) distinguishes Plan 16[a] from the earlier connection through S. The later route enters through **L**, allowing stepping and addition for hoarded carriage. Another selectable set between the long wheel and P permits reversal without changing how the source reaches the long wheel. This is consistent with the pattern of circles. Plan 25 and Plan 16[a] are separate evidence.

## 4. Choices for a later experiment

1. **Test a single 28 to 32 broad mesh first.** Babbage supplies both tooth families, the S input and compatible heights. Our work would be choosing a centre distance, phase, supports, end treatment and any relief. This would test the shortest hypothesis cheaply, without claiming the drawings fit. It does not by itself give both signs or a complete connection.
2. **Replace the transfer S with the carriage S.** Keep Babbage’s earlier route and 32-tooth S. The new locations for G, L and possibly J, the supporting frame, the closure of the five meshes and the change of lift would all be ours. I would defer this.
3. **Follow the later route through L.** Babbage’s plan supplies the circle groups. Bromley supplies the reason for the reversible link. Tooth counts, heights, selectors, locks and the reduced cage layout would still need evidence. This is my preferred historical direction after the isolated test. Look for an elevation of the two-register arrangement before integrating anything.

To repeat the study, run `python -B readings/codex/transfer-1837/joint.py` from the repository root with NumPy, Pillow, SciPy and Shapely 2. Append the photograph's filename if it is outside the checkout. The script needs the two independent models and writes the numerical table only.

## 5. One pair on its own, from L on 8 to S on 11

**Both trial spacings bind.** At 3.750 inches a tip reaches the root. At 3.8106 the tips clear the bottoms, but opposing flanks ask for different angles at the same instant. The first complete turn in either sense with either wheel driving takes about **3.836 inches**. Near **3.963** the follower would have to reverse briefly when L drives clockwise. Contact fails as a continuous drive while the tip circles still overlap by .032 inch.

![Free play and variation within one tooth at different centre distances](../../machines/pictures/mesh28-32.png)

| Centres in inches | Depth | S free, min / mean / max | L free, min / mean / max | Swing of S / L |
|---|---:|---|---|---|
| 3.835878 | .15888 | .000 / .059 / .184° | .000 / .068 / .222° | .127 / .145° |
| **3.838** | .15676 | .024 / .087 / .223° | .027 / .100 / .265° | .126 / .144° |
| 3.860 | .13476 | .308 / .428 / .653° | .351 / .489 / .709° | .189 / .216° |

Depth is the overlap of tip circles. Free angle is from one flank to the other with the mate held. Swing is peak-to-peak departure from uniform motion over one pitch, worse direction. At 3.838, instantaneous speed on S varies from 92.5% to 104.9% of 28/32 times the speed of L. With S driving, L runs at 95.3% to 108.1% of its ideal rate. The [forecast](transfer-1837/mesh-predictions.md) of 3.815 was too close, .15° of mean play too high and 3.90 too early for loss of drive.

**Can S rise straight in?** I chose the first thousandth with a common interval of angular registration even through a whole pitch. With L due east and both rows at the printed angles, **0 of 224** pairs of stops fit. Leave S as drawn and turn L by −3.91552° once at mounting. Then **224 of 224** fit, covering all 14 by 16 two-tooth positions. They repeat the same phase. Only ±.01644° of L error is safe here. A quarter degree either way failed every time. Exact stops suffice. Loose wheels need some way to register them. This test neither selects the pegs nor shows that they can align a whole stack.

**What belongs to the drawings.** The 28 and 32 teeth belong to separate plans. I used [L before relief](transfer-1837/observed.json) and the [measured mean S](../claude/wheels.json) before symmetrising or taking off the carriage model’s one pixel. This moves the root limit from the earlier model’s 3.75457 to 3.7612. Neither print puts these two axes together. The scales, repeating mean teeth, 3.750 from eight teeth per inch of diameter, 3.8106 extrapolated from 8, mounting angle and test spacings are our readings or trials. Differences below line width describe these polygons only. No carriage connection was built.

[Every spacing and both drivers](transfer-1837/mesh28-32.json). From the repository root run `node readings/codex/transfer-1837/mesh28-32.mjs`, then `python -B readings/codex/transfer-1837/mesh28-32.py`. I found the two limits by vertex against edge in both orders at 720 positions per pitch, refining the transitions to 28,800. Equal repeats cover each turn. The independent polygon check tests both sides of 896 contacts over 224 driver pitches in each drive. The last handover moved .0002 inch under refinement.
