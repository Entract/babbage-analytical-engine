# Why four is tried at 500

We can predict when the receiver will have to give a count back. This gives a second way to check both the mechanism and the large test totals. The prediction is our calculation. The examples on the page are ours. For the evidence about the lifters, the count and its timing, see [the notebook references](reading.md).

Take one quotient place with divisor 129. The allowable dividend runs from 0 to 1289. Represent both it and every multiple on four places. While the last two places are hidden, 0500 and 0516 look alike. Both begin with 05. A subtraction from 0500 exposes the debt of 16. The wheels read 9984. The last wire on the carriage rises, the receiver backs up to three and one addition of 129 leaves 113. Any starting number from 500 to 515 needs that reversal. At 516 the wire stays down.

| Lots | Tried from | Actually fits at | Excessive trials |
|---:|---:|---:|---:|
| 1 | 100 | 129 | 29 |
| 2 | 200 | 258 | 58 |
| 3 | 300 | 387 | 87 |
| 4 | 500 | 516 | 16 |
| 5 | 600 | 645 | 45 |
| 6 | 700 | 774 | 74 |
| 7 | 900 | 903 | 3 |
| 8 | 1000 | 1032 | 32 |
| 9 | 1100 | 1161 | 61 |
| | | **Total** | **405** |

The nine intervals are disjoint. They have very different widths. The receiver has to reverse in 405 of the 1,290 cases if we use every permissible dividend once. This is a count in an exhaustive experiment. A specific calculation with many places can have a very different distribution.

## For other divisors

Let the divisor be an integer d with H ≤ d < 10H, where H is the place value of its first digit. The visible pair for a dividend a is the whole part of a/H. At station k, the first dividend with the same pair as kd is

    L(k) = H floor(kd/H).

Two successive multiples differ by at least H. Their visible pairs are distinct. At L(k) the preceding station can no longer win, and the next station cannot win before kd. Hence station k wins too soon for precisely the integers from L(k) through kd−1. The count is kd mod H. Every debt is less than H, so returning one divisor always suffices. This assumes a positive divisor, a single unsigned dividend below 10d, correct alignment, an intact table and immediate restoration. A signed next trial is a separate problem.

Summing the nine counts for a particular d gives the number of reversals. Even the original total for divisors 1 through 999 can be checked without repeating those trials. Fix k. As d covers one full block of H consecutive integers the residues of kd repeat each multiple of g from 0 to H−g exactly g times, where g is the greatest common divisor of k and H. Their average is (H−g)/2. There are nine blocks.

| H | Possible divisors | Inputs | Reversals |
|---:|---:|---:|---:|
| 1 | 1–9 | 450 | 0 |
| 10 | 10–99 | 49,050 | 3,285 |
| 100 | 100–999 | 4,945,500 | 395,550 |
| | | **4,995,000** | **398,835** |

These totals agree with [the enumeration of the selection rule](results.json). That enumeration checks the two digits and interruption sequence. It is not a claim that millions of subtractions have been run on the contact model.

## Repeating a fresh subtraction

Run from the folder containing this note. With Node 22.15 or later, give the JavaScript checks an optional path to the folder containing the assembled website. Without that argument the local test resolves the three mill modules and measurements from the common site. The Python exporter changes only the module paths in the four programs carried over from the [table](../../../machines/table-1837/README.md) and [selector](../../../machines/selector/README.md) experiments.

```text
python lesson.py
node test_lesson.mjs
node test_live.mjs
node test_live.mjs --all
node test_live.mjs --all --fine
```

The short test includes the boundaries of all nine intervals. The complete tests reuse the trains of the nine multiples between successive subtractions. They start at 515 and visit the numbers modulo 1,290 in steps of 83 and 107 respectively. Both steps are coprime to 1,290. Each order visits every input once. The receiver and the nine small counters start afresh each time. Their final readings are checked individually. The underlying trial also checks that no table value is lost and that the other row is clear. The subtracting carriage and the input and spare rows are set up for each trial.

The browser downloads the contact programs and measurements only when requested. It constructs the table by successive additions, reads the partial dividend from the wheels and drives a subtraction if a station answers. The last wire is measured as the maximum height reached by W at the top level, in inches. A positive peak initiates the proposed reversal. The two visible numbers, the table comparison, the interrupted wires and the counting sequence are available in the return value. The final integer calculation checks the result after the motion. It never sets a driven wheel. The recorded examples remain available if a browser cannot start a background worker.

The mechanical boundary is important here. The selected register and carriage have wheel contacts. Between distinct trains a prescribed ratio passes the change in angle after engagement. There is no general shaft driving the whole assembly. Selection of the wire and operation of the small counters in this early experiment are discrete. Resetting the count on the next turn and adding back the first multiple are tested separately. The relative timing of the physical links remains open. See [the later cam trial](../selector-1840/bank.md) for a different treatment of the choice and [the signed test](../selector-1840/limits.md) for what happens if a negative balance is allowed through.

## Reading the result

The trials with the standard table increment give these counts of selections for stations 0 through 9 in order.

    100   100   100   200   100   100   200   100   100   190

Station 0 in this line means the absence of a connection. For example, 300 through 499 all begin a subtraction of 387. Across that group the answer moves from 2 to 3, while the initial choice stays at 3. The last station is cut off at 1289, one less than ten divisors. Of the 405 excessive trials, each lifted the last wire by about 0.564 inch in our model. A zero reading went with a subtraction that fitted or no subtraction. That height comes from our reconstruction of the carriage. It cannot be used to scale the drawing of a later selector.

At half the angular increment (0.0025 in place of 0.005), the second traversal returned the same ten counts, the same nine lists of corrections and the same final readings. Every raised wire again peaked at 0.564 inch to the precision quoted. Changing both the order and the increment tests reuse of the table as well as the sampling of each movement. This checks one complete table. It does not extend the wheel trials to the other 4,993,710 inputs in the arithmetic count.
