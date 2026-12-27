# The moving carry of 1836

In the working model, adding one to 99,999 turns all five receiving wheels together and gives 100,000. The teeth, levers and pins move one another, and the program reads the number only after the motion ends. The unaltered fork jams, so I took another half pixel off each edge of the arm inside it. Repeated additions also need the slope drawn on the sector teeth, and I approximated how it guides the next tooth into place. How the springs pull and the weights hold the sectors up remains our interpretation.

![Five receiving wheels start together after the pins drop](../machines/pictures/carry1836-stroke.png)

## What moves and when

I number the storeys from 0 at the foot and the 1,522 poses from zero. The first turn of S rotates P, then D. At the bottom only, block r pushes arm c. The fork moves arm e and its prong m comes under the lug. When E rises, that prong takes up .086 inch of clearance and lifts the fixed pin.

| Step | Observation in the full run |
|---|---|
| 548 | Fixed pins W0–4, loose pins on storeys 1–4 and sectors 1–5 all start upwards. The top loose pins miss. |
| Top of E | The pins have risen .564 inch. The weights have taken the five sectors on to .599 inch. |
| Before G turns | All the pins have dropped. Five sectors are still in gear. |
| 818 to 957 | All five receiving wheels start and finish their driven turns together. |
| K closes | The wedge takes up the remaining play. The final D angles are −17.91872° on storeys 0–4 and +144.08031° on 5. |

An addition has no test for a nine or a carry. The first number sets starting angles relative to the print. Each digit of the input supplies its own turn of S. At each small step, a tooth that would enter its neighbour moves that neighbour only as far as the nearest free position on the driven side. A tree of edge bounds discards distant edges. Repeated contacts reuse the same driver's measured flank at the same angle and direction. There is no gear ratio driving the followers. K can push D back against P and S.

While E moves, the outlines of the supports have fixed angles. Each rising piece rests on the highest face under it, provided the two outlines overlap. This is solved upwards in one step of the shaft for the entire stack. A loose pin turns with D and can move vertically on its own. The separate finger and the long fixed pin have different jobs, as removing the finger shows. The maximum step in this run was .14254° of D and .01 inch vertically. The plot counts steps, with no assumption about how long a stroke lasted.

![The three actual meshes at step 885](../machines/pictures/carry1836-teeth.png)

## What had to give

The only shape file used for the motion is `readings/claude/model.json`, SHA256 `460eaa3d44e112102e75f5e6fd64d8d60766d5be3829790708ea53274b8b1848`. It already uses evened teeth and one pixel of relief. I left that file alone. The interventions are recorded in `machines/carry-1836/changes.json`.

**Arm e in its fork.** The two slot walls require incompatible angles from 2.21° to 5.87° of N. The difference is greatest at 4.63°. In the coupled run the rigid arm stops on step 271 at the bottom, N = 2.24691°, lever2[2] against E_fork[1]. The first replay in commit `6b44a54` split the conflict equally between the jaws. I replaced that approximation with an explicit parallel inset on the arm so both faces can clear. Taking .003 inch off still leaves a deficit of .01536°. Another half pixel from the supplied model, .00328947 inch per edge, leaves .01714° at the tightest sampled position. This is an allowance within the ink line. The drawing does not specify that fit.

![The opposed jaw limits with the original and eased arm](../machines/pictures/carry1836-fork.png)

**Entry into gear.** S and P overlap slightly at their common zero. Free P turns −.26388° to sit against S before rising. P stays in mesh with the long teeth of S. Its top at rest is 2.196 inches, .269 short of the working teeth of D at 2.465. A .57 lift lines the faces up exactly. Nothing here argues against that reading, though a shorter lift works too. D's lower bevel was unnecessary.

After prior turns S can be off centre. With a square end on M, operation three of the chain stops on step 557 at storey 1, C_teeth[0] against S_big[0], S at −247.06923°. With the bevel, S takes up the angle to its nearest free flank as the top .107 inch enters, from 2.951 down to the shoulder at 2.844. The height is from a1-bevel. The linear motion along the lead is my approximation. It acted 494 times in 200 additions, at most .24866° of S. There was no need for it on any isolated sum.

**Spring and counterweight rules.** The two tips and the three hollows on either side come from the radial profile. The points can start drawing the warning to the mean shift between notch bottoms when either reaches the slope. On the plain ring they leave it alone. The fork limits travel, and the arm can push the lever back as r releases it. I approximated the opening of each leaf by rotation about its outer attachment to clear the ring. The pins can lift a sector by themselves. At .5 inch I let the weight take over until the collar pushes down. The actual faces give 3.697 − .489 − 2.609 = .599 inch of lift against .601 nominal. The last .001 of the .600 descent falls within the rounding of the lower stop. The model tests motion, leaving spring strength, friction, the counterweight catch and the external drives unresolved. It leaves out count, A, R and Slift.

