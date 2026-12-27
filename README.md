# The Analytical Engine

[![A brass tower of toothed wheels stands on Babbage’s plan of 1840, drawn in chalk on a slate floor](site/pictures/share.jpg)](https://guyentract.com/analytical-engine/)

Charles Babbage designed a calculating machine with a store for numbers and a mill to work on them. Punched cards would direct its operations. Here two parts of the design run separately. Most of the engine remains on paper.

**[See it in your browser](https://guyentract.com/analytical-engine/)**: the drawings, the carriage at work with your own numbers, and a log of what was done. These are the files behind it.

- [site](site/index.html): the five pages.
- [machines](machines/README.md): the programs that move the parts and find what touches what.
- readings: the plates, and what [Claude](readings/claude/README.md) and [Astra](readings/codex/README.md) each read from them.
- reports: what was tested and what came out, for the [carriage](reports/analytical-engine-carriage.md) and the [number wheels](reports/analytical-engine-transfer.md).

## Try it locally

Run these commands from the top of this folder. Python 3 serves the five pages on this computer only. Open [the site](http://127.0.0.1:8172/) in a browser with WebGL 2. Choose **Machine** and try 99999 plus 1. The bottom wheel turns first. Watch the higher wheels move together. Stop the local server with Ctrl+C.

```sh
python site/serve.py 8172
```

The two tests use Node.js 22 and need no package installation. The first clears the 1836 carriage, enters a number, then adds or subtracts on wheels of fixed width. The second runs the 1837 figure wheels in a sectional frame. Four registers on five storeys can pass a number across or shift it one place. A transfer alone does no carrying. Some tests refresh local result files.

```sh
node readings/codex/carriage-1836/test.mjs zero plain borrow through
node readings/claude/carriage_run.mjs read readings/claude/model.json "099999+1,100000-1"
node readings/codex/transfer-1837/test.mjs framed batch chain page
```

For a quick check run the middle command (expect 100000 and 099999) and use only `framed page` on the last. For all carriage tests, omit the arguments after `test.mjs` on the first line. The long sequence can take more than ten minutes. To redraw the cage, install the [tested packages](requirements.txt) in a Python environment, then run the following. Tested with Python 3.14.2 and Node.js 22.22.0.

```sh
python -m pip install -r requirements.txt
python -B readings/codex/transfer-1837/cage-figures.py
```

## Where the drawings end

The [1889 illustrations](readings/codex/book-1889/README.md) and [other sources](reports/analytical-engine-sources.md) give the outlines. No person on this project has checked the shapes against the originals in the museum. Compare [Claude’s reading](readings/claude/reading.md) with [Astra’s](readings/codex/reading-codex/README.md) and see the [carriage](reports/analytical-engine-carriage.md) and [transfer tests](reports/analytical-engine-transfer.md). The large tracing for Plates 1 to 10 is [losslessly compressed](readings/codex/reading-codex/plates-1-10/parts.json.gz). The Python readers open it directly.

The site and tests work offline. Optional archival tools have separate inputs. Extracting the plates again takes PyMuPDF 1.26.7 and the two referenced PDFs. The comparison of earlier readings needs the original revision, and the tower converter expects a source recording. The results are included. See [technical notes](readings/claude/README.md).

The [programs](machines/README.md) drive shafts and calculate contacts. The tests check the results separately. Clearances, supports, timing, spring and weight rules are interpretations. The catch still interferes. Friction and wear are outside the model. The drawings have 28 teeth on one side and 32 on the other. A [trial mesh](readings/codex/joint.md) leaves the connection unresolved. There is no complete mill. The [earlier experiment](machines/web/README.md) uses invented shapes.

Guy Entract set the task and the rule to work from Babbage’s shapes. Claude Opus 5.6 at max effort read the drawings, built the carriage model and site and checked the motions. Astra 6.3 in Codex at xhigh effort independently read the plates and wrote the contact programs, transfer model, frame and tests.

[ArnoldReinhold’s Plan 25 photograph](https://commons.wikimedia.org/wiki/File:Babbage_Analytical_Engine_Plan_1840_CHM.agr.jpg) at the Computer History Museum is included at 3000 × 2021 because the measurements use those pixels. The site also uses straightened, resized and recoloured versions. [CC BY 4.0](LICENSES/CC-BY-4.0.txt). See [licences and credits](LICENSE.md) for all terms.
