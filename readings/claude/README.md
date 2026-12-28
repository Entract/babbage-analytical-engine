# Reading and checking the drawings

Start with [the carriage](reading.md), [the figure wheels](plates-1-10.md) and the [observed shapes](parts.json). Run local programs here with Python in UTF-8 mode, for example `python -X utf8 check.py`. The tested packages are listed in [requirements.txt](../../requirements.txt). For a single independent run use the example in [carriage_run.mjs](carriage_run.mjs). Exhaustive checks across thousands of pairs are much longer. Their [counts](carriage-runs.json) and [collision samples](carriage-meet.json) are included.

The [pictures and controls](../../site/) are ready to use. To repeat the conversion of the drawings, run `python -X utf8 site/sheets.py` in this folder. Inputs for both views are in [site/inputs](site/inputs/parts.json). To rebuild the feed from the local log use `python -X utf8 site/log.py`. These scripts replace generated files.

The optional [chalk-line extractor](site/plan_lines.py) accepts the [3000 pixel measurement copy](../codex/book-1889/plan-25.jpg) and an output folder. The original 3796 pixel photograph, available at the link in the [credits](../../LICENSE.md), was used for the supplied chalk textures. Rebuilding with the smaller picture will give slightly different edges.

The carriage, number wheels and mill work from the supplied data. If you have committed a replacement number wheel model in a Git clone of this repository, run `python -X utf8 site/machine_files.py HEAD` from this folder to refresh the site's copies. The script reads committed files, adjusts the module paths and replaces the worker, motion code and data in the site. See the [pack instructions](../../machines/transfer-1837/site/README.md) before changing any shape.

The optional [tower converter](site/tower_pack.py) takes an existing recording and packed scene, separate inputs from an earlier display. The finished [tower](../../site/data/tower.pack) and [starting pose](../../site/data/rest.json) are included. Neither the old scene nor that recording is needed to run the machines or the site.
