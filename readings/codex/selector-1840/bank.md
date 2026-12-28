# Which wire gets through?

In the division by 4321, the working group reaches 28344. Four plates rise. Plates 3 and 4 are driven by their tall pins. Plates 5 and 6 need both halves of a wire. The first movement of 6 puts 5 out of line. Even so, 5 must still be able to put 4 out of line. **The point from which the interruption takes its motion matters.**

In this experiment all four plates continue upwards. Each has a pin **below** its own break. Their neighbours' receivers move aside before any stem can reach them. Only the sixth stem transmits a lift to the test load. Take the pin off 5 and two loads engage, 4 and 6. Remove the low lifting foot at 6 instead and a single wrong load engages, 5. Looking only for double engagements would miss the latter failure.

[Measured positions](spring.md) · [Initial split-wire trial](experiment.md) · [July workings](review.md) · [Two divisions and a counterexample](limits.md) · [Recorded runs](bank.json)

## Documented

Read the following as a trail through different versions of the machine. References are to the Babbage Papers at the Science Museum, London. Page numbers are in ink. Views are one-based in the catalogue export.

* [Sketch Book III][book], pp54 and 58, views 166 and 214. See the break at c, then the explanation of using the first part of the lift to remove the wire belonging to the next lower multiple. This is the earlier lifter. Page 178, view 159, discusses altering the lifting arm and giving room for wires by doubling the velocity of wheels or using different planes. Page 243, view 276, returns to the chain and the end of a cam. The experiments below interpret these earlier clues. We have no authority to transfer every detail of c to w.
* [A/082][82], 22 April 1840. Look under figure 1 at the long arm, its short projection on the far side of the pivot, the dotted swing, the six landings and the nearby lift axes. At the display width of 1,536 pixels the long end runs roughly from (158,1002) to (318,1002). I used 159.5 drawing units and a rear radius of 27.5. Near (1164,566), figure 7, three small hollows in the crosspiece are about 14–15 apart. I read these as possible seats for a lock. In [A/083][83], the separate projection of the arm runs from x≈1074 to 1232. At x≈1231 I read w as projecting from its guide, with a gap of about 13.5 to the rise below it, and there is a projection by the stem below the gap. These features motivate a construction. The perspective, precise outlines and correspondence of the parts leave room for other readings.
* [Sketch Book III][book] pp300–305 and 317–322 and [F/161][161] pp20–25. The two sets can both reach w. The diagrams have an explicit warning about changing the tens cams. On 22 and 23 July Babbage distinguishes W working with the units from W′ working without them, considers two wires, a shorter action, and ways to save height. Upper-case W and W′ denote routes here. The small w is downstream of both. The manuscript and the book are closely related witnesses.
* The checks against [F/163/1][1631], [F/163/2][1632], [F/163/3][1633], [F/167/1][167] and [F/178][178] keep their dates and control schemes separate. Follow the links above for source readings, including uncertainties.

## Reconstructed

### Cam settings made once for a table

Use nine stations numbered by the multiples they can call. Each sees the high figures T and U of its own multiple. Let h and l be the signed teeth of motion from Table zero, shared across the bank. For short action it is possible to express the requested stops by periodic lobes of ten figures. This discards path memory and allows reversals when a set is free. It cannot reproduce the longer, directional hold described in the other reading.

For a one-figure lobe, the table states the movement that brings its centre to the follower, modulo 10. U* means U, with zero counted as ten for the Complement units. K is T+1 unless U is zero, when K is T.

| Part | Centre of W | Centre of W′ | Unit positions bearing |
|---|---:|---:|---|
| Number | h = −T | h = −T−1 | l from 1 through 10−U inclusive |
| Complement | h = K | h = K+1 | l from U* through 10 inclusive |

W lets a movement up from the units through the split. W′ takes its motion directly from the tall pin. In the compact trial the two requests move one upper rod to two different places. In the second layout they govern independent upper rods. Both Number and Complement move throughout, including the side whose lifting fingers are down. For example, take **500 ÷ 80**, entered as 0500 and 080. The first 050 gives zero. At 500 the fifth station stores 40 and h is −5. The two direct paths can both be in position. This is a reachable case of the suspected collar obstruction in the first experiment.

### Three possible constructions

| Test | Cam angle per figure | Upper rods in one station | Peak sampled pressure angle on a tens cam | Principal cost |
|---|---:|---:|---:|---|
| Compact | 9° | 2 | 61.3° | Very steep rise and small rollers |
| Compact with a different drive | 18° | 2 | 43.1° | Recuts the profiles and requires twice the angular displacement |
| Separate W and W′ | 9° | 4 | 36.7° | Extra levels, a wider frame and smaller guides |

The comparison uses project designs at a common scale. Doubling the rate at which an existing cam turns would leave the pressure angle unchanged. The second test instead puts two decimal sectors on the wheel where we had four, remakes the profiles and gives each motion twice the angular travel. The earlier comment on p178 suggests this experiment. No 2 to 1 connection has been identified in A/082. The short-wire design is the most thoroughly checked for clearances here. None of the three is a recovered machine.

