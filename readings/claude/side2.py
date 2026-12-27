"""Heights on Plates 2 and 4 (the four figure wheels of a cage on their shaft, from the side), and the teeth of Plate 1.
python -X utf8 side2.py"""
import numpy as np
import ink, wheels as w
from side8 import lines
# Plate 2 at full size is 2043/1400 times the small picture used for finding the strips
S = [('02','teeth, left (40 teeth)',80,108,330,1000),('02','locking teeth, left',118,170,240,1000),('02','lugs b, right',780,812,330,960),('02','arms c, left',222,318,330,900),('02','teeth, right (40 teeth)',918,940,330,1000),
     ('04','teeth, left (40 teeth)',540,565,300,960),('04','framing plate, right',1610,1680,130,1100),('04','arms c, left',650,740,330,900),('04','lugs b, right',1235,1262,330,960)]
for p,n,x0,x1,y0,y1 in S:
    s,L = lines(p,x0,x1,y0,y1,.3); print(f"{p} {n:24} slant {s:+.4f}: "+' '.join(f"{y:.1f}" for y,g in L))
A = ink.plate('01'); w.A = A; print()
x,y = 660.,535.; q = []
for r in (138,179,203,330,352):
    T,M = ink.ring(A,x,y,r,tol=7,n=720); f = ink.fit_ring(T,M,x,y); q.append(f); print(f"01 circle {f['r']:.1f}, centre {f['cx']:.1f} {f['cy']:.1f}, across {200*f['c2']/f['r']:+.1f}%, {f['used']}/{f['of']}")
W = np.array([f['used'] for f in q[:3]],float); cx = sum(f['cx']*n for f,n in zip(q,W))/W.sum(); cy = sum(f['cy']*n for f,n in zip(q,W))/W.sum()
for n,r0,r1,Ns in (('outer teeth',396,458,range(34,47)),('dashed teeth inside',330,412,range(12,30))):
    s = {k: -w.cost((cx,cy,0.,0.,0.),k,r0,r1,[(0,360)],61,1.) for k in Ns}; b = sorted(s,key=s.get)[::-1]; print(f"01 {n}: {b[0]} (sharpness {s[b[0]]:.1f}), next {b[1]} ({s[b[1]]:.1f}), {b[2]} ({s[b[2]]:.1f})")
