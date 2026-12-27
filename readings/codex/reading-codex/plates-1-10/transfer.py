"""Elevations 9 and 10. Heights are measured on the axis. The cage below
each upper frame has its zero at the next lower frame top."""
from readings import *
def read_train(p):
    normal=p==9
    # axis x at mid height, dx/dy, tilt and datum. Small differences between
    # belts are preserved. In particular S is not registered onto L.
    x0,slope,scale,frame=({'J':372,'L':498,'A':835,'S':1166,'G':1292,'b1':743,'b2':1592},.0037,186,[354.5,1037.5,1723]) if normal else (
                         {'J':405,'L':525,'A':854,'S':1181,'G':1303},.007,182,[393.5,1065.5,1730])
    for k,t in x0.items():projections.setdefault(k,{})[p]=t
    def at(ax,y):
        return x0[ax]+({'J':-.003,'A':-.003,'L':-.002,'G':-.004,'S':-.004,'b1':-.004,'b2':-.005}[ax] if normal else -.008)*(y-980)
    def tilt(y):return slope*max(.18,min(1.2,(2030-y)/1200))
    def datum(ax,j):
        return round(frame[j]+(at(ax,frame[j])-x0['A'])*tilt(frame[j]),1)
    view='spindles'
    def l(i,ax,q,k='edge',d=(),u=(),**kwargs):
        path=[(at(ax,y)+x,y+x*tilt(y)) for x,y in xy(q)]
        return line(i,p,path,k,d,u,view=view,**kwargs)
    def h(i,ax,top,bottom,j,note=None):
        height(i,p,view,round(at(ax,(top+bottom)/2),1),datum(ax,j),scale,top,bottom,note)
    def vert(i,ax,x,a,b,d=()):l(i,ax,[(x,a),(x,b)],d=d)
    def band(i,ax,w,a,b,style=(),bevel=(0,0),tip=0,split=False):
        # The central wheel is behind two long pinions. The part between
        # them changes from hidden dashes to uninterrupted line.
        t,v=bevel
        def lateral(q):return [(-w,q),(-59,q),(57,q),(w,q)] if split else [(-w,q),(w,q)]
        q=lateral(a)
        if t:q+=[(w-10,a-t),(-w+10,a-t)]
        if t:
            l(i,ax,q,'bevel',d=[0,2,3,4,5] if split else style,loop=True)
        if v:
            l(i,ax,lateral(b)+[(w-10,b+v),(-w+10,b+v)],'bevel',d=[0,2,3,4,5] if split else style,loop=True)
        q=lateral(a)+lateral(b)[::-1]
        l(i,ax,q,'belt',d=[0,2,3,4,6,7] if split else style)
        for side in (-1,1):
            d=style if not split else '*'
            if ax in ('G','J') and view.startswith('selected') and side==(-1 if ax=='J' else 1):
                d=()
                l(i,ax,[(side*(w-55),a-t),(side*(w-10),a-t),(side*w,a),(side*w,b),(side*(w-10),b+v),(side*(w-55),b+v)])
            vert(i,ax,side*(w-tip),a,b,d)
            for x,y in ((a,b),(b,a)):
                l(i,ax,[(side*w,x),(side*(w-tip),y)],'cross',d=d)
    # Each apparent ellipse is the broken end of a shaft.
    for ax,a,r,ry,sk in ([('J',101,61,36,2),('L',147,66,36,-11),('A',154,118,37,2),('S',202,65,35,27),('G',105,60,35,3),
                         ('b1',59,41,16,10),('b2',73,41,15,8)] if normal else [
                         ('J',146,58,35,1),('L',193,64,35,-11),('A',197,116,37,2),('S',157,63,33,26),('G',149,59,35,3)]):
        i={'J':'J-shaft','G':'G-shaft','A':'shaft','L':'L-shaft','S':'S-shaft'}.get(ax,ax)
        l(i,ax,arc(0,a,r,ry=ry,tilt=sk),'break',loop=True)
        for side in [-1,1]:
            end={'J':222,'L':221,'G':263,'S':260,'A':285,'b1':92,'b2':98}[ax] if normal else {'J':260,'L':260,'G':226,'S':213,'A':365}[ax]
            vert(i,ax,r*side,a+side*sk,end)
            if ax!='A':
                vert(i,ax,r*side,end,2053,'*')
        h(i,ax,a-ry,2053,1,'illustrated portion only. Broken ends, full length unknown')
        if ax=='A':
            keytop=183 if normal else 225
            h('key',ax,keytop,end,1,'visible segment, cut off by nearer metal')
            l('key',ax,box(-33,keytop,33,end),'key',u=[2])
            l('key',ax,[(-33,keytop+21),(33,keytop+21)])
    for j in range(3):
        view='F%d'%j
        z=frame[j]
        b0,b1=(-745,853) if normal else (-780,780)
        if not normal:b0,b1=b0-j*3,b1-j*5
        a,b=z,z+[92,93,94][j] if normal else z+[91,90,92][j]
        h('frame','A',a,b,j,'black section, openings suppressed')
        for q in (a,b):l('frame','A',[(b0,q),(b1,q)],d='*')
        # The saw cut in the black area is not the contour of a part.
        # Pairs at a boundary. The lower of the L courses is the TOP of
        # the cage BELOW. No third intermediate pinion here.
        for pos,(small,big) in enumerate(([(326,390),(410,475),(1008.5,1073.5),(1095,1158.5),(1693,1758),(1780,1846.5)] if normal else
                [(362,426),(448,512),(1035.5,1098),(1120,1182),(1703,1766),(1789,1850)])[j*2:j*2+2]):
            view=('foot of upper L' if pos==0 else 'head of lower L')+' / F'+str(j)
            course='L-broad' if pos else 'L-foot'
            band(course,'L',354 if normal else 347,small,big,tip=44)
            h(course,'L',small,big,min(2,j+pos),'on local frame F%d'%(j+pos) if j+pos<3 else 'on F2, cage cropped')
        view=('down' if normal else 'up')+' S / F'+str(j)
        yt,yb=([(413.5,478.5),(1096.5,1160),(1781,1848)] if normal else [(367.5,431.5),(1040.5,1103),(1706,1767)])[j]
        band('S-broad','S',356 if normal else 343,yt,yb,tip=45)
        h('S-broad','S',yt,yb,min(j+1,2),'F2 relative for partial bottom' if j==2 else 'at top of full cage')
        for ax,lines in [('L',[(222,326),(475,1008.5),(1158.5,1693),(1846.5,2053)] if normal else
                              [(262,362),(512,1035.5),(1182,1703),(1850,2053)]),
                         ('S',[(264,382),(478.5,1065),(1160,1753),(1848,2053)] if normal else
                              [(225,335.5),(431.5,1009.5),(1103,1676),(1767,2053)])]:
            for n in ([0,1] if j==0 else [j+1]):
                a,b=lines[n]
                i=ax+'-fine'
                view=ax+' long course '+str(n)
                w=(277 if ax=='L' else 276) if normal else (269 if ax=='L' else 270)
                if n in (1,2):h(i,ax,a,b,n)
                l(i,ax,box(-w,a,w,b),'belt',u=([0] if n==0 else [2] if n==3 else []))
                for s in (-1,1):
                    vert(i,ax,s*(w-36),a,b)
                    for x,y in [(a,b),(b,a)]:
                        l(i,ax,[(s*w,x),(s*(w-36),y)],'cross')
    # Irregular breaks of the two long surfaces.
    for ax,s in ([('L','223 231 255 231 268 234 297 224 317 225 330 218 353 223 420 226 436 222 458 225 484 216 550 226 610 223 663 225 684 220 732 222 749 226 772 219'),
                   ('S','897 293 912 295 961 280 1002 261 1029 258 1057 261 1088 255 1141 260 1211 273 1246 274 1289 281 1349 261 1438 256')] if normal else [
                   ('L','262 273 302 270 322 270 364 257 409 263 485 260 501 266 525 259 617 264 680 260 751 260 796 257'),
                   ('S','920 244 955 245 1014 218 1082 211 1105 209 1146 219 1221 228 1285 235 1358 218 1406 213 1434 217 1460 215')]):
        line(ax+'-fine',p,s,'break')
    # Measured working faces. Active and idle drawn one over the other.
    faces=([[505.5,570,599.5,663.5,818,883,913.5,978],[1189,1254,1285,1352,1506,1571.5,1600.5,1665],[1877,1942,1973,2037.5]] if normal else
           [[541.5,604,634.5,697.5,849.5,914.5,943.8,1008],[1212.5,1277,1306,1369.5,1518,1582.5,1611.5,1674.5],[1881,1943.5,1974,2036.5]])
    for j,face in enumerate(faces):
        for k,(a,b) in enumerate(zip(face[::2],face[1::2])):
            view='A%d/%d'%(4-k,j)
            t=16 if k==2 else 0
            v=16 if k==1 else 0
            band('A8','A',389 if normal else 378,a,b,bevel=(t,v),tip=37,split=True)
            if j<2:
                h('A8','A',a-t,b+v,j+1,'including bevel')
                h('A8','A',a,b,j+1,'square flank')
            if k<=1 and j==0:
                for s in (-1,1):
                    for x in (10,15):vert('A8','A',s*x,a,b)
                    if k==1:l('A8','A',[(s*14,b),(0,b+16)],'bevel')
    for ax,samples in [('J',([(503.5,566),(706.5,776),(1188.5,1253),(1392,1460),(1874.5,1940)] if normal else
                             [(537.5,601),(737,802.5),(1208.5,1272.5),(1407,1472),(1879,1943.5)])),
                       ('G',([(915,981),(709.5,777.5),(1601.5,1665.5),(1395,1463.5)] if normal else
                             [(945.5,1009.5),(742.5,807.5),(1615,1677.5),(1413,1478.5)]))]:
        for k,(a,b) in enumerate(samples):
            j=k//2
            view=('selected' if k%2==0 else 'neutral')+' '+ax+' / '+str(j)
            band(ax,ax,203 if normal else 197,a,b,'*',(15,15),36)
            if j<2:
                h(ax,ax,a,b,j+1,'square flank')
                h(ax,ax,a-15,b+15,j+1,'including bevels')
    if normal:supports()
    else:coupler()

