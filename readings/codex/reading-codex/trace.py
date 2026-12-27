"""Audit observed edges at full resolution. All coordinates in unmodified plate pixels.
See regions.md for conventions. Run from this directory. Python, PyMuPDF and numpy.
"""
from profiles import read,wheels,info,src
from pathlib import Path
import numpy as np
import fitz, json, hashlib, math
from math import pi,cos,sin,hypot,radians,atan2,degrees
from itertools import groupby

plates={n:read(n) for n in ('11','12','13a','13b')}
im=plates['11']
# Clicks denote existing strokes to search, never output polygon points by fiat.
# Place a narrow strip perpendicular to the local path. Viterbi picks a connected
# ink ridge, balancing distance to guide, continuity and darkness. Broken ink
# is allowed in the search but never displayed as a measured line.
def grey(q,field=im):
    x,y=q.real-.5,q.imag-.5
    i,j=x.astype('i'),y.astype('i')
    u,v=x-i,y-j
    return (field[j,i]*(1-u)+field[j,i+1]*u)*(1-v)+(field[j+1,i]*(1-u)+field[j+1,i+1]*u)*v

def follow(points,loop,span,field=im):
    p=np.asarray([complex(*q) for q in points])
    p=p[np.r_[True,abs(np.diff(p))>.1]]
    if loop and abs(p[0]-p[-1])>.1:p=np.r_[p,p[0]]
    d=np.r_[0,np.cumsum(abs(np.diff(p)))]
    c=np.interp(np.linspace(0,d[-1],1+math.ceil(d[-1]/.95)),d,p)
    tang=np.gradient(c)
    if loop:tang[0]=tang[-1]=c[1]-c[-2]
    off=np.arange(-span*2,span*2+1)/2.
    s=c[:,None]+(1j*tang/np.maximum(abs(tang),1e-8))[:,None]*off
    cost=(grey(s,field)-245)/154+(.34/span**1.5)*abs(off)**1.5
    # Match the seam in a closed path too.
    extra=min(18,len(c)-1) if loop else 0
    if loop:cost=np.concatenate([cost[-extra-1:-1],cost,cost[1:extra+1]])
    penalty=.18*(off[:,None]-off)**2
    back=np.empty(cost.shape,dtype=np.int16)
    val=cost[0]
    row=np.arange(len(off))
    for k in range(1,len(cost)):
        m=val[None,:]+penalty
        prev=back[k]=m.argmin(axis=1)
        val=cost[k]+m[row,prev]
    ids=[val.argmin()]
    for k in range(len(cost)-1,0,-1):ids.append(back[k,ids[-1]])
    pts=s[np.arange(len(s)),ids[::-1][extra:extra+len(s)]]
    if loop:pts[-1]=pts[0]
    p=np.round(pts,1)
    # Strictly test accepted segments. Breaks are recorded, not filled.
    if loop:
        # A normal can fold at a corner. Keep only the exterior walk of the
        # measured line. Never interpolate a smooth contour or fill an ink gap.
        from shapely.geometry import Polygon
        geom=Polygon([(z.real,z.imag) for z in p])
        if not geom.is_valid:
            simple=geom.buffer(0)
            pieces=getattr(simple,'geoms',[simple])
            simple=max(pieces,key=lambda g:g.area)
            assert abs(simple.area-geom.area)<max(12,geom.area*.004), (points[0],geom.area,simple.area)
            p=np.array([complex(x,y) for x,y in simple.exterior.coords])
    good=certify(np.round(p,5),field)
    return [[round(float(v.real),5),round(float(v.imag),5)] for v in p],good

def certify(p,field):
    v=np.diff(p)
    n=max(1,int(np.ceil(max(abs(v))/.3)))
    ok=np.ones(len(v),bool)
    for k in range(n+1):ok &= grey(p[:-1]+v*(k/n),field)<=205
    return ok

def ranges(flags):
    out=[]
    for val,group in groupby(range(len(flags)),lambda i:flags[i]):
        g=list(group)
        if val:out.append([g[0],g[-1]+1])
    return out

def arc(x,y,r,start=0,end=360,ry=None):
    if end<start:end+=360
    return [(x+r*cos(a),y+(ry or r)*sin(a)) for a in np.linspace(radians(start),radians(end),2+int(radians(end-start)*r/3))]
