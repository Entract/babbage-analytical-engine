# How to check the tracings

Start with the [independent count strips](overlays/counts.png). For the dimensions see [match.md](match.md), the [motion table](moves.md) and [predictions](predictions.md). All drawings in this directory are measurements on the book impressions. The dated copies in TR 166 supply letters and alternative readings, never replacement pixels.

| Plate | At twice the original width | Missing ink, native pixels | Residual boxes | What to look at |
|---|---|---|---|---|
| 8 | [plan](overlays/08.png) | [map](ink/08.png) | [CSV](ink/08.csv) | Two pitches at each long pinion, fourteen holes on the left, lifting bridge on the right |
| 9 | [down](overlays/09.png) | [map](ink/09.png) | [CSV](ink/09.csv) | S in section and the ends of two different L wheels at a frame |
| 10 | [up](overlays/10.png) | [map](ink/10.png) | [CSV](ink/10.csv) | L cut through its opposite holes and pegs. One broad course on S, two ends on L |
| 1 | [wheel](overlays/01.png) | [map](ink/01.png) | [CSV](ink/01.csv) | Dotted lock and alternative finger position, both eyes d |
| 2 | [wheel sections](overlays/02.png) | [map](ink/02.png) | [CSV](ink/02.csv) | Flanges, shoulders, opposed b lugs and lower arms seen across their faces |
| 4 | [assembly](overlays/04.png) | [map](ink/04.png) | [CSV](ink/04.csv) | Recesses in F and d, empty hole for B, differently facing bevels |
| 3 | [frame](overlays/03.png) | [map](ink/03.png) | [CSV](ink/03.csv) | Compare the naked bosses with 4 |
| 5 | [two sign rims](overlays/05.png) | [map](ink/05.png) | [CSV](ink/05.csv) | Cut through sign sleeve and unoccupied lower part of the upper cage |
| 6 | [four upper rims](overlays/06.png) | [map](ink/06.png) | [CSV](ink/06.csv) | Extra row pair, central break, worn lines on left |
| 7 | [lettered variant](overlays/07.png) | [map](ink/07.png) | [CSV](ink/07.csv) | Same number of upper wheels as 6, measurable tilt, B–D–E–H |

### Reading the colours

The overlays keep the original in grey. Blue is the figure wheel, violet the lock or J, pink G, green L, rust S or zero apparatus, slate the frame, ochre the rods, green the lifting bridge and head. Dashed or hidden strokes are purple. Magenta highlights picks from the second reading. White gaps in the overlays have no supported path. A stroke on an X or broken end is drawing detail, not a cut through the material.

The **ink maps** use a different key. Grey lies within 3 px of the first reading. Blue was recovered on review. Gold is ink inside the specified hatched sections or black frame strips farther than 3 px from any accepted line. Red is **everything else**, including letters, the printed travel values and arrows. No percentage here represents part correctness.

### Data contract

[parts.json.gz](parts.json.gz) keeps the earlier Plate 11 conventions and adds per-view records. There are **45 named component or feature records**, 3,136 walks including 629 closed searches, 455 vertical intervals and 252 individual angle picks on nine countable rings. This is a register of geometry, not a bill of materials. Repeated copies of a part share an ID and different view names. Left and right sections need not be separate pieces. The two A views are separate measurements of a corresponding rim. Letters can recur with different meanings. There is no independent head-on view of B, so B has no plan centre.

- `plates` contains the input hashes and raster dimensions. All `xy` coordinates are native pixel edges from the upper left, x right and y down. `centre` is the primary plan axis. Use `centres_px` by plate where more than one plan is available. For B and the pin on its head the two-coordinate marks are **elevation** centres. `section_axis_x` and [heights.csv](heights.csv) give local references. An elevation supplies an x, never a depth behind the paper. For frames and attached pieces the reference is the shaft they surround. Continuous shafts run beyond the sheet. Their intervals are only drawn extents.
- `radii_px` bounds the search on toothed rows. `clockwise_tip_degrees` starts from the right and increases clockwise. Each pick follows an individual tooth. The sequence can wrap past 360°. `local_score` measures the greyscale match in its window, not certainty of ownership. The 20 dotted lock points were picked directly on the unrolled strip instead. `count: null` at L-foot means no independent view, not a toothless wheel. `edge_13` and `level` are unused legacy fields here.
- `outlines` distinguishes outer walks, holes, shoulders, separate islands, key, open edges, bevel ends, X marks, breaks and sections. **Skip every `unreadable_edges` interval** [i,j) of edges from vertex i through the edge ending at vertex j. A flagged gap may be a deliberate break, an interrupted dash, a hidden join, a crop or just missed ink. Never close it with a new straight line. Of the retained edges, `dashed_edges` uses the same convention. Remainder solid. Overlapping projected edges can have multiple readings. In particular a rear dashed line sometimes coincides with a visible solid line. `closed` means a closed search, not permission to fill every loop. Do not subtract nested shoulder circles twice or mistake a hollow seen from the other side for a second bore.
- `height_in` records y of the picked limits at the reference axis, the frame top and the scale used to compute z in inches. `z` runs from low to high. For teeth, both the square portion and the whole bevelled interval are supplied when visible. These are section readings guided by ink, not independent micrometer observations of every repeat. Working heights come from 9 and 10. Only 2–7 expose the other details. The clipped lower repeats have no extrapolated lower frame. An index like A4/0 means the highest register in the upper complete cage. F0 is the top frame, F1 the middle and F2 the bottom.
- `L-broad` is the counted end, `L-foot` the second elevation course. `L-fine` and `S-fine` are the long, smaller-diameter surfaces. `L-web` contains the fourteen holes. `L-dogs` and `L-pegs` are the carrier and its two points. `S-runner` names the pin-bearing foot, not a demonstrated separate attachment. The edges of the sign collar indicate a thread, not another gear. The 20 triangular teeth on 1 have no depicted mating lever.

