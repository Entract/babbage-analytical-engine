# How to tell two selectors apart

Babbage's working on 18 July 1840 starts with 0916 and a divisor of 0987. Just the first two figures are enough to try 1. Subtracting 987 gives −71. The next figure is a 9, so the new partial dividend is −701. The wheels show 9299. The next choice is zero **on the complement side**. It matters which zero it is. One more shift and digit give −7010, shown as 2990. The selector calls for 7 and adds 6909. Some of these operations look wrong in isolation. Taken together they make a convincing test of a mechanism that can alternate between subtraction and addition.

This comparison follows the [spring predictions](spring.md) at 0d3b2052 and the [first contact trial](experiment.md) at 322e902b. Both were saved before this pass over the later papers. The researcher's earlier exposure to the archive and the objection about 8 is recorded there. The 33 research photographs in the review set matched their manifest. No photograph is included here.

## Documented

The papers are in the Babbage Papers at the Science Museum, London. A view is an image's position in the museum export. The numbers inked or pencilled on the paper are separate. A catalogue date of May does not date all the writing on a leaf.

| Record | Evidence | Consequence for the trial |
|---|---|---|
| [F/161][161] v15 p1, v17 pp2–3, v13 pp4–5 | An omitted shaft, run-up, return to Table zero and the direction in which a cam is approached. The note on 29 May considers movement of one or two steps. | The end figure alone may hide how a wire was put in. A single stop per tooth is a hypothesis worth trying to break. |
| [F/161][161] v11 pp6–7, v3 pp8–9, v9 pp10–11, v5 pp12–13 | Changing instructions, including entries in June and July. The columns separate Number, Complement, tens and units. A tens wire can act with the units wire or without it. | Independent support for the two lifting routes in the spring experiment. The mapping from a digit to an arm position is still a reconstruction. |
| [F/161][161] v16 pp14–15, v18 pp16–17, v21 pp18–19 | The seventh, eighth and ninth multiples, the special case when U is zero, the example in which 1, 8 and 9 could lift and difficulties sharing a set of wires. | Read the zero rule separately from the July tables. Do not equate the two rows of the plan. |
| [F/161][161] v7 pp20–21, v20 pp22–23 | On 22 July an 8 on a Number tens wheel can allow a false lift at rest. W acts with units and W′ without. The proposal separates their control. The complement examples include a −0. There is also a proposal to activate a wire at one figure only. | Test an adverse adjacent-stop case, the two distinct routes and an alternative using shorter cam action. |
| [F/161][161] v2 pp24–25 | On 23 July the highest can put lower choices out. Babbage considers saving height by retaining earlier arrangements for one set. The discussion of zero on the dividend helps explain why a Complement tens setting at rest can be harmless. The next page applies the ideas to 80 and refers to Drawing 82, figure 8. | Multiple first lifts are credible. The details of the withdrawal are still to be demonstrated. |
| [F/162][162] v2 and [F/163][163] v1, title v2 | Several divisions of the same number by 04321. The latter sheet gives Number and Complement values and also lists 10 × 04321. Its left margin near the foot looks like +4 alongside 08642, though the right working and the positive part of the quotient give 2. Below 99825 I can make out a very faint addition consistent with 04321 and 04146. The reading of those light marks is uncertain. | These are valuable checks on the sign convention. Neither the ambiguous marginal figure nor the faint addition is used to set a trial. The presence of ten times the divisor invites a separate test. |
| [F/163/1][1631] v1 title, v2 note, v3 working | 13 July. The arrows point to the dividend at the **end** of the indicated turn of Notation 167, sheet 1. Some turn numbers skip. 04321. | Pair each choice with the resulting aligned dividend. A row in the comparison is a quotient place, not necessarily a single engine turn. |
| [F/163/2][1632] v1 title, v2 working and [F/163/3][1633] v1 title, v2 working | 14 and 18 July. The other divisors are 0563 and 0987. Two entries read +10 = 0 on the former. The latter has another table beginning 0999 below the first. | Retain signed motion through a whole cycle. Keep the two tables separate. |
| [F/161][161] v12, right page | On 12 December, 04321 again, with the two figures on each selector and rows of complement figures which should call it. | A second test covering 39 choices. No wheel direction is specified here. |

## Reconstructed

[Transcription](cases.json) includes the three dividends, every visible working group, both signed selector movements, the choice and its column, the apparent end digits and one further selector entry for each example. The extra entries have no following subtraction or addition and are scored separately. A redundant leading 9 is retained on one line of 18 July. The active group there is the last four figures. A written −0 means 0 from the Complement column. It does not change a numerical result on its own.

