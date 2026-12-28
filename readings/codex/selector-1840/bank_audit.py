"""Run geometric, coverage and manuscript checks. No external files required."""
from __future__ import annotations

import argparse
from collections import Counter
from dataclasses import replace
from fractions import Fraction
from itertools import product
import json
from math import atan, degrees, floor

import cams
from bench import (Bank, COMPACT, DOUBLE, ORIGINAL_SIZE, SEPARATE, Rig, align, alternating,
                   assemble, mounts, stroke)
from contact import HERE, Interference, STROKE
from frame import BENDS, LOCKS, gaps, rack, web_bound
from intercept import TRIAL, available, engage, escape, signal, transmit
from replay import CASES, Motion, compare, steps
from sheets import DATA


def f(v):
    return round(v, 6)


def refused(action):
    try:
        action()
    except Interference as exc:
        return str(exc)
    raise AssertionError("alteration was accepted")


def profiles(samples=64, gain=1):
    """The cut profiles are read back by contact, including between marks."""
    evidence = {}
    keys = ('NB', 'CB', 'NW', 'CW', 'ND', 'CD', 'NU', 'CU')
    for key in keys if gain == 1 else ('NB','CB','NU','CU'):
        stat = []
        for n in range(1, 11 if key.endswith('U') else 2):
            p = cams.cut(key, n, gain=gain)
            target = cams.pattern(key, n)
            error = pressure = gap = at_stops = 0.
            for i in range(10*samples):
                # Include every exact mark and offset the other readings
                # from the cut vertices to detect faceting.
                t = (i if i % samples == 0 else i+.375)/samples
                obs = p.at(t)
                expect = p.b.number(cams.law(target, t)[0])
                error = max(abs(obs.position-expect), error)
                if i % samples == 0:
                    at_stops = max(at_stops, abs(obs.position-expect))
                gap = max(gap, abs(p.gap(obs.roller, t)))
                pressure = max(pressure, obs.pressure)
            stat.append(dict(rmin=f(min(map(abs, p.v))), rmax=f(max(map(abs, p.v))),
                             length=n, radius=p.r, error=f(error),
                             pressure=f(pressure), stops=at_stops, gap=gap))
        if max(z['gap'] for z in stat) > 1e-8 or max(z['stops'] for z in stat) > 1e-8:
            raise AssertionError("roller at a mark or lost contact")
        record = evidence[key] = dict(tools=len(stat), sampled=len(stat)*10*samples,
            radius=stat[0]['radius'], maxPressure=max(z['pressure'] for z in stat),
            maxPositionError=max(z['error'] for z in stat),
            rmin=min(z['rmin'] for z in stat), rmax=max(z['rmax'] for z in stat))
        if key.endswith('B') and gain == 1:
            record['largeRoller'] = refused(lambda: cams.cut(key, radius=2.))
    return evidence


def construction():
    result = {}
    for key, layout in [('large', ORIGINAL_SIZE), ('compact', COMPACT),
                        ('separate', SEPARATE), ('originalPosts', replace(SEPARATE, post_shift=0))]:
        gap, a, b, u, v = gaps(layout)[0]
        result[key] = dict(gap=f(gap), a=a, b=b, at=[f(u), f(v)])
    web = {}
    for key in BENDS:
        delta, name, s, j = web_bound(key)[0]
        (rack_gap, obj), mount = rack(key)
        web[key] = dict(web=f(delta), near=name, at=f(s), segment=j,
                        rackAngle=LOCKS[key], rack=f(rack_gap),
                        closest=obj, attachment=f(mount))
    result['limbs'] = web
    result['shaftChange'] = [[span, f(web_bound('CD',replace(SEPARATE,post_shift=span))[0][0])]
                             for span in (0, 16, 24, 32, 39, 40, 44)]
    result['interruption'] = dict(
        withdrawalStarts=f(escape_start()), clear=f(escape()),
        clearPlusOne=f(escape(extra=1)), fullyOut=TRIAL.stop,
        lowerMayLead=f(TRIAL.gap-escape()-.5),
        motion=f(signal(26., 26.).degrees), gap=f(signal(26., 26.).miss),
        pressure=f(degrees(atan((TRIAL.travel+TRIAL.slack)/(TRIAL.stop-TRIAL.start)))),
        slotRelief=f(TRIAL.rear-(TRIAL.rear**2-TRIAL.travel**2)**.5),
        w=[signal(z, 0).w for z in (25.5, 26)],
        toothOverlap=[signal(z, 0).drive.overlap for z in (25.5, 26)])
    return result


