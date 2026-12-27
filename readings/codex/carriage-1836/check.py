"""Exhaustive pose check. Use sweep.meet on every possible pair, including u.
Cache by the two actual planar transforms after testing the height interval.
Neither the known pushing pairs nor the arms and lugs are exempted.
"""
from functools import lru_cache
from collections import Counter
import json
import sys
import os
import subprocess
from pathlib import Path
import numpy as np
from shapely import affinity as af
HERE = Path(__file__).resolve().parent
BASE = HERE.parents[1] / 'claude'
sys.path.insert(0,str(BASE))
os.chdir(BASE)
import sweep
sweep.DEEP = .02
Q = [q.copy() for q in sweep.Q if q['body'] not in {'R','Slift','count','A'}]
for q in Q:
    if (q['part'],q['k'])==('E_fork',1):
        q['g']=q['g'].buffer(-.5/152,join_style=2)
    if q['part']=='E_springs' and q['k'] in (4,5):
        c=np.array(q['g'].exterior.coords)
        q['root']=tuple(c[np.linalg.norm(c-sweep.AX['E'],axis=1).argmax()])
assert any(q['body']=='Dshaft' for q in Q)
bodies=sorted(set(q['body'] for q in Q))
ids=[bodies.index(q['body']) for q in Q]

@lru_cache(maxsize=18000)
def at(i,t):
    q=Q[i]
    a,leaf=t
    g=q['g']
    if leaf:
        g=af.rotate(g,leaf,origin=q['root'])
    if a:
        g=af.rotate(g,a,origin=sweep.AX[sweep.PIVOT[q['body']]])
    return g,g.bounds

@lru_cache(maxsize=1536)
def place(state,leaves):
    turns=[]
    boxes=[]
    for i,(q,k) in enumerate(zip(Q,ids)):
        a,z=state[k]
        t=(a,leaves[q['k']-4] if 'root' in q else 0)
        turns.append(t)
        x,y,u,v=at(i,t)[1]
        boxes.append([x,y,q['z'][0]+z,u,v,q['z'][1]+z])
    return turns,np.asarray(boxes)

def key(p,j):
    a=p['shafts']
    state=dict(p['storeys'][j],Dshaft=a['D'],Eshaft=a['E'],G=a['G'],K=a['K'])
    return tuple(tuple(state.get(n,(0,0))) for n in bodies),tuple(p['leaves'][j])

def candidate_pairs(same):
    # Reject only pairs with disjoint swept z ranges over the whole cycle.
    limits={'Dshaft':(-.4,0),'P':(0,.57),'N':(-.29,.29),'G':(-.6,0),
            'M':(0,.601),'W':(0,.564),'pin0':(0,.564),'pin1':(0,.564),
            'E':(0,.65),'Eshaft':(0,.65)}
    span=[(q['z'][0]+limits.get(q['body'],(0,0))[0],
           q['z'][1]+limits.get(q['body'],(0,0))[1]) for q in Q]
    up=0 if same else sweep.UP
    return np.array([(i,j) for i,(a,b) in enumerate(span) for j,(c,d) in enumerate(span)
                     if (not same or i<j and ids[i]!=ids[j]) and b>c+up and d+up>a],int).T

pairs=[candidate_pairs(True),candidate_pairs(False)]
def scan(name):
    seen=set()
    stats=Counter()
    bad=[]
    def visit(a,b,h,step,stage,level):
        turns,A=place(*a)
        turns2,B=place(*b)
        i,j=pairs[h]
        offset=sweep.UP*h
        hit=((A[i,0]<B[j,3]) & (A[i,3]>B[j,0]) & (A[i,1]<B[j,4]) & (A[i,4]>B[j,1])
             & (np.minimum(A[i,5],B[j,5]+offset)-np.maximum(A[i,2],B[j,2]+offset)>sweep.HIGH))
        stats['adjacent' if h else 'same']+=1
        stats['box candidates']+=int(hit.sum())
        for u,v in zip(i[hit].tolist(),j[hit].tolist()):
            k=(u,turns[u],v,turns2[v],h)
            if k in seen:continue
            seen.add(k)
            g,bb=at(u,turns[u])
            w,cc=at(v,turns2[v])
            X=(Q[u],g,A[u,2],A[u,5],bb)
            Y=(Q[v],w,B[v,2],B[v,5],cc)
            r=sweep.meet([X],[Y],offset,False) if h else sweep.meet([X,Y],[X,Y],0,True)
            if r:bad.append([step,stage,level,r])
    source=subprocess.check_output(['node',str(HERE/'stream.mjs'),name])
    for step,line in enumerate(source.splitlines()):
        p=json.loads(line)
        keys=[key(p,j) for j in range(len(p['storeys']))]
        for j,k in enumerate(keys):
            visit(k,k,0,step,p['stage'],j)
            if j:visit(keys[j-1],k,1,step,p['stage'],j-1)
    result=dict(poses=step+1,counts=dict(stats),unique=len(seen),interferences=len(bad),examples=bad[:4])
    print(name,result,flush=True)
    return result

results={k:scan(k) for k in ('plus','minus','other')}
if '--save' in sys.argv:
    (HERE/'sweep.json').write_text(json.dumps(results,indent=2,default=float)+'\n',encoding='utf-8')
assert not any(r['interferences'] for r in results.values())
