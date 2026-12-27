# The sixteen illustrations of 1889

Working set from several sources, checked 27 December. I couldn't verify a complete downloadable copy of the London 1889 volume. The [1889 contents and preface in Cambridge's facsimile](https://assets.cambridge.org/97811080/00963/frontmatter/9781108000963_frontmatter.pdf#page=8) identify the Difference Engine, thirteen plates and Plan 25. The portrait on PDF p. 5 brings the total to sixteen, consistent with the [physical description](https://sites.google.com/site/babbagedifferenceengine/de1archives). The folded table at page 50 is separate.

The [Hunter College extract from The Works of Charles Babbage, vol. 3](https://www.cs.hunter.cuny.edu/~eschweit/49390stuff/babbagePowerComputing.pdf#page=25) explicitly traces plates 1–13 to the 1889 printing. See printed pp. 239–253. Its last page is the split section. It omits Plan 25. Some plates predate 1838, and several are alternative impressions of one design. They cannot be treated as different views of a single machine of 1840.

| Image | Local dimensions in pixels | What can be read |
|---|---:|---|
| [Portrait](frontispiece.png) | 849 × 1194 | Cambridge p. 5, Charles Babbage and signature. No mechanical scale. |
| [Difference Engine](de-1864.jpg) | 800 × 1058 | No. 1 with pointers, figures and stacked columns, pictorial only. [1864 frontispiece](https://www.gutenberg.org/files/57532/57532-h/images/i-ii.jpg) from the same woodcut tradition, used here for comparison. I could not verify the impression in the 1889 copy. |
| [1](plate-01.png) | 1330 × 1130 | Adding wheel from above, opposed arms, numeral rings and tooth count visible. Symbols in the hub give no certain outside diameter. |
| [2](plate-02.png) | 1027 × 2043 | Vertical arrangement on a common spindle. Hub and wheel thicknesses relative to one another. |
| [3](plate-03.png) | 1651 × 1855 | Frame by itself, three plate levels and intermediate guides. Spacing ratios. |
| [4](plate-04.png) | 1701 × 2013 | Section through wheels in that frame. Clear distinction between axle, sleeves and plates. |
| [5](plate-05.png) | 1614 × 2163 | Upper sign assembly and parallel shaft added. Axis offset relative to wheel width. |
| [6](plate-06.png) | 1575 × 2138 | Woodblock view of the same assembly without letters. Outlines readable. |
| [7](plate-07.png) | 1703 × 2151 | Lettered stereotype, helps match 2–6. No independent scale. |
| [8](plate-08.png) | 1692 × 1936 | Plan of the stepping train with two lengths of pinion. Teeth and relative centres visible. |
| [9](plate-09.png) | 1716 × 2155 | Long pinions in the adding position. Engagement heights visible, hidden lines crowded. |
| [10](plate-10.png) | 1677 × 2155 | Same train set for stepping. Compare heights with 9 after matching frame pitch. |
| [11](plate-11.png) | 2701 × 1613 | Plan of anticipation linked to pinions. Several radii and centres measurable as ratios, some outlines superimposed. |
| [12](plate-12.png) | 410 × 1964 | Repeated wire links beside a column, seven levels visible. Repetition and gap proportions only. |
| [13 left](plate-13a.png) and [right](plate-13b.png) | 1741 × 2306 and 1707 × 2301 | Vertical cuts through the carriage, plus an end detail. The gutter interrupts the cross section, so avoid measuring through it. |
| [Plan 25](https://commons.wikimedia.org/wiki/File:Babbage_Analytical_Engine_Plan_1840_CHM.agr.jpg) | 3000 × 2021 | 6 August 1840, general arrangement, 3 ft bar. [Photograph by ArnoldReinhold](https://commons.wikimedia.org/wiki/File:Babbage_Analytical_Engine_Plan_1840_CHM.agr.jpg), separate source, no evidence establishing which printing. |

## Scale check

Run `python readings/codex/book-1889/measure.py` from the repository root (NumPy and Pillow). The script records hand picks on the unchanged photograph. If the photograph is outside the checkout, append its filename to the command. Use the credited 3000 × 2021 image. It maps the paper corners to a unit square by perspective transformation. I inferred aspect ratio by making the median of 15 circular outlines round, then read the divided foot plus two feet as 36 inches. The three intervals measure 11.99, 11.98 and 12.03 inches. This checks the reading locally. It cannot remove paper distortion. One pixel is roughly .05 inch, the ink is several pixels wide, and the vertical correction varies by about 2–3% between circles. Allow at least .1–.2 inch on a small diameter, more on wide spans. The extra digits in the script expose the calculation only.

| Selected marks | Approximate inches |
|---|---|
| Store V, four examples | 3.9–4.1 across, 45.1 between first and eleventh lower axes, or 4.5 per place |
| T and I | 4.0 and 3.9 across |
| Two A circles at left | 8.0 and 8.1 across |
| F, G, S, L, J near left A | 5.1, 2.7, 3.9, 4.9, 2.6 across |
| Selected centre distances A–G, G–S, S–L, L–J, J–A | 5.3, 2.8, 4.3, 3.3, 5.2 |
| Central opening and outer span from lower F to I | about 25 and 60 |

The store agrees with [Bromley's four-inch example](https://doi.org/10.1109/85.728228). The 60-inch span excludes the projecting control gear. It is smaller than his roughly six-foot mill overall and cannot confirm the overall diameter. The plan cuts the store off and says nothing about a ten-foot stack or vertical clearances. No attempt to force these circles to mesh as the later Plan 27. I chose nearby labelled outlines, without assuming the same depth, tooth pitch, or even that the line is a pitch circle.

## Use and provenance

Enough survives for a proportional model of the stack, a two-position stepped transfer and a comparison of the wire chain with our slug experiment. For a manufacturing model we still need the working drawings or equivalent specifications for vertical travel, tooth forms, bearing fits, supports, timing and the relation between these design dates. Nothing here identifies our shelf or sign reader as original.

To repeat the extraction from the repository root, keep the two modern PDFs out of the release. Supply them locally in this directory as `reader.pdf` (15,504,536 bytes) and `cambridge-frontmatter.pdf` (569,192 bytes), at the two PDF links above. `python readings/codex/book-1889/plates.py` with PyMuPDF renders the historical drawings from the full PDF layers at scan pitch, turns sideways pages, and extracts the portrait. Sizes include margins. The narrow foreground image on 12 by itself loses the upper end of the chain. I checked the recombined drawings. The Internet Archive [later reprint](https://archive.org/metadata/babbagescalculat00henr) is access restricted. Cornell and the Science Museum were left alone. No downloads through a refusal.