## Each push on its own

All 17 comparisons in `pushes.json` are within .5° or .02 inch of the independent measurements in `pushes-model.json` and `mesh.json`.

| Measurement | Here | Claude's test |
|---|---:|---:|
| First touch of c | .618° | .62° |
| Within .02° of full travel | 12.73° | 12.8° |
| Lever | 6.651° | 6.60° |
| Warning at the final jaw position, original arm considered there alone | −19.013° | −18.55° |
| Warning pushed through the whole stroke, eased arm | −18.828° | −18.55° |
| Warning released | −14.637° | −14.7° |
| Pins clear | 12.389° | 12.35° |
| Fixed pin, both possible loose pins, pad and flange | .564 inch | .564 inch |
| Upper stop | .599 inch | .601 inch |
| Play at M to S | .644–.844° | .6–.8° |
| S to P | .058–.569° | .1–.6° |
| P to D | .510–.617° | .4–.5° |

I measured edge intersections. The older checks allowed a small area of overlap, stepped through the play in tenths of a degree and narrowed the arm e further. The last .02° of lever motion tails off to 13.58°. The opposite block gives 6.432° and pushes the eased arm to −18.237°. The fully engaged wedge leaves D free from roughly −.44° to +.08° about each mark. The wheels approach from the same direction. The greatest error at rest was .08289° with K operating. No wheel is snapped to a mark.

## Predictions and results

The predictions of `06ea914` are preserved below. I predicted every working reading would agree, the pins would rise together, and the mechanism would return within .01 inch and .1°. The one-stroke observation above and the tests below confirm those predictions with the stated changes. The test program alone computes expected results and compares them with the readings.

| Trial | Original arm and square teeth | Eased arm and square teeth | Eased arm and bevel |
|---|---:|---:|---:|
| 099999 + 1 | jam | 100000 | 100000 |
| Middle place, nothing from below | 55/100 | 100/100 | 100/100 |
| One incoming push | 0/100 | 100/100 | 100/100 |
| Through two lower storeys | 0/100 | 100/100 | 100/100 |
| Hard cases including overflow and separate runs of nines | 3/24 | 24/24 | 24/24 |
| Seeded six-digit pairs | 12/500 | 500/500 | 500/500 |
| Consecutive additions on one machine | stopped on 1 | stopped on 3 | 200/200 |

Every unsuccessful independent trial stopped at a contact. No completed trial here gave a wrong reading. For propagation from two places below, the varied digit is on storey 2 with a fourth wheel above to receive the overflow. The six-wheel tests read the low six places. The 200 successive additions finished at 564523. After each addition the shafts, lever, warning, pins in height, and sector returned to their starting positions to the precision recorded, with no reset. The two loose pins rotate with their wheel. Across that chain the greatest step of D was .14424°.

### Deliberate damage

The 28 trials including controls are in `damage.json`. All start at 099999. Apart from the two opposite-block runs, the input is 1. The square and bevelled runs agree except that the intact opposite-block control needs the bevel on its third turn. With the original arm, 27 trials stop in the slot. Removing the active block avoids that jam and gives 099990.

| Fault | Predicted | What happened |
|---|---|---|
| Aligned wire removed at 1, 2, 3 or 4 | Turn reaches that wheel and stops | 099900, 099000, 090000, 000000 respectively |
| Same wire at 0 or 5, or opposite wire at any of the six levels | No effect | 100000 in all eight |
| Prong m or active r removed at 0 | 099990 | 099990 for both |
| Opposite r removed at 0 | Fails half a turn later | 100000 on the ordinary test. With inputs 9, 1, 1 the damaged run ends at 100000 against 100010 intact. |
| Finger 0 removed | Only sector 1 misses. I wrote 099090. | **100090**. My predicted number was wrong. W1–4 still rise and all higher sectors turn. |
| Pad x at 1 removed | 099900 | 099900 |
| Fixed pin 0 shortened by .15 inch | .414 above, 099900 | Both confirmed |
| Fixed pin right .15, or finger left .20 | Both still reach | 100000 for each. The two contacts retain 63.9% and 42.2% of their original areas. |
| Move far enough to lose contact | Transmission fails | Right .55 gives 099900. Left .36 gives 100090. |
| Lock held open | Off centre | Still reads 100000, but off by as much as .85573° |
| Counterweight rule off | 099990 | Pins rise normally. All sectors fall before G turns. 099990. |
| Spring pull off | First lift works, return poor | 100000, with e left at −.51997° |

