"""The other way round from check.py: how much of the ink of Plate 11 has a line of ours on it, and where is ink that no line follows? A line can lie well and a part can still be missing.
python -X utf8 covered.py [picture.png]  ->  covered.json"""
import json, sys, numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
from ink import *
a = plate('11'); P = json.load(open('parts.json',encoding='utf-8'))
# arrows, a mark and the page number: x0, y0, x1, y1
SIGNS = [(330,870,390,965),(655,950,740,1000),(790,1055,870,1135),(900,1120,965,1222),(1240,272,1330,332),(1270,695,1365,775),(1368,922,1460,975),(1520,1185,1575,1268),(1840,930,1945,972),(1850,1262,1942,1308),(1980,625,2032,702),(2106,656,2150,732),(2116,1085,2162,1170),(2520,1040,2562,1128),(1620,368,1668,440),(1789,412,1817,478)]
im = Image.new('L',a.shape[::-1],0); d = ImageDraw.Draw(im)
def line(q, closed=True): q = [tuple(p[:2]) for p in q]; d.line(q+[q[0]] if closed else q,fill=255,width=1)
for p in P['parts']:
    for s in p['solids']:
        if 'side' not in s: line(s['outline'])
        for i,h in enumerate(s['holes']):
            if i not in s.get('hside',()): line(h)
    for l in p['lines']: line(l['points'],l['closed'])
near = nd.distance_transform_edt(np.asarray(im) == 0); lab,n = nd.label(nd.binary_dilation(a > .5,iterations=2)); big = 1+np.where(nd.sum(a > .5,lab,range(1,n+1)) >= 25)[0]; ink = (a > .5)&np.isin(lab,big)
for x0,y0,x1,y1 in SIGNS: ink[y0:y1,x0:x1] &= near[y0:y1,x0:x1] <= 4
on = near[ink] <= 4; rest = ink&(near > 4); lab,n = nd.label(nd.binary_dilation(rest,iterations=9)); size = nd.sum(rest,lab,range(1,n+1)); where = nd.find_objects(lab)
# ink without a line inside the counterweight's box and on the arm that comes out of it
box = np.zeros(a.shape,bool); box[190:620,1845:2110] = True; inside = int((rest&box).sum())
print(f"{ink.sum()} pixels of ink, {100*on.mean():.1f}% have a line within 4 pixels; without one: {rest.sum()}, of these {inside} in and below the box of the counterweight")
for i in np.argsort(-size)[:12]: y,x = where[i]; print(f"  {int(size[i]):4d} pixels at x {x.start} to {x.stop}, y {y.start} to {y.stop}")
json.dump(dict(ink=int(ink.sum()),on=round(100*float(on.mean()),1),without=int(rest.sum()),box=inside),open('covered.json','w'))
if len(sys.argv) > 1:
    c = np.stack([(1-a)*255]*3,-1).astype('uint8'); c[np.asarray(im) > 0] = [0,120,200]; c[rest] = [230,0,0]; Image.fromarray(c).save(sys.argv[1])
