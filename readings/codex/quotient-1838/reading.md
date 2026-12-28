# How to get the same number back

**28 December 2026 · first reading for the new counter · t-286.** This is the prediction before running the geared counter. Keep it alongside the [December example](../selector/notation-75/README.md). The example predates this apparatus. Trying the later apparatus on the earlier sums is an experiment.

Suppose four lots were taken away and the answer went below zero. We want **three** in the quotient and **four** ready on that same table axis next time. Correcting only the figure about to be written would give the right answer once. Returning the three to an empty wheel would give it the wrong name for the rest of the division. There is a way out. Put one back on the emptied wheel *while* taking one off the receiver.

## Documented

Museum numbers link to the Science Museum Group catalogue. [drawing.json](drawing.json) gives the view, EXIF orientation and SHA-256 for each picture consulted. I use the displayed orientation, origin at the upper left after EXIF, and refer to pixels in the study copies. The numbers below are working observations, with the original photographs held separately.

- On the right of [Sketch Book III](https://collection.sciencemuseumgroup.org.uk/documents/aa110001324), view 159, p. 179, **3 March 1838**, the heading concerns registering the quotient. A figure wheel on each table axis gears with a central wheel. Another on ″A has a separate zero arm. The table wheels receive 1 through 9 during preparation. Giving off a multiple also gives off its number. On returning to zero next turn, the wheel on ″A sends the number back to the table and on to the quotient. At a run-up, take **one** off the central and all those in gear with it on **that same turn**. The letter after “by means of” is harder to read than the direction. At p. 156 (view 34), the head is part of a larger transfer problem. That page gives no dimension for this wheel.
- [BAB/A/051](https://collection.sciencemuseumgroup.org.uk/documents/aa110000185), **19 June 1838**. In view 1 use just the upper elevation, y about 172–360. The T station is at x 756, the ″A station at 1097. The paragraph at right below the latter (x 1050–1440, y 450–706) agrees closely with the March order and adds intermediate pinions. Corrections and a red note sit against the run-up passage. It looks as if the action may later have been dispensed with. I cannot date or delimit that cancellation confidently. There are also later changes concerning the order of the bottom wheels below T. The large toothed forms and other sections farther down the sheet have headings of their own.
- View 2 has a plan of **one** table axis and the receiver, a paragraph upside down at the top and another at lower right. The latter ends with a note about copying onto Drawing 51. It assigns this apparatus to division, calls for the separate zero arm, and requires zero immediately after making the table. The subject of the sentence allowing permanent engagement with both ″A and the central wheel is overwritten. The small wheel α is a good candidate. The travel of the central wheel is limited to nine figures and a sector is suggested.
- **Correction to [our earlier account](../division/reading.md#registering-the-quotient).** Rotate view 2 through 180°. Near the foot of the paragraph referring to p. 179 I now read “the same in form as L and M on Drawing 63”. I withdraw “same teeth” and “drawing 50” for that passage. The second version also seems to say “double tooth L” acting on M. The large sheet looks more like “single tooth”. Keep both readings. Drawing 50 does occur on the opposite page, 178, in the discussion of the selector. The new reading led to a measurable prediction.
- Compare [A/063](https://collection.sciencemuseumgroup.org.uk/documents/aa110000197) and [A/063/1](https://collection.sciencemuseumgroup.org.uk/documents/aa110000198), **9 June**. In the latter the lower left group, viewed a quarter-turn anticlockwise, has a pair of opposed ends at each of k and l beside m. Other teeth, locks and planes are superposed. Scale predicts 2.600 and 2.607 inches between the axes, with reaches .984 and .982. On 51 they measure 2.618 and .986. This is a useful match of size and kind. It does not settle the profile, working direction or number of blows in one revolution.
- For context I inspected [56](https://collection.sciencemuseumgroup.org.uk/documents/aa110000190), left division strip of the opened Plan 16, and the partial arrangements [57](https://collection.sciencemuseumgroup.org.uk/documents/aa110000191), [58](https://collection.sciencemuseumgroup.org.uk/documents/aa110000192), [59](https://collection.sciencemuseumgroup.org.uk/documents/aa110000193). There are different places for quotient, head and tail. The table stepping study on 58 and the partial plans do not fix where to put all nine June counter idlers. For a test with nine sites I used [60](https://collection.sciencemuseumgroup.org.uk/documents/aa110000194), **Plan 16, 23 November 1837**, five stations above and four below the centre, scale 3 inches to a foot. Other arrangements and alterations coexist on this sheet.

## Reconstructed

I call the extra figure wheel at the table **T**, the central **C**, the table idler **J**, the permanently engaged one **α**, the wheel on ″A **A**, the long lifting pinion by it **G**, and its short neighbour **R**. M shares a shaft with a small pinion on C. L is the arm beside M. These are local short names. In particular R here is an output from the counter. R in the division worksheet is the dividend. I have yet to establish how to continue from this output into the complete mill.

[The gauge](gauge.py) follows contrast peaks close to the visible circles every half degree. It refits the distances with a soft absolute loss and narrows the search to 1.75 pixels. The arc on C is restricted to −16° through 96°. As a sensitivity check it changes channel and drops part of the circumference of the smaller circles. The largest centre change is .144 pixel or less. That is repeatability on one photograph. Adjacent rays share pixels and this is no estimate of drafting accuracy. The nine suspected contacts on the plan all miss exact tangency by less than .51 pixel. M and its pinion centres agree within .02 pixel.

For the elevation I fit the photographed ruler (97 marks at eighths of an inch, 38.666 pixels per inch here) and the slope of the long lower datum. Wheel edges are local band averages. Where a vertical shaft is missing, for instance at J, use the middle of the visible width. All dimensions below are inches. Preserve the uncertainties of projection and the distinction between an outside edge, a pitch circle and a hub.

|Pair|Centre distance on 51|Trial distance|
|---|---:|---:|
|T to J|3.602|3.600|
|A to α|3.606|3.600|
|A to G|3.007|3.000|
|G to R|2.002|2.000|
|L to M|2.618|2.610|

The three corresponding outer stations I measured on the [selector, 50](https://collection.sciencemuseumgroup.org.uk/documents/aa110000184) give 3.772, 3.834 and 3.774. Importing those separations directly would spread the proposed counter meshes too far. The two mechanisms can use different stations or heights.

|Tooth or end|Lower edge|Upper edge|Consequence|
|---|---:|---:|---|
|C, first section|1.249|1.604|Second section begins at 1.242|
|T|1.187|1.601|Engaged with raised J|
|J, continuous outline|.638|1.111|Clear of both T and C|
|J, dotted above|1.189|1.680|About .56 up|
|J, dotted below|.077|.563|Also clear here. Other uses undecided|
|α|1.256|1.612|Overlaps both C and A|
|A|1.202|1.616|Clear of R|
|R|.646|1.024|Overlaps G in both positions|
|G|.063|1.128|Raise by .56 to pick up A|
|M|.109|.368|Beside L|
|L|.456|.719|Lower by .33 or .35 for a blow|

**A, G and R make a deceptive triangle.** In plan all three seem tangent. Three rigid external contacts would reverse the same pitch velocity three times on going round the triangle. Only zero survives. In section A clears R by .178, G clears A by .074 until lifted and G still overlaps R after lifting. This removes the contradiction. All the engagement decisions in [fit.json](fit.json) survive a trial change of .02 per edge. A thin flange is another matter. The radial margin from the foot of T to J looks only .034. The fit alone cannot promise safe running.

## Experimental choices made before the drive test

1. Use the four-inch, forty-tooth figure-wheel hypothesis from [48](https://collection.sciencemuseumgroup.org.uk/documents/aa110000182) and [the transfer comparison](../one-s/first.md). Give one figure two tooth pitches, or 18°. Choose 10 teeth per inch of diameter. In 51 that makes **32** teeth apiece on J and α. Both centre distances agree within .006. With 33 the misses exceed .044. Radius alone on the plan would suggest 32.64 at J. G and R fit **20**. So does the pinion on M, making 36° per figure there.
2. Scaling every count and the pitch together gives alternatives with identical centres. At 5, 10, 15 and 20 teeth per inch, comparing the seven regular outer radii with addendum equal to one module gives median absolute misses of .113, .013, .021 and .037. This ranks the trials under our addendum assumption. It cannot prove the cutter.
3. For C use **260** full-circle equivalent teeth and a pitch radius of 13 inches. Plan 16 on its ruler favours **259** at this pitch (observed radius 12.960, median centre distances to J and T of 14.549 and 18.134). On the 51 plan scaling to T gives **260.18**, to A **262.00**, to G **260.79**, to R **261.29**, to the pinion on M **260.28**. Scaling to J instead gives **255.07**. I use the round 26-inch diameter as a trial. I want tests with other counts, adjusting the radii as well as the angles. The number of pitches transferred should be invariant.
4. Try an opposed pair of paddles as well as a single one. Two ends give one working stroke per half-turn. The second end should give an unwanted extra stroke if the arm remains down for a full turn. A short reach or a missed lift should change the register. A control that just sends a number in spite of a missing tooth fails this test.
5. The precise numbering of the nine locations is immaterial to the ratio and hard to read at this scale. I number the upper group left to right then the lower group left to right **for this experiment**. Place the 51 group against either the first upper or last lower table site in 60. Respect the measured offsets from J (−44.685° to α and −23.585° to the pinion on M). Close the A–G–R triangle with the smallest equal angular adjustments to A–G and A–R, keeping their mean direction. These two trial layouts combine different dates. They leave at least .091 radial clearance among the regular full wheels outside the intended tangent pairs. Fittings below them still need separate tests.

## How long is a sector?

With two pitches per figure, **nine** figures move C only **24.92°**. That does not fix the length of its teeth. Wherever a pinion has to work there must be teeth under it. A site at bearing `a` meets material at `a − rotation`. For each site take the interval swept out in the body of C. The shortest *continuous* toothed arc removes the largest remaining gap round the circle. Disjoint patches are another possibility.

|Sites referred to Drawing 51|One site at rest per contact|All sites, one nine-figure stroke|All sites, ±9|Only when needed, trial order|
|---|---:|---:|---:|---:|
|First upper station|224.53°|249.45°|274.37°|263.30°|
|Last lower station|239.68°|264.61°|289.53°|259.07°|

Why both directions? In the first trial move C by +1 nine times while setting the table, dropping station k after k steps. Once the last has dropped, return A to zero by reversing C to its initial position. On selection T goes to zero and C to −k. The correction takes C up one. Returning A to zero brings C home again. Each stroke is at most nine. Each table site needs only the swing ±k, but the two permanent sites must cover the entire range. That gives the final column. Reassigning the nine counts in all 362,880 orders gives 232.84°–271.60° and 247.99°–286.76° respectively. These spans stop at pitch points. A real cut needs room for the ends of the contact paths as well.

Other readings remain open. Disconnect α during preparation and the range can shrink, at the cost of another coupling and a way to restore C. Advance one further figure to a second zero instead of winding back nine and C advances twenty pitches at each preparation. Thirteen such operations on this wheel exhaust a full circle unless there is a separate reset. The first bench should use a complete wheel, then cut away the unneeded parts and try the short sector as a deliberate fault.

## A test which could overturn the reading

Prepare a table, then take four off. Stop the gears before giving the answer to any display. T4 should stand at zero and A should read four on its opposite scale. Trigger a run-up. **Before** A returns, T4 should show one, A three and the quotient unchanged. On the way home, G should transmit three and T4 should recover four. Repeat the same selection immediately. Also try a missed reversal, a lost return, a second raised idler and the spurious direct A–R contact. Examine the actual next turn, including at a zero place. Compare with both worked sheets without feeding their answer digits to the drive. A passing test would establish one possible assembly. Another dated section, a different assignment of the lower wheels or a deciphered correction could change that assembly.

## Repeat the reading

Run from this directory. The numerical fit and tests use Python 3.11 or later with the standard library. The optional photograph measurement uses NumPy, Pillow and SciPy. Supply the named museum study copies separately. No image is fetched or produced.

```sh
python choose.py --check
python -m unittest -v test_choice
python gauge.py --photos /path/to/A /path/to/S --check
```

With no output switch the two scripts print their readings. `--write` replaces a numerical record. Inspect the change before accepting different numbers. Full precision here is for rerunning the calculations.
