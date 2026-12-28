# Four numbers and a shift of one place

## Two numbers the selector cannot tell apart

In four places, 515 and 516 both start with 05. The fourth multiple of 129 does too. In the [new trial](../machines/selector/README.md) the first four lifters respond and each interrupts its lower neighbour. The fourth train gives off 516. In one case the last wire rises, the count falls to three and restoring one divisor leaves 128. In the other the wheels stop at zero and the count stays four.

[The drawings and notes](../readings/codex/selector/reading.md) constrain what changes and in which turn. [The test record](../readings/codex/selector/results.json) separates 4,995,000 choices in logic from 47 single-place and 16 complete divisions with wheel contact. For 10,879 divided by 23 the new trial selected no axis, then four, seven and three, with no excess subtraction. The earlier trial below used eighteen attempts. This comparison excludes preparation. It gives no rate in seconds.

Selection and registering are discrete. The program reads two wheel positions, moves the model wires in steps and supplies the connection to one train. The wheels still have to form, transfer and subtract the multiple. The physical selector needs a stroke that clears eight pinions and puts just one in gear. A correct digit is insufficient evidence. One broken connection gives three on the quotient and leaves the fourth table counter at three instead of four.

## The earlier repeated-subtraction trial

The same wheels which gave 10,879 for 473 times 23 now divide 10,879 by 23 and give 473 with nothing left over. The mill tries one place at a time until a wire rises above the last wheel. It then puts the divisor back once. To do that it must first set the result on a different row of marks. We used spare wheels to hold the number during this pause and left the count and the orders to the program.

![100 divided by 33, both readings of the wheels and the missing pause](../machines/pictures/division.png)

[Run the division](../machines/division-1837/README.md) · [A/051 and the top wire](../readings/codex/division/reading.md) · [Six examples and three faults](../readings/codex/division/examples.json) · [Checking the pause](../readings/codex/division/pause.json)

**[1,000 of 1,000](../readings/codex/division/total.json) quotients and remainders agreed with integer arithmetic.** They include 39 divisions by one and 145 with a divisor larger than the dividend. Fifty-five left no remainder. The checks followed 10,595 subtractions, 2,571 corrections, 4,142 changes of scale and 3,142 shifts of the divisor. There were 656 zero places, including leading trials. The two divisions by zero are separate from that count.

For 10,879 the first subtraction tries 23,000. The top wire rises and the correction leaves the original dividend. That place contributes a leading zero. The next three places keep four, seven and three subtractions. The machine needed 18 attempts, including four that went too far. The seven changes of scale include three returns to subtraction.

The first input comes from row 3. The second moves between rows 1 and 2, up to align, down from place to place, through G to take away and J to put back. On the pause the carriage gives off to a separate train by turning S. Its short pinion J receives alone. The arm clears the other set of lugs, then the spare wheels empty back into the carriage. The program copies changes in angle between trains from the instant of engagement. It never uses the reading of a wheel to set another one.

**What fails.** For 100 divided by 33 the first attempt at 330 needs the pause too. Skip that one and the wheels read 99000. Complete it and miss only the units pause and they read 99901 instead of 00001. Neither failed correction raises the wire again. Ignoring the wire during subtraction reaches the trial limit. For both 17 and 0 divided by zero the wheels keep the dividend. Twelve subtractions give no warning, so the outside limit stops the run and returns no answer.

**Checks on the mechanism.** Four successive changes of scale with all ten possible digits held 0987654321 throughout, with the spare row empty after each. At 25,996 poses there were 1,333,080 checks of tooth pairs in the spare train and between S, P and D. The first run of 10,000 divided by 9,999 at 0.02-inch vertical increments exceeded the allowed quarter degree for D during entry of a peg. Reducing the increments on the two trains to 0.005 inch gave 1 remainder 1 without loosening the limit.

On giving off, D turns forward, P back and S forward. Searching those flanks in the known direction accelerates the stroke. Against the preceding two-way search in f096924, the greatest difference in 85,080 readings of D, P and S across both scales was 0.00000123 degree or less. The locking wedge still searches both sides. The ten tests of the page worker and all 240 table products passed again. The local page still shows direct multiplication and subtraction. Division is a separate trial.

**Boundary of the result.** A/051 describes a number coming from a selected multiple. This trial uses repeated subtraction. The lifting wire and transfer contacts work inside the model. The link to the control, the count, the spare train connection and the pause sequence are our choices. There is no measured placement for a quotient register or its drive here. The trial covers unsigned integers, a single length of wheels, and no timing claim.

## A multiplication table that survives a second operation

The mill used 237 twice with the original number already gone. Two sets of table wheels held 237 and 474. Sweeping them clear in between made the second product zero. Cutting off the return from the carriage instead gave 464 while the carriage itself still showed 474. The wheels make the numbers through contact, but the program connects their separate shafts and selects which multiple to use.

[Read the drawings and predictions](../readings/codex/table/reading.md) · [Try the table](../machines/table-1837/README.md) · [Results and store readings](../readings/codex/table/results.json)

The two rows in the first table on L/001 image 3 call for V5 × V1 into V7, then V5 × V3 into V1. In the first trial V5 holds b′ = 237, V1 holds a = 1 and V3 holds c = 2. V5 has been erased by the second operation. Both source rows and F are also clear. Only the table supplies the factor. The store here is a record of the operations in the test. The second trial with nine axes gives 2,844 and 214,011 for a = 12 and c = 903. The zero place steps the table without selecting an axis.

A further 24 tables worked through 216 strokes of table making. All 240 products matched, along with all 545 intermediate readings, including 61 zero selections. Each table was used ten times. After each use the nine multiples were checked, along with every spare row. The same mill step of 0.15 degree is used throughout. A trial at twice that increment tripped the carriage's check on excessive motion in one step and was discarded. The ten trials of the local page worker still pass.

The table's receiving pinion now engages one row alone during the entire transfer and carry. We used two rows of the four-row mill. The timing, gearing of distant shafts, lifts of the selector and return round the ends of the table remain open. The program supplies equal angular travel, selector differences, separate shifts and a rewind, with room above for every digit. The carriage acts on every partial sum. This tests the dependence on keeping a table. It establishes neither the physical fit of Plan 16 nor the particular design meant on 4 August. The earlier mill and the local multiplying page still use repeated addition directly.

## One long pinion for both trains

**The carriage gives 10,879 for 473 times 23 with one long wheel where our first trial had two.** Babbage drew that wheel, S, beside the carriage in December 1836 and in the plan of March 1837. Lifting it moves the number down a place on the very pass that adds it. The model combines those sheets with the smaller number wheels of April, with our own choice of where their shafts stand. The program still gives the orders, and the drawing leaves the stop and part of the frame uncertain.

[Try the mill](../machines/mill-1837/README.md) · [First measurements and the text on A/041](../readings/codex/one-s/first.md) recorded in `a47bc2f` · [Comparison and predictions](../readings/codex/one-s/predictions.md) recorded in `edba099`

![Measured axes and working outlines at several heights](../machines/pictures/mill-plan.png)

### What the sheets settle

On A/041 the blue wheel L meets S, and S meets P. The upper and lower trains on A/046 repeat the route through P to D. The two independent readings agree on that and on the change from 16 holes here to 14 on A/048. They differ by up to 4.7 pixels at the lower L, where several rings cross. The [earlier reading by Claude](../readings/claude/one-s.md) sees minus half an inch on L. The sign and which part travels are uncertain to me. L stays level in this experiment. S rises half an inch as in the carriage section. Its long teeth cover the whole .301 inch of P throughout. The least margin at the upper end is .271 inch.

The two rows on each long pinion have 32 teeth. The broad diameter is four inches at eight teeth to the inch, the fine 3.2 at ten. Those counts follow the centres and holes on A/041 and A/046. In [layout.mjs](../machines/mill-1837/layout.mjs) both profiles use paired points on the first tooth of the fitted carriage S, repeating that shape 32 times. This evens out differences between teeth on the print. L has the heights of the two broad rows of Plate 8. The 16 holes and peg orbit take the 16/14 scale of the 14-hole arrangement, leaving the peg and throat widths, spindle and axial travel as before. The earlier frame limits the peg stroke to .50 inch.

A/046 has an eight-inch central wheel. This is a trial with the four-inch, 40-tooth A, the two 20-tooth short pinions, the arms and cage of A/048. Their angular places are ours. Each stands 2.605 inches from its long neighbour. In coordinates from S towards L, the rays to G from S and J from L are −52.128° and −89°. The distances to A follow Plate 8. The resting angles centre the measured tooth gaps. A least squares fit of the upper S, P and D on A/046 to the carriage gives a bearing of 17.215° from S to L. The mill uses 17.2152° with L at (9.8544, 2.4686) inches from D. The four discrepancies are .0188, .0341, .0163 and .0518 inch at S, P, D and L. The extra decimals reproduce the fit. One pixel is about .026 inch.

