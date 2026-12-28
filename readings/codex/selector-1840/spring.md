# How a choice can pass through two pieces of wire

## The first reading, recorded before the comparison

This pass uses eleven study photographs from April and May 1840. I had already seen archive descriptions, including a later objection about an 8, the ninth multiple and a proposed separation of wires. I knew about previous project experiments. This is a staged test of whether a reconstruction survives inspection. It cannot count as a blind discovery. I have kept the later photographs and previous mechanism code closed during this pass. Read this file at the first commit for the original predictions.

**A result the drawing can support.** Centre the plan views on the same wheel shaft. In the positions drawn, one lower wire points almost exactly at the middle of three possible upper positions. Move the upper wire to either neighbouring position and the ends miss. The number and complement arms have different pivots. That is a plausible mechanical way to make one condition depend on another. It does not yet explain which digits put each wire there, whether more than one pair can meet, or what ultimately engages the multiple.

All shelfmarks below are BAB at the Science Museum, London. View numbers are export order, independent of the page numbers in ink. Coordinates are original displayed pixels from the top left. The camera, paper, drawing and JPEG all introduce error. Decimal places help repeat a fit. They do not specify machining tolerances.

## Documented

| Sheet and view | Where to look | What is present |
|---|---|---|
| [A/082][A/082] v1, 22 April | Title, note below it and the lower six plans | Parts of one selector applicable to any of nine multiples. Figures 1–3 under Number and 4–6 under Complement. Read in pairs, 1 and 6 have anticipating cams, 2 and 5 fixed cams, 3 and 4 movable cams. The plans show different levels of a mechanism. Treating all six as six multiples would be a mistake. |
| [A/082][A/082] v1 | Upper right, figures 7 and 8 | Tens cams for number and complement. Three end positions apiece, one in full outline and two dotted. The full outline is the middle one on 7 and the left one on 8. Both scales show zero at the index. The lettering by the two small pivots reads as q and n here. The argument below also works using just their coordinates. |
| [A/083][A/083] v1, 22 April | Elevation at x≈380 and x≈710–1155 | Stacked figure wheels and cams with figure references to 82. The tens are above the units. Cranked fingers, sleeves and arms reach two pairs of short vertical pieces with opposed ends near y≈578. The right of the page also has a yoke and further rods. The elevation separates pieces to show their heights. Do not copy its horizontal offsets into the plan. |
| [A/082][A/082] v1 and [A/083][A/083] v1 | Across the centre under each title | Both carry the warning “The Cams of the Tens wheels must be altered”, referring to Sketch Book III. The date of the warning itself is uncertain. A beautiful fit to the original ink could preserve a known fault. |
| [A/084][A/084] v1, 1 May | Bottom left, elevation directly above, and the two top details | Superposition of motion for the units. Equal opposed bevel members, a planet and carrier, two paths from R₁ and R₃ and gearing towards number and complement central wheels. The plan collapses different elevations. The legend of a wheel in one view cannot be used to connect every touching circle in every other view. |
| [F/161/1][F/161/1] v1 and v2, 9 May | Cover, heads of the two groups, annotations in lower half and last line | **Setting.** First and second multiples illustrate a repeated process. Number receives addition and complement subtraction. The note says that after setting, the parts are locked together and disconnected from the central selector. After the ninth, intermediate pinions can all be out of gear and the number central selectors brought to zero. A note at lower left leaves the length of the cycle open between 15 and 20. |
| [F/161/2][F/161/2] v2, May | Cover and Note 1, y≈410–555 | **Using.** A shaft conveying the superposed tens motion to the tens central selectors is expressly omitted from the drawing. The units are the analogy. Four wheels of each of two kinds share letters. I read b₅ and c₆. Identify the set and place as well as a letter before joining parts. The exact shaft glyphs are unnecessary for this claim. |
| [F/161/2][F/161/2] v1, May | Turns 1–3. Headings at x≈115–710, locks and lifting axes at x≈715–955, trains at the foot | Separate input places, two sets of selectors, separate locks and lifting axes for complement and number. Turn 1 precedes a run up. Turn 3 follows one in the preceding turn. The two central sets alternate. The table distinguishes reduction to zero and setting to table zero. The directions written at the foot group turns 1, 2 and 6 together and 3, 4 and 5 together. |
| [F/161/3][F/161/3] v2 and v1, May | Cover and continued grid, turns 4–6 and line below 6 | **Using** continued. The note on 6 reports a second run up in the previous turn. After 6 the paper returns to the state of turn 1 on sheet 2. This example does not require every division to take exactly six turns. |
| [F/161/4][F/161/4] v1 and v2, May | Cover, headings, note across Set 2, following row | **Reducing to zero.** A separate operation involving both sets. The first band keeps the first set locked while referring the second to the table-zero procedure in turns 1, 3 and 5. Zeroing is part of the mechanism, distinct from choosing during use. |