def circle(x,y,r):return arc(x,y,r)
def aof(x,y,u,v):return degrees(atan2(v-y,u-x))%360
def path(s):
    if type(s)!=str:return s
    return [tuple(map(float,p.split(','))) for p in s.split()]
def ann(x,y,r,h=None):
    return [circle(x,y,r)]+([circle(x,y,h)] if h else [])
entries=[]
# axis, [smallest,largest] radial boundary in P11, elevation code
def part(key,name,axis,rad,z,role,drive,out,cert,style='solid',teeth=None):
    entries.append(dict(id=key,name=name,axis=axis,centre=axes.get(axis),radii_px=rad,
        edge_13=levels.get(z),level=z,function=role,driven_by=drive,drives=out,
        confidence=cert,line=style,teeth=teeth or {'count':0,'all_round':False},outlines=[]))
def line(points,kind='edge',span=4,plate='11',note=None):
    loop=kind in ('outer','hole','island','key','cutout')
    p,good=follow(path(points),loop,span,plates[plate])
    obj=dict(plate=plate,kind=kind,closed=loop,xy=p,unreadable_edges=ranges(~good))
    if note:obj['note']=note
    entries[-1]['outlines'].append(obj)
    return good.mean()
def ring(x,y,r,h=None,span=3):
    line(arc(x,y,r),'outer',span)
    if h:line(arc(x,y,h),'hole',span)
def shape(points,span=4):return line(points,'outer',span)
def hole(x,y,r,span=3):line(arc(x,y,r),'hole',span)
def poly(x,y,rho,angle):
    return (x+rho*cos(radians(angle)),y+rho*sin(radians(angle)))

# Read off the polar scan by hand (degrees clockwise from east). Each entry
# names one visible tip, including partial and dotted witnesses. No division
# by tooth pitch to generate additional teeth.
tips={
'left':[3.4,14.7,26.2,49,60.3,71.7,83,94.3,105.5,117.4,128.6,140,151.6,163.1,174,186.4,197.7,209,220.3,231.5,242.6,252.9,263,274.1,284.5,295.4,307,318.1,329.4,340.5,351.8],
'big':[7.9,17.5,27.3,37.3,46.6,56.7,66.4,76.8,86.6,96.7,106.7,117,127,136.5,146,156.3,231,240.7,250.4,260,270.2,280.3,290.6,300.6,310.5,320.4,330.5,339.7,348.6,358.3],
'small':[7.9,23.1,40.5,56.5,74.5,91.1,106.8,124.4,140.9,157.8,173.8,188.4,205,222.3,238.7,255,270.8,286.1,302.8,318.4,335.5,351.7],
'main':[7.2,16.3,24.7,33.6,43.2,52.1,60.7,69.6,78.7,87.6,96.8,105,114.8,123.4,132,141.2,150.6,159.8,168.3,177.4,186.2,196.1,205,214.2,222.5,231.7,240.5,249.6,258.7,267,276,285.5,294.5,303.7,312.6,321.6,330,339.5,348.8,357.7],
'lock':[6.7,24.5,42.4,60.2,78.1,96,114.1,132,150,168,186.1,204.3,222.4,240.2,257.3,275.5,294.6,312.6,330.2,348.5],
'inside':[9,26.9,45.4,63.3,80.8,99,189.1,315,333.4,351.6],
'mid':[7.1,20.5,32.9,46,58.4,71.5,83.5,96.2,109.5,122.4,135.2,147.8,160.8,173.6,186.8,199.9,212.9,225.9,238.2,251.2,264.5,277,289.5,301.7,314.7,328,340.2,352.9],
'far':[5.7,17.2,28.7,39.7,50.4,61.6,73,84.2,95.3,106.6,117.6,129,140.8,152,163,174.5,185.8,197.2,208.3,219.8,231.1,242.8,253.3,264.8,275.5,287,297.8,309.5,320.1,332.2,343.8,354.7],
'back':[5.6,17,28.6,39.6,50.6,61.6,73,84.1,95.2,106.6,117.5,129.1,140.7,152.1,163.1,174.4,185.9,197.4,208.4,219.8,231,242.8,253.2,265,275.5,287.3,298,309.4,320.3,332.2,343.6,354.6],
'sector':[1.9,20,38,56.5,75.2,94,112.3]}
axes={'D':[695,940],'B':[1149,1279],'F':[1424,897],'G':[1885,1116],'L':[2336,1094],
 'C':[2066,686],'E':[1723,429],'W':[1841,684],'U':[1732,706],'P':[1104,524],'Q':[956,483],
 'K':[1297,264],'T':[1927,473],'R':[915,56],'support N':[2440,725],'support S':[2236,1461],
 'hidden':[1114,1090]}
