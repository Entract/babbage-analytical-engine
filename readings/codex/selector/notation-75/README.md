# Two extra turns

On the second view of [BAB/F/075/1](https://collection.sciencemuseumgroup.org.uk/documents/aa110000609) there is a dark stroke beside each of turns 26 and 35. They are the only two extra turns we need when we try 87,309.343 divided by 46.000. Change the hundreds figure from 3 to 5 and neither is needed. The two balances, the places of the extra turns and the final remainder give separate checks on the reading.

The second view of [BAB/F/075/2](https://collection.sciencemuseumgroup.org.uk/documents/aa110000610) is a very different example. The quotient is tiny and ends in a zero. The machine must still spend a turn making room for the zero, then keep the remainder in place.

## Documented

The two covers date the examples 9 and 13 December 1837. The paper did not stand still. The covers point to later notations, including 93 for the verticals, 96 for the barrels and 98 for the cards. The first carries notes of March and July 1838. On the first working sheet, a separate note on the last turns is dated 9 August 1838. The workings include erasures, alterations, ditto marks and abbreviations. Our resulting record describes a reading of the surviving page. Treating every entry as an instruction of December 1837 would conflate these revisions.

Use view 1 of sheet 1 for the cover and notes a to e. View 2 has the working. Compare the scrap in view 3 with the fuller calculation on view 4. On sheet 2 the order is a reference back to sheet 1, the second working and the cover. View numbers count the photographs from one within each record in the museum export of 9 April 2025. [paper.json](paper.json) records our reading, the data we supplied, the two margins of durations and the SHA-256 digests of the seven study images. These are local research references. No photographs are needed to run the test.

The adjoining [multiplication sheet](https://collection.sciencemuseumgroup.org.uk/documents/aa110000607) is useful for dating changes. The note on view 2 discusses a choice of turns on Notation 75 and gives a decision on bringing the wheels to positive zero on turn 8. View 4 mentions the counting apparatus in June and altering the last cycles because of the racks in August. That is a comparison across the two operations. Its time estimates belong to multiplication.

## Reconstructed

Write R for the dividend and P for the divisor. Both have d decimal places. Write the two values as integers in those units and call their lengths r and p. The signed difference p − r − 1 tells us the direction of the b alignment steps. The first sheet gives −4, the second +4. The number entered for the quotient count is the complement of q, where q is the positive number of places to form. In the notation the signed expression is p − r − d − 1. This gives −7 and −4, hence the two-place counter values 93 and 96. We do not give the selector the result of a division.

**Correction to our first account.** On the first example, the little numerator above 10 at turn 18 changes the meaning. The dividend steps **down** four times, to R / 10,000, then **up** once at 22. This puts 87,309 on the eight head wheels with 34300000 waiting on the tail. On the second example the four preliminary steps are all upwards. The further upward step at 22 brings it to 100000R. [Compare Notations 93 and 96 with the wheel columns](../../verticals-1838/reading.md).

The [original account](https://github.com/Entract/babbage-analytical-engine/blob/9891e52543e0e98084b56aab8ab5431792c001da/readings/codex/selector/notation-75/README.md) transferred the order of the second opening to both examples. Put the upward step *first* and every subtraction, quotient and final balance still agrees. Our old test called for that order. We now check the figures against the powers independently read from the sheets. The old order fails at 18. [Follow both trials](https://guyentract.com/analytical-engine/turns#alignment).

The second case is 9.85260000 divided by 120000.00000000. A short cluster of zeroes in the heading can be difficult to count. The expression with p = 14, the four upward steps, the counter at 96 and the answer all favour six places before the divisor’s point. With one fewer zero the program requires three upward steps and five quotient places and finds 0.00082105. We also run this reading through the wheels.

The following balances are shown as ordinary signed integers. A negative head actually displays its complement in eight places. Each pair is the pair we read from the head on the turn *before* the corresponding subtraction. The table keeps nine full multiples and provides the two aligned digits for each. The tail figures are brought in between successive trials.

| Sheet | Try | Head | Pair from head | Lots | After | Extra | After extra | Enter | Quotient so far |
|---|---:|---:|:---:|---:|---:|---:|---:|---:|---:|
| 1 | 23 | 87309 | 08 | 1 | 41309 | | | 24 | 1 |
| 1 | 25 | 413093 | 41 | 9 | −907 | 26 | 45093 | 27 | 18 |
| 1 | 28 | 450934 | 45 | 9 | 36934 | | | 29 | 189 |
| 1 | 30 | 369343 | 36 | 8 | 1343 | | | 31 | 1898 |
| 1 | 32 | 13430 | 01 | 0 | 13430 | | | 33 | 18980 |
| 1 | 34 | 134300 | 13 | 3 | −3700 | 35 | 42300 | 36 | 189802 |
| 1 | 37 | 423000 | 42 | 9 | 9000 | | | 38 | 1898029 |
| 2 | 23 | 985260 | 09 | 8 | 25260 | | | 24 | 8 |
| 2 | 25 | 252600 | 02 | 2 | 12600 | | | 26 | 82 |
| 2 | 27 | 126000 | 01 | 1 | 6000 | | | 28 | 821 |
| 2 | 29 | 60000 | 00 | 0 | 60000 | | | 30 | 8210 |

**One unresolved reading.** Look across sheet 1, turn 29. The small pair at the right looks like 06. A printed transcript which silently gave 36 would hide a problem. The large figures in two groups give 0036 9343. Our reading selects eight lots as specified on the following line. Forcing 06 into the same selector selects one. That leaves 323343 and the next step takes the head to 3233430, outside the range possible after a correct trial. We keep 06 in the observations and 36 in the prediction. The sheet may have a slip or the small stroke may have been misread. The calculation does not establish the shape of the ink.

The head for sheet 2 is the seven leading figures before the abbreviation. The table and carriage omit eight corresponding zeroes. A separate run keeps three of them and agrees on the choices, register and scaled remainder. Replacing the zeros is essential for interpreting the number. We check the identities in integer arithmetic before presenting the decimal results.

    87309.343 = 46.000 × 1898.029 + 0.009000
    9.85260000 = 120000.00000000 × 0.00008210 + 0.00060000

## Adding up the margin

View 4 of sheet 1 gives three successive forms. With n extra turns for excessive trials, each uses

    20 × (A + q + n) + 15 × (C + q + b)

| Reading | A | C | Constant | Sheet 1 | Sheet 2 |
|---|---:|---:|---:|---:|---:|
| First | 15 | 5 | 375 | 720 | 575 |
| Second | 15 | 4 | 360 | 705 | 560 |
| 9 August 1838 | 16 | 3 | 365 | 710 | 565 |

We counted the individual lines independently of the formulas. The repeated 15 in the *turn number* column is cancelled once on both sheets. The 8 at the foot is included once. The closing 39 on sheet 1 is taken as 20 units in accordance with the footnote concerning the racks, and 40 is cancelled. We count the changed 31 on sheet 2 as 20 and omit the cancelled 32.

| Surviving turns | Sheet 1 | Sheet 2 |
|---|---:|---:|
| Opening to 22 | 14 × 20 + 7 × 15 = 385 | 15 × 20 + 6 × 15 = 390 |
| Division | 9 × 20 + 7 × 15 = 285 | 4 × 20 + 4 × 15 = 140 |
| Close | 20 + 15 = 35 | 20 + 15 = 35 |
| Total | 705 | 565 |

Note d on the first cover accounts for the absence of the initial turn moving the barrels. The second working includes 1, but cancels 3 with a further note at the foot. Substituting that opening in the first case would add 20 and remove 15, explaining exactly the five units between 705 and 710. We propose this as one possible reconciliation. Since changes were made to the final turns as well, a numerical agreement cannot date a particular combination of alterations.

Each extra trial costs 20 in all three formulas. Our [515 and 516 control](../correction.md) with p = r = 3 and d = 0 would give q = b = 1. In the August formula the difference is 435 versus 415. These are allowances, with no speed assumption. For an account of the timing of the barrel and of overlapping operations see A. G. Bromley, [Charles Babbage’s Analytical Engine, 1838](https://treasures.scss.tcd.ie/miscellany/TCD-SCSS-X.20121208.001/AlanBromley-Charles-Babbages-Analytical-Engine-1838.pdf#page=12). The [later arrangement](../../selector-1840/limits.md) can retain a negative balance for another trial. Its sequence must be studied separately.

## Experimental connections

[head.mjs](head.mjs) has no paper data or list of answers. Give it the operands and the widths of the registers. It uses the geometry and contacts of the transfer and carriage experiments. It makes the nine multiples by addition and shifts the dividend. Our earlier [comparison](../reading.md) moved the table instead. The tests compare the choices, excessive trials and received digits of the two routes.

* A long register represents head and tail. The first example needs the eight head positions and eight tail positions. The earlier order required a seventeenth position at the top. R passes between rows and crosses the head boundary by the ordinary upward and downward transfers. No program inserts the next digit. Where a downward movement would lose a nonzero figure we add the necessary lower positions. For example, with four head positions and one tail position, trying 515 divided by 29 loses the low 5 on the second step down. The answer still reads 17. The balance falls to 17 from 22. A second tail position keeps the 5. These sizes belong to our bench.
* Our original test required a zero tail at the end of every operation. We tried 129 divided by 100, keeping a four-place head and a two-place tail. Use 100 in the table and the head and tail finish at **0029 | 00**. Omit the last zero of P and they read **0002 | 90**. Omit both and they read **0000 | 29**. The first test accepted only the first reading. The quotient is 1 and the remainder is 29 in every case. If we leave out more than d zeros the tail can still contain significant figures. We now check the whole number against the arithmetic remainder at the working scale. Both original examples still require the tail to clear.
* Only the head pinions act on the receiving carriage. Its change of angle passes back to the head during the subtraction, including the movement in carrying. The tail has no such connection. The spare row supports changing sign for a restoration. A negative result twice raised the last wire about 0.564 inch, and giving back the first multiple raised it again. The code counts each excessive subtraction once.
* We use the [early discrete comparison and receiver](../reading.md). During reset, each place of receiver travel drives a pinion through 22.5 degrees. A fresh row of wheels records the quotient. Each preceding quotient steps up once as the new multiple is tried. Note b on the first cover helps distinguish the last registration from a further movement of R. The final quotient and the final balance are read independently.
* Connecting two trains imposes a ratio and sense. The computer connects them, derives the alignment and step count, handles the counter, issues turns and orders the reversal. It also reads the last wire. Giving back P by addition implements the balance effect of the written complement operation. Our extra transfers for synchronising the test trains have no assigned durations on the manuscript. This is a comparison at the turn boundaries, with no claim that all the movements fit within a single cycle.
* The tests compare with independent integer arithmetic afterwards. They deliberately omit the upward step at the end of alignment, drop the return motion during carrying, suppress count reversal and step the last remainder. Suppressing reversal gives 1998.039 on sheet 1 with the right remainder. Shifting that last remainder gives the right quotient but ten times the residue.

## Repeat the reading

Use a recent Node.js with ES modules. In this directory run

```text
node record.mjs
node record.mjs --fine
node test.mjs
```

The first reads the wheel results and checks the data used on the site. The second halves both the angular and vertical increments of the transfer trains. The carriage has its own stepping. All three recordings agree to seven decimal places. The last includes the alternate widths, altered links, comparison with a moving table and deliberate errors in the transcript. To check a separate set of local research copies use `--photos` followed by their directory. To check another copy of the site use `--site` and the site directory. Only `--write` replaces its visitor record.
