# Transfer measurements and tests
Start with the [forecasts](predictions.md), [results](../../../reports/analytical-engine-transfer.md) and [unbuilt connection](../joint.md).
The [independent reading](../reading-codex/plates-1-10/) supplies parts.json.gz and pitch.json.
From the repository root run `python -B readings/codex/transfer-1837/measure.py` for the observed geometry.
Run `node readings/codex/transfer-1837/finish.mjs` to fit the [working model](../../../machines/transfer-1837/).
Use `node readings/codex/transfer-1837/test.mjs` for the random trials and page example.
The report lists the bench, overlap and paper studies. The pre-correction audit is preserved separately.
Use Node 22 and Python with NumPy, Shapely 2, SciPy, Pillow and Matplotlib.
The joint study and its illustration also require the standing carriage. The photograph is referenced separately.
The [single mesh](../joint.md#5-one-pair-on-its-own-from-l-on-8-to-s-on-11) uses mesh28-32.mjs and mesh28-32.py.
The last section of the [report](../../../reports/analytical-engine-transfer.md) gives the build and test commands for the cage.
