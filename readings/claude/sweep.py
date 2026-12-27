"""Can every body make its whole movement? Two storeys, one above the other, are put into one position after the other; every pair of pieces that then claims the same place is listed.
Pairs that are meant to push each other sideways (teeth, slopes, fork, wedge) are named apart. A place counts when it is deeper than DEEP inches sideways and HIGH inches in height: that much the reading can be wrong.
python -X utf8 sweep.py  ->  sweep.json"""
import json, sys, numpy as np
from shapely.geometry import Polygon
from shapely import affinity as af
from collections import defaultdict
M = json.load(open('model.json')); UP = M['storey']; AX = M['axes']; DEEP,HIGH = .012,.004; SKIP = {'count','A'}
PIVOT = dict(D='D',pin0='D',pin1='D',Dshaft='D',E='E',Eshaft='E',N='N',M='G',G='G',S='S',Sshaft='S',Slift='S',P='P',K='K')
Q = [dict(body=b,part=s['part'],k=s['k'],g=Polygon(s['outline'],s['holes']).buffer(0),z=s['z'],ours='height not drawn' in s.get('ours',[])) for b,v in M['bodies'].items() if b not in SKIP for s in v['solids'] if s['part'] not in SKIP]
MEANT = [{'C_teeth','S_big'},{'S_long','G'},{'G','F_gear'},{'F_cams','lever2'},{'F_cams2','lever2'},{'E_fork','lever2'},{'F_lock','lever1'},{'E_detent','E_springs'},{'F_inner','F_finger'}]
def place(state):
    """state: body -> (angle, lift)"""
    out = []
    for q in Q:
        a,l = state.get(q['body'],(0.,0.)); g = q['g'] if not a else af.rotate(q['g'],a,origin=AX[PIVOT[q['body']]]); out.append((q,g,q['z'][0]+l,q['z'][1]+l,g.bounds))
    return out
def meet(A, B, up, same):
    """what overlaps between two sets of placed pieces; B stands `up` higher"""
    hits = []
    for i,(p,g,z0,z1,b) in enumerate(A):
        for q,h,y0,y1,c in (B[i+1:] if same else B):
            t = min(z1,y1+up)-max(z0,y0+up)
            if t <= HIGH or p['body'] == q['body'] and same or b[0] >= c[2] or c[0] >= b[2] or b[1] >= c[3] or c[1] >= b[3]: continue
            if p['part'].endswith('_shaft') and p['part'] == q['part'] or {p['part'],q['part']} in ({'F_shaft','F_finger'},{'C_shaft','C_collar'}) or p['part'] == q['part'] in ('W_rod','F_finger'): continue   # one shaft through all storeys
            if not g.intersects(h): continue
            x = g.intersection(h)
            if x.buffer(-DEEP/2).is_empty: continue
            d = DEEP/2
            while not x.buffer(-d*1.25).is_empty: d *= 1.25
            m = x.representative_point(); hits.append((f"{p['part']}[{p['k']}]",f"{q['part']}[{q['k']}]",'' if same else 'above',round(2*d,3),round(t,3),(round(m.x,2),round(m.y,2)),{p['part'],q['part']} in MEANT,p['ours'] or q['ours']))
    return hits
def run(job):
    name,label,lo,hi = job; A = place(lo); B = place(hi); return name,label,meet(A,A,0,True)+meet(A,B,UP,False)
