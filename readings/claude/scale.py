"""How big is all this? Nobody wrote a scale on the plates. Two wheels in gear stand half of (their teeth together) apart, in units of the pitch: that gives the pitch of the teeth in pixels.
Babbage's pitches are whole numbers of teeth to the inch of diameter (Tim Robinson, Plan 28 blog, October 2026: mostly 10, some carriage wheels 8), and the framing plates are half an inch thick.
python -X utf8 scale.py"""
import json, numpy as np
C = json.load(open('circles-11.json')); W = json.load(open('wheels.json')); H = json.load(open('heights.json'))
ax = dict(F='F_shaft',G='idler_hub',S='big_hub',C='C_shaft',P='low_hub',L='left_hub'); XY = {k: np.array([C[v]['cx'],C[v]['cy']]) for k,v in ax.items()}
st = np.median([200*v['c2']/v['r'] for v in C.values() if v.get('span',[0,360]) == [0,360] and v['r'] > 35]); fx = 1-st/100; print(f"the page is {-st:.2f} percent narrower than high (median of the circles): x is stretched back by {fx:.4f}")
def d(a,b): q = XY[a]-XY[b]; return float(np.hypot(q[0]*fx,q[1]))
rows = [('F','G',40,28),('G','S',28,32),('F','P',40,22),('C','S',20,32)]; pitch = {}
for a,b,n,m in rows: pitch[a+b] = 2*d(a,b)/(n+m); print(f"{a} to {b}: {d(a,b):7.1f} pixels, {n}+{m} teeth: {pitch[a+b]:.2f} pixels of diameter to a tooth")
fine = np.mean([pitch['FG'],pitch['GS'],pitch['FP']]); coarse = pitch['CS']; print(f"fine teeth {fine:.2f}, coarse teeth {coarse:.2f}: ratio {coarse/fine:.3f}, as 10 to 8 would be 1.250")
print(f"10 fine teeth to the inch: 1 inch = {10*fine:.1f} pixels; 8 coarse teeth to the inch: 1 inch = {8*coarse:.1f} pixels")
f = [(364.0*2/(1398-1203),'')]; z = H['parts']['plate_under']['z1']-H['parts']['plate_under']['z0']; print(f"on Plate 13, at {H['pixels_per_inch']:.0f} pixels to the inch, the framing plate is {z:.3f} inches thick; the drawings for Plan 27 give half an inch")
for k in ('F','G','S_big','C'): print(k,'pitch circle',round(W[k]['teeth']*(fine if k != 'S_big' and k != 'C' else coarse)/152,2),'inches across')
