# Predictions before any combined machine

These are tests to make after the two readings are compared. There has been no run of a new transmission. A tooth count determines a ratio. It cannot certify entry into mesh, freedom throughout the sweep or registration at the end.

## Travel and direction

From the [four operations](moves.md), one digit is **two teeth**. Give a source wheel one digit of clockwise motion while it clears. Count signed tooth passages at each contact. A negative turn here means anticlockwise from above. The magnitude must remain two, including a change between pitch families on one rigid wheel.

| Path | Successive turns in degrees, ideal | Expected destination |
|---|---|---|
| A1–G–S–L–J–A4 on 9 | +18, −36, +25.7143, −25.7143, +36, −18 | +1 in same cage if clear, no carry |
| Same settings on 10 | same, provided L's second end also has 28 teeth | +1 one cage higher, 00037 should give 00370 on a cleared set |
| Reverse through J first on 10 | +18, −36, +25.7143, −25.7143, +36, −18 | +1 one cage lower, 00370 should give 00037 |
| Both longs to the carriage, if 28 broad on L can mesh with 32 on S | +18, −36, +25.7143, −22.5, +25.7143, −18 | +1 at D, then the separate carry |
| G directly to S32, then P and D, conditional on correct centres | +18, −36, +22.5, −25.7143, +18 | −1 at D on its subtractive row |

On a descending test expect the bottom digit to be lost here. On the upward test the top digit has no pictured continuation. Transferring a unit from A1 to A4 when A4 already reads **9** should give zero on that wheel and leave the next digit unchanged. Into D, 99999 plus 1 should also operate the warnings. That last trial needs a resolved joint.

If someone gives the **angle** of S28 to S32, two input teeth become 2 × 32/28 = 2.2857 there and D gets 20.5714° per nominal digit. After seven digits the error is a full 18°. The reverse error gives 15.75° at D per digit. A legitimate 28 to 32 external mesh passes two actual teeth on both sides, changing angular travel and reversing direction. The count difference forbids a shared literal wheel. It does not by itself forbid a mesh at the proper pitch and spacing.

## What the ink allows for play

Measure at the pitch circle, using both flanks of the same tooth only where the trace is supported by ink. [check.py](check.py) saves the surviving widths in [pitch.json](pitch.json). Let f be the median angular thickness as a fraction of one pitch. A crude signed free space at a pair is 1 − f₁ − f₂ in pitches. This is a static local estimate. It ignores inclination, runout, phase, actual operating radius and the distinction between first and last tooth touching. Negative results mean the traces are locally too full under that convention. They cannot cancel play elsewhere.

| Pair | Teeth with two readable flanks | Signed space, pitches | Initial phase error, pitches | Estimated tip to root room, px |
|---|---|---:|---:|---:|
| A–G | 39, 20 | +.0023 | +.039 | 3.0 |
| G–S | 20, 26 | +.0089 | −.034 | 7.5 |
| S–L broad | 26, 26 | −.0020 | +.009 | 2.5 |
| L–J | 27, 20 | −.0007 | −.022 | 3.4 |
| J–A | 20, 39 | −.0129 | −.024 | 3.0 |
| S11–P | 17, 25 | +.0002 | +.001 | −1.0 |
| P–D | 25, 40 | −.0063 | +.041 | −.3 |

The last column uses the worse combination of 98th percentile tip and 2nd percentile root at the measured centres. It is not a minimum distance. For phase I compared the two mean tooth directions along the line of centres with a tooth opposite a gap. A shift by one whole pitch leaves this test unchanged. The two A contacts are distinct registers superposed in the plan. Their phases need not be fixed by that one outline.

**Five meshes on 9 or 10.** Adding just the positive median spaces gives .0113 pitch at A, about **.10° or .0056 digit**. Taking both teeth of every pair at their thinner quartiles instead gives .0683 pitch or **.615°**. With the thicker quartiles the signed total goes to −.0581. For the conditional A–J–L28–S32–P–D route the broad pair gives +.0023, the positive median total .00254 pitch or **.023°**, and the thin-quartile case .1044 pitch or **.94°**. A 1 px shift of one flank alone is about .015 pitch on 8 or .021 on 11. The signs are **below the reliability of the print**. The estimates do not establish engineered clearances.