The bridge and spindle at S come from the carriage. The other lifting plate, its rods and guides drop out. The L thrust bracket faces outwards, with its outer step extended by the increase in tip radius. The peg carrier lengthens only between hub and pin, keeping the old overhang. These are our changes. They leave .0693 inch at the step and .0344 at the rim. The edge of the carriage plate beyond the eyes of the bridge is still unresolved. The earlier fitted relief, bevel leads, lock wedges and cropped shaft ends remain. Neither wear nor forces have been calculated.

### The order on A/041

| Stroke | What runs here |
|---|---|
| Set the row for adding or taking away | The central arms bring D to that zero. P comes up before a counted transfer. |
| Give the number | The arms sweep. J gives through L and S for adding. G on the register side gives directly to S for subtraction. P transmits to D. The receiving set keeps the number. |
| Lock and withdraw | The wedges finish the transfer. The selectors leave A. Pegs hold L through the change of height, then release it. D locks and N levels. |
| Move the carrying axis G the opposite way to clear h | This new reverse stroke precedes E. G parks halfway along its 36° stroke and returns 18° to the measured entry orientation. The park is ours. There is no contact measurement for h against C. |
| E lifts the selected sectors, then descends | A wire, or a chain of wires, lifts the sector above. As in the previous carriage, the counterweight rule holds it after the wire falls. The return before carrying follows the arrows as read, with uncertainty at the bar of the table. |
| Carry one figure | The lock opens. G turns 36° from entry. Raised sectors drive S, then P and D. S turns L back while the number wheels are free. The lock closes. |
| Get clear, return, rise, unwarn | G lowers .6 inch, returns to its park below the stop, and rises. The program returns the levers and lowers P. Babbage names cams on A for the return. The cam drive and locking orders remain external. |

The old carriage had no opening reverse stroke and returned all the way after lowering. Starting 18° farther back and keeping the same **length** of working stroke also gave 18 and 9,999 on the two small trials. The prediction that it might add half a place was too strong. A numerical answer cannot settle the park, h or C. The altered notation, the signs on the short arrows and several letters in the [transcription](../readings/codex/one-s/first.md) still need a larger sheet.

![Where the shift belongs](../machines/pictures/mill-shift.png)

| Pass | First set | Second set | Carriage | Carry received at |
|---|---:|---:|---:|---|
| Clear | 4,730 | 0 | 0 | — |
| 1 | 0 | 4,730 | 4,730 | — |
| 2 | 4,730 | 0 | 9,460 | thousands |
| 3, S raised during transfer | 0 | 473 | 9,933 | hundreds |
| 4 | 473 | 0 | 10,406 | hundreds, thousands, ten-thousands |
| 5 | 0 | 473 | 10,879 | — |

The change of height now belongs to pass three. Moving it to pass two gives 6,622 as predicted. A zero in the middle or at the end needs a transfer with P down to restore the number to its proper place. Counting the middle transfer in 23 × 101 gives 2,553 in place of 2,323. When the multiplier itself is zero, clearing suffices.

### Trials and limits

Run these commands from [one-s](../readings/codex/one-s/first.md). The JSON beside each script records its result.

| Command | Observation |
|---|---|
| `node random.mjs 5` and `node random.mjs 10` | 1,000 products and 1,000 subtraction runs correct. 8,773 working passes checked, including the empty and retained sets and every intermediate reading. 41 idle transfers, 565 negative differences and 257 ten-digit products. Largest product 9,507,338,190. |
| `node motion.mjs` | 82,183 poses of eight calculations. 1,630,385 checks on both walls of active register meshes. Maximum interpolation excursion below .000002°. S agrees in both trains on every step. Sector faces are tested beyond the .107 inch lead, the neighbouring flanges at every common height. |
| `python space.py` | 131,980 comparisons of the new neighbours over the full travel, including adjacent bays and the top coupling. Only the 19 intended or potentially touching pairs remain for the motion test. The pointed pegs use the actual mouths and throats. Same-body unions and unchanged interiors of the earlier machines retain their previous checks. |
| `node damage.mjs` | J replaced by G reverses the drive and jams the warning lever. Pegs held during the carry stop 9 × 2. Without them 9 × 2 works and all five shifts jam. The first misses by .02538°. The second wire removed gives 10,099 for 10,000 − 1. Removing the second slanted block gives 8 for 9 × 2. Their opposite partners have no effect in those trials. |
| Same damage test | A working tooth removed from L or S delays S by up to .12968° and D by about .102°. All thirteen cuts still give 9 on 9 × 1. A distant cut has no measurable effect above .00001°. At 3.75 and 3.90 inches the tips reach below the roots. At 4.00 the product is right, at 4.20 the carriage stays at zero. Halving the register increments gives the same 10,879. |
| `node worker.mjs` | 129,994 complete poses and 22,490 pairs of sampled rows. All rows match the two machines, including pass boundaries. The slowest pass here was 415 ms, including initial setup where applicable. A stopped pass and an invalid request leave the worker usable. |
| `python measure.py` and `python -B figures.py` | The first needs the museum files on this PC. The second uses the measured points and working sections only. |

This supersedes the older [joined.mjs trial](../readings/claude/joined.mjs) and the two-S assembly described below. Keep both as records of how the connection was found. The historical account and the limits of each earlier experiment refer to its own geometry.

## Multiplying with the wheels in gear

**473 times 23 leaves 10,879 on the carriage and 473 on the number wheels.** The number travels between two sets of wheels while the carriage adds it, first in tens and then in units. When the carriage carries, its teeth turn the long wheels back without disturbing the number. Babbage drew the working parts on separate sheets, and we chose how far apart to put the two machines and when to move them. The drawings leave one edge of the carriage frame open to question, and the orders still come from a program.

[Run it and use the worker](../machines/multiply-1837/README.md) · [Predictions](../readings/codex/multiply-1837/predictions.md) committed as `a267f61` · [Tests and records](../readings/codex/multiply-1837/README.md) · [Earlier joint study](../readings/codex/joint.md)

### How the number gets there

The same broad teeth work in both directions. L from Plate 8 has 28. S on the carriage in Plates 11 and 13 has 32. Call the latter S32 to distinguish it from S28 inside the transfer frame. The two shafts keep their heights throughout. S28 shifts up .47 inch to change which broad row it meets. On a descending pass the carriage sees L at the height the number **leaves**, even though the other set receives the number one place lower.

| After clearing | Source and destination | On set 1 | On set 2 | On the carriage | Storeys that received a carry |
|---|---|---:|---:|---:|---|
| Start | 473 set one place high | 4730 | 0 | 0 | none |
| 1 | 1 to 2, level | 0 | 4730 | 4730 | none |
| 2 | 2 to 1, down | 473 | 0 | 9460 | thousands |
| 3 | 1 to 2, level | 0 | 473 | 9933 | hundreds |
| 4 | 2 to 1, level | 473 | 0 | 10406 | hundreds, thousands, ten-thousands |
| 5 | 1 to 2, level | 0 | 473 | 10879 | none |

On pass 4 the last three L wheels turn an additional 24.982°, 24.979° and 24.996° under the push of S32. **The selectors are free of the figure wheels.** The short J still meshes with the fine row of L. S28 is back at its lower height, in mesh with L, and its own short G is in mesh with it. All three of those idlers really turn. Withdrawing them from the figure wheels and taking the pegs out is enough. At neutral there is at least .0516 inch to the nearest figure row and .10988 inch between a peg point and the entrance to L.

The program supplies the initial positions, the left-to-right sequence of strokes and the locks. For 23 × 101, it gives 2300, steps 230 down with P lowered, then gives 23. The carriage reads 2300, 2300, 2323. P still turns with S32 while lowered, clear of D. The final zero of a multiplier needs no further shift. With a multiplier of zero, the initial clearing suffices.

For subtraction, the machine clears to the subtractive marks and enters the first operand from set 3 through J, retaining it on set 4. No carry stroke is needed on entry. The second operand goes from one of sets 1 and 2 to the other through G. This adds S28 to the path to L and reverses the motion of the carriage. Repeating the stroke takes the same number away again. Underflow gives the complement on the available wheels. A sign reader, a barrel, cards and the apparatus to make and use a table of multiples are outside this test.

### What the drawings and Bromley settle

