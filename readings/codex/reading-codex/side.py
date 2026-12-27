"""Independent picks on the native side sheets. Do not copy one cage into
another. Coordinates below are stroke-search guides. See side.md for datums."""
from measure import *
# Diameter pairs from circular ends and shoulders, not distances between centres.
# Plan diameters use the outlines already recorded in parts.json.
samples=[('G shaft',165,240),('G upper boss',204,294),('E shaft',138,196),
         ('E sleeve',181,260),('fixed guide',58,80),('fixed sleeve',88,124),
         ('loose wire',79,110),('G collar',239,351),('G body',239,328),
         ('D shaft',146,210),('D wheel',628,893),('S shaft',110,142)]
fit=samples[:7]
k=sum(u*v for _,u,v in fit)/sum(u*u for _,u,v in fit)
ppi=150*k
rms=(sum((v-k*u)**2 for _,u,v in fit)/len(fit))**.5
print('fit',k,ppi,rms,[(t,round(v-u*k,2)) for t,u,v in samples])
# x of each axis at a given elevation. D breaks across the gutter.
xpos={'a':{'S':[(150,198),(1050,190),(1840,188)],'G':[(100,887),(900,881),(1500,877),(2200,880)],
           'W':[(190,1192),(1000,1186),(1550,1181),(2230,1185)],'U':[(260,1350),(1230,1342),(1850,1345)],'D':[(390,1850),(1340,1844),(2000,1840)]},
      'b':{'D':[(160,21),(1000,24),(1300,26),(2200,24)],'U':[(900,533),(1690,532)]},
      'c':{'U':[(57,919),(1650,919)],'E':[(60,1302),(1460,1302)],'W':[(60,916),(850,919),(1650,919)]}}
# Top of each plate, A and B on opposite pages, C the independent section.
datums={'a':[[[80,255],[880,263],[1430,269],[1640,272],[1710,287]],
             [[80,1051],[880,1049],[1280,1053],[1640,1059],[1710,1063]],
             [[80,1837],[875,1836],[1350,1838],[1635,1838],[1690,1833]]],
        'b':[[[0,270],[500,271]],[[0,1055],[620,1057]],[[0,1835],[620,1834]]],
        'c':[[[721,93],[1171,88],[1630,88]],[[720,876],[1170,873],[1634,870]],
             [[740,1654],[1302,1655],[1632,1651]]]}
plan_centres={'E':(1302,2011),'W':(917,2109),'U':(919,1951)}
def interp(table,at):return np.interp(at,*zip(*table))
def level(code,c,x):
    return float(interp(datums[code][min(c,2)],x)+(c==3)*(782 if code=='c' else 786))
lookup={p['id']:p for p in json.loads(Path('parts.json').read_text(encoding='utf8'))['parts']}
sections=[]
details=[]
def view(code,cage):
    global s,c,plate
    s,c=code,cage
    plate='13a' if s=='a' else '13b'
def piece(id,link,axis,letter,title,xy,h='plain',d=(),u=(),zref=None,note=''):
    p=points(xy)
    assert link in lookup and axis in ('S','G','W','U','E','D','-'),(id,link)
    path=follow(plate,p,True,d,u)
    xp,yp=np.asarray(p).T
    # Report projected extents. A diameter through a cylinder cannot reveal its bore.
    if s=='p':
        r=np.linalg.norm(np.asarray(p)-plan_centres[axis],axis=1)
        if Polygon(p).contains(__import__('shapely').geometry.Point(*plan_centres[axis])):r=np.r_[r,0]
        z=next((x['height_in'] for x in sections if x['id']==zref),None)
        ref=zref
    else:
        zs=np.array([level(s,c,x) for x in xp])-yp
        z=[round(float(t/ppi),4) for t in (zs.min(),zs.max())]
        ref=s+str(c)
        r=xp-interp(xpos[s][axis],yp) if axis!='-' else None
        if r is not None and r.min()<0<r.max():r=np.r_[r,0]
    rp=[round(float(v/k),2) for v in (min(abs(r)),max(abs(r)))] if r is not None else None
    item=dict(id=s+str(c)+'-'+('D-' if axis=='D' else '')+id,letter=letter or None,part11=link,name=title,
              hatch=h,axis=axis,datum=ref,height_in=z,radii11_px=rp,search_picks=p,**path)
    if note:item['note']=note
    sections.append(item)
def detail(owner,name,xy,d=False):
    details.append(dict(owner=owner,name=name,**follow(plate,points(xy),False,'*' if d else ())))
def cross(id,x,y,u,v,d=False):
    detail(id,'tooth convention',[(x,y),(u,v)],d)
    detail(id,'tooth convention',[(x,v),(u,y)],d)
def tube(id,link,axis,letter,name,pairs,**kw):
    # left and right contour stations (y, left x, right x, style to next station)
    v=[(a,y) for y,a,b,t in pairs]+[(b,y) for y,a,b,t in pairs[::-1]]
    n=len(pairs)
    piece(id,link,axis,letter,name,v,
          d=[i for i in range(2*n-1) if i!=n-1 and pairs[min(i,2*n-2-i)][-1]=='d'],
          u=[n-1,2*n-1]+[i for i in range(2*n-1) if i!=n-1 and pairs[min(i,2*n-2-i)][-1]=='u'],**kw)
