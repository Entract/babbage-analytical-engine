"""On paper only. Measure printed circles and clearance to existing outlines.
No connected machine or 3-D components are constructed.
"""
from pathlib import Path
import math,runpy,json,contextlib,io
import numpy as np
from PIL import Image
from scipy.ndimage import map_coordinates
from scipy.optimize import least_squares
from shapely.geometry import Polygon, Point
from collections import defaultdict
here=Path(__file__).resolve().parent
with contextlib.redirect_stdout(io.StringIO()):
    ref=runpy.run_path(str(here.parent/'book-1889/measure.py'))
rect,units=ref['rectify'],ref['units']
photo=np.array(Image.open(ref['photo']).convert('RGB'),np.float32)
# Red-ink ring, separate from the black dots and letters. Search near
# each independent hand pick only. Coordinates native to the photograph.
red=photo[:,:,0]-photo[:,:,1]*1.17
grey=photo.mean(axis=2)
groups={
 'southwest':{'F':(926,1166,49),'i':(992,1129,25),'i1':(1020,1087,25),'L':(1063,1145,48),'l':(1063,1145,39),'S':(1145,1118,38),'s':(1145,1118,30),'J':(1084,1085,25),'G':(1139,1062,26),'A':(1069,982,79)},
 'northwest':{'F':(938,790,49),'i':(1000,832,25),'i1':(1027,876,25),'L':(1072,819,48),'l':(1072,819,39),'S':(1151,852,38),'s':(1151,852,30),'J':(1095,757,27),'G':(1141,797,26),'A':(1185,700,79),'J1':(1090,881,25),'G1':(1145,908,26)},
 'northeast':{'F':(2006,678,47),'i':(1940,703,24),'i1':(1891,700,24),'L':(1911,767,46),'l':(1911,767,37),'S':(1894,857,46),'s':(1894,857,37),'J':(1950,817,25),'G':(1954,877,25),'I':(2008,844,37),'A2':(1925,1133,37)}
}
theta=np.arange(720)*math.pi/360
c,s=np.cos(theta),np.sin(theta)
def read(source,h,k,r):
    return map_coordinates(source,[k+r[:,None]*s,h+r[:,None]*c],order=1)
def fit(x,y,r):
    # Radial profile peak in a window narrower than the inter-ring gap.
    q=np.arange(r-3.5,r+3.51,.1)
    w=read(red,x,y,q)
    radii=q[w.argmax(0)]
    good=(np.max(w,axis=0)-np.min(w,axis=0)>9)&(abs(radii-r)<3.45)
    a=(x+radii*c)[good]
    b=(y+radii*s)[good]
    def delta(p):return np.hypot(a-p[0],b-p[1])-p[2]
    h,k,R=least_squares(delta,[x,y,r],loss='soft_l1',f_scale=.6).x
    axes=[(rect(h+R,k)-rect(h-R,k))[0]*units[0],(rect(h,k+R)-rect(h,k-R))[1]*units[1]]
    marks=read(grey,h,k,np.arange(R-6,R-1,.25)).mean(axis=0)
    power=abs(np.fft.rfft(marks-marks.mean()))
    top=sorted(range(12,61),key=lambda j:-power[j])[:3]
    return dict(pixel=[h,k,R],centre=rect(h,k)*units,diameters=axes,D=np.mean(axes),
                retained=int(good.sum()),error=np.median(abs(delta([h,k,R]))),darkPeriodicities=top)
result={}
for name,rows in groups.items():
    fits={k:fit(*v) for k,v in rows.items()}
    for k,g in fits.items():
        print(name,k,np.round(g['pixel'],2),np.round(g['diameters'],3),round(g['D'],3),g['retained'],g['darkPeriodicities'] if k in ('A','F','I') else '')
    paths=[('F','i'),('i','i1'),('i','l'),('i1','l'),('i','L'),('i1','L'),('l','J'),('L','S'),('s','G'),('J','I' if 'I' in fits else 'A'),('G','I' if 'I' in fits else 'A')]
    sep={}
    for i,j in paths:
        a,b=fits[i],fits[j]
        d=np.linalg.norm(a['centre']-b['centre'])
        sep[i+'-'+j]=[d,d-(a['D']+b['D'])/2]
    print('distance and residual',[(k,*np.round(v,2)) for k,v in sep.items()])
    result[name]=dict(circles=fits,spacing=sep)
# Paper compass test. Compare the three bands of L with every extant
# body of the standing carriage at the corresponding heights.
model=json.loads((here.parents[1]/'claude/model.json').read_text(encoding='utf8'))
L=json.loads((here.parents[2]/'machines/transfer-1837/model.json').read_text(encoding='utf8'))
S=np.array(model['axes']['S'])
dist=(28+32)/16
H=model['storey']
zones=[]
for body,rec in model['bodies'].items():
    if body in ('S','Sshaft'):continue
    for part in rec['solids']:
        outline=Polygon(part['outline']).buffer(0)
        z0,z1=part['z']
        for k,r in [('fine','L-fine'),('foot','L-broad'),('head','L-broad')]:
            low,high=L['L'][k]
            if any(min(z1+t,high)>max(z0+t,low) for t in [-H,0,H]):
                zones.append((body,outline,L['rows'][r]['profile'][-1][0],k,part['part'],part['k']))
def clearance(deg):
    point=Point(S+dist*np.array([math.cos(math.radians(deg)),math.sin(math.radians(deg))]))
    least=defaultdict(lambda:1e6)
    for name,q,r,k,part,index in zones:
        least[name]=min(least[name],point.distance(q)-r)
    return dict(least)
import shapely
angles=np.arange(-180,180,.1)
points=shapely.points(S[0]+dist*np.cos(np.deg2rad(angles)),S[1]+dist*np.sin(np.deg2rad(angles)))
margins={}
for b,q,r,k,part,index in zones:
    margins[b]=np.minimum(margins.get(b,1e6),shapely.distance(points,q)-r)
def runs(mask):
    return [(round(angles[v[0]],1),round(angles[v[-1]],1)) for v in np.split(np.flatnonzero(mask),np.where(np.diff(np.flatnonzero(mask))!=1)[0]+1) if len(v)]
free=runs(np.stack(list(margins.values())).min(axis=0)>0)
blocked={k:runs(v<=0) for k,v in margins.items()}
print('free',free,'obstacles',blocked)
for a in [0,-75,105,180]:
    print(a,{k:round(v,3) for k,v in clearance(a).items() if k in ('P','M','G','Slift','count','frame','D')})
a=next(v for v in model['bodies']['S']['solids'] if v['part']=='S_big')
r=np.linalg.norm(np.array(a['outline'])-S,axis=1)
profile=L['rows']['L-broad']['profile']
bottom=dict(Ltip_Sroot=dist-r.min()-profile[-1][0],Stip_Lroot=dist-r.max()-profile[0][0])
print('root clearances',bottom)
plate=model['plate']['z']
print('plate occupied',L['L']['head'][1]-plate[0],-L['L']['foot'][0])
result['compass']=dict(free=free,blocked=blocked,east=clearance(0),root=bottom,plate=plate)
result['calibration']=dict(ticks=ref['ticks'],step=np.diff([rect(*v)[0]*units[0] for v in ref['ticks']]),aspect=ref['aspect'])
(here/'joint.json').write_text(json.dumps(result,default=lambda v:v.tolist(),indent=2)+'\n')
