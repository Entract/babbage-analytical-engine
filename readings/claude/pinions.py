"""How do the small wheels (Bromley: transfer pinions) and the double pinions move up and down in other parts of the engine? Plates 2, 4, 9 and 10, measured to understand + .57 beside P and + .5 beside S on Plate 11.
Plates 2 and 4: four figure wheels in every storey. On which side are their teeth bevelled, and how far is each of them from the middle of the storey?
Plate 9: a transfer pinion is drawn twice, at rest and in gear. How far is it from one place to the other? And where does the plate lie that carries the double pinion?
Plates 9 and 10: the double pinion in its lower and in its upper place.
Bromley, TR 166, pages 7 to 9. Heights in inches; the scale of each strip comes from the height of a storey.
python -X utf8 pinions.py  ->  pinions.json"""
import json, numpy as np
from PIL import Image
STOREY = 3.697; FRAME = .49                              # heights.py
load = lambda n: 255-np.asarray(Image.open(f'../codex/book-1889/plate-{n:02d}.png').convert('L')).astype(float)
def rows(a, x0, x1, level=70):
    """the horizontal lines in an upright strip: their middles"""
    s = a[:,x0:x1].mean(1); on = np.flatnonzero(s > level); return np.array([float((r*s[r]).sum()/s[r].sum()) for r in np.split(on,np.flatnonzero(np.diff(on) > 1)+1)])
def pick(r, *want):
    """the line nearest to where the eye saw one, but never further than 3 pixels away"""
    out = []
    for y in want: d = abs(r-y); assert d.min() < 3,(y,float(r[d.argmin()])); out.append(float(r[d.argmin()]))
    return out
mid = lambda p: sum(p)/len(p)
out = dict(written=dict(P=.57,S=.5,plates_2_and_4=[.6,1.1]))
# ---- Plates 2 and 4: top and bottom line of the teeth of each wheel, and the line of the bevel
SEEN = {2:{'left':((76,112),[[(356,430,None),(464,541,559),(714,788,698),(822,894,None)]]),'right':((912,944),[[(347,419,None),(453,528,547),(703,778,684),(810,886,None)],[(1124,1199,None),(1231,1305,1323),(1480,1554,1462),(1590,1662,None)]])},
        4:{'left':((566,595),[[(338,409,None),(443,519,537),(689,762,673),(795,867,None)],[(1105,1175,None),(1210,1281,1299),(1453,1527,1437),(1561,1635,None)]]),'right':((1384,1407),[[(335,405,None),(439,512,531),(684,758,666),(790,864,None)],[(1099,1174,None),(1204,1277,1295),(1450,1524,1433),(1558,1630,None)]])}}
px = {2:None,4:None}
for n,sides in SEEN.items():
    a = load(n); got = {}
    for side,((x0,x1),cages) in sides.items():
        r = rows(a,x0,x1)
        for c,wheels in enumerate(cages): got[side,c] = [(pick(r,w[0],w[1]),pick(r,w[2])[0] if w[2] else None) for w in wheels]
    px[n] = mid([mid([mid(b[0])-mid(t[0]) for t,b in zip(got['right',0],got['right',1])])])/STOREY; res = []
    for k,w in got.items():
        m = [mid(t) for t,_ in w]; bev = ['none' if b is None else 'underneath' if b > t[1] else 'on top' for t,b in w]; assert bev == ['none','underneath','on top','none']; res.append(dict(strip=f'{k[0]}, storey {k[1]+1}',inner=round((m[2]-m[1])/2/px[n],3),outer=round((m[3]-m[0])/2/px[n],3)))
    out[f'plate_{n}'] = dict(pixels_per_inch=round(px[n],1),bevels_from_top_to_bottom=bev,from_the_middle_of_the_storey_to_the_wheels=res); print('Plate',n,bev,[(r['inner'],r['outer']) for r in res])
# ---- Plate 9: the pinion in gear and at rest (the full height of its teeth, without the bevels), left and right, two storeys each
a = load(9); L = rows(a,185,208); R = rows(a,1463,1481)
left = [pick(L,501,565,707.5,775),pick(L,1188,1254,1391.5,1458.5)]; right = [pick(R,916,982,710.5,777.5),pick(R,1599.6,1663.5,1393,1460)]; k9 = mid([mid(right[1])-mid(right[0]),mid(left[1])-mid(left[0])])/STOREY
out['plate_9'] = dict(pixels_per_inch=round(k9,1),from_rest_into_gear=dict(raised=[round((mid(q[2:])-mid(q[:2]))/k9,3) for q in left],lowered=[round((mid(q[:2])-mid(q[2:]))/k9,3) for q in right])); print('Plate 9, from rest into gear:',out['plate_9']['from_rest_into_gear'])
# ---- the plate under the double pinion, and its raised ends with the boss, counted from the top of the framing plate
s = a[1030:1140,1644:1667].mean(1); on = np.flatnonzero(s > 150)+1030; top,bottom = float(on[0]),float(on[-1]); assert abs((bottom-top)/k9-FRAME) < .02,(top,bottom); h = lambda y: round((top-y)/k9,3)
u = pick(rows(a,958,1055,110),1094.5,1063.5); e = pick(rows(a,1556,1628,110),1012.5,974.5,793,779); out['plate_9']['lifting_plate'] = dict(plate=[h(u[0]),h(u[1])],raised_end=[h(e[0]),h(e[1])],boss=[h(e[1]),h(e[2])],bevel_of_the_boss_ends_at=h(e[3]))
def cols(y0, y1, x0, x1):
    s = a[y0:y1,x0:x1].mean(0); on = np.flatnonzero(s > 90)+x0; return np.array([float((r*s[r-x0]).sum()/s[r-x0].sum()) for r in np.split(on,np.flatnonzero(np.diff(on) > 1)+1)])
t = pick(cols(1200,1300,870,1470),889.5,1441.5); c = pick(cols(1015,1050,1460,1530),1474.4,1514.); x = mid(t); out['plate_9']['lifting_plate'].update(teeth_of_the_long_pinion_reach_to=round((t[1]-t[0])/2/k9,3),raised_end_begins_at=[round((v-x)/k9,3) for v in c]); print('lifting plate:',out['plate_9']['lifting_plate'])
# ---- Plates 9 and 10: the coarse wheel of the double pinion at the right, against the framing plate at the right
b = load(10); lift = []
for n,im,(x0,x1),(f0,f1),wheels in ((9,a,(1488,1520),(1644,1667),[(415,480),(1096,1159.5)]),(10,b,(1493,1527),(1560,1588),[(370,434),(1041,1101.6)])):
    r = rows(im,x0,x1); s = im[:,f0:f1].mean(1); on = np.flatnonzero(s > 150); fr = [g for g in np.split(on,np.flatnonzero(np.diff(on) > 1)+1) if len(g) > 60]; k = (mid(fr[1])-mid(fr[0]))/STOREY; lift.append([float((mid(fr[i])-mid(pick(r,*w)))/k) for i,w in enumerate(wheels)])
out['double_pinion'] = dict(middle_of_its_coarse_wheel_above_the_middle_of_the_framing_plate=dict(plate_9=[round(v,3) for v in lift[0]],plate_10=[round(v,3) for v in lift[1]]),from_one_place_to_the_other=round(mid(lift[1])-mid(lift[0]),3)); H = json.load(open('heights.json')); z = H['parts']['S_big']; out['double_pinion']['the_same_on_plate_13'] = round((z['z0']+z['z1'])/2-(H['cage']-FRAME/2),3); print('double pinion:',out['double_pinion'])
json.dump(out,open('pinions.json','w'),indent=1)
