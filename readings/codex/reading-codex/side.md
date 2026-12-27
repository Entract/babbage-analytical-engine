I traced 277 closed outlines on the two halves of Plate 13, including the small plan.
The cut through the digit wheel shows a separate bearing tube and a loose wire at each end of the arm.
Two dotted rectangles by the catch are one carry stroke apart, within about a degree.
A counterweight could finish the lift and hold the sector up, but the drawing does not show how the catch changes height.
I left hidden edges, uncertain letters and unexplained marks visible in the records and built no solids.

# The carry from the side

## Read the evidence

[13a overlay](side-13a.png) · [13b overlay](side-13b.png) · [additional lines on 11](side-11.png) · [R at six times size](R-6x.png) · [R key](R-key.md) · [piece register](register-13.csv) · [paths](parts-13.json)

This first reading was made independently of the other reader's tracings, labels and measurements. The [predictions](predictions-J.md) are in commit a5ff7db. The scans in [the book register](../book-1889/README.md) are unchanged. For legible names and the missing middle I used [TR 166, scans 53 to 55](https://web.archive.org/web/20070831154358/http://www.it.usyd.edu.au/research/tr/tr166.pdf#page=53). Its text at scans 9–10 and 14–17 supplies the early figure-wheel dimensions and operating account. See the [earlier source comparison](../../../reports/analytical-engine-sources.md) for the rotation and registration. The section across D in scan 55 is invaluable for identifying continuations across the fold. None of its pixels enter the measured paths.

### How to use one row

* Each record counts one separable **profile in the drawing**. There are 143 on 13a, 50 in the continuation on 13b, 67 in the section beside it and 17 in the small plan. This counts repeats, opposite walls, face returns, bevels and cut ends. It is not a count of physical components to make. A drawn dividing line earns its own profile even when two faces might have been machined together. Same hatch alone cannot join two profiles. The 131 additional open paths include crosses on teeth, arrows, rear edges and shoulders. The frame and the ends of holes are included for registration.
* IDs start with a, b, c or p in the order just given. On the elevations the numeral identifies the top surface of the supporting plate. 0 is the first framing plate, 1 the middle and 2 the bottom. 3 is the **projected** next level, 786 pixels lower. Only a fragment of that cage survives. For pieces spanning several levels the stated datum applies throughout. A p record takes its height from the named side profile. The detail alone gives no height for the isolated upper stop on E. A null is deliberate.
* In the overlays S is blue, G green, D rust, the fixed wire purple, the line of the loose wire pink, E blue and the frame grey. On 11 the old trace is grey, additions magenta, R keyed separately. Coordinates in the JSON are **native** pixels from upper left, positive right and down. The side overlays enlarge by two. Each `part11` is a link to the original [parts.json](parts.json), where the identifiers predate the lettered drawing. `letter` uses the impression, including inherited assembly letters. A question mark flags uncertain type, an empty letter no separate label I could read. W and U in the axis column are local centre names.
* Each walk repeats its first vertex. Half-open intervals [i,j) in `unreadable_edges` and `dashed_edges` refer to the outgoing segment of vertex i through that of j−1. Other edges are full. Blank spaces between dashes, obscured joins, broken ink and off-sheet cuts are unreadable. A closed walk is a way of indexing the section. **Never extrude a closure to replace a lost edge.** `search_picks` are vertices used to find the strokes and bound the height interval. The working line is `xy`. The open supplements in [more-lines.json](more-lines.json) carry their own masks.
* A plain face is not proof of empty space. The main arm is cut through both eyes. The white pin in each eye has a chamfer, and the same type of end appears at the next level. Conversely leave the thin clear strip b2-D-clear unallocated. Black in a framing plate is solid section fill. The two black ovals in c1-bar and the end at c2-pin are drawn ends or bores of uncertain depth. Crosses on tooth ends are conventions. None are extra metal.

## Scale and levels

I measured widths between sides of circular parts in 13 and compared diameters in the earlier independent plan profiles. For the latter I used twice a representative radius of the actual boundary, including the inner line at 102 on G. The initial candidate for that line was the broad body. It would miss by 35 pixels with this fit. It fits the **upper boss** instead, within 1.4 pixels. The two lower shoulders disagree enough that I keep both checks.

