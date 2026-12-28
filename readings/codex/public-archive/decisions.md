# How to challenge the reconstruction

This is a way into the evidence, including the trials we would expect to fail. Start at a decision below, open the dated source references, then run that group of tests. The [illustrated log](https://guyentract.com/analytical-engine/work) puts the experiments in order. The dates on the historical sheets refer to Babbage’s work. The trials below were recorded on 28 December 2026.

**Documented** means we can point to ink, a printed source or a catalogue record. It can still be hard to read. **Reconstructed** means a choice was needed to turn that evidence into a working part or a rule. **Experimental** means an arrangement or a test of our own. A test can disprove a proposed reading without telling us what the author intended.

## Run a check

From the top of the public copy, use Python 3.11 or later and Node.js 22.15 or later. We tested on Python 3.14 and Node.js 22.22. The packages in the [installation notes](../../../README.md#check-the-machines-and-experiments) support the additional analysis tools. No photograph, card sequence, web service or access to our project is needed for these checks.

```sh
python -B readings/codex/public-archive/repeat.py turns
python -B readings/codex/public-archive/repeat.py
python -B readings/codex/public-archive/repeat.py --full --json > trial.json
```

The first checks the two divisions in December 1837. The second runs the eight groups below. The third takes longer. It adds two complete runs of 1,290 subtractions and a finer repeat of the worksheets, and the full contact and fault checks on the return. Keep the report with the revision of the public repository. [The runner](repeat.py) lists the commands, captures the output of each, stops at the first failure and checks that the inputs are unchanged. Its SHA-256 digest covers the text, code and data files in the archive guide, the four division studies, the counter assembly and the site, in order, with LF line endings. The report gives the versions used. A zero exit status means the stated predictions, **including recorded discrepancies**, survived those tests.

## Why some sheets came off the list

**Run `papers`.** There are 1,467 BAB identifiers in the [dated export](README.md). A simple count of records without a picture includes groups, unused numbers and entries photographed elsewhere. Take [A/028](https://guyentract.com/analytical-engine/archive#ref=A/028). A second view listed under the preceding reference supplies a lead. We kept both catalogue numbers. We followed four such leads, leaving 54 to locate. Two records with a picture but no open licence in this export and the uncertain volume XI are separate questions.

The [index test](index.py) checks the relationships, counts and all twelve differences between two date fields. The [guide test](evidence.py) checks that the printed page agrees with the index and our [reading notes](guide.json). Neither verifies that every museum attribution is correct. The original photographs remain at the museum. See [the dated guide](https://guyentract.com/analytical-engine/evidence#dates).

## Why 515 and 516 both call for four

**Run `excess`.** Read [Sketch Book III, pp. 54–59 and 178–179, Drawing 50 and Notations 74–75](../selector/reading.md). We let the early selector compare just the leading pair. That gives 05 for 0515, 0516 and the fourth multiple of 129. [Try both](https://guyentract.com/analytical-engine/selector#lab). The subtraction that falls short raises the last wire. The model puts one divisor back and takes a step off the count. The other subtraction needs neither correction.

Counting by [intervals](../selector/correction.md) predicts 405 excessive trials for this divisor. With `--full`, the [wheel test](../selector/test_live.mjs) tries all 1,290 inputs at each of two angular increments, in different orders, against that prediction. The larger count of 398,835 excesses in 4,995,000 cases is arithmetic. It does not represent that many wheel runs. The comparison and backstep are discrete commands. The wheel contacts and the last wire travel are calculated.

## How two extra turns distinguish 873 from 875

**Run `turns`.** Open [F/075/1, view 2](https://collection.sciencemuseumgroup.org.uk/documents/aa110000609) and [F/075/2, view 2](https://collection.sciencemuseumgroup.org.uk/documents/aa110000610). The [transcription](../selector/notation-75/paper.json) is separate from the [moving parts](../selector/notation-75/head.mjs). Both starting numbers can be divided. Only 87309.343 produces the corrections at turns 26 and 35. After subtracting nine lots at turn 25 the deficit is 907. The alternative beginning 875 needs neither extra turn.

The [working](../selector/notation-75/README.md) preserves a contrary reading. A tiny pair at turn 29 looks like 06. The wheels give 36. Feed in 06 and it tries one lot instead of eight. [See the evidence in context](https://guyentract.com/analytical-engine/turns#clue). On the second sheet a misplaced last shift gives a plausible quotient and ten times the right remainder. [The tests](../selector/notation-75/test.mjs) deliberately try both errors. The order of operations still comes from software.

## How two orders of motion gave the same answer

**Run `barrels` and `turns`.** One small numerator on turn 18 changes the design. Both versions worked through all seven digits of the first quotient with identical subtraction traces. Only four steps down followed by one up agree with the fractions in the wheel columns and the instruction after the steps down in Notation 93. [Compare the first and corrected runs](https://guyentract.com/analytical-engine/turns#alignment). The new test reads each intermediate power separately. A short set of wheels tried on 515 divided by 29 leaves 17 over instead of 22. The quotient is still right. A further test exposed an error in the checker itself. With 129 divided by 100, the position of the final 29 depends on how many zeros we leave off the divisor in the table. Watch for 29 and 00, 2 and 90, or 0 and 29 on the two parts of the register. We had incorrectly required the second part to be empty in all three trials.

The [barrel reading](../verticals-1838/reading.md) preserves the crossed lines, a difference over which counter runs up, and what happens if a change of destination is counted as another turn. It predicts 39 and 31 surviving cycles. [The test](../verticals-1838/verify.mjs) supplies every pattern of sign changes in a limited range. Some of these are deliberately impossible in correct arithmetic. One-place division needs a connection we cannot clearly see.

## How to get three and keep the four

**Run `return`.** The [first reading](../quotient-1838/reading.md) compared a direct mesh with a lifting pinion before the trial. A fresh look changed a reference to Drawing 63 and then the separation between two outlines. A middle wheel and a neighbouring pinion bound on the first attempt. We kept the measured profile in the [comparison](../quotient-1838/breaks.mjs) and re-cut the trial teeth.

The [drive report](../quotient-1838/drive.md) follows the actual flank contacts. The signal from the top wire is read by software. Disconnect the fourth table wheel only during the correction. The quotient receives three as it should. Ask again for four and this time it gives three. Hence the test of all 361 ordered pairs of requests, with an additional full contact run in three arrangements under `--full`. The two worked divisions also run through this drive. No lead time for the control linkage or proof of a working physical assembly is claimed.

## Why one rising wire was not enough

**Run `choice`.** We wrote down a [first reading](../selector-1840/spring.md) of eleven spring views and a [first trial](../selector-1840/experiment.md) before returning to the later workings. Earlier catalogue work had already alerted us to a difficulty over the digit eight. The short version numbers there are working records in the research project. This public copy brings the stages together. The test was not blind. In A/082 and A/083 we matched the plan to the elevation. The two lifting projections can act through the split in a wire or bypass it. That predicts which plates begin to rise. It does not yet choose a unique multiple.

From the divisor and dividend, the [comparison](../selector-1840/review.md) reproduced the 56 places written into three July quotients, with several initial responses on 29 of them in this first experiment. We retain the unmatched extra mark beyond the third quotient. A shorter motion changes the intermediate responses even when the answer agrees. The first calculation uses a rule to interrupt a neighbour. The [later trial](../selector-1840/bank.md) supplies a pin and a moving arm. [Remove the pin on five](https://guyentract.com/analytical-engine/divide?case=13&place=2&fault=5#experiment) and both four and six get through. Removing a different part can leave just five. A tidy answer can be wrong.

## Why a correct identity can conceal an error

**Run `rules`.** Lay the [12 December comparison and the 16 December example](../selector-1840/limits.md) side by side. For the leading pair x on a negative balance, compare 100 − x with 99 − x. In [209 divided by 11](https://guyentract.com/analytical-engine/divide?case=209#experiment) the first interpretation can give 18 with 11 left. Multiplying back gives 209, yet the remainder still contains an entire divisor. The alternative gives 19 with zero left.

The [interval proof and enumeration](../selector-1840/domain.py) cover 999,899,100 signed input states for each interpretation over divisors 10 to 9,999. With the earlier comparison 975 divisors admit a bad state, 887 even from our aligned start. No such state was found with the later comparison. This says nothing about whether a particular cam can follow the rule. One mark still resists the reading. At 92204 the later calculation predicts 07 where we read 08. Two different signed endings give the same total. See [the retained routes](../selector-1840/routes.json).

## Why we left three constructions on view

**Run `cams`.** The [sheets and geometry](../selector-1840/bank.md) let us test very different means of moving the same wires. The compact model has a steep rise. Twice the turn requires a different drive and a new profile. Separate wires require more levels, a wider frame and smaller guides. The peak pressure angles in these three trials are 61.3°, 43.1° and 36.7°. We cannot infer a best historical design just by counting right answers.

The [bank tests](../selector-1840/bank_audit.py) compare 111,564 combinations of table, sign and leading figures across the three layouts and a change of indexing. Equal poses reuse their contact solve. The [display test](../selector-1840/test_display.mjs) measures the actual 3D meshes, including 11,200 roller contacts. [Try the alternatives](https://guyentract.com/analytical-engine/divide#cutaway). The [section](../selector-1840/visitor.md) omits much of the surrounding mill. Software supplies shaft positions, sign, shifts and signed arithmetic. We have no demonstration of force, wear or reliable running in metal.

## What could change our minds

A clearer view of a disputed figure, a different placement that removes a collision, or a mechanism which makes the next move at the wrong time all deserve a fresh entry. Preserve the earlier reading, give the sheet and view, state what each alternative predicts, show the first step at which they differ and include a test that would catch the wrong choice. A successful quotient alone settles very little.
