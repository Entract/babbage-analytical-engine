# Can the wheels in these drawings be joined?

**The registers in 1–7 and the transfer gearing in 8–10 fit one four-level arrangement. The carriage in 11–13 cannot share the actual S drawn on 8.** Both plans put two teeth through a mesh per digit and the long faces run at nearly the same heights. But S in 8 has **28 fine and 28 broad teeth**. S in 11 has **32 fine and 32 broad teeth**. The first would turn 25.714° per digit, the second 22.5°. Changing the reproduction scale cannot change this count.

[Check the ink tooth by tooth](overlays/counts.png) · [All ten overlays and the ink audit](ink.md) · [Measured heights](heights.csv) · [Four operations](moves.md) · [What to test before building](predictions.md)

## Which drawings

I worked on the [book impressions](../../book-1889/README.md) at their native resolution and independently read the letters and dimensions in A. G. Bromley's [TR 166, scans 45–55](https://web.archive.org/web/20070831154358/http://www.it.usyd.edu.au/research/tr/tr166.pdf#page=45). Scans 45–49 show 1–5. Scans 50–52 show 8–10 and 53–55 show 11–13. Pages in the notes are **printed** pages of TR 166, usually three fewer than the scan number. See especially [pp. 5–9](https://web.archive.org/web/20070831154358/http://www.it.usyd.edu.au/research/tr/tr166.pdf#page=8), [pp. 11–15](https://web.archive.org/web/20070831154358/http://www.it.usyd.edu.au/research/tr/tr166.pdf#page=14) and the [captions on p. 38](https://web.archive.org/web/20070831154358/http://www.it.usyd.edu.au/research/tr/tr166.pdf#page=41). The report images are not distributed here.

- Bromley associates 1–10 with A/048, April 1837. The lettered copies of 2–5 read 10 May 1837. Both 8 and 9 read April 1837. **10 reads April 1838** in the top right of scan 52. This could date the inscription or the impression. It need not date a redesign. Plate 1 has a different orientation in scan 45. I used the orientation of the book throughout.
- The lettered 5 has two sign wheels at the top and four ordinary wheels below. The unlettered 6 and lettered 7 have **four** rims at the top, as well as four below. There is also a break ellipse on A in 6 and 7. The independently lifted H reaches the upper pair. I cannot assign the extra pair a separate sign control from these pictures.
- For 11–13 Bromley gives A/041, 4 December 1836. I used the earlier independent [plan](../parts.json) and [sections](../levels.md), plus the standing carriage's vertical registration at `c41233c`. In the older transcription `main, mid, back, far` mean **D, P, S fine, S broad** on the lettered print. The old local letter L on 11 is **not** evidence for a second long pinion L on that sheet. The separate sector axis G on 11 is also different from transfer G on 8.
- The two-register arrangement in Bromley's fig. 1 and A/051, and his Plan 16[a] description (pp. 9, 15), reduce the gap between frames and change the route to the carriage. They cannot supply a missing four-register elevation. Likewise, the sign rod **B** of 5 is unrelated to the counting wheels alongside D on 11.

## The plans, in pixels

Angles in [parts.json.gz](parts.json.gz) run clockwise from the positive x axis. Each tooth has its own pick. Widths here are twice the 98th percentile radius of the ink-supported outer walk, rounded to the nearest pixel. The corresponding 2nd percentile gives a robust root. These are envelopes, **not pitch diameters**. The long tooth surfaces have dashed outlines on 8. The 14 holes on L are independent confirmation of two small teeth per hole. Each is a separate contour. The second broad rim of L appears in section, but one cannot count its teeth separately in the plan. I assigned the visible broad contour to the head and left the count and phase of `L-foot` null.

| Plate and row | Centre | Teeth | Root Ø | Tip Ø | Other check |
|---|---|---:|---:|---:|---|
| 1 A | 661,535 | 40 | 809 | 904 | shaft about 274, key about 69 |
| 1 lock | same | 20 | 680 | 828 | 2 scales of ten, hollow near each numeral |
| 8 A | 828,578 | 40 | 790 | 892 | shaft 282, key 70 |
| 8 J | 301,940 | 20 | 381 | 472 | hole 140 |
| 8 G | 1345,951 | 20 | 377 | 468 | hole 140 |
| 8 L fine / broad | 436,1434 | 28 / 28 | 546 / 706 | 633 / 810 | opposite holes at (239,1430) and (633,1440) |
| 8 S fine / broad | 1195,1444 | 28 / 28 | 548 / 703 | 636 / 806 | lifting eyes near (836,1123) and (1556,1766) |
| 11 D | 1424,897 | 40 | 573 | 635 | two origins for the carry |
| 11 P | 1885,1116 | 28 | 385 | 449 | a single intervening wheel |
| 11 S fine / broad | 2336,1094 | 32 / 32 | 455 / 563 | 521 / 644 | both rows marked 32 on scan 53 |

