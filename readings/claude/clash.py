"""Do two parts claim the same space? Every pair of parts, as they stand in the drawing: where their outlines overlap in plan and their heights overlap too, one of the two readings is wrong (or the two are one piece). A line can lie on the ink and still belong to the other part.
python -X utf8 clash.py  ->  clash.json"""
import json, sys
from itertools import combinations
from shapely.geometry import Polygon
PPI = 152.; P = json.load(open('parts.json'))['parts']; CAGE = json.load(open('heights.json'))['cage']
# pieces that are one body, or fixed to each other: their outlines may share space
BODY = [{'F_gear','F_lock','F_body','F_inner','F_cams','F_cams2','F_arms'},{'W_wire','W_body','W_finger','W_lug','W_pad'},{'C_teeth','C_drum'},{'C_shaft','C_collar'},{'E_shaft','E_detent'},{'E_fork','E_springs'},{'S_big','S_long'},{'F_shaft','F_finger'}]
one = lambda a,b: any(a in s and b in s for s in BODY)
S = [(p['id'],k,s['z'],bool(s.get('ghost')),Polygon(s['outline'],s['holes']).buffer(0)) for p in P for k,s in enumerate(p['solids'])]
rows = []
for (a,i,za,ga,A),(b,j,zb,gb,B) in combinations(S,2):
    if a == b or one(a,b) or not A.intersects(B): continue
    for n in (-1,0,1):                       # the storey below and above as well
        h = min(za[1],zb[1]+n*CAGE)-max(za[0],zb[0]+n*CAGE)
        if h <= .012: continue
        c = A.intersection(B); deep = max((max(0,2*g.area/max(g.length,1e-6)) for g in getattr(c,'geoms',[c]) if g.area > 0),default=0)   # mean width of the overlap
        if c.area > 25 and deep > 1.5: rows.append(dict(a=a,b=b,solids=[i,j],storey=n,area=round(c.area/PPI**2,3),width=round(deep/PPI,3),height=round(h,2),z=[[round(v,2) for v in za],[round(v,2) for v in zb]],guess=ga or gb,at=[round(v) for v in c.centroid.coords[0]]))
rows.sort(key=lambda r: (r['guess'],-r['area']*r['height'])); print(len(rows),'overlaps;',sum(not r['guess'] for r in rows),'of them between parts whose heights are known')
for r in rows: print(f"{'guess ' if r['guess'] else 'KNOWN '} {r['a']:9}{r['solids'][0]} {r['b']:9}{r['solids'][1]} storey {r['storey']:+d}  {r['area']:.3f} square inch, {r['width']:.3f} wide, {r['height']:.2f} high, heights {r['z'][0]} {r['z'][1]}, at {r['at']}")
json.dump(rows,open('clash.json','w'),indent=0)