![Contact left after shifting the pin or the finger](../machines/pictures/carry1836-reach.png)

The six further shaft predictions in `1043f15` also held. With P left down or lifted only .25, P turned 25.477° and D stayed still at 099999. With .45 it gave 100000. With N held down the warning stayed central. With E held down it turned −18.826° but no pin rose. With G held still five sectors rose in vain. Those three readings were all 099990. Square ends made no difference in these trials. With the original arm, the low P tests and the low N test completed and the other three jammed.

### Check for occupied space

At full precision the 1,522 poses passed 43,058 checks of side contacts at overlapping heights and 450 checks of the spring leaves at distinct warning angles. Separately, I passed every tenth pose through Claude's Python `sweep.meet`, including all the intended pairs. There were 74 solids per storey, 153 poses, 918 checks within a storey and 765 between neighbours. With the eased arm and opening leaves there were **zero hits** at .02 inch across and more than .004 inch in height, using the original continuous-shaft exclusions. This samples the motion. It cannot certify every surface between samples.

If the page draws the leaves rigidly as one with E, it shows 16 contacts with the ring over that threshold, 14 on leaf 5 and two on leaf 4. The largest width reported by the sweep is .025 inch. Even the original run has two such contacts before it jams. The working sweep applies the measured opening of the leaves, up to 1.68° and 2.42° in the sample. It uses GEOS to offset the arm independently of the JavaScript calculation.

## Using the run

The browser files are under `machines/carry-1836/`. Import `build` from `machine.mjs`, pass `model` and `{first:[9,9,9,9,9,0], damage:null}`, exhaust `m.add([1,0,0,0,0,0])` and call `m.read()`. Units come first. The preset `strict:true` disables the arm relief and the bevel. To isolate the square end use `bevels:false`. Set `damage:{springs:false}` or `damage:{counterweight:false}` to disable each proposed rule. The input model stays unchanged.

`run-99999-plus-1.json` contains the array of 1,180 poses for the page, 973,726 bytes with LF, rounded to three decimals. The step numbers above refer to the unthinned run. For close views of E, use `warningSolids(model, storey.E[0])` from the same module instead of the original E solids, **before** applying the usual E transform. It returns the eased arm and opened leaves. For retained meshes, use `springTips(model, angle)` for the two local rotations.

### Reproduce from the project root

Use Node for the motion. The Python checks use NumPy and Shapely, plus Matplotlib for the figures. The comparison runs in `test.mjs` use the same generator without allocating a pose at each step. The independent reader checks every completed addition.

```powershell
node readings/codex/carry-1836/pushes.mjs
node readings/codex/carry-1836/stroke.mjs
node readings/codex/carry-1836/test.mjs plain incoming through hard random
node readings/codex/carry-1836/test.mjs chain
node readings/codex/carry-1836/damage.mjs
node readings/codex/carry-1836/shafts.mjs
python -B -X utf8 readings/codex/carry-1836/check.py
python -B -X utf8 readings/codex/carry-1836/figures.py
```

Append `--save` to update the corresponding measurements. The stroke test checks the saved replay by default and emits the full run with `--stream`. The figures command writes the four plots in `machines/pictures/`.

## Further predictions before testing the shaft motions

A check on the reading of P is possible without changing any face. The first runs above used the normal .57 inch lift. With P left down I expect S to turn P, D to stay still, and 099999 + 1 to read 099999. Stopping P .25 inch above its rest should have the same effect. Stopping P .45 inch above rest should already give 100000 because the teeth then overlap axially by .181 inch. With P at its normal height but the lift of N withheld, I expect the units wheel to turn and the warning to remain in its middle notch, giving 099990. Withholding the lift of E instead should give a moving warning but no rising pin, also 099990. Withholding the turn of G alone should give five raised sectors but still 099990. I will try all six controls with and without the working clearances.

## Predictions put on record before the runs

I count storeys from 0 at the foot. The comparison numbers for single pushes come from pushes-model.json and mesh.json, independently of this program. I expect the block to touch at 0.6°, finish by 12.8°, turn N by 6.6° and push the warning 18.6° back before its springs draw it to 14.7°. I expect the pins to clear after about 12.4°, to rise .564 inch and the three pairs of gears to have .6–.8°, .1–.6° and .4–.5° of play in the driven wheel.

