# The manuscript programs

Run `python -B -X utf8 test.py` in this directory. The standard library suffices. It regenerates [the trace](results.json) and checks against independently calculated answers. The first sample of each test is included. Column numbers in each trace start at one. Rows are in manuscript order.

The 86 source photographs are from the Science Museum Group, © The Board of Trustees of the Science Museum, [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/). Each record links to the catalogue entry, with its title and date as supplied by the museum. Catalogue titles and dates are CC0. No photographs are included. These are first readings from the available small copies. Empty sides, duplicate exposures and explanatory covers are indexed too. L/003 was unavailable.

## Notation

- `initial` lists the store columns in order. A dot is vacant. Differently named letters have independent rational values unless explicitly paired. A capital generally represents the primed letter and the third row starts at p. The cards use a different letter per coefficient to let the tests distinguish them.
- In an ordinary row `7=5*1 8=-1` the mill multiplies v5 by v1 into v7 and the store keeps the complement of v1 on v8. All right sides see the same incoming state. A comma on the left means duplicate output. A leading minus on a spare copy records the complement. Over exact fractions the inverse transfer is modelled by a second change of sign. The copy stands for reversible storage. No digit gearing is assumed.
- `@` calls for a supplied function value. A lower-case c inside a row is a carriage. Numeric references in expressions are column numbers, except in the counted loop of L/023. The three difference tables list three carriage readings per row. The columns `banks` describe the alternating destinations. A dot is an unmarked box. Signed readings in the trace are reduced modulo 1,000 for comparison.
- A row includes simultaneous moves and placements, with subscripts normalised and repeated groups expanded. Blank ink is never counted as a computed answer. Some faint superscripts, cancelled words, marginal pencil and marks at torn edges cannot be resolved. Brackets in the remarks mark expansions, readings in doubt, formulae carried separately and gaps. They are working transcriptions, with line breaks and superscripts normalised. The right-hand algebra is used to check the operands. Repeated symbolic expansions are not reproduced as additional instructions.
- For L/019–022, `giveRestore` marks a transfer out and back within the row. Each `x>y` is a variable card. The origin or destination 0 means the mill. Pairs have been regularised from the group structure, visible addresses and store columns. Treat individual faint addresses as provisional. `card_check` runs the pairs separately from the rows and compares every output.
- `destructiveEmpty` lists each pair [row, column] with no value left if every ordinary delivery empties a column. It includes consequences of earlier choices. `adjacentTableRows` recognises only consecutive multiplications naming the same first column. `stillEmpty` shows what that interpretation leaves unresolved. A true numerical zero in an occupied column is valid. The two L/026 calculations are run with original labels preserved. The lower L/013 products are run with supplied factors. Neither test repairs the manuscript.
- The signs on L/018, the five-row pairing trial and the inferred register traffic are described in [the report](../../../reports/analytical-engine-programs.md). The interpreter does not drive the mechanical model.

## Index

| Paper | Catalogue date | Rows or stages | Catalogue title |
|---|---|---|---|
| [L/001](L-001.json) | 1837 August 4 | 7 + 13 | Solution of two simultaneous equations |
| [L/002](L-002.json) | 1837 August 14 | 30 | Notation for the coefficients of the powers of x Computation of the coefficients of a polynomial from those of another divided by a linear term. |
| [L/004](L-004.json) | 1837 August 16 | 1 + 5 + 5 | Solution of a single linear equation and reduction of two simultaneous equations in two variables to two independent linear equations |
| [L/005](L-005.json) | 1837 August 16 | 34 | Reduction of three simultaneous equations in three variables to two simultaneous equations in two variables |
| [L/006](L-006.json) | Undated [1837 August] | 18 | Reduction of three simultaneous equations in three variables to two simultaneous equations in two variables |
| [L/007](L-007.json) | Undated [1837 August] | 37 | Reduction of four simultaneous equations in four variables to three simultaneous equations in three variables |
| [L/008](L-008.json) | 1837 August 22 | 16 | Tabulation of a quadratic by differences |
| [L/009](L-009.json) | 1837 August 22 | 24 | Tabulation of a cubic by differences |
| [L/010](L-010.json) | 1837 August 23 | 32 | Tabulation of a quartic by differences |
| [L/011](L-011.json) | 1837 August 28 | 6 + 8 | Generation of terms of a series by a recurrence relation based on terms of other series. |
| [L/012](L-012.json) | 1837 August 29 | 38 | Generation of terms of a series by a recurrence relation based on quadratic functions. |
| [L/013](L-013.json) | 1837 December 11 | 13 + 21 | Generation of the coefficients in the product of two polynomials |
| [L/014](L-014.json) | 1837 September 7 | 13 + 36 | Generation of the coefficients in the product of two cosine series |
| [L/015](L-015.json) | 1837 December 23 | 29 | Notation for determining the value of x from the three equations. Successive reduction of three simultaneous equations in three variables to find the solution for one variable |
| [L/016/1](L-016-1.json) | 1838 June | 33 | Sheet 1. Successive reduction of three simultaneous equations in three variables to find the solution for one variable. |
| [L/016/2](L-016-2.json) | 1838 June | 33 + 4 | Sheet 2. Successive reduction of five simultaneous equations in five variables to find the solution for one variable. |
| [L/017](L-017.json) | 1838 October 1 | 29 | Notation for computing the elliptic radius vector by having the eccentricity and the mean anomaly |
| [L/018](L-018.json) | 1841 August 9 | 29 | Notation for computing the elliptic radius vector by having the eccentricity and the mean anomaly |
| [L/019](L-019.json) | 1840 July 31 | 36 | Notation of the reduction of the four equations. Reduction of four simultaneous equations in four variables to three simultaneous equations in three variables |
| [L/020](L-020.json) | 1840 July 31 | 18 + 7 | Notation of the reduction of the three equations. Successive reductions of three simultaneous equations in three variables to find the value of one variable |
| [L/021](L-021.json) | 1840 August 15 | 36 | Reduction of the four equations |
| [L/022](L-022.json) | 1840 August 15 | 18 + 6 | Reduction of the three equations |
| [L/023](L-023.json) | 1838 June 7 | 35 | Notation of a formula for multiplication |
| [L/024](L-024.json) | Undated [1838 October] | 18 + 18 | Generation of terms of a series by recurrence relations based on quadratic and linear functions |
| [L/025](L-025.json) | Undated [1838 October] | 29 | Algebraic notation |
| [L/026](L-026.json) | 1837 August | 5 + 5 | Calculation of the numerical value of a formula |
| [L/027](L-027.json) | Undated [1836] | — | List of variables, their signs and coefficients |