# Edges, in native y (upper first) at the middle repeat. 13b has two distinct elevations.
levels={'F lock':{'13a':[1171,1224],'13b':[1172,1224]},'F gear':{'13a':[1243,1327],'13b':[1245,1326]},
 'F wall':{'13a':[1162,1837],'13b':[1159,1836]},'F arm':{'13a':[1606,1702],'13b':[1606,1701]},
 'C tooth':{'13a':[1208,1331]},'C hub':{'13a':[1281,1837]},'C bearing':{'13a':[1738,1944]},
 'rod':{'13a':[1054,1837],'13b-right':[874,1655]},
 'pin':{'13a':[1592,1838],'13b':[1593,1834]},
 'W tab':{'13a':[1460,1494],'13b-right':[1377,1413]},
 'W fork':{'13a':[1294,1364],'13b-right':[1119,1187]},
 'wire end':{'13a':[1555,1593]},'E fork':{'13b-right':[1198,1279]},
 'E sleeve':{'13b-right':[982,1654]},'E foot':{'13b-right':[1519,1654]},
 'E blade':{'13b-right':[738,858]},'E screw':{'13b-right':[642,857]},
 'plate':{'13a':[1837,1944],'13b':[1833,1941],'13b-right':[1654,1761]},
 'E column':{'13b-right':[34,1810]},'C column':{'13a':[65,2276]},'F column':{'13b':[116,2269]},
 'W column':{'13a':[175,2281],'13b-right':[43,1806]},
 'long candidate':{'13a':[403,1050]},'lid':{'13a':[325,403]},
 'F inner':{'13a':[1320,1355],'13b':[1317,1353]}}
def gear(key,name,ax,level,role,drive,out,cert,style='solid',comment=None):
    x,y,r=wheels[key]
    bot,top=info[key]
    ts=tips[key]
    part(key,name,ax,[bot,top],level,role,drive,out,cert,style,
         dict(count=len(ts),all_round=key not in ('left','big','inside','sector'),
              clockwise_tip_degrees=ts,qualification=comment or 'visible crowns'))
    width={'small':7.9,'main':4.45,'mid':6.2,'far':5.65,'back':5.65,
           'left':5.45,'big':4.8,'sector':9.2,'lock':11.5,'inside':11.5}[key]
    pts=[]
    # Only route the observed run. In particular, never repeat a tooth over
    # a blank sector or close a guide across a hidden quadrant.
    for j,t in enumerate(ts):
        a,b=bot,top
        if key=='lock':
            template=[(-.51,a),(-.49,a+15),(-.045,b),(.045,b),(.49,a+15),(.51,a)]
        elif key=='inside':
            template=[(-.55,a),(-.53,a+15),(-.45,b-6),(-.31,b-2),(0,b),(.31,b-2),(.45,b-6),(.53,a+15),(.55,a)]
        elif key=='sector':
            template=[(-.55,a),(-.52,b-5),(-.44,b),(.43,b),(.53,b-5),(.54,a)]
        else:
            template=[(-.53,a),(-.49,b-9),(-.37,b),(.37,b),(.49,b-9),(.53,a)]
        if key=='big' and 215<t<245 and t<235:template=template[2:]
        if key=='big' and t==156.3:template[-1]=(.54,275)
        for k,rho in template:pts.append(poly(x,y,rho,t+k*width))
        if key=='inside':
            line(pts,span=6);pts=[]
        if key=='left' and t==26.2:pts.extend(arc(x,y,245,29.3,46.1))
        if key=='big' and t==156.3:pts.extend(arc(x,y,276,159,228.5))
    if key=='sector':
        pts+=[(2011,790),*arc(x,y,120,117,358),(2263,682)]
    if pts:shape(pts,6)
    return entries[-1]
