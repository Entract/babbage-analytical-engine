"""Independent GEOS audit of complete poses. Run at repository root with Python and Shapely 2."""
import json,subprocess,sys
from pathlib import Path
from collections import defaultdict, Counter
from functools import lru_cache
import numpy as np
from shapely import affinity as af
from shapely.geometry import Polygon
from shapely.prepared import prep

here=Path(__file__).resolve().parent
variant=sys.argv[1:]
raw=subprocess.check_output(['node',str(here/'stream.mjs'),*variant]).splitlines()
first=json.loads(raw[0])
parts,m=first['parts'],first['model']
samples=[json.loads(line) for line in raw[1:]]
del raw,first
cases=Counter(v['kind'] for v in samples)
print(cases,len(parts),'pieces',flush=True)
seq=np.array([v['kind'] for v in samples])
T=len(seq)
successor=np.r_[False,seq[1:]==seq[:-1]]
def key(p):return p['body']+':'+str(p['i'])
def owner(p):
    b=p['body']
    return b if b in ('c','pegs','wedge','inner') else key(p)
def pos(p):
    # The common transform of the lowest fixed frame is all zeroes.
    # Preserve fractional centres when its guides are placed off-axis.
    d=np.array([v['tr'][key(p)] for v in samples],dtype=float)
    if p['body']!='wedge':d[:,2:]=m['axes'][p['axis']]
    return d
D=[pos(p) for p in parts]
Z=[d[:,1,None]+p['z'] for p,d in zip(parts,D)]
# Round bodies on their axes don't depend on tessellation phase.
C=[np.array(p['outline']) for p in parts]
R=[max(np.linalg.norm(q,axis=1)) for q in C]
def central_hole(p):
    for h in p['holes']:
        if Polygon(h).contains(origin):return min(np.linalg.norm(h,axis=1))
    return 0
from shapely.geometry import Point
origin=Point(0,0)
bore=[central_hole(p) for p in parts]
def shapeid(i):
    p=parts[i]
    if 'row' in p:return p['row']+str(p.get('skip',''))
    return p['name']
base={}
for i,p in enumerate(parts):
    name=shapeid(i)
    if name not in base:
        q=Polygon(p['outline'],p['holes'])
        if not q.is_valid:q=q.buffer(0)
        base[name]=q
def angle(i,a):
    p=parts[i]
    if 'skip' in p:return round(a%360,7)
    if 'row' in p:return round(a%(360/m['rows'][p['row']]['count']),7)
    if p['name']=='L floor':return round(a%(360/m['L']['pegs']['count']),7)
    if p['name'] in ['S web','S sleeve','L hub','L roof']:return 0
    return round(a%360,7)
@lru_cache(maxsize=4000)
def geom(name,angle,x,y):
    return af.translate(af.rotate(base[name],angle,origin=(0,0)),x,y)
tol=.00006
@lru_cache(maxsize=3000)
def reduced(name,a,x,y):
    return prep(geom(name,a,x,y).buffer(-tol,quad_segs=2))
@lru_cache(maxsize=120000)
def compare(a,b):
    # Return 0 for penetration, otherwise actual nearest distance.
    x,y=geom(*a),geom(*b)
    if x.intersects(y):
        return -1 if reduced(*a).intersects(y) else 0
    return x.distance(y)
def spec(i,k,prev=False):
    a=D[i][k-int(prev),0]
    x,y=D[i][k,2:]
    return (shapeid(i),angle(i,a),round(x,7),round(y,7))
def axial_peg(i,j,k):
    # The hole and the peg are round. Evaluate angular displacement at
    # every change in taper, not against a full shank in a conical bore.
    if parts[j]['name']=='L floor':i,j=j,i
    p=m['L']['pegs']
    floor,peg=parts[i],parts[j]
    _,_,x,y=D[i][k]
    d=D[j][k,1]-D[i][k,1]
    u,v,z=peg['cone']
    a=np.deg2rad(D[i][k,0])
    centres=np.array([np.mean(h,axis=0) for h in floor['holes'][1:]])
    q=[u*np.cos(a)+v*np.sin(a),v*np.cos(a)-u*np.sin(a)]
    sep=min(np.linalg.norm(centres-q,axis=1))
    z0,z1=peg['z']
    def room(t):
        outer=np.interp(t,[floor['z'][0],floor['lip']],[floor['mouth'],p['throat']])
        shaft=np.interp(t-d,[z,z1],[p['shaft'],0])
        return outer-shaft-sep
    return min(room(t) for t in (floor['z'][0],floor['lip'],z+d,z1+d) if t<=z1+d and t>=floor['z'][0]-1e-8)
