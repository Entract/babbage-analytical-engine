"""Conservative running check against every solid added with the cage.
Use a full 360 degree sweep even where a wheel turns by less. Round bores
use the apothem and solid edges the circumradius of actual page polygons.
"""
import json,subprocess,math
from pathlib import Path
from collections import Counter
from functools import lru_cache
import numpy as np
from shapely.geometry import Polygon,Point
from shapely.affinity import translate,rotate
from shapely.ops import unary_union
here=Path(__file__).resolve().parent
data=subprocess.check_output(['node',str(here/'cage-run.mjs')]).splitlines()
init=json.loads(data[0])
parts,old,m=init['parts'],init['original'],init['model']
samples=[json.loads(line) for line in data[1:]]
cycles=Counter(s['kind'] for s in samples)
print(cycles,'poses, pieces',len(parts),flush=True)
origin=Point(0,0)
H=m['storey']
key=lambda q:q['name']+'@'+str(q['i'])
def stroke(q):
    b=q['body']
    if b=='inner':return b
    if b in ('c','S'):return 'S'
    if b in ('J','G','Jshaft','Gshaft'):return q['axis']
    if b=='pegs':return 'pegs'
    return 'rest'
def lift(q):
    return [q['inner'][1],q['G'],q['J'],q['S'],q['pegs'],0]
moves=np.array([lift(s['shafts']) for s in samples])
idx=['inner','G','J','S','pegs','rest']
# Simultaneous displacements, so a shaft and its own shoulder never
# separate by a fictitious stroke. Include the whole interval in between.
def ranges(moves):
    return {(a,b): (min(v),max(v)) for i,a in enumerate(idx) for j,b in enumerate(idx)
          for v in [moves[:,i]-moves[:,j]]}
travel=ranges(moves)
def rim(p):
    return np.linalg.norm(np.asarray(p.exterior.coords),axis=1).max()
class Solid:
    def __init__(self,q):
        self.q=q
        self.xy=np.array(m['axes'][q['axis']])
        self.z=np.array(q['z'])+H*q['i']
        self.base=Polygon(q['outline'],q['holes'])
        self.name=q['name']
        if not self.base.is_valid:
            raise ValueError(self.name+' bad polygon')
        self.slide=stroke(q)
        self.sweep=q['body'] in ('A0','A1','A2','A3','inner','S','L','J','G')
        if q['body']=='wedge':
            w=m['wedge']
            self.base=rotate(unary_union([translate(self.base,x) for x in (w['root'],w['outside'])]).convex_hull,
                             w['azimuth'],origin=(0,0))
        self.pts=np.array(self.base.exterior.coords)
        self.r=rim(self.base)
        self.ri=self.base.distance(origin)
        self.fixed=translate(self.base,*self.xy)
        self.v=self.pts+self.xy
        self.rad={}
    def radial(self,axis):
        if axis not in self.rad:
            xy=m['axes'][axis]
            self.rad[axis]=(self.fixed.distance(Point(xy)),np.linalg.norm(self.v-xy,axis=1).max())
        return self.rad[axis]
def axial(a,b,r):
    lo,hi=r[a.slide,b.slide]
    return max(b.z[0]-a.z[1]-hi,a.z[0]-b.z[1]+lo)
def planar(a,b):
    # A rim and its own web have the same transform at every step.
    # Testing them as independently rotating polygons would produce
    # a false clash at a shared faceted edge. Use the actual polygons.
    if classify(a,b)=='same casting':
        if a.fixed.intersection(b.fixed).area>1e-8:return -1
        return a.fixed.distance(b.fixed)
    if b.sweep and not a.sweep:a,b=b,a
    s=math.dist(a.xy,b.xy)
    if a.sweep:
        if b.sweep:return max(s-a.r-b.r,b.ri-s-a.r,a.ri-s-b.r)
        low,high=b.radial(a.q['axis'])
        return max(low-a.r,a.ri-high)
    if s>a.r+b.r+.45:return s-a.r-b.r
    gap=a.fixed.distance(b.fixed)
    if gap==0 and a.fixed.intersection(b.fixed).area>1e-8:return -1
    return gap