| Trial | Prediction |
|---|---|
| 099999 + 000001 | The bottom warning lifts W0. W1 through W4 rise by the loose pins in that same stroke of E. The top loose pins miss. Sectors 1 through 5 turn their wheels together on the outward stroke of G. The reading is 100000. |
| Middle digit, no incoming push, one from below, one through two levels | All 300 readings agree, including a separate warning just above an incoming push. |
| Six wheels, 500 seeded pairs and the hard cases | The readings agree on the six wheels. Overflow goes beyond them. |
| 200 additions without resetting | Each result agrees and the parts other than wheels return to within .01 inch and .1°. Watch for play accumulating without the lock. |
| Remove the aligned loose pin at level i, one at a time | At 1 to 4, the wheel there still moves, but no wheel higher. Expect 099900, 099000, 090000 and 000000 respectively. No effect at 0 or 5 or with the far pin removed. |
| Remove the lifting prong at 0, or remove the active block r there | No warning lift reaches W0. Expect 099990. Removing the opposite block should spare this run but stop one begun half a revolution further on. |
| Remove finger 0 | Expect 099090 if the central stack still goes up. Only sector 1 misses. |
| Remove pad x at 1 | W1 stays down. Expect 099900. |
| Shorten fixed pin 0 by .15 inch | .414 inch remains for the next pin, below the .5 threshold. Expect only sector 1 held, giving 099900. |
| Move fixed pin 0 right .15 inch, separately finger 0 left .2 inch | I expect both still to reach, contrary to the proposed failure. The pin is about .52 across. Even the shifted finger extends to x = 3.223, beyond the flange edge near 3.09. Measure the overlap and try larger displacements as controls. |
| Leave the lock open | Expect off-centre D angles, even if the nearest marks read correctly on the first run. |
| No counterweights | The sectors drop with the pins before G turns. Expect 099990. |
| No spring pull | Expect a first lift even at the full push, but poor return to the middle. |
| Independent sweep at every tenth step | Expect no rigid interference over .02 inch. Check the spring tips separately since their free shapes are drawn seated in the notches. |

---

# Five wheels and the anticipating carry

This is a test of the idea with our own shapes, including round pins in place of Babbage’s teeth. For 99999 + 1 and 100000 − 1, all five receiving wheels move together. The trial passed 10,000 two-digit additions, 10,000 two-digit subtractions and 100 random multiplications. Taking out a slug interrupts the carry, and removing the sign pins changes which order the drum gives after 3 − 5. The historical shapes, clearances and drives still need to be established from the drawings.

## Predictions made before running any broken machine

These are fixed cases, including an extra wheel above the five to catch overflow. Damage stays in place. A fresh machine starts each row except for the explicitly consecutive turns.

| Damage | Prediction | Observation |
|---|---|---|
| Remove the slug in the hundreds arm | 99999 + 1 gives 99000. The hundreds still turn but cannot lift the thousands sector. 99 + 1 still gives 100. | 99000 and 100 |
| Cut off the units arm, taking its slug with it | 9 + 1 gives 0, 99999 + 1 gives 99990. No blow reaches E. 8 + 1 still gives 9. | 0, 99990 and 9. Warning still |
| Remove the units warning lug | Same three readings. E turns but nothing picks up the wire. | 0, 99990 and 9. Warning turned |
| Leave the wires up during the sector stroke | 89 + 1 jams as the tens slug approaches the raised rear finger from the side. 88 + 1 still gives 89. | Wedged at rear finger 1 and slug 1 on C, then 89 on the control |
| Remove the sector supports | 99999 + 1 gives 99990. The raised teeth fall clear before the stroke. 12 + 3 still gives 15. | 99990 and 15 |
| Omit the warning reset | 9 + 1 first gives 10. Add 0 without disturbing the machine and it gives 20. The units warning stands under its wire again. | 10 then 20. Intact control stays at 10 |

## Basis and scope

