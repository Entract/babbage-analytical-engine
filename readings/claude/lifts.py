"""A scale in Babbage's own hand. On Plate 1, beside the axis of an adding wheel, stands "+- .215" and "+- .430".
Plates 2 and 4 show such wheels cut open: an arm on the shaft (a), and above and below it a lug on a wheel (b). To give a number off, the shaft has to lift or lower the arm to one of the lugs.
This measures how far that is. If the two written numbers are these lifts in inches, both distances must give the same scale, and the teeth and framing plates must come out in sizes that Babbage used.
python -X utf8 lifts.py  ->  lifts.json"""
import json, numpy as np
from ink import *
def edge(n, y, x, half=11, w=6):
    """middle of the horizontal line near y, averaged over a strip of the plate around x; the hatching blurs away, the outline stays"""
    p = plate(n)[int(y)-14:int(y)+15,x-half:x+half+1].mean(1); s = np.arange(len(p))+int(y)-14.; m = abs(s-y) <= w; i = int(np.where(m,p,-1).argmax()); k = slice(max(0,i-3),i+4); q = p[k]-p[k].min(); return float((q*s[k]).sum()/q.sum())
def upright(n, x, y, half=11, w=6):
    p = plate(n)[y-half:y+half+1,int(x)-14:int(x)+15].mean(0); s = np.arange(len(p))+int(x)-14.; m = abs(s-x) <= w; i = int(np.where(m,p,-1).argmax()); k = slice(max(0,i-3),i+4); q = p[k]-p[k].min(); return float((q*s[k]).sum()/q.sum())
# plate: strips left and right, then for each of the four arms the upper lug, the arm, the lower lug: top and bottom edge, first as read at the right, then at the left
P = {'02': dict(x=(788,240), rows=[([(363.5,398),(410,443.7),(455.6,485.6)],[(371,403.5),(415.3,449.5),(462,492.7)]),([(705.3,736),(793.6,825.6),(884.5,916.4)],[(712.3,742.8),(800.9,831.7),(891,922.4)]),
                                   ([(1142.3,1173.7),(1187,1218.6),(1233.5,1263.3)],[(1148.4,1183.7),(1195.2,1226.4),(1240.6,1269.4)]),([(1482.3,1513.2),(1574.4,1602),(1663.3,1693.7)],[(1488.4,1520.6),(1579.8,1610),(1668,1700.6)])]),
     '04': dict(x=(1263,719), rows=[([(349.3,383.8),(395.6,428.2),(440.3,469.4)],[(352.6,384.8),(396.5,428.6),(441.7,472.7)]),([(685.6,716),(772.5,804.1),(862,893.7)],[(688.3,718.6),(775.9,806.4),(864.4,895.7)]),
                                   ([(1115.5,1147.4),(1160.2,1191.4),(1205.8,1235.4)],[(1118,1152.7),(1163.9,1194.4),(1208.7,1236.9)]),([(1450.9,1481.7),(1541.8,1569.1),(1629.2,1659.5)],[(1452.5,1484.5),(1542.7,1573),(1630.1,1662.3)])])}
if __name__ == '__main__':
    out = {}
    for n,p in P.items():
        near, far = [], []
        for i,sides in enumerate(p['rows']):
            for x,r in zip(p['x'],sides): u,a,l = [(edge(n,t,x)+edge(n,b,x))/2 for t,b in r]; (near if i%2 == 0 else far).extend([a-u,l-a])
        a,b = np.mean(near),np.mean(far); s = (a/.215+b/.43)/2; print(f"Plate {int(n)}: near lugs {a:.1f} pixels away (spread {np.std(near):.1f}), far lugs {b:.1f} ({np.std(far):.1f}). Ratio {b/a:.3f}, the written numbers give 2. One inch is {a/.215:.1f} or {b/.43:.1f} pixels")
        out[n] = dict(near=round(a,2),far=round(b,2),ratio=round(b/a,3),pixels_per_inch=round(s,1))
    s = out['04']['pixels_per_inch']; top = [np.mean([edge('04',t,x) for x in (1230,1300,1390)]) for t in (167.5,932,1698)]; low = [np.mean([edge('04',t,x) for x in (1300,1390)]) for t in (270.5,1036.5,1799)]
    thick = np.mean([b-a for a,b in zip(top,low)])/s; cage = np.mean([np.diff(top),np.diff(low)])/s; print('framing plates, top and bottom edge:',[round(float(v),1) for v in top],[round(float(v),1) for v in low]); print(f"framing plates {thick:.3f} inch thick, one storey {cage:.3f} inches")
    s2 = out['02']['pixels_per_inch']; tips = [upright('02',b,y)-upright('02',a,y) for a,b,y in ((72.5,946,385),(75,948,490))]; print('the wheel, from tip to tip:',[round(float(v)/s2,3) for v in tips],'inches')
    out.update(plate_thick=round(thick,3),cage=round(cage,3),tips=round(float(np.mean(tips))/s2,3))
    G = json.load(open('heights.json',encoding='utf-8')); h = G['parts']; f = h['F_finger']; print(f"Plate 13: one storey {G['cage']} inches, framing plate {h['plate_under']['z1']-h['plate_under']['z0']:.3f}. The arm of the carry wheel, lifted:")
    fits = []
    for lift,row in ((.215,'F_ring_A'),(-.215,'F_ring_B'),(-.43,'F_ring_C')):
        a,b,c,d = f['z0']+lift,f['z1']+lift,h[row]['z0'],h[row]['z1']; share = (min(b,d)-max(a,c))/(b-a); fits.append(round(share,2)); print(f"  by {lift:+.3f}: it stands at {a:.3f} to {b:.3f}, the row at {c:.3f} to {d:.3f}: {100*share:.0f} percent of the arm is in the row")
    out['rows'] = fits; mid = lambda t,b: round((edge('04',t,1263)+edge('04',b,1263))/2,1); out['marks'] = [[mid(349.3,383.8),mid(395.6,428.2),'.215'],[mid(685.6,716),mid(772.5,804.1),'.430']]; json.dump(out,open('lifts.json','w'),indent=1)
