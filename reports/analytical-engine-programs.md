# Babbage’s programs, read from Series L

The first product empties the column for b′. The very next product still needs b′. Babbage explains that losing a table in the mill could cost about ten turns of the hand. Keeping the last multiplier makes both tables on that sheet work with exact fractions, even after the store has given up its copy. The trial says what information has to survive and leaves the mechanical means of keeping it to the drawings.

## What was read

[The 27 records](../readings/codex/programs/README.md) index 86 local museum photographs. They include two parts of L/016. L/003 was unavailable. Covers, ruled backs and duplicate exposures are indexed separately. The date and title from the catalogue are separate from what is on the paper. These are first readings at 1,536 pixels, with uncertainties in brackets. Readings of the smaller primes, pencil, cancellations and torn card lists need checking against larger copies.

There are **37 tables or outlines, 745 rows or stages** in the transcription. This counts one four-stage outline and the supplied-function lines on L/011. The repeated group abbreviated on L/016/1 is tested again without pretending its missing rows are written. L/027 has no operations. The two sets of operations on L/001 count separately. The [row-by-row record](../readings/codex/programs/results.json) gives the fractions from one trial and the list of reads from emptied columns for every ordinary table.

Run `python -B -X utf8 test.py` beside [the interpreter](../readings/codex/programs/test.py). It made 173 trials. Each table had five sets of inputs apart from the three versions of the fixed n=6 example. The other tests of the differences use new polynomials of the same degree. A trial can confirm a discrepancy or a partial result. The count includes partial runs.

| Kind of trial | Number | What the test establishes |
|---|---:|---|
| Written transfers and ordinary operations | 18 | Computed answers or reductions agree with an independent check, allowing the indicated simultaneous transfers |
| Repeated multiplier | 11 | Adjacent operations can use the same multiplier, even if its old column is empty or occupied by a new result |
| Three negative carriages | 3 | The written final terms work. One intervening carriage entry and another store entry on L/010 disagree with the arithmetic |
| Formula cards and two backs | 1 | The changes of letter and repeated groups give four successive coefficients |
| Original labels kept | 2 | Both forms of L/026 agree algebraically. Destructive delivery alone fails |
| Incomplete product table | 1 | Only its 21 individual products can be tested from the labels. The sums are missing |
| Five-equation outline | 1 | An example schedule supplied here works. The sheet does not specify those pairs |

## The two tables of 4 and 5 August