def escape_start():
    from intercept import first_at
    return first_at(1e-8)


def groups(tag, value, side, retreat):
    """Independent statement of the short-wire hypothesis for testing."""
    minus = int(side == 'C' and not retreat)
    return tag <= value and (value-minus)//10 - (tag-minus)//10 in (0, 1)


def legal_tables():
    """Distinct tables of floor(i*d/H), retaining every possible end pair.

    Cut 1 <= d/H < 10 where any of 1..10 times the ratio is an integer.
    The tenth boundary controls the largest permitted comparison. Exact
    left endpoints can only *reduce* the permitted range at that pair.
    """
    boundaries = sorted({Fraction(j, k) for k in range(1, 11) for j in range(k, 10*k+1)})
    tables = {}
    for u, v in zip(boundaries, boundaries[1:]):
        r = (u+v)/2
        tags = tuple(floor(j*r) for j in range(1, 10))
        if tags != tuple(floor(j*u) for j in range(1, 10)):
            raise AssertionError("missing change of table")
        tables[tags] = max(tables.get(tags, 0), floor(10*r))
    return tables


def coverage(layout):
    """Exercise all distinct setups at all in-range signed pairs.

    Station solves are reused for identical fittings. Each complete bank
    still connects the plates and tests every output from the actual rise.
    """
    tables = legal_tables()
    masks = Counter()
    readouts = Counter()
    counts = Counter()
    for x in range(100):
        h, l = -(x//10), -(x % 10)
        C = 'C' if x >= 10 or layout.retreat else ''
        for side in 'N'+C:
            value = x if side == 'N' else 100-x-int(layout.retreat)
            drive = (STROKE, 0) if side == 'N' else (0, STROKE)
            spans = {}
            for tag in range(1, 90):
                setting = align(mounts(tag, layout), h, l, layout)
                setting.lock()
                z = setting.eyes.solve(*drive).travel['plate']
                counts['individual'] += 1
                if (z > 0) != groups(tag, value, side, layout.retreat):
                    raise AssertionError((tag, x, side, z))
                spans[tag] = z
            for tags, last in tables.items():
                if (x if side == 'N' else 99-x) > last:
                    continue
                rises = [spans[t] for t in tags]
                k = engage(transmit(rises))
                # Arithmetic is an external witness only.
                expected = sum(t <= value for t in tags)
                if k != expected:
                    raise AssertionError((x, tags, side, k, expected))
                readouts[k] += 1
                counts[side] += 1
                masks[sum(z > 0 for z in rises)] += 1
    return dict(tables=len(tables), counts=dict(counts),
                drives=[readouts[i] for i in range(10)],
                simultaneous=[masks[i] for i in range(10)])


def breaks():
    """A first snapshot of the contact paths, and cuts to the physical links."""
    table = Bank.table('04321')
    m = Motion(-2, -8)
    poses = list(table.pose(*m))
    trial = stroke(poses, 30)
    rig = Rig(table)
    rig.move(m)
    rig.lock()
    rig.lift('N', 12)
    spill = stroke(poses, 30, removed=(5,))
    broken = list(poses)
    broken[4] = assemble(broken[4].pos, remove=('lowN',))
    gap = stroke(broken, 30)
    no_winner = list(poses)
    no_winner[5] = assemble(no_winner[5].pos, remove=('lowN',))
    silent = stroke(no_winner, 30)
    return dict(before=trial.first, after=trial.drives,
                height=[r.travel['plate'] for r in trial.lifts],
                routes=[r.witness['plate'] for r in trial.lifts],
                noPin5=spill.drives, noFoot5=gap.drives, noFoot6=silent.drives,
                double=refused(spill.read), load=refused(rig.release),
                timing=refused(lambda: stroke(poses, 17.5, delay={5:6.})),
                phase=refused(lambda: stroke(poses, 30, phases={6:.1})),
                shallow=refused(lambda: stroke(poses, 28).read()),
                stop=refused(lambda: stroke(poses, 33)),
                wrongAngle=refused(lambda: table.test((-1.5, -8), 'N')),
                largeCollars=refused(lambda: Bank.table('080', ORIGINAL_SIZE).choose((-5,0),'N')),
                smallCollars=Bank.table('080', COMPACT).choose((-5,0),'N'))


def local():
    """Independent axial states, including gaps which must produce a tie."""
    stats = Counter()
    for plates in product((0., 25.5, 26.), repeat=9):
        got = available(transmit(plates))
        expect = [i for i, z in enumerate(plates, 1) if z and (i == 9 or not plates[i])]
        if got != expect:
            raise AssertionError((plates, got, expect))
        stats[len(got)] += 1
    return [stats[k] for k in range(6)]


def journeys(layout):
    data = []
    for case in CASES['july']:
        report = compare(case, select=Bank.table(case['divisor'], layout).choose)
        counts = Counter(len(r['first']) for r in report['rows'][:-1])
        data.append(dict(source=case['source'], choices=len(case['rows']),
                         simultaneous=sum(n for i, n in counts.items() if i > 1),
                         signed=report['signedQuotient'], residual=report['residual'],
                         differences=report['errors']))
    return data


def moved(divisor, dividend, choose):
    path = list(steps(divisor, dividend, choose))[:-1]
    row = path[-1]
    q, r = int(row['quotient']), row['residual']
    if r < 0:
        q -= 1
        r += int(divisor)
    return dict(trials=[s['trial'] for s in path], quotient=str(q), residual=r,
                correct=(q, r) == divmod(int(dividend), int(divisor)))


def december():
    report = []
    for d, v in [(DATA['divisor'], DATA['dividend']), ('011','0209')]:
        table = Bank.table(d)
        other = Bank.table(d, replace(SEPARATE, retreat=True))
        amended = moved(d, v, other.choose)
        single = moved(d, v, table.nines)
        if amended != single:
            raise AssertionError("different trials on the same display")
        report.append(dict(divisor=d, dividend=v, july=moved(d, v, table.choose),
                           separateC=amended, toNines=single))
    return report


def proof():
    return dict(profiles=profiles(), twice=profiles(gain=2), construction=construction(),
                axialCombinationsByDrives=local(),
                layouts={k:coverage(v) for k, v in (
                    ('compact', COMPACT), ('double', DOUBLE), ('separate', SEPARATE),
                    ('separateC', replace(SEPARATE, retreat=True)))},
                deliberateFaults=breaks(), july={k:journeys(v) for k, v in (
                    ('compact', COMPACT), ('double', DOUBLE), ('separate', SEPARATE))},
                december=december(), september=alternating(
                    DATA['divisor'], DATA['dividend'], DATA['sep26']['turns']))


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--check', action='store_true')
    record = HERE/'bank.json'
    args = parser.parse_args()
    evidence = proof()
    payload = json.dumps(evidence, ensure_ascii=False, indent=2)+'\n'
    if args.check:
        if record.read_text(encoding="utf-8") != payload:
            raise SystemExit("Bank evidence changed")
    else:
        record.write_text(payload, encoding="utf-8", newline="\n")
    for k, q in evidence['layouts'].items():
        print(k, q['tables'], q['counts'], 'bank trials', sum(q['drives']))
    print(evidence['axialCombinationsByDrives'])
    print(evidence['deliberateFaults'])