Six observations about motion from F/161/2 v1 and F/161/3 v1 are recorded below. A set is identified by the columns containing motion in the group headed “Gearing with Central Selector”. The signs follow the train summary. The status of a run up comes from the words in the grid, with no inference about the lengths of other operations.

| Turn | Active central group | Contribution through R₁ and R | Through R₃ and R₂ | Condition marked |
|---|---|---|---|---|
| 1 | 1 | + | − | before run up |
| 2 | 2 | + | − | |
| 3 | 1 | − | + | after run up |
| 4 | 2 | − | + | |
| 5 | 1 | − | + | |
| 6 | 2 | + | − | after second run up |

The bottom of F/161/1 v2 and the trains under F/161/2 v1 suggest the following *testable* path in A/084 v1. R₁, at the bottom of the plan and on the left in elevation, has two external meshes through an idler. R₃ has one. The bevel assembly combines their motions. A small gear and a coaxial larger one lead towards the central wheel. An extra external mesh reverses the complement path. I read the small gear as g₅ and the carrier as e₄. Sign labels in the table are contributions to the central selector, not absolute senses of rotation of all shafts.

## Reconstructed from the ink

[measure.py](measure.py) checks the source digests and measures the plans. [drawing.json](drawing.json) is sufficient to repeat the geometry work without the photographs. A circle record contains x, y, radius and median absolute radial residual, all in pixels. The residual is agreement of picked marks with a circle, not a bound on the unknown original. Seeds select the intended line. A local darkness measurement and robust circle fit reduce the influence of lettering. The hub, the two candidate pivots and each of the three possible end centres are fitted **separately**. No common radius is imposed on the three positions.

| A/082 v1 | q | n | Radius spread about q | About n | Consecutive swings about the better pivot |
|---|---|---|---:|---:|---|
| Fig. 7, number | 1151.94, 411.44 | 1133.97, 430.09 | **0.16** | 4.06 | 5.34°, 5.37° |
| Fig. 8, complement | 1366.06, 411.29 | 1348.20, 429.86 | 3.86 | **0.29** | 5.40°, 5.47° |

For comparison the two fitted pivot centres on one figure are about 26 pixels apart. Relabelling the two pivots or swapping the dot order cannot make both arms swing about the same one as accurately. The two good fits give working arm lengths near 196 and 202. The number and complement output lines themselves are about 23 pixels apart. That separation agrees approximately with the 22–22½ pixels between the rods in four sections of A/083 v1. The view scales may differ, so use the check on diameter as well. The plan gives roughly 13 pixels across the ends and the elevation gives 13–14.

Each row below uses only a translation placing the figure wheel centre over the corresponding tens centre. No rotation, scaling or alignment of the wire was fitted. Values are planar distances between wire centres.

| Unit view → tens view, A/082 v1 | Left | Middle | Right |
|---|---:|---:|---:|
| 2 → 7 | 18.32 | **0.85** | 18.24 |
| 3 → 7 | 18.26 | **0.78** | 18.30 |
| 4 → 8 | 19.42 | **0.63** | 18.89 |
| 5 → 8 | 18.79 | **0.54** | 19.52 |

Using q as datum instead gives at most 1.24 pixels in the middle and at least 17.89 for the neighbours. Varying the local darkness scale from 2 to 1.4 and 2.9 pixels left the choice unchanged. These are checks on the method, with no allowance yet for play or errors in a manufactured part.

For round flat ends of diameter 13 the criterion for positive face overlap is a centre distance below 13. Thus a lift *can* cross the split on the middle line and can miss the other two. Rounded ends, the sleeves and the need for positive bearing area change the engineering question. Since figure 8 actually draws the left position solid, the two systems in the ink do **not** both transmit as drawn.

