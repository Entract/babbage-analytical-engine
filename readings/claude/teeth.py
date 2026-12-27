"""The average tooth of each wheel, laid out flat, and its outline: follow the ink from one root over the tip to the next root. Also the two plates' pitches.
python -X utf8 teeth.py [folder for pictures]"""
import sys, json, glob, numpy as np
from PIL import Image
import wheels as w, ink
P = sys.argv[1] if len(sys.argv) > 1 else None; out = {}
for name in w.W:
    d = json.load(open(f'fit-{name}.json')); N = d['teeth']; sp = d['spans']; r0, r1 = d['r0']-6, d['r1']+6; nu = 241; dr = .25
    u, r, V = w.patch((d['cx'],d['cy'],d['angle'],d['c2'],d['s2']),N,r0,r1,sp,nu,dr,True); k = V.shape[1]//5; m = np.sort(V,1)[:,k:V.shape[1]-k].mean(1)
    # the picture repeats after one pitch: find where it mirrors itself with metal in the middle (ink at the tip there, at the root half a pitch away)
    Q = m[:,:-1]; n = Q.shape[1]; sc = [float((np.roll(Q,-i,1)*np.roll(Q,-i,1)[:,::-1]).sum()) for i in range(n)]; best = []
    for i in np.argsort(sc)[::-1][:60]:
        c = (i-.5)%n if False else i; mid = (c+(n-1)/2)%n; col = np.roll(Q,-int(round(mid-n/2)),1); R = r[:,None]; tip = col[:, n//2-6:n//2+7].mean(1); rt = np.r_[col[:, :7].T, col[:, -7:].T].mean(0); best.append(((r*tip).sum()/tip.sum()-(r*rt).sum()/rt.sum() > 0, mid)); 
        if best[-1][0]: break
    mid = best[-1][1]; shift = mid-n/2; T = nd = np.stack([np.interp((np.arange(n+1)+shift)%n,np.arange(n+1),np.r_[row,row[:1]]) for row in Q]); th = d['angle']+shift/(nu-1)*360/N
    col = lambda i: T[:,max(0,i-8):i+9].mean(1); ridge = lambda v: float(((r-0)*np.clip(v-.5*v.max(),0,None)).sum()/np.clip(v-.5*v.max(),0,None).sum()); rt = ridge((col(0)+col(n))/2); tip = ridge(col(n//2))
    # follow the ink in the flat picture, scaled so that a pixel is as wide as it is high
    pr = (rt+tip)/2; W = max(60,int(round(2*np.pi*pr/N/dr))); from scipy import ndimage as sn; F = sn.map_coordinates(T,np.meshgrid(np.arange(T.shape[0]),np.linspace(0,n,W+1),indexing='ij'),order=1); ink._c['_'] = F
    pts = ink.follow(F,[(0,(rt-r0)/dr),(W/2,(tip-r0)/dr),(W,(rt-r0)/dr)],pad=6,ink=30); x = pts[:,0]/W-.5; y = r0+pts[:,1]*dr; q = np.c_[x,y]
    out[name] = dict(d,middle=th%(360/N),root=rt,tip=tip,outline=[[round(float(a),4),round(float(b),2)] for a,b in q[::2]]); L = lambda rr: [float(np.interp(rr,*z)) for z in ()]
    lo = q[q[:,0] < 0]; hi = q[q[:,0] > 0]; wid = {f: float(np.median(hi[abs(hi[:,1]-(rt+f*(tip-rt))) < .6][:,0])-np.median(lo[abs(lo[:,1]-(rt+f*(tip-rt))) < .6][:,0])) for f in (.15,.3,.5,.7,.85)}
    print(f"{name:8} {N} teeth, middle of one at {th%(360/N):6.2f}, root {rt:7.2f}, tip {tip:7.2f}, depth {tip-rt:5.2f}; width of the tooth as a part of the pitch at 15/30/50/70/85% of the depth: "+' '.join(f'{v:.2f}' for v in wid.values()))
    if P: Image.fromarray((255*(1-np.clip(np.tile(F[::-1],(1,2)),0,1))).astype('u1')).resize((W*2*4,F.shape[0]*4),Image.LANCZOS).save(f'{P}/tooth-{name}.png')
json.dump(out,open('wheels.json','w'),indent=1)
