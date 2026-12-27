# Four numbers and a shift of one place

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
