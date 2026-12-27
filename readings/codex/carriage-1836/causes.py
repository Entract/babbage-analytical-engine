"""Independent cause audit for clearing and subtraction, after Claude's carry_touch.py.
Only the model, output poses and declared shaft motions cross the boundary.
"""
from pathlib import Path
from functools import lru_cache
from collections import Counter
import json
import subprocess
import sys
import copy
import math
import numpy as np
from shapely import affinity as af
from shapely.geometry import Polygon
from shapely import prepare

HERE=Path(__file__).resolve().parent
M=json.loads((HERE.parents[1]/'claude/model.json').read_text(encoding='utf-8'))
H=M['storey']
AX=M['axes']
pivot={'M':'G','pin0':'D','pin1':'D','Dshaft':'D','Eshaft':'E'}
pieces={}
for body in ('D','Dshaft','M','S','P','W','K','G','E','N','pin0','pin1','Eshaft'):
    for s in M['bodies'][body]['solids']:
        name=s['part']+str(s['k'])
        g=Polygon(s['outline'],s['holes']).buffer(0)
        if name=='E_fork1':g=g.buffer(-.5/152,join_style=2)
        pieces[name]=g,s['z'],AX[pivot.get(body,body)]
@lru_cache(maxsize=20000)
def at(k,a):
    g,z,c=pieces[k]
    q=af.rotate(g,a,origin=c)
    prepare(q)
    return q
@lru_cache(maxsize=50000)
def crosses(p,a,q,b):
    g,h=at(p,a),at(q,b)
    return g.intersects(h) and g.intersection(h).area>1e-12
def press(q,old,new,z,p,a,h):
    u,v=pieces[p][1],pieces[q][1]
    if min(u[1]+h,v[1]+z)-max(u[0]+h,v[0]+z)<1e-7:return False
    if not crosses(p,a,q,old):return False
    g,r=at(p,a),at(q,new)
    return g.distance(r)<2e-4 and g.intersection(r).area<1e-7
def supports(p,a,h,q,b,z):
    return abs(pieces[p][1][1]+h-pieces[q][1][0]-z)<1e-7 and crosses(p,a,q,b)
# Read the tips and measure whether an actual spring goes down a slope.
def polar(k):
    pts=np.array(pieces[k][0].exterior.coords)-AX['E']
    return np.degrees(np.arctan2(pts[:,1],pts[:,0])),np.linalg.norm(pts,axis=1)
angles,radii=polar('E_detent0')
tips=[a[r.argmin()] for a,r in map(polar,['E_springs4','E_springs5'])]
def downhill(old,new):
    for tip in tips:
        r=lambda a:np.interp(tip+a,angles,radii,period=360)
        if r(new)<r(old)-1e-9:return True
    return False

