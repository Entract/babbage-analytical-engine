"""His letters. Plate 11 of 1889 has none, but Allan Bromley reproduced another print of the same drawing with letters and numbers (The Mechanism of Charles Babbage's Analytical Engine
circa 1838, Sydney report 166, 1980, scan 53: https://web.archive.org/web/20070831154358/http://www.it.usyd.edu.au/research/tr/tr166.pdf). In handwriting beside it: Carriage by Anticipation, 4 Dec. 1836.
The print is under copyright and not in this project. Give the scan as an argument, embedded image of page 53, turned by 270 degrees (3531 x 2544 pixels):
python -X utf8 letters.py scan.png  ->  letters.json (letters and numbers in pixels of plate-11.png, and how well the two prints fit)
Letters were read by eye from the scan, much enlarged. A question mark stands where a letter can't be made out for certain."""
import json, sys, numpy as np
from PIL import Image
from scipy import ndimage as nd
C = json.load(open('circles-11.json')); HERE = 'https://web.archive.org/web/20070831154358/http://www.it.usyd.edu.au/research/tr/tr166.pdf#page=53'
# the axes: about where on the scan, and the same circle on Plate 11; then what is written beside each
AX = dict(D=(1818,1253,'F_shaft'),E=(1588,1591,'E_shaft'),G=(1339,1390,'C_shaft'),P=(1473,1090,'idler_in'),S=(1144,1098,'big_3'),N=(2044,1538,'pivot2_in'),K=(2152,1568,'pivot1_in'),A=(1899,1720,'cam_shaft'),H=(2021,981,'low_3'),F=(2348,1235,'left_shaft'),w=(1585,1396,'wire'),w2=(2041,1121,'wire2_a'))
LIFT = dict(D='\u00b1 .225, \u2212 .4',E='+ .65',G='\u2212 .6',P='+ .57',S='+ .5',N='\u00b1 .29',F='+ .65',w='+ .6')
SMALL = [("\u2032D",1685,1045),("\u2032D",1968,1453),("\u2032P",1517,974),("\u2032S",890,1097),("\u2032H",2090,924),("\u2033H",2155,845),("\u2032F",2345,1075),('M',1267,1312),('R',1290,1695),('u',1682,1235),('u',1940,1282),('s',1958,1257),('a',1952,1305),('f?',1725,1133),('t',1822,1133),('t',1800,1395),('r',1992,1283),('r',1632,1233),
    ('c',2048,1432),('d',1880,1518),('d',1915,1597),('d',2025,1640),('b',1855,1562),('e',1695,1586),('m',1587,1461),('k',1516,1481),('n',1543,1449),('x',1560,1348),('x',1619,1436),('v',1495,1450),('p',1388,1472),('o',1428,1539)]
def circle(m, cx, cy, r):
    for _ in range(3):
        p = []
        for t in np.radians(np.arange(0,360,4)):
            s = np.arange(r*.7,r*1.3,.25); v = m[np.round(cy+s*np.sin(t)).astype(int),np.round(cx+s*np.cos(t)).astype(int)]
            if v.any():
                i = int(np.argmax(v)); j = i+int(np.argmin(v[i:])) if not v[i:].all() else len(v)-1
                if s[j]-s[i] < 6: q = (s[i]+s[j])/2; p.append((cx+q*np.cos(t),cy+q*np.sin(t)))
        p = np.array(p)
        for _ in range(4):
            a,b,c = np.linalg.lstsq(np.c_[2*p,np.ones(len(p))],(p**2).sum(1),rcond=None)[0]; e = abs(np.hypot(p[:,0]-a,p[:,1]-b)-np.sqrt(c+a*a+b*b)); keep = e < max(1.2,2.2*np.median(e))
            if keep.all(): break
            p = p[keep]
        cx,cy = a,b
    return cx,cy
if __name__ == '__main__':
    m = np.array(Image.open(sys.argv[1]).convert('L')) < 128; assert m.shape == (2544,3531), m.shape
    X = np.array([circle(m,x,y,C[n]['r']/1.357) for x,y,n in AX.values()]); Y = np.array([[C[n]['cx'],C[n]['cy']] for *_,n in AX.values()]); one = lambda q: np.c_[np.asarray(q,float),np.ones(len(q))]
    W = np.linalg.lstsq(one(X),Y,rcond=None)[0]; rest = np.hypot(*(Y-one(X)@W).T); print('the axes of the two prints, left over after laying them on each other, in pixels of Plate 11:',dict(zip(AX,rest.round(1).tolist())),'mean',rest.mean().round(2))
    # our outlines were traced from the plate of 1889. Do they lie on the ink of this other print?
    Wi = np.linalg.inv(np.c_[W,[0,0,1]]); far = nd.distance_transform_edt(~m); k = float(np.sqrt(abs(np.linalg.det(W[:2]))))
    def dense(q): q = np.array(q+[q[0]],float); c = np.r_[0,np.cumsum(np.hypot(*np.diff(q,axis=0).T))]; t = np.arange(0,c[-1],1.); return np.c_[np.interp(t,c,q[:,0]),np.interp(t,c,q[:,1])]
    e = np.concatenate([dense(q) for p in json.load(open('parts.json'))['parts'] if p['shape'] == 'drawn' for s in p['solids'] for q in ([] if 'side' in s else [s['outline']])])
    def on(d): i = np.round((one(e+d)@Wi)[:,:2]).astype(int); return 100*float((far[i[:,1].clip(0,m.shape[0]-1),i[:,0].clip(0,m.shape[1]-1)] <= 2).mean())
    aside = np.mean([on(np.array(d)*.05*152) for d in ((1,0),(-1,0),(0,1),(0,-1))]); fit = dict(axes_mean_px=round(float(rest.mean()),2),axes_worst_px=round(float(rest.max()),2),points=len(e),within_inch=round(2*k/152,3),on=round(on(np.zeros(2)),1),aside=round(float(aside),1)); print(fit)
    at = lambda x,y: [round(float(v),1) for v in (one([[x,y]])@W)[0]]
    out = [dict(t={'w2':'\u2032w'}.get(a,a),x=round(float(C[n]['cx']),1),y=round(float(C[n]['cy']),1),axis=1,**(dict(lift=LIFT[a]) if a in LIFT else {})) for a,(_,_,n) in AX.items()]+[dict(zip('txy',(t,*at(x,y)))) for t,x,y in SMALL]
    json.dump(dict(source=HERE,fit=fit,letters=out),open('letters.json','w',encoding='utf-8'),ensure_ascii=False,indent=1); print(len(out),'letters')