## Experimental

### From the two shafts to the six wire positions

[Cam calculation](cams.py). Each cam is a closed polygon with a finite follower roller on a rocker. The sign of rotation on paper is a convention. For a tool profile prescribe the desired motion at the marks and allow a dwell each side of 0.055 of a pitch. Use uniform acceleration for the first quarter of the remaining angle, constant speed for half, then uniform deceleration. Rotate the roller centre back into the material frame and offset the path along its normal by the roller radius. Cut 64 segments per pitch. The resulting points are the metal used by the experiment.

During a stroke the solver has the bearing, oriented polygon, lever and roller radius. It calculates where the roller circle first meets an edge or a corner on the lever's arc under spring return. It tests both types of contact, including between marks. It receives no desired stops. Shaving 0.2 off one test cam changes the measured lever enough to prevent the lock entering. The audit checks against the tool pattern separately, after each reading. Each quadrant or half repeats. Across the two pitches 30,720 positions were sampled. Maximum sampled error from the requested law is below 0.0008 of one lever step. The pressure angle measures how far the contact normal is from the direction the roller can move. A large angle leaves a small fraction of normal force available to move the arm. It is an engineering warning, without a universal pass limit.

For the compact layout with a 2-unit roller, the single-step tool path turns back at the tight part of both tens cams. We reject such rims. A roller of radius 1.25 gives single-valued rims. Both other layouts can use radius 2. These figures depend on the pickup points as well as the pitch. The paired unit mechanisms use one of ten interchangeable sector lengths. These are experimental replacements for the more complicated fixed and movable cams. In particular there is no simulation of generating those lengths while making the table.

[Lock and bank](bench.py). A 3-deep V in a tangential section at radius 155 admits a narrow point to a commanded depth of 2.5. A bad position jams the point. No snap to the nearest stop is applied. The rocker is held at the measured position during the lift. The actuator of the locks is a command. Starting a reset with a lift up is an error.

### Finding room

[Space checks](frame.py). The positions of the pivots, rocker excursions and stud landings come from the spring fit. The numbers below are working coordinates on the two drawings. Photographs of different drawings give no warrant to machine parts to this precision.

* With the compact upper guide radius of 10.5, the two guides overlap by about 0.14 at the held right positions and by up to 0.18 along independent arcs. At radius 10 the checked guide clearance is at least 0.819. We have no measured section resolving how much the actual lips overlap in height. Bent webs are untested for this layout.
* In the separate layout W travels between left and middle. W′ works at the measured right position and parks one step beyond it. This **extra** position conflicts with a lifting shaft by 11.2. The test widens the plate, moves the lift shafts 44 to the right while keeping the pin tips fixed and uses sleeve radius 8.5 on a wire of radius 6.5. The straight path from a pivot to its eye can foul a guide. The bent webs in the study are 5 wide, each in a different horizontal plane with its roller reaching the cam beneath it. The station spacing is 187, set by the sum of the two ends of the interrupting arm.
* For independent swings of the separate wires the closest eye pair has 1.292 clearance. Web centre lines are tested against the rods, studs where they extend past the lower storey, and selected supports including neighbouring columns. For a continuous bound we deduct the largest possible travel between a pose and the nearest sample, and the sagitta between an opposed eye and its chord. The least resulting web margin exceeds 3.36. The swept locking sectors clear the tested obstacles by at least 3.10. The arm is connected to its sector. The point that enters the notch and the common operating gear still require a detailed mounting.
* These are checks on **selected volumes**. They assume the two sections line up and the turned profiles fit on separate levels. The shaft cranks, common yokes, complete second stack, gear trains, journals, supports under bending, and assembly access have no global collision or strength proof.

### From the first rises to a single drive

The [stroke model](contact.py) tests all possible axial pairs, including opposite lines. A receiver plate on the longer path rises after 4.5 of input, and one on the shorter path after 4. There is no transmission of force along a missed line. For a plate that rises, the [interruption test](intercept.py) gives its stem a round pin of radius 3.5. It bears on a shaped slide at the short end of the neighbouring receiver arm. The pin sweeps a ramp with straight portions and a dwell. Contact uses the full round end, including at the corners. The short arm is driven tangentially and a radial slot allows 0.217 for the arc.