### Deriving the movements

Give the program only a padded divisor and a dividend. Set up nine multiples. Each station takes the two highest places of its multiple, keeping a leading zero. For 04321 the stored pairs are 04, 08, 12, 17, 21, 25, 30, 34 and 38. Let T and U be the two figures **of a stored multiple**. Let h and l be the signed displacements of the selectors from their table settings. These are four different quantities.

* The first pair of movements is the negative of the first two dividend figures. Thereafter the second and third places become the high pair as the working group shifts.
* While subtracting a multiple on the Number side, each movement is minus the dividend figure, plus the multiple figure, plus any borrow from the right. For 28344 less 25926 the movements are −8 + 5 + 1 and −3 + 9. The selectors move −2 and +6. The new high pair is 24. Bringing down 6 gives 24186. This is the third row of the first trial.
* While adding on Complement, take the negative of each dividend figure modulo ten, subtract the multiple figure and subtract any carry from the right. A zero figure contributes zero. The choice of side for the **new** lift follows the new sign. In 25810 less 25926 the movements are +1 and +2. They give 98 on the wheels and call for a Complement lift.
* The movements here are totals. The shafts could reach the same place with intermediate reversals. The drawing of a differential in [A/084][84] and these totals do not independently fix its pitch ratios, angular velocity, reset path or exact timing. The 13-radius interpretation remains conditional.

### Translating the tables into trial positions

The following settings describe a motion from Table zero, sampled before the lift. A complete decimal revolution ends at the starting figure. Letter W means a middle stop which requires the units wire. W′ means a direct right stop. The left stop misses both lifting pins. In the program one upper stop represents the **effect** of a W or W′ request. Making two independent physical wires as proposed in July would require a change of construction.

| Side | Enter W | Enter W′ | Leave the active region |
|---|---|---|---|
| Number | −T or +(10−T) | −(T+1) or +(9−T) | +(11−T) |
| Complement, U above zero | −(9−T) or +(T+1) | −(8−T) or +(T+2) | −(10−T) |
| Complement, U zero, revised | −(10−T) or +T | −(9−T) or +(T+1) | −(11−T) |

In the longer reading W′ remains effective on further negative travel for N, and further positive travel for C. On the other path, reaching W supersedes W′. The shorter reading confines W′ to the single indicated figure. A stationary N tens wheel with T=0 starts at W. The disputed C −0 case is kept separate. The working trials do not rely on lifting C at h=0.

For N, a stored units zero keeps the lower wire in. Otherwise −U brings it in, or +1 brings it in and +(11−U) puts it out. For C it starts in, −(11−U) or +1 puts it out and +U brings it back. U=1 stays in. At U=0 use ten in the C units rule. At ordinary units zero the C wire must therefore still be in. The change to the **tens** setting when U=0 has to be tested separately.

## Experimental results

[Replay program](replay.py) and [full comparison](comparison.json). In a free run the program never passes the transcription, a quotient digit or a quotient estimate to the trial. It computes the signed movements, sets the two rockers at each of nine stations and uses the [same contact solver](contact.py) for all 59 lifts. A commanded stroke reaches the selected row while the other row is parked. The program records all rods which move the output at all.

The last step is provisional. Inspired by [Sketch Book III][book] pp54 and 58, a rising candidate interrupts the candidate immediately below it. All act on the **first** lift before any has been suppressed. The program applies that rule in software. It raises an error if more than one survives. Zero responses are taken as a zero digit. The previous trial supports this logic for a different date. There is no automatic choice of the largest index to rescue a gap.

| July | Used choices matched | With several preliminary lifts | Extra selector, sheet / trial | Signed quotient | Residual | Whole quotient after correction | Remainder |
|---|---:|---:|---|---:|---:|---:|---:|
| 13 | 23/23 | 14 | −0 / −0 | 6559731900958122198582 | −175 | 6559731900958122198581 | 4146 |
| 14 | 23/23 | 14 | −1 / −1 | 3713669799071747602293 | −59 | 3713669799071747602292 | 504 |
| 18 | 10/10 | 1 | **−1 / −0** | 928986827 | −41 | 928986826 | 946 |

