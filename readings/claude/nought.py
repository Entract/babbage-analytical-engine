"""The arms u inside the carry wheel: do they bring every wheel to nought, and can they rise into the comb?
Bromley (TR 166, page 7, about the figure wheels, and page 11: the carriage wheels likewise): the arms turn clockwise by nine digits, a wheel that stands at 7 moves by seven, then the arms leave the lugs and turn on by one digit.
Shapes from model.json. In the drawing the wheel stands at nine for adding, which is nought for taking away.
python -X utf8 nought.py  ->  nought.json"""
import json, numpy as np
from shapely.geometry import Polygon
from shapely import affinity as af
M = json.load(open('model.json')); LIFT = dict(a=-.225,s=-.4,comb=.225)
def piece(part, k):
    for b in M['bodies'].values():
        for s in b['solids']:
            if s['part'] == part and s['k'] == k: return Polygon(s['outline'],s['holes']),s['z']
turn = lambda g,a: af.rotate(g,a,origin=(0,0)); arms,za = piece('F_finger',0); rows = dict(a=[piece('F_inner',k) for k in (1,2)],s=[piece('F_inner',k) for k in (3,4)],comb=[piece('F_inner',0)])
out = {}
for row,(name,zero) in dict(a=('adding',9),s=('taking away',0)).items():
    # the angle of the wheel at digit d: 18 degrees less for each digit more; for adding the drawn wheel is a nine, for taking away a nought
    angle = lambda d: 18.*(9-d) if row == 'a' else -18.*d
    h = min(za[1]+LIFT[row],rows[row][0][1][1])-max(za[0]+LIFT[row],rows[row][0][1][0]); others = {r: round(min(za[1]+LIFT[row],rows[r][0][1][1])-max(za[0]+LIFT[row],rows[r][0][1][0]),3) for r in rows if r != row}; res = []
    for d in range(10):
        w = angle(d); w -= 180*np.ceil((w-162)/180) if w > 162 else 0; start = w
        for t in np.arange(0,162.01,.5):
            u = turn(arms,t); lugs = [turn(g,w) for g,_ in rows[row]]
            if any(u.intersection(g).area > 1e-6 for g in lugs):
                lo,hi = w,w+1.5
                for _ in range(40):
                    m = (lo+hi)/2
                    if any(u.intersection(turn(g,m)).area > 1e-6 for g,_ in rows[row]): lo = m
                    else: hi = m
                w = hi
        nought = angle(0); off = (w-nought+90)%180-90; res.append(dict(digit=d,moved=round((w-start)/18,2),off=round(off,2)))
    out[row] = dict(use=name,arms_reach_in=round(h,3),room_to_the_other_rows={k:-v for k,v in others.items()},wheels=res)
    print(f"{name}: arms {-LIFT[row]} lower, {h:.3f} inch deep in the lugs; the other rows are {out[row]['room_to_the_other_rows']} inch away"); print('   a wheel at',', '.join(f"{r['digit']} moves {r['moved']} digits, ends {r['off']} degrees off nought" for r in res))
free = [round(turn(arms,0).intersection(turn(rows['comb'][0][0],18.*k)).area,5) for k in range(20)]
c = np.concatenate([np.array(h.coords) for h in rows['comb'][0][0].interiors]); print('comb: the arms, raised by .225, overlap it by',max(free),'square inches at most, at any of the twenty places of the wheel')
def play(k, way):
    g = turn(rows['comb'][0][0],18.*k)
    for t in np.arange(0,30,.1):
        if turn(arms,way*t).intersection(g).area > 1e-5: return round(float(t),1)
P = [(play(k,1),play(k,-1)) for k in range(20)]; out['comb'] = dict(overlap=max(free),play=P); print('   they can turn before they meet a tooth, clockwise and back, at each place:',P); json.dump(out,open('nought.json','w'),indent=1)
