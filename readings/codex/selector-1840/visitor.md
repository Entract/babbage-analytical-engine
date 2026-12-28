# One wire gets through

At the second place in [Babbage's working of 13 July 1840](https://collection.sciencemuseumgroup.org.uk/documents/aa110000786), view 3, 28344 is to be divided by 4321. If all we want is this particular digit, we can do it in our heads. How could a machine do it while handling a column with many more figures?

The nine multiples begin with 04, 08, 12, 17, 21, 25, 30, 34 and 38. We pad the smaller ones to five figures. The comparison is with 28. The first six multiples all look possible. Why do the first two plates stay down?

The narrow tens action has already passed them. The 10s can still respond by a direct lift. In the 20s the units also have to agree. Four plates rise. The pin on each plate can move the wire at the next lower multiple out of line. Even plate 5, which loses its own connection, can interrupt wire 4. Plate 6 has no such neighbour above it. Its wire lifts the sliding hub at the cut.

## Things to try

* **Play lift** shows the nine stations from the front. Scrub slowly through the break. The fine links tell you which neighbour the pin can affect. Horizontal positions are opened out for the eye. The letters and dials are reading aids.
* **No link 5** takes the interrupting pin off the fifth stem. Both 4 and 6 can now transmit the lift. The experiment stops here. A real drive would be in trouble.
* **No lift 6** takes a low lifting pin away. The fifth wire stays in line and takes the load alone. A test that simply counts the outputs would declare success.
* **Why these wires?** reports the paths at full lift, including the chosen fault. Choose 3, then **Wire ends**, to see why it does not need the units wire. Try 6 for the other path. The section marked **Break** shows the output of the selected station acting upon its neighbour. At station 1 we show what acts on it from 2.
* **Turn & lift** turns the cams from their table settings before it puts the fingers up. It is an inspection stroke, with arbitrary playback speed. The two sets, times and missing registrations in the September instructions are examined separately below the arithmetic.
* **209 ÷ 11** ends at 18 with 11 left over in one reading. The identity still holds. Try turning up to nines and inspect 989. Both the preceding trial of +2 and the negative balance are necessary to see the issue.
* **16 December** reaches the correct final answer with a different pair of last choices. [Two other complete routes](limits.md) put this in context. The mark at 08 remains unexplained. A correspondence of final results can hide a difference in the machinery.
* **Your division** accepts a non-negative integer of up to 80 figures and a divisor of 2 to 40 figures. The table and written answer always assume intact parts. The fault test is confined to the selected stroke.

## From metal to page

[The bench record](bank.md) gives the source chain, clearances, margins and alternatives. The browser builds its own polygons. At a requested shaft angle it solves for the position of each roller on an arc. It propagates the vertical displacements through the contacts, finds the limiting position of each shoe, and tests the resulting lift against the assumed engagement depth. The grouping into tens is an explanation checked against those paths after the event. The program supplies the multiples and their alignment, the choice of side, the two shaft movements, the commanded lifts, sign, shifts, addition, subtraction and final correction. No force or speed follows from these calculations. The coupling test models the approach and overlap of teeth in phase. The 3D section ends at the sliding hub, before further gearing.

There are two cuts, at different origins. In the first, the moving plate under the stem is shown with one of its two lifting sides. The common cam axis is a support. The wheels can turn independently. In the other, the top face of the unraised stem is the height datum. A straight lever extending through the plane of the adjacent stem would foul it. Our right-angle crank puts the short end 27.5 units away in depth. Its vertical pin runs in a slot on a sliding shoe. The long end, 159.5 from the pivot, carries the next guide. If the short end moves sideways by a distance s, the sine of the swing is s/27.5. This keeps the displacement law in the earlier test. There is 0.217 of motion along the slot at full travel and 3.283 of end clearance. These are drawing coordinates.

We changed the length of the lower stem and the disposition of its collars after finding interference at a guide. The camera looked straight through a post in the first close-up of the joint, so the view now comes from one side. The quarter-turn arrangement, axial heights, slide, clearances, colours and fittings are ours. The spring loads, complete slide bearings, common controls, operating mechanism for the locks and prime mover are outside these cuts. The rack points shown on the split version are hand set. The compact upper version assumes a stop without illustrating one. The many possible movements at once in a complete machine have yet to be reconciled in a single frame.

## Repeat the checks

Use Node 22.15 or later for the geometry test. The tests take an optional path to the folder containing the assembled site. The data export compares the static dimensions, timing and written digits with the independent local record. No photographs are used by the page.

```text
python demo_pack.py --check
node test_demo.mjs
node test_display.mjs
```

* The browser code agrees with the three July workings in all three constructions, with the separate September window, and with the comparison including disagreements in December. The 18 July extra mark after the last quotient place is kept apart. The tests compare 30,720 cam samples, explicit damaged parts, 360 longer divisions with integer arithmetic, and each lift path and drive for 27,852 distinct table and input settings of the separated construction.
* The geometry test reads the same Three.js meshes the visitor can rotate. It measures the slot, both guides, the fitted shoe surface, travel and gap in 1,806 poses. It checks stems, pins, guide centres and contact heights in 12,000 station poses and nearest-edge errors at 11,200 roller contacts. The largest error there was below 0.000004 drawing units, including the conversion of vertex data to single precision. These are selected interface checks. They do not prove the absence of all fouling, nor the historical choice of construction.
* The interactive views were tried locally in Chromium at desktop and phone widths, with WebGL and with the flat drawings, including faults, selecting a row, the two comparison readings, custom inputs, the timing window and the close views. Phone sizes are emulations.
