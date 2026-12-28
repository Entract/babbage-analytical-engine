"""Conservative limits against the new neighbours with both shafts moving.
A repeated bay either side covers all axial travel. Test the actual cap too.
"""
from pathlib import Path
import math, json, subprocess, sys
import numpy as np
from shapely import Polygon, Point
from shapely.affinity import translate, rotate
from shapely.ops import unary_union
here=Path(__file__).parent.resolve()
js="""
import {model} from '../carriage-1836/common.mjs';
import {framed} from '../transfer-1837/common.mjs';
import {layout,pieces} from '../../../machines/mill-1837/layout.mjs';
const {m,t,at}=layout(model,framed(),ARGS);
console.log(JSON.stringify({m,t,at,parts:pieces(m,2)}))
"""
def read(args):
    j=json.loads(subprocess.check_output(['node','--input-type=module','-e',js.replace('ARGS',json.dumps(args))],cwd=here))
    return (j[k] for k in ('m','t','at','parts'))

def audit(m,t,at,parts):
    H=m['storey']
    O=Point(0,0)
    def move(p):
        r=math.radians(at['angle'])
        return np.array(at['origin'])+np.array([[math.cos(r),-math.sin(r)],[math.sin(r),math.cos(r)]])@p
    allparts=[]
    class Body:
        def __init__(self,name,axis,point,geo,z,travel,spin,storey=0,side=False,body=None):
            self.name=name
            self.key=axis
            self.body=body or axis
            self.xy=point
            self.z=np.add(z,storey*H)
            self.range=travel
            self.spin=spin
            self.side=side
            self.i=storey
            geo=geo.buffer(0)
            self.r=np.linalg.norm(np.asarray(geo.exterior.coords),axis=1).max()
            self.hole=geo.distance(O)
            self.fixed=translate(geo,*point)
            allparts.append(self)
        def gap(a,b):
            d=math.dist(a.xy,b.xy)
            if d>a.r+b.r:return d-a.r-b.r
            if a.spin and b.spin:return max(d-a.r-b.r,b.hole-d-a.r,a.hole-d-b.r)
            if b.spin:a,b=b,a
            if a.spin:
                return max(b.fixed.distance(Point(a.xy))-a.r,a.hole-np.linalg.norm(np.asarray(b.fixed.exterior.coords)-a.xy,axis=1).max())
            g=a.fixed.distance(b.fixed)
            return -1 if g==0 and a.fixed.intersection(b.fixed).area>1e-8 else g
    for p in parts:
        k=p['body']
        geo=Polygon(p['outline'],p['holes'])
        if k=='wedge':
            w=m['wedge']
            geo=rotate(unary_union([translate(geo,x) for x in (w['root'],w['outside'])]).convex_hull,w['azimuth'],origin=(0,0))
        v={'pegs':(0,.5),'inner':(-.43,.43),'J':(-1.1,1.1),'G':(-1.1,1.1),'Jshaft':(-1.1,1.1),'Gshaft':(-1.1,1.1)}.get(k,(0,0))
        spin=k in ('J','G','inner','L') or k.startswith('A')
        Body(p['name'],p['axis'],move(m['axes'][p['axis']]),rotate(geo,at['angle'],origin=(0,0)),p['z'],v,spin,p['i'],True,k)
    for k,b in t['bodies'].items():
        axis={'pin0':'D','pin1':'D','M':'G','Dshaft':'D','Eshaft':'E','Slift':'S','Sshaft':'S'}.get(k,k)
        for q in b['solids']:
            name=q['part']+str(q['k'])
            xy=np.array(t['axes'].get(axis,[0,0]))
            v={'pin0':(0,1),'pin1':(0,1),'W':(0,1),'M':(0,1),'G':(-.6,0),
               'E':(0,.65),'Eshaft':(0,.65),'N':(-.29,.29),'P':(0,.57),'Dshaft':(-.4,.4),
               'S':(0,.5),'Slift':(0,.5)}.get(k,(0,0))
            spin=k in ['D','pin0','pin1','M','G','E','N','P','S','Dshaft','K','A']
            g=translate(Polygon(q['outline'],q['holes']),*-xy)
            for i in range(-1,4):Body(name,k,xy,g,q['z'],v,spin,i)
    hits={}
    local={}
    count=0
    nearest={}
    for i,a in enumerate(allparts):
        for b in allparts[:i]:
            axis_pair=False
            if a.side==b.side:
                if a.side:
                    if not {a.key,b.key}.intersection({'L','G','J'}):continue
                    if a.key==b.key:
                        if a.key!='L' or a.body==b.body:continue
                        axis_pair=True
                elif not {a.key,b.key}.intersection({'S','Slift'}):continue
                elif a.key in ('S','Slift','Sshaft') and b.key in ('S','Slift','Sshaft'):
                    if a.key==b.key:continue
                    axis_pair=True
            count+=1
            g=max(a.z[0]+a.range[0]-b.z[1]-b.range[1],b.z[0]+b.range[0]-a.z[1]-a.range[1])
            if axis_pair and a.range==b.range:
                g=max(a.z[0]-b.z[1],b.z[0]-a.z[1])
            if g>.1:continue
            r=a.gap(b)
            if r>.1:continue
            pair=a.name+' / '+b.name
            if axis_pair and g<0:local[pair]=min(local.get(pair,10),round(float(r),7))
            if max(g,r)<-1e-6:
                # Only working contacts tested separately on the moving
                # outlines in motion.mjs may survive the sweep.
                allowed={'L fine / J','S_big0 / L head','S_big0 / L foot','S_long0 / G','G0 / S_long0',
                         'S_big0 / C_teeth0','peg0 / L floor','peg1 / L floor'}
                allowed.update(k+' / A'+str(j) for k in 'GJ' for j in range(1,5))
                upper={'S_big0 / C_drum'+str(j) for j in (2,3,4)}
                expected=1 if pair in upper or pair=='S_big0 / L foot' else 0
                assert pair in allowed|upper and b.i-a.i==expected,(pair,a.i,b.i,r,g)
                hits[pair]=(round(float(r),5),round(float(g),5),a.i,b.i)
            else:nearest[pair]=min(math.hypot(max(0,g),max(0,r)),nearest.get(pair,10))
    return dict(angle=at['angle'],count=count,candidates=hits,local=local,nearest=sorted((r,n) for n,r in nearest.items())[:10])
if __name__=='__main__':
    args=json.loads(sys.argv[1]) if len(sys.argv)>1 else {}
    result=audit(*read(args))
    print(result['angle'],result['count'])
    for k,v in result['candidates'].items():print(k,*v)
    print(result['nearest'][:6])
    print(result['local'])
    if not args:
        assert len(result['candidates'])==19
        (here/'space.json').write_text(json.dumps(result,indent=2)+'\n')
