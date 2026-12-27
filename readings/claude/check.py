"""Do the outlines lie on Babbage's ink? For every point of every outline: how far to the nearest ink. The same again with the outline moved aside by 8 pixels (0.05 inch), as a control: if that came out as well, the test would mean nothing.
python -X utf8 check.py"""
import json, numpy as np
from ink import *
from scipy import ndimage as nd
P = json.load(open('parts.json')); a = plate('11'); far = nd.distance_transform_edt(a < .3)
def dense(q, closed=True):
    q = np.array(q+[q[0]] if closed else q,float); L = np.r_[0,np.cumsum(np.hypot(*np.diff(q,axis=0).T))]; n = int(L[-1])+1; g = np.linspace(0,L[-1],n); return np.c_[np.interp(g,L,q[:,0]),np.interp(g,L,q[:,1])]
def dist(q, d=(0,0)): return nd.map_coordinates(far,[q[:,1]+d[1],q[:,0]+d[0]],order=1,mode='nearest')
rows = []; allp = []; allc = []
for p in P['parts']:
    e = np.concatenate([dense(q) for s in p['solids'] for q in ([] if 'side' in s else [s['outline']])+[h for h in s['holes'] if p['id'] == 'F_inner']]+[dense(l['points'],l['closed']) for l in p['lines']] or [np.zeros((0,2))])
    if not len(e): continue
    d = dist(e); c = np.concatenate([dist(e,s) for s in ((8,0),(-8,0),(0,8),(0,-8))]); rows.append((p['id'],p['shape'],len(e),(d < 2).mean(),np.median(d),np.percentile(d,95),(c < 2).mean()))
    if p['shape'] == 'drawn': allp.append(d); allc.append(c)
for r in rows: print(f"{r[0]:10} {r[1]:12} {r[2]:6d} points: {100*r[3]:5.1f}% within 2 pixels, median {r[4]:.2f}, 95% below {r[5]:5.2f} | moved aside {100*r[6]:5.1f}%")
d = np.concatenate(allp); c = np.concatenate(allc); print(f"all parts drawn in full: {len(d)} points, {100*(d < 2).mean():.1f}% within 2 pixels (0.013 inch), median {np.median(d):.2f}, 95% below {np.percentile(d,95):.2f}; moved aside: {100*(c < 2).mean():.1f}% within 2 pixels, median {np.median(c):.2f}")
