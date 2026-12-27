"""Picks made after inspection of the first residual maps.
Keep their contribution separate in the forward and reverse checks."""
from sections import reg
from readings import *
def add(i,p,q,note,d=False,w=4):
    m=line(i,p,q,'supplement',note=note,w=w,d='*' if d else ())
    m['supplement']=True
def more():
    for s in ['270 313 281 314 307 329','1038 351 1067 352','946 843 964 855']:
        add('A1',1,s,'interrupted flank or tip',w=6)
    for s in ['463 480 455 526 441 561','868 518 859 561 854 590']:
        add('arms',1,s,'alternative position behind finger',True,6)
    add('carrier',8,arc(1558.5,1766,77.5,163,358),'end of carrier, second eye')
    add('carrier',8,arc(1558,1764,60,182,339),'second eye inner boundary')
    add('carrier',8,arc(1556,1766,50,184,345),'second eye at post')
    add('carrier',8,'1322 1235 1350 1255 1382 1287 1409 1328 1438 1420','hidden slope',True,6)
    add('L-dogs',8,'200 1466 213 1478 232 1483 253 1481','arm end',True)
    add('S-broad',8,'1551 1444 1575 1444 1588 1447 1595 1456','lower flank of tooth at right')
    add('A8',8,'751 180 770 184','root near top')
    # Some boundaries of the openings are seams, not continuous plates.
    for p in (2,3,4,5,6,7):
        ys,ax,dx,dy,width,scale,ext,end=reg[p]
        def x(y):return ax+(y-980)*dx
        def horizontal(i,y,a,b,note,d=False):
            add(i,p,[(x(y)+v*width/856,y+dy*v*width/856) for v in (a,b)],note,d,5)
        if p==2:
            for y in (435,450,793,807,1214,1228,1571,1586):
                horizontal('A1',y,-384,-170,'rim return')
                horizontal('A1',y,170,384,'rim return')
                horizontal('A1',y,-170,170,'far return',True)
            for y in (606,637,1384,1414):
                for s in (-1,1):horizontal('A1',y,s*226,s*292,'recess mouth')
        if p!=2:
            # Offsets were measured at two different levels in each impression.
            spans={3:[(457,467,526,539,1434,1447,1507,1518),(451,463,523,535,1431,1443,1502,1514)],
                   4:[(458,469,528,541,1434,1447,1504,1517),(460,472,531,543,1440,1451,1507,1521)],
                   5:[(453,463,517,529,1355,1367,1422,1434),(455,466,521,531,1359,1369,1425,1437)],
                   6:[(451,461,515,526,1345,1357,1410,1421),(452,464,517,527,1343,1354,1408,1419)],
                   7:[(535,546,599,611,1436,1447,1502,1514),(521,532,586,597,1420,1431,1487,1498)]}[p]
            for j in (0,1):
                for k,(a,b) in enumerate(zip(*spans)):
                    i=('post' if k%4 in (1,2) else 'tube')+('-' if k<4 else '+')
                    def interp(y):
                        return a+(b-a)*((y-ys[0])/(ys[2]-ys[0])-.13)/.8
                    add(i,p,[(interp(y),y) for y in [ys[j]+.5*scale,ys[j+1]]],'rear and near side of h',w=6)
            for y0 in ys:
                for y in [y0,y0+scale*.5]:
                    horizontal('frame',y,-822,-691,'rim across B opening',p>=5)
                    for s in [-1,1]:
                        horizontal('frame',y,s*195,s*292,'edge across recess')
                        horizontal('frame',y,s*470,s*511,'end of post')
            if p==3:
                for s in ['168 115 168 219','300 115 300 219','168 885 168 984','298 882 298 983','163 1645 163 1749','295 1648 295 1749']:
                    add('frame',p,s,'side of B opening')
            if p>=5:
                for a,b in {5:[(189,191),(309,312)],6:[(194,195),(313,313)],7:[(273,256),(393,376)]}[p]:
                    add('B',p,[(a,365),(b,end)],'continued sign rod')
        if p!=3:
            for j in (0,1):
                t=ys[j]
                u=ys[j+1]-t
                for s in [-1,1]:
                    for v in [346,363,502,519]:
                        if p==5 and j==0 and v>400:continue
                        horizontal('A1',t+v*u/764.5,s*389,s*(428 if v in (346,519) else 417),'end of bevel')
                    for v in [250,264,600,614]:
                        if p==5 and j==0 and v>400:continue
                        horizontal('A1',t+v*u/764.5,s*310,s*380,'inward end of rim')
    for p in [9,10]:
        for q in (['720 231 713 1096 713 2053','957 281 951 1140 952 2050'] if p==9 else
                    ['746 267 737 1107 733 2050','978 243 969 1096 966 2064']):
            add('shaft',p,q,'A behind the gears',True)
        for q in (['804 288 804 326','871 286 871 353'] if p==9 else []):add('key',p,q,'end at frame')
        for s in (['222 231 222 324','232 231 226 324','252 231 257 325','753 225 746 323','768 223 773 326',
                  '229 476 254 1008','253 476 225 1009','746 477 771 1008','771 477 741 1008',
                  '226 1158 252 1691','251 1158 226 1691','741 1158 768 1696','769 1158 745 1696',
                  '233 1848 238 2054','245 1847 238 2054'] if p==9 else
                 ['272 270 263 358','286 271 293 358','795 258 800 365','806 263 805 365',
                  '265 511 284 1033','288 510 254 1034','771 514 792 1037','801 516 758 1039',
                  '256 1180 280 1702','282 1181 252 1703','763 1183 789 1704','791 1184 755 1705',
                  '255 1849 266 2053','274 1849 267 2054']):
            add('L-fine',p,s,'truncated X or end of L')
        for s in (['895 294 896 383','911 294 902 380','923 294 929 380','934 294 934 381',
                  '1423 256 1417 383','1436 256 1444 382','1449 255 1450 382',
                  '897 478 926 1064','925 478 895 1064','1414 480 1445 1066','1446 480 1410 1066','1450 480 1446 1065',
                  '895 1160 922 1751','922 1160 893 1750','1411 1161 1443 1754','1443 1160 1406 1753',
                  '1442 1847 1443 2051','1415 1847 1426 2051','1432 1847 1425 2051'] if p==9 else
                 ['921 244 920 334','930 245 924 334','947 245 952 334','1435 214 1427 338','1446 214 1454 336',
                  '918 431 945 1008','948 431 913 1008','1424 432 1445 1008','1453 433 1419 1008',
                  '913 1104 939 1674','943 1104 911 1673','1418 1104 1443 1678','1446 1104 1411 1677',
                  '1416 1768 1425 2050','1434 1768 1425 2050']):
            add('S-fine',p,s,'truncated X or end of S')
    for s in ['1626 1181 1626 1460','1624 1817 1623 2050']:add('b2',9,s,'outer post')
    for s in ['890 1289 1220 1290','944 1258 1220 1260','1220 1291 1220 1353']:
        add('A8',9,s,'jog where the copy breaks across the section',True)
    add('A8',9,'815 1287 891 1288','jog across 3')
    for s in ['320 1716 396 1716','649 1716 726 1716','441 1100 441 1153','606 1101 606 1155']:
        add('L-dogs',10,s,'step in carrier')
    for s in ['314 1597 442 1597','604 1598 733 1598']:add('L-web',10,s,'rear margin across entry')
