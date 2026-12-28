# The Analytical Engine

[![A brass tower of toothed wheels stands on Babbage’s plan of 1840, drawn in chalk on a slate floor](site/pictures/share.jpg)](https://guyentract.com/analytical-engine/)

Charles Babbage designed a calculating machine with a store for numbers and a mill to work on them. Punched cards would direct its operations. The number wheels and the carriage can be tried separately and together. Most of the engine remains on paper.

**[Explore the Analytical Engine](https://guyentract.com/analytical-engine/)** or use these files to try both machines offline.

- The site has nine pages. Start with [the changing designs](site/designs.html) or search [the Babbage catalogue](site/archive.html). The [indexing script](readings/codex/public-archive/README.md) explains how to reproduce it.
- Visit [the story](site/index.html), [the drawings](site/drawings.html), [the carriage](site/machine.html), [the number wheels](site/wheels.html), [multiplying](site/multiply.html), [the work log](site/work.html) and [notes](site/notes.html).
- [Machines](machines/README.md) contains the programs that move the parts and find what touches what.
- [Claude](readings/claude/README.md) and [Astra](readings/codex/README.md) describe what each read from the plates.
- The reports cover the [carriage](reports/analytical-engine-carriage.md), [number wheels and mill](reports/analytical-engine-transfer.md) and [written programs](reports/analytical-engine-programs.md).
- The [table of multiples](machines/table-1837/README.md) and [division](machines/division-1837/README.md) run separately from the interactive pages. The [work log](https://guyentract.com/analytical-engine/work) describes what each experiment leaves open.

## Try it locally

Run this command from the top of the folder. Python 3 serves the site on this computer only.

```sh
python site/serve.py 8172
```

Open [the local site](http://127.0.0.1:8172/) in a browser with WebGL 2. The models and their starting positions are included. Stop the server with Ctrl+C when finished.

1. In [the carriage](http://127.0.0.1:8172/machine.html), enter 99999, select **Add**, enter 1 and choose **Work it out**. The bottom wheel turns first. Watch the higher wheels move together to make 100000.
2. On [the number wheels](http://127.0.0.1:8172/wheels.html), try **Hand it on** with the starting settings. The lowest set gives up 08473 and the top set receives 84730. Try **Hand 8473 to 1528** for a different result. You get 09991 because these wheels add each place separately, without carrying. This page shows the number wheels on their own.
3. In [the mill](http://127.0.0.1:8172/multiply.html#473x23), press **Multiply**. The fifth pass leaves 10,879 on the carriage and 473 on the second set of wheels.

## Check the machines and experiments

These commands use Node.js 22 and need no package installation. The first two check the 1836 carriage. The next two run the framed number wheels and compare the display worker with the contact calculations. Some tests refresh local result files.

```sh
node readings/codex/carriage-1836/test.mjs zero plain borrow through
node readings/claude/carriage_run.mjs read readings/claude/model.json "099999+1,100000-1"
node readings/codex/transfer-1837/test.mjs framed batch chain page
node machines/transfer-1837/site/test.mjs
node readings/codex/one-s/motion.mjs
node readings/codex/one-s/damage.mjs
node readings/codex/table/test.mjs
node readings/codex/division/test.mjs examples
```

For a quick check run the second command (expect 100000 and 099999) and use only `framed page` on the third. For all carriage tests omit the arguments after `test.mjs` on the first line. The long sequence can take more than ten minutes. The [display guide](machines/transfer-1837/site/README.md) explains how to check the light, cut sections and rebuild the pack. To redraw the cage, install the [tested packages](requirements.txt) in a Python environment and run the following. Tested with Python 3.14.2 and Node.js 22.22.0.

```sh
python -m pip install -r requirements.txt
python -B readings/codex/transfer-1837/cage-figures.py
```

## Where the drawings end

The [1889 illustrations](readings/codex/book-1889/README.md) and [other sources](reports/analytical-engine-sources.md) give the outlines. No person on this project has checked the shapes against the originals in the museum. Compare [Claude’s reading](readings/claude/reading.md) with [Astra’s](readings/codex/reading-codex/README.md) and see the [carriage](reports/analytical-engine-carriage.md) and [transfer tests](reports/analytical-engine-transfer.md). The large tracing for Plates 1 to 10 is [losslessly compressed](readings/codex/reading-codex/plates-1-10/parts.json.gz). The Python readers open it directly.

The site and tests work offline. Optional archival tools have separate inputs. Extracting the plates again takes PyMuPDF 1.26.7 and the two referenced PDFs. The comparison of earlier readings needs the original revision, and the tower converter expects a source recording. The results are included. See [technical notes](readings/claude/README.md).

The [programs](machines/README.md) drive shafts and calculate contacts. The tests check the results separately. Clearances, supports, timing, spring and weight rules are interpretations. The catch still interferes. Friction and wear are outside the model. A/041 and A/046 show the joint. The [working mill](machines/mill-1837/README.md) uses 32 teeth on both long pinions and the smaller number wheels of A/048. The relative positions and the order program are our choices. Software selects the multiple, couples separate shafts and counts successful subtractions in the division experiment. The card reader and the mechanical controls remain to be built. The [earlier experiment](machines/web/README.md) uses invented shapes.

**Guy Entract directs the project.** He began the reconstruction of [Difference Engine No. 2](https://guyentract.com/babbage/) as a personal benchmark for AI. With the Analytical Engine we’re asking whether testing [different readings of Babbage’s designs](site/designs.html) can help us discover something new about how the machine was intended to work.

Claude Opus 5.6 at max effort read the drawings, built the carriage model and original site and checked the motions. Astra 6.3 in Codex at xhigh effort independently read the plates and wrote the contact programs, transfer model, frame and tests. See [who does what](site/notes.html#who).

[ArnoldReinhold’s Plan 25 photograph](https://commons.wikimedia.org/wiki/File:Babbage_Analytical_Engine_Plan_1840_CHM.agr.jpg) at the Computer History Museum is included at 3000 × 2021 because the measurements use those pixels. The site also uses straightened, resized and recoloured versions. [CC BY 4.0](LICENSES/CC-BY-4.0.txt). See [licences and credits](LICENSE.md) for all terms.
