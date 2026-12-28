"""Compare signed paths, retaining both sides of discrepancies. See limits.md."""
from __future__ import annotations

import argparse
import hashlib
import json

from contact import HERE
from domain import ONE, TWO, run
from pathlib import Path
from replay import CASES, compare, labels, place

DATA = json.loads((HERE / 'sheets.json').read_text(encoding="utf-8"))


def written(data, trials):
    """Expand a supplied route in signed arithmetic, independently of any cams."""
    v = data["dividend"]
    d = int(data["divisor"])
    n = len(data["divisor"])
    p = int(v[:n])
    q, rows = 0, []
    for i, t in enumerate(trials):
        if (p < 0) != t.startswith('-'):
            raise ValueError(f"sign in written route at {i+1}")
        k = int(t)
        r = p-k*d
        q = q*10+k
        rows.append(dict(row=i+1, trial=t, partial=p, residual=r,
                         display=str(p % 10**n).zfill(n)))
        if n+i < len(v):
            p = 10*r+int(v[n+i])
    if int(v[:n+len(rows)-1]) != q*d+r:
        raise ArithmeticError("signed route disagrees with prefix")
    return dict(rows=rows, quotient=str(q), residual=r)


def timed_record():
    """Interpret the 15-place standard case only. The count of 15 is on F/167/1."""
    programmed = DATA['sep26']['turns']
    trial = compare(CASES['july'][0])['rows']
    prepared = iter(trial)
    pending = {1: None, 2: None}
    registered = []
    clock = 0
    events = []
    for entry in programmed:
        t, units, read, resetting, q = entry.split()
        cycle = dict(turn=int(t), units=int(units), start=clock)
        clock += int(units)
        if resetting != '-':
            number = int(resetting)
            held = pending[number]
            if not held or held['trial'] != q:
                raise ArithmeticError(f"turn {t} lacks the matching previous choice")
            cycle.update(uses=number, digit=q, registerPlace=held['row'])
            registered.append(held['row'])
            pending[number] = None
        elif q != '-':
            raise ArithmeticError("unaccounted registration")
        if read != '-':
            number = int(read)
            if pending[number] or resetting == read:
                raise ArithmeticError("set busy")
            new = pending[number] = next(prepared)
            cycle.update(sets=number, preparesPlace=new['row'], partial=new['display'])
        else:
            cycle.update(transfer=True)
        events.append(cycle)
    if registered != list(range(1,16)):
        raise ArithmeticError("wrong number of registrations")
    return dict(turns=events, registered=len(registered), elapsedUnits=clock,
                pending=[r['row'] for r in pending.values() if r])


def routes():
    d, v = DATA['divisor'], DATA['dividend']
    tags = labels(d)
    dec = DATA['dec16']['rows']
    july = DATA['july9']
    all_routes = {key:['+0', *july[key].split()] for key in ('left','centre','right')}
    all_routes['December'] = [row.split()[2] for row in dec]
    compared = {}
    for key, route in all_routes.items():
        path = written(DATA, route)
        if (len(route) != len(v)-len(d)+1 or
                int(path['quotient']) != int(DATA['topQuotient']) or
                path['residual'] % 10**len(d) != int(DATA['residual'])):
            raise ArithmeticError(f"check transcription of {key}")
        compared[key] = dict(trials=route, quotient=path['quotient'], residual=path['residual'])
    recorded = written(DATA, all_routes['December'])
    given = []
    for i, (line, state) in enumerate(zip(dec, recorded['rows'], strict=True),1):
        a, b, q = line.split()
        if a != state['display']:
            raise ArithmeticError(f"dividend differs at {i}")
        x = int(a[:2])
        predicted = x if state['partial'] >= 0 else 99-x
        if predicted != int(b):
            given.append(dict(row=i, display=a, pair=b, predicted=predicted))
        if abs(int(q)) != sum(t <= int(b) for t in tags):
            raise ArithmeticError(f"written choice disagrees with supplied pair at {i}")
    models = {}
    for policy in [TWO, ONE]:
        observed = run(d,v,policy,contact=True)
        if not observed['complete']:
            raise ArithmeticError("unexpected failure in the worked example")
        rows = observed['rows']
        trials = [r['digit'] for r in rows]
        same = [key for key, values in all_routes.items() if values == trials]
        delta = [i for i,(a,b) in enumerate(zip(trials,all_routes['December'],strict=True),1) if a != b]
        models[policy] = dict(agrees=same, changedTrialsAgainstDecember=delta, rows=rows)
    # A specific unfinished branch of F/177. No attempt to splice the
    # continuation of a different trial onto it.
    branch = written(DATA, DATA['dec14']['left'].split())
    if str(branch['residual'] % 100000) != DATA['dec14']['visibleEnd']:
        raise ArithmeticError("check short branch")
    return dict(recorded=compared, pairDifferencesAtWrittenStates=given,
                withContact=models, shortBranch=branch, turns=timed_record())


def verify(folder):
    for key in ('july9','dec14','dec16'):
        line = DATA[key]
        path = folder / ('F-'+line['source'].split('/')[-1]+'_'+str(line['view'])+'.jpg')
        if hashlib.sha256(path.read_bytes()).hexdigest() != line["sha256"]:
            raise ValueError(line['source'])


if __name__ == '__main__':
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('--check',action='store_true')
    p.add_argument('--photos',type=Path)
    flags = p.parse_args()
    if flags.photos:
        verify(flags.photos)
    record = routes()
    path = HERE / 'routes.json'
    payload = json.dumps(record, ensure_ascii=False, indent=2)+'\n'
    if flags.check:
        if path.read_text(encoding="utf-8") != payload:
            raise SystemExit('Routes differ')
    else:
        path.write_text(payload,encoding="utf-8",newline="\n")
    print(record['pairDifferencesAtWrittenStates'])
    for k,path in record['withContact'].items():
        print(k,'matches',path['agrees'],'December trial differences',path['changedTrialsAgainstDecember'])
    print(record['turns']['registered'],'registrations and', record['turns']['elapsedUnits'],'units')
