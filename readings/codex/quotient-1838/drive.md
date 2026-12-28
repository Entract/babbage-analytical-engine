# When three has to put four back

**28 December 2026 · t-287.** [The reading and predictions](reading.md) were saved first, in `c14b217a14ef7592864cf9ec3ebb3aff7b7b7803`. Here are the results, including the predictions I had to change. The two manuscripts, a transcript, a sketch, the measured figures and the apparatus are different kinds of evidence. A successful mechanical trial cannot by itself tell us which version Babbage would have adopted.

## The test to try first

Take 515 and divide by 129. Looking at the first two places, both 515 and 516 look like 51. The fourth multiple, 516, passes the preliminary test. It is one unit too much. Watch what happens as that number leaves the table. The corresponding **name** of the multiple moves on a separate wheel.

|Moment|Wheel at the fourth station|Receiver|Quotient indicator|Receiver angle|
|---|---:|---:|---:|---:|
|Ready|4|0|0|0°|
|Give four|0|4|0|−71.615°|
|Last wire has risen, one stroke back|1|3|0|−54.783°|
|After securing the receiver|1|3|0|−54.014°|
|Return stroke, before locking the answer|4|0|3|0°|

The crucial reading is **1, 3, 0**. At that point the mechanism has changed its mind about a digit it has yet to write. The single correction works through connected wheels. The return adds three to the one already on the table and writes three through a second path. The balance is 128. Start with 516 and the wire stays down. Four goes back and four is written. Start with 100 and the correction takes one all the way back to zero. Now no outlet motion at all should be needed.

Disconnect just the fourth station during the correction, reconnect it for the return and read the quotient. **It still says three.** Ask for four again. The wheel now delivers three. In [breaks.json](breaks.json) compare `nominal`, `isolated` and `noReturn`. In the third case the next request gives **one**. A correct answer can conceal two different mechanical failures.

## Documented

