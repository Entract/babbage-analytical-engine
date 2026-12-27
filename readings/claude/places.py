"""Where does every single tooth stand? The average outline of the wheel (wheels.json) is laid on each tooth and moved round the axis until it lies best on the ink.
From the places: the pitch, how many teeth a full circle would have, and how evenly they are drawn. Teeth that are not drawn, or lie under other parts, are left out.
python -X utf8 places.py  ->  places.json"""
import json, numpy as np
from concurrent.futures import ProcessPoolExecutor
from ink import *
from scipy import ndimage as nd
W = json.load(open('wheels.json')); C = json.load(open('circles-11.json'))
# axis: the mean of the circles round it that were measured best; x is about 1.3% narrower than y on this page (circles.py)
AX = dict(F=(1424.3,897.1),F_lock=(1424.3,897.1),G=(1885.0,1116.3),S_big=(2335.1,1093.4),S_long=(2335.1,1093.4),C=(2064.7,684.2),L_left=(694.6,939.7),P_small=(1148.8,1277.8),P_big=(1148.8,1277.8))
# the circles of teeth are not drawn quite round the same point as their hubs (up to 3 pixels, half a millimetre): this is where the teeth themselves say the middle is (wheels.py)
MID = {k: (W[k]['cx'],W[k]['cy']) for k in ('F','G','S_big','S_long','L_left','P_small')}
EY = dict(P_big=[8.2,18.3,27.7,37.5,47,56.5,66.7,77.3,86.8,96.8,106.2,116.7,126.2,136,146,155.7,240.2,250.3,259.8,269,278.3,289,299,308.7,318.3,328.3,338.3,348.3,358.3],C=[2.7,20,38.2,56.4,74.7,92.9,111.2])
ST = -.0065   # r = r0*(1 + ST*cos 2t): the page's stretch
def work(k):
    a = plate('11'); w = W[k]; o = np.array(w['outline']); N = w['teeth']; cx,cy = MID.get(k,AX[k]); b = nd.gaussian_filter(a,.7); guess = EY.get(k) or [(w['middle']+360/N*i)%360 for i in range(N)]; out = []
    for g in guess:
        best = None
        for dr in np.arange(-4,4.1,.5):
            for s in np.arange(-3,3.01,.1):
                t = np.radians(g+s+o[:,0]*360/N); r = (o[:,1]+dr)*(1+ST*np.cos(2*t)); v = at(b,cx+r*np.cos(t),cy+r*np.sin(t)); q = float(np.minimum(v,.7).mean())
                if best is None or q > best[0]: best = (q,g+s,dr)
        out.append(best)
    return k,out
def undo(t): return np.degrees(np.arctan2(np.sin(np.radians(t))*(1+ST),np.cos(np.radians(t))*(1-ST)))%360   # the angle without the page's stretch
if __name__ == '__main__':
    res = {}
    with ProcessPoolExecutor(6) as ex:
        for k,o in ex.map(work,W):
            q = np.array(o); good = q[:,0] > .30; t = np.sort(undo(q[good,1])); N = W[k]['teeth']
            # number the teeth by their gaps
            d = np.diff(t); n = np.round(d/(360/N)).astype(int); idx = np.r_[0,np.cumsum(n)]
            if k == 'P_big': s = int(np.argmax(d)); t = np.r_[t[s+1:],t[:s+1]+360]; idx = np.r_[0,np.cumsum(np.round(np.diff(t)/9.84).astype(int))]   # its toothless part is no whole number of pitches
            A = np.c_[np.ones(len(t)),idx]; p,*_ = np.linalg.lstsq(A,t,rcond=None); e = t-A@p; keep = abs(e) < 1.2; p,*_ = np.linalg.lstsq(A[keep],t[keep],rcond=None); e = (t-A@p)[keep]
            print(f"{k:8} {good.sum():2d} teeth laid on (the last is number {idx[-1]+1}), pitch {p[1]:.3f} degrees = {360/p[1]:.2f} to a circle, first {p[0]:.2f}, scatter {e.std():.2f} degrees, depth moved by {np.median(q[good,2]):+.1f} px")
            res[k] = dict(axis=AX[k],pitch=float(p[1]),first=float(p[0]),count=float(360/p[1]),scatter=float(e.std()),dr=float(np.median(q[good,2])),teeth=[round(float(x),2) for x in q[good,1]],quality=[round(float(x),2) for x in q[good,0]])
    json.dump(res,open('places.json','w'),indent=1)
