"""The toothed wheels of Plate 11 as closed outlines: the average tooth of each wheel, set evenly round its axis (places.json).
Two versions: 'drawn' in the pixels of the plate, every tooth where the draughtsman put it and moved onto his line (for laying over the drawing), and 'true' in pixels round the axis, evenly spaced and without the page's stretch (for building).
python -X utf8 gears.py  ->  gears-11.json"""
import json, numpy as np
from ink import *
from places import AX, MID, ST, W
from scipy import ndimage as nd
PL = json.load(open('places.json')); C = json.load(open('circles-11.json'))
def mean_picture(axis, first, pitch, n, r0, r1, wide=1.0, nu=360, dr=.25, skip=()):
    """all teeth of a wheel laid on each other: rows are radii, columns run over one pitch"""
    a = plate('11'); cx,cy = AX[axis]; r = np.arange(r0,r1,dr); u = np.linspace(-wide/2,wide/2,nu+1); S = []
    for k in range(n):
        if k in skip: continue
        t = np.radians(first+(k+u)*pitch); R = r[:,None]*(1+ST*np.cos(2*t)); S.append(at(a,cx+R*np.cos(t),cy+R*np.sin(t)))
    S = np.sort(np.array(S),0); m = len(S)//5; return u,r,S[m:len(S)-m].mean(0)
def lock_tooth():
    """the locking tooth of F: way-points read off the average picture, the ink followed between them, both sides made equal"""
    p = PL['F_lock']; u,r,M = mean_picture('F_lock',p['first'],18.,20,228,290); k = r[1]-r[0]; W_ = 240; pr = 255; px = 2*np.pi*pr/20/W_
    F = nd.map_coordinates(M,np.meshgrid(np.arange(0,M.shape[0],px/k),np.linspace(0,M.shape[1]-1,W_+1),indexing='ij'),order=1); xy = lambda deg,rad: ((deg/18+.5)*W_,(rad-228)/px)
    w = [xy(*q) for q in ((-5.75,236),(-5.7,250),(-3.2,264.5),(-1.0,277.5),(1.0,277.5),(3.2,264.5),(5.7,250),(5.75,236))]; q = follow(F,w,pad=6,ink=30); ang = (q[:,0]/W_-.5)*18; rad = 228+q[:,1]*px
    g = np.arange(0,1.0001,.01); L = np.r_[0,np.cumsum(np.hypot(np.diff(np.radians(ang)*pr),np.diff(rad)))]; L /= L[-1]; A = np.interp(g,L,ang); R = np.interp(g,L,rad); A = nd.gaussian_filter1d((A-A[::-1])/2,1,mode='nearest'); R = nd.gaussian_filter1d((R+R[::-1])/2,1,mode='nearest'); return A,R,F
def tooth(k):
    """the average tooth, both sides made equal: angles in parts of the pitch, radii"""
    o = np.array(W[k]['outline']); L = np.r_[0,np.cumsum(np.hypot(np.diff(o[:,0])*2*np.pi*o[:,1].mean()/W[k]['teeth'],np.diff(o[:,1])))]; g = np.linspace(0,1,121); u = np.interp(g,L/L[-1],o[:,0]); r = np.interp(g,L/L[-1],o[:,1]); return (u-u[::-1])/2,(r+r[::-1])/2
def draw(axis, T, R, stretched):
    cx,cy = MID.get(axis,AX[axis]) if stretched else (0,0); t = np.radians(np.asarray(T)); R = np.asarray(R)*((1+ST*np.cos(2*t)) if stretched else 1); return [[round(float(x),2),round(float(y),2)] for x,y in zip(cx+R*np.cos(t),cy+R*np.sin(t))]
def full(k, N=None):
    """the place of every tooth, in order: the measured one, or where it was not found (covered, or its dashes too thin) the even one"""
    p = PL[k]; step = p['pitch'] if N else 360/W[k]['teeth']; N = N or W[k]['teeth']; m = np.array(p['teeth']); out = []
    for i in range(N): g = p['first']+i*step; d = (m-g+180)%360-180; j = int(np.argmin(abs(d))); out.append(g+(d[j] if abs(d[j]) < 1.6 else 0))
    return out
