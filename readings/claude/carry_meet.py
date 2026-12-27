"""Is anything in the way of anything while Codex's machine adds? My own check (sweep.py), on other sums than his. Six storeys, every STEP-th position, every pair of pieces that comes near each other.
Left out: cams A and the counting wheels, whose heights aren't drawn. The two leaves of the spring are drawn relaxed and have to bend over the ring: listed apart.
python -X utf8 carry_meet.py  ->  carry-meet.json"""
import json, subprocess
from collections import Counter
from concurrent.futures import ProcessPoolExecutor as Pool
from functools import lru_cache
import sweep
STEP = 14; SUMS = ['099999+1','374958+625043','587264+319846+92890','808917+93184']
for q in sweep.Q:
    if q['part'] == 'E_fork' and q['k'] == 1: q['g'] = q['g'].buffer(-.5/152,join_style=2)      # the tongue as Codex uses it
@lru_cache(maxsize=60)
def put(key): return sweep.place({k:v for k,v in key})
@lru_cache(maxsize=4000)
def one(a, b): return sweep.meet(put(a),put(b) if b else put(a),sweep.UP if b else 0,not b)
def job(args):
    sums,part = args; r = subprocess.run(['node','carry_run.mjs','stream',sums],capture_output=True,text=True,encoding='utf-8'); P = [json.loads(l) for l in r.stdout.splitlines()][part::STEP]; n = Counter(); worst = {}
    for p in P:
        s = p['shafts']; keys = [tuple(sorted({**{k:tuple(v) for k,v in q.items()},'G':tuple(s['G']),'K':tuple(s['K']),'Eshaft':tuple(s['E'])}.items())) for q in p['storeys']]
        for i,k in enumerate(keys):
            for b in ([None,keys[i+1]] if i+1 < len(keys) else [None]):
                n['looks'] += 1
                for h in one(k,b):
                    pair = ' / '.join(x for x in h[:3] if x); n[pair] += 1
                    if h[3] > worst.get(pair,(0,))[0]: worst[pair] = (h[3],h[4],h[5],p['stage'],'meant' if h[6] else '')
    return sums,r.stderr.strip(),len(P),dict(n),worst
if __name__ == '__main__':
    out = []
    with Pool(4) as pool:
        for sums,read,m,n,worst in pool.map(job,[(s,5) for s in SUMS]):
            print(f"{sums} = {read}: {m} positions, {n.pop('looks')} looks at one storey or two neighbours"); out.append(dict(sums=sums,read=read,positions=m,hits=n,worst=worst))
            for k,v in n.items(): print('  ',k,v,'times, worst',worst[k])
    json.dump(out,open('carry-meet.json','w'),indent=1)
