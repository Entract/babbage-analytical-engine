"""Does anything in Codex's machine move by itself? His readings and the check for overlaps can't show that. Here every movement of every part, from one position to the next, has to have a cause that I find in the shapes myself:
- a push: with the driver in its new place and the part still in its old one, the two would overlap; in its new place it is free, and touches the driver.
- a lift: the part lies on the piece that carries it, face on face, and the two overlap as seen from above.
What has no such cause must be one of the rules that are ours: the springs of the warning, the counterweight, the slope at the teeth of the sectors, the cams that lead the lever back.
python -X utf8 carry_touch.py          ->  carry-touch.json
python -X utf8 carry_touch.py control  ->  the same with cheated runs: does the check notice them?"""
import json, subprocess, sys
from collections import Counter, defaultdict
from concurrent.futures import ProcessPoolExecutor as Pool
from functools import lru_cache
import numpy as np
from shapely.geometry import Polygon, Point
from shapely import affinity as af, prepare
SUMS = ['099999+1','374958+625043','099999+1+999999','587264+319846+92890']
M = json.load(open('model.json')); AX = M['axes']; H = M['storey']; NEAR = 2e-4; STILL = 2e-5         # inches; degrees
def piece(part, k=0):
    for b,v in M['bodies'].items():
        for s in v['solids']:
            if s['part'] == part and s['k'] == k: return dict(g=Polygon(s['outline'],s['holes']),z=s['z'],c=AX[{'D':'D','pin0':'D','pin1':'D','E':'E','N':'N','M':'G','G':'G','S':'S','P':'P','K':'K','W':'W'}[b]])
    raise KeyError(part)
T = dict(sector=piece('C_teeth'),big=piece('S_big'),long=piece('S_long'),between=piece('G'),wheel=piece('F_gear'),notches=piece('F_lock'),wedge=piece('lever1'),block0=piece('F_cams2',0),block1=piece('F_cams2',1),arm=piece('lever2',1),fork=piece('lever2',2),tongue=piece('E_fork',1),
         prong=piece('E_fork',0),lug=piece('W_body',0),fixed=piece('W_wire',0),loose0=piece('wire',0),loose1=piece('wire',1),pad=piece('W_pad',0),finger=piece('W_finger',0),tube=piece('C_drum',0),collar=piece('C_collar',1),**{f'flange{k}':piece('C_drum',k) for k in (1,2,3,4)})
T['tongue']['g'] = T['tongue']['g'].buffer(-.5/152,join_style=2)                                      # the one shape that Codex had to change
@lru_cache(maxsize=60000)
def at(name, a): g = af.rotate(T[name]['g'],a,origin=T[name]['c']) if a else T[name]['g']; prepare(g); return g
@lru_cache(maxsize=400000)
def over(p, a, q, b): g,h = at(p,a),at(q,b); return g.intersection(h).area if g.intersects(h) else 0.
@lru_cache(maxsize=400000)
def apart(p, a, q, b): return at(p,a).distance(at(q,b))
def level(p, a, q, b): return min(T[p]['z'][1]+a,T[q]['z'][1]+b)-max(T[p]['z'][0]+a,T[q]['z'][0]+b)   # by how much two pieces share a height
def pushed(who, old, new, h, drivers):
    """the driver that explains the turn of `who` from old to new"""
    for p,a,z in drivers:
        if level(p,z,who,h) > 1e-6 and over(p,a,who,old) > 1e-10 and apart(p,a,who,new) < NEAR and over(p,a,who,new) < 1e-6: return p
ring = np.array([s for s in M['bodies']['Eshaft']['solids'] if s['part'] == 'E_detent' and s['k'] == 0][0]['outline'])-AX['E']; RA,RR = np.degrees(np.arctan2(ring[:,1],ring[:,0])),np.hypot(*ring.T); o = np.argsort(RA); RA,RR = RA[o],RR[o]
tips = []
for k in (4,5): s = np.array([s for s in M['bodies']['E']['solids'] if s['part'] == 'E_springs' and s['k'] == k][0]['outline'])-AX['E']; i = np.hypot(*s.T).argmin(); tips.append(float(np.degrees(np.arctan2(s[i,1],s[i,0]))))
def spring(old, new):
    """a tip of the spring stands on the slope of a notch, and slides towards its bottom"""
    for t in tips:
        r = lambda e: float(np.interp((t+e+180)%360-180,RA,RR,period=360))
        if r(new) < r(old)-1e-9: return True
    return False