gear('left','Interrupted west driver','D',None,'Keyed disk with long gap and oblique projection','D spindle','stop pair at SE, B possible on approach','medium, long smooth root actually drawn',comment='31 apparent crowns. One at 26 degrees crossed by a block. Clear interval to 49.')
hole(695,940,78)
gear('big','Broad interrupted follower','B',None,'Lower outline, smooth land on NW','D or external drive','coaxial small pinion, coupling uncertain','medium, trace runs under F and its tips cross other contours','both','Includes intermittent and partial tips at 231 and under F. No tips across smooth land 159–228.')
hole(1149,1279,66)
gear('small','Upper B pinion','B',None,'Small full profile meeting F','B compound train','F gear','high for outline, medium for torque path')
hole(1149,1279,66)
gear('main','Carriage wheel, outer gear','F','F gear','Main fine-pitch ring around the carrier','B and G at transfer level','F wall and arm','high, full circumference, opposed section cuts','both','40. The left group is partly dashed. Count flanks where a top is broken.')
hole(1424,897,234,4)
gear('lock','Pointed locking ring','F','F lock','Separate locking projections around F','F wall','locking jaw contact','medium-high, half the outer count and different section height','both')
hole(1424,897,220,4)
gear('inside','Rounded internal spaces','F','F inner','Observed scallop runs within rim, material side unresolved','possibly hub tongues','inner annulus','low, silhouettes overlap at interrupted arcs','both','Ten rounded excursions visible, not evidence for a complete tooth count. Treat as open traces.')
gear('mid','Transfer pinion','G',None,'Idler between F and dashed L profile','F or L','L or F','high on plan, unsectioned','both')
hole(1885,1116,70)
gear('far','Large step wheel','L',None,'Outer, coarser of coaxial pair','C sector if raised','back, if rigid','high on outline, medium on coupling')
hole(2336,1094,92)
gear('back','Small step wheel','L',None,'Hidden fine profile, crossing G','outer L via common hub','G','high on dashed outline, face width unknown','dashed')
hole(2336,1094,92)
gear('sector','Seven-tooth raising sector','C','C tooth','Intermittent advancing segment, see qualification','C through keyed sliding sleeve','Large L profile then possibly G and F','high for C. 13a puts its teeth on the L side','solid','Only seven tips along the lower and right arc. No normal tooth drawn facing F in this pose.')
# Hubs, shafts and individual features. Letter names are local, not inscriptions.
def descriptor(id,name,ax,r,z,role,drive,out,cert='high, distinct rim',style='solid'):
    part(id,name,ax,r,z,role,drive,out,cert,style)
def shaft(ax,r,z,drive,out,key=None,style='solid'):
    descriptor(ax+'-shaft',ax+' spindle',ax,[0,r],z,'axial member',drive,out,
               'medium, end circle is clear. Fit and support inferred',style)
    x,y=axes[ax]
    shape(circle(x,y,r),3)
    if key:
        descriptor(ax+'-key',ax+' key',ax,[r-6,r+10],z,'key or sliding feather',ax+' spindle',out,
                   'medium, rectangular seat interrupting end circle','both')
        line(key,'key',2)
def boss(ax,r,h,z,drive,out,style='solid'):
    descriptor(ax+'-boss',ax+' annular boss',ax,[h,r],z,'bearing or hub',drive,out,'medium, concentric outlines. Rotational fit unresolved',style)
    ring(*axes[ax],r,h)
shaft('D',58,None,'external','D wheel','700,865 730,875 723,896 692,887')
boss('D',78,58,None,'D key','D wheel')
shaft('B',35,None,'uncertain','B wheel')
boss('B',66,43,None,'shaft or free','small B pinion','both')
line(circle(1149,1279,53))
line('1106,1259 1183,1280 1181,1292 1104,1270','key',3)
line('1152,1219 1159,1199 1188,1209 1182,1228','key',3)
shaft('G',46,None,'unknown','G journal')
boss('G',70,46,None,'G spindle','G pinion')
shaft('L',55,None,'unknown','L journal')
boss('L',92,66,'long candidate','L spindle','large and small step wheels')
line(circle(2336,1094,66))
for ax in ['support N','support S']:
    x,y=axes[ax]
    shaft(ax,31,None,'frame?','L carrier')
    boss(ax,50,31,None,'frame?','L carrier')
    line(circle(x,y,40))
descriptor('bridge','L bridle','L',[0,434],None,'support running behind wheel','two studs','L journal',
           'medium. Broken hidden lines between matching ends. Bore at middle indeterminate','both')
shape([(2393,711),*arc(2440,725,57,195,382),(2481,810),(2476,860),(2495,972),
       (2506,1072),(2496,1144),(2454,1228),(2333,1371),(2287,1476),
       *arc(2236,1461,57,16,191),(2199,1364),(2193,1265),(2169,1156),(2165,1090),
       (2173,1049),(2188,1015),(2212,981),(2249,948),(2285,908),(2322,850)],7)
