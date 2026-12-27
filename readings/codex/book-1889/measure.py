"""Rectify observed points on Plan 25. Distances are estimates, not tooth specifications."""
from pathlib import Path
import numpy as np
import sys
from PIL import Image

photo = Path(sys.argv[1]) if len(sys.argv)>1 else Path(__file__).resolve().parent / 'plan-25.jpg'
assert Image.open(photo).size == (3000, 2021)
# Coordinates picked in the untouched photo. UL UR LR LL inner paper corners.
corners = [(77,23),(2918,88),(2960,1919),(60,1993)]
M, b = [], []
for (x,y),(u,v) in zip(corners,[(0,0),(1,0),(1,1),(0,1)]):
    M += [[x,y,1,0,0,0,-u*x,-u*y],[0,0,0,x,y,1,-v*x,-v*y]]
    b += [u,v]
H = np.append(np.linalg.solve(M,b),1).reshape(3,3)

def rectify(x,y):
    p = H @ [x,y,1]
    return p[:2]/p[2]

# Left, right, top and bottom outer ink lines, not addendum or pitch circles.
spans = {
    'A':(989,1149,903,1061), "A'":(1105,1264,620,779),
    'G':(1118,1171,881,934), 'S':(1113,1190,814,890),
    'L':(1024,1120,770,867), 'J':(1064,1116,855,907),
    'F':(875,977,1117,1218), "F'":(888,989,739,840),
    'T':(1476,1553,600,678), 'I':(1971,2046,805,881),
    'V1':(2011,2087,1084,1160), 'V2':(2097,2172,1083,1159),
    'V3':(2182,2257,1082,1158), 'V11':(2852,2926,1079,1154),
    'central opening':(1253,1744,747,1245)
}
# Three-foot rule divided into twelve inches then two full feet.
ticks = [(1149,1582),(1388,1576),(1624,1572),(1858,1567)]
scale = 36 / (rectify(*ticks[-1])[0]-rectify(*ticks[0])[0])

def offsets(l,r,t,b):
    x,y = (l+r)/2,(t+b)/2
    return (rectify(r,y)-rectify(l,y))[0],(rectify(x,b)-rectify(x,t))[1]

ratios = [dx/dy for dx,dy in map(lambda box: offsets(*box),spans.values())]
aspect = np.median(ratios)
units = scale*np.array([1,aspect])
print('inch checks',np.diff([rectify(*t)[0]*scale for t in ticks]).round(3))
print('relative y factor',round(aspect,4),'range',np.round([min(ratios),max(ratios)],4))
def centre(box):
    l,r,t,b = box
    return rectify((l+r)/2,(t+b)/2)*units
origin = centre(spans['A'])
C = {}
for k,box in spans.items():
    C[k] = centre(box)-origin
    print(k,'centre',C[k].round(2),'diameters',(units*offsets(*box)).round(2))
for a,b in [('A','G'),('G','S'),('S','L'),('L','J'),('J','A'),('V1','V2'),('V2','V3'),('V1','V11')]:
    print(a,b,'separation',round(np.linalg.norm(C[a]-C[b]),3))
print('across both F/I extremities',round(scale*(rectify(2046,843)[0]-rectify(875,1168)[0]),2))