Five annuli on A/082 v1 (figures 1, 3, 4, 6, 7) have 40 as their strongest repeated order in the sampled band. Four groups of ten and the figure scales suggest 9° per digit interval. A periodic ink mark need not be a tooth. This pitch is distinct from the approximately 5.4° swing of an arm.

On A/084 v1 the small pitch circles are around 38.89 pixels in radius. Other radii divide by this to give approximately 2 and 3. Fitting the short right-hand arc from seven different starting radii gives 12.87–13.02. Both its possible tangencies agree within 0.2 pixel in these fits. Use 1, 2, 3 and **provisionally 13** as the ratio hypothesis. It predicts, for shaft angles i and j measured in the same sense at R₁ and R₃, two bevel angles i/3 and −j/3, a carrier average (i − j)/6, a small shaft at −(i − j)/2, and possible central motions ±(i − j)/13. This assumes a rigid connection at each named level, symmetric bevel action, external meshes and the same effective large radius on each path. The paths belong to separate levels. Forcing both onto the same solid wheel would lock it. The partial arc is a weak basis for any exact tooth count.

## Experimental commitments

1. **Start at the visible break in each wire.** Use rigid planar arms and sliding finite rods. Apply displacement below the join. Score what emerges above it by contact. Check all cross pairs as well as intended pairs. Check bearing area, lateral and axial clearances and any loss of contact during the rise and return. Distinguish a possible touch from a usable stroke. The positive direction of drive and the force returning the pieces are assumptions.
2. **Challenge a unique choice.** The units arms on 2–5 appear to pivot at q and their small combs suggest two positions. Test both a left and a right excursion from the drawn position, with a swing comparable to the measured tens step. If a displaced unit rod follows a displaced tens rod, another lift can get through. A rule which treats two independent “off” movements as guaranteeing no contact would then fail. Try simultaneous candidates across nine independent copies, including repeated states. Report what is unresolved about reachable digit combinations.
3. **Keep the calculation independent.** Test the proposed superposition and directions separately. It supplies motion to the central selectors. It does not itself tell us which multiple rises. Check both residuals and deliberate wrong ratios or wrong meshes. Do not let a computed quotient select a wire.
4. **Expect missing parts.** Look for a link between the state of a cam and the positions, sign of a movement, lock timing, how a lift is sustained across a turn, how competing signals are excluded and how the output drives the pinion. One possible reading is that number and complement provide two separate routes tested at different times. Another is that they can affect the same selection. These photographs do not settle the permitted combinations. If a trial needs a detent, spring, pad, extra axis or prescribed motion, say so. A test of aligned contacts alone cannot certify Babbage’s selector or a division.

The next comparison should ask which of these predictions survive Babbage’s own examples, even if they invalidate the trial. Keep the two 1837 drawings requested from the library outside this test.

## Repetition and rights

From this folder, run `python -B measure.py --check --photos PATH` if you have the eleven same-named JPEGs. Python with NumPy, Pillow and SciPy is needed for measurement only. The first run used Python 3.14.2, NumPy 2.4.1, Pillow 12.1.0 and SciPy 1.17.0. Other decoders can change subpixel estimates. Compare the source bytes and environment before replacing a reference fit.

The [museum export](https://coimages.sciencemuseumgroup.org.uk/datasets/index.html) supplies the identifiers. Credit for the study photographs belongs to The Babbage Papers at the Science Museum, London, Science Museum Group Collection, [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/). Photographs remain in the private study set, separate from the calculations. All source links here go to catalogue records.

[A/082]: https://collection.sciencemuseumgroup.org.uk/documents/aa110000217
[A/083]: https://collection.sciencemuseumgroup.org.uk/documents/aa110000218
[A/084]: https://collection.sciencemuseumgroup.org.uk/documents/aa110000219
[F/161/1]: https://collection.sciencemuseumgroup.org.uk/documents/aa110000780
[F/161/2]: https://collection.sciencemuseumgroup.org.uk/documents/aa110000781
[F/161/3]: https://collection.sciencemuseumgroup.org.uk/documents/aa110000782
[F/161/4]: https://collection.sciencemuseumgroup.org.uk/documents/aa110000783