| Circle | Diameter on 11 | Across 13 | Residual on 13 |
|---|---:|---:|---:|
| G shaft | 165 | 240 | +3.34 |
| G upper boss | 204 | 294 | +1.40 |
| E shaft | 138 | 196 | −1.93 |
| E sleeve | 181 | 260 | +0.39 |
| Stationary guide | 58 | 80 | −3.19 |
| Wire sleeve | 88 | 124 | −2.22 |
| Moving pin | 79 | 110 | −3.31 |
| Check only, G projecting ring | 239 | 351 | +8.20 |
| Check only, G body | 239 | 328 | −14.80 |
| Check only, D shaft | 146 | 210 | +0.59 |
| Check only, D tooth tips | 628 | 893 | −7.74 |
| Check only, S shaft | 110 | 142 | −15.77 |

A fit through zero, sum of products divided by sum of squared plan widths, gives **1.43430 section pixels per plan pixel**, RMS residual 2.48 pixels on seven diameters. My earlier expectation was about 1.42. The held-out distances E to guide, E to loose wire and guide to loose wire give 1.414, 1.399 and 1.421 using the new centre picks. Do not spread an error at S over the whole drawing. Its shaft could step, and the perspective end of a cylinder is a poor place to measure. D crosses the gutter, so its centres are estimates based on the unbroken section (about x 1844 on a and x 26 on b in the cut). Only the side of D away from the fold is reliable for a radius.

Using the 40-tooth, four-inch pitch example and the measured 15 px module in [scale.md](scale.md) gives 150 plan pixels per inch and **215.145 side pixels per inch**. This assumption predicts 107.57 pixels for the half-inch frame and 779.90 for the 3⅝ inch repeat. I find about 106 and 782–787 respectively. The departure is several hundredths of an inch per cage. It exceeds the comparison threshold at some levels. A height is (local frame top y minus edge y) divided by 215.145. I follow the slope of each sheet independently and never subtract one half's y from the other's. The x and y stations used are in `datum_lines` and `axes`. A radius is horizontal offset from the projected axis divided by 1.43430, or planar distance in the small view. It is a projected interval. Zero can simply mean the projection crosses the axis. It does not fill a bore. An eccentric lug's position in depth must come from 11. The frame has no axis. The retained decimals are for comparisons. Four pixels already represent 0.019 inch.

### What the metal shows

| What to inspect | Picks and consequences |
|---|---|
| S and G on 13a | The long X between successive bands is a long tooth of ′S. The large tooth runs from about y 1113 to 1190 in the middle. M on G has a bevel at 1209–1231 and a straight face at 1231–1329. With the full .6 lift that face spans 2.958–3.414 in and covers the 3.004–3.362 face of S. Overlap is .358 in in both complete cages. There is air below S before the lift. The contrary sign written on G deserves preservation. |
| Lower G | The outer tube stands over a skirt and a foot. There is a rim at 1663–1706, a seat at 1738–1749, a broad foot at 1793–1837 and two narrow hatched walls continuing down through the black plate. The broken parallel lines in front of the shaft are a key and keyway. A solid slab between those walls would bury the shaft. |
| D from the right, x increasing outwards | At y 1460, spindle edge near 130, next contour about 172, unhatched interval to 178, falling hatch to 198, rising hatch to 222. The latter turns out to form the cup and rim. The former goes **down** and turns out at y 1834 to form the recessed bearing flange to x 345. Its narrower foot continues to 1941. The flange is below zero. The opposite wall on 13a has a break around y 1415. The thinner wall and flange can be separated by hatch and shoulder, even though no fit or clearance is dimensioned. |
| D teeth and dogs | Radii near 279 and 313 plan pixels place the pointed lock above the ordinary ring. M/013 has a Q beside the ordinary level. I use ′D and ″D for the corresponding courses, with the prime count less clear than the radii. Upper and lower internal blocks a and s appear at y 1271–1302 and 1318–1352 on b. The radial tongue at 1222–1249 clears the upper block by .102 and the upper ring by .086. A .225 downward shift gives an overlap with the upper block. Which tongue acts at each lift needs its plan angle too. The warning projection r is lower down, immediately below the ordinary course. The lower narrow mark near the arm is a candidate for t. |
| D arm and loose wire | The opposite circle formerly called hidden-pivot at (1114,1090) is only 2.83 pixels off the exact antipode of (1732,706) about D. The two arm ends and pins at both ends in M/013 make this a second ′w. The frame is black beside it. In 13a the pad above the loose wire ends near 1593 and the next head meets its bevel near 1831. The arm is hatched at 1607–1702, only part of the length of the pin. |
| Warning apparatus | In the small plan the upper circle at (919,1951) is the loose wire end over the foot. The lower at (917,2109) is the guide on which the fixed wire slides. The tongue n points into the open throat of k and m. In the cut at x 1000, lower n face y 1185, fork top 1198 and bottom 1279, thin shelf to 1312. Lift of E by .65 first takes up .060 in, leaving .590. At the other level the analogous figures are .068 and .582. The fork alone is short of .6. These differences are comparable to the reproduction uncertainty. They cannot establish designed play. |
| E shank | The two rising-hatched walls straddle the unhatched shaft. The arm grows out of the near wall. At 1520 the hatch reverses into a stepped foot with a transverse dotted feature at 1546–1595. The narrow band above the frame in the uncut view has repeated margins. The small plan shows a diagonal pair of dotted sides through E. The association with that pin and the identity of the two dark side marks are provisional. |

