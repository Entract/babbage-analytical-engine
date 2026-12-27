"""The heights of both readers on Plate 13, edge by edge, on one scale (213 pixels of the scan to an inch). His pixels come from height-comparison.csv, mine from heights.json as it is now.
python -X utf8 side_heights.py  ->  side-heights.json"""
import csv, json, numpy as np
H = json.load(open('heights.json')); M = H['parts']; S = 213.; rows = []
for r in csv.DictReader(open('../codex/reading-codex/height-comparison.csv',encoding='utf-8')):
    k = r['Claude_key']
    if (k,r['boundary']) == ('W_tube','upper'): continue   # this name now means another edge: the tube is taken up to the plate of the piece
    his = (float(r['our_zero'])-float(r['our_y']))/S; before = float(r['other_z']); now = M[k]['z1' if r['boundary'] == 'upper' else 'z0']; rows.append((k,r['boundary'],his,before,now))
for name,i in (('first',3),('now',4)):
    d = np.array([abs(r[i]-r[2]) for r in rows]); print(f"{name}: {len(d)} edges, middle {np.median(d):.4f}, 90% below {np.percentile(d,90):.4f}, largest {d.max():.4f}, within .02 inch: {(d <= .02).sum()}")
    for j in np.argsort(-d)[:6]: print('   ',rows[j][0],rows[j][1],'his',round(rows[j][2],3),name,round(rows[j][i],3),'apart',round(d[j],3))
d = np.array([abs(r[4]-r[2]) for r in rows]); b = np.array([abs(r[3]-r[2]) for r in rows])
json.dump(dict(edges=len(d),first=int((b <= .02).sum()),now=int((d <= .02).sum()),largest=round(float(d.max()),3),before=round(float(b.max()),3)),open('side-heights.json','w')); print(open('side-heights.json').read())