causes=defaultdict(lambda:defaultdict(set))
changed={}
for i,p in enumerate(parts):
    if p['body'] not in ['inner','c','wedge','pegs']:
        changed[key(p)]=successor & (abs(np.diff(D[i][:,0],prepend=0))>1.e-6)
drivers={'inner','wedge','pegs'}
faults=Counter()
near=Counter()
checks=pairs=0
examples={}
def fail(i,j,k):
    a,b=parts[i],parts[j]
    which=a['name']+' / '+b['name']
    faults[which]+=1
    examples.setdefault(which,[k.item(),samples[k]['kind'],samples[k]['stage'],key(a),key(b)])
for i,p in enumerate(parts):
    for j in range(i):
        q=parts[j]
        if owner(p)==owner(q):continue
        pairs+=1
        same=p['axis']==q['axis'] and 'wedge' not in (p['body'],q['body'])
        if same and (R[i]<=bore[j]+1e-7 or R[j]<=bore[i]+1e-7):continue
        if not same and 'wedge' not in (p['body'],q['body']) and np.linalg.norm(D[i][0,2:]-D[j][0,2:])>R[i]+R[j]+tol:continue
        z=np.minimum(Z[i][:,1],Z[j][:,1])-np.maximum(Z[i][:,0],Z[j][:,0])
        live=z>1.e-7
        if not same:live&=np.linalg.norm(D[i][:,2:]-D[j][:,2:],axis=1)<=R[i]+R[j]+tol
        if not np.any(live):continue
        checks+=int(sum(live))
        cone='L floor' in [p['name'],q['name']] and ('cone' in p or 'cone' in q)
        # Repeated poses with the same outlines have the same verdict.
        for k in np.flatnonzero(live):
            if cone:
                gap=axial_peg(i,j,k)
                if gap< -tol:fail(i,j,k)
                if abs(gap)<tol:
                    floor=i if 'cone' in q else j
                    if D[i if 'cone' in p else j][k,1]>D[i if 'cone' in p else j][k-1,1]:
                        causes[k]['pegs'].add(key(parts[floor]))
                continue
            a,b=spec(i,k),spec(j,k)
            gap=compare(a,b)
            if gap<0:fail(i,j,k)
            if gap>tol:continue
            for u,v,va,vb in [(i,j,a,b),(j,i,b,a)]:
                label=key(parts[u])
                if label not in changed or not changed[label][k]:continue
                # A stationary adjacent face isn't a cause. The other body
                # has to move and the old angle must be obstructed now.
                if abs(D[v][k]-D[v][k-1]).max()<1.e-7:continue
                before=geom(*spec(u,k,True))
                if before.intersects(geom(*vb)):
                    causes[k][owner(parts[v])].add(label)
                    near[parts[v]['name']+' -> '+parts[u]['name']]+=1
# Two wheels touching each other are not a cause by themselves. Require
# a continuous path back to a moving arm, a peg or a closing wedge.
proof=defaultdict(lambda:np.zeros(T,bool))
for k,edges in causes.items():
    seen=set(drivers)
    queue=list(drivers)
    while queue:
        for b in edges.get(queue.pop(),()):
            if b not in seen:
                seen.add(b)
                proof[b][k]=True
                queue.append(b)
missing={};movements=0
for label,change in changed.items():
    movements+=int(change.sum())
    miss=np.flatnonzero(change & ~proof[label])
    if len(miss):missing[label]=[len(miss),int(miss[0]),str(samples[miss[0]]['stage'])]
result=dict(cycles=cases,pieces=len(parts),pairs=pairs,checks=checks,tolerance=tol,
            movements=movements,contacts=near,unexplained=missing,penetrations=faults,first=examples)
print('checks',checks,'motions',movements,'miss',missing,'faults',faults,'first',examples,flush=True)
if 'challenge' in variant:
    assert faults and missing
else:
    prefix='cage-' if 'framed' in variant else ''
    (here/(prefix+('audit-cut.json' if 'cut' in variant else 'audit.json'))).write_text(json.dumps(result,indent=2)+'\n')
    if faults or missing:raise SystemExit(1)
