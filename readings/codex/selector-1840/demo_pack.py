"""Export bench dimensions and arithmetic examples, with no private images."""
from __future__ import annotations

import argparse
from dataclasses import asdict
import json
from pathlib import Path

import cams
from bench import COMPACT, DOUBLE, SEPARATE
from contact import HERE, LINES, NOMINAL, STROKE
from frame import BENDS, ELBOW, LOCKS
from intercept import TRIAL
from replay import CASES
from sheets import DATA

SITE = HERE.parents[2]/"site"


def coordinates(value):
    if isinstance(value, complex):
        return [value.real,value.imag]
    raise TypeError("expect a point")


def measurements():
    return dict(
        rods={k:dict(**{arm:{name:v for name,v in asdict(getattr(line,arm)).items()
                              if name != 'target'} for arm in ('unit', 'ten')},
                     low=line.low, high=line.high, axis=line.axis)
              for k,line in LINES.items()},
        bearings={k:asdict(cams.bearing(k)) for k in (*BENDS,'NB','CB')},
        bends=BENDS, elbows=ELBOW, locks=LOCKS,
        links=asdict(TRIAL), gaps=asdict(NOMINAL), stroke=STROKE,
        tool=dict(pitch=cams.PITCH, dwell=cams.DWELL, cuts=cams.CUTS,
                  radius=cams.RADIUS, small=cams.COMPACT_RADIUS),
        layouts={'split':asdict(SEPARATE),'compact':asdict(COMPACT),'twice':asdict(DOUBLE)})


def documents():
    # Keep outputs in a separate object. They enter only the margin of the
    # completed calculation. No JPEG, transcription of prose or research path.
    trials = {}
    for case in CASES['july']:
        trials[case['day'][-2:]] = dict(
            d=case['divisor'], v=case['dividend'],
            reference=case['source'], view=case['view'], source=case['record'],
            print=[x.split()[-1] for x in case['rows']],
            beyond=case['beyond'].split()[-1])
    dec = DATA['dec16']
    trials['dec'] = dict(d=DATA['divisor'], v=DATA['dividend'],
                         reference=dec['source'], view=dec['view'],
                         source="https://collection.sciencemuseumgroup.org.uk/documents/"+dec['record'],
                         print=[x.split()[-1] for x in dec['rows']],
                         digits=[x.split()[1] for x in dec['rows']])
    turns = [line.split()[:4] for line in DATA['sep26']['turns']]
    return dict(sheets=trials, timing=turns)


def render():
    def block(name,data):
        value = json.dumps(data, ensure_ascii=False, default=coordinates, indent=2)
        return 'export const '+name+' = '+value+';\n'
    return ('// Generated with demo_pack.py. All lengths are drawing coordinates.\n'+
            block('dimensions',measurements())+'\n'+block('evidence',documents()))


if __name__ == '__main__':
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument('--dir', type=Path, default=SITE)
    cli.add_argument('--check', action='store_true')
    args = cli.parse_args()
    path = args.dir/'js'/'lifter-data.js'
    data = render()
    if args.check:
        if path.read_text(encoding="utf-8") != data:
            raise SystemExit("Bench or worksheet changed. Check the visitor copy.")
    else:
        path.parent.mkdir(parents=True,exist_ok=True)
        path.write_text(data,encoding="utf-8",newline="\n")
    print('Bench dimensions and four workings verified.' if args.check else path)
