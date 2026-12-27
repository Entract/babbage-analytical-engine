"""Both directions. Run after counter.py and side.py. Every ink pixel is in
exactly one class. The before column never benefits from a supplementary pick."""
from measure import *
from PIL import Image,ImageDraw
from scipy import ndimage as ndi
import csv
def get(name):return json.loads(Path(name).read_text(encoding='utf8'))
side=get('parts-13.json')
assert side['sha256']==hashes
old=get('parts.json')['parts']
box=get('R-lines.json')['pieces']
more=[]
def ink(p,owner,kind,path,d=False):
    more.append(dict(owner=owner,name=kind,**follow(p,points(path),False,'*' if d else ())))
# 11. Do not silently change the original, independent reading of the plan.
# These are lines the inverse test called out. Ownership of hidden portions
# that coincide with the teeth is provisional.
for owner,name,strokes in [
 ('bridge','rear connection to lower post',['2454 1215 2420 1248 2396 1272 2359 1325 2323 1397']),
 ('bridge','rear connection to upper post',['2483 969 2495 1045']),
 ('slug','underside of eye',['1700 747 1728 761 1745 760 1767 747','1715 651 1715 630 1738 650']),
 ('case','zero stop or projection through top course',['1401 612 1410 648 1420 657','1447 591 1472 622 1470 644']),
 ('case','rear of opposing projection',['1431 1083 1429 1113 1433 1138 1449 1158 1449 1183 1427 1177 1398 1132']),
 ('case','inner interrupted course SW',['1238 989 1251 973 1261 978 1249 1011 1271 1021 1286 995 1309 1000 1296 1035 1316 1044 1335 1024 1355 1036 1335 1060 1351 1075 1372 1058 1393 1077 1371 1099 1389 1114']),
 ('lock','rear edge on east arm',['1667 902 1698 938 1698 956 1664 947']),
 ('lock','rear edges near K',['1146 842 1184 900 1174 902 1138 900 1118 879','1108 992 1127 974 1168 987 1136 963 1116 968 1137 1032','1166 988 1173 962 1208 966 1212 1002 1260 1044']),
 ('F-lug','second loose wire arm',['1152 1046 1185 1027 1229 995 1265 974 1281 955','1167 1070 1231 1037 1298 1008']),
 ('back','hidden tooth',['2071 1076 2110 1082 2110 1107 2075 1105']),
 ('case','inner hub',[arc(1424,897,104,1,125)]),
]:
    for v in strokes:ink('11',owner,name,v,True)
for name,owner,ls in [
 ('ends of inner teeth','inside',['1528 741 1540 750','1568 782 1579 798','1597 831 1602 850','1607 888 1606 906','1602 946 1595 964','1578 995 1562 1012','1537 1039 1523 1052','1494 1068 1474 1077','1435 1082 1415 1082']),
 ('rim margin','main',['1718 1013 1706 1040','1688 996 1671 1049']),
 ('flank','left',['430 934 452 934']),
 ('front slot','sector',['2002 783 1984 819','2074 582 2093 586'])]:
    for v in ls:ink('11',owner,name,v)
# Dotted seams and abbreviated faces in the two sections.
for owner,v,d in [
 ('lock','1446 387 1512 439',True),
 ('main','1440 462 1438 545',True),('main','1394 1244 1393 1311',True),
 ('W-end','1283 1557 1284 1584 1295 1594',False),
 ('W-end','1421 1555 1423 1586 1412 1594',False),
 ('W-link','1354 1461 1354 1492',False),
 ('W-stem','1247 908 1245 1050',False),
 ('C-shaft','770 97 775 109 785 114',False),
 ('L-shaft','132 132 143 122 163 112 186 110',False)]:
    ink('13a',owner,'surface or break',v,d)
for owner,v in [('E-shaft','1205 1790 1216 1798 1248 1806'),('alarm','1226 1878 1243 1869 1264 1862'),('W-shaft','879 1792 889 1801 904 1805'),('frame','713 883 715 907 711 925 715 942 711 963 716 983')]:
    ink('13b',owner,'end and cut',v)

save('more-lines.json',more)