- [TR 166, printed p. 11, scan 14](https://web.archive.org/web/20070831154358/http://www.it.usyd.edu.au/research/tr/tr166.pdf#page=14) identifies Plates 11–13 with A/041 of 4 December 1836. D is reached from the long pinions through P. The source can be a nearby figure axis or come via the central wheels. Another set can keep the number during this very transfer. This supports the route and the return journey in principle.
- [Pages 12–13, scans 15–16](https://web.archive.org/web/20070831154358/http://www.it.usyd.edu.au/research/tr/tr166.pdf#page=15) explain why the carry acts on the long pinions. A second receiver left in gear could receive the carry too. The emptied source has to disengage or it is carried past zero. That distinction matters here. We free both registers while the two broad rows remain engaged.
- [Page 14, scan 17](https://web.archive.org/web/20070831154358/http://www.it.usyd.edu.au/research/tr/tr166.pdf#page=17) describes the two zeros, ordinary entry of the first number and a change of one gearing for the second. His example uses two long pinions for addition and one for subtraction. This assembly uses L and S32 for addition, with S28 **added** for subtraction. The parity change agrees. The actual trains differ.
- [Page 15, scan 18](https://web.archive.org/web/20070831154358/http://www.it.usyd.edu.au/research/tr/tr166.pdf#page=18) contrasts the earlier connection through S with Plan 16[a] through L and a selectable reversing train near P. The proposed assembly reaches P through S32. It demonstrates a possible earlier route. Neither the repeated 28-to-32 mesh, the orientation, a common bedplate nor our stroke orders are specified there. No claim follows that the 1837 and 1836 drawings were intended to stand together in this position.

### What fits, and to what precision

The [independent contact calculation](../machines/multiply-1837/contact.mjs) takes the already fitted L and the 723 vertices of the complete S32 outline. It follows vertex and edge contacts in both directions. At each position of S32 it finds the first obstructing flank on each side of the current space for L. A follower stays where it is until pushed to one wall. To go the other way the solver finds the first release on the approached side. There is no prescribed turn ratio between the shafts. A missing tooth uses direct polygon contact at its actual position.

These are the **existing working shapes**. The [fitting record](../machines/transfer-1837/changes.json) includes .00105 inch of tangential relief per flank on L at pitch radius. The carriage wheel was evened and reduced by one pixel. I altered neither profile for this assembly. The earlier threshold near 3.836 inches in the paper study was for mean profiles before those corrections. It remains relevant to anyone starting from the ink.

The selected centres are 3.81 inches apart, from the proportion of the 3.5565-inch interval on Plate 8 to 3.5. Clockwise from sheet x, S32 sees L at −5.774° and L sees S32 at 101° on its own sheet. Turn the transfer sheet +73.226° and put its origin at (14.194377, 1.502544) on the carriage sheet. L then stands at (9.824270, .901496). This tests the proposed setting, without claiming it is unique or optimal.

| Check | Observation |
|---|---|
| [Both walls, 720 positions per tooth](../readings/codex/multiply-1837/probe.json) | 92,160 full-polygon checks, just inside and outside each limit by .000001°. All agreed. Largest midpoint interpolation error .000336° on L. |
| [Play over a full return of S32](../readings/codex/multiply-1837/edges.json) | .30017–.39546° free on L, .25443–.34662° free on S32. Neither limiting angle reversed direction. |
| [Fitted cage and carriage](../readings/codex/multiply-1837/room.json) | 534 transfer solids including 329 from the cage, against 100 carriage solids per floor over seven floors. Only the five intended pairs survive 373,800 bounds on full travel. Closest other pair, S32 to the next foot of L, clears by .0971 inch vertically. |
| Seven complete runs, including clearing, addition, idling, borrowing and carrying beyond the frame | 76,327 poses, 381,635 pairs of positions at the five working heights. An independent polygon intersection on all 26,057 distinct angle pairs found a maximum area of 1.50 × 10⁻¹⁰ square inch. This is a numerical residual. |

The broad rows overlap in height from 3.039 to 3.3683 inches above each datum. I bounded all other parts over their full rotations and lifts, filling holes for the clearance bound, and checked actual travels against the bounds. For every remaining pair I intersected the two outlines at the recorded angles. **The missing edge matters.** The plate over a carriage storey occupies heights 3.210 to 3.697 inches. Its opening towards L is absent from the model. A full plate would enter the height of the head and the next foot. We need the outline there to certify a real frame. These checks cover cross-machine contacts of the represented parts. They do not measure friction, deflection, shock, wear or the torque needed to turn the idle train.

### When S32 can move

One clock drives the two solvers. Each motion of the transfer side propagates through the contact before the frame goes out. During a motion led from the carriage the same constraint is solved in reverse. The control schedule reserves the whole train for the current pass until both the carrier and the selectors have finished. It takes no credit for starting the next pass early. Bromley gives 9 units of transmission, 15 for transfer and 20 with carriage. The division within the blocks and the playback speed are ours.

| Units | Motion and observations at S32 |
|---|---|
| 1–3 | Preparing the carriage can move S32 as P rises into D. The pegs are still out then. Subsequent insertion of the pegs under L can make a small forward correction. The selectors move only after the shift. |
| 4–12 | The arms sweep. The teeth of L turn S32, including on an uncounted downward transfer. In the separate carriage tests this corresponds to S entering or turning. Clearing by u with P down leaves S32 still. When giving a number **off** the carriage with P up, u can turn S32 too. |
| 13–15 | The wedges finish the transfer. The selectors withdraw. Peg insertion can turn L and S32 again. The pegs are out before K closes. A closing key can drive D, P, S32, L and the idle train. An uncounted step or entry ends within these 15 units. |
| 16–17 | E lifts the selected sectors. Their bevels could nudge S32 on entry during the rise or at the top. I observed no S32 motion from either stage in these runs. The coupling stays live. |
| 18–20 | The carriage shaft G turns its engaged sectors. S32 pushes back through L. The keys close again. The sectors lower before returning, and P lowers. I saw no return-stroke motion of S32. |

On the tens floor of the first 473 × 23 pass, L turned 76.453° in the sweep and .427° in wedge closing. The two peg strokes together contributed .128°, and P rising returned another .135° to L. The final .736° of the transfer is approximate and shared between several strokes. The test records the actual angles. I used .15° arm increments and .008 of the wedge travel per step for the coupled machine. A .025 increment could move D more than its .25° per-step check permits. I kept that check and reduced the step.

In 48 independent sequences the carriage also drove a free train during giving off. In the seven joined runs L responded 120 times while P rose, 33 times as K closed and 6,654 times during carriage G's turn, counting each moving level at each step. The four figure sets stayed still under all those return motions. Of the 6,654, J followed on 6,628, S28 on 6,654 and the transfer G on 6,607. Free travel accounts for different counts.

### Predictions and results

The earlier trial's totals and proposed position were known when I [wrote down the predictions](../readings/codex/multiply-1837/predictions.md). I used neither its angle tables nor its in-memory changes to run this machine. All arithmetic checks come after the motions being checked. The damage tests name single teeth and wires from zero.

| Prediction | Observed |
|---|---|
| Intact runs keep the source and leave the other set empty. | [Five transfer levels](../readings/codex/multiply-1837/random-5.json) and [ten](../readings/codex/multiply-1837/random-10.json) together gave 1,000 of 1,000 products and 1,000 of 1,000 subtraction runs, 8,831 transfers after clearing. Of the products, 263 had ten digits. There were 573 negative differences, checked modulo the capacity. |
| G in place of J on 3 × 1 should reverse D. | D went +4.843° before the adding cam trapped the lever in the sweep. The direction was right for subtraction, but with the adding row selected it jammed. |
| P up throughout 23 × 101 would add an extra 230. | 2553. |
| Pegs left in should block the carry in 9 × 2. | G stopped against the peg under L on the tens floor. |
| No pegs might pass level and jam on a shift. | 9 × 2 passed. All five stepped examples stopped. On 473 × 23 the first S28 missed the next L by .33582° at the start of pass 2. |
| A working tooth removed from either broad row should lose motion, possibly lose the digit. | The six 9 × 1 trials **all still read 9**. The largest displacement from the intact S32 at the same tick was .4431° for a cut on L, .4504° for one on S32. Other teeth took over. Two far-side cuts on 3 × 1 left less than .000060° difference. Direct polygon search and the interpolated table differ slightly. |
| A missing loose pin or slanted block should interrupt a carry. | Removing wire 1 on the tens floor made 10000 − 1 read 10099. Removing block r number 1 at units made 9 × 2 read 8. In both tests number 0 was an inactive control. |
| At 3.75 inches the tips should bottom. At 3.90 P should sometimes miss after a zero. At 4 the carriage should be out of reach. | 3.75 bottomed. At 3.90, 473 × 23 passed, all four internal-zero tests stopped as P rose. At 4 the sets still handed the number on, with five cleared readings of zero. |

**A qualification at 3.79 inches.** The broad teeth foul at the proposed resting angles there. Change the direction from L to S32 on the wheel sheet from 101° to 101.06° at mounting and the pair fits. The same ten cases passed at that new angle at 3.79 and at the original angle at 3.81 and 3.88, including 9 × 99999 in 45 counted passes. The distance trials test tooth travel. The independent room check applies to the selected 3.81-inch assembly only. [Damage and distance cases](../readings/codex/multiply-1837/damage.json)

The [finer run](../readings/codex/multiply-1837/edges.json) halved the arm and lift increments and doubled the number of contact samples. All seven clearance cases gave the same carriage digits, register contents and receiving storeys at the end of every pass.

### Checks on the two earlier machines and the worker

The original options still reproduce [42,266 individual poses](../readings/codex/multiply-1837/legacy.json) in fourteen comparisons, including four failures. The same test compared final diagnostics and the four saved transfer batches and chains. Both frames passed all 2,600 individual trials apiece and each passed the locked 1,000-move chain. The old carriage suite passed 1,600 cases including a chain of 200. No upper carriage levels were copied in the combined calculation.

The [worker test](../readings/codex/multiply-1837/worker.json) exercised a real module in a second Node isolate. For 50 passes including clearing it compared both tables, row by row, to independent packing of the same poses. All **22,490 pairs of rows** from 129,980 raw poses matched exactly, as did their joins across passes. The longest computation was 425.05 ms including initial setup, and 349.28 ms after the first packet. These are local compute times. They exclude loading, message transit and rendering. The page has a separate integration test to do.

[Commands for each check](../readings/codex/multiply-1837/README.md)

## Earlier work on the separate machines

The following sections preserve the results and open questions as they stood before the combined trial.

Five storeys of wheels can hand a number from any of four registers to any other and move it one place up or down. The arms push lugs and the teeth pass the motion on, including when 38 goes into 47 and leaves **75** because no wheel carries. The machine completed **1,000 moves in succession** with our locking wedges and the pointed pegs under L. With just **.0001 inch of radial play at the pegs**, one upward transfer jammed on the return stroke. I kept an end of L above the top register, corrected small clashes in the traced shapes and left the carriage separate.

[How S changes level](../machines/pictures/transfer1837-lift.png) · [Where a connection could go](../machines/pictures/transfer1837-joint.png) · [Paper study](../readings/codex/joint.md) · [Original forecasts](../readings/codex/transfer-1837/predictions.md) committed as `26d8d97`

## What passed and what surprised me

The seed is 183704. The oracle is in the test harness. A transfer gives the source away. Copying needs a previously cleared receiver. The two unused registers are checked by angle as well as by reading. The bottom place is first in the files. Each cage is 3.697 inches high.

| Trial | Prediction | Result |
|---|---|---|
| 1. Ordinary transfer | All ordered pairs | [1,200 of 1,200](../readings/codex/transfer-1837/batch.json), 100 per pair |
| 2. Shift | Both ways, one end lost | 500 of 500 up and 500 of 500 down with S raised .47 inch. Blank end zero, overflow discarded. |
| 3. Clear | All four selections | 400 of 400, 100 per register |
| 4. Endurance | Under 100 unaided, all with locks and pegs | [One move unaided](../readings/codex/transfer-1837/chain.json). The next lift missed by .232°. Wedges alone also passed one, pegs alone seven. Together 1,000 of 1,000, including 283 up, 284 down and 433 level. Two live numbers made bounded random walks among the four sets. No reloading. |
| 5. Tooth travel | Two teeth per digit through five meshes | [All 150 mesh observations](../readings/codex/transfer-1837/bench.json) passed two tooth spaces per digit to within .081 pitch, testing 0–9 in all three directions. See the crossing test below. |
| 6. Lift S | Under 1° bare, pegs help from at least 5° | Only 4 of 1,281 positive-side settings including zero entered unaided. With ideal pegging all 1,281 entered, even at 12.8°. |
| 7. Cross an inner wheel | Expected 1° to pass | **Wrong.** With the inner and outer wheels restrained, even a free pinion admits only about .061° on G or .108° on J before the two wheels demand incompatible positions. |
| 8. Give 38 to 47 | 75 | 75. Source zero. No carry or connection to a carriage. |
| 9. Damage | Anticipated a lost tooth, a surviving second lug, crossed levels and trouble on the next lift | Two surprises. All 20 individual tooth removals survived. Missing the last 18° spoiled the next clearing stroke without blocking the lift. Details below. |
| 10. Causes and intersections | Every movement driven, possible clashes | The first inspection caught [two kinds of interference](../readings/codex/transfer-1837/audit-before.json). After correction [16,111 of 16,111 changed angles](../readings/codex/transfer-1837/audit.json) had a contact path to a driver. No detected interference above the inspection tolerance. |

**Tooth travel.** A unit through G gave +17.707°, −35.364°, +25.003°, −24.979°, +34.747°, −17.311° before locking. The opposite path left the receiver at −17.274°. The wedge took the receiver to −18° in each case. I counted crossings of the line of centres by both measured flanks and the tooth centre. The increasing-angle flank crossed twice per digit on both members in 150 of 150 observations. The other flank gave 141 of 150, the centre 123 of 150. A tooth already straddling that line can finish straddling it at a different point. No claim of an exact two pitches of free rotation. The file preserves the angles and every count, including the misses.

## The question of the fourteen holes

[Plate 10](../readings/codex/book-1889/plate-10.png) shows two points under L. [Bromley, TR 166 p. 9](https://web.archive.org/web/20070831154358/http://www.it.usyd.edu.au/research/tr/tr166.pdf#page=12) describes raising the pegged axis to couple the long pinions. **Coupling and centring are compatible.** Hold that axis against rotation, raise it .55 inch and let the points turn the loose L wheels as the holes descend over them in relative motion. Release before giving off or the digits cannot turn independently. The timing is our hypothesis.

At the chosen registration the broad square ends admit −.02986° to +.03044° error on the incoming L with S fixed. Two broad courses can be in reach at once for .2196 inch of the stroke. I advanced the upper L in its loose train in hundredths of a degree from 0 to 12.80 and tried the whole lift both ways, with and without the pegs. The .0001° solver guard widens the two static limits by that much. A peg seats through a straight bore about .264 inch across on an orbit of radius .927. At the point, the flare would admit about 13.11°. Adjacent mouths overlap by .0107 inch on this reading. Half the hole spacing, 12.857°, is an ambiguous ridge. The machine refuses to choose a hole there.

**This arrangement has essentially no tolerance in the worst direction.** On the section the shank and straight throat are both 48 pixels across. The ideal calculation uses that fit. The single incoming mesh permits about .000483 inch radial clearance from a 5° initial error. But the adjacent S can already be resting on the wrong flank. At .0001 radial clearance one L remains .00618° off. That passes the first gap, yet S on that level misses the following L by .00618°. The whole 29037 upward trial also jams on return. Treating the larger plan opening as a straight hole gives .01338 radial clearance and .827° residual error. These sensitivities are well below what the ink can settle. The computation demonstrates a use for the pegs, without proving they were made or timed this way.

The narrow end faces of G and J pass a second wheel on the way out. I held the two A wheels, let a pinion roll or kept it fixed, then traversed both directions in .002-inch increments. With the pinion fixed the admissible errors of A were −.03030° to +.03032° for G and −.05380° to +.05427° for J. Freeing the pinion gives −.06062° to +.06065° and −.10761° to +.10858°. The two straight portions briefly overlap. A generous entrance bevel cannot resolve competing demands once both faces are engaged.

## What changed on the way from the ink

[Original measurements](../readings/codex/transfer-1837/observed.json) · [Working model](../machines/transfer-1837/model.json) · [Corrections](../machines/transfer-1837/changes.json)

| Pair | Centre distance | Difference from 3, 2.4 or 3.5 | Tangential relief at pitch radius, each flank |
|---|---:|---:|---|
| A–G | 2.98698 | −.01302 | G .00330 |
| A–J | 2.99563 | −.00437 | J .00380 |
| J–L | 2.39946 | −.00054 | none additional |
| G–S | 2.41445 | +.01445 | none additional |
| L–S | 3.55653 | +.05653 | .00105 on each broad wheel |

- Centres stay on the measured axes of Plate 8. I averaged the two flanks at eleven radii using the individually registered teeth with both sides on ink at pitch radius. A supplied 39 such teeth, J and G 20 each, L and S fine 27 and 26, both broad 26. The dashed lock uses support across the entire height, 20 teeth. Missing stations interpolate between measured ones or use the nearest supported end. Each row repeats at equal angles. The second broad row on L repeats the counted end. That count and phase cannot be read independently.
- For each binding pair I bisected the relief, then checked 2,880 angles per pitch. The table gives the first working .0001-inch increment of total relief per flank under this allocation, keeping A intact. I fitted all five angular registrations together, preserving each long pinion's relative phase. Adjustments to A, G, J, L and S were +.342°, +.047°, −1.134°, +.516°, −.450°. Quantities below line width describe the numerical model.
- The raw fingers and lugs leave **no common park** for the two half-turns. I registered the opposed tip centres of Plate 1 independently, translating arms down 5 pixels and lugs down 3.8, without changing their shapes. The resulting free range is −.264° to +.815°. The starting angle is +.65°. The measured endpoints are in the bench file. I joined measured stretches across breaks in the closed outlines, simplified at .0015 inch and joined the partly dashed carrier edges. The longest gap on support c is .404 inch. Its hidden outline is less certain than a working flank.
- With all pieces present, the idle pinions cut the lock points. I stopped the points at radius 1.8905 instead of 1.91370, a .02320-inch trim, about five pixels. The eccentric peg carrier reaches radius 1.16723. I opened the bore from 1.16666 to 1.1679 so even the polygonal preview contains its sweep. The wedge with straight sides and a radial point is ours. Its nose follows the two measured gap walls. Nothing in the motion solver asks what digit is under it.
- Keeping just five L wheels leaves the top S adrift during an upward shift. Returning from 56789 misses by **.26836°** at S4 against L4, zero-based. The default retains the foot of the L cut by the top of Plate 10 with its repeated coupling, no additional figure wheels. Set `cap:false` to see the failure. This boundary is an assumption.
- The common carrier shafts, support c, posts, shaft ends cut to the stack and turned bores follow the plans and elevations. The .0053-inch discrepancy between L foot and fine course is taken up at the start of the fine course. The square faces of A, J and G use Plate 9. The bevel depths come from the same section. The slope across a flank is a linear approximation to the pointed end or central ridge, with the drawn 10-pixel tip setback for the section view. No new retaining collars, frame openings, sign mechanism, friction or dynamics are modelled.

## Breaks and independent checks

The damage case starts with 56789, 90481, 11627 and 00000. Register 1 gives to 4. Each J tooth in turn was omitted in the units cage. Adjacent teeth still drove the load, with deviations up to .526° on J and .266° on the receiving wheel. The [cut-tooth check](../readings/codex/transfer-1837/audit-cut.json) verified 5,541 movements with tooth zero absent. Losing lug zero changed the giving wheel's unlocked endpoint from −.29348° to −.32819°. The other lug was idle on that stroke. Half lift caught both rows, leaving **67890** on the giver and **99999** on the receiver. Skipping the free turn left the first transfer right, then clearing register 2 at +.430 gave **11111**. Halving the time steps on the intact upward trial still gave 67890.

The solver uses the contact boundaries of rotating polygons, tabulated at 720 positions per tooth for the intact train. A removed tooth uses the individual boundaries. Each newly touched body presses its neighbours. The bore, peg taper, lock flanks and arm exclusions are separate constraints. Input motions are vertical shaft settings, the 162° sweep, the unloaded 18° turn and our lock timing. Locks close while selectors are still engaged, before crossing the inner wheels on withdrawal. The selectors move after S is set. The long wheels are pegged again before restoring S. No arithmetic result enters these operations.

The independent Shapely check examines 230 pieces in 2,772 poses for clearing, level, up and down. Across the 25,149 pairs on different bodies it retained 430,077 candidate comparisons after bounds. It uses full tooth faces even at slopes, an analytic cone against the apertures, and a .00006-inch planar inset on one outline to test penetration. For a changed angle over .000001° a new contact must obstruct the old angle, with a path back to a moving driver. A false 1° turn of L during opening caused two detected clashes and two unexplained changes. These are sampled tests of the supplied bodies. They cannot establish continuous clearance or machining tolerances.

## Running it

From the repository root with Node 22 and Python, NumPy, Shapely 2, Pillow, SciPy and Matplotlib. The last two figure sources also use the standing carriage and the separately credited general plan.

```powershell
python -B readings/codex/transfer-1837/measure.py
node readings/codex/transfer-1837/finish.mjs
node readings/codex/transfer-1837/test.mjs batch
node readings/codex/transfer-1837/test.mjs chain
node readings/codex/transfer-1837/bench.mjs
python -B readings/codex/transfer-1837/audit.py
python -B readings/codex/transfer-1837/audit.py cut
python -B readings/codex/transfer-1837/audit.py challenge
node readings/codex/transfer-1837/test.mjs page
node readings/codex/transfer-1837/test.mjs time
python -B readings/codex/transfer-1837/joint.py
python -B readings/codex/transfer-1837/figures.py
```

[Browser modules](../machines/transfer-1837/). The caller supplies parsed JSON and iterates a generator to completion. The example uses no rendering library.

```js
import {build} from './machine.mjs'
import {pieces, place, section} from './pieces.mjs'
const t = build(model, {
  start: [[7,3,0,9,2],[0,0,0,0,0],[1,2,3,4,5],[0,0,0,0,0]],
  hold: 'ours', damage: null
})
const parts = pieces(model, 5)
for (const p of t.move(1,4,{up:1})) draw(p)
t.read(4) // [0,7,3,0,9]
```

Use `clear(2)` for a clear, omit `up` for direct transfer or use −1 for down. Angles are degrees clockwise, lifts inches up. The pose contains stage, shaft settings and one set of A, G, J, L and S angles per storey. The additional `cap` is the upper L angle. `shafts.hold` runs from 0 open to 1 closed. `place(model, piece, pose)` returns centre, angle and the two absolute heights. Build each piece from its local outline and holes, sampling `section` at the local height limits and any square, cone and lip stations. Treat overlapping flared holes as a union. Supply the same cap and damage options to both constructors. Damage accepts `{tooth:0}`, `{lug:0}`, `{half:true}` or `{noFree:true}`. The first two take an optional zero-based level. The fixture option `pegging` can override the default that follows the hold setting. A jam throws, preserving the last state for diagnosis.

Node 22.22.0 yielded 748 poses for one level transfer in a median **2.47 ms** and 796 for the shift in **2.76 ms** on the measured run. The corresponding 95th percentiles were 3.88 and 4.58 ms. First contact preparation took 138 ms and is cached by model identity. Use a fresh model object after changing shapes. The three calls in the page example gave 2,070 poses with finite transforms. Timings exclude rendering. No phone performance measurement was made.

## The cage around the four wheels

**The frame changes the stroke of the pegs.** A shoulder on Plate 10 reaches .028 inch into the floor of L with the .55-inch stroke of the first experiment. With a half inch it clears by .022 and the register works. The first lifting post is a second warning. The guide shown here clears the swept tips of S by only .0016 inch, and giving it a square back on the far side produces a collision. That back is out of sight on the print.

![A cage through the uprights, and the two long pinions through their bearings](../machines/pictures/cage-side.png)

[The solids and their measurements](../machines/transfer-1837/cage.json) · [Program that makes them](../readings/codex/transfer-1837/cage.py) · [Predictions before fitting](../readings/codex/transfer-1837/cage-predictions.md) in `245f427`

### Bringing the sections together

I used the ordinary cage in [2](../readings/codex/book-1889/plate-02.png), the empty one in [3](../readings/codex/book-1889/plate-03.png), the assembled cut on [4](../readings/codex/book-1889/plate-04.png) and the lower cages in [5](../readings/codex/book-1889/plate-05.png), [6](../readings/codex/book-1889/plate-06.png) and [7](../readings/codex/book-1889/plate-07.png). The sign mechanism at the top is outside this repeat. Each piece points to a source entry with the plate and lines used. The section readings and guide coordinates are in [the first reading](../readings/codex/reading-codex/plates-1-10/). Angles increase clockwise in plan, heights upwards from the top of the lower F. The following dimensions are in inches.

- **Plan.** Keep the axes of [8](../readings/codex/book-1889/plate-08.png) at 213.43 pixels per inch. Align the centre and the key on [1](../readings/codex/book-1889/plate-01.png), matching the 40-tooth tip diameters as before. This gives 216.30 pixels per inch. I kept the two measured post centres and the exposed ears of d. Across 4 the sleeve radius and inside wheel wall are at offsets 168 and 313. Map them to 180 and 332 pixels on 1, respectively. Using 205 pixels per inch throughout would have left the bore in 4 about .0127 too small in radius. The diameters of the turned steps on h follow the cut through them on 4. The concentric lines on 1 alone do not identify their order in height.
- **Height.** On 4 the frame tops are 764.5 pixels apart, about 3.729 at the scale of that cut. The middle black section on [9](../readings/codex/book-1889/plate-09.png), y 1037.5–1130.5 at 186 pixels per inch, gives a half-inch plate. I used the same 3.697 repeat as the transfer. I mapped y 169–272 on 4 to the thickness of F and y 272–933.5 to the 3.197 clear space. I retained the tooth levels of 9 and the working finger and lug heights of the tested machine. Relative to the registered section on 4 the largest discrepancy at the edges of the four tooth bands is .02266, on the top wheel. Before registration it was .0496. The comparison in the JSON preserves the individual measurements.
- **Thrust faces.** This puts e at .72736–.79502, d at 1.53446–1.68428 and c at 2.41889–2.48656. The names c on 3 and c on 9 mean different parts. The webs of the rotating wheels reach the journals inside their rims. Their shoulders sit in the rebates of F or against d. Narrow lips bear on the separators. The back edge of the lowest locking crown now ends exactly on F, moving .0094 up from its original reading. The uppermost crown ends .0149 short of the underside of F. The heel connects it to the bearing. No working tooth flank has moved sideways.
- **L.** The black strip on [10](../readings/codex/book-1889/plate-10.png) at y 1766–1789 lies between the two broad courses. It has a central opening at x 395–657. I set the two thrust faces on the corresponding ends in 9. On 10 the wings of the peg carrier stop at y 1757. Only the narrow part below reaches 1766 and its collar 1776. Restoring those steps removes a .0044 interference. I read y 1693–1703 as a moving shoulder above the carrier. Its height above F is 36/182. The underside of L is at 131/182. The difference, **.52198**, is the limiting stroke on this reading. The .50 used here is our setting. It seats the pointed pegs without changing the order of the motions.
- **S.** On 9 the ends of the lifting support turn up towards the two clamps. I used its perimeter on 8, the levels on 9 and the two inner steps at x 804–859 and 1471–1512. Extending those verticals straight through the whole plan would put both risers in the fine teeth. Behind the visible section I stopped each ledge across the oblique arm at the inward reach read from its post. This cut is ours. The slight slopes on the clamps and journals are linear between the indicated shoulders.

![Plan of the section cuts and working clearance beside the first lifting post](../machines/pictures/cage-plan.png)

**What is missing.** The rectangular ends are cuts. In particular I did not join the section of F at A to those near L or the two posts. Its width at A stops at the wheel shoulder on either side of the centre line. The returns of the separators are missing, with cuts at the half-width of the eyes. I stopped both guides at tangents to the posts. At the first post the dark strip might simply be F behind the post. Extending the strip even as far back as its apparent half-width in elevation takes a corner inside the teeth. A whole frame, with its perimeter and the openings fitted to the long wheels, remains unproved. Each uncertain termination is marked `end: "ours"` in the piece data. The open ends of shafts are display cuts too.

### What holds each axis

Counts are per ordinary storey. A shared F is counted once. Five complete bays have six boundaries.

| Axis | Bearing or support shown | Count and limit of the evidence |
|---|---|---|
| A, inner spindle with sleeve | Central bores in F and the intermediate bridge d on 3–4 | Two guides, the sleeve sliding and turning in them. The spindle ends and its external drive are outside the cut. |
| Four wheels on A | Opposed noses of F for the outer pair, of d for the middle pair | Four short journals. The two thin separators are thrust surfaces. The bridge and the two separator cuts carry on h. |
| Uprights h, left and right | Stepped ends enter F, spacers lie between F, e, d, c and F above | Two fixed uprights, four spacer lengths each. The two end tenons at a shared F are shown as one continuous fill. The fine joint lines do not establish the fastener. |
| J and G | Each short wheel turns on its own sliding spindle | One bore per wheel, **no fixed bearing identified** for either sliding spindle. The two elevations of a pinion denote alternative positions. |
| L | Central sleeve of L around the double lines flanking its shaft on 10, foot carried on the dark land in F | One journal and one thrust seat. I treated the narrow inner sleeve as travelling with the shaft. There is no separate fixed spindle bearing established by the white opening. |
| S | One long journal and runner on the support between the posts on 9 | One journal plus the lower thrust surface. The carrier, runner and inner spindle rise together in this reading. No independent fixed bearing for the shaft is visible. |
| b₁ and b₂ | Steps and clamps on the lifting support, posts crossing the dark frame on 9 | One possible guide per post. The right guide is much clearer than the left. The clamp fastenings and exact guide depths remain open. |
| B | Opening to the left on 3–4, occupied on 5–7 | One opening only. B and the sign head are absent from this five-place machine. |

The journal fits are ideal. Where a rotating polygon meets a round bearing the bore contains the circle or the journal fits its inscribed circle. These small allowances for polygon faces, zero end play, and the lack of friction rule out conclusions about wear or the force required. Our locking wedges remain external inputs with no inferred framing.

### Checks with the cage present

| Check | Result |
|---|---|
| [Transfer and clearing](../readings/codex/transfer-1837/cage-batch.json) | 1,200 of 1,200 level, 500 of 500 each way, 400 of 400 clears |
| [Repeated moves](../readings/codex/transfer-1837/cage-chain.json) | 1,000 of 1,000 with pegs and our wedges. Without both, the second fails as before. |
| [Independent drive and intersection check](../readings/codex/transfer-1837/cage-audit.json) | 534 pieces, 526 poses to clear, 736 level, 712 up, 762 down. All 16,111 changes driven. No detected penetration above the .00006 planar inset in 6,036,565 comparisons. |
| [Conservative sweeps and deliberate faults](../readings/codex/transfer-1837/cage-check.json) | Every pair involving new stock, 121,401 before rejection by bounds. No interference. The 11 original or damaged alternatives all showed a positive volume of intersection. |

The sweep uses the entire annulus reached by a turning part, even where it only moves a few degrees. It takes the full range of **relative** lift over the four cycles, including positions between samples. Parts on one casting have fixed relative angles and were checked together at that angle. This check is deliberately stricter than testing poses alone. It applies to the actual section cuts. The separate drive check uses the previous contact test, now with floating-point centres even at the bottom frame. An integer conversion there initially put off-axis guides in the wrong places.

The predictions of trouble at F, d and both flat ends of the lifting support held. I overestimated how near the upper separator came to the fourth **tooth band**. Its gap there is .02684. The added lip bears directly on the separator. The following are conservative positive gaps, separate from the intentional contacts at journals, thrust faces and guides.

| Faces | Smallest gap, inches |
|---|---:|
| First and second guide to broad S, respectively | .00159 and .01561 |
| d to second and third locking crowns | .00316 and .00452 |
| Support span to the fine course of S | .00530 |
| F journal to upper arm, d journal to lower arm | .00981 and .01232 |
| Upper separator to third lug | .01649 |
| Raised L shoulder to floor | .02198 |
| Fingers to inside edges of both separators | .08259 |
| Bridge arms to J and G | .27452 and .31432 |

### Page and repeat commands

Supply the same combined model to construction, placement and motion. Omitting `cage` selects the original transfer. With it present, `pieces` replaces the flat carrier and returns the fixed parts and the stepped rotating sections as one list. Do not append the bare list a second time. For a toggle on a running assembly, hide `body === 'frame'` to see inside. Leave the stroke unchanged during the run.

```js
const framed = {...model, cage} // parsed model.json and cage.json
const stock = pieces(framed, 5)
const run = build(framed, {start, hold: 'ours'})
for (const pose of run.move(1, 4, {up: 1})) {
  for (const q of stock) drawPart(q, place(framed, q, pose))
}
```

Include the two local heights in `q.shoulder` when sampling `section`, in addition to the earlier bevel, cone and lip stations. Thrust faces meet, so combine stock of the same colour and body where appropriate. The complete page example gave 2,046 poses. Node medians for the timing case were 2.34 ms level and 2.62 ms shifted, excluding drawing. Phone rendering has not been timed.

```powershell
python -B readings/codex/transfer-1837/cage.py
node readings/codex/transfer-1837/test.mjs framed batch chain page
node readings/codex/transfer-1837/test.mjs framed time
python -B readings/codex/transfer-1837/cage-check.py
python -B readings/codex/transfer-1837/audit.py framed
python -B readings/codex/transfer-1837/cage-figures.py
```

## What a first multiplication would show

A first trial could show 473 moving back and forth while a separate carriage adds it three times, then adds 4,730 twice to make 10,879. Babbage drew the wheels that hand a number on, and he described adding the same number to successive rows of a table. Bromley traces the return journey between two sets of wheels while the table is made. Our trial sends the number straight to a running total instead, and a program still adds up what the wheels turn through. We would have to choose the connection, the instant it lets go and a way of skipping a zero without losing the number.

### What the long wheels actually gave

[Predictions, 27 December](../readings/codex/transfer-1837/multiply-predictions.md) were committed in `6a3ac44` before testing. I saw the earlier program when opening the instructions, so this is not a blind replication. My [separate observer](../readings/codex/transfer-1837/multiply.mjs) integrates **signed increments** of every L, including the end above the top, at each pose in the unchanged framed transfer. It counts −720/28 degrees as one unit. It checks the giver, receiver, both unused sets, every L separately, and finally the sum against multiplication. Arithmetic, selection and the strip of orders are outside the mechanism. There is no physical load on L.

| Test and prediction | Result in the [run record](../readings/codex/transfer-1837/multiply.json) |
|---|---|
| Blank receiver, both aids, all twelve ordered pairs, random multipliers up to four digits including zeros | Five storeys **600/600**, 6,265 strokes. Ten storeys **600/600**, 6,256 strokes. Fifty trials per ordered pair per height. At the end the live row held the original shifted once for each further multiplier place, the other row held zero. Neither unused row changed its final angle after a pass. |
| L moves in one sense during giving, then may back up during registration | **No reverse increment** over 9,036,806 poses with both aids. On the first 473, the units L gave 2.971395 at the end of the sweep, 2.989805 as the wedges closed and 3.000000 on insertion of the pegs. The maximum sweep shortfall was .02860533 digit or .73557° of L. Final error below 4 × 10⁻¹⁴ digit. |
| A nought between digits needs a step with output disconnected | 23 × 101 gave 23, **230 skipped**, 2,300. Permanent engagement would count 2,553. Across both groups 186 strokes were skipped at the output. A zero in units takes no stroke, and 913 × 0 left 913 untouched. |
| 19 given into 1 should leave 10 | Yes. No carry between these wheels. The next pass gave 10. Total 29 instead of 38. |
| Losing the high end | 12,345 × 10 left 23,450 and moved the top end by one digit. For × 100 the first 1 was lost and the 2 followed. Only 34,500 arrived. There is no register on the end piece. |
| Enough space to keep a factor need not suffice for the answer | 99,999 × 9 left 99,999 and supplied 899,991. **433/600** and **421/600** answers needed more places than the five and ten tested. For 9,999,999 × 9,999 all 36 strokes fit but the answer needs eleven places. |

If an uncorrected follower accumulated only sweep motion, its shortfall in at least one place would exceed half a digit in **8** five-storey and **49** ten-storey trials. Worst was .78285 digit in the thousands place for 7,503,283 × 6,988. This is the sum of omitted angles. A lock applied each turn could take up the difference. It is not a prediction that a real carriage would miss by that amount.

| Missing aid, same first 120 cases at each height | Five storeys | Ten storeys |
|---|---|---|
| Pegs, expected trouble shifting | 41 completed, 58 stopped raising S and 21 lowering | 41 completed, 57 raising and 22 lowering |
| Wedges, expected trouble selecting | 78 completed, 20 stopped selecting, 15 withdrawing the selectors and 7 withdrawing the arms | Same counts |
| Both, expected most stops | 36 completed, 50 raising, 19 lowering, 15 withdrawing selectors | 36 completed, 50 raising, 20 lowering, 14 withdrawing selectors |

No completed damaged example gave a wrong rounded product. Of those finishing without pegs, 35 per height with wedges and 30 without ended at least one counted stroke off a whole digit. For 5,350 × 96 without pegs, step seven caught S₀ on L₁ raising S by .157 inch. Without wedges an **unused** set moved too. On the first pass of 40,654 × 4 from set four to one, the units wheel of set two shifted .295°. The first run stopped at my unused-wheel assertion. The rerun records that drift as damage and still rejects it with the aids in place.

### Keeping a number, by design

Page numbers below are printed ones. The archive links go to the corresponding scans. Distinguish giving twice within one operation from retaining a variable for a later operation.

| Design and evidence | What remains, and where |
|---|---|
| Earliest repeated addition, reported by Bromley [TR 166 p. 17][t166-17] | The multiplicand is added as often as the current multiplier digit requires. Either the multiplicand or the product can then step. **No sheet or means of preserving that early addend is specified there.** The next paragraph changes to the faster table method. Attributing the later shuttle to the earliest designs would need a dated train or order. |
| A/041, 4 December 1836, M/011–013. Four-wheel series M/001–010 and comparison A/051, 31 August 1837. [TR 165 captions][t165-fig], [TR 166 pp. 5–9][t166-5], [pp. 11–13][t166-11] | Bromley allows another set on the figure axis to take a copy **during** transfer to D. M/009 shows a level transfer, M/010 the change of height. The second row must be blank. In discussing the carry he requires the source to disengage. A row meant to take the result can stay in, a row keeping the factor cannot. |
| Babbage, [26 December 1837 pp. 16–19][tes-2], [p. 25][tes-6], [pp. 36–37][tes-12] | A figure card can be read again. Giving from store wheels wipes them. To retain a variable, send it through the rack to another store axis and back on another operation. The mill can also give out a result and keep it. In multiplication he adds the chosen factor to nine table axes and F, then to eight and F, then seven. All multiples step during selection. The top digit goes round to the bottom. He describes the actions here without identifying the specific pair that keeps the factor. |
| Plan 16[a], A/060 with A/094 a later elevation. Bromley [TR 165 pp. 3–6][t165-3], [TR 166 p. 10][t166-10], [pp. 16–18][t166-16] | In the store a second axis can take the **complement of each digit** modulo ten and reverse it on return, possibly during a long mill operation. Backing the rack with the first axis still coupled would also restore it, but Bromley says this was not used here. In the mill two sets on one axis alternate. The table axes also alternate during stepping. The multiples go round and the spiral apparatus routes high and low digits to different halves of the product. |
| F/074/2, F/094* and variants, [TR 167 pp. 11–15][t167-11] | The clearest case. Bromley reconciles several drafts. In turn 4, Q goes from ′A.1 to ″A.1, the table and F. Turn 5 sends it from ″A.1 to ″A.2 and feeds the remaining eight table axes and F. Turn 6 sends it back. His words are “transferred backwards and forwards”. In turn 12 **both** sets of ″A are left at zero. F clears in turn 13. This makes multiples, not a row of direct additions to the final product. |
| Bromley, [1982][t1982], read in the [1998 reprint pp. 31–32, 39][t1998] | Two sets can be used independently or one can receive during giving. The selected multiple steps with all the others. This is one account in two editions. Its simplified sketches supply no missing dimensions. |
| Menabrea 1842, [London edition 1843, p. 12, translator’s footnote 6 and Lovelace’s Note D pp. 41–42][tmen] | Menabrea describes clearing the columns when transferring. Lovelace qualifies that sentence. Her “Retaining Supply-cards” return the value and “Zero Supply-cards” leave zero. These are instructions observable at the store, not a drawing of how the return works. |
| Babbage, [Passages, 1864, ch. VIII pp. 117, 127][tpass] | Store and mill are distinguished. A column can be reused after its variable is no longer needed. Reusing the column does not explain preservation of its old contents. |

**Were the four rows for the product?** [TR 166 p. 17][t166-17] is conditional. To move a sum and its separately hoarded carries together would require two source rows, two blank rows and, to shift both in a single turn, **two sets of stepping pinions**. M/008–010 show four rows but only one paired L and S train. In the Plan 16[a] account the two rows in the product cage already have jobs as sum and hoarded carries, so the multiples move instead. Two successive shifts remain conceivable with one train. No reviewed sheet assigns that job to this cage. The count alone identifies neither the product nor the multiplicand. Likewise the later table does not prove which value survived to the second operation of BAB L1 in August.

### Where a wheel could reach L

The [height and approach check](../readings/codex/transfer-1837/approach.py) uses the [same solids as the page](../machines/transfer-1837/pieces.mjs), not a whole plate guessed from its section. It tries 3,600 directions, at each of ten heads and eleven feet including the cut end, each selector neutral or in any of four positions independently, S down or up. That is 50 settings including redundant combinations. It excludes only the particular mating band. Moving teeth get their entire tip circles, wedges their stroke, fixed parts their actual footprints. A free direction clears the represented neighbours. A rejected one can be a conservative envelope conflict. No wall outside the sections, shafts of a new joint, tooth phasing, or load is tested here.

| Gauge in inches, z relative to the cage | Reach and obstruction in the [results](../readings/codex/transfer-1837/approach.json) |
|---|---|
| Wide L head 3.0188–3.3683, foot above 3.4981–3.8422 | Existing S28 head overlaps .3414 down and .3321 up. Both selector wheels end below the head even at maximum lift. The foot at the bottom has no lower S28. |
| S32 outside radius 2.09052 at 3.838 centres, down 3.039–3.401, up 3.539–3.901 | .3293 of head or .3032 of next foot. Every wide band can be approached from **65.8° through 133.4°**, clockwise from sheet right at the sampled directions. At 90° even the raised gauge clears nonmates by .265 inch or more. The measured F pieces did **not** close this path. The earlier possibility of a surrounding rim remains unknown. |
| Existing P at rest 1.895–2.196 or raised 2.465–2.766 | **No height in common with either wide row.** A P-sized disc at 2.800 centres can approach the fine band from 54.5° to 196.2°. That spacing assumes two nominal 28s at ten per inch. This is neither a meshing test nor the later plan’s outer-ring connection. |

The free outside of L is therefore useful but insufficient. Raising a .362-inch face across the .1298-inch gap between wide rows briefly overlaps both. It is **not** a neutral position. The [single-mesh study](../readings/codex/joint.md) found a working angular window for 28 into 32 at 3.838 inches only after registration. Those test teeth and the relieved page teeth differ. A whole joint would have to enter, break and remake contact in every row.

### Two connections to test, neither built

Names are local to the sheets. Here S28 is the stepping wheel in the four-row transfer. S32 is the carriage double pinion. G at the selectors differs from the carriage sector shaft. The following are component lists for a **first demonstration**, without a store, cards, product stepping, pending carries or high-end wrap. In both, a person or program would supply the multiplier orders and clear the carriage once. A real accumulator would need enough places for the product and a separate test of the run off the top.

#### Through S as in 1836

| Part | Evidence | What we would supply and what could disprove it |
|---|---|---|
| Two blankable rows A, lugs, sweep arms, lock teeth, G and J | M/001–009, sections and framing in 2–7 | Row choice and timing, our wedges and shaft ends. A register reassigned by the missing mill plan would change this. |
| L28, S28, lifting plates and pins, holes under L | M/008–010 | Keep this stepping pair and use a **separate** S32 beside L. The peg fit, lifts with the frame, and the extra end are our readings. The drawing may instead require replacing S28. Its 28 teeth and .47 lift are not S32’s 32 and .50. |
| Take-off from L to S32, bearing, supports, disconnect | M/011–013 give S32 and supports. [TR 166 pp. 11–15][t166-11] places the 1836 connection at S. Neither gives this assembled centre or a clutch here. | A 3.838-inch test radius, registration, a withdrawable connection or deliberate separation of the two trains, and support openings would be ours. A clash on the other side of S32 or no way out between strokes defeats it. |
| P, D, u, K and the digit train | M/011 and 013. P rises .57 in the working [carriage](analytical-engine-carriage.md). | Preserve P–D contact through carry. The input provided to S by the existing program must be replaced by contact. Mismatched sign or failure of K to centre D defeats the pass. |
| Warning r, N, E and springs, fixed and loose wires, sector M on G, R, end signal | M/011–013 and A/041 as interpreted in [TR 166 pp. 11–14][t166-11] | Same stops, spring and assisted lift assumptions as the carriage trial. A back-driven factor, trapped wire or sector that fails to reset disproves the timing. |

**One pass.** With clockwise positive, our G-first giving turns S28 positive and L negative. A direct mesh would turn S32 **positive**, whereas the present carriage wants **−22.5°** per unit for addition. The isolated pair alone therefore gives the wrong sign. One paper solution for level giving is the reverse path **A → J → L → S28 → G → A**. L turns positive and drives S32 negative, P positive and D negative. This would require new selection orders. With S28 up it steps **down**, so first make any upward step separately with the output disconnected, lower S28, then give level. This extra stroke is outside the trial. A reversing wheel is another untested change.

1. With K holding D, align L, lower S28 for level giving, select J at the giver and G at its empty partner. Engage the output and raise P. Release the pegs and locks, set N for addition and sweep the chosen arms.
2. Finish the source locks, withdraw **both selectors** from A, register L and centre D. Resolve the common lock window before forcing engagement. G and J still mesh the long wheels, but neither A can be driven by them. Withdraw the L–S32 take-off or free L and its pegs so the sector can turn S32. On an uncounted stroke keep the take-off clear throughout.
3. With N clear and K holding, lift E and retain the raised sectors, then lower the wires. Open K, turn the sector shaft one digit, driving **S32 → P → D**. Re-lock, drop the sectors and return. Dropping P before this stroke would cut the very path the carry needs. Register the separated members before the next engagement.

#### Through L as in Plan 16[a]

| Part | Evidence | What we would supply and what could disprove it |
|---|---|---|
| Figure rows, arms, frame, G/J, S and L | [TR 165 pp. 5–6][t165-5], [TR 166 pp. 8–9][t166-8], A/051 and A/060 | For the test retain our four-row train as a substitute. The later principal axes have two rows, 2⅜ inches between plates and in some positions larger wheels. A section placing L’s outlet at another level invalidates this layout. |
| Outlet of L, clutched intermediate pinions, bearings and guides | [TR 166 p. 15][t166-15] describes an optional extra set **between L and P** to reverse the drive. The three groups in Plan 25, A/089*, only corroborate a later outside contact. | Choose pitch, axial levels, pinion sizes, neutral setting, relative phase, support and a positive interlock against both paths engaging together. Actual P reaches only the fine course here. Plan 25 circles do not supply a Plan 16 elevation. |
| Receiving pinion P, D or later F, reset and lock | P and D from M/011–013, later F a role in the plan | L negative through one P would take D negative. With the extra pinion D reverses. A broad-course input needs a new height or a compound wheel. A fine-course mesh requires its own flank and support checks. |
| Warnings, chain, sectors, sector drive back to the accumulator | [TR 166 pp. 12–16][t166-12] and the early plates give the principle. A/051 part 3 concerns hoarding. | Establish which long pinion the sector actually drives and where its teeth lie. Keeping M–S32–P–D for the carry and isolating a new L inlet would be a hybrid. Moving the sector to L would require a new mount and mesh. A section or timing table could rule either out. |
| Routing and control | F/077/1 and F/080, [TR 167 p. 2][t167-2] | Our stroke selector must allow a skipped shift, clearance for locks and a separate carry. A train that needs to keep the factor connected while carrying fails. No hoarding mechanism is present. |

**One pass.** Align S28 to the chosen level and engage G at the giver, J at the blank taker. Select the additive train from L to the carriage, or neutral for a blank shift. Free pegs, A locks and K. The arms turn A, G drives S28, L turns at the **destination** height and J takes the copy to the other A. Seat the source locks, withdraw G and J from both rows, complete registration at L and seat K. In the hybrid, disengage the **added L inlet** before carrying through S32 and P. In a true L-driven carry, keep the L-to-result link in, release L’s pegs, keep both A rows isolated and free the result locks before the sector turns. Lock again from the driving end, reset and re-index. A permanently engaged L inlet with its pegs home cannot follow a carry.

Bromley’s timing gives units 1–3 to preparation, 4–12 to transfer, 13–15 to locking from source to destination, 16–17 to carry and 18–20 to locking along its path. This is a check on order, not a demonstration that the proposed clutches fit those times. **The choice turns on the missing elevation and release order.** Through S the traced carriage can stay intact but the simple shifted stroke has the wrong sign. Through L the same stroke has the useful sign and level, but the drawn P misses the broad teeth. Look for an outlet beside L or S, a second stepping pair, and an instruction that releases the donor and the saved factor before the carry.

From the project root, run `node readings/codex/transfer-1837/multiply.mjs` for the seeded series and damage (append `quick` for examples only), and `python -B readings/codex/transfer-1837/approach.py` for the checks of space. No new solid or working connection is in either file.

[t165-3]: https://web.archive.org/web/20070831161953/http://www.it.usyd.edu.au/research/tr/tr165.pdf#page=4
[t165-5]: https://web.archive.org/web/20070831161953/http://www.it.usyd.edu.au/research/tr/tr165.pdf#page=6
[t165-fig]: https://web.archive.org/web/20070831161953/http://www.it.usyd.edu.au/research/tr/tr165.pdf#page=16
[t166-5]: https://web.archive.org/web/20070831154358/http://www.it.usyd.edu.au/research/tr/tr166.pdf#page=8
[t166-8]: https://web.archive.org/web/20070831154358/http://www.it.usyd.edu.au/research/tr/tr166.pdf#page=11
[t166-10]: https://web.archive.org/web/20070831154358/http://www.it.usyd.edu.au/research/tr/tr166.pdf#page=13
[t166-11]: https://web.archive.org/web/20070831154358/http://www.it.usyd.edu.au/research/tr/tr166.pdf#page=14
[t166-12]: https://web.archive.org/web/20070831154358/http://www.it.usyd.edu.au/research/tr/tr166.pdf#page=15
[t166-15]: https://web.archive.org/web/20070831154358/http://www.it.usyd.edu.au/research/tr/tr166.pdf#page=18
[t166-16]: https://web.archive.org/web/20070831154358/http://www.it.usyd.edu.au/research/tr/tr166.pdf#page=19
[t166-17]: https://web.archive.org/web/20070831154358/http://www.it.usyd.edu.au/research/tr/tr166.pdf#page=20
[t167-2]: https://web.archive.org/web/20070831160050/http://www.it.usyd.edu.au/research/tr/tr167.pdf#page=5
[t167-11]: https://web.archive.org/web/20070831160050/http://www.it.usyd.edu.au/research/tr/tr167.pdf#page=14
[tes-2]: https://www.cs.hunter.cuny.edu/~eschweit/49390stuff/babbagePowerComputing.pdf#page=2
[tes-6]: https://www.cs.hunter.cuny.edu/~eschweit/49390stuff/babbagePowerComputing.pdf#page=6
[tes-12]: https://www.cs.hunter.cuny.edu/~eschweit/49390stuff/babbagePowerComputing.pdf#page=12
[t1982]: https://doi.org/10.1109/MAHC.1982.10028
[t1998]: https://bhaven.org/uploads/3/4/0/3/34038663/bromleybabbage.pdf#page=3
[tmen]: https://www.gutenberg.org/cache/epub/75107/pg75107-images.html
[tpass]: https://www.gutenberg.org/files/57532/57532-h/57532-h.htm#p127
