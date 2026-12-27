"""Shared helpers for reading the plates of 1889: sampling the ink, finding the middle of a line, following a line from point to point.
Pixels are those of the committed files in ../codex/book-1889, x to the right, y down, the middle of the first pixel at 0,0."""
import os, heapq, numpy as np
from PIL import Image
from scipy import ndimage as nd
H = os.path.dirname(os.path.abspath(__file__)); B = os.path.join(H,'../codex/book-1889')
_c = {}
def plate(n):
    '''darkness of the ink, 0 paper to 1 black, for plate '11', '12', '13a', '13b' '''
    if n not in _c:
        a = np.asarray(Image.open(os.path.join(B,f'plate-{n}.png')).convert('L'),float); _c[n] = np.clip((250-a)/215,0,1)
    return _c[n]
def at(a, x, y): return nd.map_coordinates(a,[np.asarray(y,float),np.asarray(x,float)],order=1,mode='constant')
def ridge(a, x0, y0, x1, y1, step=.25, w=2.6, least=.25):
    '''middle of the darkest line crossed on the way from one point to the other: (distance along it, strength) or None'''
    L = np.hypot(x1-x0,y1-y0); s = np.arange(0,L+step/2,step); v = at(a,x0+(x1-x0)*s/L,y0+(y1-y0)*s/L); k = nd.gaussian_filter1d(v,1/step); i = int(k.argmax())
    if k[i] < least: return None
    m = abs(s-s[i]) <= w; u = np.clip(v[m]-.12,0,None); return (float((s[m]*u).sum()/u.sum()), float(k[i])) if u.sum() > 0 else None
def ring(a, cx, cy, r, tol=7, n=720, least=.25):
    '''points on a circle drawn in ink, near radius r: angles in degrees (0 right, 90 down) and measured radii'''
    T, R = [], []
    for t in np.arange(n)*360/n:
        c, s = np.cos(np.radians(t)), np.sin(np.radians(t)); q = ridge(a,cx+(r-tol)*c,cy+(r-tol)*s,cx+(r+tol)*c,cy+(r+tol)*s,least=least)
        if q: T.append(t); R.append(r-tol+q[0])
    return np.array(T), np.array(R)
def fit_ring(T, R, cx, cy, rounds=6, cut=2.5, two=True):
    '''centre, radius, and how far from round: r = r0 + (centre shift) + c cos 2t + d sin 2t. Points off the curve are dropped'''
    t = np.radians(T); M = [np.ones_like(t),np.cos(t),np.sin(t)]+([np.cos(2*t),np.sin(2*t)] if two else []); M = np.array(M).T; ok = np.ones(len(t),bool)
    for _ in range(rounds):
        p,*_x = np.linalg.lstsq(M[ok],R[ok],rcond=None); e = R-M@p; sd = max(.12,1.4826*np.median(abs(e[ok]-np.median(e[ok])))); ok = abs(e) < cut*sd
    return dict(cx=cx+p[1],cy=cy+p[2],r=p[0],c2=p[3] if two else 0.,s2=p[4] if two else 0.,rms=float(np.sqrt((e[ok]**2).mean())),used=int(ok.sum()),of=len(t))
def follow(a, pts, pad=14, up=1, ink=9., closed=False):
    '''the line of ink that joins the given points: cheapest path, dark is cheap. Gaps of a dashed line are crossed straight'''
    P = [tuple(map(float,p)) for p in pts]; P = P+[P[0]] if closed else P; out = []
    for (x0,y0),(x1,y1) in zip(P[:-1],P[1:]):
        X0, Y0 = int(min(x0,x1))-pad, int(min(y0,y1))-pad; W, Hh = int(abs(x1-x0))+2*pad+2, int(abs(y1-y0))+2*pad+2
        gx, gy = np.meshgrid(np.arange(W*up)/up+X0,np.arange(Hh*up)/up+Y0); D = at(a,gx,gy); cost = 1/(1+ink*nd.gaussian_filter(D,.6*up)); h, w = cost.shape
        s = (round((y0-Y0)*up),round((x0-X0)*up)); g = (round((y1-Y0)*up),round((x1-X0)*up)); best = np.full((h,w),np.inf); best[s] = 0; prev = {}; q = [(0.,s)]
        while q:
            d,u = heapq.heappop(q)
            if u == g: break
            if d > best[u]: continue
            for dy in (-1,0,1):
                for dx in (-1,0,1):
                    if dy or dx:
                        v = (u[0]+dy,u[1]+dx)
                        if 0 <= v[0] < h and 0 <= v[1] < w:
                            n = d+(cost[u]+cost[v])/2*(1.41421 if dy and dx else 1)
                            if n < best[v]: best[v] = n; prev[v] = u; heapq.heappush(q,(n,v))
        path = [g]
        while path[-1] != s: path.append(prev[path[-1]])
        path = [(X0+x/up,Y0+y/up) for y,x in path[::-1]]; out += path if not out else path[1:]
    return np.array(out)