Read the right-hand page of [Sketch Book III](https://collection.sciencemuseumgroup.org.uk/documents/aa110001324), view 159, p. 179, then the upper elevation and notes in both views of [Drawing 51](https://collection.sciencemuseumgroup.org.uk/documents/aa110000185). The dated sequence and the apparent cancellation are discussed in [the first reading](reading.md#documented). On a run-up we follow the March instruction to remove one on the same turn. The separate correction turn restores the arithmetic balance. The return of the count waits for registration. [Notation 75](../selector/notation-75/README.md) has both an earlier date and later revisions. Applying one apparatus to those exercises tests compatibility. The surviving papers have no single common revision date.

The four-way distinction below matters when repeating this.

|Source or action|Role here|
|---|---|
|Drawing 51 and p. 179|The T–central–receiver route, return to zero, correction in gear, independent action on ″A|
|[Drawing 63, detail](https://collection.sciencemuseumgroup.org.uk/documents/aa110000198)|Outline, scale and alternatives for the intermittent driver|
|The earlier wheel measurements|Three candidate tooth profiles, of 20, 32 and 40 teeth, with differences tested below|
|Bench equipment of our own|The cutting of the central teeth, changes to idlers, positions of nine stations, angular phasing, lock blades, zero pins, engagement controls, outlet and attachment to the rest of the mill|

## Reconstructed

Start with eleven potential contacts on C. Nine sliding idlers can connect the names on T1 to T9. One pinion is on the shaft of M. Another, α, connects to A. An incoming gear force changes sense at every external mesh. Thus T and A turn in the same angular sense. Read their scales in opposite directions. A positive angle is clockwise looking down on the plan. A turn of two tooth pitches is one figure.

1. Raise the nine idlers. L turns against M, the small wheel on the same shaft turns C, and the engaged stations receive one figure. Drop T1's idler. Index again and drop T2's. Repeat to the ninth. The wheel on A has been turning too. With all table pinions down, sweep A home. The outlet is disengaged.
2. Raise the pinion at the station selected by the earlier comparison. A zero arm sweeps the station towards zero. The same stroke moves C, M and A. It stops against the peg, wherever the peg started. The computer supplies a fixed sweep and the name of the selected station. It supplies no duration proportional to the digit.
3. If the last wire has risen, introduce L for a single revolution and withdraw it. The station is still in gear. A and T both move back by one reading on their respective scales. Secure A before bringing G in.
4. Lift G and sweep A home in the other direction. It drives G, R, the new S and through H into the little trial indicator Q. The S shaft also enters the existing quotient register on a separate stand by a change-of-angle coupling. After each entry H can drop away so the demonstration wheel can be cleared. The actual register keeps and steps the quotient independently.

The trial uses a 20-tooth R and a 32-tooth S, 2.605 inches apart. The change of sense gives the existing S the negative motion it needs. One full figure would turn S by 22.5°. The first corrected trial actually transmits **−67.483125°** over many small pushes. The [older implementation](../selector/notation-75/head.mjs) can still run the discrete receiver. With a geared receiver supplied, only actual changes of S are passed to the existing inlet while it is open. The counter never reads the solution column.

### Two checks on the historical sums

|Exercise|Selections|Wire rises on these selections|What the quotient wheels read|Balance|
|---|---|---|---:|---:|
|[BAB/F/075/1](https://collection.sciencemuseumgroup.org.uk/documents/aa110000609)|1, 9, 9, 8, 0, 3, 9|Second and sixth|1,898.029|0.009|
|[BAB/F/075/2](https://collection.sciencemuseumgroup.org.uk/documents/aa110000610)|8, 2, 1, 0|None|0.00008210|0.0006|

The first subtraction of nine lots leaves −907 on the head and the subtraction of three leaves −3,700. The last wire travels about .564 inch in each case. The corrections in the balance fall on turns 26 and 35. The second exercise needs the final zero. Every previous head, tail, selected station, correction, receipt and retained quotient was compared with the earlier experiment. The uncertain small “06” on the first paper is still flagged. The working values give 36. See [the numerical record](worksheets.json) and [the rival readings](../selector/notation-75/README.md).

Raise the trip above the reach of the wire. The first example now gives **1,998.039**, still with 0.009 left. Disconnect the link to the earlier stand entirely. The little indicator still gives successive figures 1898029 while the full quotient stays zero. Cross the drive instead and the display on the old stand reads 09212081. This checks which movement supplies the answer.

## Experimental choices and revisions

### What a paddle can do

In the first reading I described the two ends on 63 as opposed. A closer check changes that description. At radii 28 through 36 pixels, follow both sides of each apparent arm on k and l. Their midlines lie about 18° and 180° from the line of centres. **The median separation is 161.75° on both axes.** The widths near the end are about .282 and .281 inch. [The scan](ends.py) records all four bearings at each radius in [ends.json](ends.json). The search windows describe which strokes I picked, and the nine cuts through one stroke share ink. The two outlines could also show the same piece at different times.

Take d for the separation of L and M, r for the outer radius of M and l for the reach of L. As a point on the tip enters and leaves that circle the total angle available on M is

```text
2 acos((d² + r² − l²) / (2 d r)).
```

With 2.61, 1.77 and .985 inches this gives **27.49°**. In the plane of this radial-slot experiment, a single pass cannot push through a whole 36°. My first expectation of a complete step from one of the opposite ends was wrong. A spring, a different tooth or lift during engagement would change the argument.

|Arrangement on the trial stand|First turn of M, magnitude|Result|
|---|---:|---|
|Two ends .24 inch wide, opposed, 20 slots, half opening 4.95°|35.796°|Narrow first trial. A paddle can hit the rim during a subsequent correction.|
|One end .24, 10 slots, 4.95°|26.796°|Too short by over nine degrees.|
|Two ends .28, 162° apart, 20 slots, 5.75°|34.996°|The two ends successively work two slots. Later turns during preparation give 36°. This is the choice for the trial.|
|Two ends .28, 180° apart, same slots|34.996°|Works too. The spacing changes the rhythm.|
|One end .28, 10 slots, 5.75°|25.996°|Fails unassisted. Can work with a lock on M moving it up to 9.98°.|

The wider slots leave room after a change of sense. In the chosen trial the first index leaves about one degree of lost motion on M. The succeeding turn starts from that same offset. Each T and its pinion seat when dropped. A is swept to zero after preparation. In the one-ended alternative a substantial part of every step comes from the lock. A single end with 20 slots gives only half a figure. The [driver](../../../machines/quotient-1838/indexer.mjs) clips the finite angular width of an annular blade by the outer circle of the slotted wheel and solves for both limiting angles. It refuses to pass through the top of a land.

### When the tooth sizes agree and the teeth do not

The earlier mill supplies a 20-tooth shape from G, a 32-tooth fine shape from S and the 40-tooth figure-wheel outline. [survey.mjs](survey.mjs) obtains those shapes directly from the assembled mill. We do not have a measured flank for C. The trial uses a 12° involute there with a .095 inch addendum and a small relief. This pressure angle is a choice from a comparison, with no historical claim for it. To give every polygon a single highest point, the code draws a shallow crown between the two shoulders of each tooth and keeps the measured outer radius.

I tried the measured forms on 3.600-inch centres. In **1,510 of 2,048** sampled orientations of the 40-tooth driver the opposing 32-tooth piece had no room. At the two centre distances measured on 51 the respective failures were 1,419 and 1,296. Moving the centres to 3.625 removed the sampled clashes. I preferred to retain the spacing and change the borrowed pinion. The original drawing of S tells us little about the detailed cutting of a June table idler.

- First I relieved each flank of the **idler** by .017 tooth pitch. That is about .00534 inch on the pitch circle. It cleared the pair. It left very little room elsewhere on re-entry. I increased it to **.020 pitch** or .00628 inch per flank, retaining the original 32-tooth form on the output S. The [comparison](shapes.json) includes a wholly recut set at 20° as a control.
- On C, 20° against the old short pinion binds. 10° through 14° give candidates with the relieved 32-tooth idler. At 12° the small pinion on M has the widest minimum gap of those tested. 11° gives a better minimum across the two pairs taken together. I kept 12° for this trial. Different profiles, centre distances and the effects of manufacture deserve comparison.
- A fitted pair still needs to enter at the right angle. Clock each at installation with its actual gap centred. A sliding gear is engaged only when its height overlaps the other. Check the faces as soon as the bands begin to overlap. A favourable clocking of the three high wheels A, G and R can allow them to enter together. With R raised .32 inch, both of two such starting phases lock on turning, with under .25° of movement on A. The ordinary arrangement has G sliding and R at the lower level.

### How the follower moves

In [flanks.mjs](../../../machines/quotient-1838/flanks.mjs) a tooth on the moving wheel casts an angular interval in which the opposing tooth would overlap it. Express its vertices in polar coordinates about the other wheel. Intersect each edge with circles through vertices of the opposing flanks as well. The limits are the two extreme angles of touch. A missing tooth removes its own constraint. At a reversal the opposite face must take up the play. No follower receives a fraction of the driving angle as an instruction.

The [train](../../../machines/quotient-1838/train.mjs) moves a driver in small increments and propagates only a displacement required to escape overlap. Stationary parts stay put in free play. That is a quasi-static assumption. The ordinary test sets the driving increment to at most .02 pitch and the sliding increment to .02 inch. In the fast test the angular intervals are sampled 1,024 times per pitch with linear interpolation. Entry always uses the polygon edges. The direct calculation uses them at every step. “Exact” in a filename distinguishes the latter. It still uses floating point, finite steps, trial profiles and approximate evidence.

A pair of opposed zero pegs and a pin on a sweeping arm work on the same 1.26-inch radius. The centres of a touching pair must be separated by the sum of their radii, .129. The arm is admitted, sweeps 164°, and withdraws. There is a second peg 180° away. The model tests both on entry. The arm can act in the other direction to clear the opposite reading. I have yet to resolve the actual shaft arrangement for these operations.

### How much the fixture does

The trial uses a separate tapered lock for each wheel that needs seating. Its blade enters a groove, narrowing the allowed angle as the blade advances. Strike the solid part of the rim and the trial stops. At full depth the nominal remaining movement to either side is .0015 tooth pitch. The model does not set the delivered angle equal to the nearest digit. In the first corrected example the demonstration wheel has turned −53.602° before seating and −53.987° afterwards, including the movement transmitted from locks on the other shafts.

The largest single seating movements in the full-wheel trial were .843° at a table idler, .785° at its wheel, .037° at C, .769° at A and .276° at S. No M lock is used in this version. Removing the locks one at a time gives several distinct failures. Omit the one on A and the output pinion can hit a tooth instead of entering. Omitting C or the table locks can stop selection. In an early configuration a .000100° error at H and Q was lost in the tolerance of the fast test. The changed entry check and the original failure are both retained.

These are deliberately ideal mounting conditions. With the ordinary set, free angular travel at the tightest tested entry in the whole-wheel run is just .001922 pitch, about **.00060 inch** at the pitch circle. Increase the final play from .0030 to .0035 pitch in the short series in [clearance.json](clearance.json) and a table pinion clashes. Nor do we know the pressure, spring, torque or wear under load. A chamfer, indexing by a common key, or a more generous cut deserves its own test. It would be premature to call this ready for metal.

## A wheel with parts left out

The [calculation before cutting](reading.md#how-long-is-a-sector) predicted that a nine-figure movement might need teeth over most of a wheel. To test it I left the core intact and removed actual profiles from the rim. Counts below refer to the layout with the 51 group placed relative to the last lower station. The location of the cut is part of every trial.

|Teeth retained out of 260|What determined the arc|Result|
|---:|---|---|
|18|Just one nine-figure sweep|No names set in this position|
|174|Span of all the stationary contact points|Preparation appears to succeed. The sixth station fails in use.|
|196|All sites, forward sweep and two spare teeth at each end|Preparation succeeds. A corrected six writes one, leaves two at the station and the next request gives two.|
|214|Every site with nine in either direction and the same allowance|Passes|
|192|One arc, taking account of when each pinion drops|Passes|
|159|Separate patches for the same duties, with two spare pitches each way|Passes|
|260|Complete wheel|Passes|

The patches were chosen from the **expected travel** before observing contacts. In the 159-tooth test, 148 distinct central teeth pushed or were pushed. A complete wheel also used 148 at this clocking. I have not established a minimum. This measures a possible economy in cutting. A sound support for separated patches, and whether a further operation ever needs the unused arc, remain open.

## What was tested

* **Geometric cross-check.** [shapes.mjs](shapes.mjs) uses a separate polygon crossing test on both sides of both first contacts. Eleven directed pairings at 1,024 phases give 11,264 comparisons, including the reverse of each unlike pair. The moving test follows all 16,664 poses of a two-place exercise and checks 37,026 changed, overlapping-height pairs. It repeats with two adjacent teeth missing from Q. A separate test checks the circular ends against finely divided polygons and follows the pins on 100 sweeps.
* **Space.** [clearance.mjs](clearance.mjs) tests two plans and five sizes of C. At each it takes the swept envelopes of 103 parts and compares different axes. There are 27 intended contacts and 5,072 further comparisons. The smallest unintended separation is .02161 inch at the foot of a table wheel. Moving a station .03 inch inward exposes a collision. This check covers the stated shaft envelopes, gear bodies, feet, sweeps and seating rings. It leaves out internal mountings, the frame, the means of moving each lock, and the rest of the mill. Of twenty trials changing the spacing and slot opening on the intermittent driver, thirteen passed the short sequence.
* **Surprises.** In [the 39 trials](breaks.json) seventeen stop. Losing one particular tooth on T4 or J4 can upset the **next** paddle entry. Removing Q teeth 24 and 25 still allows three and four to be written in this exercise. Extending the gap back through tooth 23 loses the first indication. Raising an extra idler changes another table name temporarily, yet both names are recovered here. The other trains connected to that station in a complete machine could make this fatal. Put G in too early and even the local indicator and the inlet on the other stand can disagree.
* **Persistence.** There are nineteen requests to test, including reversed one and ordinary zero as separate cases. [transitions.mjs](transitions.mjs) walks all 361 ordered pairs without remaking the table, including each request twice in succession. It checks the table before and after each registration, both wheels at reversal, no early outlet movement, the output before locking, and cumulative travel. Fourteen sampled variants × 362 requests give **5,068 registrations** in [variants.json](variants.json). Three direct polygon runs × 362 give **1,086 more** in [exact.json](exact.json). The latter include the full wheel, the opposite layout with a longer sector and smaller increments, and the separate patches. The largest drift at S over any run is .016875°. This is also the allowed play on S. The result is conditional on its lock.
* **Manuscript controls.** [worksheets.mjs](worksheets.mjs) repeats the first and second divisions with the older count and the geared one. It runs the alternative operand readings and three broken links. Halving the drive increment in both experiments and reducing the sliding increment in the new one to .005 inch gives the same recorded observations to five decimal places. The earlier mill and this apparatus still run in separate physical locations. Their one-to-one connector transmits each change of S while engaged. It does not impose an angle derived from the quotient.

## What is still directed by software

The old selector still chooses a station. A software controller reads the height of the last wire, using a .30-inch threshold against the observed 0 and .564. It chooses the order of sweeps, raises the selected pinions, turns the paddle driver when appropriate, operates the locks, aligns the operands, orders restoration and shifts the registers. The names are made separately alongside the calculation of the table, using the same proposed order. Its initial and final states have been checked. The trials do not yet show that the named operations fit together in time, that a wire physically operates the new clutch, or that Babbage's barrels issued all these commands. The arithmetic comparison uses immediate carriage and the older four-register experiment. Neither the 1840 selector nor the later signed division is substituted into the 1838 calculation.

## Repeat the trials

Use Node 22 and Python 3.11 or later. Run here in a copy of the project. All the numerical tests work without photographs or network access. The scripts compare their results with the stored records by default. Keep the old records if you change the fittings. `--write` replaces a record where provided.

```sh
python choose.py --check
python -m unittest -q test_choice
node survey.mjs
node shapes.mjs
node clearance.mjs
node breaks.mjs
node breaks.mjs --exact
node transitions.mjs
node transitions.mjs --full
node worksheets.mjs --damage
node worksheets.mjs --fine
```

For the optional image checks, see [the first reading](reading.md#repeat-the-reading) and additionally run `python ends.py /path/to/A/A-063-1.jpg --check`. The two independent readings of the widths of the arm ends are retained alongside the working profile.

For a small experiment import the [counter](../../../machines/quotient-1838/counter.mjs) as a JavaScript module. The first call sets up nine names by the intermittent drive. This short example supplies a high and a low wire in turn.

```js
const c = counter();
c.setup();
const first = c.place(4, .564);
const next = c.place(4, 0);
console.log(first.reversed.table[3], first.quotient, next.quotient);
```

Try `c.place(4, .564, 'isolated')` in the first position of a new trial. Inspect the motion as well as the readings. The old indicator experiment and this one give the same answer just long enough to make it interesting.