def basic(id,link,axis,letter,name,x,y,x1,y1,*args,**kw):
    piece(id,link,axis,letter,name,rect(x,y,x1,y1),*args,**kw)
def frame(name,xy,h='plain',u=(),d=()):piece(name,'frame','-','','frame '+name,xy,h,d,u)
# Cut paper ends are not contours of fabricated metal.
view('a',0)
frame('top','79 255 880 263 1430 269 1640 272 1680 278 1710 289 1710 389 1650 378 1441 373 881 367 79 360',u=[5,10])
view('a',1)
frame('middle','71 1051 886 1049 1270 1052 1640 1058 1707 1063 1707 1165 1450 1161 1092 1155 680 1154 72 1156',u=[4,9])
view('a',2)
for i,(l,r) in enumerate([(645,733),(1024,1055),(1101,1145),(1224,1290)]):
    basic('foot'+str(i),'frame','-','','frame, solid section',l,1837,r,1943,'black')
frame('foot4','1399 1839 1521 1839 1521 1881 1668 1879 1669 1943 1399 1945','black')
detail('frame','rear edge through holes','638 1942 1055 1943 1398 1945',True)
# S
view('a',1)
tube('spindle','L-shaft','S','S','pinion shaft',[(148,128,268,'s'),(255,126,268,'d'),(1049,118,262,'d'),(1838,116,261,'d'),(2282,116,261,'u')])
piece('spindle-end','L-shaft','S','S','shaft end',ring(198,153,70,ry=42))
for n,(x,y,a,b,t,e,f,l,r,j) in enumerate([
    (77,322,588,642,327,398,404,511,558,1080),
    (79,1114,584,637,1113,1192,1190,506,552,1866),
    (57,1904,585,636,1903,1983,1978,508,553,2283)]):
    view('a',n+1)
    piece('large','far','S','S','large course, rim to break',[(x,y),(a,t),(a,f),(x,e)],d=[0],u=[3])
    piece('large-tooth','far','S','S','end of large tooth',[(a,t),(b,t),(b,f),(a,f)],d=[0])
    cross('far',a,t,b,f,n!=2)
    if n==0:
        detail('far','tooth face','588 365 642 404')
        detail('far','tooth face','588 403 641 366')
    if n==2:
        detail('back','partial long X','509 1978 526 2282')
        detail('back','partial long X','550 1979 534 2282')
    xb=l-6 if n==0 else l-1 if n==1 else l+1
    xe=r-7 if n==0 else r-2 if n==1 else r+2
    piece('long','back','S','′S','long tooth',[(l,f),(r,f),(xe,j),(xb,j)],d=[2] if n==0 else [],u=[2] if n==2 else [])
    if n!=2:
        detail('back','long X',[(l+3,f),(xb+26,(j+f)/2),(xe-5,j)])
        detail('back','long X',[(r-5,f),(xb+23,(j+f)/2),(xb+6,j)])
    if n!=2:detail('frame','step behind tooth',[(b+9,263 if not n else 1051),(b+9,365 if not n else 1154)],True)
    if n!=2:detail('back','rear shoulder',[(x,j+1),(xb,j),(xe,j)],n==0)
view('a',2)
detail('frame','rear face','62 1837 633 1837',True)
detail('frame','opening','550 1837 633 1837')
detail('frame','rear face','59 1942 642 1942',True)
# G
view('a',1)
tube('shaft','C-shaft','G','G','sector shaft',[(107,767,1007,'s'),(175,766,1006,'d'),(366,765,1004,'s'),(497,764,1003,'d'),(1154,758,998,'s'),(1281,758,996,'d'),(1837,757,997,'s'),(2068,758,1000,'d'),(2282,759,1000,'u')])
piece('face','C-shaft','G','G','end around key', '768 107 769 88 776 81 787 75 806 70 832 66 854 66 893 69 932 75 969 85 996 97 1006 108 1007 121 1001 130 990 138 972 144 948 147 916 148 877 145 841 138 848 135 848 123 805 102 784 110 784 114 775 112')
piece('key-top','C-key','G','','head of key','784 110 805 102 848 123 829 129')
piece('key-nose','C-key','G','','key end','784 110 829 129 829 175 784 174')
piece('key-edge','C-key','G','','return','829 129 848 123 848 136 841 137 840 175 829 175')
basic('key-end','C-key','G','','hidden key foot',793,175,840,245,d='*',u=[0])
piece('cap','C-boss','G','','square shoulder','738 173 1032 177 1032 265 1031 367 738 365 738 263',d=[2,4])
for v in ['780 93 800 83 822 79 839 80','794 88 780 93 785 100','824 76 839 80 825 86','956 94 977 103 990 111 990 121 983 128 952 136','969 95 956 94 968 102']:
    detail('G','rotation arrow',v)
