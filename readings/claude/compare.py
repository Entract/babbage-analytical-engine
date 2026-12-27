"""Two readings of Plate 11, made without knowledge of each other: Claude's (parts.json here) and Codex's (../codex/reading-codex/parts.json). Where do the lines lie apart, and what did only one of them see?
python -X utf8 compare.py [picture.png]"""
import json, sys, numpy as np
from ink import *
from scipy.spatial import cKDTree
from scipy import ndimage as nd
A = json.load(open('parts.json')); K = json.load(open('../codex/reading-codex/parts.json',encoding='utf-8')); a = plate('11'); ink = nd.maximum_filter(a,3)
def dense(q, closed=True, bad=()):
    out = []; q = np.array(q,float); n = len(q)
    for i in range(n if closed else n-1):
        if any(x <= i < y for x,y in bad): continue
        p0,p1 = q[i],q[(i+1)%n]; m = max(1,int(np.hypot(*(p1-p0)))); out.append(p0+(p1-p0)*np.arange(m)[:,None]/m)
    return np.concatenate(out) if out else np.zeros((0,2))
mine = []; name = []
for p in A['parts']:
    for s in p['solids']:
        for q in ([] if 'side' in s else [s['outline']])+[h for i,h in enumerate(s['holes']) if i not in s.get('hside',())]: d = dense(q); mine.append(d); name += [p['id']]*len(d)
his = []; hname = []
for p in K['parts']:
    for o in p.get('outlines') or []:
        if o['plate'] != '11': continue
        d = dense([[x-.5,y-.5] for x,y in o['xy']],o.get('closed',True),[tuple(b) for b in o.get('unreadable_edges') or []]); his.append(d); hname += [p['id']]*len(d)
for p in A['parts']:
    for l in p['lines']: d = dense(l['points'],l['closed']); mine.append(d); name += [p['id']]*len(d)
mine = np.concatenate(mine); his = np.concatenate(his); name = np.array(name); hname = np.array(hname); on = at(ink,mine[:,0],mine[:,1]) > .35; hon = at(ink,his[:,0],his[:,1]) > .35
d1 = cKDTree(his[hon]).query(mine)[0]; d2 = cKDTree(mine).query(his)[0]
print(f"his {hon.sum()} points on ink: {100*(d2[hon] < 2).mean():.1f}% within 2 pixels of a line of mine, median {np.median(d2[hon]):.2f}; mine {on.sum()} points on ink: {100*(d1[on] < 2).mean():.1f}% within 2 pixels of a line of his, median {np.median(d1[on]):.2f}")
def odd(pts, d, nm, who):
    from collections import Counter
    far = d > 6; c = Counter(nm[far]); print(who,'only (more than 6 pixels from the other):',{k:v for k,v in c.most_common(30) if v > 25})
odd(mine[on],d1[on],name[on],'mine'); odd(his[hon],d2[hon],hname[hon],'his')
if len(sys.argv) > 1:
    from PIL import Image, ImageDraw
    im = Image.fromarray((255-60*a).astype('u1')).convert('RGB'); px = im.load()
    for P_,d,col in ((mine[on],d1[on],(220,30,30)),(his[hon],d2[hon],(20,60,220))):
        for (x,y),e in zip(P_,d):
            if e > 6:
                for i in (-1,0,1):
                    for j in (-1,0,1):
                        X,Y = int(x)+i,int(y)+j
                        if 0 <= X < im.width and 0 <= Y < im.height: px[X,Y] = col
    im.save(sys.argv[1])
