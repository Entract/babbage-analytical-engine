"""Static measurement checks. No kinematics, generated teeth or solids.
Use python -B check.py after trace.py and audit.py, with the original 11 reading in ..
"""
import gzip
from pathlib import Path
from readings import *
from sections import reg
from statistics import median
import csv
data=json.loads(gzip.decompress(Path('parts.json.gz').read_bytes()))
old=json.load(open('../parts.json',encoding='utf8'))
parts={k['id']:k for k in data['parts']}
for x,y in [('main','D11'),('mid','P11'),('far','S11-broad'),('back','S11-fine')]:
    parts[y]=next(k for k in old['parts'] if k['id']==x)
def c(i):return complex(*parts[i]['centre'])
def teeth(i):return parts[i]['teeth']['count']
def module(a,b):return 2*abs(c(a)-c(b))/(teeth(a)+teeth(b))
pairs=[('A8','J'),('J','L-fine'),('A8','G'),('G','S-fine'),('L-broad','S-broad'),('S11-fine','P11'),('P11','D11')]
for a,b in pairs:print(a,b,round(abs(c(a)-c(b)),3),round(module(a,b),4))
fine=np.mean([module(*p) for p in pairs[:4]])
later=np.mean([module(*p) for p in pairs[-2:]])
d8=fine*10
print('plan scales',d8,later*10)
# Estimate tooth and space widths with intersections of the actual walks
# with the pitch circle. Do not bridge dashed gaps. Compute pitch occupancy
# per WHOLE tooth where both flanks have measured crossings.
def inspect(i,m):
    r=m*teeth(i)/2
    p=parts[i]
    path=next(t for t in p['outlines'] if t['kind']=='outer')
    q=np.array(path['xy'])
    zz=q[:,0]+1j*q[:,1]-c(i)
    v=abs(zz)-r
    ok=np.ones(len(v)-1,bool)
    for l,h in path['unreadable_edges']:ok[l:h]=0
    k=np.flatnonzero(ok & ((v[1:]>0)!=(v[:-1]>0)))
    z=zz[k]+np.diff(zz)[k]*(-v[k]/np.diff(v)[k])
    tips=np.deg2rad(p['teeth']['clockwise_tip_degrees'])
    assert len(tips)==teeth(i)
    sides=np.angle(z[:,None]*np.exp(-1j*tips[None,:]))*teeth(i)/(2*math.pi)
    good=[]
    for j in range(len(tips)):
        # Closest crossing to quarter pitch on either side. Reject intersecting
        # hatching and the two ends of the same thin line.
        a=sides[:,j]
        left=a[(a<-.11)&(a>-.39)]
        right=a[(a>.11)&(a<.39)]
        if len(left) and len(right):
            good.append((j+1,float(right[np.argmin(abs(right-.25))]-left[np.argmin(abs(left+.25))])))
    offsets=np.angle(np.exp(1j*tips*teeth(i)))/2/np.pi
    phase=np.angle(np.mean(np.exp(1j*offsets*2*np.pi)))/2/np.pi
    spreads=np.mod(offsets-phase+.5,1)-.5
    rr=abs(zz[:-1][ok])
    return dict(pitch_radius_px=r,root_px=np.percentile(rr,2),tip_px=np.percentile(rr,98),
        centre_phase=phase,sd_pitch=np.std(spreads),widths=good)
def med(g):
    return np.median([w for _,w in g['widths']])
g={i:inspect(i,(module(*pairs[4]) if i in pairs[4] else
               later*1.25 if i=='S11-broad' else later if '11' in i else fine)) for i in
    ['A8','J','L-fine','L-broad','S-broad','S-fine','G','D11','P11','S11-fine','S11-broad']}
g['A1']=inspect('A1',fine*451/444)
g['lock']=inspect('lock',37.5)
print('row, pitch r, root, tip, phase, pitch SD, n, thickness distribution (quartiles)')
for i,d in g.items():
    print(i,*[round(x,4) for x in list(d.values())[:5]],len(d['widths']),
          np.percentile([w for j,w in d['widths']],[25,50,75]).round(4) if d['widths'] else '-')
def estimate(a,b):
    v=np.angle(c(b)-c(a))/2/np.pi
    slack=1-med(g[a])-med(g[b])
    reg=(v*teeth(a)-g[a]['centre_phase']+(v+.5)*teeth(b)-g[b]['centre_phase'])%1-.5
    clearance=abs(c(a)-c(b))-max(g[a]['tip_px']+g[b]['root_px'],g[a]['root_px']+g[b]['tip_px'])
    print(a,b,'slack',round(slack,4),'phase',round(reg,4),'bottom',round(clearance,2))
    return slack