def supports():
    # Plate 9. Native side section. Keep c distinct from the L coupler.
    p=9
    for ax,stations in [('b1',[(748,93,287,391,412),(744,774,970,1073,1095),(742,1462,1657,1760,1780)]),
                        ('b2',[(1595,99,291,359,450),(1591,780,974,1041,1133),(1586,1461,1656,1722,1817)])]:
        for j,(x,a,b,t,g) in enumerate(stations):
            name=ax+'-bush'
            v=ax+' / F'+str(j)
            line(name,9,[(x-61,b),(x-61,a+14),(x-52,a+10),(x-49,a),(x+50,a),(x+56,a+10),(x+61,a+14),(x+61,b)],'section',view=v)
            line(name,9,[(x-61,a+14),(x+61,a+14)],view=v)
            height(name,p,v,x,[354.5,1037.5,1723][j],186,a,b)
            for s in (-1,1):
                line(ax,9,[(x+s*41,t),(x+s*41,g)],view=v)
    for j,(a,b,c,t,g,X,Y) in enumerate([(676,287,866,382,413,1477,291),(671,970,861,1064,1096,1474,974),(671,1657,859,1752,1781,1471,1656)]):
        v='c / F'+str(j)
        line('carrier',9,[(a,b),(c,b),(c,t),(X,t+3),(X,Y),(X+185,Y),(X+185,Y+38),(X+41,Y+38),
             (X+41,g+3),(811-j*4,g),(811-j*4,b+38),(a,b+38)],'section',view=v,u=[8,9,10])
        height('carrier',9,v,1168,[355.5,1039,1724][j],186,t+1,g+1,'central bridge only')
    for s in [
        '926 1095 952 1095 952 1408 1059 1408 1059 1096 1085 1096 1083 1673 1047 1673 1047 1446 953 1446 953 1752 926 1752',
        '1249 1097 1275 1097 1273 1408 1386 1408 1386 1098 1409 1098 1406 1753 1383 1753 1383 1445 1281 1445 1281 1673 1246 1673']:
        line('S-web',9,s,'section')
    for i,a,b,n in [('S-web',1097,1752,'outer rim'),('S-web',1097,1673,'inner sleeve'),('S-web',1408,1446,'web section'),
                    ('S-runner',1673,1752,'under sleeve'),('S-pin',1698,1746,'dashed end')]:
        height(i,9,'S / 1',1166,1724,186,a,b,n)
    line('S-runner',9,box(1053,1673,1278,1752),'section')
    line('S-pin',9,arc(1168,1722,24),'outer',d='*')
    for x in [1062,1271]:line('S-runner',9,[(x,1673),(x,1752)],d='*')
    for s in ['860 1095 860 1158','1482 1098 1482 1160','1417 1098 1417 1160']:line('S-broad',9,s)