def as_drawn(k, u, r, places, ends=False):
    """the average tooth at the place measured for each single tooth; the bottoms between them are stretched to meet; then every point is moved onto the ink"""
    from trace11 import centre, smooth
    cx,cy = MID.get(k,AX[k]); N = W[k]['teeth']; p = 360/N; c = np.unwrap(np.radians(places)); c = np.degrees(c); n = len(c); dr = PL[k]['dr']; root = r.min()+1.5; uf = max(.2,float(np.abs(u[r > root]).max())); T,R = [],[]
    for i in range(n):
        lo = (c[i]-c[i-1])/2 if i else ((c[0]-c[-1]+360)/2 if not ends else p/2); hi = (c[(i+1)%n]-c[i]+(360 if i == n-1 else 0))/2 if not (ends and i == n-1) else p/2
        v = np.where(abs(u) <= uf,u*p,np.sign(u)*(uf*p+(abs(u)-uf)/(.5-uf)*(np.where(u > 0,hi,lo)-uf*p))); T.append(c[i]+v[:-1]); R.append(r[:-1]+dr)
    T = np.concatenate(T); R = np.concatenate(R); t = np.radians(T); R = R*(1+ST*np.cos(2*t)); q = np.c_[cx+R*np.cos(t),cy+R*np.sin(t)]; return T,q
