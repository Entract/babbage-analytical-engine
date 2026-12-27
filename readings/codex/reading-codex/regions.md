# Which side carries metal?

Independent reading of the historical impressions in [the plate register](../book-1889/README.md), from commit 52db27b. No other reader's tracing or interpretation was consulted. The letters below are **local handles**. Similarities with Bromley's explanatory notation help with interpretation, but his figures are simplified. No part from the earlier round-pin trial was fitted to these scans.

## Looking at the line work

Use [parts.json](parts.json) for the actual paths, holes, uncertainties and driven relationships. See also [scale](scale.md), [what is missing](missing.md) and [the angular strips](profiles.png). Tiles cover the unchanged 2701 × 1613 original plan in rows, at twice its linear dimensions. A1 is unmarked paper. B2–B3 are the critical comparison.

| Start y / x | 0 | 675 | 1350 | 2025 |
|---|---|---|---|---|
| 0 | [A1](overlays/A1.png) | [A2](overlays/A2.png) | [A3](overlays/A3.png) | [A4](overlays/A4.png) |
| 538 | [B1](overlays/B1.png) | [B2](overlays/B2.png) | [B3](overlays/B3.png) | [B4](overlays/B4.png) |
| 1076 | [C1](overlays/C1.png) | [C2](overlays/C2.png) | [C3](overlays/C3.png) | [C4](overlays/C4.png) |

**Evidence convention.** The 68 records are distinguishable parts or features, not 68 proven separate manufactured components. 63 have plan traces. Five only have section evidence. There are 191 paths, including 100 closed paths of which 32 are holes. For each outline the pixel origin is the upper left, x right, y down, with the first pixel centre at (0.5, 0.5). The drawing can repeat a boundary in two parts. Colours cycle, and the last part drawn can cover a shared stroke. All y pairs in edge_13 give **upper, lower** edges in that file's own pixels, generally for one middle repeat. 13b-right is the separate detail in 13b, indexed from the same origin. A null means that view does not identify the feature. Radii are approximate guides in pixels from the plan, usually root and tip or inner and outer radius. The sampled outlines take precedence.

**Do not extrude the nominal closures.** For a path xy, each unreadable_edges pair [i,j] masks the half-open interval of edges i through j−1, where edge k joins points k and k+1. Those are search coordinates only. Closed describes the indexing of the contour, not evidence that an unseen segment exists. A hidden-line dash accepts only its ink. An open edge stops where identification breaks down. Keys and cutouts are separate local boundaries. At the W and F eyes the same plan position contains an opening in one part and the end of another. Hole means a void in the named feature only. Open curves without a confirmed parent are deliberately not filled.

I picked the observed tip sequence and stroke corridors, then followed the ink independently at subpixel spacing on each path. The sampled colour test accepts a segment only if bilinear grey stays at or below 205/255 at intervals of at most 0.3 pixel. 81,957 of 91,933 candidate short segments passed, counting repeated contours. This measures the search, not completeness. The remaining 9,976 are omitted from the overlays. Each closed path is checked for self-intersection and each assigned hole for containment. A line crossing can pass that numerical test on the wrong stroke. I inspected the twelve tiles at 2× and corrected spurious closing chords, the sleeve under the toothed ring and several guide paths. The breaks, dotted edges and common strokes still need a second interpretation.

From the repository root run `cd readings/codex/reading-codex`, then `python -B profiles.py`, `python -B trace.py`, `python -B regions.py` with NumPy, PyMuPDF, Shapely and SciPy. The first is a polar plot of raw intensities, clockwise from east, outer radius upwards. The second regenerates the JSON and overlays. The last rebuilds the final table from the native plan. Original hashes are in the JSON.

## Reading by level

| Profile | Crowns counted on 11 | Metal and empty space |
|---|---:|---|
| D west | 31 apparent | Broad body between the boss and outside outline. Smooth depressed arc between the marks near 26° and 49° except for a projecting dog. No extra crown placed there. |
| B lower broad rim | 30 candidate | Smooth reduced radius over the northwest interruption. The first return near 231° may be a stop. A few faint dashed or partially concealed teeth under F make this the least secure count. |
| B small | 22 | Continuous wheel above the other B profile. Tooth tops outward. Dotted pivot under the north side does not cut teeth away. |
| F main | 40 | Lower toothed rim. Crossed band in 13a at y 1243–1327, with continuous hatched metal back into the drum. Spaces outside the roots between crowns are open at this level. |
| F lock | 20 | The smaller pointed ring belongs higher, around y 1171–1224. Its pointed islands are backed by metal at the drum. The spaces between them are available for a locking wedge even where the plan shows another gear behind. |
| Inner F | 10 visible rounded excursions | Partial runs only. Two opposed tongues terminate within this contour. The internal projections in the right cut of 13b are separated vertically. I cannot assign the unseen backs of these scallops to a particular level. |
| G | 28 | Solid transfer wheel with a boss. Tooth depth against the **dashed** L profile is plausible. Against the solid outline G runs deep inside it, so do not put those two in one plane. |
| L | 32 on each outline | Large solid outline faces C. Smaller dotted outline reaches G. Two different diameters and pitches, with the same counted number. The two anchor ends and their connecting side lines sit behind. |
| C | 7 | Only a sector. The open strip above its first tooth separates it from the broad concentric shoulder. No unprinted teeth on the back. The crossed band on its left in 13a has space to rise towards the band on the long wheel. |

