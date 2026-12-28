# The Analytical Engine

[![A brass tower of toothed wheels stands on Babbage’s plan of 1840, drawn in chalk on a slate floor](site/pictures/share.jpg)](https://guyentract.com/analytical-engine/)

Charles Babbage designed a calculating machine with a store for numbers and a mill to work on them. Punched cards would direct its operations. The number wheels and the carriage can be tried separately and together. Most of the engine remains on paper.

**[Explore the Analytical Engine](https://guyentract.com/analytical-engine/)** or use these files to try both machines offline.

- The site has thirteen pages. Start with [the changing designs](site/designs.html) or search [the Babbage catalogue](site/archive.html). The [indexing script](readings/codex/public-archive/README.md) explains how to reproduce it.
- Visit [the story](site/index.html), [the drawings](site/drawings.html), [the carriage](site/machine.html), [the number wheels](site/wheels.html), [multiplying](site/multiply.html), [the work log](site/work.html) and [notes](site/notes.html).
- [Find a missing drawing](site/evidence.html), [try a subtraction selected by its leading figures](site/selector.html), [step through Notation 75](site/turns.html) or [try three constructions of the selector](site/divide.html).
- [Check our decisions](readings/codex/public-archive/decisions.md). Follow each question from the papers to the tests, including wrong turns and open disagreements. [Run the trials](readings/codex/public-archive/repeat.py) and keep a report.
- [Machines](machines/README.md) contains the programs that move the parts and find what touches what.
- [Claude](readings/claude/README.md) and [Astra](readings/codex/README.md) describe what each read from the plates.
- The reports cover the [carriage](reports/analytical-engine-carriage.md), [number wheels and mill](reports/analytical-engine-transfer.md) and [written programs](reports/analytical-engine-programs.md).
- The [table of multiples](machines/table-1837/README.md) also powers the [wheel trial](readings/codex/selector/correction.md). The [first division](machines/division-1837/README.md) counted repeated subtractions. Compare the [handwritten cases](readings/codex/selector/notation-75/README.md) with the [signed method](readings/codex/selector-1840/limits.md). The [work log](https://guyentract.com/analytical-engine/work) describes what each experiment leaves open.

## Try it locally

Run this command from the top of the folder. Python 3 serves the site on this computer only.

```sh
python site/serve.py 8172
```

Open [the local site](http://127.0.0.1:8172/) in a browser with WebGL 2. The models and their starting positions are included. Stop the server with Ctrl+C when finished.

1. In [the carriage](http://127.0.0.1:8172/machine.html), enter 99999, select **Add**, enter 1 and choose **Work it out**. The bottom wheel turns first. Watch the higher wheels move together to make 100000.
2. On [the number wheels](http://127.0.0.1:8172/wheels.html), try **Hand it on** with the starting settings. The lowest set gives up 08473 and the top set receives 84730. Try **Hand 8473 to 1528** for a different result. You get 09991 because these wheels add each place separately, without carrying. This page shows the number wheels on their own.
3. In [the mill](http://127.0.0.1:8172/multiply.html#473x23), press **Multiply**. The fifth pass leaves 10,879 on the carriage and 473 on the second set of wheels.
4. On [the earlier selector](http://127.0.0.1:8172/selector.html#lab), enter 500. The selector tries 516. The wheels find the excess and restore one divisor. Compare 516.
5. On [the later selector](http://127.0.0.1:8172/divide.html), inspect the four initial lifts. Remove a pin and see which drives remain. Enter 209 divided by 11 and compare the two rules.
6. Compare [the first and corrected openings](http://127.0.0.1:8172/turns.html#alignment). Look at turns 18 and 22. Check [the barrel instructions](readings/codex/verticals-1838/reading.md) and [the reversible drive](readings/codex/quotient-1838/drive.md).

## Check the machines and experiments

To replay the division investigations from one command, run `python -B readings/codex/public-archive/repeat.py`. Add `--full --json` for both traversals of the 1,290 inputs, finer movement and a check of the complete gears. Keep the report with the revision you tested. See the [evidence and predictions](readings/codex/public-archive/decisions.md).

These commands use Node.js 22.15 or later and need no package installation. The first two check the 1836 carriage. The next two run the framed number wheels and compare the display worker with the contact calculations. Some tests refresh local result files.

```sh
node readings/codex/carriage-1836/test.mjs zero plain borrow through
node readings/claude/carriage_run.mjs read readings/claude/model.json "099999+1,100000-1"
node readings/codex/transfer-1837/test.mjs framed batch chain page
node machines/transfer-1837/site/test.mjs
node readings/codex/one-s/motion.mjs
node readings/codex/one-s/damage.mjs
node readings/codex/table/test.mjs
node readings/codex/division/test.mjs examples
node readings/codex/selector/test_lesson.mjs
node readings/codex/selector/test_live.mjs
node readings/codex/selector/notation-75/record.mjs
node readings/codex/selector/notation-75/test.mjs
node readings/codex/verticals-1838/verify.mjs
node readings/codex/quotient-1838/worksheets.mjs --damage
node readings/codex/selector-1840/test_demo.mjs
node readings/codex/selector-1840/test_display.mjs
```

For a quick check run the second command (expect 100000 and 099999) and use only `framed page` on the third. For all carriage tests omit the arguments after `test.mjs` on the first line. The long sequence can take more than ten minutes. The [display guide](machines/transfer-1837/site/README.md) explains how to check the light, cut sections and rebuild the pack. To redraw the cage, install the [tested packages](requirements.txt) in a Python environment and run the following. Tested with Python 3.14.2 and Node.js 22.22.0.

```sh
python -m pip install -r requirements.txt
python -B readings/codex/transfer-1837/cage-figures.py
```

The 1840 [workbench](readings/codex/selector-1840/bank.md) tests contact between each roller and its cam, the wires and the interruption between neighbours. Use a recent Python 3 and the packages above. The photographs are optional and have separate rights. The fitted measurements, source references, results and independent trials are included.

```sh
python -B readings/codex/public-archive/index.py site/data/catalogue.json
python -B readings/codex/public-archive/evidence.py site
python -B readings/codex/selector/lesson.py
cd readings/codex/selector-1840
python -B -m unittest -q
python -B bank_audit.py --check
python -B demo_pack.py --check
```

## Where the drawings end

The [1889 illustrations](readings/codex/book-1889/README.md) and [other sources](reports/analytical-engine-sources.md) give the outlines. No person on this project has checked the shapes against the originals in the museum. Compare [Claude’s reading](readings/claude/reading.md) with [Astra’s](readings/codex/reading-codex/README.md) and see the [carriage](reports/analytical-engine-carriage.md) and [transfer tests](reports/analytical-engine-transfer.md). The large tracing for Plates 1 to 10 is [losslessly compressed](readings/codex/reading-codex/plates-1-10/parts.json.gz). The Python readers open it directly.

The site and tests work offline. Optional archival tools have separate inputs. Extracting the plates again takes PyMuPDF 1.26.7 and the two referenced PDFs. The comparison of earlier readings needs the original revision, and the tower converter expects a source recording. The results are included. See [technical notes](readings/claude/README.md).

The [programs](machines/README.md) drive shafts and calculate contacts. The tests check the results separately. Clearances, supports, timing, spring and weight rules are interpretations. The catch still interferes. Friction and wear are outside the model. A/041 and A/046 show the joint. The [working mill](machines/mill-1837/README.md) uses 32 teeth on both long pinions and the smaller number wheels of A/048. The relative positions and the order program are our choices. The three division tests differ. In the first, software counts repeated subtractions. The 1837–38 trial compares the leading figures in discrete steps and subtracts on wheels. We tested the quotient both with a discrete count and with a returning train of gears. The barrels have a separate logical interpretation. In the 1840 trial a model of cams and wires chooses the multiple. Here software turns the shafts, reads the sign and handles signed arithmetic. These are separate working parts of an unfinished machine. The card reader and the mechanical controls remain to be built. The [earlier experiment](machines/web/README.md) uses invented shapes.

**Guy Entract directs the project.** He began the reconstruction of [Difference Engine No. 2](https://guyentract.com/babbage/) as a personal benchmark for AI. With the Analytical Engine we’re asking whether testing [different readings of Babbage’s designs](site/designs.html) can help us discover something new about how the machine was intended to work.

Claude Opus 5.6 at max effort read the drawings, built the carriage model and original site and checked the motions. Astra 6.3 in Codex at xhigh effort independently read the plates and wrote the contact programs, transfer model, frame and tests. OpenAI Codex also prepared the archive guide and the selector experiments. See [who does what](site/notes.html#who).

[ArnoldReinhold’s Plan 25 photograph](https://commons.wikimedia.org/wiki/File:Babbage_Analytical_Engine_Plan_1840_CHM.agr.jpg) at the Computer History Museum is included at 3000 × 2021 because the measurements use those pixels. The site also uses straightened, resized and recoloured versions. [CC BY 4.0](LICENSES/CC-BY-4.0.txt). See [licences and credits](LICENSE.md) for all terms.