The [third photograph of L/001](https://collection.sciencemuseumgroup.org.uk/documents/aa110000065) has both tables. In the shorter one, start with a, b, c, a′, b′, c′ in columns 1 to 6. The test takes a=33/2, b=5/11, c=19/6, a′=7/6, b′=4, c′=25/7.

| Row | Mill | Where the result goes | Reading |
|---:|---|---|---:|
| 1 | b′a | 7 | 66 |
| 2 | b′c | 1 | 38/3 |
| 3 | ba′ | 3 | 35/66 |
| 4 | bc′ | 2 | 125/77 |
| 5 | bc′ − b′c | 4 | −2551/231 |
| 6 | b′a − ba′ | 1 | 4321/66 |
| 7 | numerator divided by denominator | 3 | −5102/30247 |

The second row asks for v5 after row 1 has cleared it. The fourth asks for v2 after row 3. Restoring those two columns is unnecessary if the mill keeps the table for each adjacent pair. In the longer version, row 1 also saves the complement of a in v8, row 2 saves that of c in v5 and row 3 that of b in v9. The quotient goes to both v4 and v7. Rows 8–10 restore a, b and c. Rows 11–13 use one copy of x to find y. A second solution by ordinary elimination checks the answer.

The remark sits between the tables. The multiplier looks like b′. The reference to the third operation and the later product bc′ point instead to the second pair, whose common factor is b. The two tiny variable subscripts cannot be read with confidence. The annotation is evidence for keeping a table across multiplications. It gives no tooth count or selector construction. The scenario which loses the table puts a subtraction between the products.

### Comparison after transcription

[Raúl Rojas, *The first computer program*, pp. 4–7](https://arxiv.org/pdf/2303.13740#page=4), also identifies the missing v5, reuse in the mill and the three complementary copies. His first seven destinations agree with the first table. The symbolic version of the second retains x at v4. Its grid also records x at v7. Page 5 calls the document L26 in the opening of section 3. Both tables are on L/001 here. L/026 contains two forms of a weighted mean, consistent with his separate description on page 2. His example of a complement works digit by digit. A change of sign in the fraction test models the two inverse transfers only.

## A guide to the other tables

| Paper | Result and limit |
|---|---|
| L/002 | Thirty steps produce seven coefficients. Multiplying back by the divisor recovers every coefficient up to degree six. |
| L/004 | One division solves ax−b=0. Two five-step reductions isolate x or y. Both reuse the quotient from v7 in step 3. |
| L/005–007 | L/005 uses sums of two rows, L/006 one pivot and L/007 the same rule with four equations. In each case solving the smaller system agrees with solving the original. In L/006 the first quotient’s column has already been reused for a product before the last multiplication. The cover’s final multiplication count appears inconsistent with the six signs in the table. |
| L/008–010 | The terms of n²+2n+3, n³ and n⁴ appear alternately as complements and direct readings. The cost is four, six and eight operations per term. |
| L/011–012 | The two recurrences on L/011 need externally supplied functions. L/012 advances numerator and denominator by differences and gives four terms of a product of ratios. |
| L/013–014 | Both seventh coefficients agree with convolution. L/013 below stops after 21 products. Rows 22–36 have numbers but no inked operations. L/014 below includes the additions and yields six coefficients. The catalogue calls it a product of cosine series. The heading and powers of x on these photographs show the algebraic product. |
| L/015 | The 29 rows solve for x by eliminating z in adjacent pairs and then y. The order of the final subtractions depends on faint primes. The reading recorded here satisfies the three original equations. |
| L/016/1 and /2 | The first 33 operations put the coefficient of x at zero. Repeating on exchanged columns puts that of y at zero. All three remaining ratios agree on z. The five-equation outline omits its pairing order. Taking cyclic neighbours is a trial choice. |
| L/017, 018 and 025 | Three layouts of 29 operations give the absolute values of six successive coefficients at n=6. The sign column on L/018 alternates. With the sign and a=1 the last is −177147/157696000. These steps alone never evaluate the entire radius vector. |
| L/019–022 | The July pair has 136, then 66, then 23 variable cards, ending with division. The August pair changes the order of the products and starts with 142 cards. It has 70 more listed before six operations with no individual card list and stops one division earlier. Running both reductions with the same four equations gives z=−188406449/225417606 when the final division is supplied for August. Card addresses regularised at indistinct places are provisional. |
| L/023 | The two backs repeat the right number of pairs of letters. The results end with Ad+Bc+Cb+Da. Row 35 sets the next count to five. |
| L/024 | Two 18-row tables work, the first with two quadratic sequences and the second with three linear sequences. The spare b superscripts in the lower group need a clearer image. |
| L/026 | The first formula needs v1 and v3 again at row 4. The second needs v3 at row 3 and v2 at row 5. There are arrows and no explicit restoration. Both give (ab+cd)/(a+c) when the named inputs are kept. |
| L/027 | An allocation of coefficients, signs and variables, with no executable order. |

### Two separate discrepancies on L/010

Row 28 gives 302 on the third carriage and 320 at v3. Row 30 appears to give 469 twice. The sum of 175 and 194 is 369. The last two steps still use 175 and 81 and finish at 256. Advancing the differences **from the stored 320 and 469** gives 725 and 1,514. From 302 and 369 it gives 625 and 1,296. Both continuations are in the test. The manuscript stops at 256.

### Tables, turns and the store

Only the L/001 remark explicitly connects destruction of a multiplication table with turns of the hand in the legible text of this set. L/008 describes turns of the carriages. L/019 explains the give-and-return notation and its temporary complement. L/023 has a table of combinatorial numbers, with an estimate that reads 252·5 **hours** for 100 terms. These are different uses of the words. The faintest notes and the unavailable L/003 could still change this inventory.