Coordinates of individual crowns in degrees are recorded with the centres. Counts were read by walking the printed profile and the angular strip. No pitch formula supplies missing teeth. A zero in the register for a smooth part means no gear train teeth identified, including small notches of unresolved purpose around E.

**The route of the advance matters.** C at (2066,686) and F at (1424,897) are 675.8 px apart. Even their outer radii sum to only about 512 px. C cannot touch F directly on this plan. C to L is 489.2 px against approximately 198 + 319 px. L to G is 451.5 px against 259 + 223 px for the dotted member. G to F is 510.4 px against 223 + 314 px. A possible advance path is C → L large, L small → G → F. It requires the coaxial pair on L to transmit together. 13a puts the tooth face of C towards the left-hand long wheel. That gives independent support for the first contact. The plan does not set the axial engagement schedule. These are geometric candidates, not a result of a running test.

**The wire chain.** The small plan below 13b has E about (1302,2011), U about (916,1950) and W about (915,2108). Relative to E, the U and W bearings turn by 100.84° and 100.76° compared with 11. That match identifies which side of the U-shaped fork receives the small tab. The mouth is clear space on the fork's own level. The tongue at its mouth is metal on the W component. The right section shows a tongue from E near y 1198–1279 and a thinner projecting shelf from the rod beside it. In 13a the rod centred about x 1186 continues across the frame. The wire end at x 1345 has a broad foot at y 1555–1593 over the short piece in the arm at y 1593–1834. In 13b left the corresponding pin centred near x 532 passes through the **hatched arm**, with a cap above and a reduced end below. The black region below is the frame. White at the pin is occupied by a sliding piece. It is not a permanent bore through solid arm and solid frame.

**Plate 12.** At the first full interval, frame top y ≈69, lower surface ≈104. The short left leg (x ≈139) and adjacent rod (x ≈176) are joined around y 150–175. A tab at 205–218 projects to the right. The right stem around x 226 ends at a collar about y 237–254. A horizontal arm begins at y 254 and ends at 289. The short insert continues below the arm to the neck at about 322. The assembly repeats down the sheet, drifting left. A line across the tab is not a cut through the long rod. The small gaps between necks, where cut by the print, have no reliable clearance dimension. Plate 12 shows alignment in one state, not permanent rigid continuity.

**Other closed boundaries.** The triangles beside the E head have narrow strokes outside them. I read the narrow leaves as metal and the broad triangular interiors as air. The two ends entering the pointed F ring from P and Q look like separate locking actions. Their hidden lines are too incomplete to assign an exact height. The straight sides of the oblique T housing enclose a sliding member and hidden sections. Its nested dashed rectangles should not be turned into concentric solid boxes. The broad blank interrupted gear webs can leak to the outside of an ink flood through tiny blemishes. The table below alone therefore cannot recover every gear.

## Closed white cells

Each seed is a pixel index in the unchanged plan. Area is in pixels. Four-neighbour white components above grey 196, no dilating or closing. Cell 1 reaches the paper edge and can leak through broken strokes. A seed denotes the visible patch, excluding any islands. A blank interior can be the top of solid metal. Open means a depth or material assignment remains unresolved, not a cut through the part.

