# A lift can get through in two ways

**Result before opening the later notes again, 28 December 2026.** A reconstruction of one selector has a long route through the two halves of a wire and a short route that bypasses the lower half. At the left stop the output stays down. At the middle stop it rises only if the lower wire is under the upper wire. At the right stop it can rise with the lower wire in either position. That result comes from where the ends meet. It does not yet give a mechanical answer to which of nine multiples should be selected.

The [first reading](spring.md) was preserved at `0d3b2052`. Earlier archival work had disclosed some of the subsequent story. This experiment is a test of the geometry with a dated source boundary. No blind claim is made. All shelfmarks and views are those of the [eleven study photographs](spring.md#documented).

## Documented marks that change the first reading

Look down from figure 6 of BAB/A/082 view 1. Two small groups of circles and arms reach in from the right, one by each lifting axis. Their companions at the other end of the drawing sit under figure 1, near a plate, two guides and a longer arm. Translate each detail by the centre of its own figure wheel. The six small circles at the plate agree within 1.13 drawing pixels with the six independent positions above in figures 7 and 8. This locates a common receiving part.

In BAB/A/083 view 1 the lifting axis at the far right has **two projections at different heights**. One pin tops out at y≈784, level with the bottom of the lower wire at 780–781. The other reaches y≈581, beside the break in the wire at about 578. The higher one is closer to its axis. In the plan, too, the right-hand pin is closer to its axis. Reading the middle position as the low pin and the right one as the tall pin explains both views. The dotted position to their left remains a possible parked position. I infer the function of these marks. None of the spring papers here gives a truth table.

## Reconstructed chain, with the input exposed

* Each record describes a **locked pose** for Number and Complement. Use one or both commanded lifting axes. The assignment N to the upper row of the plan and C to the lower follows the registration with figures 7 and 8. Their letters appear to be H and G respectively. Both arms on a given lifting axis move together.
* Rotate each lever as a rigid body, keeping its eye a fixed distance from the inferred pivot. The drawing supplies no complete initialisation. We prescribe the stops and assume both halves can slide in their eyes. A separate [angular sweep](sweep.py) checks clearances while the lift is down. The main solver does not move a lever sideways under load.
* A low pin can push either lower rod. A tall pin can push either upper rod. Each lower rod can in turn press either upper rod. Both upper rods bear on one guided plate. The rising stem on this plate can press a part read as w above it. Every upper and lower pairing is tested, including the opposite line. There is no acceptance test involving a digit, the index of the mechanism or an intended result in [the contact solver](contact.py).
* A small restoring preload returns parts against their stops. A rigid guide is assumed to carry lateral reactions. This is frictionless, quasi-static kinematics. The output ends at displacement of w. Engagement between this piece, the longer arm and a particular table train remains open.
* [The separate train calculation](superpose.py) imposes pitch constraints on an A/084 v1 interpretation. It does not drive these stops. Each input is a prescribed shaft displacement. Transmission loss, inertia, backlash and tooth profiles are outside this calculation.

### Contact law

Distance d is the lateral distance between two axes. Both rods have radius r. No axial load passes when d ≥ 2r. The contact ends are assumed to have equal 45° bevels of width b. The first possible axial touch consumes the initial gap plus max(0, d − 2(r − b)). Positive overlap of the two circular flats is also reported as a fraction of one flat area. This distinguishes edge-only and full bearing. The interpretation would change with a different end profile.

For each possible contact, travel of the next piece must be at least travel of the preceding piece less the consumed distance. The smallest nonnegative travels satisfying **all** these inequalities give the quasi-static return under gravity or a light spring. Maxima combine competing supports of a rigid part. Ties are retained. The plate never gains twice the travel from two arms. For a held pose this is a continuous piecewise-linear solution throughout a stroke. All the upper bounds on travel are checked at the largest lift. The time series tests also sample below and above the contact transitions.

### Working dimensions

Plan distances are A/082 pixels, vertical ones A/083 pixels. Similar apparent rod diameters make this a useful pair of drawing coordinates. We do not convert the photograph of a sheet into exact inches on a machine. In the lower row, coordinates relative to the shaft in figure 6 give the low and high number pins at (89.72, 250.93) and (108.15, 249.34), and the complement pins at (91.29, 273.54) and (110.11, 269.52).

| Quantity | Working value | Evidence and status |
|---|---:|---|
| Rod and pin radius | 6.5 | Plan circles and measured 13–14 px widths in elevation. Equal effective tips are assumed. |
| Bevel | 1.5 | End treatment suggested at the seam in elevation. Size experimental. |
| Lower rocker excursions N, C | 5.39°, 4.82° to the left | Derived from q and the direction of the dotted positions under figure 6. The radius residual on C is 2.21 px. The dots may instead denote upper wires. This is a material uncertainty. |
| Upper rocker steps N, C | 5.35°, 5.43° | Angles from the plan. Errors at all four side stops under 0.31 px. |
| Gaps to low pin, across split, to tall pin | 3, 0.5, 3 | Approximate distances above. The opposing wire ends are too close to read the split clearance reliably. |
| Plate and stem gaps | 1, 13.5 | y≈454 vs 453 at the plate and ≈332 vs 318 at the stem in A/083. |
| Plate bearing | x 62–119, y 239–284 | Working rectangle over the six marks shown below figure 1. The actual outline, guides and attachments are more intricate. |
| Full test stroke | 30 | Experimental. Consistent in order with the apparent +.75 mark and the room at the guides. No exact calibration is assumed. |
| Conservative travel bounds | 38, 39, 38 | Approximate approach of lower pin, high pin and lower rod to opposed fixed guides. Contact with a guide at the end of travel is a fault here. |

## Results

The following values apply independently to either line with the other parked left and the commanded lift at 30. The positions are names in the plan. The digits on the figure wheels remain to be decoded.

| Upper wire | Lower wire | Lower travel | Upper travel | Plate travel | Travel of w | Driving contact |
|---|---|---:|---:|---:|---:|---|
| Left | Left | 0 | 0 | 0 | 0 | The halves meet but miss the low pin |
| Left | Middle | 27 | 0 | 0 | 0 | Lower passes beside upper |
| Middle | Left | 0 | 0 | 0 | 0 | Low pin misses the lower wire |
| Middle | Middle | 27 | 26.5 | 25.5 | 12 | Through both halves |
| Right | Left | 0 | 27 | 26 | 12.5 | High pin only |
| Right | Middle | 27 | 27 | 26 | 12.5 | High pin drives the upper half |

**A corrected prediction.** Two displaced ends can meet at the left. By themselves they transmit no commanded lift there. The low pin has stayed in the middle. Conversely a raised output is possible at the right even when the lower wire never moves. Removing the tall pin kills this second response. Removing the low pin kills only the middle response. An alternative with the lower rod moving right would run into the tall stud by more than 11 pixels. This is why the lower arm is tried to the left.

The long and short routes consume respectively 18 and 17.5 units of input before w starts moving. A full clearance at the split of zero instead of 0.5 makes the two travels equal. Moving the drive through 40 in the chosen arrangement hits a guide. The 12 and 12.5 figures are **conditional displacements**, not measured required throws or proof of engagement. For example, an output requiring more than 12 would distinguish the two paths at the nominal input.

### Where there may be a collision

All 36 combinations of the two lines were considered. With a 10.5 radius outer envelope at each eye, four settings are rejected. In each, both upper eyes are at the right. Their spacing is 20.86 against 21 required. The exact minimum over independent planar swings is **20.819** near the number arm at 0.931 of the rightward swing and complement fully right. The equivalent lower minimum is 23.109. A smaller 10 radius gives 36 clear held settings for the checked volumes. At 10.4 the worst clearance is under 0.02. These differences are comparable with, or smaller than, a drawn line.

There is a reason to keep both tests. The sleeve in A/083 at y≈490–539 looks slimmer than the retaining lip at y≈485. Treating the largest outlines as cylinders occupying the same heights is conservative. Once a rod rises a collar may move past its neighbour. The mechanism may also forbid two right stops. Only a section with actual collar heights and reachable poses could settle that. No collision-free full assembly is claimed.

Among the 32 accepted locked pairs, the closest intended miss between round ends clears by 5.11 pixels. The least projected overlap for an available flat bearing is about 72% including the displaced pair. The smallest side gap for the checked envelopes in those locked poses is 1.72. The clearance check includes guide pairs, studs alongside lower wires, cross-line axial contacts and limits at the seats. It omits lever webs, lateral locks, flexure and adjacent complete assemblies. Repeating the test with the other unit drawings gives the same classified outputs.

### What selects one of nine

Nine copies receive the same stroke. At place 4, for instance, a middle pair can lift w while all eight others remain parked. Set place 9 to the right as well and **both 4 and 9 rise**. This constructed example tests the absence of an interlock in this model. It has no standing as a historical arithmetic example. No priority rule in the code hides a tie.

Each of six independent poses for a single active line yields either a lift (three) or none (three). The polynomial (3 + 3x)⁹ counts the 10,077,696 assignments of the nine independent poses by the number of raised outputs. Only 177,147 assignments have exactly one. This count assumes no mechanical restrictions between the settings. It is not a failure rate. The actual digit-to-position rule and the possible relationships among nine stored values matter more than the count.

### Independent ratio test

For the proposed ratios in [the spring reading](spring.md), exact solution of the mesh constraints gives (i − j)/13 and (j − i)/13 at the two central wheels for all 361 signed integer input pairs between −9 and 9. A 12-radius alternative or reversing an input changes the answer. Constraining the two central wheels to be one solid wheel jams a differential input. This verifies consistency with the proposed arithmetic and the grouping of directions. A photograph of the rest of the central gearing, or a written example of its travel, is needed for identification.

## Checks and next questions

Run from this directory. The trial requires Python 3.10+ and the checked-in measurement file. The optional photograph check has [extra dependencies](spring.md#repetition-and-rights).

```text
python -B -m unittest -v test_contact
python -B audit.py --check
python -B measure.py --check
```

[Audit results](results.json) record the poses, routes, misses, tip bearing, negative controls and unresolved combinations. Tests include every subset of nine responses on each line, both directions of travel, removing each finger, misplacing a number foot onto the complement line, sampling the continuous minimum independently, and testing deliberately incompatible gears.

For comparison with the later evidence, look first for **permission to move**. What determines which of the three upper positions a digit produces, where the lower wire starts, and whether a previous carry can leave one of them behind? Can a wire move sideways before the pin has dropped? Do the two rows share an output? How does the machine exclude a second accepting position, and is one of these lifts really sufficient to engage a train? All are open before review.