### Checking both ways

For each named boundary a narrow normal search follows the darker line near picked landmarks. For ordinary gear teeth each window is independently shifted both around and across its row, then the line is followed. The guides also encode the repeated topology of the sections. This can pick up unrelated ink at crossings. A gap counts as unknown even when a plausible continuation is available. The forward test samples at most .25 px apart with bilinear interpolation at pixel centres. Generation rejects grey above 205/255. The audit checks every retained segment at 208/255 and checks the closed paths for simple topology. The forward check passed for all ten plates.

Conversely, take all source pixels ≤175, rasterise accepted centre lines one pixel wide and measure Euclidean distance as in [the earlier audit](../audit.py). The hatch mask is the eroded interior of selected section walks, including the body of the wheels, or dense black frame patches in 9–10 plus the hatched ends in the cutaway. These masks can include letters and internal detail. The counts leave that ink separately visible. At 3 px, the first two accounting columns after total plus the final residual exactly exhaust the ink. The last column tightens the distance to 2 px. The [machine-readable totals](ink-counts.json) also give path lengths by style.

| Plate | All ink | Within 3 | Section fill | Red before review | Red final | Red at 2 |
|---|---:|---:|---:|---:|---:|---:|
| 1 | 65341 | 52726 | 0 | 12845 | 12615 | 14133 |
| 2 | 203886 | 132478 | 68396 | 10530 | 3012 | 4404 |
| 3 | 183082 | 107218 | 74730 | 22158 | 1134 | 1706 |
| 4 | 357327 | 205525 | 147975 | 14249 | 3827 | 5113 |
| 5 | 277162 | 163286 | 110416 | 12527 | 3460 | 4260 |
| 6 | 274776 | 178772 | 92521 | 13997 | 3483 | 4772 |
| 7 | 299544 | 185495 | 107954 | 18035 | 6095 | 8124 |
| 8 | 142173 | 137817 | 0 | 5753 | 4356 | 8148 |
| 9 | 363642 | 291007 | 63684 | 20440 | 8951 | 10789 |
| 10 | 354946 | 267483 | 81827 | 15615 | 5636 | 7343 |

**Review recovered 93,580 pixels.** The 52,569 red pixels left out of 2,521,879 are grouped into eight-connected components in the ten CSVs. Search-area labels are provisional location hints. Some oversize remnants deserve special attention.

| Plate | Recovery and remaining question |
|---|---|
| 1 | Rechecked opposed flanks and the dotted arcs behind the fingers. The largest remnants are the index at (642,990), arrows, letters and digits. Hidden joins of the arms and lugs are still uncertain. |
| 2 | Added rear returns at the wrist of the arms and the narrow mouths of the annular grooves. The short line near (201,934) is consistent with the return of the web. It is not evidence for a new wheel. |
| 3 | Recovered the interrupted post sides, slot across B and edges of recesses on F. Mostly lettering and torn hatch ends remain. |
| 4 | Rechecked h, the unoccupied B bore and the sloped ends at the middle wheels. Remaining arc at (865,93) is a broken view of the top of the shaft. |
| 5 | Followed B through F and the posts beside the empty half-cage. Remaining ink includes the head letters and the motion arrow. No evidence of a lower rim in that gap. |
| 6 | The long missing side of B continues through the lower frame. Remaining strokes at y 1430 and 1749 meet the return around the zero arm. The faded top left of the second pair remains uncertain. |
| 7 | Corrected the oblique rod edges. Lower returns at y 1780 and the ligature of the thread and head are not fully assigned. |
| 8 | Recovered the top arc of the second lifting eye, part of c, and the rim at the right of S. The largest remaining components are directional arrows and the top index. At the two meshes a hidden flank may run directly through a visible line. |
| 9 | Added the long interrupted sides of A behind the gears, end of the outer post and the displaced line near y 1290. There is a break through the cutaway with a small registration jump. Remnants near x 1408 and 1233 in the bottom partial cage are consistent with a tooth end and shaft respectively. |
| 10 | Recovered A, the steps at the pin carrier and the interrupted X marks. The top arrow and oblique shaft breaks survive, as do incomplete end marks on S in the bottom partial cage. The foot's angular indexing is unavailable. |

### Reproduction

Start at the repository root with Python, NumPy, SciPy, Pillow and Shapely. The input files are the ten PNGs in `../../book-1889` and, for comparison only, `../parts.json` and `../../book-1889/plate-11.png`. No network, CAD or simulation is used. The optional strip figure uses Arial if present and otherwise a local substitute.

```powershell
Set-Location readings/codex/reading-codex/plates-1-10
python -B trace.py
python -B audit.py
python -B check.py
python -B strips.py
```

`plans.py` also prints the local tooth registrations. `sections.py`, `transfer.py` and `second.py` contain the actual pick lists. `check.py` exports the height register, [flank observations](pitch.json), scale and pitch diagnostics. Do not infer motion or clearance from the audit alone.