for a in ('support N','support S'):hole(*axes[a],50)
descriptor('D-dog','West touching dog','D',[198,278],None,'tab in blank part of west rim','D?','cross stop','medium, ink outline high, attachment low')
shape('879,1042 887,1025 944,1050 956,1060 946,1072 933,1071')
descriptor('B-dog','Diagonal stop','B',[274,324],None,'cross tab','B?','west dog','medium, touches oblique tab')
shape('937,1036 954,1022 998,1078 981,1091')
descriptor('hidden-pivot','Dotted concentric seat','hidden',[30,54],None,'possible pivot below B','unresolved','unresolved','low, no anchor visible','dashed')
ring(1114,1090,54,30)
for r in (38,46):line(circle(1114,1090,r))
shaft('F',73,'F column','key','opposed tongues','1422,826 1426,811 1463,821 1459,838')
boss('F',99,73,'F column','F key','opposed tongues','both')
descriptor('tongues','Opposed hub tongues','F',[100,197],'F inner','two opposite dogs in rounded spaces','F spindle?','rim pockets?',
           'medium. Extensions cross the 111 and 121 rims, depths open','both')
line('1233,854 1268,860 1294,857 1310,850 1324,835 1344,808 1365,790 1382,782 1401,777 1424,774 1455,779 1482,790 1506,806 1527,832 1546,874 1556,891 1572,902 1598,910 1621,912 1617,940 1586,936 1562,937 1546,941 1526,959 1507,988 1480,1007 1453,1017 1425,1020 1405,1018 1380,1011 1356,999 1331,976 1310,927 1299,905 1278,890 1257,884 1230,881','outer',6)
hole(1424,897,100)
descriptor('case','Carrying drum and cheeks','F',[111,234],'F wall','support for toothed bands and arm','carriage gear','radial lug','medium, several superimposed circles','both')
ring(1424,897,234,111,4)
for r in (103,122,145,151,220):line(circle(1424,897,r),span=3)
line(arc(1424,897,104,181,361),span=2)
line('1231,804 1234,819 1241,827 1255,830 1249,856')
line('1243,887 1242,909 1222,912 1208,927')
line('1523,746 1533,732 1535,709',span=4)
line('1569,781 1588,770 1618,755 1651,737 1685,723',span=4)
descriptor('F-lug','Carrying arm and eye','F',[149,401],'F arm','drilled arm, currently in chain line','F case','warning and U guide','medium. Dashed contours meet circles of sliding wire','both')
line('1540,790 1560,791 1599,778 1658,743 1684,733 1693,740 1650,773 1615,795 1584,827 1570,855','edge',6)
line(arc(1732,706,56,120,405),span=4)
hole(1732,706,39)
# Record alternative projected positions separately. They do not prove duplicate arms.
line('1257,1020 1318,995 1345,1018 1394,1083 1411,1136 1445,1153 1449,1203',span=5)
line('1275,955 1240,982 1176,1044 1154,1035 1168,982 1178,928 1165,896 1145,867 1158,858 1184,888',span=5)
line('1398,749 1419,719 1427,675 1421,624 1447,618 1465,658 1461,730 1475,761',span=5)
line('1393,1050 1392,1092 1406,1146 1427,1185 1448,1185 1439,1106 1441,1062',span=6)
descriptor('slug','Loose wire in arm','U',[0,39],'pin','bridge in eye, inferred from plate 12 and cuts','wire below','wire above','high in section. Which concentric rim is flange uncertain','both')
ring(1732,706,39)
line(circle(1732,706,29),note='Projection inside head, no evidence of hollow wire in section')
line(circle(1732,706,48))
shaft('W',29,'W column','guide','fork')
descriptor('W-link','Wire bridge and ears','W',[29,155],'W fork','U and W bridge with two opposed extensions','raised lug or wire','two fingers','medium. Two ends shown dashed, matching auxiliary plan','both')
shape('1685,711 1686,689 1700,672 1759,658 1755,614 1796,605 1811,649 1836,640 1864,646 1929,661 1943,708 1860,725 1800,734 1779,739 1788,771 1782,783 1765,793 1749,794 1736,785 1718,756 1697,744',5)
hole(1841,684,29)
line(circle(1841,684,44),span=3)
line('1899,660 1912,715',span=3)
line('1684,711 1667,674 1665,653 1671,639 1681,631 1690,628 1717,630 1759,652',span=4)
line('1734,669 1810,652',span=4)
line('1852,615 1876,646',span=4)
descriptor('W-stem','Carry piece on guide','W',[29,45],'rod','guided vertical sleeve','fork on E','W-link','medium, section symmetry','both')
ring(1841,684,44,29)
descriptor('W-tab','Small projecting ledge','W',None,'W tab','bearing surface for finger or warning','E','wire lift','low, cross section only','section only')
descriptor('W-end','Wire end and shoulder','U',None,'wire end','end over loose wire','U or W','next U','high vertical contact, no isolated perimeter in plan','section only')
shaft('C',82,'C column','external stroke','sector','2070,608 2075,585 2113,595 2107,616','both')
line('2021,772 2026,750 2064,760 2059,783','key',3)
boss('C',120,82,'C hub','C feather','sector','both')
line(circle(2066,686,102))
descriptor('C-back','Broad shoulder behind sector','C',[119,176],'C hub','shoulder and contact ear','C sleeve','possible lifting contact','medium. Return edge cut by other fittings','both')
shape([*arc(2066,686,176,122,352),(2184,665),*arc(2066,686,120,128,351)[::-1]],5)
line('2139,521 2131,567 2134,579 2143,594')
line(arc(2066,686,139,356,474))
descriptor('C-collar','Foot and axial seat','C',None,'C bearing','guide bushing around C','frame','C alignment','medium, section without separate plan outline','section only')
shaft('E',69,'E column','external lift','warning')
descriptor('alarm','Warning sleeve','E',[69,107],'E sleeve','rotating warning on lifting axis','carry arm on F','warning fork','medium, cut and auxiliary plan agree on annulus','both')
ring(1723,429,91,69)
for r in (97,107):line(circle(1723,429,r))
line('1617,418 1623,387 1636,370 1641,370 1646,353 1658,351 1667,339 1681,336 1685,330 1717,322',span=3)
line('1821,375 1826,385 1820,398 1830,403 1830,420 1826,426 1830,434 1828,449',span=3)
descriptor('fork','Open warning fork','E',[90,241],'E fork','U-shaped mouth towards wire','E sleeve','W lug','high, matching shape in auxiliary plan','both')
shape('1664,504 1680,519 1692,540 1699,562 1704,590 1701,625 1699,652 1747,654 1741,625 1742,602 1748,584 1759,574 1772,570 1784,574 1798,590 1819,634 1868,601 1846,574 1827,544 1816,513 1808,464 1790,490 1772,505 1750,516 1723,521 1696,517',4)
line('1700,629 1741,631 1808,617 1835,596 1851,615',span=4)
descriptor('blade','West drive tongue','E',[90,187],'E blade','tongue engaged by long fork','P-link','warning sleeve','medium. The vertical assignment is tentative')
shape('1635,407 1623,420 1605,427 1550,437 1538,446 1541,465 1555,471 1615,462 1637,473 1632,445')
descriptor('E-top','Notched tab and opposed leaves','E',[91,186],'E screw','crown and fine diagonal strokes','unresolved','E detent?','low, purpose open. Two sides meet an indented rim','both')
shape('1716,334 1729,279 1737,280 1741,259 1748,261 1751,248 1765,253 1764,259 1772,261 1775,255 1791,260 1787,274 1793,276 1788,295 1796,298 1781,360 1757,346 1736,341 1716,340',3)
line('1729,278 1796,298',span=2)
line('1741,259 1793,276',span=2)
line('1739,263 1639,347 1654,350 1655,338 1727,278','outer',2)
line('1793,278 1833,403 1820,398 1824,388 1796,300','outer',2)
descriptor('E-base','Lower collar','E',None,'E foot','shoulder and cross stopper','E','sleeve','medium, section only','section only')
shaft('T',16,None,'unknown','short link',style='dashed')
descriptor('latch','Short link on T','T',[16,118],None,'pivot and nose beside C','plunger?','sector catch?','low, interrupted by overlapping shoe','both')
shape([*arc(1927,473,41,98,385),(1986,529),(1950,550),(1922,514)],4)
hole(1927,473,16)
line(circle(1927,473,28))
hole(1959,524,9,2)
line('1951,550 1984,580 2001,571 1986,529','outer',3)
descriptor('socket','Upper oblique housing','T',None,None,'crossed box, possible latch guide','unknown','slider','low, hidden edges and two crossed outlines','both')
shape('1899,269 2055,204 2136,395 1979,461')
for edge in ['1902,280 2057,213','1910,296 2049,236 2101,356 1955,423','1918,316 2055,251 2089,339 1949,404','1924,328 1970,308 1993,358 1941,383','1928,341 1983,317 1990,335 1933,358','1963,271 1994,357 2017,396','2004,248 2062,373']:
    line(edge,span=4)