[Bromley, *Charles Babbage’s Analytical Engine, 1838*](https://doi.org/10.1109/85.728228), pp. 32–37 in the 1998 reprint, especially 33–34 on the wires and 37 on the order of work. The loose slug can bridge the space between two wires. The stepped order is important because the wires must be clear when the sectors turn. Our own swinging shelves retain raised sectors. Our test is for motion, without forces, elasticity, wear or evidence of manufacturability.

## A · What went into the trial

Astra 6.3 in Codex, 27 December 2026. The damage predictions were written before the first damaged run. Each row matched. Read leading zeroes on the extra wheel as padding. The sixth cage is a witness for overflow, so 99999 + 99999 can be checked in full.

- In `machines/web/machine.mjs`, every contact surface is one or more round extrusions. These let the solver use exact circles instead of sampled edges. Our pin teeth, 101.6 mm pitch diameter, 73.025 mm plate spacing, 12.7 mm plates, 10 mm travel and 9-pin sectors make a test rig. The sizes take cues from the project’s Plan 27 notes. They do not reconstruct a single historical version.
- A gives each F shaft a prescribed input travel. One arm strikes a freely turning warning on E, whose offset lug can lift a guided wire. One finger reaches a sector shoe. Its neighbour reaches the next slug, if present in its path. Every slug slides independently inside its arm. Clearances in this vertical stack are idealised to zero. A 3 mm shelf swings into the space below a raised shoe and above a low one. The shaft C turns all sectors together. A jaw on each side centres the teeth at the end of each transfer. A comb returns the warning heels. Nothing selects a sector by name or by reading a digit.
- `contact.mjs` receives the bodies, allowed directed contacts, travel, guides and free coordinates. It uses the previous height order to distinguish a lift from a sideways blow. It separates circles on the follower’s orbit or reports a jam. Gravity tries 0.65 mm per step, stopping on metal or at a guide stop. Closing the constraints to equilibrium within each step lets a whole stack rise together. An unresolved pinch after 32 passes is a jam. Axes are fixed in plan. Frictionless loose angles stay where last pushed.
- Intersections use 0.00000001 mm tolerance. The 1.55 mm maximum centre travel per step is smaller than the thinnest working feature across. The largest observed was 0.951 mm. Bores are checked over the rods’ swept height. This is a bounded discrete contact calculation for the declared working pairs. It is not continuous collision detection of grazing contacts or a test of every structural member against every other. The bearings, rigid bridges, drive links and frame are ideal constraints. Neither strength nor the energy needed to lift the stack is tested.
- The second solver `probe.mjs` works from a fresh JSON copy of the same fixture. It visits pairs in reverse, searches for clearance on both sides by trial moves and bisects. It imports no machine or first-solver code. It shares the contact list, guides and timing, so it checks the numerical method, not the historical design. Digit reading and ordinary addition for comparison stay outside both solvers.

### Reproduce A

Use Node 22 from the repository root. `node readings/codex/test.mjs all` runs the six commands below. The two-digit sweep has a third cage for overflow.

| Command | Observed |
|---|---|
| `node readings/codex/test.mjs pairs` | 10,000 of 10,000 right, 00 to 99 in both slots |
| `node readings/codex/test.mjs random` | 1,000 of 1,000 right, seed 280196 |
| `node readings/codex/test.mjs hard` | 6 of 6 in test order, 100000, 199998, 010000, 099999, 100000, 100000. All 48 samples of C agree in phase for 99999 + 1. A pinned wheel, blocked bore and oversized step each stop the solver. |
| `node readings/codex/test.mjs half` | 100 of the same random pairs plus six hard pairs. All 106 final states agreed to within 0.0000001 mm or radian. |
| `node readings/codex/test.mjs damage` | Six kinds, 14 readings or jams as predicted above |
| `node readings/codex/test.mjs second` | 104 of 104 on three cages. Largest final coordinate difference below 0.000000000006 mm or radian. |

`python readings/codex/figures.py` needs Matplotlib and Node. The two plots use the solver’s recorded poses.

![Five lifted sectors with and without the hundreds slug](../machines/pictures/five-sectors.png)

![Order of the lift and stroke](../machines/pictures/stroke.png)

## B · Independent check of the Plan 27 loops

Run `python readings/codex/plan27.py` with SciPy. Reference for the gear counts, pitches, approximate orientation, three comparison tables and later corrections is [Tim Robinson’s Plan 27 article, 4 October 2026](https://blog.plan28.org/2026/10/resolving-problem-concerning-gear.html). I read it before solving. This is a different calculation using his inputs, not a blind reading of a drawing.

Teeth and pitches alone leave two freedoms in a five-sided loop, even after fixing L and S. For each adjacent pair I set the distance to the sum of the pitch radii, giving 5.4, 3.4, 5.5, 3.9 and 5.5 inches. I solve for the Cartesian centres of A, G and J. Along each joining line I propagate a tooth phase to the next wheel so that the two facing phases add to half a pitch modulo one. A closed circuit must return the original phase. Approximate coordinates select the local branch. I fixed A’s interior angle for the first two trials as Robinson did, changing the reference tooth from S facing G to L facing down. For the third I freed A’s angle and put a tooth of A on the vertical as well. The five individual mesh errors and all distance errors then fall below 1e-9 pitch or inch respectively.

Angles in degrees. Each cell gives my solution followed by **my value minus the printed value**.

| Table | A | G | S | L | J |
|---|---:|---:|---:|---:|---:|
| 1 | 50 fixed | 157.11909 (+.00109) | 93.32213 (−.00097) | 73.57671 (+.00081) | 165.98208 (−.00102) |
| 2 | 50.45 fixed | 156.74406 (−.21474) | 93.52745 (+.18485) | 73.97552 (−.16448) | 165.30297 (+.19437) |
| 3 | 50.44713 (−.00077) | 157.15879 (+.00239) | 93.17126 (−.00184) | 74.28859 (+.00069) | 164.93423 (−.00037) |

As a separate diagnostic I held each printed A and L pair and recovered the other angles geometrically. All fifteen are within .00010° of print. The phase misses on returning to the first tooth are .000206, .000882 and .000443 pitches respectively. In Table 3 the second path misses by .000082 pitch. Table 2 is unusually sensitive. If I hold L at 74.14° and demand exact mesh I get A = 50.448469°, still 50.45° to two places. The larger differences above are real under an exact 50.45° constraint. They do not establish an error in the layout.

- My Table 3 span is 16.959377 inches, or **53.983373** pitches at π/10, agreeing with 53.983. It misses 54 by .016627 pitch. With .3141 inch it is 53.99356. With S five inches below the rack I get A 6.62956 inches below. I have excluded ′B and ′B1 from the check. Robinson says their positions changed after the first calculation, so the prose offsets are unsafe as working data.
- I infer 48, 28 and 20 teeth at 8 DP from the large L and adjacent 3.5 and 2.5 inch circles in Figures 7–8. Solving the three distances and rotating that triangle around L gives **18.784967°**, .004967° above the quoted 18.78°. The solutions either side are 15.034967° and 22.534967°. The approximate orientation selects the middle one.
- The check concerns simultaneous alignment at rest. A closed odd loop of external gears cannot turn while all five contacts remain engaged. For transfer one needs separate input and receiving wheels on A.

## C · A complete addition with a second register

Run `node readings/codex/addition.mjs`. The construction is in `machines/web/transfer.mjs`. Each source digit sets a wheel angle. One arm per level on a common shaft swings back 324° every time. Each arm meets its pickup pin at a different point. This is the only drive for the transfer. The tests compare the entire list of shaft strokes for different inputs. The source wheels finish at zero.

I took the third solution in B. At each of five levels the two A wheels share a centre but turn separately. The source drives G, then the small S. The larger S and L mesh on a second plane, then the small L drives J and the receiving A on a third plane. The receiving A shares its angle with the smaller F of A’s trial. The gear train is in a separate stack above the carry with ideal couplings. This avoids claiming space for nested shafts, clutches or the frame. The solver gets round pin teeth at the computed centres and phases. There is no gear-ratio motion in the solver. All these forms and the pickup mechanism are our own.

G, S, L and J are centred in succession by pairs of jaws. J then rises 8 mm out of mesh, the receiving register centres and the carry runs. Finally J returns. I measure the lost angle at the receiver just before E rises against the input travel. These errors belong to our tooth shape and play.

| Trial | With locks | Without locks |
|---|---|---|
| 100 single-digit sums, overflow included | 100 of 100 | 100 of 100 to nearest digit |
| Largest transfer shortfall | Below 0.000001° | 0.310479°, about 0.551 mm on the 4 inch radius |
| Six hard five-digit sums | 6 of 6, also 6 of 6 at half steps | Only 1 completed. Three jammed on lifting E and two when J returned. |
| Random five-digit sums, seed 27028 | 160 of 160 | Not run |

Separately moving the units pickup, large S pins or J pins out of reach made 9 + 1 read 09 each time. This tests where the second input comes from. The different test counts in A and C matter. Only the prescribed-input version has the exhaustive two-digit sweep and second solver check.

## D · Turn the mechanism

Open [the standalone workshop](../machines/web/index.html) with a WebGL 2 browser. Start with **99999 + 1**, choose **Hundreds**, then **Lift**. The red slug is now above its resting place. Choose **Hold** to see the wires down while the sectors stay up. Choose **Finish**. Remove the hundreds slug and repeat. The two readings are 100000 and 099000. The switch physically removes that contact surface when the page rebuilds the trial.

- Type either operand up to five places. A change runs the wheel-driven trial again. The handle, slider and Play button select samples from that run. Drag the handle clockwise, tap for 30°, or use the arrow keys, Home and End. The dial spaces out the short strokes for inspection. It is not a historical timing scale. The displayed reading rounds the instantaneous wheel angles, so use the reading at rest.
- Drag the view to turn it. **Transfer** shows the separate upper gear stack. **Carriage** shows the lower stack. Intermediate plates can be hidden to expose the lift. The structural audit below now includes the numbered drums, webs, bushings, collars and connecting members. The lever drive, force balance, nested sleeves and all clearances outside the declared pairs remain open engineering questions.
- Rebuild with `python readings/codex/build.py`. This packages the local MIT-licensed Three.js and room lighting, plus the tested motion modules. I decoded the embedded modules and compared them to the sources, allowing only the local import name change. The file embeds its dependencies. The bundled library and its notice are reusable when rebuilding this file.
- Inspected in an isolated browser at 1440 × 900 and 390 × 844 over loopback. Checked playback, dial tap, End, phase jumps, camera tabs, plate visibility, the two readings above and a custom 12345 + 67890 giving 080235. Phone dimensions are emulated. Physical touch, direct file opening and continuous pointer drags were not exercised in that renderer.

![The workshop and its handle](../machines/pictures/workshop.png)

![Hundreds slug up during the lift](../machines/pictures/lift.png)

## A2 · Room for play and a forty-place trial

The revised forecasts are in `predictions.md` in commit `ae79e64`, before the experiments. The earlier zero-play and 32-pass descriptions in A apply to the first trial only. Claude’s check reproduced contact of the rear finger with the arm and two pairs of crossed gears and jaws. I moved the arm and feeler to 42–46 mm, bored the arm to radius 2.4 mm for the 2.25 mm slug, moved the G and J forks by seven and minus eight teeth respectively, and thinned and lowered the shelf to 20.25–22 mm. It clears an idle 20 mm shoe and catches an underside at 22–24 mm. Under load the sector settles at 8 mm travel with 4 mm of tooth overlap. The original upper limit of 32 constraint passes gave a false jam on the 32nd shoe. The limit now allows at least a pass per candidate contact plus one for convergence.

Run `node readings/codex/play.mjs`. With input as text, both chains of nines gave a one followed by the full string of zeroes. A uniformly short stack loses one slug length per intervening place. Five places pass at 0.500 mm short and jam at 0.501. Forty pass at 0.05128 and jam at 0.05129. Bisection brackets the boundaries at 0.499998–0.500001 and 0.051281–0.051284 mm. These are geometric limits, with no safety factor. All six extra damage cases in the forecast file gave the expected readings, including a usable 0.1 mm short slug.

`node readings/codex/all-pairs.mjs` uses a height sweep independent of the contact list at every sample. Six complete wheel-driven additions passed across 1,527 poses each, covering 184 working members with 4 mm nominal guide engagement and no penetrations. The bore is tested explicitly, including a deliberately undersized hole. The audit treats overlapping pieces of one declared rigid union as the same member and checks its coordinates. This is a sampled test. The additional structural members of the viewer are reported separately below.

After A2, `node readings/codex/test.mjs all` and `node readings/codex/addition.mjs` repeated every A and C result above, including the 104 comparisons, all 160 random wheel-driven sums and the five expected unlocked jams. `python readings/codex/build.py` repackaged the revised solver.

## D revision · One list for drawing and testing

Run `node readings/codex/workshop.mjs`, `python readings/codex/figures.py` and `python readings/codex/build.py`. The two plots now identify the trial alone. The numbered drums, connecting arms, axles, posts and bored plates now come from `members.mjs`, shared by the page and the all-pairs test. A fork on either side of a pin runs on posts through plate bores. Pointers rise from the upper surface of the plates. Rounded links use unions of overlapping circular sections. For the check, each tooth and each web of a rigid union must be joined to it. The holes are tested as holes. The supports are ideal bearings and drive constraints, without a linkage from every sleeve to a motor.

On 99999 + 1 and 99999 + 99999, all 948 sections passed at all 1,527 samples. With the hundreds slug removed 947 sections passed and 99999 + 1 gave 099000. This includes plates even when hidden. The new check exposed an outrigger in the path of a rotating slug, the reset sleeve crossing a link and posts in the large L wheel. A close view also caught a misplaced bridge. I moved those parts and repeated the checks. The drawings use tessellated surfaces. The audit uses the exact circular sections at sampled positions, without checking between samples.

## E · Multiplication ordered by metal

Choose **Multiply** on the same page. Enter up to three digits and two digits. Select an order beneath the inputs or turn the handle. Switch between Barrel and Carriage at the same instant. One revolution of the display handle spans the whole program.

The multiplier sets the stud positions. Each row moves 18° in two parts. The barrel rises, turns through 12° while the studs can strike rollers, withdraws, then finishes the other 6° after the stroke. On either track a hit swings a lever under a clutch and the lift brings its key between two drive pins. The fork always swings 28° and back. With no stud the key passes below it. The two measured output angles drive the input and the vertical shift. The cycle schedule is identical even with missing studs.

A small separate bank of coaxial pins takes the source setting every cycle. The shift output raises that setting one pitch through an ideal rack. Only pins at matching heights can pass their travel into the A2 carriage, whose actual angles persist from row to row. This is a reduced input mechanism for repeated use, separate from C’s single-use gear train. I assume rigid transmission between the test rigs, retention of the shift on the return stroke and a reproducible source setting. The page shows the barrel and carriage. The selector bank and the intervening links are not drawn. All these arrangements are ours. This demonstrates a multiplication ordered by contact, without establishing how an original machine would have multiplied.

Run `node readings/codex/orders.mjs`. Seed 270203. 100 of 100 single orders, 100 of 100 triple orders, 100 of 100 random products and five boundary cases passed. The fully populated 19 rows passed the clearance and connection checks at 135 poses each. For 12 × 34, the orders gave four strokes of 12 then three of 120, finishing at 408. As forecast in `ae79e64`, removing the shift stud gave 84, removing just the second units stud gave 396, and 12 on three rows with the middle stud out gave 24. Chromium showed 408 and 89817 for 987 × 91. I checked the desktop and phone layouts and the return to the missing-slug addition.

## F · The 1889 illustrations

The [plate register and measurements](../readings/codex/book-1889/README.md) identify all sixteen subjects. I found the thirteen numbered drawings in a [later volume which explicitly traces them to 1889](https://www.cs.hunter.cuny.edu/~eschweit/49390stuff/babbagePowerComputing.pdf#page=25), and the portrait in [Cambridge’s front matter](https://assets.cambridge.org/97811080/00963/frontmatter/9781108000963_frontmatter.pdf#page=5). The other two are separate witnesses, a Difference Engine woodcut from 1864 and a photograph of Plan 25. I did not obtain the whole 1889 volume. Run `python book-1889/measure.py`. The store wheels are close to Bromley’s four inches, with the axes about 4½ inches apart. Plates 11–13 show the carriage well enough to test proportions. They leave the clearances and timing open.

## G · Borrow and the sign wheel

Choose **Subtract**, then **Test sign**. The first, red window is the sign. With 1 showing there, read the other five wheels as their value minus 100000. In **Barrel**, select **Order** to see which clutch actually turns. The experiment ends with that order, before another arithmetic operation. The same sign and the same five digits select the other clutch when the sign pins are removed.

I used one set of wheels per trial, with the other engraving running 9 through 0. This isolates the borrow and keeps the existing contact path through the wires. It does not give a permanent geared pair of adding and subtracting trains. The first operand sets the corresponding angles and the second sets the input stroke as in A. The extra cage has an ordinary sign wheel. The last sector can rotate it exactly as it rotates any other receiving wheel. The label reader is separate from the mechanical decision.

Our sign collar has five studs at alternate divisions. A first 18° index puts the pad in position. The collar rises 6 mm. Only a stud under the pad can raise its key into the path of a finger that sweeps a further 18°. The pad and stud overlap throughout that sweep. The free pad shares the barrel's angle through an ideal one-to-one connection between separate stands. Both outcomes run the same sequence. There is no parity test in the controller. Its next stud acts on either the Add or Shift lever. These are our own experimental links, after the account of running up in [Bromley](https://doi.org/10.1109/85.728228).

| Input | Prediction in `ae79e64` | Observed sign, wheels and order | With pins missing |
|---|---|---|---|
| 3 − 5 | 1, 99998, second | 1, 99998, Shift | same wheels, Add |
| 0 − 1 | 1, 99999, second | 1, 99999, Shift | same wheels, Add |
| 5 − 3 | 0, 00002, first | 0, 00002, Add | same wheels, Add |
| 100000 − 1 | 0, 099999 | 0, 099999, Add | not run |

Run `node readings/codex/borrow.mjs` from the sources. 10,000 of 10,000 two-digit pairs passed, including 5,050 nonnegative results. All 1,000 five-digit pairs passed with seed 270207, including 514 negative results. The first 100 also passed at half step. For 100000 − 1 all five receiving wheels began at sample 147 and moved for 48 steps. `node readings/codex/borrow.mjs quick` repeats the six-place check and twelve all-pair trials, six each with and without pins, covering 436 or 435 sections at each sample. No sampled intersections or disconnected members were found. Chromium at 1280 × 800 and 390 × 844 showed the raised and lowered reader. The 3 − 5 trial gave Shift, then Add without the pins, both at 1 and 99998. This ends the stand-in geometry trials.