for n,(x,y,t,a,b,q,r,v,m,l,f,g,i,o,z,w) in enumerate([
    (597,423,445,650,686,764,720,497,1047,543,875,918,1068,1007,633,1130),
    (594,1209,1231,646,681,758,715,1281,1043,1329,1663,1706,1066,1793,636,1131),
    (597,1993,2019,647,684,758,716,2068,1043,2117,2283,0,0,0,0,0)]):
    view('a',n+1)
    piece('bevel','sector','G','M','tooth bevel',[(x,t),(x+21,y),(a,y),(a,t)])
    basic('land','sector','G','M','upper land',a,y,q,t)
    basic('end','sector','G','M','tooth end',x,t,a,l)
    cross('sector',x,t,a,l)
    piece('web','C-back','G','M','web at tooth',[(a,t),(b,t),(b,v),(r,v),(r,l),(a,l)])
    basic('shoulder','C-back','G','','shoulder to keyway',b,t,q,v)
    piece('tube','C-boss','G','G','sliding tube',[(r,v),(m,v),(m-1,f),(715 if n!=2 else 717,f)],u=[2] if n==2 else [])
    a1,a2,a3=[(904,929,970),(901,922,962),(902,924,966)][n]
    basic('lug-edge','C-back','G','p?','narrow face of tube lug',a1,v,a2,l)
    basic('lug','C-back','G','p?','wide face of tube lug',a2,v,a3,l)
    if n==2:continue
    basic('ring','C-boss','G','','projecting ring',715,f,i,g)
    basic('skirt','C-boss','G','','lower skirt',715,g,1044,o)
    basic('foot','C-collar','G','','foot on frame',z,o,w,1050 if not n else 1837)
    a0,q1,q2,b0,bt=[(731,759,998,1027,1154),(730,758,998,1025,1942)][n]
    dy=[951,1738][n]
    basic('seat','C-collar','G','','dotted seat',a0,dy,b0+3,dy+11,d='*')
    for key,outer,inner,sign in [('L',a0,q1,-1),('R',b0,q2,1)]:
        piece('bush'+key,'C-collar','G','','bearing at foot '+key,[(outer,dy+11),(inner,dy+11),(inner,bt),(outer,bt)],'/' if n else 'plain',d=[0,1,3] if n else '*')
        piece('fillet'+key,'C-collar','G','','runout at frame '+key,[(outer,dy+11),(outer+sign*2,o),(outer+sign*6,o+27),(outer+sign*16,o+43),(outer,o+43)],d='*')
for n,(x1,x2,x3,start,step,lo,hi) in enumerate([(792,779,839,313,365,497,962),(787,773,832,1095,1154,1281,1748),(788,777,834,1884,1884,2068,2283)]):
    view('a',n+1)
    if n!=2:
        detail('C-key','back of mortise',[(x1,245 if n==0 else 962),(x1,start)],True)
        detail('C-key','back of mortise',[(x3,245 if n==0 else 962),(x3,start)],True)
        for xx in [(787,833),(787,832)][n]:detail('C-key','foot slot',[(xx,962 if not n else 1748),(xx,1029 if not n else 1816)],True)
    if n:basic('keyhead','C-key','G','','upper stop',x1,start-66,x3,start,d='*' if n==1 else [0])
    a=[(start,x2,x3,'d')] if step>start else []
    tube('key','C-key','G','','projecting key faces',a+[(step,x2,x3,'s'),(lo,x2-1,x3-1,'d'),(hi,x2-(4 if n==0 else 0),x3-(4 if n==0 else 0),'u')])
    detail('C-key','stop',[(x2,start),(x3,start)],n!=2)
    for j,k0,dd in [(start,step,True),(step,lo,False),(lo,hi,True)]:
        if j<k0:detail('C-key','arris',[(x3-13,j),(x3-15,k0)],dd)
# Fixed wire, its guide, and the end over the moving wire.
view('a',1)
piece('guide-end','W-shaft','W','','top of guide','1154 193 1159 182 1174 176 1196 177 1217 184 1230 195 1231 203 1220 211 1198 212 1177 208 1157 201')
tube('guide','W-shaft','W','','fixed guide rod',[(195,1154,1231,'s'),(266,1152,1230,'d'),(369,1151,1229,'s'),(508,1150,1228,'d'),(1051,1145,1223,'d'),(1155,1144,1222,'s'),(1295,1142,1220,'d'),(1838,1145,1224,'s'),(2079,1146,1224,'d'),(2282,1145,1224,'u')])
for j,(x,a,r,f,b,g,y,t,hi,l,n,o,ex,ey,z,w) in enumerate([
    (1060,1107,1295,1403,268,370,508,578,673,706,1128,1249,1286,1355,772,809),
    (1054,1101,1287,1399,1052,1156,1295,1362,1461,1492,1123,1244,1278,1351,1556,1593),
    (1056,1102,1291,1398,1838,1944,2079,2149,2246,2282,1127,1248,1282,1355,0,0)]):
    view('a',j+1)
    piece('crook','W-end','W','w','long end towards G',[(x,b),(a,b),(a,y),(x+89,y),(x+89,t),(x-2,t),(x-2,g),(x,g)],
          d=[1,7] if j!=2 else [],u=[0,3])
    basic('block','W-link','W','','upper bridge',a,g,r,y,u=[0])
    detail('W-link','lower arris',[(a-19,y),(r+41,y)])
    xx=[1212,1204,1207][j]
    basic('n-edgeL','W-tab','W','n','edge of lifting tab',xx,y,xx+7,t)
    basic('n','W-tab','W','n','lifting tab',xx+7,y,ex-7,t)
    basic('n-edgeR','W-tab','W','n','edge of lifting tab',ex-7,y,ex,t)
    basic('stem','W-stem','W','w','tube above shelf',n,t,o,hi,u=[1])
    basic('ledge','W-link','W','v?','shelf',n-9,hi,ey,l)
    for dx in [n+27,ey-23]:detail('W-link','shelf arris',[(dx,hi),(dx,l)])
    if j<2:
        basic('lower','W-stem','W','w','tube below shelf',n,l,o,1052 if not j else 1837)
        basic('neck','W-end','U','w','descending end',1291 if not j else 1289,l,1400 if not j else 1402,z)
        basic('pad','W-end','U','','pad above loose wire',r-8,z,f+18,w-8)
        piece('pad-edge','W-end','U','','bevel below pad',[(r-8,w-8),(f+18,w-8),(f+8,w),(r+3,w)])
    tube('upper-pin','W-end','U','w','long leg through frame',[(b,r,f,'d' if j!=2 else 's'),(g,r,f,'s'),(y,r,f,'u'),(l,r,f,'u')],
          note='Only short dashes cross the plate. The long edges below it are solid.')
    detail('W-end','right edge',[(f,y),(f,l)])
    if j==2:continue
    piece('crown','slug','U','′w','top above frame',[(r-1,b),(r+8,b-10),(f-10,b-9),(f,b)],u=[3],
          note='End emerges from the aperture. Its exact connection is hidden.')
