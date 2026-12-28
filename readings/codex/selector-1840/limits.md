# Two ways to divide, one place apart

**A test for the reconstruction.** Take 209 ÷ 11. Look at 020 before bringing down the 9. The table begins 011, 022, 033. The leading 02 admits 022. Subtracting it leaves −2. Bring down 9 and the balance becomes −11, shown as 989.

Which number should the selector see now? Subtract 98 from 100 and it sees 02. It will add back 22. That gives the signed quotient digits +2 and −2, or 18, and leaves 11 over. The identity still balances, but there is another whole divisor in the remainder. Subtract 98 from **99** instead and it sees 01. It will add back 11, giving 19 with nothing over.

That is our test, using a much smaller divisor than Babbage's examples. It distinguishes two readings of his papers. It cannot show that a finished Babbage machine would have failed. A change to alignment, an additional correction or an instruction we have missed could change the result.

## Documented trail

The [July comparison](review.md) was preserved at 3f4d1085. After that test we opened the notebook pages specified on the drawings and followed the reference on F/163/1. All the shelfmarks below are BAB at the Science Museum, London, with one-based export views. The [reading guide](../../../site/evidence.html#guides) identifies the views at the museum.

* [Sketch Book III][book] pp300–301, view 101. Babbage describes division of 80 figures by 40. He considers a full comparison by simultaneous subtractions, notes the expense of 18 additional carriages, and explains why he will use just two figures. Natural zero is the condition shown on the drawing. Table zero is the setting for each multiple when the central wheels stand at zero. He says some cams are omitted in figures 3, 5 and 7.
* Pages 302–305, views 192 and 140. A second set below the first acts on the **same intercepting wire w**. In making the table, N and C do not simply start alike. The two tens wheels are locked together. The central wheels for Number take part in obtaining the quotient while the central Complement wheels do not. One set can receive the selection as the other is returned to Table zero. Treating Number and Complement as the two successive sets would lose a factor of two in the hardware.
* Pages 306–310, views 222, 122 and 43. The crossed-out lines matter. The retained wording subtracts dividend figures and adds table figures for the ordinary operation. After a run-up the signs change. Page 308 explains why a second run-up matters. The following page asks for a directed return and restoration of the C tens wires. The figures on the dials alone do not guarantee that the wires were put back.
* Pages 311–319, views 43, 278, 233, 227 and 51. The units rules, correction for U=0, failed sharing of wires, 22 July objection at T=8 and proposal for two separate paths correspond to the [F/161][161] reading. Page 313 relates the U=0 exception to the different time of carriage when completing a ten in opposite directions. These closely related texts cannot count as two independent experiments.
* Pages 320–322, views 201 and 145. A proposed wire which acts at one figure can be out elsewhere. Page 321 also considers saving height with a different treatment on the Number side. Its argument that zero on the leading wheel precludes using C is testable. On 24 July the case 80 is worked out and the reader is sent to p325.
* Pages 323–325, views 145 and 85. Multiplication has its own instructions. Babbage uses the Complement wires, locks the tens and sets up the units progressively. On 11 January 1841, p325 returns to division and tentatively suggests another single-set method, with adjustments when the sign changes and a complement to nine. The conditional wording is important.
* [F/167/1][167] v3 title, v1, v4 and v2 from left to right, v5 and v7 for notes. 26 September 1840. The columns refer to Plan 25, Drawing 89 and Case 163 sheet 1. The note on [F/163/1][163] v2 in turn points here. The dates of the cases and of the explanatory links need not coincide. [F/167/4][1674] v3–5 include variations. [F/169][169] v4 explicitly pairs the setting of one set with reduction of the other, in alternatives for addition and subtraction.
* [F/161][161] v12, right, 12 December. When the prefix on the dividend axis is 88 on the Complement side, the sheet asks for station 3, labelled 12. The two-place hypothesis **100 − x** reproduces all 39 entries and all 56 working choices of the July group. [F/177][177] v1, 14 December, discusses 99 and shows several trials. One branch tries −7 where the next complete working tries −8. At 65004 a balance of −34996 plus 30247 leaves −4749. The next −9 leaves −8601, displayed as 91399. The incomplete branch is preserved on its own.
* [F/178][178] v2 title, v1 working and notes, 16 December. One set of selectors. At a negative balance the movement up to nines suggests **99 − x**. The sheet explicitly instructs us how to obtain the remainder when the operation ends with a complement. Add one divisor to that balance and subtract one from the quotient. This supports the numerical correction in the earlier report. It does not identify a special final motion on 18 July. [F/179][179] v1, 21 December, names Plan 26 and Drawing 90, using the case on 178. Do not copy the turn numbers of the September plan into it.
* A. G. Bromley discusses both immediate restoration and a subsequent overlap of trial and selection in [Charles Babbage's Analytical Engine, 1838, §10, pp211–212][bromley]. The formulas and counterexamples below are our tests of the manuscript evidence. We have no basis for a claim of priority.

## Experimental comparison of the written paths

The three columns on [F/162][162] v2, dated on v3, use the same dividend. Read the margins as signed digits with one leading zero inserted for comparison. [F/163/1][163] v3 gives another signed route for 13 July. December's [F/178][178] v1 repeats the **centre** route of 9 July. The [transcription](sheets.json) and [calculation](routes.json) preserve the differences.

| For division by 04321 | Choices at places 5–9 | Last two | Signed quotient | Residual |
|---|---|---|---:|---:|
| 9 July, left | −1 +7 +3 +2 −1 | −2 +2 | 6559731900958122198582 | −175 |
| 9 July, centre and 16 December | −0 −2 −6 −8 −1 | −2 +2 | same | −175 |
| 9 July, right | −0 −2 −6 −8 −1 | −1 −8 | same | −175 |
| 13 July | −0 −3 +3 +2 −1 | −2 +2 | same | −175 |

**One unresolved figure in December.** Feeding the *written* pairs into the numerical comparison reproduces all 23 choices on 16 December. Deriving the pairs instead from the written dividend groups gives 22 matches. At place 22 the visible group 92204 has 08 beside it. Subtracting 92 from 99 gives 07. The stored second pair is 08, so this is a threshold crossing. The written path adds 8642, goes positive and subtracts twice the divisor at the last place. The free 99-based trial adds 4321, stays negative and then adds eight times the divisor. Both endings contribute −18. The latter even matches the right column of 9 July throughout. A copy from the middle example, a deliberate exception and an incomplete reading remain possible. There is no patch to supply 08 at that place.

**Why a turn is different from a digit.** [The standard case](sheets.json) covers the 15 registrations of September's sheet 1. The association of signs with the columns was checked against the July arrows.

| Turn | Units per turn | Interpretation |
|---|---:|---|
| 16 | 15 | Put the first comparison on set 1. No quotient figure has yet registered. |
| 17–20 | 20 | Use the previous choice, reset that set, prepare the opposite one. Four places register. |
| 21–22 | 15 | Transfer from the bottom and step up. Keep the pending comparison through both turns. |
| 23–33 | 20 | Resume with −0. Eleven further places register. One further comparison can be prepared. |

The window totals 345 timing units. The seconds per unit and the exact part of the turn in which each finger bears are undetermined. This comparison checks the **order and capacity of the sets**. It does not establish that the remaining eight places in the July working would have been made on the same programme. The unused final comparison helps explain why there can be an extra entry on a worksheet. The value of the last entry on 18 July still disagrees.

## Reconstructed bounds for division

Let d be the positive divisor. Align it with a single leading zero. Let H be the weight of the second place, so H ≤ d < 10H and the working register has modulus 100H. For example d = 4321 gives H = 1000. A partial dividend P should satisfy −10d ≤ P < 10d. Let k be the highest of the nine multiples with leading pair at most the comparison value, or zero when none qualifies. The signed digit is k for P ≥ 0 and −k for P < 0. Subtract that signed multiple to obtain r. The next partial dividend is 10r + b, for a new figure b between 0 and 9.

**Claim.** With the 99 reading, −d ≤ r < d for every such step. This makes the next partial dividend fit, indefinitely. At the end, one correction if r is negative gives the ordinary quotient and remainder.

Set z = P for P ≥ 0 and z = −P−1 for P < 0. In both cases 0 ≤ z < 10d. For a negative P with displayed pair x, subtracting x from 99 gives exactly floor(z/H). A successful comparison therefore implies kd ≤ H floor(z/H) + H−1. For k below nine, the next multiple has a strictly higher pair than z and therefore exceeds z. At nine, 10d already exceeds z. Thus

    1−H ≤ z−kd ≤ d−1.

For nonnegative working, r is this difference. For negative working, r is minus this difference minus one. Both lie in the claimed interval. Accumulating each signed digit by shifting the previous quotient one place and adding that digit preserves dividend = quotient × divisor + remainder by induction. This proof assumes exact signed arithmetic and consistent alignment.

**An extra unit can matter.** With the 100 reading, negative inputs instead use floor(z/H)+1. This gives r ≤ 2H−2. Any d ≥ 2H−1 is safe under the same test. For a precise criterion take a negative magnitude m = −P. The earliest it can admit k ≥ 2 is

    m = (floor(kd/H)−1) H + 1.

The next table label strictly increases. The residual kd−m reaches or exceeds d exactly when the remainder of kd upon division by H is **greater than d−H**. Any k from 2 through 9 meeting this inequality gives a failing signed input. This describes the full input interval. Some such inputs cannot arise from a padded positive start.

**Access to C at a zero tens figure.** Under the 100 reading, start positive. A new negative magnitude after a positive trial is less than 10H. For a negative input with m ≤ 90H, if k < 9 then m ≤ (floor((k+1)d/H)−1)H, giving r ≥ H−d > −9H. For k = 9 and d ≤ 9H the input bound gives r ≥ −d ≥ −9H. For larger d use m ≤ 90H directly to get r ≥ 9d−90H > −9H. Thus a subsequent negative magnitude stays at most 90H while the trial remains in range. Its displayed leading figure cannot be zero. This supports the restriction in the notebook, without assuming the inactive hardware can be ignored in a clearance check.

### Why interruption of just the next lower candidate can suffice

For a Number trial group each stored label p by floor(p/10). For Complement group it by floor((p−1)/10), which places each terminal zero at the end of the preceding group. Apply the same grouping to the comparison value. With the revised zero rule and short cams, the measured contacts transmit the admitted labels in the current group plus those in the immediately preceding group. An extended stroke may admit further lower groups. The [gate check](domain.py) enumerates 145,782 individual settings across both interpretations, all possible stored labels 1–89, both signs of approach, and displacements of up to a complete cycle in either direction. It excludes only C with zero in the leading place. It parks the unused row. The individual check assumes each stop can be achieved and held.

The labels increase strictly by at most ten. If the highest admitted label is below station nine, it is less than ten places behind the comparison value because the next label exceeds it. At nine put j = floor((d−1)/H). The comparison value cannot exceed 10(j+1). The last label is at least 9j. For Number the comparison value is strictly below 10(j+1). For Complement, 9j > 10(j−1) for j ≤ 9. The winning label is therefore in one of the two tested groups. The responding labels form a single consecutive interval, possibly empty. Acting on the initial rise of every candidate can leave just the highest one. Acting one by one after others have been stopped would not establish this result.

## Scope of verification

[Audit](domain.json). The input interval is partitioned at every change of the compared pair. Within a band the signed digit is constant and the output increases one for one, so testing its two bounds covers every integer in it. The count below is the number of signed inputs represented **per reading**. Mechanical runs are counted separately.

| d | Divisors | Signed inputs | Unsafe divisors at any input, 100 | Unsafe from a padded start, 100 | Unsafe, 99 |
|---|---:|---:|---:|---:|---:|
| 10–99 | 90 | 98,100 | 6 | 6 | 0 |
| 100–999 | 900 | 9,891,000 | 85 | 78 | 0 |
| 1,000–9,999 | 9,000 | 989,910,000 | 884 | 803 | 0 |
| All | 9,990 | 999,899,100 | 975 | 887 | 0 |

For reachability, start with any first group beginning with a zero. After every trial a closed interval of residuals [a,b] can become exactly [10a,10b+9]. Take the union, intersect it with each comparison band and repeat until reaching a fixed point or the first failure. The code walks back to an actual input string for each failure and repeats the test under both readings. For instance 101 has an unsafe partial input but none reached from these starts. A few examples are kept in the report.

An independent check enumerates every two-figure divisor with all its individual states and follows reachable sets of individual integers. An additional deterministic test compares the 99 contact trial with ordinary division at 80 dividend places and 40 divisor places, including both ends of that divisor range. The contact comparison still assumes commanded arm positions, sign, clock, interruption, reset, table formation and full subtraction or addition. Giving a correction to positive overflow by hand would obscure the difference between the hypotheses.

From this directory use `python -B -m unittest -q`, `python -B sheets.py --check` and `python -B domain.py --check`. The sheets command also accepts `--photos PATH` to check the additional examples against copies in a directory you supply. [Code and identities](sheets.py) keep the transcription and the predictions separate. For the register, source credits and photographic terms see the [catalogue guide](../public-archive/README.md).

[book]: https://collection.sciencemuseumgroup.org.uk/documents/aa110001324
[161]: https://collection.sciencemuseumgroup.org.uk/documents/aa110000779
[162]: https://collection.sciencemuseumgroup.org.uk/documents/aa110000784
[163]: https://collection.sciencemuseumgroup.org.uk/documents/aa110000786
[167]: https://collection.sciencemuseumgroup.org.uk/documents/aa110000797
[1674]: https://collection.sciencemuseumgroup.org.uk/documents/aa110000800
[169]: https://collection.sciencemuseumgroup.org.uk/documents/aa110000807
[177]: https://collection.sciencemuseumgroup.org.uk/documents/aa110000820
[178]: https://collection.sciencemuseumgroup.org.uk/documents/aa110000821
[179]: https://collection.sciencemuseumgroup.org.uk/documents/aa110000822
[bromley]: https://treasures.scss.tcd.ie/miscellany/TCD-SCSS-X.20121208.001/AlanBromley-Charles-Babbages-Analytical-Engine-1838.pdf#page=17