On all 26 diagonally hatched profiles I checked direction four pixels inside the outline, after a one-pixel Gaussian smoothing. Twice the sum of products of horizontal and vertical grey gradients divided by their summed squares is positive for /, negative for the opposite slope on this sheet. All 26 signs agree with the visual assignments. The two partial walls at G are weakest, about +.25 to +.28. The two adjacent walls of D on b give +.94 and −.92. A drawn boundary still separates neighbouring pieces of the same hatch.

## The other direction, from ink to trace

[11 map](ink-11.png) and [list](ink-11.csv) · [13a map](ink-13a.png) and [list](ink-13a.csv) · [13b map](ink-13b.png) and [list](ink-13b.csv) · [exact counts](ink-counts.json)

A narrow search about the picked stroke follows the darker ridge, with a penalty for leaving the guide. The last test samples the whole segment at intervals no greater than .27 px. The grey limit is 205 out of 255 by bilinear interpolation. Unreadable edges are excluded from the overlay and all support calculations. A second pass checks the exported coordinates every .25 px with a three-level rounding allowance. It checks all new paths, closure and simplicity. Only 83,053 of 101,381 path pixels on a and 75,632 of 89,402 on b are supported, counting shared edges on both profiles and including the detail paths. Dashes include intervening paper in the denominator. The inverse check below measures something different.

I take **every** source pixel at grey 175 or darker. Within three native pixels of a supported line is grey-blue, additional support from R or the open supplement is dark blue, untraced hatching and solid fill in a recorded cut area are ochre, and all that remains is red. The hatch masks are shrunk by two pixels. No broad mask excludes the fold, title, arrows or gear interiors. The CSV lists every eight-connected red component by ID, bounding box, pixel count and reading. The maps preserve their exact pixels, including single dots. The added registers for [11](ink-11-added.csv), [13a](ink-13a-added.csv) and [13b](ink-13b-added.csv) locate the blue additions separately. A nearby stroke or a hatch mask can still conceal a line. No coverage fraction certifies the mechanism.

| Sheet | Ink | Near lines | Hatch / fill only | Left before supplements | Left now | Left at 2 px |
|---|---:|---:|---:|---:|---:|---:|
| 11 | 170453 | 165680 | 0 | 8004 | 4773 | 5422 |
| 13a | 258400 | 194673 | 55570 | 8670 | 8157 | 8530 |
| 13b | 331218 | 197671 | 133304 | 408 | 243 | 1642 |

* On 11 the old trace missed dashes within R, the return below it, parts of the inner course of D, some opposite arm and warning traces, and dotted continuations of the support behind S. These are additions to the old reading, with no change to its files. Of the 4,773 pixels still red, 557 form the printed number 250, 537 the heavy index by D and 3,097 the arrows on eight axes. The remaining 582 include 175 pixels near the crossing of K and D whose owner I cannot decide. I cannot tell whether the short extra flanks at the D–P mesh describe different depths or a correction in the print.
* The first pass missed the sides of the through piece beside the guide on b, the edge on n in both sections, the two short tube sides at the gutter on a and the end through the arm eye on b. I split those profiles or added the line before the final count. I also corrected the abbreviated X at the lower end of S. Of the 8,157 red pixels on a, 7,841 form the extreme paper edge at x 1736–1740. Among the remaining 316 are a short line at the left shoulder of S, a key dash on G, two fragments at a tooth cross and the broken bearing at the gutter. On b only 243 remain, including 77 on the irregular ends of the frame and 14 on a possible scratch at the edge of the wire. The tables keep even the unresolved fringes.