* At a plate rise of 1.89 the neighbour starts to withdraw. After **7.57** it has moved the full diameter of a wire. At 11.3 it has turned through 7.21° and the two ends miss by 7.05. All these values refer to the modelled shape of the shoe.
* The other stem can lead by 0.5. When it reaches the height of w at 13.5, the donor has risen at least 13. This gives **5.43** of margin to the first full clearance, or **1.7** to the end of sideways motion. The contact law is single-valued on return. The two stems have separated vertically before a receiver can move back over a stem. Six units of extra delay on a slower donor can cause a side collision. The first part of the stroke has a measurable job.
* On an unobstructed path, at 30 of input the receiver rises by 12 or 12.5. To test its usefulness I added a **test coupling** with square-ended axial dogs. After 1.5 of free travel and 3 of approach, the flanks overlap by 7.5 or 8. The proposed minimum is 6, with a depth of 10 and a tooth width of 0.42 pitch. A phase error of 0.1 pitch stops entry. A stroke of 28 gives inadequate bearing on the longer path. A stroke of 33 bottoms the coupling. These are conditional dimensions of a load on the bench. No such output coupling is asserted for Babbage.
* A reading of zero is a genuine possibility. A short stroke which never reaches a tooth or a broken winner can therefore go undetected by the readout. A check outside the mechanism is needed. No maximum or tie-breaking rule decides which station gets through. A disconnected group gives a second drive and stops the trial.

### How much the tests establish

There are exactly **252** possible lists of nine high pairs with the specified normalisation. Split 1 ≤ d/H < 10 where any of its first ten multiples is an integer. The first nine give the labels. The tenth bounds the input. In the interiors, the labels and upper limit are constant. At a left endpoint the labels agree with that interior, and the last allowable input pair can only be smaller. Rational values with a power of ten as denominator occur inside each interval. Equal lists can be merged with their largest range. We use both signs in that range subject to the [restriction on a zero leading Complement](limits.md).

[Audit](bank_audit.py) exercises 27,852 distinct table, side and displayed-pair combinations on each of the three layouts. Another 28,008 exercise a change of Complement indexing to compare against 99. In all **111,564** combinations the drives match the corresponding arithmetic comparison. Equal poses reuse their contact solve. The independent check of 19,683 ways to supply the nine receivers with zero, 25.5 or 26 of rise records 1 case with no drive, 2,026 with one and 17,656 with several. Many such inputs cannot come from a valid table. They show whether the mechanism would expose a fault.

* **July.** Each layout starting from the three dividends and divisors gives the written choices for 23 + 23 + 10 places. The extra comparison on 18 July remains −0 here, beside an apparent −1 on the sheet. The short action raises multiple candidates in 28 working places. The longer setting in the first comparison did so in 29. At 2990 in the division by 987 the Complement side gives just 7 here, where the longer action gave 1 through 7. A correct quotient cannot identify the cam.
* **September.** Two banks follow the setting, hold and return commands through the 18 turns, including 21 and 22 with a comparison held. The first fifteen registrations agree in 345 timing units. The next comparison is on set 2. The registrations written in the transcription have been withheld from the drive. The two sets use a common output rule. The height of the second stack and simultaneous motion of all its linkages remain untested.
* **December.** All 39 entries of the 12 December test are reproduced. For the later alternative run just the Number bank, moving each displayed Complement figure to nine. As a cross-check keep both banks but change the indexing on C to K = T+1 for all tags and a units sector of length 10−U ending at zero. Both give 19 remainder 0 for 209 ÷ 11 and −1, −8 at the end of the example by 4321. On 16 December the sheet has −2, +2. Both endings give the same total. This discrepancy is still open.

So far software supplies the table, signed shaft motions, choice of lifting side, operating sequence, additions, subtractions, shifts, run-ups and quotient accumulation. The calculated contacts give the swing of the wires, first lifts, withdrawal, receiver stroke and conditional engagement. There is no claim of an end-to-end mechanically driven division, dynamics, power consumption or working speed.

### Repeat or challenge the experiment

From this directory use Python 3.10 or later. No photographs are required for these checks.

```text
python -B -m unittest -v test_bench
python -B bank_audit.py --check
```

[Tests](test_bench.py) include a shaved cam, full scans of all edges alongside spatial culling, a separate sampled pin contact, held and displaced locks, changed guide radii, missed and mistimed lifts and a collision between teeth. To inspect one stroke interactively in Python use the following.

```python
from bench import Bank
t = Bank.table('04321')
s = t.test((-2, -8), 'N')
print(s.first, s.drives)
print(s.lifts[4].witness['plate'], s.outputs[4])
print(t.test((-2, -8), 'N', removed=(5,)).drives)
```

[book]: https://collection.sciencemuseumgroup.org.uk/documents/aa110001324
[82]: https://collection.sciencemuseumgroup.org.uk/documents/aa110000217
[83]: https://collection.sciencemuseumgroup.org.uk/documents/aa110000218
[161]: https://collection.sciencemuseumgroup.org.uk/documents/aa110000779
[1631]: https://collection.sciencemuseumgroup.org.uk/documents/aa110000786
[1632]: https://collection.sciencemuseumgroup.org.uk/documents/aa110000787
[1633]: https://collection.sciencemuseumgroup.org.uk/documents/aa110000788
[167]: https://collection.sciencemuseumgroup.org.uk/documents/aa110000797
[178]: https://collection.sciencemuseumgroup.org.uk/documents/aa110000821
