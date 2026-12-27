"""Independent readings of the 1889 impressions. Run trace.py from this directory.
Units are continuous pixel coordinates from the top left. No simulated parts.
"""
import gzip
from pathlib import Path
from pathlib import Path
import math, json, csv, hashlib
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
from itertools import groupby
from shapely.geometry import Polygon

def source(n):
    return Path('../../book-1889/plate-%02d.png'%n)
scans={n:np.asarray(Image.open(source(n)).convert('L')) for n in range(1,11)}
def save(name,v):
    if name == 'parts.json':
        data = (json.dumps(v,ensure_ascii=False,separators=(',',':'),allow_nan=False)+'\n').encode()
        Path(name+'.gz').write_bytes(gzip.compress(data,compresslevel=9,mtime=0))
        return
    Path(name).write_text(json.dumps(v,ensure_ascii=False,separators=(',',':'),allow_nan=False)+'\n',encoding='utf8')
def runs(f):
    b=np.flatnonzero(np.diff(np.r_[False,f,False].astype(int)))
    return b.reshape(-1,2).tolist()
def arc(x,y,r,start=0,end=360,ry=None,tilt=0):
    a=np.deg2rad(np.linspace(start,end,2+round(r*abs(end-start)*math.pi/180/4)))
    return list(zip(x+r*np.cos(a),y+(ry or r)*np.sin(a)+tilt*np.cos(a)))
def box(x,y,X,Y):
    return [(x,y),(X,y),(X,Y),(x,Y)]
def xy(s):
    if isinstance(s,str):return np.array([float(i) for i in s.replace(',',' ').split()]).reshape(-1,2)
    return np.array(s,float)
def pick(p,z):
    return nd.map_coordinates(scans[p],[z.imag-.5,z.real-.5],order=1,mode='constant',cval=255)
def follow(p,q,loop,d=(),u=(),w=4):
    # Narrow search windows around identified strokes. The dark core of a
    # broadened line is preferred to its first black pixel. Closed searches
    # keep their corners. Return no quantitative evidence across gaps.
    if loop and np.linalg.norm(q[0]-q[-1])>.05:q=np.vstack([q,q[0]])
    v=q[:,0]+1j*q[:,1]
    l=np.abs(np.diff(v))
    es=np.r_[0,np.cumsum(l)]
    t=np.unique(np.r_[es,np.arange(.4,es[-1]-.08,.95)])
    z=np.interp(t,es,v)
    ids=np.searchsorted(es[1:],(t[:-1]+t[1:])*.5)
    style=np.array(['u' if u=='*' or i in u else 'd' if d=='*' or i in d else 's' for i in range(len(l))])
    ty=style[ids]
    a=np.gradient(z)
    off=np.arange(-w,w+.1,.5)
    nr=1j*a/np.maximum(abs(a),1.e-7)
    depth=(255.-pick(p,z[:,None]+nr[:,None]*off))/255
    density=nd.gaussian_filter1d(depth,.85,axis=1)
    cost=density-.32*(np.abs(off)/w)**1.55
    shift=nd.gaussian_filter1d(off[cost.argmax(axis=1)],1)
    k=np.r_[ids,ids[-1]]
    dist=np.minimum(t-es[k],es[k+1]-t)
    change=nr*shift*(style[k]!='u')*np.clip(dist/2.5,0,1)
    for factor in (1,.45,0):
        zz=z+factor*change
        coords=np.column_stack([zz.real,zz.imag]).round(2)
        if not loop or Polygon(coords).is_valid:break
    else:raise ValueError((p,q[:5],q[-5:]))
    zz=coords[:,0]+1j*coords[:,1]
    step=np.diff(zz)
    for r in np.linspace(0,1,1+max(1,math.ceil(max(abs(step))/.25))):
        ty[pick(p,zz[:-1]+step*r)>205]='u'
    lengths={name:round(float(sum(abs(step[ty==s]))),2) for s,name in zip('sdu',['solid','dashed','unreadable'])}
    return dict(plate=str(p),closed=loop,xy=coords.tolist(),unreadable_edges=runs(ty=='u'),
                dashed_edges=runs(ty=='d'),length_px=lengths)

parts={}
projections={}
centres={'A':{1:[661,535],8:[828,578]},'J':{8:[301,940]},'G':{8:[1345,951]},
         'L':{8:[436,1434]},'S':{8:[1195,1444]},'b1':{8:[836,1123]},'b2':{8:[1556,1766]},
         'h-':{1:[146,531]},'h+':{1:[1172,535]}}
def part(i,name,letter,axis,func,drive=None,out=None,bevel=None,conf='clear'):
    if i in parts:return
    plan=centres.get(axis,{})
    parts[i]=dict(id=i,name=name,letter=letter,axis=axis,centre=next(iter(plan.values()),None),
                  centres_px=plan,radii_px=None,edge_13=None,level=None,function=func,driven_by=drive,
                  drives=out,confidence=conf,line=None,teeth=dict(count=0,all_round=False),
                  bevel=bevel,height_in=[],outlines=[])
def line(i,p,path,kind='edge',d=(),u=(),w=4,note=None,view=None,loop=None):
    if loop is None:loop=kind in ['outer','hole','island','section','cutout','key','belt','boss']
    m=follow(p,xy(path),loop,d,u,w)
    if view is not None:m['view']=view
    if note:m['note']=note
    parts[i]['outlines'].append(dict(kind=kind,**m))
    return parts[i]['outlines'][-1]
def height(i,p,view,x,base,ppi,top,bottom,note=None):
    # Local y read at the axis. The low and high ends are sorted in z.
    r=dict(plate=str(p),view=view,x=x,frame_top_y=base,px_per_in=round(ppi,4),
           y=[top,bottom],z=[round((base-bottom)/ppi,4),round((base-top)/ppi,4)])
    if note:r['note']=note
    parts[i]['height_in'].append(r)
def export():
    for k,m in parts.items():
        assert m['outlines'],k
        m['section_axis_x']={p:sorted({r['x'] for r in m['height_in'] if r['plate']==p}) for p in sorted({r['plate'] for r in m['height_in']})}
        m['section_axis_x'].update({str(p):[x] for p,x in projections.get(m['axis'],{}).items() if str(p) not in m['section_axis_x'] and any(l['plate']==str(p) for l in m['outlines'])})
        styles=[any(i['length_px'][s]>0 for i in m['outlines']) for s in ['solid','dashed']]
        m['line']=['unreadable','solid','dashed','mixed'][int(styles[0])+2*int(styles[1])]
    plates={str(n):dict(file=str(source(n)).replace('\\','/'),sha256=hashlib.sha256(source(n).read_bytes()).hexdigest(),
                   pixels=list(im.shape[::-1])) for n,im in scans.items()}
    save('parts.json',dict(coordinates='Pixel edges, x right y down. Clockwise from right. Omit unreadable_edges. Heights low to high above local lower frame top. See match.md and ink.md.',plates=plates,parts=list(parts.values())))
    print(len(parts),'records,',sum(len(m['outlines']) for m in parts.values()),'walks')