# All frame and stepped parts, including against each other. A rigid
# group can share stock. Still inspect its faces for unintended overlap.
p=[Solid(q) for q in parts]
def classify(a,b):
    if a.q['body']==b.q['body']=='frame':return 'fixed'
    if a.q['body']==b.q['body'] and a.q['i']==b.q['i']:return 'same casting'
    return 'frame' if 'frame' in (a.q['body'],b.q['body']) else 'rotating or lifting'
def check():
    total,candidates=Counter(),Counter()
    contact=set()
    gap={}
    errors={}
    for i,a in enumerate(p):
        for b in p[:i]:
            if not (a.q.get('cage') or b.q.get('cage')):continue
            category=classify(a,b)
            total[category]+=1
            z=axial(a,b,travel)
            if z>.45 or math.dist(a.xy,b.xy)>a.r+b.r+.45:continue
            candidates[category]+=1
            u=planar(a,b)
            if u>.45:continue
            pair=a.name+' / '+b.name
            if max(u,z)<-2e-7:
                errors[pair]=[category,round(u,8),round(z,8),key(a.q),key(b.q)]
            else:
                g=math.hypot(max(0,u),max(z,0))
                if g<2e-7:contact.add(pair)
                if g<gap.get(pair,[1])[0]:gap[pair]=[g,z,u]
    return dict(pairs=total,close=candidates,contacts=sorted(contact),errors=errors,
                gaps={k:[round(float(x),8) for x in v] for k,v in sorted(gap.items()) if v[0]>=2e-7})
result=check()
print('candidate problems',len(result['errors']))
for k,v in result['errors'].items():print(k,v)
print('contacts',len(result['contacts']))
print(sorted((v[0],k) for k,v in result['gaps'].items())[:18])
# Challenge the check with the discarded readings. Require a *real*
# intersection at a named height, not just overlapping full sweeps.
def one(group,name,i=0):
    return next(s for s in group if s.name==name and s.q['i']==i)
prior=[Solid(q) for q in old]
challenges={}
def trial(name,a,b,extra=0):
    z=a.z+extra
    height=min(z[1],b.z[1])-max(z[0],b.z[0])
    area=a.fixed.intersection(b.fixed).area
    assert min(height,area)>1e-8,name
    challenges[name]={'height':round(float(height),8),'planArea':round(area,8)}
trial('unregistered lock',one(prior,'lock0'),one(p,'F top 0'))
trial('lower wheel .01',one(p,'lock0'),one(p,'F top 0'),-.01)
trial('old peg stroke',one(p,'L upper collar'),one(p,'L floor'),m['lifts']['pegs'])
trial('old full carrier depth',one(prior,'peg carrier'),one(p,'L thrust 0'))
trial('d on original heights',one(p,'d arm 0'),one(p,'lock2'),1.700-one(p,'d arm 0').z[1])
from shapely.geometry import box
for j,name in enumerate(('b1','b2')):
    g=one(p,name+' guide 0',1)
    trial('flat support at '+name,one(prior,'c',1),g)
    # A full square extrapolated from the section reaches S.
    r=m['radii']['post']+(13 if j else 14)/186
    big=box(-r,-r,r,r).difference(Point(0,0).buffer(m['radii']['post']))
    g.fixed=translate(big,*g.xy)
    trial('guide extended behind '+name,g,one(p,'S head'),-.47)
    # Extruding the two visible verticals over the whole plan at this
    # height assigns horizontal stock in the rim to a vertical web.
    c=one(p,'c '+name+' riser')
    x=m['axes'][name][0]
    a,b=([-115,-74] if j else [62,117])
    c.fixed=one(prior,'c').fixed.intersection(box(x+a/186,0,x+b/186,8))
    trial('riser extended behind '+name,c,one(p,'S fine'))
print('faults caught',challenges)
result.update(cycles=cycles,solids=len(parts),poses=len(samples),placements=len(samples)*len(parts),
              travel={n:[float(moves[:,i].min()),float(moves[:,i].max())] for i,n in enumerate(idx)},
              originalOrDamaged=challenges,
              method='Inches. Swept radial and axial lower bounds per pair [3D, axial, planar]. A negative axis gap indicates overlap on that axis only. Groups on one casting tested at common angle. Challenges give actual intersecting height and section area before fitting. The square guide case puts S up, equivalent to moving the guide down.')
assert not result['errors']
(here/'cage-check.json').write_text(json.dumps(result,indent=2)+'\n')