for a,b in pairs:
    estimate(a,b)
# Use the actual S11 thickness for the conditional route, without assigning
# a centre spacing or phase between two separately printed plans.
def spaces(name,route):
    def widths(i):
        return np.percentile([w for _,w in g[i]['widths']],[25,50,75])
    gaps=np.array([1-widths(a)-widths(b) for a,b in route])
    print(name,'pairs (median signed pitch gaps)',np.round(gaps[:,1],6))
    print('signed pitch sum (thin, median, thick)',np.round(gaps.sum(axis=0),6))
    play=np.maximum(gaps,0).sum(axis=0)
    print('positive pitch sum',np.round(play,6),'degrees at 40 teeth',np.round(9*play,6))
spaces('transfer via S28', [pairs[i] for i in (2,3,4,1,0)])
spaces('conditional carriage via J and S32',pairs[:2]+[('L-broad','S11-broad')]+pairs[-2:])
s32=teeth('S11-fine')
print('extra G-S and L-S spacing for S32, px at 8',
      round(fine*(teeth('G')+s32)/2-abs(c('G')-c('S-fine')),2),
      round(module(*pairs[4])*(s32-teeth('S-broad'))/2,2))
print('excess P-S spacing for S28, px at 11',
      round(abs(c('P11')-c('S11-fine'))-later*(teeth('P11')+teeth('S-fine'))/2,2))
for p,(y,ax,dx,dy,w,ppi,*_) in reg.items():
    h=(y[2]-y[0])/2
    print(p,round(h,2),round(h/ppi,4),'residual vs 3.625,3.697',round(h-3.625*ppi,2),round(h-3.697*ppi,2))
for p,w,h,ppi in [(9,778,684.25,186),(10,756,668.25,182)]:
    print(p,h,h/ppi,h-3.625*ppi,h-3.697*ppi)
for p,k in [(9,'A8'),(10,'A8'),(4,'A1')]:
    rows=[r for r in parts[k]['height_in'] if int(r['plate'])==p and r['note']=='square flank']
    print(p,'centres',np.round([np.mean(r['z']) for r in rows],4))
def limits(i,p,view):
    return next(r['y'] for r in parts[i]['height_in']
                if int(r['plate'])==p and r['view']==view)
def register_centres(i,p):
    return np.array([r['frame_top_y']-np.mean(r['y']) for r in parts[i]['height_in']
                     if int(r['plate'])==p and r['note']=='square flank' and r['view'].endswith('/0')])
for p,repeat,scale in [(9,683,186),(10,672,182)]:
    src=register_centres('A1',4)
    dst=register_centres('A8',p)
    assert len(src)==len(dst)==4
    print('4 to',p,'height residuals in px, diameter and frame scales',
          np.round(src*(scale/205)-dst,2),np.round(src*(repeat/764.5)-dst,2))
slot=limits('L-broad',9,'head of lower L / F1')[0]-limits('L-foot',9,'foot of upper L / F1')[1]
belt=np.diff(limits('S-broad',9,'down S / F1'))[0]
print('slot, moving belt and possible simultaneous engagement, px',slot,belt,belt-slot,
      'inches of overlap',round((belt-slot)/186,4))
print('L-S projected distance check')
for p,meas,scale in [(9,[463,126,668,126,457],186),(10,[449,120,656,122,449],182)]:
    d=[abs((c(a)-c(b)).real) for a,b in [('A8','J'),('J','L-fine'),('L-fine','S-fine'),('G','S-fine'),('A8','G')]]
    print(p,'using horizontal plan differences',np.round(np.array(meas)-np.array(d)*scale/d8,2))
with open('heights.csv','w',encoding='utf8',newline='') as f:
    o=csv.writer(f,lineterminator='\n')
    o.writerow('id letter plate view x datum px_per_in y_top y_bottom z_low z_high note'.split())
    for i,rec in parts.items():
        if '11' in i:continue
        for r in rec['height_in']:
            o.writerow([i,rec['letter'],r['plate'],r['view'],r['x'],r['frame_top_y'],r['px_per_in'],*r['y'],*r['z'],r.get('note')])
save('pitch.json',g)
ink=json.load(open('ink-counts.json'))
for i,v in ink.items():
    print('|',i,'|',' | '.join(str(v[k]) for k in ('ink','within_3px','hatch_or_black','before_supplement','left','left_if_2px')),'|')
print('Records',len(data['parts']),'walks',sum(len(r['outlines']) for r in data['parts']))
print('total ink',sum(v['ink'] for v in ink.values()),'recovered',sum(v['before_supplement']-v['left'] for v in ink.values()))