All 118 signed movements and all 56 working groups agree. The 56 choices include 25 Complement choices, eight of them zero. Thirteen rows have no lift, fourteen have one and twenty-nine have more than one before interruption. The signed quotient is accumulated by multiplying the previous total by ten and adding the signed digit. Each dividend equals that quotient times the divisor plus its negative residual. Subtracting one from the quotient and adding one divisor to the residual gives the ordinary nonnegative remainder in all three cases. No mechanical final correction is claimed.

**The last 1.** At the foot of the 18 July sheet the visible remainder ends in 959. The two motions are −9 and −5. The first stored pair is 09. Its Complement tens wire is set to lift with units at −9, but the units wire would already have gone out at −2. The trial therefore gives no lift. The two-place comparison 100 − 95 = 5 also falls short of 9. A special end instruction, earlier state carried through the turn or a written inconsistency would need independent evidence. Generalising a final correction to every last mark would contradict the 0 at the end of 13 July. The 1 remains unexplained.

**Why one favourable division tells too little.** All three July trials agree on the digits under the original tables, the revised zero rule and the narrow cam hypothesis. At 2990 on 18 July, one predicts positions 1 through 7 beginning to lift. Another predicts 7 alone. On 14 July the same visible pair 40 could come from +6 or −4 tens movement. At 4017 only 6 and 7 rise in the long reading. At 4039 the movement is −4 and 1 through 7 rise. Only observing the winning station would miss the difference.

**Discriminating evidence in December.** Read the December figures by moving negatively from Table zero. The unshifted C settings of the July tables miss station 7, stored pair 30, at 67–70. They also leave two survivors at 61–66. For instance at 63 the first stage returns 5, 6, 8 and the next leaves 6 and 8. Simply taking the highest response would conceal those six failures. The special U=0 shift from pp16 and 22 restores all 39 December choices in both the long and short readings. This establishes a difference between the readings under the stated test, without dating a finished set of cams.

**A counterexample from the very first row.** The ninth multiple of 0987 is 8883. At T=8 a movement of +1 must allow W′. If a single wire can move only one step in a tooth, it must already be at least in the middle at zero. At 0916 the units movement of −9 will bring in the lower wire for U=8. Both 1 and 9 could lift. Even the neighbour rule leaves both of them up. This applies the 22 July objection to an actual earlier example. A cam able to traverse two stops, or a separately actuated W′, could avoid that premise. Neither is proved by the result.

### What changes in our earlier work

The [earlier reading](../selector/reading.md) and its [integer selector](../../../machines/selector/selector.mjs) deal with a different experiment. They use a high-figure override, then interrupt the next lower candidate and test a full subtraction. For 515 ÷ 129 this tries 516, restores 129 and reduces the trial digit to 3 straight away. In the 1840 examples a negative balance can instead continue through several shifts. Replacing that history with immediate correction would erase part of the evidence. The earlier solver was re-run unchanged. It matched its saved results, including 4,995,000 arithmetic choices, 16 complete divisions and 47 contact trials, 15 of which restored a subtraction. These counts describe different levels of test.

The present contact calculation ends below the selected train. The side, the two signed totals, their rocker stops, the lift, the withdrawal rule, the arithmetic and all resets are supplied in software. The timings of Notation 167, actual cam profiles, simultaneous inactive-row positions, initial withdrawal, useful travel, locking and engagement are all separate questions. The earlier possible clash at two right-hand stops remains open. Three divisions cannot certify a method for every divisor.

### Repeat the check

From this folder with Python 3.10 or later, run `python -B -m unittest -q test_contact test_replay`, `python -B audit.py --check` and `python -B replay.py --check`. The latter accepts `--photos PATH` to verify the four worksheet digests if you have the same files. From the project root `node readings/codex/selector/test.mjs` repeats the earlier trial. Catalogue links below identify the source material. Photographs stay separate under the terms recorded in the [spring study](spring.md#repetition-and-rights).

[161]: https://collection.sciencemuseumgroup.org.uk/documents/aa110000779
[162]: https://collection.sciencemuseumgroup.org.uk/documents/aa110000784
[163]: https://collection.sciencemuseumgroup.org.uk/documents/aa110000785
[1631]: https://collection.sciencemuseumgroup.org.uk/documents/aa110000786
[1632]: https://collection.sciencemuseumgroup.org.uk/documents/aa110000787
[1633]: https://collection.sciencemuseumgroup.org.uk/documents/aa110000788
[84]: https://collection.sciencemuseumgroup.org.uk/documents/aa110000219
[book]: https://collection.sciencemuseumgroup.org.uk/documents/aa110001324