## What is inside R?

[Follow the coloured strokes](R-6x.png) with the [piece key](R-key.md) and [native coordinates](R-lines.json). I turned the **coordinates** so the narrow lid is horizontal, with origin (1899,269), first axis parallel to (155,−64) and second parallel to (64,155). The overlay itself stays on the page. A separate inverse test in the polygon around the box, projecting member, eye, catch and both dotted marks, using only these coloured lines, leaves zero ink pixels farther than three pixels away. That assigns the marks to trace groups. It cannot identify their function by itself.

* R01 is the outside rim and the hidden rectangular cavity, R02 the narrow strip at the end. R03 emerges through it, interrupted once on both edges. R04 is its thick end with a collar. Continuations at local x 117–156 step around the R05 pin. Its centre x 138 falls within 1.5 pixels of the rod centreline. The end could be a screw head. The narrow twin strokes on the side of R05 belong to that fastening in my reading.
* R06 is the wider stepped guide at x 62–106. R07 is the pair of long parallel dashes entering from the left at y 62 and 121. R08 is the inner cheek around the large circle. R09 is that circle with the two lines crossing it. R10 is the part projecting from the left wall. R11 is the pair of opposed zigzags there. R12 is the little round end between them. The centres of R12, R09 and R05 fall at y 91.5, 90.5 and 91. That collinearity supports a common transverse train. One reading is an adjusting screw, follower and roller with spring pressure. A round nut or washer with a slot in its head and a short thread would account for much of the same ink. I cannot identify a coil, spring rate or thread lead.
* R13 is the pivot with a larger dashed circle and diagonal slot behind it. R14 is the eye leading to a neck and narrow nose. R15 is the small pin at the neck. R16 is a **different return** whose two curves come from the case, then disappear under the flange. The dotted sides running past the pivot and back beneath the nose close the visible extent of the return. The interrupted jaw and that wider return should not be fused on plan evidence. R17 and R18 are the two dotted outlines beside the nose. The left has only three well defined sides. The end estimated for its missing side enters the positional test only.

### Two ways of making the throw

**1 · A catch swinging in plan, with a separate lifting surface.** If the round eye at (1927,473) is a vertical pivot, the catch can turn sideways. A spring or weight acting through the roller could bring it in after the wire begins to lift G. The lip then bears underneath the flange. For an entire .6 inch rise a ramp with rise equal to run needs 90 plan pixels of run. At the observed tip station, 103.89 px from the pivot, this would require 49.63°. The mouth measures about 36.50 px across and the nose 19.42 px, leaving about 8.54 each side when centred. Even the whole mouth is far too short for that ramp. The large circle also has at most 87.4 by 63.8 px of free motion if translated bodily in the dotted cavity. A **short** final throw plus retention is geometrically plausible. No rise profile or elevation of a lifting surface survives here. A vertical pin and flat catch alone give no lift.

**2 · A lever tipping in elevation.** If the transverse line of the three centres is part of a rocking or rolling support, the projecting member could supply a moment and the nose under G could rise as its other end drops. Taking the eye as the projected fulcrum and the measured reach as a horizontal start, a 90 px lift requires 60.03° and shortens the reach by 51.99 px. The tip projects only about 17 px beyond the chosen mid-contact station and even a .3 inch lug spans 45 px. A level start would lose that purchase. With the same observed projection at both ends of a stroke centred on level, the lever instead sweeps 46.84° and the midstroke overhang changes by only 9.33 px. A follower or a partial lift could accommodate that. Against this reading, the eye and slotted end look circular in plan, as a vertical pivot would. Neither a horizontal fulcrum through that eye nor the initial elevation is established. The arm is long enough. Its axis and travel limits remain open.

**Which piece moves between the dotted outlines?** The marks lie at radii 144.47 and 145.61 px around G, angles −118.74° and −82.69° in the turned coordinates. Their centres are 125.25 and 124.30 px from the eye. The visible nose reaches about 119.6 px. Both centres are just beyond it and both near edges within reach. Distance alone does not choose the moving member. The stronger clue is their separation of **36.05° about G**. The seven measured tips give a mean pitch of 18.4°. The two 32-tooth courses on S pass two teeth of G through P per two teeth of the 40-tooth D, one digit. That predicts **36.8°** on G. The two outlines also have different orientations. I favour end positions or seats related to G's stroke. They could still be two separate lugs.

