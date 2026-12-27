"""Shared drawing conventions for the independent M/013 and R readings."""
from pathlib import Path
from math import hypot, sin, cos, radians, atan2, degrees
from itertools import groupby
import json, hashlib
import numpy as np
from scipy.ndimage import map_coordinates, gaussian_filter1d
from shapely.geometry import Polygon
from profiles import read, src

images={p:read(p) for p in ('11','13a','13b')}
hashes={p:hashlib.sha256((src/f'plate-{p}.png').read_bytes()).hexdigest() for p in images}
def save(file, value):
    Path(file).write_text(json.dumps(value,ensure_ascii=False,separators=(',',':'))+'\n',encoding='utf8')
def points(s):
    if not isinstance(s,str):return list(s)
    a=list(map(float,s.replace(',',' ').split()))
    assert not len(a)%2,s
    return list(zip(a[::2],a[1::2]))
def arc(x,y,r,start=0,end=360,ry=None):
    a=np.linspace(radians(start),radians(end),2+int(abs(radians(end-start))*r/5))
    return [(x+r*cos(t),y+(ry or r)*sin(t)) for t in a]
def ring(*a,**kw):
    return arc(*a,**kw)[:-1]
def rect(x,y,u,v):return [(x,y),(u,y),(u,v),(x,v)]
def spans(flags):
    out=[]
    for val,g in groupby(range(len(flags)),lambda i:flags[i]):
        chunk=list(g)
        if val:out.append([chunk[0],chunk[-1]+1])
    return out
def pick(im,p):
    return map_coordinates(im,[p.imag-.5,p.real-.5],order=1,mode='constant',cval=255)
def follow(plate,verts,closed=True,d=(),u=(),search=3):
    """Walk a narrow normal strip about each manually identified line. Never
    certify interpolated gaps or use guessed joins as evidence in the ink audit."""
    if closed:verts=verts+[verts[0]]
    p=np.array([complex(*q) for q in verts])
    if closed:assert Polygon(verts).is_valid,verts
    l=np.abs(np.diff(p))
    assert min(l)>.01,verts
    ends=np.r_[0,np.cumsum(l)]
    q=np.unique(np.r_[ends,np.arange(.4,ends[-1]-.1,.94)])
    z=np.interp(q,ends,p)
    ids=np.searchsorted(ends[1:],(q[:-1]+q[1:])*.5)
    styles=np.full(len(l),'s')
    styles[:] = ['u' if i in u else 'd' if d=='*' or i in d else 's' for i in range(len(l))]
    ty=styles[ids]
    im=images[plate]
    base=np.gradient(z,q)
    # central differences on irregular samples near short joins
    base[1:-1]=z[2:]-z[:-2]
    off=np.arange(-search,search+.1,.5)
    normal=1j*base/np.maximum(abs(base),1.e-7)
    v=z[:,None]+normal[:,None]*off
    cost=pick(im,v)/170+.14*abs(off)**1.45
    shift=gaussian_filter1d(off[cost.argmin(1)],.85)
    # Suppress the shift at corners. If needed retain the original simple path.
    seg=np.r_[ids,ids[-1]]
    dist=np.minimum(q-ends[seg],ends[seg+1]-q)
    shift*=np.clip(dist/3,0,1)*(styles[seg]!='u')
    def coords(a):return np.column_stack((a.real,a.imag)).round(2)
    zz=coords(z+shift*normal)
    if closed and not Polygon(zz).is_valid:zz=coords(z)
    if closed:assert Polygon(zz).is_valid
    iz=zz[:,0]+1j*zz[:,1]
    delta=np.diff(iz)
    n=max(1,int(np.ceil(max(abs(delta))/.27)))
    for k in range(n+1):
        ty[pick(im,iz[:-1]+delta*(k/n))>205]='u'
    lengths={style:round(float(sum(abs(delta[ty==t]))),2) for style,t in
             [('solid','s'),('dashed','d'),('unreadable','u')]}
    return dict(plate=plate,closed=closed,xy=zz.tolist(),unreadable_edges=spans(ty=='u'),
                dashed_edges=spans(ty=='d'),length_px=lengths)
def visible(path):
    xy=np.array(path['xy'])
    ok=np.ones(len(xy)-1,bool)
    for i,j in path.get('unreadable_edges',[]):ok[i:j]=0
    return [xy[i:j+1] for i,j in spans(ok)]
