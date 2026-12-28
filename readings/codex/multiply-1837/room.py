"""Cross-machine prisms only. No guessed material at the edge of Plate 13.
First bound every nonmate for the full travel, then test actual poses.
"""
import json,sys,subprocess
from pathlib import Path
import numpy as np
from shapely import Polygon, Point
from shapely.affinity import translate, rotate

here=Path(__file__).parent.resolve()
js="""
import {model as t} from '../carriage-1836/common.mjs';
import {framed} from '../transfer-1837/common.mjs';
import {pieces} from '../../../machines/transfer-1837/pieces.mjs';
import {placement} from '../../../machines/multiply-1837/contact.mjs';
const m=framed();
console.log(JSON.stringify({m,t,p:placement(t,m),solids:pieces(m,5)}))
"""
data=json.loads(subprocess.check_output(['node','--input-type=module','-e',js],cwd=here))
m,t,p,solids=[data[k] for k in ('m','t','p','solids')]
H=t['storey']
assert H==m['storey']
def poly(xy):
    # Discard interior openings for the nonmate clearance test.
    return Polygon(xy).buffer(0)
def span(points):
    return float(np.linalg.norm(points,axis=1).max())
def transform(polygon,a,centre):
    return translate(rotate(polygon,a,origin=(0,0)),*centre)
def turn(v,a):
    a=np.deg2rad(a)
    return np.array(v) @ np.array([[np.cos(a),np.sin(a)],[-np.sin(a),np.cos(a)]])
# Mobile parts have a distance allowance equal to their swept radius.
# For fixed parts use their full outlines. A wedge slides radially.
car=[]
for key,body in t['bodies'].items():
    for s in body['solids']:
        axis={'pin0':'D','pin1':'D','M':'G','Dshaft':'D','Eshaft':'E'}.get(key,key)
        centre=t['axes'].get(axis)
        xy=np.array(s['outline'])
        if key in ['D','pin0','pin1','M','G','E','N','P','S','Dshaft','K','A']:
            geo,R=Point(*centre),span(xy-centre)
        else:
            geo,R=poly(xy),0.
        v={'pin0':(0,1),'pin1':(0,1),'W':(0,1),'M':(0,1),'G':(-.6,0),
           'E':(0,.65),'Eshaft':(0,.65),'N':(-.29,.29),'P':(0,.57),'Dshaft':(-.4,.4)}.get(key,(0,0))
        car.append((s['part']+'['+str(s['k'])+']',geo,R,np.add(s['z'],v)))
frame=0
top=0
travel={}
nearest=[]
mates=[]
tests=0
for q in solids:
    name,key=q['name'],q['body']
    centre=p['origin']+turn(m['axes'][q['axis']],p['angle'])
    xy=np.array(q['outline'])
    assert max(q.get('edgeScale',[1]))<=1
    if key=='wedge':
        geo,R=Point(*centre),m['wedge']['outside']+span(xy)
    elif key in ('frame','c','pegs') or key.endswith('shaft'):
        geo,R=transform(poly(xy),p['angle'],centre),0.
    else:
        geo,R=Point(*centre),span(xy)
    lift={'inner':(-.43,.43),'G':(-1.1,1.1),'J':(-1.1,1.1),'Gshaft':(-1.1,1.1),
          'Jshaft':(-1.1,1.1),'pegs':(0,.5),'c':(0,.47),'S':(0,.47)}.get(key,(0,0))
    z=np.add(q['z'],lift)+q['i']*H
    travel[key]=lift
    top=max(top,z[1])
    frame+=int(q.get('cage',False))
    for label,geom,r,h in car:
        gap=geo.distance(geom)-R-r
        for i in range(7): # includes the level touching the cap and one completely above
            low,high=h+i*H
            vertical=max(z[0]-high,low-z[1])
            tests+=1
            if gap<0 and vertical<0:
                mates.append((name,q['i'],label,i))
            else:
                nearest.append((float(np.hypot(max(0,gap),max(0,vertical))),name,q['i'],label,i))
above=min(h[0] for _,_,_,h in car)+7*H-top
assert above>0
assert sorted(mates)==[('L head',i,'S_big[0]',i) for i in range(5)],mates
report=dict(transfer=len(solids),ofWhichCage=frame,carriagePerLevel=len(car),crossPairs=tests,
            possible=mates,nearest=sorted(nearest)[:12],higherClearance=above)
print(len(mates),'possible pairs',min(nearest))
if '--rest' in sys.argv:sys.exit(0)

poses=json.loads(subprocess.check_output(['node','poses.mjs'],cwd=here))
for body,limits in travel.items():
    k={'c':'S','Gshaft':'G','Jshaft':'J'}.get(body,body)
    if k not in poses['travel']:continue
    low,high=poses['travel'][k]
    assert limits[0]<=low and high<=limits[1],(k,low,high)
assert poses['travel']['hold']==[0,1]
q=next(k for k in t['bodies']['S']['solids'] if k['part']=='S_big' and k['k']==0)
h=next(k for k in solids if k['name']=='L head')
z=min(q['z'][1],h['z'][1])-max(q['z'][0],h['z'][0])
assert z>0
S=poly(np.array(q['outline'])-t['axes']['S'])
L=poly(h['outline'])
angles=poses.pop('angles')
worst=[0,None]
above=0
# Outer polygons suffice. Neither reaches the bore of its neighbour.
for s,l in angles:
    a=transform(S,s,t['axes']['S'])
    b=transform(L,l+p['angle'],p['L'])
    area=a.intersection(b).area
    if area>worst[0]:worst=[area,[s,l]]
    above+=int(area>1e-8)
print(len(angles),'different pairs, worst area (square inch) and angles',worst)
print(poses['neutral'],poses['travel'])
assert worst[0]<1e-8
report.update(poses,commonHeight=z,posePairs=sum(5*r['poses'] for r in poses['tests']),
              distinct=len(angles),worstArea=worst,above1e_8=above)
(here/'room.json').write_text(json.dumps(report,indent=2)+'\n',encoding='utf8')