GAP = 2.237-2.151; LIFT_W = .65-GAP                       # the warning rises by .65, its prong first has to come up to the lug
OPEN = (7.,0.)                                            # the lock swung out
def poses():
    R = np.arange; digit = [-18.*i for i in range(10)]; mean = lambda e: 0 if not e else (5.4 if e < 0 else -5.4)
    gear = lambda d: dict(D=(d,0),pin0=(d,0),pin1=(d,0),P=(-d*40/28,.57),S=(d*40/32,0),K=OPEN)      # P raised into gear
    held = lambda d: dict(gear(d),K=(0,0))
    for a in R(0,7.01,.5): yield 'the lock opens',float(a),dict(K=(a,0)),dict(K=(a,0))
    for d in digit: yield 'the lock closed at every digit',int(-d/18),held(d),held(d)
    for d in digit:
        for l in R(0,.5701,.57/10): s = dict(held(d),P=(-d*40/28,l)); yield 'the wheel in between rises into gear, at every digit',(int(-d/18),round(float(l),2)),s,s
    for a in R(0,-360,-3): s = dict(gear(a),P=(0,0),S=(0,0)); yield 'the wheel turns, the one in between out of gear',float(a),s,s
    for l in R(0,.5001,.05): s = dict(S=(0,l),Sshaft=(0,l),Slift=(0,l),P=(0,.57)); yield 'the double pinion rises',round(float(l),2),s,s
    for l in R(-.29,.2901,.29/6): yield 'the carry lever is raised and lowered',round(float(l),2),dict(N=(0,l)),dict(N=(0,l))
    for l in (0,.29,-.29):
        for a in R(0,-360,-1.5): s = dict(gear(a),N=(0 if not l else (6.53 if l > 0 else -4.13),l),E=(0 if not l else (-14.7 if l > 0 else 16.9),0)); yield 'the wheel turns once round, lever '+('in the middle' if not l else 'raised' if l > 0 else 'lowered'),float(a),s,s
    for e in (0,-14.7,16.9):
        for i,d in enumerate(digit):
            for l in R(0,.6501,.65/10): w = max(0,l-GAP); lift = dict(E=(e,l),Eshaft=(0,l),W=(0,w),N=(mean(e),0)); yield 'warnings and pins rise, the wheel above at any digit',(e,i,round(float(l),2)),dict(held(0),pin0=(0,w),**lift),dict(held(d),pin0=(d,w if i == 0 else 0),M=(0,w),**lift)
    for a in R(0,37,2): s = dict(M=(a,0),G=(a,0)); yield 'the sectors turn, all down',float(a),s,s
    for l in R(0,.6011,.601/12): s = dict(M=(0,l)); yield 'the sectors rise',round(float(l),2),s,s
    for a in R(0,37,2): s = dict(gear(-a/2),M=(a,.601),G=(a,0)); yield 'the lifted sectors turn, all wheels with them',float(a),s,s
    for l in R(0,.6011,.601/12): s = dict(gear(-18),M=(36,.601-l),G=(36,-l)); yield 'the shaft sinks and the collars push them down',round(float(l),2),s,s
    for d in (-.225,-.4):
        for a in R(0,-181,-3): yield 'the two arms sink and turn (their lugs are pushed: not counted)',(d,float(a)),dict(Dshaft=(a,d)),dict(Dshaft=(a,d))
    for e in R(-14.7,17,1.58): n = float(-e*5.4/14.7); s = dict(E=(e,0),N=(n,0)); yield 'the warning turns, the lever with it',round(float(e),1),s,s
if __name__ == '__main__':
    from concurrent.futures import ProcessPoolExecutor as Pool
    J = list(poses()); print(len(J),'positions of two storeys,',len(Q),'pieces each')
    with Pool(4) as pool: res = list(pool.map(run,J,chunksize=16))
    T = defaultdict(lambda: defaultdict(list))
    for name,label,hits in res:
        T[name]
        for h in hits: T[name][h[:3]+h[6:]].append((label,)+h[3:6])
    out = {}
    for name,v in T.items():
        n = sum(r[0] == name for r in res); print('\n'+name,f'({n} positions)'); out[name] = dict(positions=n,free=not [k for k in v if not k[3]],hits=[])
        for k,l in sorted(v.items(),key=lambda t: (t[0][3],-max(x[1] for x in t[1]))):
            w = max(l,key=lambda x: x[1]); out[name]['hits'].append(dict(pair=k[:3],meant=k[3],height_ours=k[4],times=len(l),deep=w[1],high=max(x[2] for x in l),at=w[3],worst=str(w[0]),where=[str(l[0][0]),str(l[-1][0])]))
            print('  ','meant ' if k[3] else 'CLASH ',*k[:3],'(height ours)' if k[4] else '',f'in {len(l)} positions, {l[0][0]} to {l[-1][0]}; deepest {w[1]} at {w[0]}, height {max(x[2] for x in l)}, place {w[3]}')
    json.dump(out,open('sweep.json','w'),indent=1)