palette={'S':'#205bba','G':'#00796a','D':'#b3381b','W':'#7324a4','U':'#c13071','E':'#2e62b6','-':'#4a515e'}
def paint(path,colour):
    global total,cert
    q=np.array(path['xy'])
    d=np.linalg.norm(np.diff(q,axis=0),axis=1)
    if 'length_px' in path:
        total+=d.sum()
        cert+=path['length_px']['solid']+path['length_px']['dashed']
        if path['closed']:assert np.allclose(q[0],q[-1]) and Polygon(q).is_valid
        c=q[:,0]+1j*q[:,1]
        ok=np.ones(len(d),bool)
        for l,r in path['unreadable_edges']:ok[l:r]=False
        m=max(1,int(np.ceil(max(d)/.25)))
        for j in np.linspace(0,1,m+1):
            # very small differences in sampling can change the last grey level
            assert np.all(pick(im,c[:-1][ok]+np.diff(c)[ok]*j)<=208)
    for line in visible(path):
        pts=[tuple(v) for v in line]
        strokes.line(pts,1,1)
        under.line([tuple(v) for v in line*scale],colour,scale)
def distance():
    return ndi.distance_transform_edt(~np.array(mask,dtype=bool))
def summarise(p,labels,g,tag):
    a=ndi.find_objects(g)
    counts=np.bincount(g.ravel())
    rows=[]
    for i,slc in enumerate(a,1):
        (y,x)=slc
        u,v,w,h=x.start,y.start,x.stop-x.start,y.stop-y.start
        desc=reason(p,u+w/2,v+h/2,w,h,int(counts[i])) if not tag else extra_owner(p,u+w/2,v+h/2)
        rows.append((i,u,v,w,h,int(counts[i]),desc))
    rows.sort(key=lambda t:-t[5])
    print(p,tag,len(rows),sum(t[5] for t in rows),'ink px',[(r[1],r[2],r[3],r[4],r[5]) for r in rows[:20]])
    with open(f'ink-{p}{tag}.csv','w',encoding='utf8',newline='') as f:
        out=csv.writer(f,lineterminator='\n')
        out.writerow(['component','x','y','width','height','pixels','reading'])
        out.writerows(rows)
    assert sum(t[5] for t in rows)==np.count_nonzero(labels)
def reason(p,x,y,w,h,n):
    if p=='13a' and x>1721:return 'book fold / paper edge'
    if n<=6:return 'isolated fleck or stroke fringe, unresolved'
    if p=='11':
        if 342<x<377 and 885<y<952:return 'printed page number 250'
        if 1531<x<1564 and 1196<y<1255:return 'solid index beside D'
        for owner,X,Y,U,V in [('A',1254,285,1319,321),('H',913,1133,957,1211),
             ('F',802,1070,860,1122),('F',667,964,731,990),('D',1280,710,1358,780),
             ('D',1380,933,1448,965),('P',1852,943,1938,962),('P',1863,1274,1932,1296),
             ('E',1790,420,1816,475),('E',1630,381,1656,432),('S',2530,1051,2554,1119),
             ('S',2125,1096,2150,1161),('G',1993,638,2022,691),('G',2116,667,2141,718)]:
            if X<x<U and Y<y<V:return owner+' direction arrow'
        if 1655<x<1750 and 971<y<1100:return 'second flank visible at D / P mesh'
        if 2060<x<2130 and 1060<y<1230:return 'P / hidden S teeth, short remnant'
        if 2350<x<2600:return 'S hidden tooth or bearing bridge dash'
        if 1090<x<1220 and 769<y<1000:return 'dash near K crossing D, ownership uncertain'
        if 1380<x<1455 and 1092<y<1180:return 'D rear projection dash'
        if 1210<x<1710:return 'D inner or obscured course, unresolved fragment'
        if 1700<x<1770 and 700<y<780:return 'hidden outline at moving wire'
    if p=='13a':
        if 780<x<806 and y<120:return 'rotation arrow G'
        if x<570 and 1450<y<1550:return 'cross on long tooth'
        if x<100 and y>1840:return 'end of rear shoulder S'
        if x<1080 and 980<y<1870:
            if x<850 and y<1200:return 'G key dash'
            if x>1050:return 'left edge of fixed wire'
            return 'bearing hatch or runout at G'
        if 1400<x<1520 and (350<y<500 or 1160<y<1250):return 'X or root of locking tooth'
        if 1270<x<1420 and 700<y<775:return 'neck over moving wire'
        if 1270<x<1350 and 1430<y<1500:return 'end of ledge at wire'
        if 1600<x<1710:return 'D broken away at fold'
        if 1060<x<1100 and y>2000:return 'wire bridge edge'
    if p=='13b':
        if x<180 and y<200:return 'D rotation arrow or end at gutter'
        if x<180 and 940<y<1130:return 'D spindle or key dash'
        if 710<x<750 or 480<x<520 or x>1610:return 'irregular frame break'
        if 350<x<430 and 386<y<445:return 'X on locking tooth'
        if 1350<x<1400 and 1530<y<1610:return 'dark end of transverse hole or pin'
        if 839<x<867 and 540<y<580:return 'wire edge, possible scratch'
    return 'short stroke, ownership unknown'
