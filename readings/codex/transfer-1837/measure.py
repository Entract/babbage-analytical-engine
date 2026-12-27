"""One tooth per row from measured crossings. Coordinates in inches CW, y down."""
import gzip
from pathlib import Path
import json, math
from pathlib import Path
import numpy as np
from shapely.geometry import Polygon
d=Path(__file__).resolve().parent
src=d.parent/'reading-codex/plates-1-10'
parts={x['id']:x for x in json.loads(gzip.decompress((src/'parts.json.gz').read_bytes()))['parts']}
pitch=json.loads((src/'pitch.json').read_text())
scale=10*pitch['A8']['pitch_radius_px']/20
scale1=scale*pitch['A1']['tip_px']/pitch['A8']['tip_px']
def row(i):
    rec=parts[i]
    path=next(t for t in rec['outlines'] if t['kind']=='outer')
    q=np.array(path['xy'])-rec['centre']
    z=q[:,0]+1j*q[:,1]
    ok=np.ones(len(z)-1,bool)
    for a,b in path['unreadable_edges']:ok[a:b]=False
    p=pitch[i]
    angles=np.array(rec['teeth']['clockwise_tip_degrees'])
    period=360/len(angles)
    r,R=p['root_px'],p['tip_px']
    # Select the teeth on which BOTH angular flanks crossed the pitch
    # circle on ink, as in check.py. At other radii leave gaps out.
    use=np.array([j-1 for j,_ in p['widths']],int)
    if i=='lock':
        # The dashed lock has little ink at any single radius.
        rel=(np.angle(z[:-1,None],deg=True)-angles+180)%360-180
        v0=abs(z[:-1])
        support=(ok&(v0>r+6)&(v0<R-4))[:,None]
        use=np.flatnonzero(np.all([np.any(support&(rel*m>.5)&(rel*m<8),axis=0) for m in (-1,1)],axis=0))
    assert len(use)>0
    v=abs(z)
    def at(rho):
        sel=np.flatnonzero(ok&((v[1:]>rho)!=(v[:-1]>rho)))
        pts=z[sel]+np.diff(z)[sel]*((rho-v[sel])/np.diff(v)[sel])
        delta=(np.angle(pts[:,None],deg=True)-angles[use]+180)%360-180
        sides=[]
        for sign in (-1,1):
            signed=sign*delta
            scores=np.where((signed>.015*period)&(signed<.49*period),abs(signed-period*.25),np.inf)
            cols=np.flatnonzero(np.any(np.isfinite(scores),axis=0))
            sides.append((cols,delta[np.argmin(scores[:,cols],axis=0),cols]))
        return sides
    # Remove tangential eccentricity, preserving asymmetry of the mean.
    base=at(p['pitch_radius_px'])
    mid=np.zeros(len(use))
    if i!='lock':
        for j,w in base:mid[j]+=w*.5
    levels=[0,.09,.21,.38,.50,.63,.74,.83,.9,.965,1]
    raw=[]
    for f in levels:
        sides=at(r+(R-r)*f)
        def means(j,w):
            return float(np.mean(w-mid[j])) if len(j)>=max(3,len(use)*.12) else np.nan
        raw.append([r+(R-r)*f,*[means(*s) for s in sides],*[len(j) for j,w in sides]])
    raw=np.array(raw)
    for col in (1,2):
        good=np.isfinite(raw[:,col])
        raw[:,col]=np.interp(raw[:,0],raw[good,0],raw[good,col])
    profile=raw[:,:3].copy()
    profile[:,0]/=scale1 if i=='lock' else scale
    if i=='lock':
        # The lowest station is the gap centre. Include the two shoulders
        # of its bottom, approaching from opposite sides.
        profile[0,1:]=[-period/2,period/2]
    phase=p['centre_phase']*period+mid.mean()
    print(i,len(use),'phase',round(phase,3),'width',np.round(np.diff(profile[:,1:]).ravel(),2))
    return dict(count=len(angles),phase=phase,profile=profile.tolist(),samples=(use+1).tolist(),
                support=raw[:,3:].astype(int).tolist(),pitch=p['pitch_radius_px']/(scale1 if i=='lock' else scale))
def plan(i,kind,plate):
    return [t for t in parts[i]['outlines'] if t['kind']==kind and int(t['plate'])==plate]