For a separate sensitivity prediction, suppose each reversed mesh loses .001 inch tangentially. Four small pitches of π/10 and a large one of π/8 would give .001 × (40 + 8)/π = .01528 pitch or .138° at D. At .005 per mesh it is .688°. These are trial errors, not dimensions I found. The [earlier carriage](../../../../reports/analytical-engine-carriage.md) already lost 1.08–1.13° at S in the opposite, giving-off trial with its own adjusted outlines, equivalent to about .86–.90° at D. I expect roughly a degree overall before locking, possibly more after reversal. I would test that against the uncorrected final angle before counting a right answer. The combined path must leave less than ±9° at A or D for a nearest-division lock even to have a chance. Its real capture range remains unknown.

## Where I expect trouble first

1. **A literal shared S.** G20 to S32 at 8's G–S distance is about 40 px too close at the fine pitch. L28 to S32 is about 54 px too close at the broad pitch of 8. Expect penetration before sustained rotation. Fitting S28 at 11's S–P distance instead adds about 31 px. The sum of the scaled S28 tip radius and P tip radius is about 448 px against 452 between centres. I predict at best intermittent grazing, quite possibly no take-up at all. The sector must also be checked. Leave the two prints distinct until a common layout is found.
2. **Moving S under load.** At the middle frame on 9 the L belts are 1008.5–1073.5 and 1095–1158.5. Subtract the small tilt offset between axes when comparing them with S at 1096.5–1160. The slot is only 21.5 px, the moving belt 63.5 px. For roughly 42 px or .23 inch of its .47 stroke S can touch **both** L ends. Try shifting at rest, then with the receiving cage half a pitch out. I expect the latter to block entry. Even aligned gears can bind if driven while both adjacent cages are connected. End bevels on these broad courses are not established.
3. **J or G caught during selection.** On 9 neutral J including its bevels covers 1.318–1.853. A2 reaches 1.266 and A3 starts at 1.925. Only .052 and .072 remain. At +.60 the upper edge is 2.453, just .060 below A4. At +1.10 the lower edge is 2.418, .063 above A3. The approach to A4 necessarily traverses A3, likewise A2 on the way to A1. Check both the flanks and the end bevels at a stationary index. With the drive running I expect an unintended intermediate pickup or a jam. With S up, the straight lower end of G at A1 and the foot of the fine face of S end within about one pixel on 10. Check the neighbouring coarse course and the edge of the carrier, not just G's contact with A.
4. **Wrong zero-arm stroke.** At +.215 the lower arm top is about .993 against A2's lug starting at 1.042. At −.215 its bottom is .407 against A1 ending at .339. At +.430 the upper arm bottom is 2.886 against A4 ending at 2.827. At −.430 its top is 2.182 against A3 starting at 2.246. These are small but positive gaps. The uncorrected +.6 on 2 and 4 would miss the intended upper lug and approach the wheel web. Try all 20 starting marks and both fingers. I expect the last 18° to be possible only after withdrawal.
5. **Locking the wrong thing.** The 14 holes on L are 25.714° apart. Two teeth of L travel exactly this angle. With the pegs in, two different active digits cannot make different turns on wheels fixed to the same spindle. Try 12 and 11. I expect trouble with 12 first. A half-tooth offset at hole radius 197 px is about 22 px tangentially. The hole diameter is about 62 px and the .55 lift should put the straight peg inside the hole. Its fit is too close to assume it can absorb that phase error.
6. **Closed path on one register.** Engaging G and J with the same A at the same time while S is down closes five reversing meshes. It would require the same A to turn both ways. I expect only the play to move. With S up this selection instead links neighbouring cages. During a carry, leaving either source selector engaged risks driving a locked or zeroed source backwards.