def extra_owner(p,x,y):
    # Nearest click sequence. Near intersections this is only an index.
    pool=[(q,q['owner']) for q in more if q['plate']==p]
    if p=='11':pool.extend((q,item['id']) for item in box for q in item['lines'])
    def best(pair):
        q,owner=pair
        return min((a-x)**2+(b-y)**2 for a,b in q['xy'])
    return 'new line near '+min(pool,key=best)[1]
report={}
for p in ('11','13a','13b'):
    im=images[p]
    source=im<=175
    sz=im.shape[::-1]
    total=cert=0
    mask=Image.new('L',sz)
    strokes=ImageDraw.Draw(mask)
    hatch=Image.new('L',sz)
    shade=ImageDraw.Draw(hatch)
    scale=1 if p=='11' else 2
    back=Image.fromarray(im).resize(tuple(size*scale for size in sz),Image.Resampling.BICUBIC).convert('RGB')
    under=ImageDraw.Draw(back)
    if p=='11':
        for item in old:
            for path in item['outlines']:
                if path['plate']==p:paint(path,'#857e76')
    else:
        for path in side['parts']:
            if path['plate']==p:
                paint(path,palette[path['axis']])
                if path['hatch']!='plain':shade.polygon([tuple(v) for v in path['xy']],1)
        for path in side['details']:
            if path['plate']==p:paint(path,'#215b6d')
    h=ndi.binary_erosion(np.array(hatch,dtype=bool),iterations=2)
    before=distance()
    bare=source & (before>3) & ~h
    g,_=ndi.label(bare,np.ones((3,3)))
    if p=='11':
        for item in box:
            for path in item['lines']:paint(path,item['colour'])
    for path in more:
        if path['plate']==p:paint(path,'#b1006f')
    after=distance()
    missing=source & (after>3) & ~h
    if p=='11' or more:
        matched=bare & ~missing
        # Exact components of additional support, kept separately.
        ids,_=ndi.label(matched,np.ones((3,3)))
        summarise(p,matched,ids,'-added')
    g,_=ndi.label(missing,np.ones((3,3)))
    summarise(p,missing,g,'')
    n0=int(source.sum())
    on=int((source & (after<=3)).sum())
    fill=int((source & (after>3) & h).sum())
    leftover=int(missing.sum())
    assert n0==on+fill+leftover
    report[p]=dict(ink=n0,within_3px=on,hatch_or_black=fill,left=leftover,
                   before_supplement=int(bare.sum()),left_if_2px=int((source & (after>2) & ~h).sum()),
                   new_path_px=round(total,1),supported_px=round(cert,1))
    print(report[p])
    back.save('side-'+p+'.png')
    del back,under
    rgb=np.full((*im.shape,3),255,dtype=np.uint8)
    rgb[source]=[138,159,167]
    rgb[source & (after>3)&h]=[213,167,90]
    rgb[bare & ~missing]=[0,103,175]
    rgb[missing]=[213,0,45]
    Image.fromarray(rgb).save('ink-'+p+'.png')
save('ink-counts.json',report)