| Cell | Seed x,y | Area | Reading | Level or reason |
|---:|---|---:|---|---|
| 2 | 894,31 | 1981 | Metal | clamp around slot R, fastener and thin leaf base |
| 3 | 882,41 | 145 | Gap | fastener hole or screwdriver slot in R, may be occupied |
| 4 | 915,46 | 248 | Metal | clamp around slot R, fastener and thin leaf base |
| 5 | 912,55 | 117 | Gap | fastener hole or screwdriver slot in R, may be occupied |
| 6 | 914,66 | 227 | Metal | clamp around slot R, fastener and thin leaf base |
| 7 | 950,72 | 165 | Metal | clamp around slot R, fastener and thin leaf base |
| 8 | 1225,178 | 21859 | Metal | outer flank of K cam |
| 9 | 1298,324 | 9896 | Metal | K boss, key, shaft end |
| 10 | 1255,187 | 1 | Open | tiny ink or scan closure, no independent part inferred |
| 11 | 1201,227 | 1731 | Open | hidden side of K against cam follower P |
| 12 | 1310,203 | 443 | Metal | K boss, key, shaft end |
| 13 | 1298,255 | 9353 | Metal | K boss, key, shaft end |
| 14 | 1177,234 | 9 | Open | tiny ink or scan closure, no independent part inferred |
| 15 | 1252,375 | 20914 | Gap | daylight bounded by P and K contours |
| 16 | 1768,261 | 390 | Metal | E head, stop and spring tips, level near blade uncertain |
| 17 | 1764,277 | 951 | Metal | E head, stop and spring tips, level near blade uncertain |
| 18 | 1729,275 | 50 | Open | indistinct meeting of leaf and tab |
| 19 | 1735,330 | 4532 | Metal | E head, stop and spring tips, level near blade uncertain |
| 20 | 1697,320 | 1230 | Gap | between leaves and E rim at leaf level |
| 21 | 1794,295 | 42 | Open | indistinct meeting of leaf and tab |
| 22 | 1890,312 | 799 | Metal | T plunger, internal holes unresolved |
| 23 | 1797,340 | 798 | Gap | between leaves and E rim at leaf level |
| 24 | 1868,352 | 3459 | Metal | T plunger, internal holes unresolved |
| 25 | 1328,350 | 2162 | Open | hidden side of K against cam follower P |
| 26 | 1649,345 | 86 | Metal | E head, stop and spring tips, level near blade uncertain |
| 27 | 1724,500 | 9126 | Metal | E concentric sleeve shoulders or spindle, running fit open |
| 28 | 1789,352 | 904 | Metal | E concentric sleeve shoulders or spindle, running fit open |
| 29 | 1787,361 | 346 | Metal | E concentric sleeve shoulders or spindle, running fit open |
| 30 | 1723,427 | 14201 | Metal | E concentric sleeve shoulders or spindle, running fit open |
| 31 | 1826,397 | 54 | Metal | E head, stop and spring tips, level near blade uncertain |
| 32 | 1917,427 | 445 | Metal | T plunger, internal holes unresolved |
| 33 | 1590,460 | 2878 | Metal | west tongue at E, inside P fork |
| 34 | 956,446 | 4147 | Metal | Q boss and spindle |
| 35 | 1924,455 | 4325 | Metal | T link and pivot at C shoulder |
| 36 | 957,479 | 3255 | Metal | Q boss and spindle |
| 37 | 1927,470 | 514 | Metal | T link and pivot at C shoulder |
| 38 | 1103,476 | 3730 | Metal | P boss and spindle |
| 39 | 1665,514 | 568 | Metal | E concentric sleeve shoulders or spindle, running fit open |
| 40 | 1769,568 | 14297 | Metal | E fork, swept over W member |
| 41 | 2023,481 | 157 | Open | thin cut at T return |
| 42 | 1647,484 | 146 | Metal | E concentric sleeve shoulders or spindle, running fit open |
| 43 | 1104,523 | 5675 | Metal | P boss and spindle |
| 44 | 2066,521 | 7248 | Metal | broad shoulder on C, separated from working teeth |
| 45 | 1959,524 | 131 | Gap | small link drilling on T, possible pin |
| 46 | 1280,556 | 7799 | Metal | P jaw arms above F, depth and attachment uncertain |
| 47 | 2173,582 | 7640 | Metal | broad shoulder on C, separated from working teeth |
| 48 | 1974,550 | 1065 | Metal | T link and pivot at C shoulder |
| 49 | 1942,535 | 1 | Open | tiny ink or scan closure, no independent part inferred |
| 50 | 1997,552 | 1 | Open | tiny ink or scan closure, no independent part inferred |
| 51 | 2111,790 | 27349 | Metal | C sector at height of 13a C tooth, only raised into mesh for advance |
| 52 | 1960,786 | 13736 | Metal | broad shoulder on C, separated from working teeth |
| 53 | 1259,583 | 25807 | Gap | daylight outside F rim below P |
| 54 | 1773,601 | 2603 | Gap | space inside E fork, W tab enters at another height |
| 55 | 1973,572 | 1 | Open | tiny ink or scan closure, no independent part inferred |
| 56 | 1100,584 | 11297 | Metal | P jaw arms above F, depth and attachment uncertain |
| 57 | 2061,599 | 9340 | Metal | C spindle, key and sliding sleeve |
| 58 | 2064,689 | 19679 | Metal | C spindle, key and sliding sleeve |
| 59 | 2081,606 | 115 | Metal | C spindle, key and sliding sleeve |
| 60 | 1838,636 | 966 | Open | W bridge against E fork or F tooth, depth cannot be resolved by this boundary |
| 61 | 1449,650 | 1236 | Metal | point of F locking band, upper X section, gap between successive points on this level |
| 62 | 1304,681 | 1370 | Metal | point of F locking band, upper X section, gap between successive points on this level |
| 63 | 1841,684 | 2376 | Metal | W guide end on rod axis |
| 64 | 1732,737 | 1460 | Metal | rim around U, F eye or wire flange |
| 65 | 2425,774 | 6795 | Metal | L bearing bridge, bushings or post ends, clearances unresolved |
| 66 | 1732,702 | 2376 | Metal | axial wire end U in guide, see 12 |
| 67 | 2440,766 | 1370 | Metal | L bearing bridge, bushings or post ends, clearances unresolved |
| 68 | 2439,692 | 1264 | Metal | L bearing bridge, bushings or post ends, clearances unresolved |
| 69 | 1588,705 | 1316 | Metal | point of F locking band, upper X section, gap between successive points on this level |
| 70 | 2440,723 | 2846 | Metal | L bearing bridge, bushings or post ends, clearances unresolved |
| 71 | 1677,731 | 389 | Open | W bridge against E fork or F tooth, depth cannot be resolved by this boundary |
| 72 | 1243,722 | 1352 | Metal | point of F locking band, upper X section, gap between successive points on this level |
| 73 | 1701,737 | 168 | Open | W bridge against E fork or F tooth, depth cannot be resolved by this boundary |
| 74 | 1671,722 | 68 | Open | W bridge against E fork or F tooth, depth cannot be resolved by this boundary |
| 75 | 1749,747 | 2492 | Metal | ear of W assembly, depth uncertain |
| 76 | 1709,752 | 82 | Open | W bridge against E fork or F tooth, depth cannot be resolved by this boundary |
| 77 | 1642,759 | 1348 | Metal | point of F locking band, upper X section, gap between successive points on this level |
| 78 | 2050,761 | 181 | Metal | C spindle, key and sliding sleeve |
| 79 | 1196,781 | 1613 | Metal | point of F locking band, upper X section, gap between successive points on this level |
| 80 | 1398,798 | 2 | Open | tiny ink or scan closure, no independent part inferred |
| 81 | 1424,973 | 12179 | Metal | F concentric hub/boss |
| 82 | 2185,806 | 203 | Open | C and L interleaved teeth, flank void or addendum at different heights |
| 83 | 1231,841 | 901 | Open | beside W-facing end of internal F rim at left, pocket or undercut |
| 84 | 1367,813 | 1 | Open | tiny ink or scan closure, no independent part inferred |
| 85 | 1442,824 | 543 | Metal | F key or axle |
| 86 | 1425,892 | 15535 | Metal | F key or axle |
| 87 | 1673,839 | 1296 | Metal | point of F locking band, upper X section, gap between successive points on this level |
| 88 | 1350,828 | 1 | Open | tiny ink or scan closure, no independent part inferred |
| 89 | 1140,832 | 48 | Open | Q or P against left F rim at lock level |
| 90 | 2137,839 | 244 | Open | C and L interleaved teeth, flank void or addendum at different heights |
| 91 | 1505,835 | 1 | Open | tiny ink or scan closure, no independent part inferred |
| 92 | 2180,853 | 99 | Open | C and L interleaved teeth, flank void or addendum at different heights |
| 93 | 1111,858 | 17 | Open | tiny ink or scan closure, no independent part inferred |
| 94 | 694,999 | 6645 | Metal | D hub, key or shaft end |
| 95 | 2126,882 | 548 | Open | C and L interleaved teeth, flank void or addendum at different heights |
| 96 | 711,881 | 578 | Metal | D hub, key or shaft end |
| 97 | 1127,886 | 329 | Open | Q or P against left F rim at lock level |
| 98 | 1224,896 | 871 | Open | beside W-facing end of internal F rim at left, pocket or undercut |
| 99 | 1134,878 | 14 | Open | tiny ink or scan closure, no independent part inferred |
| 100 | 695,937 | 9337 | Metal | D hub, key or shaft end |
| 101 | 1866,1149 | 121192 | Metal | G wheel at F gear level, hub enclosed separately in actual mechanism |
| 102 | 1678,927 | 1322 | Metal | point of F locking band, upper X section, gap between successive points on this level |
| 103 | 1427,1010 | 2099 | Metal | F concentric hub/boss |
| 104 | 1176,951 | 1386 | Metal | point of F locking band, upper X section, gap between successive points on this level |
| 105 | 358,937 | 217 | Mark | printed page number |
| 106 | 1199,975 | 56 | Open | Q or P against left F rim at lock level |
| 107 | 1728,973 | 1 | Open | tiny ink or scan closure, no independent part inferred |
| 108 | 1654,1010 | 1439 | Metal | point of F locking band, upper X section, gap between successive points on this level |
| 109 | 1726,993 | 195 | Open | F and G meshing boundary |
| 110 | 1204,991 | 31 | Open | Q or P against left F rim at lock level |
| 111 | 1473,986 | 1 | Open | tiny ink or scan closure, no independent part inferred |
| 112 | 1119,989 | 30 | Open | Q or P against left F rim at lock level |
| 113 | 1700,989 | 33 | Open | F and G meshing boundary |
| 114 | 2068,993 | 2 | Open | tiny ink or scan closure, no independent part inferred |
| 115 | 1207,1033 | 1366 | Metal | point of F locking band, upper X section, gap between successive points on this level |
| 116 | 1141,1007 | 251 | Open | Q or P against left F rim at lock level |
| 117 | 1399,996 | 1 | Open | tiny ink or scan closure, no independent part inferred |
| 118 | 1694,1005 | 19 | Open | tiny ink or scan closure, no independent part inferred |
| 119 | 2337,1162 | 11486 | Metal | L hub and shaft |
| 120 | 937,1021 | 403 | Open | junction of D rim and dog |
| 121 | 957,1043 | 1411 | Metal | opposed B and D drive or stop projections |
| 122 | 917,1047 | 1279 | Metal | opposed B and D drive or stop projections |
| 123 | 2058,1027 | 2 | Open | tiny ink or scan closure, no independent part inferred |
| 124 | 1712,1028 | 1 | Open | tiny ink or scan closure, no independent part inferred |
| 125 | 1682,1030 | 8 | Open | tiny ink or scan closure, no independent part inferred |
| 126 | 2335,1036 | 3131 | Metal | L hub and shaft |
| 127 | 1679,1033 | 1 | Open | tiny ink or scan closure, no independent part inferred |
| 128 | 1678,1035 | 1 | Open | tiny ink or scan closure, no independent part inferred |
| 129 | 1706,1037 | 5 | Open | tiny ink or scan closure, no independent part inferred |
| 130 | 1674,1044 | 14 | Open | tiny ink or scan closure, no independent part inferred |
| 131 | 2335,1094 | 8929 | Metal | L hub and shaft |
| 132 | 1607,1070 | 1421 | Metal | point of F locking band, upper X section, gap between successive points on this level |
| 133 | 1261,1089 | 1330 | Metal | point of F locking band, upper X section, gap between successive points on this level |
| 134 | 1690,1075 | 167 | Open | F and G meshing boundary |
| 135 | 1149,1347 | 75585 | Metal | small B pinion, excluding central hub |
| 136 | 1325,1123 | 1243 | Metal | point of F locking band, upper X section, gap between successive points on this level |
| 137 | 1473,1137 | 1394 | Metal | point of F locking band, upper X section, gap between successive points on this level |
| 138 | 1397,1141 | 1262 | Metal | point of F locking band, upper X section, gap between successive points on this level |
| 139 | 1210,1135 | 53 | Open | B and F teeth overlaid in projection |
| 140 | 1279,1153 | 116 | Open | B and F teeth overlaid in projection |
| 141 | 1245,1156 | 5 | Open | tiny ink or scan closure, no independent part inferred |
| 142 | 1252,1164 | 1 | Open | tiny ink or scan closure, no independent part inferred |
| 143 | 1254,1165 | 7 | Open | tiny ink or scan closure, no independent part inferred |
| 144 | 2072,1194 | 2 | Open | tiny ink or scan closure, no independent part inferred |
| 145 | 1149,1293 | 1304 | Metal | B end fitting below transverse slot |
| 146 | 2242,1410 | 5894 | Metal | L bearing bridge, bushings or post ends, clearances unresolved |
| 147 | 2236,1429 | 3326 | Metal | L bearing bridge, bushings or post ends, clearances unresolved |
| 148 | 2236,1462 | 2555 | Metal | L bearing bridge, bushings or post ends, clearances unresolved |
