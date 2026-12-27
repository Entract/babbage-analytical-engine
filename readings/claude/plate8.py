"""Plate 8, the pinions that hand a number on and shift it, from above: centres from the drawn circles, then the teeth of every row counted.
Read before the second reader's result was opened. Pixels of plate-08.png.
python -X utf8 plate8.py [folder for pictures]"""
import sys, json, numpy as np
import ink, wheels as w
A = ink.plate('08'); w.A = A
# circles drawn round a centre: name, rough centre, rough radii
C = {'A':((828,578),(141,)), 'S1':((301,939),(70,193)), 'S2':((1345,952),(70,191)),
     'L1':((437,1434),(77,99,125,250)), 'L2':((1194,1444),(73,95)), 'post1':((836,1118),(46,57,69,76)), 'post2':((1559,1767),(46,57,69,76))}
out = {}
for k,((x,y),R) in C.items():
    q = []
    for _ in range(3):
        q = []
        for r in R:
            T,M = ink.ring(A,x,y,r,tol=6,n=720); f = ink.fit_ring(T,M,x,y); q.append(f)
        W = np.array([f['used'] for f in q],float); x = float(sum(f['cx']*n for f,n in zip(q,W))/W.sum()); y = float(sum(f['cy']*n for f,n in zip(q,W))/W.sum())
    out[k] = dict(cx=x,cy=y,circles=[round(f['r'],2) for f in q]); print(f"{k:6} centre {x:8.2f} {y:8.2f}  circles "+', '.join(f"{f['r']:.1f} (±{f['rms']:.2f}, {f['used']}/{f['of']}, alone {f['cx']-x:+.1f} {f['cy']-y:+.1f}, across {200*f['c2']/f['r']:+.1f}%)" for f in q))
json.dump(out,open('plate8.json','w'),indent=1)
# rows of teeth: centre, radii from inside the root to outside the tip, angles where the row is drawn (0 right, 90 down), guesses for the number
T = {'A':('A',388,452,[(0,360)],range(34,47)), 'S1':('S1',196,244,[(0,360)],range(16,30)), 'S2':('S2',196,244,[(0,360)],range(16,30)),
     'L1_big':('L1',350,410,[(0,360)],range(24,42)), 'L1_small':('L1',268,322,[(0,360)],range(24,42)),
     'L2_big':('L2',350,410,[(0,360)],range(24,42)), 'L2_small':('L2',268,322,[(0,360)],range(24,42))}
print()
for k,(c,r0,r1,sp,Ns) in T.items():
    x,y = out[c]['cx'],out[c]['cy']; s = {n: -w.cost((x,y,0.,0.,0.),n,r0,r1,sp,61,1.) for n in Ns}; b = sorted(s,key=s.get)[::-1]
    print(f"{k:9} {b[0]} teeth: sharpness {s[b[0]]:.1f}, next best {b[1]}: {s[b[1]]:.1f}, {b[2]}: {s[b[2]]:.1f}")
# every row's own centre, angle and size, from all its teeth laid on top of each other
print(); rows = {}
for k,(c,r0,r1,sp,_) in T.items():
    N = {'A':40,'S1':20,'S2':20}.get(k,28); x,y = out[c]['cx'],out[c]['cy']; w.W[k] = (x,y,N,0.,r0,r1,sp); q = w.fit(k); cx,cy,_,c2,s2 = q.x
    u,r,m,band = w.middle((cx,cy,0.,c2,s2),N,r0,r1,sp); n = len(band); Q = m[:,:-1]
    # the tooth is the side on which the outline lies further out: compare the mean radius of the ink column by column
    col = (Q*r[:,None]).sum(0)/np.clip(Q.sum(0),1e-6,None); z = np.exp(-2j*np.pi*(np.arange(n)/n)); a = float(np.angle((( col-col.mean())*z).sum())); mid = ((-a/(2*np.pi))%1-.5)*360/N
    j = int(round((mid*N/360+.5)*n))%n; T1 = np.roll(Q,n//2-j,1); ridge = lambda v: float((r*np.clip(v-.5*v.max(),0,None)).sum()/np.clip(v-.5*v.max(),0,None).sum())
    tip = ridge(T1[:,n//2-8:n//2+9].mean(1)); root = ridge((T1[:,:8].mean(1)+T1[:,-8:].mean(1))/2)
    rows[k] = dict(cx=float(cx),cy=float(cy),teeth=N,middle=float(mid%(360/N)),root=root,tip=tip,c2=float(c2),s2=float(s2)); print(f"{k:9} centre {cx:8.2f} {cy:8.2f} ({cx-x:+.1f} {cy-y:+.1f} from the circles)  {N} teeth, one at {mid%(360/N):6.2f} deg, root {root:6.1f}, tip {tip:6.1f}, middle/teeth {(root+tip)/2/N:.3f}")
json.dump(dict(circles=out,rows=rows),open('plate8.json','w'),indent=1)
print('\ncentre distances against the sum of the middles of the teeth')
for a,b in (('A','S1'),('A','S2'),('S1','L1_small'),('S2','L2_small'),('L1_big','L2_big'),('L1_small','L2_small')):
    p,q = rows[a],rows[b]; d = np.hypot(p['cx']-q['cx'],p['cy']-q['cy']); s = (p['root']+p['tip']+q['root']+q['tip'])/2; print(f"{a:9} {b:9} apart {d:6.1f}, middles together {s:6.1f}, tips {p['tip']+q['tip']:6.1f}, per tooth {d/(p['teeth']+q['teeth'])*2:.2f}")
print('\ndoes a tooth stand in a gap wherever two wheels meet? 0.50 is the middle of the gap, 0 or 1 is tooth on tooth')
for a,b in (('A','S1'),('S1','L1_small'),('L1_big','L2_big'),('L2_small','S2'),('S2','A')):
    p,q = rows[a],rows[b]; t = np.degrees(np.arctan2(q['cy']-p['cy'],q['cx']-p['cx'])); f = ((t-p['middle'])*p['teeth']/360+(t+180-q['middle'])*q['teeth']/360)%1; print(f"{a:9} {b:9} {f:.2f}")
# the row of holes in the floor of L, and the plate that lifts S: how many holes, evenly spaced?
x,y = out['L1']['cx'],out['L1']['cy']; s = {n: -w.cost((x,y,0.,0.,0.),n,162,238,[(0,360)],61,1.) for n in range(8,22)}; b = sorted(s,key=s.get)[::-1]; print(f"\nholes in L: {b[0]} (sharpness {s[b[0]]:.1f}), next {b[1]} ({s[b[1]]:.1f}), {b[2]} ({s[b[2]]:.1f})")