def inspect(old,p,sign):
    why=[]
    st=p['stage']
    def note(motion,cause):
        why.append((motion,cause or 'unexplained'))
    for body,coords in p['shafts'].items():
        for axis,value in enumerate(coords):
            delta=value-old['shafts'][body][axis]
            if abs(delta)<1e-10:continue
            allowed={
                ('K',0):{'K opens':.05,'K closes':-.05},
                ('D',0):{'u turns':.1875,'u returns':.1875},
                ('D',1):{'u sinks':-.01,'u rises':.01},
                ('N',1):{'N rises':.01,'N sinks':-.01,'N levels':-sign*.01},
                ('G',0):{'G turns':sign*.25,'G returns':-sign*.25},
                ('G',1):{'G lowers':-.01,'G rises':.01},
                ('E',1):{'E rises':.01,'E lowers':-.01}
            }.get((body,axis),{}).get(st,0)
            note('shaft '+body,'input' if delta*allowed>0 and abs(delta)<=abs(allowed)+1e-8 else None)
    a,az=p['shafts']['D']
    g,gz=p['shafts']['G']
    k=p['shafts']['K'][0]
    for j,(x,y) in enumerate(zip(old['storeys'],p['storeys'])):
        prev=p['storeys'][j-1] if j else None
        def moved(b):return abs(y[b][0]-x[b][0])>2e-5
        def raised(b):return abs(y[b][1]-x[b][1])>1e-7
        def pushed(q,b,p,driver):
            return press(q,x[b][0],y[b][0],y[b][1],p,*driver)
        d=y['D'][0]
        if moved('D'):
            cause=None
            for i in range(1,5):
                if pushed('F_inner'+str(i),'D','F_finger0',(a,az)):
                    cause='u against lug '+str(i);break
            if not cause and pushed('F_gear0','D','G0',y['P']):cause='P'
            if not cause and pushed('F_lock0','D','lever10',(k,0)):cause='K'
            note('D',cause)
        if moved('P'):
            cause=None
            if pushed('G0','P','S_long0',y['S']):cause='S'
            elif pushed('G0','P','F_gear0',y['D']):cause='D'
            elif (st=='P rises' and 2.385<2.196+y['P'][1]<=2.47501
                  and crosses('G0',x['P'][0],'F_gear0',d)
                  and at('G0',y['P'][0]).intersection(at('F_gear0',d)).area <
                      at('G0',x['P'][0]).intersection(at('F_gear0',d)).area):
                cause='lower bevel of D'
            note('P',cause)
        if raised('P'):
            delta=y['P'][1]-x['P'][1]
            note('P height','input' if abs(delta-{'P rises':.01,'P lowers':-.01}.get(st,0))<1e-8 else None)
        if moved('S'):
            cause=None
            if pushed('S_big0','S','C_teeth0',y['M']):cause='M'
            elif pushed('S_long0','S','G0',y['P']):cause='P'
            elif st in ('S turns','S enters'):
                rate=-22.5/144*(sign if st=='S turns' else 1)
                if abs(y['S'][0]-x['S'][0]-rate)<1e-8:cause='input'
            elif (st=='E rises' and raised('M') and 3.039<2.951+y['M'][1]<=3.1561
                  and crosses('S_big0',x['S'][0],'C_teeth0',g)):
                cause='M bevel'
            note('S',cause)
        n,e=y['N'][0],y['E'][0]
        fork=at('lever22',n).distance(at('E_fork1',e))<2e-4
        pull=moved('E') and downhill(x['E'][0],e)
        spring_drives=False
        if moved('N'):
            cause=None
            for block,arm in [('F_cams0','lever20'),('F_cams1','lever20'),('F_cams20','lever21'),('F_cams21','lever21')]:
                if pushed(arm,'N',block,y['D']):cause=block;break
            if not cause and fork and pull:
                cause='e drawn by spring'
                spring_drives=True
            if not cause and st=='N returns' and abs(n)<abs(x['N'][0]):cause='external return'
            note('N',cause)
        if moved('E'):
            cause=None
            if not spring_drives and moved('N') and pushed('E_fork1','E','lever22',y['N']):cause='fork'
            elif pull:cause='spring'
            elif (moved('N') and fork and not spring_drives and
                  (n-x['N'][0])*(e-x['E'][0])<0):cause='moving fork wall'
            note('E',cause)
        if raised('W'):
            w=y['W'][1]
            cause=None
            if supports('E_fork0',*y['E'],'W_body0',0,w):cause='prong'
            for i in [0,1]:
                if supports('wire'+str(i),*y['pin'+str(i)],'W_pad0',0,w):cause='loose pin'
            if not cause and w<1e-8:cause='rest'
            note('W',cause)
        for i in [0,1]:
            pin='pin'+str(i)
            if raised(pin):
                h=y[pin][1]
                cause=None
                if prev and supports('W_wire0',*prev['W'],'wire'+str(i),d,h+H):cause='fixed pin'
                if not cause and h<1e-8:cause='rest'
                note('pin',cause)
        if raised('M'):
            h=y['M'][1]
            before=x['M'][1]
            cause=None
            if prev and any(supports('W_finger0',*prev['W'],'C_drum'+str(i),g,h+H) for i in (1,2,3,4)):
                cause='finger'
            elif h<before and (supports('C_drum0',g,h,'C_collar1',g,H+gz) or h<1e-8):
                cause='collar'
            elif before>=.3-1e-7 and 0<h-before<=.0100001 and h<=.599001:
                cause='weight'
            note('M',cause)
        # Rigidly connected degrees of freedom must follow their shaft,
        # including the loose pins in angle. Check constant coordinates too.
        for b,axis,target in [('M',0,g),('E',1,p['shafts']['E'][1]),('N',1,p['shafts']['N'][1]),
                              ('pin0',0,d),('pin1',0,d),('W',0,0),('D',1,0),('S',1,0)]:
            if abs(y[b][axis]-target)>1e-9:note('constraint '+b,None)
    return why

def check(name):
    sign=1 if name=='plus' else -1
    counts=Counter()
    bad=[]
    detected=[]
    prev=None
    raw=subprocess.check_output(['node',str(HERE/'stream.mjs'),name])
    for step,line in enumerate(raw.splitlines()):
        p=json.loads(line)
        if prev is not None:
            causes=inspect(prev,p,sign)
            for part,cause in causes:
                counts[part+' / '+cause]+=1
                if cause=='unexplained':
                    bad.append([step,p['stage'],part])
            for label,stage,idx,body,axis,offset in [
                ('wheel helped by hand during clearing','u turns',0,'D',0,.23),
                ('idler runs ahead','S turns',0,'P',0,.17),
                ('loose pin floats','E rises',1,'pin0',1,.05),
                ('fixed pin rises early','E rises',2,'W',1,.01),
                ('sector starts without finger','E rises',3,'M',1,.12),
                ('warning turns alone','u returns',0,'E',0,.4)]:
                if label in detected or p['stage']!=stage:continue
                q=copy.deepcopy(p)
                q['storeys'][idx][body][axis]+=offset
                if body=='D':
                    for b in ('pin0','pin1'):q['storeys'][idx][b][axis]+=offset
                if any(c=='unexplained' for k,c in inspect(prev,q,sign)):detected.append(label)
        prev=p
    print(name,step+1,sum(counts.values()),'movements,',len(bad),'unexplained',bad[:8],
          'detected',len(detected),flush=True)
    return dict(poses=step+1,motions=sum(counts.values()),causes=dict(counts),without=len(bad),
                examples=bad[:8],controls=detected)

results={name:check(name) for name in ('minus','other','plus')}
if '--save' in sys.argv:
    (HERE/'causes.json').write_text(json.dumps(results,indent=2)+'\n',encoding='utf-8')
assert all(not q['without'] and len(q['controls'])==6 for q in results.values())