**Scale from the four fine meshes on 8.** Divide each centre distance by half the sum of its tooth counts. The four results are 639.35/30 = 21.312, 512.11/24 = 21.338, 637.51/30 = 21.250 and 515.31/24 = 21.471 px per module, in order A–J, J–L, A–G, G–S. The mean is 21.343. The centre errors about it are −0.93, −0.12, −2.78 and +3.08 px. With a four-inch 40-tooth pitch circle (p. 6) that is **213.43 px/in**. The broad row gives 759.07/28 = 27.11 px per module, 1.270 times the fine value. Exactly 8 teeth per inch of diameter against 10 would give 747.0 px between L and S, **12.1 px short**. Do not silently force that later convention on this pair.

**Do 1 and 8 depict the same figure wheel?** Their outside diameters differ by 12 px. Scaling the first by 892/904 predicts an 798 px root on 8 (8 px high), a 270 px shaft (12 low) and a 68 px key (2 low). The drawings agree better on the rim than on the shaft. With 1 scaled down to the 856 px rim on 4 the lock should be 784 px across, as drawn (x about 595–1381). The shaft prediction is 259 px against 256–258. Eye spacing 1,026 on 1 predicts 972 px against about 976 on 4. On 3 and 4 the bearing bores span about 337 and 336 px and the h uprights stand about 978 and 976 px apart. The frame fits the wheel detail.

**Check on 8 against 9 and 10.** I used the following working scales for elevations. They are rounded estimates from a roughly 4.18-inch outside A diameter (892/213.43), checked against the half-inch frame. For 3 I transferred the frame spacing of the uprights from 4. Local skew and nonuniform reduction contribute several pixels. In particular approximate the shaft centres at mid-height, then compare their **horizontal projections**, never the full plan distances. The predicted A–J, J–L, L–S, S–G, G–A projections differ from those on 9 by +3.7, +8.4, +6.5, −4.7, +6.4 px (observed minus predicted). On 10 they differ by −0.4, +4.9, +8.8, −5.9, +8.1 px.

| Outside span | 8 projected on 9 | 9 observed | 8 projected on 10 | 10 observed |
|---|---:|---:|---:|---:|
| A | 777 | 778 | 761 | 756 |
| J, G | 411, 408 | 406, 406 | 403, 399 | 394, 394 |
| L, S fine | 552, 554 | 554, 552 | 540, 542 | 538, 540 |
| L, S broad | 706, 702 | 708, 712 | 691, 687 | 694, 686 |
| A spindle | 246 | 236 | 240 | 232 |

The roughly 10 px disagreements are larger than the pen line. The four central tooth **heights** agree better. On 4 the square working ends of wheels 4,3,2,1 have centres 373, 478.5, 725, 830 px. On 9 they are 537.75, 631.5, 850.5, 945.75. With just the working scales, 4 predicts heights above the lower frame greater by 8.8, 6.8, 2.2, 2.2 px on 9. With the two printed frame tops registered instead, multiply (933.5 − y) by 683/764.5 and compare with (1037.5 − y on 9). The residuals fall to **+1.0, +0.5, −0.7, +0.7 px**. On 10 the corresponding centres are 572.75, 666, 882, 975.9. The working scales alone give differences of +4.9, +4.5, +1.6 and +2.3 px. Registering 672/764.5 gives −0.1, +0.5, −0.2 and +1.4 px. The height of the square faces is 72–74 px on 4, 64–65 on 9, 62–65 on 10. Scaled by the frame repeat, the 4 prediction is 64–66 on 9 and 63–65 on 10. The extra sloping ends on 3 below and 2 above also correspond.

## Is a storey 3.625 or 3.697 inches?

Bromley p. 6 gives 3⅛ inches clear plus ½ inch of frame. The standing carriage uses 3.697 between frame tops. The table shows both residuals in **pixels**, observed minus expected. I used the top surface of the plate **under** each cage as z = 0, up positive, with an explicit datum for every section record. `F0` at the top, `F1` in the middle, `F2` at the bottom. Plate 2 has no frame, so its origins are inferred from the outer shoulders and the repeat of the wheels. Its absolute heights have less weight.