# The U-side head in the cut cage is distinct from the pad meeting it.
view('a',2)
piece('slug-head','slug','U','′w','bevel on loose wire','1279 1607 1299 1594 1388 1593 1409 1607')
piece('slug','slug','U','′w','wire in arm','1289 1607 1402 1607 1400 1823 1289 1822')
piece('slug-end','slug','U','′w','chamfer','1289 1822 1400 1823 1389 1831 1299 1831')
piece('next-head','W-end','U','','end below loose wire','1290 1838 1299 1831 1389 1831 1399 1838')
detail('F-lug','arm behind wire','1289 1702 1401 1701',True)
# Main wheel. The right page begins inside the shaft. Never fill the gutter.
view('b',0)
frame('top','0 270 509 270 506 280 492 294 500 310 491 322 494 332 490 343 493 359 486 375 0 374',u=[10])
view('b',1)
frame('middle','0 1055 629 1057 629 1068 614 1084 622 1105 617 1116 623 1124 620 1141 629 1159 0 1158',u=[9])
view('b',2)
frame('foot','345 1834 630 1834 618 1848 627 1861 616 1894 625 1913 618 1940 198 1941 198 1877 345 1877','black')
view('b',1)
piece('shaft-end','F-shaft','D','D','shaft top at fold','0 118 39 122 73 129 103 138 121 152 126 163 120 175 103 185 80 192 56 194 0 189',u=[10])
piece('key-top','F-key','D','','keyway end at fold','0 186 57 191 57 206 0 201',u=[3])
tube('shaft','F-shaft','D','D','spindle at fold',[(160,0,126,'s'),(270,0,126,'d'),(1000,0,126,'d'),(1026,0,132,'d'),(1158,0,132,'d'),(1639,0,130,'s'),(2274,0,130,'u')])
tube('key','F-key','D','','key and groove at fold',[(203,0,55,'s'),(270,0,55,'d'),(1026,1,57,'d'),(1055,1,62,'d'),(1158,1,62,'d'),(1639,1,58,'s'),(2274,1,58,'u')])
for v in ['49 134 81 142 101 151 105 165 98 170 72 177','54 133 65 139 55 144','81 171 72 177 83 180']:detail('D','rotation arrow',v)
for code in ['a','b']:
    view(code,1)
    def D(id,key,l,name,xy,*args,**kw):piece(id,key,'D',l,name,xy,*args,**kw)
    def B(id,key,l,name,x,y,r,b,*args,**kw):basic(id,key,'D',l,name,x,y,r,b,*args,**kw)
    if code=='a':
        D('lock','lock','″D','pointed teeth','1446 386 1631 389 1670 392 1707 403 1707 453 1665 444 1620 441 1446 438',u=[3])
        cross('lock',1446,387,1513,439,True)
        D('spacer','case','','land between courses','1504 439 1633 442 1707 453 1707 476 1648 465 1504 462',u=[2])
        D('rim','main','′D','gear face','1396 461 1637 465 1670 468 1707 476 1707 542 1643 532 1396 528',u=[3])
        cross('main',1397,462,1440,528,True)
        D('bevel','main','′D','gear bevel','1396 528 1643 532 1707 542 1707 556 1653 550 1415 545',u=[2])
        D('band','case','','low band','1491 547 1643 549 1707 556 1707 615 1646 605 1491 602',u=[2])
        detail('case','band arris','1512 545 1512 603')
        detail('case','broken edge through courses','1514 374 1511 547',True)
        D('hub','case','','upper hub','1647 604 1707 615 1707 727 1646 718',u=[1])
        D('mould','case','','hub chamfer','1646 718 1707 727 1707 741 1630 732 1637 731',u=[1])
        D('boss','case','','hub below chamfer','1630 732 1707 741 1707 832 1629 824',u=[1])
        D('tab','case','t?','small projection','1683 748 1707 751 1707 794 1683 790',u=[1])
        D('arm','F-lug','','arm break','1604 824 1707 831 1707 922 1569 918 1584 907 1580 903 1599 888 1607 870 1600 869 1611 855 1610 839 1604 839',u=[1])
        D('lower','case','','lower hub','1624 919 1707 923 1707 1014 1624 1008',u=[1])
        D('cove','case','','lower moulding','1624 1008 1707 1014 1707 1032 1600 1030 1612 1024 1617 1010',u=[1])
        D('foot','case','','base','1598 1030 1707 1032 1707 1063 1598 1059',u=[1])
    else:
        B('lock','lock','″D','pointed teeth',0,389,420,441,u=[3])
        cross('lock',354,390,419,441,True)
        B('spacer','case','','land between courses',0,440,363,463,u=[3])
        B('rim','main','′D','gear face',0,463,470,529,u=[3])
        cross('main',423,463,470,529,True)
        D('bevel','main','′D','gear bevel','0 545 0 529 470 529 456 546',u=[0])
        B('band','case','','low band',0,545,309,601,u=[3])
        B('tab','F-lug','r','projection at band',309,546,364,601)
        B('lip','F-lug','r','end face',364,546,374,601)
        detail('case','broken edge through courses','353 375 356 601',True)
        B('hub','case','','upper hub',0,601,216,718,u=[3])
        D('mould','case','','hub chamfer','0 718 216 718 234 730 0 731',u=[3])
        B('boss','case','','hub below chamfer',0,730,234,823,u=[3])
        B('tab2','case','t?','small projection',0,741,30,784,u=[1,3])
        detail('main','shoulder of tooth','424 463 425 546',True)
        B('arm','F-lug','','arm with eye',0,823,608,919,u=[3])
        B('lower','case','','lower hub',0,919,239,1007,u=[3])
        D('cove','case','','lower moulding','0 1006 248 1008 265 1026 0 1025',u=[3])
        B('foot','case','','base',0,1025,273,1056,u=[3])
        for yy in (0,784):
            view('b',1+yy//784)
            piece('slug-head','slug','U','′w','upper bevel',[(467,822+yy),(485,809+yy),(576,810+yy),(592,822+yy)])
            piece('slug','slug','U','′w','loose wire',[(476,822+yy),(586,822+yy),(588,1041+yy-6*(yy>0)),(480,1041+yy-6*(yy>0))],d=[1,3] if not yy else [])
            if not yy:
                for xx in [480,587]:detail('slug','free length',[(xx,919),(xx,1041)])
            t=1041 if not yy else 1820
            piece('slug-end','slug','U','′w','lower bevel',[(480,t),(588,t),(574,t+9),(493,t+9)])
    view(code,2)
    if code=='a':
        B('point','lock','″D','locking tooth',1440,1172,1506,1222)
        detail('lock','tooth convention','1440 1173 1494 1223')
        detail('lock','tooth convention','1440 1220 1504 1173')
        D('root','lock','','small shoulder','1496 1222 1506 1222 1506 1232')
        B('tooth','main','′D','gear tooth end',1397,1244,1433,1309)
        cross('main',1397,1244,1433,1309)
        B('gear','main','′D','gear root',1433,1244,1506,1309,'/')
        D('bevel','main','','lower bevel','1396 1309 1506 1310 1506 1328 1403 1325')
        B('projection','F-lug','r?','warning projection',1482,1327,1506,1391)
        D('rim','case','D','wall returning to hub','1506 1161 1527 1161 1524 1368 1663 1368 1663 1413 1640 1422 1640 1393 1506 1392','/',u=[4])
        B('inside','inside','g?','top inner ring',1527,1161,1577,1208,'/')
        B('top-dog','case','a','upper zero lug',1525,1274,1571,1303,'/')
        D('low-dog','case','s','lower zero lug','1525 1322 1570 1323 1570 1340 1553 1356 1525 1356','/',u=[2])
        B('tube','F-boss','','central tube upper at fold',1688,1165,1708,1226,u=[1])
        B('tube2','F-boss','','central tube lower at fold',1686,1252,1708,1367,u=[1])
        detail('case','inner face of ring at fold','1577 1208 1707 1209')
        D('web','tongues','u?','radial tongue at fold','1555 1226 1708 1226 1708 1253 1555 1252',u=[1])
        B('sleeve-end','case','','short wall at fold',1663,1368,1685,1413,'\\',u=[2])
        D('boss','case','D','hub with cove','1669 1418 1667 1835 1641 1836 1641 1606 1631 1606 1631 1514 1640 1508 1643 1498 1649 1495 1649 1428','/',u=[9])
        D('arm','F-lug','','arm through eye','1401 1607 1641 1606 1641 1836 1597 1838 1598 1811 1610 1804 1613 1794 1623 1793 1624 1703 1400 1702','/')
        B('ear','F-lug','','outer cheek of eye',1264,1607,1289,1702,'/')
        D('bush','case','','bearing wall and foot','1669 1418 1687 1411 1688 1808 1691 1808 1691 1874 1521 1881 1521 1839 1665 1835','\\',u=[0])
        D('spigot','case','','foot below flange','1669 1875 1691 1874 1691 1939 1669 1942','\\')
        detail('case','inner face of bearing','1692 1410 1692 1808')
        for y in (1639,1808,1873,1938):detail('case','edge disappears at fold',[(1687,y),(1707,y-2)])
        detail('case','below frame','1690 1938 1690 1995')
        detail('case','shaft cut','1690 2021 1690 2259')
        view('a',3)
        D('web','tongues','u?','next tongue','1559 2007 1634 2005 1691 1996 1691 2022 1653 2029 1559 2032',u=[2])
    else:
        B('point','lock','″D','locking tooth',361,1172,425,1223)
        cross('lock',361,1172,425,1223)
        B('root','lock','','small shoulder',361,1223,368,1245)
        B('tooth','main','′D','gear tooth end',429,1245,474,1309)
        cross('main',429,1245,474,1309)
        B('gear','main','′D','gear root',361,1245,429,1309,'/')
        B('bevel-land','main','','return below root',361,1309,429,1326)
        D('bevel','main','','bevel below tooth','429 1309 474 1309 456 1326 429 1326')
        D('rim','case','D','rim, hub and cove in section','336 1159 361 1159 361 1390 222 1390 222 1489 226 1493 228 1503 237 1509 237 1605 222 1605 222 1834 198 1834 198 1364 336 1364','/')
        B('inside','inside','g?','upper inner ring',287,1159,336,1203,'/')
        B('top-dog','case','a','upper zero lug',287,1271,336,1302,'/')
        B('low-dog','case','s','lower zero lug',287,1318,336,1352,'/')
        B('web','tongues','u?','radial tongue',0,1222,312,1249,u=[3])
        B('tube','F-boss','','central tube upper',0,1159,173,1222,u=[3],d=[2])
        B('tube2','F-boss','','central tube waist',0,1249,173,1363,u=[3],d=[2])
        D('tube3','F-boss','','central tube lower','0 1363 173 1363 170 1640 0 1640',u=[3],d=[0])
        detail('case','back of top ring','0 1204 286 1203',True)
        detail('case','back of top ring','173 1203 287 1203')
        D('arm','F-lug','','arm and foot moulding','222 1605 478 1606 478 1700 244 1700 244 1784 252 1785 254 1798 259 1805 270 1809 270 1834 222 1834','/')
        detail('F-lug','end of cut through eye','478 1700 586 1701')
        B('ear','F-lug','','outer cheek of eye',586,1606,609,1701,'/')
        D('bush','case','','bearing wall and flange','179 1363 198 1363 198 1834 345 1834 347 1877 170 1877 170 1815 176 1815','\\')
        D('clear','F-boss','','thin strip inside bearing, identity open','172 1363 179 1363 176 1815 170 1815',note='A pair of lines 5–7 px apart. The unhatched strip could be clearance.')
        B('spigot','case','','below bearing flange',170,1877,198,1941,'\\')
        B('stem','F-boss','','central continuation',0,1640,170,2001,u=[3],d=[2])
        for yy in (1815,1877,1941):detail('case','hidden edge through shaft',[(0,yy),(171,yy)],True)
        view('b',3)
        B('web','tongues','u?','next radial tongue',0,2001,310,2029,u=[3])
        B('stem','F-boss','','continuation at foot',0,2029,170,2274,u=[2,3])
        for yy in (2002,2030):detail('case','hidden edge through shaft',[(0,yy),(170,yy)],True)
# Separate right-hand elevation and cut through E.
view('c',0)
frame('top','726 93 1171 88 1630 88 1626 113 1617 124 1628 143 1628 160 1633 182 1630 189 1171 189 711 196 717 181 710 163 716 150 707 133 709 111 715 99')
view('c',1)
for j,(x,r) in enumerate([(718,853),(940,1173),(1431,1636)]):
    frame('middle'+str(j),[(x,876-j*2),(r,875-j*2),(r,981-j*2),(x,981-j*2)],'black')
detail('frame','rear edge through holes','854 981 1172 979 1431 978',True)
view('c',2)
frame('foot','735 1654 1300 1655 1637 1651 1622 1670 1631 1685 1621 1700 1632 1727 1637 1758 1484 1762 1197 1760 739 1761 745 1743 737 1718 742 1697')
view('c',1)
piece('end','W-shaft','W','','end of fixed guide','875 52 888 46 916 43 944 47 958 56 948 65 927 73 899 71 875 60')
piece('head','W-stem','W','','lip at plate','861 90 867 83 959 83 972 90',d=[1])
tube('guide','W-shaft','W','','fixed guide rod',[(57,875,958,'s'),(91,875,958,'d'),(870,880,959,'d'),(1655,880,957,'d'),(1760,880,956,'s'),(1793,880,956,'u')])
piece('guide-end','W-shaft','W','','guide foot',ring(918,1792,38,ry=14))
piece('Etop','E-shaft','E','E','shaft end','1204 50 1224 42 1254 36 1298 33 1344 35 1374 40 1401 50 1394 57 1374 67 1336 74 1295 74 1256 70 1226 65 1204 57',u=[])
piece('Ebottom','E-shaft','E','E','shaft lower end','1206 1791 1211 1785 1224 1779 1256 1772 1292 1770 1341 1770 1378 1777 1395 1784 1402 1791 1389 1800 1365 1808 1313 1812 1277 1810 1236 1804 1215 1797')
tube('E','E-shaft','E','E','shaft',[(55,1204,1401,'s'),(88,1204,1400,'d'),(874,1205,1400,'s'),(1654,1206,1400,'d'),(1761,1206,1400,'s'),(1791,1206,1400,'u')])
for j,(x,y,r,b,st,lt,top,bot,led,t0,t1,t2,base) in enumerate([
    (849,91,971,194,335,402,417,495,527,595,622,630,875),
    (854,875,976,980,1119,1185,1198,1279,1312,1376,1402,1412,1654)]):
    view('c',j+1)
    a0=x+7; a1=977+j*2
    basic('left','W-end','W','w','outer strip',x,b,x+20,lt)
    basic('stem','W-stem','W','w','wire sliding along guide',x+20,b,x+76,lt)
    basic('strip','W-stem','W','w','narrow strip',x+76,b,x+86,st)
    basic('right','W-stem','W','w','outer side',x+86,b,r,st)
    if not j:
        for xx in [849,860,869,925,935,972]:detail('W-stem','wire in frame',[(xx,y),(xx,b)],True)
        detail('W-end','hidden length','861 194 861 335',True)
    else:
        basic('through','W-stem','W','w','through frame',872,875,929,981)
        basic('throughL','W-end','W','w','side in frame',854,875,872,981)
        basic('throughR','W-stem','W','w','lip in frame',929,875,939,981)
    basic('n','W-tab','W','n','lug above fork',a1,st,1042+j*4,lt)
    basic('n-base','W-tab','W','n','root of lug',x+76,st,a1,lt)
    detail('W-tab','shoulder',[(x,st),(x+76,st)],True)
    basic('upper','W-stem','W','w','wire above ledge',a0,lt,a1,led,d=[2])
    basic('ledge','W-link','W','v?','lower tab',926,bot,1047+j*2,led,u=[3])
    basic('lower','W-stem','W','w','wire under ledge',a0,led,a1,base,d=[0])
    for suffix,u1,v1 in [('L',790+j,a0),('R',a1,1040+j*2)]:
        basic('pad'+suffix,'W-end','U','w','wire foot '+suffix,u1,t0,v1,t1)
        piece('pad-edge'+suffix,'W-end','U','','bevel '+suffix,[(u1,t1),(v1,t1),(v1-10*(suffix=='R'),t2),(u1+12*(suffix=='L'),t2)])
    if not j:
        for xx in [864,974]:detail('W-end','hidden step',[(xx,led),(xx,t0)],True)
        for yy in (t0,t1,t2):detail('W-end','pad behind tube',[(a0,yy),(a1,yy)],True)
view('c',1)
basic('E-tube','alarm','E','E','warning sleeve',1172,190,1431,738,u=[2])
for xx in [1172,1431]:detail('alarm','hidden shoulder',[(xx,88),(xx,190)],True)
basic('fork','fork','E','k / m','warning arms in elevation',976,417,1242,494,u=[1])
for i,(l,r) in enumerate([(976,985),(985,997),(997,1022)]):
    basic('cheek'+str(i),'fork','E','k / m','edge of fork '+str(i),l,418,r,495)
basic('shoulder','alarm','E','','collar above narrow band',1163,738,1391,822)
basic('bar','blade','E','e?','outside face of projecting boss',1461,642,1508,855)
basic('block','blade','E','e?','boss on collar',1381,642,1461,855,u=[3])
for i,(y,r,h) in enumerate([(668,7,12),(731,10,20)]):
    piece('eye'+str(i),'blade','E','','black end or hole '+str(i),ring(1484,y,r,ry=h),'black')
basic('collar','E-base','E','','narrow band',1149,822,1410,857)
for i,(l,r) in enumerate([(1269,1278),(1278,1287),(1312,1319),(1319,1329),(1357,1362),(1362,1374)]):
    basic('band'+str(i),'E-base','E','','edge on band '+str(i),l,822,r,856)
basic('step','E-base','E','','lower land',1163,857,1442,873)
view('c',2)
piece('E-left','alarm','E','E','sleeve with fork root','1172 873 1205 873 1205 1520 1171 1520 1171 1279 1088 1279 1088 1198 1172 1197','/')
basic('E-right','alarm','E','E','sleeve far wall',1400,872,1431,1520,'/')
basic('fork','fork','E','k / m','arm beyond cut',989,1198,1088,1279)
piece('shoeL','E-base','E','','foot and thin projecting rim','1164 1520 1206 1520 1206 1654 1164 1654 1164 1640 1152 1640 1152 1604 1164 1604','\\')
piece('shoeR','E-base','E','','foot and thin projecting rim','1400 1520 1443 1520 1444 1604 1458 1604 1458 1639 1444 1639 1443 1654 1400 1654','\\')
detail('E-base','shoulder behind section','1205 1520 1400 1520',True)
basic('pin','E-base','E','','hidden transverse pin or drilling',1189,1546,1385,1595,d='*')
piece('pin-end','E-base','E','','solid end in bore','1373 1546 1388 1545 1395 1554 1398 1575 1392 1591 1382 1595','black')
piece('pin-back','E-base','E','','opposite end',ring(1189,1570,10,ry=24),d='*')
for xx in [1173,1432]:detail('E-base','below foot',[(xx,1655),(xx,1761)],True)
# Small plan. Link heights only where identifiable in the cut. Treat bores as
# negative outlines, never solids inside solids.
view('p',0)
piece('end','slug','U','′w','end of moving wire',ring(919,1951,56),zref='b2-slug')
piece('centre','slug','U','′w','smaller end',ring(919,1951,43),zref='b2-slug-head')
piece('cheek','F-lug','U','','eye carrier','814 1928 935 1891 994 1867 1014 1869 1034 1884 1043 1907 1041 1929 1025 1947 998 1969 963 1992 930 2006 824 2017 808 2012 794 1994 790 1976 791 1956 800 1940',d=[6,7,8,9,10],zref='b2-D-arm')
piece('W','W-shaft','W','','guide circle',ring(916,2109,41),zref='c1-guide')
piece('boss','W-stem','W','w','sleeve circle',ring(917,2109,62),d='*',zref='c2-lower')
piece('link','W-link','W','w','bridge with lug','864 1946 973 1946 974 2007 1040 2007 1045 2066 976 2081 978 2118 968 2144 953 2178 933 2236 924 2244 871 2250 859 2238 853 2220',u=[0],zref='c2-upper')
piece('toe','W-end','W','w','toe towards G','855 2201 936 2193 937 2224 925 2243 871 2250 858 2238 854 2223',zref='a2-crook')
piece('n','W-tab','W','n','upper tab between arms','975 2007 1040 2007 1045 2066 977 2081',d=[3],zref='c2-n')
piece('tab','W-link','W','v?','lower tab below arms','973 1937 1026 1948 1019 1985 1019 2011 1024 2062 1031 2091 1044 2128 955 2168 937 2172 917 2172 975 2096',d=[0,1,2,3,4,5,7,8],u=[9,10],zref='c2-ledge')
piece('shaft','E-shaft','E','E','warning shaft',ring(1302,2011,101,ry=102),zref='c1-E')
piece('tube','alarm','E','E','inner contour',ring(1302,2011,129,ry=130),zref='c2-E-right')
piece('band','alarm','E','E','middle contour',ring(1302,2011,140,ry=142),d=range(16,87),zref='c2-shoeL')
piece('edge','E-base','E','','outer contour, interrupted','1171 1929 1188 1907 1215 1880 1245 1863 1275 1857 1300 1855 1340 1859 1378 1875 1406 1896 1407 1909 1421 1910 1434 1931 1431 1941 1444 1947 1450 1970 1446 1979 1455 1986 1457 2012 1455 2035 1451 2051 1438 2090 1405 2127 1372 2149 1361 2146 1353 2159 1328 2165 1318 2158 1309 2167 1286 2167 1278 2156 1266 2163 1246 2158 1205 2137 1189 2118 1167 2090 1153 2059 1149 2013 1153 1975',d=[4,5,18,19,20,33,34,35,36,37],zref='c1-collar')
piece('fork','fork','E','m / k','both arms and open throat','1002 1917 1040 1930 1087 1942 1129 1942 1164 1935 1213 1920 1191 1947 1176 1977 1172 2013 1177 2052 1185 2074 1202 2095 1231 2120 1190 2115 1165 2115 1133 2119 1098 2128 1059 2143 1023 2163 1011 2140 999 2094 1053 2082 1076 2074 1092 2053 1097 2039 1095 2025 1088 2009 1075 1999 1065 1994 1039 1989 986 1985 991 1950',zref='c2-fork')
piece('arm','blade','E','e?','projecting boss','1432 2014 1444 2026 1506 2065 1459 2152 1406 2125 1377 2117 1407 2092 1424 2059',zref='c1-block')
piece('stop','E-top','E','','opposite lug','1265 1888 1278 1866 1289 1844 1338 1848 1340 1861 1352 1891 1320 1883 1291 1883',zref=None,note='No unique elevation for this projection.')
piece('pin','E-base','E','','oblique hidden strip','1176 1975 1192 1928 1440 2051 1410 2098',d=[1,3],u=[0,2],zref='c2-pin',note='Candidate projection of the cross drilling.')
for v in ['1318 1898 1341 1902 1369 1914 1389 1935','1372 1929 1389 1935 1382 1915','1227 2104 1264 2124 1295 2130','1278 2117 1295 2130 1277 2138']:
    detail('E','rotation arrow',v)
detail('fork','corner','1227 2121 1244 2106')
assert len({x['id'] for x in sections})==len(sections)
assert all(x['datum'] in {q['id'] for q in sections} for x in sections if x['id'].startswith('p') and x['datum'])
print(len(sections),'outlines',len(details),'detail paths')
save('parts-13.json',dict(sha256=hashes,scale=dict(pairs=samples,fitted_first=len(fit),ratio=k,px_per_in=ppi,rms=rms),
     axes=xpos,detail_axes=plan_centres,datum_lines=datums,parts=sections,details=details))