At .2 by .3 inch one expects 30 by 45 plan pixels if both dimensions lie in that plane. The visible sides span about 31–40, too square for a secure identification. In the **side view**, the three repetitions of the lug below the shoulder measure 66, 61 and 64 pixels across by 46, 48 and 49 in height, or .284–.307 by .214–.228 inches. That is better evidence for the given dimensions. A vertical thickness need not appear in a plan. The printed mechanism and Bromley's account at scans 16–17 support R finishing the motion and holding G while the wires drop. Neither test proves the inside of the box. A section down that common transverse line and another through the eye and the edge of the flange, or a detail of R in both positions, is the useful missing evidence.

### Independent transcription before comparison

On the lettered plan I read A cam, K lock, N warning arm carrier (±.29, last digit doubtful), F +.65, H and its two gearing courses, D ±.225 and −.4, P +.57, S +.5, G −.6, E +.65 and R by the oblique case. Q appears beside the tooth level in the section. The small plan on 13b in the lettered copy gives +.6 on the wire and +.65 at E. The primes and the tiny letters by the bridge and sector lug are much less clear. I read w as the fixed lifting assembly, ′w as the travelling wire, n the tab on it which k or m can lift, a and s as separate zero stops, u as a tongue, and r and t as warnings for the two senses. The warning path is r to c or t to d, then b to e on E. I preserve the minus at G as an inscription. The sector teeth have to move up relative to S at engagement. A sign on a shaft alone cannot tell which sleeve is being lifted.

### Reproduce

Start at the repository root with Python, PyMuPDF, NumPy, Pillow, SciPy and Shapely. Inputs are the three book scans, `profiles.py` and the old `parts.json`. All files needed for the numerical checks are here. There is no network step.

```powershell
Set-Location readings/codex/reading-codex
python -B side.py
python -B counter.py
python -B audit.py
python -B register.py
```

The first command writes the side paths and checks polygon validity. The second traces R, tests the hypotheses and writes the sixfold overlay. The third checks the stored strokes and makes the maps and complete lists. The fourth scores hatching, writes the compact register and checks the heights and ratios.

## Comparison with Claude, after the independent commit

I opened the other reading only after commit `55428f79a26fed00d9d2977394e25e1008a91029`. The report above, the paths, their heights and their predicted tests stand as committed. Everything below compares the two sets of evidence at that revision. Run `python -B compare-side.py ORIGINAL_REPOSITORY` after the same directory change. This optional comparison requires the historical Git repository. The script reads both sets of files from that commit with Git, so the numbers do not drift as either reading changes.

### The two ends of the loose pin are the consequential difference

![The pin ends in three views, with the two sets of edge choices](wire-ends.png)

[All 41 pairs of heights with differences over .02 in bold](levels.md) · [All 82 endpoints with the effects of edge, scale and frame separated](height-comparison.csv)

[The file](../../claude/heights.json) has 41 intervals, and I compared all of them. I took the intersections of the original profile picks with the verticals used by Claude, using the local datum on the same page. This is why a long piece's overall extrema in the register can differ slightly from the table. The thickened hub lacks comparison x coordinates, so I used its shoulder at x 237 and the return at 236. For the edge of E's block I used the visible side at 1461. For the lower frame I used the two broken rear lines through x 600. The indices after a colon in the CSV refer to the outgoing edge of a search pick, counting from zero.

**54 of 82 endpoints in 31 rows** differ by more than .02 inch on the original scales. The largest absolute difference is **.0582 inch** at the top of the movable wire. The lower contact differs by .0285. The length differs by **.0868 inch** using those original readings. The other thickness differences over .02 are S_long −.0330, C_drum −.0202, W_finger −.0221 and F_hub_upper −.0288 inch. The signs throughout are mine less Claude's.