def coupler():
    for q in ['288 1120 311 1120 311 1484 416 1484 418 1153 443 1153 441 1597 392 1597 378 1581 378 1500 330 1500 330 1581 315 1597 309 1597 308 1766 285 1766',
              '605 1155 629 1155 629 1487 735 1487 738 1123 758 1123 756 1767 733 1767 733 1599 718 1582 718 1502 670 1502 670 1582 653 1598 604 1598']:
        line('L-web',10,q,'section')
    for x in (353,693):
        line('L-web',10,[(x-38,1598),(x-24,1581),(x-24,1500),(x+24,1500),(x+24,1581),(x+39,1598)],'aperture')
        line('L-web',10,[(x-24,1581),(x+24,1581)])
        line('L-pegs',10,[(x-24,1703),(x-24,1648),(x,1618),(x+24,1648),(x+24,1703)],'section')
        line('L-pegs',10,[(x-24,1648),(x+24,1648)])
    for i,a,b,n in [('L-web',1121,1766,'outer rim'),('L-web',1153,1598,'hub'),('L-web',1486,1501,'floor of web above holes'),
                    ('L-web',1501,1598,'holes including countersink'),('L-pegs',1618,1703,'pegs at rest'),
                    ('L-dogs',1703,1766,'carrier'),('L-pin',1729,1764,'cross pin')]:
        height(i,10,'L / 1',523,1729,182,a,b,n)
    line('L-pin',10,arc(520,1747,17,ry=18),'outer',d='*')
    for q in ['317 1703 727 1705 727 1757 596 1757 596 1776 449 1776 449 1755 317 1755',
              '324 1120 726 1122 726 1155 606 1155 606 1182 443 1182 443 1152 324 1152']:
        line('L-dogs',10,q,'section',d=[4],note='connection to spindle uncertain')
    for q in ['395 1703 395 1693 650 1693 650 1703','398 1703 398 1715 651 1715 651 1703',
              '416 1766 416 1776 630 1776 630 1766','417 1098 417 1107 629 1107 629 1099']:
        line('L-dogs',10,q)
    for x in (441,458,586,605):
        line('L-dogs',10,[(x,1155),(x,1693)],d='*')
        line('L-dogs',10,[(x,1716),(x,1776)])
    for y in (1729,1756):line('L-dogs',10,[(318,y),(728,y)],d='*')