| Plate | x at middle | y of three tops near A | Mean repeat | px/in | Inches | Δ 3.625 | Δ 3.697 |
|---|---:|---|---:|---:|---:|---:|---:|
| 2 | 519 | 182, 961, 1737 | 777.5 | 210 | 3.702 | +16.3 | +1.1 |
| 3 | 985 | 113.5, 881.5, 1649 | 767.8 | 206 | 3.727 | +21.0 | +6.2 |
| 4 | 991 | 169, 933.5, 1699 | 765.0 | 205 | 3.732 | +21.9 | +7.1 |
| 5 | 944 | 493.5, 1194.6, 1896 | 701.3 | 189.5 | 3.701 | +14.3 | +0.7 |
| 6 | 934 | 504.4, 1197.4, 1892 | 693.8 | 187.5 | 3.700 | +14.1 | +0.6 |
| 7 | 1017 | 513, 1217.7, 1923.5 | 705.3 | 189.5 | 3.722 | +18.3 | +4.7 |
| 9 | 835 | 354.5, 1037.5, 1723 | 684.3 | 186 | 3.679 | +10.0 | −3.4 |
| 10 | 854 | 393.5, 1065.5, 1730 | 668.3 | 182 | 3.672 | +8.5 | −4.6 |

The diameter-based scales favour the carriage repeat. The two individual repeats on 10 differ by **7.5 px**. On 4, using 103 px of thickness as half an inch gives 765/206 = 3.714. On 9 using 92–94 px gives 3.719–3.640. Changing the reading by another pixel readily moves this estimate. If the plate ink is 2–3 px wide and the print has different x and y reductions, the small residuals cannot define a shop dimension. **One repeat near 3.70 is plausible**. Hard-coding 3.625 on one side and 3.697 on the other would lose .36 inch in just five intervals.

## At the carriage

| Same question across the two drawings | Quantitative answer |
|---|---|
| Fine pitch | On 11, P–D = 510.37/34 and P–S = 451.54/30 give 15.011 and 15.051 px/module. 150.31 px/in on the four-inch convention. D should span 628 px using 8's A envelope, against about 635. P should span 446 using 8's L fine, against about 449. Compatible tooth family. |
| Is P one of G or J? | No. They have 20 teeth and P has 28. These axes have distinct roles. P can stay on the fine face of S and move .57 to D. Neither the spacing nor that stroke identifies P with a four-position selector. |
| Does the same S fit? | Transferring 8 to the 11 scale gives about 448 px fine and 568 broad, against 521 and 644 on 11. Differences of 73 and 76 px. The required fine pitch radius increases by .200 inch, about 43 px on 8 or 30 px on 11. For G–S at 10 teeth/in a 32-tooth S needs 2.6 inches, or 555 px on 8, about **40 px beyond** the observed 515. The broad pair at the printed 8 pitch would need another 54 px between L and S. Conversely at 11's P–S centres a 28-tooth S would need 421 px, about **31 px less**. |
| Do S heights match? | Down S on 9, first full cage, fine −.143 to 3.011 and broad 3.011 to 3.360. Next cage −.160 to 3.029 and 3.029 to 3.370. Carriage fine −.138 to 3.037 and broad 3.039 to 3.401. Ends differ by about 1–8 px on 9. The S lift labels are +.47 and +.50 respectively, about 6 px apart on 9. |
| Could the coarse mesh cross from 28 to 32? | The tooth counts alone allow it. The measured broad pitch on 8 divided by the fine pitch is 1.270. On 11 a pitch radius near 301 px at 32 gives about 1.25, with no full mating L on that sheet to fix the broad pitch. No common centre, end phase or coupling between the two layouts is established. |
| Is D just A4? | D's square flank is 2.465–2.766, A4 on 9 is 2.513–2.860. The shared interval is .253 inch. D has its own warning gear, lock course, two origins and different zero dogs. It cannot replace a register by matching the tooth count alone. |

**Decision for the next comparison.** Preserve both readings. A common arrangement for 1–10 and a common working height with 13 are well supported. The transfer into 11 is a route in Bromley, not a fully dimensioned joint. A drawing that puts A, J, G, L, S, P and D together with tooth counts, or a revision replacing one S, would decide the missing connection. An extra pair of wheels or a relocated shaft would be a design intervention. None has been added here.
