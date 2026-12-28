# A turn that did not happen

Read down the very narrow column of verticals in the first [worked division](https://collection.sciencemuseumgroup.org.uk/documents/aa110000609), view 2. At turn 37 there are three marks close together. I read **2, 3, w**. If the machine performed 3 it would move the remainder up one place. The number in the answer would be right and the balance would be ten times too large.

The key on [Notation 96](https://collection.sciencemuseumgroup.org.uk/documents/aa110000640), view 2, helps explain this. The next position of a barrel can be changed before it acts. Here the subtraction sends it towards 3. The second counter reaches zero. The machine uses w, which records the last digit *without* another step of the dividend. Look for the cancelled step and surviving registration at 38. The next operation sends the quotient to the store.

This working interpretation predicts the order and length of the two examples. It also exposed a mistake in our own model. The first example originally got to the right starting number by moving the wheels in the wrong order.

## Documented

The numbers in the margin and those used as names of verticals are different things. A turn is a cycle of work. A vertical is a position on a barrel with a particular set of instructions. A leading stroke distinguishes related names. Here ′2 and 2 have different jobs. A run-up is a crossing at the end of a set of figures. In the trial, one crossing reports that a subtraction went too far and another says we have tried the last place. They can coincide.

Read the sheets in this order to separate their contributions. [Locators](locators.json) give the image order, pixel regions and digests for comparison with the study copies. The [worksheet observations](marks.json) include uncertain marks and changed lines. No photographs are distributed.

| Paper | Where to look | What bears on the test |
|---|---|---|
| [75, sheet 1](https://collection.sciencemuseumgroup.org.uk/documents/aa110000609) and [sheet 2](https://collection.sciencemuseumgroup.org.uk/documents/aa110000610), covers dated 9 and 13 December 1837 | View 2 of each and notes b, d and e on the first cover | Numbers, margins, verticals, the later qualification about the remainder and the omitted opening. The later alterations prevent dating all the marks to December. |
| [87](https://collection.sciencemuseumgroup.org.uk/documents/aa110000626), 26 June 1838 | Cover, then the lower bracket on view 2 | The cover expressly supersedes it by 96. There is a group 1 through 4 with two outgoing routes. We cannot recover the detailed corrections from this version alone. |
| [93, sheet 2](https://collection.sciencemuseumgroup.org.uk/documents/aa110000635), 14 July | View 2 for stops, view 1 for turns, alternative alignments and the foot of the left column | Steps up and down alternate the two rows. Look at “Step up” after the steps down. The extra verticals in the lower left deal with a run-up of the dividend. The bottom of the middle panel allows no preliminary stepping. |
| [96, sheet 1](https://collection.sciencemuseumgroup.org.uk/documents/aa110000640), 18 July | Cover, key, then diagram | The references tie 75, 93 and 98 together. The key distinguishes a position passed through from one which acts. The diagram has two actual circles at the s alternatives and separate lines from the counting apparatus and dividend in the lower circuit. |
| [96, sheet 2](https://collection.sciencemuseumgroup.org.uk/documents/aa110000641) and [93, sheet 3](https://collection.sciencemuseumgroup.org.uk/documents/aa110000636) | Compare views 3 and 4 of the former and view 2 of the latter | The extra grid in ink and pencil has tests for other differences of length. These are for approximative division. The code stops at this handover. |
| [98](https://collection.sciencemuseumgroup.org.uk/documents/aa110000643), 20 July | View 1, left half and both footnotes | The blank choice on the second operation card is ordinary division. The other choice takes us out of this study. Variable cards 5 and 6 give the quotient and, optionally, the remainder. The note dispenses with 3 and 40. |

The drawings and marks establish a sequence. They do not give dimensions for a barrel. A. G. Bromley discusses the distinction between card and barrel control, and how the reducing apparatus can make a relative change of position in [Charles Babbage’s Analytical Engine, 1838](https://treasures.scss.tcd.ie/miscellany/TCD-SCSS-X.20121208.001/AlanBromley-Charles-Babbages-Analytical-Engine-1838.pdf#page=11). His illustration of the possible travel does not settle the order or spacing of the verticals on this sheet.

## Reconstructed

### Where the extra step belongs

Let R stand for the dividend and P the divisor. Count the digits in their integers when both are given to d decimal places. Denote the two lengths by r and p. The signed difference p − 1 − r is −4 and +4 respectively. This determines **four** steps. The first subtraction requires a further step up with carriage.

| Turn | 75 sheet 1 | Counter 1 | 75 sheet 2 | Counter 1 |
|---:|---|---:|---|---:|
| 13 | Direction test | 96 | Direction test | 04 |
| 14 | Working towards zero | 97 | Working towards zero | 03 |
| 17 | Crossed change | — | Before stepping | 02 |
| 18 | R / 10 | 98 | 10 R | 01 |
| 19 | R / 100 | 99 | 100 R | 00 |
| 20 | R / 1,000 | 00 | 1,000 R | 99 |
| 21 | R / 10,000 | 01 | 10,000 R | 98 |
| 22 | R / 1,000 | | 100,000 R | |

On the first sheet at native x = 420 to 500, turn 18 has a small numerator over 10. Compare the other group to its left and the two long pinions. Follow the denominators down. The heads at 22 are 00087309 and 0985260 (the second shortened as in our trial). The first tail begins 343. On the second sheet turn 18 genuinely multiplies by ten.

Our [earlier reading](https://github.com/Entract/babbage-analytical-engine/blob/9891e52543e0e98084b56aab8ab5431792c001da/readings/codex/selector/notation-75/README.md) put the upward motion **first** in both cases. Multiplication and division by ten commute when no digit is lost. No number of checks on the quotient or even on the first subtraction can distinguish those orders. The four intervening rows can. This matters when building the registers. An extra position at the top and an extra position at the foot are quite different provisions.

### How to stop one step ahead

The program [here](directive.mjs) starts two pairs of digits at p − 1. Subtract r. An underflow on the first pair selects down. Otherwise try taking one more. A crossing at this point means there were no preliminary steps to take. On the other pair subtract d. A negative result holds the complement of the number of quotient places to try. Zero lies on a boundary not given a distinct inequality in the drawing. We report it and stop.

Counter 1 starts back towards zero before R moves. I keep the +1 at turn 14 on sheet 1 and omit the crossed change at 17. On sheet 2 I retain both decrements. Adding through 99 gives 00. Subtracting through 00 gives 99. The asymmetry makes the two warnings come at the **same moment**, here at 20, with one ordinary step still to go. The last v vertical performs it. For just one preliminary step we let an already available warning select the last vertical directly. That connection is inferred. A dedicated no-step route joins the final upward motion directly.

The first time through the drawing I read three strokes before v at 21 on sheet 1. The diagram at x = 1108 and its connection to the pair on the right, with the similar group in 93, favour **two**. The first reading and this mismatch are retained. The labels at the entrance to the bottom circuit look like ′1, ′2 and ′3, ′4. It is the connections, including those for three preliminary shifts, that make these readings persuasive.

### Which vertical acts

On 96, a line to the left of the first ordinary 3 and a return above 1 are easily confused with the main line. The four consequences below are our reading of the branches. The 2 and 4 lines agree by reflection in function. Their physical spacing is unknown. A prime in the table is a **leading** stroke.

| After subtraction on | Continue | Negative only | Last only | Negative and last |
|---|---|---|---|---|
| 2 | 3, then 4 | z, then 3 | w, then x | ″z, then w |
| 4 | 1, then 2 | ′z, then 1 | ′w, then ′x | ‴z, then ′w |

* A 1 or 3 records the digit and steps R. The equivalent entrance pair has no digit to record. A 2 or 4 subtracts and advances the place counter just once. The existing quotient makes room for a digit. At the first subtraction it is all zeros.
* A z variant intervenes before registration to correct an excess. The drawing shows distinct continuations for the alternatives at the end of the circuit. We let the end signal pick the w route first and the dividend divert it through the corresponding correcting vertical if necessary. Neither worked example has both signals together.
* At w or ′w registration proceeds without a further step of R. The x and y variants correspond to the final store cards. We omit the cancelled cycle between the two transfers.
* In the examples at 25 and 34 I read a small 1 between 4 and ′z. At 37 it is 3 between 2 and w. On the second sheet at 29 look for 1 between 4 and ′w. We record the temporary destination in each group. Those marks are **not themselves the circles** in 96. The key supplies an interpretation which can be tested by counting the lines and matching the actions.

The left route out of ′4 joins the vicinity of 1 and ′z. The right route out of ′2 meets the routes to 3 and z. I cannot see an equally clear connection from either special entry to the final-place fork. At the most literal reading, a quotient of one place exposes a gap. By default the test reports that gap. The optional **shared** reading connects the initial subtractors to the same exits as 2 and 4. It makes both 515 and 516 divided by 129 possible. Calling that connection a fact would take us beyond this evidence.

### Two discrepancies worth keeping

1. **Which counter ends the operation?** The cover of 75 sheet 1 proposes No. 3, with a later qualification. I also read 3 beside 29 in the left half of 93. The working itself increments the middle counter, labelled 2. Compare the written orders at the right and both exits on 96. We use 2. The third counter has work of its own on the approximation sheet. We have no general warrant to renumber the counters.
2. **How many turns?** The first sheet omits 1 and retains 3. The second keeps 1 and cancels 3. The foot of 98 explains the latter route. In the first reading there are 39 surviving cycles, with a total allowance of 705. The card opening gives 710. In the second there are 31 cycles and 565 units. The last transfers include the changed allowance of 20 for 39 or 31, following the later note about the racks. Those are paper allowances, with no speed assumed.

There is a further connection to test before chaining operations. The dotted panel on 98 places P on the ingress during the previous operation. On the line with m, variable card 4 appears to fetch one factor of the *next* operation. The corresponding position on the right and both panels of the [multiplication cards](https://collection.sciencemuseumgroup.org.uk/documents/aa110000642), view 2, help read the word. A future trial should check that the receiving row is free while the table is still being made. In particular **do not** take this card for an order to read the number of decimal places.

## Experimental checks

Run these commands here with a recent Node.js.

```text
node verify.mjs
node verify.mjs --photos PATH_TO_STUDY_COPIES
```

The second command is optional. It checks all sixteen file digests using local pictures. With no photographs the same comparison of readings runs. Only `--write` replaces [the recorded paths](routes.json).

[The predictor](predict.mjs) works with exact integer numerators and denominators. A wire signal comes from a two-figure estimate followed by a trial subtraction. There is no list of choices, excesses or turns supplied to it. Then [the comparison](verify.mjs) opens up the predictions against the workings, including the ambiguity over 06 or 36 at turn 29. Both timings, the ten successive powers in the two openings, eight counter readings during stepping, the places of both corrections, the trial multiples, place counts, intermediate quotients and final balances are checked. The comparison rejects reversing the first movement or changing a 3 to a 1. Fourteen readings of labels are marked as uncertain between the two examples. The program reports the disputed prefix separately.

For a separate stress test we supplied **every** pattern of true and false sign signals for 1 to 10 places, with signed alignments from −9 to +9 wherever d is non-negative. This gives 37,870 streams and 344,078 trial requests, including all eight combinations in the table above. This test assumes shared exits and does not ask whether every sign pattern occurs in a real division. Another check tries all 19,900 signed moves of up to 99 from a pair of figures. Zero operands, no quotient places, the exact boundary, a count of 99 and a count too large for this bench are tested separately.

These are checks on **instruction order**. Letter names, the direction of a comparison and the distribution of actions between adjacent verticals are readings. The transfer links, timing of the levers, shape of the studs, both counter inputs, handling of signs and fetching the next operand remain separate engineering problems. Some early turns are represented only by names. The model accepts positive magnitudes, signals the zero stops and makes no attempt at general signed division. A separate [drive trial](../quotient-1838/drive.md) asks what can actually reach the receiving wheel.
