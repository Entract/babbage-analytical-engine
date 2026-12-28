"""An envelope gauge, not a new joint. Angles clockwise from sheet right."""
from pathlib import Path
import json
import subprocess
import itertools
import numpy as np
import shapely
from shapely import Polygon
from shapely.affinity import translate, rotate
from shapely.ops import unary_union

here = Path(__file__).resolve().parent
js = """
import {pieces} from '../../../machines/transfer-1837/pieces.mjs';
import {framed} from './common.mjs';
const m=framed();
console.log(JSON.stringify({m,solids:pieces(m,10)}));
"""
data = json.loads(subprocess.check_output(['node','--input-type=module','-e',js],cwd=here))
m,solids=data['m'],data['solids']
cm=json.loads((here/'../../claude/model.json').read_text(encoding='utf-8'))
L=np.array(m['axes']['L'])
H=m['storey']
angles=np.arange(3600)*.1
unit=np.array([np.cos(np.deg2rad(angles)),np.sin(np.deg2rad(angles))]).T
positions=[0,*m['lifts']['selector']]
settings=list(itertools.product(positions,positions,[0,m['lifts']['S']]))
def radius(name):
    t=cm['bodies'][name]['solids'][0]
    return np.linalg.norm(np.array(t['outline'])-cm['axes'][name],axis=1).max()

def arcs(ok):
    if ok.all():return [[0,359.9]]
    left=np.where(ok & ~np.roll(ok,1))[0]
    right=np.where(ok & ~np.roll(ok,-1))[0]
    return [[round(angles[i],1),round(angles[right[np.argmin((right-i)%len(ok))]],1)] for i in left]

# All rotating pieces swept to their full external circle. Include both end
# settings of the wedges, the full travel of the inner spindle and of the pegs.
def gauge(d,r):
    centres=L+d*unit
    pts=shapely.points(centres)
    rows=[]
    cache={}
    for q in solids:
        xy=m['axes'][q['axis']]
        b=q['body']
        motion=b if b in ('J','G') else 'S' if b in ('S','c') else q['axis'] if b.endswith('shaft') else '-'
        key=q['name']
        if key not in cache:
            path=np.asarray(q['outline'])
            if b in ('wedge','frame','c'):
                poly=Polygon(path,q['holes'])
                if b=='wedge':
                    w=m['wedge']
                    poly=rotate(unary_union([translate(poly,x) for x in [w['root'],w['outside']]]).convex_hull,
                                w['azimuth'],origin=(0,0))
                gap=shapely.distance(pts,translate(poly,*xy))-r
            else:
                gap=np.linalg.norm(centres-xy,axis=1)-np.linalg.norm(path,axis=1).max()-r
            cache[key]=gap
        z=np.array(q['z'])+H*q['i']
        if b=='inner':z += [-.43,.43]
        if b=='pegs':z[1]+=m['cage']['lifts']['pegs']
        rows.append((key,q['i'],motion,z,cache[key]))
    return rows

def check(rows,band,z,i):
    a,b=np.array(z)+H*i
    masks=[]
    worst=np.full(len(unit),100.)
    stops=set()
    for G,J,S in settings:
        mask=np.ones(len(unit),bool)
        for key,k,motion,(lo,hi),gap in rows:
            if key=='L '+band and k==i:continue
            u={'G':G,'J':J,'S':S,'-':0}[motion]
            if min(b,hi+u)-max(a,lo+u)<=1e-8:continue
            mask &= gap>1e-7
            np.minimum(worst,gap,out=worst)
            if gap[900]<=1e-7:stops.add(key)
        masks.append(mask)
    common=worst>1e-7
    return dict(level=i,common=arcs(common),minimumFree=round(min(x.sum() for x in masks)*.1,1),
                maximumFree=round(max(x.sum() for x in masks)*.1,1),downMargin=round(worst[900],6),
                downBlocks=sorted(stops),bestAngle=round(angles[worst.argmax()],1),best=round(worst.max(),6))

report={}
for part,d,bands in [
    ('S',3.838,[('head',m['L']['head']),('foot',m['L']['foot']),('head',[3.039,3.401]),
                ('foot',[3.539-H,3.901-H])]),
    ('P',2.8,[('fine',[2.465,2.766]),('fine',[1.895,2.196])])]:
    r=radius(part)
    rows=gauge(d,r)
    for name,z in bands:
        z=[round(v,5) for v in z]
        levels=range(11 if name=='foot' else 10)
        values=[check(rows,name,z,i) for i in levels]
        key=part+' '+name+' '+str(z)
        report[key]=dict(radius=float(r),distance=d,states=len(settings),levels=values)
        print(key, len(values), 'first, middle, last', [v['common'] for v in (values[0],values[4],values[-1])],
              min(x['downMargin'] for x in values),values[4]['downBlocks'])
# Pure height checks for the two different raising strokes.
for key,band in [('down',m['S']['head']),('up',[z+m['lifts']['S'] for z in m['S']['head']]),
                 ('S32 down',[3.039,3.401]),('S32 up',[3.539,3.901]),('P raised',[2.465,2.766])]:
    report[key]={}
    for face,add in [('head',0),('foot',H),('fine',0)]:
        a,b=m['L'][face] if face!='fine' else [m['L']['foot'][1],m['L']['head'][0]]
        report[key][face]=round(max(0,min(band[1],b+add)-max(band[0],a+add)),6)
    print(key,report[key])
(here/'approach.json').write_text(json.dumps(report,indent=2)+'\n',encoding='utf-8')
