"""Heights of the parts, off Plate 13 (the same mechanism from the side: 13a from S over C to W, 13b from F and, further right, from W to E).
For every edge a place where a vertical line crosses it, and roughly at which height; the program finds the middle of the ink there. Heights are counted from the top of the framing plate the part stands on.
python -X utf8 heights.py  ->  heights.json (inches; 213 pixels to the inch, see scale.py)"""
import json, sys
from ink import *
PX = 213.
# the top of the lower plate, measured near each part: (plate, x, y)
T = dict(a1=('13a',700,1837),a2=('13a',1078,1837),a3=('13a',1450,1838),b1=('13b',400,1831),b2=('13b',300,1056),e1=('13b',800,875),e2=('13b',1130,874),e3=('13b',1310,873),e4=('13b',1540,870))
# id: (reference, x of the top edge, y, x of the bottom edge, y, how it is drawn, how far to look for the line if a neighbour is close)
E = {
 'plate_over':  ('a1',700,1050,700,1155,'the framing plate above'), 'plate_under': ('a1',None,1837,600,1942,'the framing plate below: half an inch'),
 'S_big':       ('a1',596,1113,596,1187,'the disc sits in the opening of the plate above, its lower half looks out below'),
 'S_long':      ('a1',535,1190,530,1865,'the long teeth run down the whole cage'),
 'C_cover':     ('a1',690,1206,690,1227,'a thin plate over the teeth'), 'C_teeth': ('a1',670,1227,670,1327,''), 'C_drum': ('a1',860,1278,860,1792,''), 'C_ring': ('a1',1055,1660,1055,1704,'a narrow ring on the side towards W only'), 'C_flange': ('a1',1090,1792,1000,1837,'rests on the plate'), 'C_lug': ('a1',930,1281,930,1329,'the lug p on the tube, under the nose of the catch'),
 'C_recess':    ('a1',858,1738,1000,1837,'the tube is hollowed out at its foot, so that the collar has room in it',3.5), 'C_collar': ('a1',858,1748,745,1942,'the collar on the shaft: hatched where the plate is cut, dashed inside the foot of the sector, drawn in full on the top storey',3.5), 'C_key': ('a1',800,1096,858,1748,'the keys stand on the collar and end in the collar above',3.5),
 'W_finger':    ('a2',None,1050,1078,1362,'goes up through a slot in the plate above, to just under the next flange'), 'W_plate': ('a2',1120,1292,1080,1362,''), 'W_upper_lug': ('a2',1240,1292,1250,1362,''), 'W_lower_lug': ('a2',1200,1458,1200,1490,''),
 'W_pad':       ('a2',1350,1553,1350,1591,'its lower rim is bevelled, from 1584 on',3.5), 'W_wire': ('a2',None,1045.5,1345,1553,'the fixed wire: ends just above the top of the plate above'), 'W_tube': ('a2',1130,1362,None,1837,'the tube of the piece. On 13b its left side runs on past the lower lug without a joint, so it belongs to the piece, and at rest the piece stands on it'),
 'wire':        ('a3',1350,1591,1350,1831,'the movable wire, loose in the arm of F. Its bevelled ends meet the bevels of the fixed ones above and below: the inner line of each pair is its own',3.5),
 'F_rim':       ('b1',None,1158,345,1390,'reaches up to the plate above, so F cannot rise'), 'F_ring_A': ('b1',None,1158,310,1202,'inner teeth, upper row'), 'F_finger': ('b1',240,1221,240,1249,'the two arms on the shaft of F'), 'F_ring_B': ('b1',310,1270,310,1302,'inner teeth, middle row'), 'F_ring_C': ('b1',310,1317,310,1352,'inner teeth, lower row'), 'F_web': ('b1',270,1364,300,1390,'the floor of the wheel'),
 'F_lock':      ('b1',400,1172,400,1222,''), 'F_gear': ('b1',400,1245,400,1310,''), 'F_gear_bevel': ('b1',400,1310,400,1326,'the teeth are bevelled below'), 'F_arm': ('b1',400,1607,400,1700,'the arm that carries the movable wire'), 'F_hub_upper': ('b1',None,1505,None,1606,'the thicker part of the hub: r 146 on Plate 11, so here sit the slanted arms T and B'), 'F_cam_side':  ('a3',1492,1327,1492,1390,'a small block under the teeth, beside the rim: one of the slanted cams R and L'),
 'F_cam_hub': ('b2',14,742,14,784,'the slanted arm t, drawn on the hub in the storey above'),
 'F_bush': ('b1',187,1363,187,1940,'the fixed tube on which F turns, hatched the other way'), 'F_flange': ('b1',300,1831,300,1874,'its flange, let into the plate'),
 'E_fork':      ('e2',1100,416,1100,493,''), 'E_upper_lug': ('e2',1010,333,1010,402,'the same lug of W, seen from the other side'), 'E_lower_lug': ('e2',1020,493,1020,522,'the same'), 'E_pad': ('e1',810,593,820,628,'the same'), 'E_collar': ('e3',1300,738,1300,820,''), 'E_ring': ('e3',1220,821,1220,856,'the ring with the notches'), 'E_foot': ('e3',None,856,1220,873,''), 'E_block': ('e4',1420,641,1460,855,'the block with the click springs'),
}
def line(p, x, y, w=9):
    """the middle of the line crossed near y; at the border of the black plate, where there is no line of its own, the border plus half a line"""
    q = []
    for d in (-6,-3,0,3,6):
        ys = np.arange(y-w,y+w+.01,.25); v = at(plate(p),np.full(len(ys),x+d),ys)
        if v.max() < .3: continue
        if v[-8:].min() > .6: i = len(v)-int(np.argmax(v[::-1] <= .5)); q.append(ys[min(i,len(v)-1)]+1.); continue   # where the black begins that goes on to the end, not a line of the hatching before it
        if v[:8].min() > .6: i = int(np.argmax(v <= .5))-1; q.append(ys[max(i,0)]-1.); continue
        r = ridge(plate(p),x+d,y-w,x+d,y+w)
        if r: q.append(y-w+r[0])
    return float(np.median(q)) if len(q) > 1 else None
if __name__ == '__main__':
    out = {}; ref = {k: line(*v) for k,v in T.items()}; print('top of the plate:',{k: round(v,1) for k,v in ref.items()})
    for k,(r,x0,y0,x1,y1,note,*w) in E.items():
        p = T[r][0]; a = line(p,x0,y0,*w) if x0 else y0; b = line(p,x1,y1,*w) if x1 else y1; miss = (a is None)*'top not found '+(b is None)*'bottom not found'; a = y0 if a is None else a; b = y1 if b is None else b
        z1,z0 = (ref[r]-a)/PX,(ref[r]-b)/PX; out[k] = dict(z0=round(z0,3),z1=round(z1,3),plate=p,x=[x0 or x1,x1 or x0],y=[round(a,1),round(b,1)],measured=[bool(x0) and a != y0,bool(x1) and b != y1],note=note); print(f"{k:13} {p} y {a:7.1f} to {b:7.1f}: from {z0:6.3f} to {z1:6.3f} inches, thick {z1-z0:.3f}  {miss}")
    json.dump(dict(pixels_per_inch=PX,cage=round((ref['a1']-line('13a',700,1049.5)+ref['a2']-line('13a',1000,1049.7)+line('13b',350,1834.8)-line('13b',350,1056.7))/3/PX,3),parts=out),open('heights.json','w'),indent=1)