* **Wire.** At x 1350 Claude took y 1583.9 and 1837.7. I took 1593.4 and 1831.0, including the pin's two bevels. On 13a, follow the slopes. The upper head narrows going up, the pad narrows going down. They meet at the waist. The same applies upside down at the lower end. A new measurement across the central 35 pixels gives dark ridges at 1584.4 and 1591.1 above, 1831.4 and 1838.1 below. My original upper pick is about two pixels too low at the centre, though it follows the ends of the sloping seam. **Use the inner pair**, about 240.3 pixels apart. The uninterrupted view at the other end of the arm gives 238.2 pixels and the storey above gives 242.4. The outer pair would give 253.7. It takes the pad bevel above and the next fixed end below into the moving pin. On the common 213 scale the centre recheck gives about 1.128 inches of loose metal. On my 215.145 scale it gives 1.117. Keep the two scales separate.
* **Scale.** For a like-for-like sensitivity test only, put both readers on 213 px per inch and the same zero at each edge. Then the difference is just the difference of the original y picks divided by 213. **80 of 82 endpoints agree within .02**, the worst of those 80 being .0188 at the rounded hub. Only the two pin ends remain outside. Claude's 213 gives nearly half an inch for a 106-pixel frame. My 215.145 follows seven diameter pairs and is closer to the 3⅝ repeat on both sides. His 152 plan scale corrects apparent anisotropy, mine records raw coordinates. Neither settles the inch to better than roughly a percent. I would keep the native outlines, use the local plate tops and give the original stated movements precedence over a length inferred from the scan.
* **Finger, wire and rim.** The top of W_finger differs by .0520, of which .0367 comes from scale, .0058 from zero and .0094 from the picked edge. Both upper bounds lie on the plate and neither shows the concealed tip. The head just above the plate on W_wire has a crest near y 1046, closer to Claude's 1045.5 than my rough 1042.5. At D the rim really does reach the plate above. The carrying wheel has no obvious room to rise with the shaft. I agree on its job. At the hub use the first straight flank below the cove if the full diameter matters. Claude's 1505 is inside the curve. My 1509 is at the change to vertical. At t the upper stroke in the gutter centres near 738.6, closer to Claude's 738.2 than my 741. The lack of a full projection there limits identification.
* **E.** The black frame begins about six rows higher at x 1461 than at x 800. Claude uses the same reference y ≈876.2 across that entire view. For E_block the lower endpoint loses .0246 inch simply from this difference of datum. I favour the local reference. In the warning comparison use the two faces on the same section wherever possible. Mixing the far side of the main section with this section introduces an avoidable shift.

### Lettering and jobs

I checked all 44 placements in [letters.json](../../claude/letters.json) against the lettered prints at scans 53 and 55. The 12 axis markers are within 2.39 native pixels of the earlier independent centres. The largest separation is G. The agreement locates the axes well enough to distinguish them from one another. It does not distinguish levels on a common axis.

| Marks, including repeats | Reading after comparison |
|---|---|
| D, ′D twice, u twice | D ±.225 and −.4 belongs to the shaft carrying u. The two ′D marks belong to the same gear. Claude is right to avoid a definite ″D on the lock. My ″D was a proposed distinction based on the smaller radius. Q is visible beside the gear in the elevation. I would retain “pointed locking course” for the upper ring. |
| a, s, f? | Separate zero stops a and s agree with the text and the two levels. I read the upper internal mark as g? on 13. Claude reads f? on 11. Neither is secure. I would call this the upper comb and withhold a letter. |
| Two r, two t, c, three d, b, e | Agreed. r works with c to warn on addition and t with d on subtraction. The several d marks follow the same lever system on N. The b connection takes motion to e on E. The rim block and the hub arm belong to different levels. |
| N, K, A | N ±.29 is consistent with the arm clearance. I agree on the digits, with less confidence in the last one than on D. K locks and A sets the levers. The old local labels P, Q and K are superseded in that order. |
| E, m, k, n | E +.65. The two prongs are m for adding and k for subtracting. They come under n. I agree on the notch band at the foot. The two black ends on the projecting block do not by themselves identify click springs. I would call it a two-hole or two-pin boss until a detail confirms its innards. |
| w, ′w, x twice, v | w +.6 on the small plan is the fixed assembly in line with a loose pin. The two ears x flank the end, v is the thinner lower projection, matching the relative height under the fork. I favour Claude's v over my tentative v?. The guide at (1841,684) has its own centre. The w mark at (1732,706) is a projection above a movable pin. It cannot turn that pin into the guide. The opposite circle ′w is the other movable pin. |
| G, M, p, o, R | G reads −.6 on the shaft, M is the toothed sector and p is the shoulder lug. I agree on p after finding it in the section as well. o is by the neck of the catch near the small pin. I would label the catch as a whole provisionally. The letter does not determine the pivot axis. R identifies the counterweight assembly. |
| P, ′P, S, ′S | P +.57, S +.5. P is the transfer pinion. S carries both a broad coarse course and a long fine one. I place ′S with the long tooth in elevation. Its mark beside the outer circumference on the plan alone would be ambiguous. The sequence of those two lifts is still open. |
| F, ′F, H, ′H, ″H | F +.65. I agree that the small 22-tooth member is ′H and the interrupted pickup is ″H. ′F is the other interrupted wheel. Counting a wide stop separately accounts for the one-tooth difference from the original profile count on each. There is no need to add a tooth. |