def outline(i,paths,plate):
    xy=[]
    for t,reverse in paths:
        ok=np.ones(len(t['xy']),bool)
        for a,b in t['unreadable_edges']:ok[a+1:b]=False
        p=np.array(t['xy'])[ok]
        xy.extend(p[::-1] if reverse else p)
    # Bridge only gaps between measured endpoints. Report long gaps.
    points=(np.array(xy)-parts[i]['centre'])/(scale1 if plate==1 else scale)
    poly=Polygon(points).buffer(0).simplify(.0015)
    assert poly.geom_type=='Polygon'
    high=max(np.linalg.norm(np.diff(points,axis=0),axis=-1))
    print(i,'max gap',round(high,4))
    return list(poly.exterior.coords)[:-1]
def height(i,v,note=None,p=9):
    return next(t['z'] for t in parts[i]['height_in'] if int(t['plate'])==p and t['view']==v and (not note or t['note']==note))
rows={i:row(i) for i in ('A8','J','G','L-fine','S-fine','L-broad','S-broad','lock')}
rows['A']=rows.pop('A8')
axes={i:((np.array(parts[name]['centre'])-parts['A8']['centre'])/scale).tolist() for i,name in [('A','A8'),('G','G'),('J','J'),('L','L-fine'),('S','S-fine'),('b1','b1'),('b2','b2')]}
arms=outline('arms',[(plan('arms','outer',1)[0],False)],1)
lugs=[outline('dog',[(a,False)],1) for a in plan('dog','island',1)]
c=plan('carrier','edge',8)
carrier=outline('carrier',[(c[0],False),(c[2],False),(c[1],False),(c[3],True)],8)
l=plan('L-dogs','edge',8)
fork=outline('L-dogs',[(l[0],False),(l[1],True)],8)
A=[]
for i in range(1,5):
    k='A%d/0'%i
    square=height('A8',k,'square flank')
    solid=height('A8',k,'including bevel')
    lock=height('lock',k,p=4)
    # lock and bevel heights share a shoulder. Transfer to 9 at that edge.
    h=lock[1]-lock[0]
    lock=[square[1],square[1]+h] if i in (2,4) else [square[0]-h,square[0]]
    A.append(dict(square=square,z=solid,dog=height('dog',k,p=4),lock=lock))
pinions={k:dict(z=height(k,'neutral '+k+' / 0','including bevels'),square=height(k,'neutral '+k+' / 0','square flank')) for k in ('G','J')}
H=3.697
def point(i):
    return np.array(i['xy'][:-1])
centres=[(point(t).max(axis=0)+point(t).min(axis=0))*.5-parts['L-web']['centre'] for t in plan('L-web','hole',8) if t.get('note','').startswith('Opening')]
assert len(centres)==14
holes=np.array(centres)
phase=np.angle(np.mean(np.exp(14j*np.arctan2(holes[:,1],holes[:,0]))),deg=True)/14
peg=dict(orbit=np.mean(np.linalg.norm(holes,axis=1))/scale,count=len(centres),phase=phase,
         z=height('L-pegs','L / 1',p=10),shaft=24/182,straight=(1729-1648)/182,
         mouth=38.5/182,throat=24/182,entry=(1729-1598)/182,lip=(1729-1581)/182,
         ceiling=(1729-1501)/182,carrier=height('L-dogs','L / 1',p=10),fork=fork)
model=dict(storey=H,pxPerIn=scale,plate1Scale=scale1,axes=axes,rows=rows,A=A,selectors=pinions,
  inner=dict(arms=arms,lugs=lugs,z=[height('arms',v+' fingers 0',p=4) for v in ['lower','upper']]),
  lifts=dict(inner=[-.430,.430,-.215,.215],selector=[-1.10,-.60,.60,1.10],S=.47,pegs=.55),
  L=dict(hub=height('L-web','L / 1','hub',10),roof=15/182,fine=height('L-fine','L long course 1'),head=height('L-broad','head of lower L / F0'),
         foot=height('L-foot','foot of upper L / F0'),pegs=peg),
  S=dict(web=height('S-web','S / 1','web section'),hub=height('S-web','S / 1','inner sleeve'),fine=height('S-fine','S long course 1'),head=height('S-broad','down S / F0'),
         carrier=carrier,z=height('carrier','c / F0')),
  # Radii of turned pieces from plans 1, 8 and their sections.
  radii=dict(A=332/scale1,sleeve=180/scale1,shaft=137/scale1,pinion=70/scale,L=249/scale,
    Srim=215/186,Shub=119/186,Lsleeve=106/182,Lhub=98/scale,Lshaft=76/scale,S=94/scale,Sshaft=73/scale,post=47/scale,eye=70/scale,bush=57/scale),
  bush=[height('b1-bush','b1 / F0'),height('b2-bush','b2 / F0')])
(d/'observed.json').write_text(json.dumps(model,allow_nan=False,separators=(',',':'),default=float)+'\n')
