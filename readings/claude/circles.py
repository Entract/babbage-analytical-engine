"""How round are the circles of a plate, and where are their centres? A page can be stretched when it is printed and scanned: the same stretch then shows in every circle.
python -X utf8 circles.py 11"""
import sys, json, numpy as np
from ink import *
N = {'11': dict(left_hub=(695,940,78),left_shaft=(695,940,58),low_hub=(1149,1277,66),F_shaft=(1424,898,72),F_hub=(1424,898,99),F_ring_in=(1424,898,223),F_ring_out=(1424,898,235),E_shaft=(1722,428,69),E_collar=(1722,428,91),
  C_shaft=(2067,684,83),C_sleeve=(2067,684,103),pivot1_in=(956,482,35),pivot1_out=(956,482,53),pivot2_in=(1103,523,45),pivot2_out=(1103,523,59),cam_shaft=(1297,263,59),cam_hub=(1297,263,84),big_hub=(2336,1092,91),big_2=(2336,1092,66),
  idler_hub=(1885,1116,69),idler_in=(1885,1116,46),wire=(1733,703,30),wire_out=(1733,703,40),rod=(1843,682,30))}
# circles close to other lines: a narrow window from the start, and where needed only a part of the way round (degrees, 0 right, 90 down)
M = {'11': dict(E_sleeve=(1722.8,430,90.5),E_collar=(1722.9,429.8,97.8),big_2=(2334.9,1093.4,66),F_tube=(1424,897.5,99.5),F_hub_hid=(1424,897.5,103.5),F_fing_top=(1424,897.5,116,215,325),F_fing_low=(1424,897.5,111,57,133),F_step=(1424,897.5,123.5),F_hid1=(1424,897.5,146),F_hid2=(1424,897.5,151),F_hid3=(1424,897.5,218),
  wire_boss=(1732,706,55),wire_b2=(1732,706,47.5),wire2_a=(1114,1089,29),wire2_b=(1114,1089,38),wire2_c=(1114,1089,46),wire2_boss=(1114,1089,55.5),rod_tube=(1840.5,683.5,44),
  boss_a1=(2440.5,724.5,48.5),boss_a2=(2440,725,41),boss_a3=(2440,725,32),boss_b1=(2235.8,1460.6,49.5),boss_b2=(2236,1463,41),boss_b3=(2236,1463,31),
  trip_out=(1926.5,472,40.4),trip_dash=(1926.5,472,28.6),trip_in=(1926,472,15.5),trip_pin=(1959.4,523.6,8.2),C_drum=(2064.8,684.3,120),C_step=(2064.8,684.3,139.5,1,114),C_flange=(2064.8,684.3,177,125,350),big_3=(2335.2,1093.3,55),
  screw1=(914.2,55.5,17.4),pin1=(881.7,42.2,8.6),low_1=(1149,1278,53),low_2=(1149,1278,43),low_3=(1149,1278,35),low_plain=(1151,1281.5,280,158,226))}
if __name__ == '__main__':
    n = sys.argv[1] if len(sys.argv) > 1 else '11'; a = plate(n); out = {}
    for k,(x,y,r) in N[n].items():
        for tol in (12,6,4): 
            T,R = ring(a,x,y,r,tol)
            if len(T) < 60: break
            f = fit_ring(T,R,x,y); x,y,r = f['cx'],f['cy'],f['r']
        if len(T) < 60: print(k,'only',len(T),'points'); continue
        out[k] = f; e = np.hypot(f['c2'],f['s2'])/f['r']*100; print(f"{k:12} centre {f['cx']:8.2f} {f['cy']:8.2f}  r {f['r']:7.2f}  x/y {200*f['c2']/f['r']:+5.2f}%  skew {200*f['s2']/f['r']:+5.2f}%  rms {f['rms']:.2f}  {f['used']}/{f['of']}")
    for k,v in M.get(n,{}).items():
        x,y,r = v[:3]; lo,hi = v[3:] if len(v) > 3 else (0,360); part = len(v) > 3
        for tol in (5,3.5,3):
            T,R = ring(a,x,y,r,tol); ok = (T-lo)%360 <= hi-lo; T,R = T[ok],R[ok]; f = fit_ring(T,R,x,y,two=not part); x,y,r = f['cx'],f['cy'],f['r']
        out[k] = dict(f,span=[lo,hi]); print(f"{k:12} centre {f['cx']:8.2f} {f['cy']:8.2f}  r {f['r']:7.2f}  x/y {200*f['c2']/f['r']:+5.2f}%  skew {200*f['s2']/f['r']:+5.2f}%  rms {f['rms']:.2f}  {f['used']}/{f['of']}")
    json.dump(out,open(f'circles-{n}.json','w'),indent=1)
