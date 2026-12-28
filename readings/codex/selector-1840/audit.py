"""Reproduce the spring experiment, including deliberate failures."""
from __future__ import annotations

import argparse
from dataclasses import replace
from itertools import product
import json
from math import degrees, dist

from contact import (HERE, KEYS, LINES, NOMINAL, REST, STROKE, Interference,
                     Stops, bank, raised, reconstruct, station)
from superpose import train
from sweep import guides, closest_pin

STATES = tuple(Stops(a, b) for a, b in product((-1, 0, 1), (-1, 0)))
REFERENCE = HERE / "results.json"


def pose(k, stops):
    return (stops, REST) if k == "N" else (REST, stops)


def command(k, height=STROKE):
    return (height, 0) if k == "N" else (0, height)


def row(k, s):
    model = station(*pose(k, s))
    sol = model.solve(*command(k))
    unit, ten = "unit"+k, "ten"+k
    return dict(stops=list(s), centres={p: list(model.centres[p]) for p in (unit, ten)},
                lift={p: sol.travel[p] for p in (unit, ten, "plate", "w")},
                route=sol.witness["w"],
                overlap=dist(model.centres[unit], model.centres[ten]) < 2*NOMINAL.radius,
                without={part: station(*pose(k, s), remove=(part+k,)).solve(*command(k)).output
                         for part in ("high", "low")})


def combined(c=NOMINAL, lines=LINES):
    valid, jams = 0, []
    smallest_gap, least_bearing, side = 1e5, 1, 1e5
    results = []
    for a, b in product(STATES, repeat=2):
        try:
            model = station(a, b, lines=lines, c=c)
            active = [model.solve(*h) for h in ((30, 0), (0, 30), (30, 30))]
        except Interference as err:
            jams.append([a, b, str(err)])
            continue
        valid += 1
        smallest_gap = min(smallest_gap, *(m[2] for m in model.misses))
        least_bearing = min(least_bearing, *(e.area for e in model.edges))
        side = min(side, *(m[2] for m in model.sides))
        results.append([s.output for s in active])
    return dict(held_pairs=valid, rejected=jams, nearest_miss=smallest_gap,
                smallest_side_gap=side, least_face_fraction=least_bearing,
                outputs=[sum(t[i] > 0 for t in results) for i in range(3)])


def count_banks(table):
    # Independent choices only. This does not assign physical probabilities.
    success = sum(r["lift"]["w"] > 0 for r in table)
    fail = len(table) - success
    coeff = [1]
    for _ in range(9):
        nxt = [0]*(len(coeff)+1)
        for i, x in enumerate(coeff):
            nxt[i] += x*fail
            nxt[i+1] += x*success
        coeff = nxt
    return coeff


def blocked_examples():
    faults = {}
    for key in KEYS:
        for name, setup in [
            ("opposite_unit", lambda: station(*pose(key, Stops(0, 1))).solve(*command(key))),
            ("overtravel", lambda: station(*pose(key, Stops(0, 0))).solve(*command(key, 40))),
        ]:
            try:
                setup()
            except Interference as err:
                faults[key+"_"+name] = str(err)
            else:
                faults[key+"_"+name] = "no obstruction"
    return faults


def nine_examples(key):
    # Numbers indicate physical places, not decoded digits. No preferential
    # resolution of a tie, no use of a quotient or desired product.
    examples = {}
    for name, changes in (("silent", {}), ("through", {4: (0, 0)}),
                          ("direct", {4: (1, -1)}),
                          ("both", {4: (0, 0), 9: (1, -1)}),
                          ("all", {k: (1, 0) for k in range(1, 10)})):
        settings = [pose(key, Stops(*changes.get(k, REST))) for k in range(1, 10)]
        outcomes = bank(settings, *command(key))
        examples[name] = dict(raised=raised(outcomes), lift=[x.output for x in outcomes])
    return examples


def run():
    lanes = {}
    for k, line in LINES.items():
        table = [row(k, state) for state in STATES]
        lanes[k] = dict(
            angle_deg=[degrees(line.ten.step), degrees(line.unit.step)],
            errors={label: [dist(arm.at(i), t) for i, t in enumerate(arm.target, -1)]
                    for label, arm in (("ten", line.ten), ("unit", line.unit))},
            closest_high_stud=closest_pin(line.unit, -1, 0, line.high),
            truth=table, nine_places=nine_examples(k), by_number_raised=count_banks(table))
    alternatives = {k: reconstruct(k, other_unit=True) for k in KEYS}
    clearances = {}
    for rad in (9.5, 10, 10.4, 10.5, 10.75):
        c = replace(NOMINAL, guide_radius=rad)
        clearances[str(rad)] = combined(c)
    pitch = {}
    for i, j in product((-1, 0, 1), repeat=2):
        test = train(i, j)
        pitch[f"{i},{j}"] = {k: str(test[k]) for k in ("carrier", "number", "complement")}
    return dict(lanes=lanes, combined=combined(), alternate_unit=combined(lines=alternatives),
                sweep=guides(), contact_controls=blocked_examples(),
                guide_trials=clearances, gear_trials=pitch)


def tidy(x):
    if isinstance(x, (tuple, list)):
        return [tidy(i) for i in x]
    if isinstance(x, dict):
        return {k: tidy(v) for k, v in x.items()}
    return round(x, 6) if isinstance(x, float) else x


if __name__ == "__main__":
    cli = argparse.ArgumentParser(description=__doc__)
    action = cli.add_mutually_exclusive_group()
    action.add_argument("--check", action="store_true")
    action.add_argument("--write", action="store_true")
    args = cli.parse_args()
    data = tidy(run())
    if args.check:
        if data != json.loads(REFERENCE.read_text(encoding="utf-8")):
            raise SystemExit("Results differ. Run without --check and inspect.")
        print("All spring trial records agree.")
    elif args.write:
        REFERENCE.write_text(json.dumps(data, ensure_ascii=False, indent=2, allow_nan=False)
                             + "\n", encoding="utf-8", newline="\n")
    else:
        for k, line in data["lanes"].items():
            for record in line["truth"]:
                print(k, record["stops"], record["lift"], record["route"])
            print(k, line["by_number_raised"])
        print(data["combined"])
        print(data["sweep"])
        print(data["contact_controls"])