def cheat(P, how):
    """a run in which one part is helped along by hand; the parts that hang on it go with it where they would"""
    turn = [i for i,p in enumerate(P) if p['stage'] == 'G turns']; up = [i for i,p in enumerate(P) if p['stage'] == 'E rises']; S = [i for i,p in enumerate(P) if p['stage'] == 'S turns']
    for i,p in enumerate(P):
        q = p['storeys']
        if how == 'one wheel runs a tenth of a degree ahead of its pinion' and turn[40] <= i <= turn[90]: q[3]['D'][0] -= .1
        if how == 'one fixed pin rises a hundredth of an inch early' and i in up[1:]: q[2]['W'][1] += .01 if q[2]['W'][1] < .5 else 0
        if how == 'one sector rises without its finger' and i in up: q[5]['M'][1] = max(q[5]['M'][1],min(.3,.01*(i-up[0])))
        if how == 'the units wheel passes to nought without the pinion' and i == S[50]: q[0]['D'][0] -= .3
        if how == 'the warning turns by itself' and i == S[10]: q[4]['E'][0] = -.5
        if how == 'the lever turns by itself' and i == S[10]: q[4]['N'][0] = .5
        if how == 'a loose pin hovers' and i == up[20]: q[5]['pin0'][1] = .05
CHEATS = ['one wheel runs a tenth of a degree ahead of its pinion','one fixed pin rises a hundredth of an inch early','one sector rises without its finger','the units wheel passes to nought without the pinion','the warning turns by itself','the lever turns by itself','a loose pin hovers']
def check(sums, how=None):
    r = subprocess.run(['node','carry_run.mjs','stream',sums],capture_output=True,text=True,encoding='utf-8'); P = [json.loads(l) for l in r.stdout.splitlines()]; cheat(P,how); why = defaultdict(Counter); bad = []; worst = 0.
    n = len(P[0]['storeys'])
    for i in range(1,len(P)):
        a,b = P[i-1],P[i]; st = b['stage']; k = b['shafts']['K'][0]; e = b['shafts']['E'][1]; g,gz = b['shafts']['G']
        for j in range(n):
            x,y = a['storeys'][j],b['storeys'][j]; low = b['storeys'][j-1] if j else None; mv = lambda q: abs(y[q][0]-x[q][0]) > STILL
            def note(what, cause):
                why[what][cause or 'NO CAUSE'] += 1
                if not cause: bad.append((sums,i,st,j,what,x,y))
            if mv('D'): note('carry wheel turns',pushed('wheel',x['D'][0],y['D'][0],0,[('between',y['P'][0],y['P'][1])]) or pushed('notches',x['D'][0],y['D'][0],0,[('wedge',k,0)]))
            if mv('P'): note('wheel in between turns',pushed('between',x['P'][0],y['P'][0],y['P'][1],[('long',y['S'][0],0),('wheel',y['D'][0],0)]))
            if mv('S'):
                c = pushed('big',x['S'][0],y['S'][0],0,[('sector',y['M'][0],y['M'][1])]) or pushed('long',x['S'][0],y['S'][0],0,[('between',y['P'][0],y['P'][1])])
                if not c and st == 'S turns': c = 'from outside: the second number' if abs((y['S'][0]-x['S'][0])+22.5/144) < 1e-9 else None
                if not c and st == 'E rises' and x['M'][1] < y['M'][1]: c = 'ours: slope at the teeth of the sector'
                note('double pinion turns',c)
            drawn = None
            if mv('N'):
                c = pushed('arm',x['N'][0],y['N'][0],y['N'][1],[('block0',y['D'][0],0),('block1',y['D'][0],0)])
                if not c and apart('fork',y['N'][0],'tongue',y['E'][0]) < NEAR and spring(x['E'][0],y['E'][0]): c = drawn = 'the tongue of the warning, drawn by its springs'
                if not c and st in ('N returns','P lowers') and y['N'][0] < x['N'][0]: c = 'from outside: the cams lead it back'
                note('lever turns',c)
            if mv('E'):
                c = 'ours: springs' if drawn else pushed('tongue',x['E'][0],y['E'][0],0,[('fork',y['N'][0],y['N'][1])])      # where the warning moves the lever, the lever can't be the cause of the warning
                if not c and apart('fork',y['N'][0],'tongue',y['E'][0]) < NEAR and st in ('N returns','P lowers','S turns'): c = 'fork'      # it stays in touch while the spring holds it against the fork
                if not c and spring(x['E'][0],y['E'][0]): c = 'ours: springs'
                note('warning turns',c)
            # what lies on what: the height at which the faces meet
            if abs(y['W'][1]-x['W'][1]) > 1e-7:
                up = y['W'][1]; c = 'prong' if over('prong',y['E'][0],'lug',0) > 1e-4 and abs(e+T['prong']['z'][1]-T['lug']['z'][0]-up) < 1e-6 else None
                for q in (0,1):
                    if not c and over(f'loose{q}',y['D'][0],'pad',0) > 1e-4 and abs(y[f'pin{q}'][1]+T[f'loose{q}']['z'][1]-T['pad']['z'][0]-up) < 1e-6: c = 'loose pin'
                note('fixed pin rises or sinks',c or ('down to its place' if up < 1e-9 else None))
            for q in (0,1):
                p = f'pin{q}'
                if abs(y[p][1]-x[p][1]) > 1e-7:
                    c = 'fixed pin below' if low and over('fixed',0,f'loose{q}',y['D'][0]) > 1e-4 and abs(low['W'][1]+T['fixed']['z'][1]-H-T[f'loose{q}']['z'][0]-y[p][1]) < 1e-6 else None; note('loose pin rises or sinks',c or ('down to its place' if y[p][1] < 1e-9 else None))
            if abs(y['M'][1]-x['M'][1]) > 1e-7:
                c = None
                for f in (1,2,3,4):
                    if not c and low and over('finger',0,f'flange{f}',y['M'][0]) > 1e-4 and abs(low['W'][1]+T['finger']['z'][1]-H-T[f'flange{f}']['z'][0]-y['M'][1]) < 1e-6: c = 'finger below'
                if not c and y['M'][1] < x['M'][1] and (abs(H+T['collar']['z'][0]+gz-T['tube']['z'][1]-y['M'][1]) < 1e-6 or y['M'][1] < 1e-9): c = 'collar on the shaft'
                if not c and y['M'][1] > x['M'][1] and x['M'][1] >= .5-1e-6: c = 'ours: counterweight'
                note('sector rises or sinks',c)
    return sums,r.stderr.strip()[:200],len(P),{k:dict(v) for k,v in why.items()},[b[:5]+tuple({k:(round(v[k][0],5),round(v[k][1],5)) for k in v} for v in b[5:]) for b in bad[:6]],len(bad)
if __name__ == '__main__':
    if 'control' in sys.argv:
        with Pool(4) as pool:
            res = list(pool.map(check,['099999+1']*len(CHEATS),CHEATS))
        for how,r in zip(CHEATS,res): print(f'{r[5]:4d} movements without a cause:',how,'|',{k:v['NO CAUSE'] for k,v in r[3].items() if 'NO CAUSE' in v})
        assert all(r[5] for r in res),'a cheat went unnoticed'; sys.exit()
    out = []
    with Pool(4) as pool:
        for sums,read,n,why,bad,m in pool.map(check,SUMS):
            print(f'\n{sums} = {read}: {n} positions, {sum(sum(v.values()) for v in why.values())} movements, {m} without a cause'); out.append(dict(sums=sums,read=read,positions=n,why=why,without_cause=m))
            for k,v in why.items(): print('  ',k+':',', '.join(f'{c} {t}' for c,t in sorted(v.items(),key=lambda t: -t[1])))
            for b in bad: print('   !!',b)
    json.dump(out,open('carry-touch.json','w'),indent=1)
