"""Is anything in the way of anything in a whole cycle of the carriage? My own check (sweep.py, also with its finer limits: .012 inch sideways, .004 in height) on other numbers than Codex used. Every STEP-th position, two neighbouring storeys, now with the arms u and with the two leaves of the spring bent open as far as the ring makes them.
Left out: cams A and the counting wheels, whose heights aren't drawn.
python -X utf8 carriage_meet.py  ->  carriage-meet.json"""
import json, subprocess, numpy as np
from collections import Counter
from concurrent.futures import ProcessPoolExecutor as Pool
from functools import lru_cache
from shapely import affinity as af
import sweep
STEP = 11; RUNS = ['100000-1','041999+58001','300207-912345','640000-250730']; AX = sweep.AX; Q = sweep.Q; LEAF = {}
for i,q in enumerate(Q):
    if q['part'] == 'E_fork' and q['k'] == 1: q['g'] = q['g'].buffer(-.5/152,join_style=2)      # the tongue as Codex uses it
    if q['part'] == 'E_springs' and q['k'] in (4,5): p = np.array(q['g'].exterior.coords); LEAF[i] = (q['k']-4,tuple(p[np.linalg.norm(p-AX['E'],axis=1).argmax()]))
@lru_cache(maxsize=60)
def put(key):
    s = dict(key); leaves = s.pop('leaves'); out = sweep.place(s)
    for i,(k,root) in LEAF.items():
        q,_,a,b,_ = out[i]; g = af.rotate(af.rotate(q['g'],leaves[k],origin=root),s['E'][0],origin=AX['E']); out[i] = (q,g,a,b,g.bounds)
    return out
@lru_cache(maxsize=4000)
def one(a, b): return sweep.meet(put(a),put(b) if b else put(a),sweep.UP if b else 0,not b)
def job(args):
    sums,part = args; r = subprocess.run(['node','carriage_run.mjs','stream',sums],capture_output=True,text=True,encoding='utf-8'); P = [json.loads(l) for l in r.stdout.splitlines()][part::STEP]; n = Counter(); worst = {}
    for p in P:
        s = p['shafts']; keys = [tuple(sorted({**{k:tuple(v) for k,v in q.items()},'G':tuple(s['G']),'K':tuple(s['K']),'Eshaft':tuple(s['E']),'Dshaft':tuple(s['D']),'leaves':tuple(l)}.items())) for q,l in zip(p['storeys'],p['leaves'])]
        for i,k in enumerate(keys):
            for b in ([None,keys[i+1]] if i+1 < len(keys) else [None]):
                n['looks'] += 1
                for h in one(k,b):
                    pair = ' / '.join(x for x in h[:3] if x); n[pair] += 1
                    if h[3] > worst.get(pair,(0,))[0]: worst[pair] = (h[3],h[4],h[5],p['stage'],'meant' if h[6] else '')
    return sums,r.stderr.strip(),len(P),dict(n),worst
if __name__ == '__main__':
    out = []
    with Pool(2) as pool:
        for sums,read,m,n,worst in pool.map(job,[(s,4) for s in RUNS]):
            print(f"{sums} = {read}: {m} positions, {n.pop('looks')} looks at one storey or two neighbours, {len(n)} pairs in each other's way"); out.append(dict(sums=sums,read=read,positions=m,hits=n,worst=worst))
            for k,v in n.items(): print('  ',k,v,'times, worst',worst[k])
    json.dump(out,open('carriage-meet.json','w'),indent=1)
