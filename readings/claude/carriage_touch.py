"""Does anything in the whole carriage move by itself? carry_touch.py for complete cycles: to nought, the first number in, the second added or taken away. Again every movement needs a cause that I find in the shapes: a push, or a face to lie on.
From outside come only the shafts, each at its own time and at its own speed, and the two numbers. Ours are the springs, the counterweight, the slopes at the teeth, and the cams that lead the lever back.
python -X utf8 carriage_touch.py          ->  carriage-touch.json
python -X utf8 carriage_touch.py control  ->  the same with cheated runs: does the check notice them?"""
import json, subprocess, sys
from collections import Counter, defaultdict
from concurrent.futures import ProcessPoolExecutor as Pool
from shapely.geometry import Polygon
from carry_touch import M, AX, T, H, NEAR, STILL, over, apart, pushed, spring
RUNS = ['100000-1','300207-912345','041999+58001','640000-250730']
def more(part, k, axis='D'):
    for v in M['bodies'].values():
        for s in v['solids']:
            if s['part'] == part and s['k'] == k: return dict(g=Polygon(s['outline'],s['holes']),z=s['z'],c=AX[axis])
T.update(arms=more('F_finger',0),**{f'lug{k}':more('F_inner',k) for k in (1,2,3,4)},t0=more('F_cams',0),t1=more('F_cams',1),low=more('lever2',0,'N'))
#   shaft -> stage -> speed: what may come from outside, and when
def outside(sign): return {('K',0):{'K opens':.05,'K closes':-.05},('D',0):{'u turns':.1875,'u returns':.1875},('D',1):{'u sinks':-.01,'u rises':.01},('N',1):{'N rises':.01,'N sinks':-.01,'N levels':-.01*sign},('G',0):{'G turns':.25*sign,'G returns':-.25*sign},('G',1):{'G lowers':-.01,'G rises':.01},('E',1):{'E rises':.01,'E lowers':-.01}}
CHEATS = ['a wheel runs ahead of the arms on its way to nought','a wheel turns with the arms free above the lugs','the lever goes down with nothing pushing it','the units wheel passes to nine without the pinion','the warning turns during the first number','a sector rises without its finger','the wheel in between turns while P rises, with nothing in its way','the shaft G turns twice as fast']
def cheat(P, how):
    at = defaultdict(list)
    for i,p in enumerate(P): at[p['stage']].append(i)
    for i,p in enumerate(P):
        q = p['storeys']
        if how == CHEATS[0] and i in at['u turns'][300:]: q[3]['D'][0] += .2
        if how == CHEATS[1] and i in at['u returns'][10:]: q[2]['D'][0] += .3
        if how == CHEATS[2] and i == at['S turns'][20]: q[4]['N'][0] = -.6
        if how == CHEATS[3] and i == at['S turns'][60]: q[0]['D'][0] += .3
        if how == CHEATS[4] and i == at['S enters'][30]: q[4]['E'][0] = .5
        if how == CHEATS[5] and i in at['E rises']: q[0]['M'][1] = min(.3,.01*(i-at['E rises'][0]))
        if how == CHEATS[6] and i == at['P rises'][5]: q[1]['P'][0] += .2
        if how == CHEATS[7] and i in at['G turns']: p['shafts']['G'][0] += .25*(i-at['G turns'][0]+1)*(1 if p['shafts']['G'][0] > 0 else -1)