### The four corrections and the bearing

1. **Warning direction.** I agree with the change to r for addition and t for subtraction. [TR 166, scans 14 and 17](https://web.archive.org/web/20070831154358/http://www.it.usyd.edu.au/research/tr/tr166.pdf#page=14) identifies the two paths. On my heights a .29 excursion bounds the resting top of c at 1.788–2.078 and the underside of d at 1.460–1.750 inches. These are inequalities, not drawn elevations. I trust Claude's higher top pick at t as explained above.
2. **Inner courses.** I agree with a comb in the upper row and two separate pairs of stops lower down. The ends of u enter the three rows at three distinct displacements. The drawing shows the near stops. Assigning the hidden partners at 180° follows the two copies of the digits and the opposed arms. Those partners are less direct evidence than the near lugs. The purpose of the comb is open.
3. **Lug.** I agree that p projects, with o over it in plan. The measured height is 2.358–2.581 in my frame. The word “notch” is misleading for p. The broken contour hides a continuation of the flange. The nose could bear on p, while the much broader dashed return R16 reaches beneath the flange at another height. No elevation of o establishes that it must be entirely above p throughout the motion. If it rests immediately above p at the start its lower limit would be about 2.58 in on my scale.
4. **Counting.** I agree with the change to counting significant places. [TR 166, scans 26–27](https://web.archive.org/web/20070831154358/http://www.it.usyd.edu.au/research/tr/tr166.pdf#page=26) gives independent evidence for the progressively longer pickup sectors. Thirty steps at 9.86° give 295.8° against 294.55° from nine digits through the 40 to 22 pair. The drawing is consistent with the last pickup. It cannot establish the complete stack by itself.

**Bearing tube.** Yes. At x 187 on b the opposite hatch extends from the wheel floor down to the underside of the plate. The flange is 43 pixels thick, about .200 inch. The inferred outer bearing radius (198−26)/1.4343 is about 120 plan pixels. The old plan's circle has median radius 122. The section and plan favour Claude's revised 121.7 over 117. The boundary at x 222 separates the outer ring for the pin arms even though it has the same hatch as the hub. I would keep the narrow internal strip unassigned. The flange seats the bearing axially. How it is prevented from turning is not legible.

### What the five written distances test

[Claude's five comparisons](../../claude/written.json) recompute to his printed precision. Here are the unrounded differences to useful precision with the original signs kept on the instructions. The numerical columns report distances, all positive.

| Test | Inscription | Claude | Independent |
|---|---:|---:|---:|
| Clearance over the G tube | −.6 | .601 | .591 |
| Rise left after E takes up the gap, mixing a and b as in written.py | +.6 | .582 | .561 |
| u down to a, centre to centre | −.225 | .236 | .238 |
| u down to s | −.4 | .467 | .463 |
| u up to the comb | +.225 | .259 | .253 |

The mixed-sheet result differs by .021. I prefer the gap read directly beside the fork on 13b, giving .582 and .590 in the two cages. The inscription at G gives the shaft's negative movement. The clear height over the sleeve is consistent with an upward movement of the same size. This does not prove which part pulls the raised sleeve down. The tooth end needs an opening above it. The elevation does not resolve its plan shape.

I would call the last three tests **engagement checks**. They do not all agree to .02 as centre distances. The written −.4 leaves the two centres .063 apart by my reading, and +.225 leaves .028. Moving the measured arm through the written distances still gives 100%, 97.4% and 62.8% of its thickness in the upper, middle and lower rows respectively. Claude's numbers give 100%, 96.9% and 61.4%. This supports his operating interpretation without assuming that each movement centres the arm exactly.
