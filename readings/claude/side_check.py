"""My own check of the second reader's side view (../codex/reading-codex/parts-13.json), both ways: do the lines lie on the ink of Plate 13, and how much of its ink has a line?
python -X utf8 side_check.py [folder for two pictures]  ->  side-check.json"""
import json, sys, numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
from ink import *
d = json.load(open('../codex/reading-codex/parts-13.json',encoding='utf-8')); out = {}; hit = np.zeros(4); aside = np.zeros(2); cover = np.zeros(2)
for n in ('13a','13b'):
    a = plate(n); far = nd.distance_transform_edt(a < .3); im = Image.new('L',a.shape[::-1],0); w = ImageDraw.Draw(im); pts = []
    for p in d['parts']+d['details']:
        if p['plate'] != n: continue
        q = np.array(p['xy'],float)-.5; m = len(q) if p['closed'] else len(q)-1; ok = np.ones(m,bool)
        for i,j in p['unreadable_edges']: ok[i:j] = False
        for i in np.flatnonzero(ok): A,B = q[i],q[(i+1)%len(q)]; w.line([tuple(A),tuple(B)],fill=255); pts.append((A+B)/2)
    pts = np.array(pts); D = lambda dx,dy: nd.map_coordinates(far,[pts[:,1]+dy,pts[:,0]+dx],order=1,mode='nearest'); on = D(0,0) < 2; off = np.concatenate([D(*s) < 2 for s in ((8,0),(-8,0),(0,8),(0,-8))])
    near = nd.distance_transform_edt(np.asarray(im) == 0); lab,k = nd.label(nd.binary_dilation(a > .5,iterations=2)); big = 1+np.where(nd.sum(a > .5,lab,range(1,k+1)) >= 25)[0]; ink = (a > .5)&np.isin(lab,big)
    # solid black and hatching are not lines: only ink that is thin counts
    thick = nd.binary_dilation(nd.binary_opening(a > .5,iterations=4),iterations=7); thin_ = ink&~thick; got = near[thin_] <= 4; rest = thin_&(near > 4)
    print(f"{n}: {len(pts)} points on drawn edges, {100*on.mean():.1f}% within 2 pixels of ink, moved aside by 8 pixels {100*off.mean():.1f}%; thin ink {thin_.sum()} pixels, {100*got.mean():.1f}% within 4 pixels of a line")
    hit += [on.sum(),len(on),off.sum(),len(off)]; cover += [got.sum(),len(got)]
    lab,k = nd.label(nd.binary_dilation(rest,iterations=9)); size = nd.sum(rest,lab,range(1,k+1)); where = nd.find_objects(lab)
    for i in np.argsort(-size)[:14]: y,x = where[i]; print(f"  {int(size[i]):4d} pixels without a line at x {x.start} to {x.stop}, y {y.start} to {y.stop}")
    if len(sys.argv) > 1: c = np.stack([(1-a)*255]*3,-1).astype('uint8'); c[np.asarray(im) > 0] = [0,120,200]; c[rest] = [230,0,0]; Image.fromarray(c).save(f'{sys.argv[1]}/side-check-{n}.png')
json.dump(dict(points=int(hit[1]),on=round(100*hit[0]/hit[1],1),aside=round(100*hit[2]/hit[3],1),ink=round(100*cover[0]/cover[1],1)),open('side-check.json','w')); print(open('side-check.json').read())