def check(sums, how=None):
    r = subprocess.run(['node','carriage_run.mjs','stream',sums],capture_output=True,text=True,encoding='utf-8'); P = [json.loads(l) for l in r.stdout.splitlines()]; cheat(P,how); why = defaultdict(Counter); bad = []
    sign = 1 if '+' in sums else -1; may = outside(sign); n = len(P[0]['storeys'])
    for i in range(1,len(P)):
        a,b = P[i-1],P[i]; st = b['stage']; k = b['shafts']['K'][0]; e = b['shafts']['E'][1]; g,gz = b['shafts']['G']; u,uz = b['shafts']['D']
        if st == 'rest': continue                                           # the first picture of each stroke repeats the last one
        for body in b['shafts']:
            for x in (0,1):
                d = b['shafts'][body][x]-a['shafts'][body][x]
                if abs(d) > 1e-9:
                    v = may.get((body,x),{}).get(st,0); ok = d*v > 0 and abs(d) <= abs(v)+1e-9; why['shaft '+body]['from outside' if ok else 'NO CAUSE'] += 1
                    if not ok: bad.append((sums,i,st,None,'shaft '+body,a['shafts'],b['shafts']))
        for j in range(n):
            x,y = a['storeys'][j],b['storeys'][j]; low = b['storeys'][j-1] if j else None; mv = lambda q: abs(y[q][0]-x[q][0]) > STILL
            def note(what, cause):
                why[what][cause or 'NO CAUSE'] += 1
                if not cause: bad.append((sums,i,st,j,what,x,y))
            for pin in ('pin0','pin1'):
                if abs(y[pin][0]-y['D'][0]) > 1e-9: note('loose pin leaves its hole',None)
            if abs(y['M'][0]-g) > 1e-9 or abs(y['N'][1]-b['shafts']['N'][1]) > 1e-9 or abs(y['E'][1]-e) > 1e-9: note('a part leaves its shaft',None)
            if mv('D'):
                c = pushed('wheel',x['D'][0],y['D'][0],0,[('between',y['P'][0],y['P'][1])]) or pushed('notches',x['D'][0],y['D'][0],0,[('wedge',k,0)])
                for lug in (1,2,3,4): c = c or (pushed(f'lug{lug}',x['D'][0],y['D'][0],0,[('arms',u,uz)]) and f"arms on the lugs {'a' if lug < 3 else 's'}")
                note('carry wheel turns',c)
            if mv('P'):
                c = pushed('between',x['P'][0],y['P'][0],y['P'][1],[('long',y['S'][0],0),('wheel',y['D'][0],0)])
                if not c and st == 'P rises' and over('between',x['P'][0],'wheel',y['D'][0]) > over('between',y['P'][0],'wheel',y['D'][0]) and 2.385 < T['between']['z'][1]+y['P'][1] <= 2.4751: c = 'ours: slope under the teeth of the carry wheel'
                note('wheel in between turns',c)
            if abs(y['P'][1]-x['P'][1]) > 1e-9: note('wheel in between rises or sinks','from outside' if abs(y['P'][1]-x['P'][1]-{'P rises':.01,'P lowers':-.01}.get(st,0)) < 1e-9 else None)
            if mv('S'):
                c = pushed('big',x['S'][0],y['S'][0],0,[('sector',y['M'][0],y['M'][1])]) or pushed('long',x['S'][0],y['S'][0],0,[('between',y['P'][0],y['P'][1])])
                if not c and st in ('S turns','S enters'): c = 'from outside: a number' if abs((y['S'][0]-x['S'][0])+22.5/144*(sign if st == 'S turns' else 1)) < 1e-9 else None
                if not c and st == 'E rises' and x['M'][1] < y['M'][1] and 2.951-2.844-.0101 <= 2.951+y['M'][1]-3.039+.107: c = 'ours: slope at the teeth of the sector'
                note('double pinion turns',c)
            drawn = None; touch = apart('fork',y['N'][0],'tongue',y['E'][0]) < NEAR
            if mv('N'):
                h = y['N'][1]; c = pushed('arm',x['N'][0],y['N'][0],h,[('block0',y['D'][0],0),('block1',y['D'][0],0)]) or pushed('low',x['N'][0],y['N'][0],h,[('t0',y['D'][0],0),('t1',y['D'][0],0)])
                if not c and touch and spring(x['E'][0],y['E'][0]): c = drawn = 'the tongue of the warning, drawn by its springs'
                if not c and st in ('N returns','P lowers') and abs(y['N'][0]) < abs(x['N'][0]): c = 'ours: the cams lead it back'
                note('lever turns',c)
            if mv('E'):
                c = 'ours: springs' if drawn else pushed('tongue',x['E'][0],y['E'][0],0,[('fork',y['N'][0],y['N'][1])])
                if not c and touch and mv('N') and (y['N'][0]-x['N'][0])*(y['E'][0]-x['E'][0]) < 0: c = 'fork'                      # it stays in touch with the fork that moves
                if not c and spring(x['E'][0],y['E'][0]): c = 'ours: springs'
                note('warning turns',c)
            if abs(y['W'][1]-x['W'][1]) > 1e-7:
                up = y['W'][1]; c = 'prong' if over('prong',y['E'][0],'lug',0) > 1e-4 and abs(e+T['prong']['z'][1]-T['lug']['z'][0]-up) < 1e-6 else None
                for q in (0,1):
                    if not c and over(f'loose{q}',y['D'][0],'pad',0) > 1e-4 and abs(y[f'pin{q}'][1]+T[f'loose{q}']['z'][1]-T['pad']['z'][0]-up) < 1e-6: c = 'loose pin'
                note('fixed pin rises or sinks',c or ('down to its place' if up < 1e-9 else None))
            for q in (0,1):
                p = f'pin{q}'
                if abs(y[p][1]-x[p][1]) > 1e-7: note('loose pin rises or sinks','fixed pin below' if low and over('fixed',0,f'loose{q}',y['D'][0]) > 1e-4 and abs(low['W'][1]+T['fixed']['z'][1]-H-T[f'loose{q}']['z'][0]-y[p][1]) < 1e-6 else 'down to its place' if y[p][1] < 1e-9 else None)
            if abs(y['M'][1]-x['M'][1]) > 1e-7:
                c = None
                for f in (1,2,3,4):
                    if not c and low and over('finger',0,f'flange{f}',y['M'][0]) > 1e-4 and abs(low['W'][1]+T['finger']['z'][1]-H-T[f'flange{f}']['z'][0]-y['M'][1]) < 1e-6: c = 'finger below'
                if not c and y['M'][1] < x['M'][1] and (abs(H+T['collar']['z'][0]+gz-T['tube']['z'][1]-y['M'][1]) < 1e-6 or y['M'][1] < 1e-9): c = 'collar on the shaft'
                if not c and x['M'][1] < y['M'][1] <= x['M'][1]+.0101 and x['M'][1] >= .3-1e-6: c = 'ours: counterweight'
                note('sector rises or sinks',c)
    return sums,r.stderr.strip()[:200],len(P),{k:dict(v) for k,v in why.items()},[str(b)[:420] for b in bad[:6]],len(bad)
if __name__ == '__main__':
    if 'control' in sys.argv:
        with Pool(2) as pool: res = list(pool.map(check,['041999+58001' if h == CHEATS[5] else '100000-1' for h in CHEATS],CHEATS))
        for how,r in zip(CHEATS,res): print(f'{r[5]:4d} movements without a cause:',how,'|',{k:v['NO CAUSE'] for k,v in r[3].items() if 'NO CAUSE' in v})
        assert all(r[5] for r in res),'a cheat went unnoticed'; sys.exit()
    out = []
    with Pool(2) as pool:
        for sums,read,n,why,bad,m in pool.map(check,RUNS):
            print(f'\n{sums} = {read}: {n} positions, {sum(sum(v.values()) for v in why.values())} movements, {m} without a cause'); out.append(dict(sums=sums,read=read,positions=n,why=why,without_cause=m))
            for k,v in why.items(): print('  ',k+':',', '.join(f'{c} {t}' for c,t in sorted(v.items(),key=lambda t: -t[1])))
            for b in bad: print('   !!',b)
    json.dump(out,open('carriage-touch.json','w'),indent=1)