for edge in ['1921,305 1972,282 2037,253 2054,246','1976,307 2032,283 2065,269 2080,309 2090,326 2039,347 1986,371 1950,386','1937,359 1989,337 2003,332 2028,393','2012,269 2058,369','1921,415 1959,400','2049,289 2061,320 2080,311','1912,399 1946,385 1971,424','1979,354 2002,345 2018,378 1949,407']:
    line(edge,span=4)
line(circle(1965,340,36),span=4)
line(circle(2063,302,11),span=3)
descriptor('slider','Oblique plunger','T',None,None,'bar crossing housing','unknown','T?','low, reciprocal stroke unproved','both')
shape('1962,113 1998,100 2044,210 2007,225',3)
line('1974,142 2009,127')
line('1981,159 2017,144')
shape('1846,321 1908,293 1969,421 1885,448 1845,353',4)
for edge in ['1847,336 1916,311','1878,323 1920,421 1881,437','1989,449 2006,479 2022,486 2037,485 2067,550 2008,579 1992,548']:
    line(edge,span=3)
line(circle(1879,378,13),span=4)
line('1856,370 1867,361 1873,366 1882,355 1893,360 1898,354',span=4)
line('1861,402 1873,393 1879,397 1895,385 1907,388',span=4)
line('1913,488 1926,459 1937,427 1964,525 1985,594',span=3)
line('2007,530 2039,523 2048,561 2016,569','cutout',3)
shaft('P',44,None,'unknown','P fingers')
boss('P',59,44,None,'P spindle','P fingers')
descriptor('P-link','Long fork pointing east','P',[58,485],None,'fork above central teeth','pivot P','E blade','medium, fork and tongue abut. Input and timing open','both')
shape('1152,486 1472,447 1473,439 1486,435 1493,427 1497,411 1572,400 1576,423 1571,430 1550,437 1522,441 1526,475 1561,469 1584,475 1587,501 1511,511 1506,501 1497,495 1483,491 1477,487 1159,548 1164,520')
descriptor('P-bell','Arm to upper cam','P',[58,319],None,'compound lever over P','K cam?','P pivot','medium at contact, lower arms uncertain','both')
shape('1083,467 1114,325 1115,286 1122,262 1136,239 1159,211 1183,217 1165,243 1155,271 1152,301 1141,467 1306,409 1359,373 1373,373 1405,366 1440,355 1450,376 1264,473 1153,486 1155,492 1137,475 1122,466 1101,463',4)
line('1358,373 1384,358 1356,326',span=4)
line('1271,346 1306,364 1340,373 1373,373',span=4)
line('1264,473 1206,505 1304,519',span=4)
descriptor('P-jaw','Lower locking fingers','P',[58,385],None,'two arms meeting pointed ring','P spindle?','locking space?','low at lower ends due to superposition','both')
line('1070,573 1074,755 1105,843 1122,856 1144,856 1125,814 1119,770 1131,580',span=5)
line('1152,559 1296,561 1333,565 1377,578 1423,599 1450,624 1474,649 1445,590 1411,560 1368,538 1300,519',span=5)
line('1070,747 1076,792 1094,826 1109,851',span=5)
line('1137,853 1155,891 1189,910 1141,904',span=4)
line('1138,837 1168,842 1198,849',span=4)
line('1389,579 1410,611 1447,638 1463,667')
shaft('Q',34,None,'unknown','Q rocker')
boss('Q',53,34,None,'Q spindle','Q rocker')
descriptor('Q-rock','West rocker','Q',[53,520],None,'second contact arm','K follower?','lower end near locking ring','medium for straight sides, low at heel','both')
line('937,433 1043,120 1053,124 1061,137 1073,130 1088,151 1118,153 1111,166 1092,175 1072,196 1055,224 1033,267 1015,333 998,450',span=5)
line('944,534 1114,993 1143,990 1159,1018 1175,1043 1205,977 1133,947 1105,841 1001,514',span=5)
shaft('K',58,None,'external','upper cam','1292,210 1296,193 1328,202 1323,219')
boss('K',84,58,None,'K spindle','cam')
descriptor('cam','Upper snail','K',[84,210],None,'asymmetric curved working surface','K spindle','P and Q followers?','medium. Overlap near nose unclear','both')
shape('1093,217 1100,188 1111,162 1129,135 1150,115 1173,95 1200,79 1224,69 1250,79 1277,93 1296,105 1319,126 1336,153 1348,196 1330,186 1307,181 1285,181 1250,187 1218,200 1198,211 1183,224 1184,217 1159,211 1142,228',5)
line('1143,229 1215,247')
line('1183,224 1178,253 1212,257')
descriptor('spring','Fine diagonal and slotted clamp','R',[0,207],None,'slender tangent near rocker','stationary support?','follower bias?','low, leaf or link unknown')
shape('857,34 878,27 902,26 921,29 934,35 941,44 954,66 970,79 949,80 927,88 907,87 886,74 867,53',3)
hole(882,42,9,2)
hole(915,56,18,2)
line('899,48 931,59 929,65 897,54','key',2)
line('949,80 961,79 1083,127 1107,141 1088,151',span=3)
line('950,80 934,66 954,64',span=2)
descriptor('frame','Bed plate, bored','frame',None,'plate','cage diaphragm, interrupted at rods','fixed frame','guides for sliding parts','high, plate sections shown in black','section only')
colors=['#0676cb','#008052','#c64015','#9d28ce','#b1074c','#009495','#904c04','#5855e7']
def paint():
    doc=fitz.open()
    h,w=im.shape
    sheet=doc.new_page(width=w,height=h)
    sheet.insert_image(sheet.rect,filename=str(src/'plate-11.png'))
    palette={}
    for i,rec in enumerate(entries):
        col=colors[i%len(colors)]
        rec['colour']=col
        shape=sheet.new_shape()
        total=bad=0
        for g in rec['outlines']:
            points=g['xy']
            if g['plate']!='11':continue
            badmask=np.zeros(len(points)-1,bool)
            for a,b in g['unreadable_edges']:badmask[a:b]=True
            for a,b in ranges(~badmask):shape.draw_polyline(points[a:b+1])
            total+=len(badmask);bad+=int(sum(badmask))
        if total:
            shape.finish(color=tuple(n/255 for n in bytes.fromhex(col[1:])),width=.92,lineJoin=1,closePath=False)
            shape.commit()
            palette[rec['id']]=[total,bad]
    dest=Path('overlays');dest.mkdir(exist_ok=True)
    for i in range(3):
        for j in range(4):
            box=fitz.Rect(j*675,i*538,w if j==3 else (j+1)*675,min(h,(i+1)*538))
            sheet.get_pixmap(matrix=fitz.Matrix(2,2),clip=box).save(str(dest/f'{chr(65+i)}{j+1}.png'))
    for k,(n,m) in palette.items():
        print(k,n-m,n,round(100*(n-m)/n))
    print(sum(n-m for n,m in palette.values()),'on ink of',sum(n for n,m in palette.values()))
    print(len(entries),'entries,',sum(bool(e['outlines']) for e in entries),'with traces')
def save():
    for obj in entries:
        from shapely.geometry import Polygon
        shell=None
        for p in obj['outlines']:
            if p['closed']:
                poly=Polygon(p['xy'])
                assert poly.is_valid,(obj['id'],'crossing')
                if p['kind']=='outer':shell=poly
                if shell and p['kind']=='hole':assert shell.contains(poly),obj['id']
            curve=np.array(p['xy'])
            bad=~certify(curve[:,0]+1j*curve[:,1],plates[p['plate']])
            assert ranges(bad)==p['unreadable_edges']
    index={n:{'pixels':[a.shape[1],a.shape[0]],'sha256':hashlib.sha256((src/f'plate-{n}.png').read_bytes()).hexdigest()} for n,a in plates.items()}
    text=json.dumps(dict(coordinates='pixel edges from top left, x right y down. y_high then y_low. See regions.md for masks and holes.',
        plates=index,parts=entries),ensure_ascii=False,separators=(',',':'))
    Path('parts.json').write_text(text.replace('{"id":','\n{"id":').replace('{"plate":','\n{"plate":'),encoding='utf-8')
if __name__=='__main__':
    paint();save()