def onto_ink(q, closed=True, wide=(4.,3.,2.2)):
    from trace11 import centre, smooth
    a = plate('11'); m = 40; e = np.r_[q[-m:],q,q[:m]] if closed else q
    for w in wide: e = smooth(centre(a,e,w),.8)
    if not closed: return e
    d = lambda p: int(np.argmin(np.hypot(*(e-p).T))); i = int(np.argmin(np.hypot(*(e[:len(e)//2]-q[0]).T))); j = len(e)//2+int(np.argmin(np.hypot(*(e[len(e)//2:]-q[-1]).T))); return e[i:j+1]
if __name__ == '__main__':
    G = {}; arc = lambda a0,a1,r: (np.linspace(a0,a1,max(2,int(abs(a1-a0)/2)+1)),r)
    def put(name, axis, T, R, **kw): G[name] = dict(kw,axis=axis,drawn=draw(axis,T,R,True),true=draw(axis,T,R,False))
    for k in ('F','G','S_big','S_long','P_small'):
        u,r = tooth(k); N = W[k]['teeth']; p = PL[k]; q = np.array(p['teeth']); c = p['first']; T = np.concatenate([c+(i+u[:-1])*360/N for i in range(N)]); R = np.concatenate([r[:-1]+p['dr'] for i in range(N)]); put(k,k,T,R,teeth=N,tip=round(float(r.max()+p['dr']),1),root=round(float(r.min()+p['dr']),1))
    # the carry sector: seven teeth, then the two radial ends down to its tube
    u,r = tooth('C'); p = PL['C']; T = [-2.2,-1.9,-1.5]; R = [119.3,150,170]; keep = lambda i: ~((i == 0)&(u < 0)&(r < 172)|(i == 6)&(u > 0)&(r < 172))
    T += list(np.concatenate([(p['first']+(i+u)*p['pitch'])[keep(i)] for i in range(7)])); R += list(np.concatenate([(r+p['dr'])[keep(i)] for i in range(7)])); T = np.array(T); R = np.array(R)
    T = np.r_[T,116.2,116.8,117.3]; R = np.r_[R,170,150,119.3]; a,rr = arc(117.3,-2.2,119.3); put('C_teeth','C',np.r_[T,a],np.r_[R,np.full(len(a),rr)],teeth=7,of=20,tip=round(float(r.max()+p['dr']),1),root=round(float(r.min()+p['dr']),1))
    # the wheel at the left: thirty teeth, one place empty, one taken by the long block
    u,r = tooth('L_left'); p = PL['L_left']; c = p['first']; T = np.concatenate([c+(i+u)*11.25 for i in range(4,34)]); R = np.concatenate([r+p['dr'] for i in range(30)]); a,rr = arc(T[-1],T[0]+360,r.min()+p['dr']); put('L_teeth','L_left',np.r_[T,a],np.r_[R,np.full(len(a),rr)],teeth=30,of=32,tip=round(float(r.max()+p['dr']),1),root=round(float(r.min()+p['dr']),1))
    # the lower wheel at the left: twenty-nine teeth, the rest a plain arc
    u,r = tooth('P_big'); p = PL['P_big']; T = np.concatenate([p['first']+(i+u)*p['pitch'] for i in range(29)]); R = np.concatenate([r+p['dr'] for i in range(29)]); m = C['low_plain']['r']; a,rr = arc(p['first']+28.52*p['pitch'],228.5+360,m); keep = T < p['first']+28.4*p['pitch']; T,R = T[keep],R[keep]
    put('P_big','P_big',np.r_[T,a,229+360],np.r_[R,np.full(len(a),rr),r.min()+p['dr']],teeth=29,tip=round(float(r.max()+p['dr']),1),root=round(float(r.min()+p['dr']),1))
    # what is drawn: tooth by tooth, on the ink
    from shapely.geometry import Polygon
    for g,k in (('F','F'),('G','G'),('S_big','S_big'),('S_long','S_long'),('P_small','P_small')): u,r = tooth(k); T,q = as_drawn(k,u,r,full(k)); G[g]['drawn'] = onto_ink(q,wide=(8.,5.,3.,2.2) if k[0] == 'S' else (4.,3.,2.2)).round(2).tolist()   # at the right a seam in the print shifts everything by 3 to 6 pixels
    u,r = tooth('L_left'); t = [x for x in PL['L_left']['teeth'] if not 20 < x < 30]; t = t[2:]+[x+360 for x in t[:2]]; T,q = as_drawn('L_left',u,r,t,True); a,rr = arc(T[-1],T[0]+360,r.min()+PL['L_left']['dr']); G['L_teeth']['drawn'] = np.r_[onto_ink(q,False,(9.,5.,3.,2.2)),np.array(draw('L_left',a,np.full(len(a),rr),True))].round(2).tolist()
    u,r = tooth('P_big'); t = full('P_big',29); T,q = as_drawn('P_big',u,r,t,True); keep = T < t[-1]+4.1; a,rr = arc(t[-1]+4.3,228.5+360,m); G['P_big']['drawn'] = onto_ink(np.r_[q[keep],np.array(draw('P_big',np.r_[a,229+360],np.r_[np.full(len(a),rr),r.min()+p['dr']],True))]).round(2).tolist()
    # the sector: seven teeth on the ink, the two ends and the inner edge straight from point to point
    u,r = tooth('C'); t = PL['C']['teeth']; T,q = as_drawn('C',u,r,t,True); hub = np.array([MID.get('C',AX['C'])]); rr = np.hypot(*(q-hub).T); q = q[~((T < t[0])&(rr < 172)|(T > t[-1])&(rr < 172))]; q = onto_ink(q,False)
    from trace11 import centre, smooth, arc as ring_arc
    line = lambda p0,p1: centre(plate('11'),np.linspace(p0,p1,max(3,int(np.hypot(*(np.array(p1)-p0)))))); cr = ring_arc('C_drum',117.3,-2.2); s0 = line(cr[-1],q[0]); s1 = line(q[-1],cr[0]); q = np.r_[s0[:-1],q,s1[1:],cr]; from shapely.ops import polygonize, unary_union; from shapely.geometry import LineString; big = max(polygonize(unary_union(LineString(np.r_[q,q[:1]]))),key=lambda s: s.area); G['C_teeth']['drawn'] = np.array(big.exterior.coords)[:-1].round(2).tolist()
    from shapely.ops import polygonize, unary_union; from shapely.geometry import LineString
    for g in G.values():   # small loops at a corner go
        q = np.array(g['drawn'])
        if not Polygon(q).is_valid: g['drawn'] = np.array(max(polygonize(unary_union(LineString(np.r_[q,q[:1]]))),key=lambda s: s.area).exterior.coords)[:-1].round(2).tolist()
    for k,g in G.items(): s = Polygon(g['drawn']); print(k,'closed and clean:',s.is_valid,', area',round(s.area))
    A,R,F = lock_tooth(); print('locking tooth: half width at the foot',round(float(-A[0]),2),'degrees, shoulder at r',round(float(np.interp(-5.4,A,R)),1),', tip',round(float(R.max()),1),'half width of the tip',round(float(abs(A[np.abs(R-R.max()) < 1.]).max()),2))
    p = PL['F_lock']; a0 = -A[0]; r0 = C['F_ring_out']['r']; T,RR = [],[]
    for i in range(20): c = p['first']+18*i; T += list(np.linspace(c-18+a0,c-a0,8)); RR += [r0]*8; T += list(c+A); RR += list(R)
    put('F_lock','F_lock',T,RR,teeth=20,tip=round(float(R.max()),1),root=round(r0,1)); T,RR = [],[]; t = [min(p['teeth'],key=lambda x: abs((x-p['first']-18*i+180)%360-180)) for i in range(20)]; t = [p['first']+18*i+(d if abs(d := (x-p['first']-18*i+180)%360-180) < 2 else 0) for i,x in enumerate(t)]
    for i in range(20): b = t[i-1]-(360 if i == 0 else 0); T += list(np.linspace(b+a0,t[i]-a0,14)); RR += [r0]*14; T += list(t[i]+A); RR += list(R)
    G['F_lock']['drawn'] = onto_ink(np.array(draw('F_lock',T,RR,True))).round(2).tolist(); json.dump(G,open('gears-11.json','w')); json.dump(dict(angle=[round(float(x),3) for x in A],radius=[round(float(x),2) for x in R]),open('locking-tooth.json','w'))
    for k,g in G.items(): print(k,g['axis'],'teeth',g['teeth'],'tip',g['tip'],'root',g['root'],len(g['drawn']),'points')
