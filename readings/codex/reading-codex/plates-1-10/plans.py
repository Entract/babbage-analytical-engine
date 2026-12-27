"""Two plans. The templates below are search windows, never replacements for missing ink."""
from readings import *

# plate, shaft, count from unrolled belts, root, tip, angle for search near first tooth, shape
rows={'A8':(8,'A',40,396,444,4.4,'round'),'J':(8,'J',20,191,235,5.4,'slot'),
      'G':(8,'G',20,190,233,0,'slot'),'L-broad':(8,'L',28,354,403,4.1,'big'),
      'S-broad':(8,'S',28,354,400,3.8,'big'),'L-fine':(8,'L',28,274,316,1.8,'dash'),
      'S-fine':(8,'S',28,274,315,-2.8,'dash'),'A1':(1,'A',40,406,451,0,'round'),
      'lock':(1,'A',20,343,407,9,'lock')}
def profile(shape,r,R):
    # Units of arc length at the middle of the band and radius. Locally
    # refine each tooth independently by translating a centre-line search.
    if shape=='lock':
        return [(-55,r+20),(-52,r+31),(-12,R-6),(-5,R),(5,R),(12,R-6),(52,r+31),(55,r+20)]
    b,h,c={'round':(17,17,10),'slot':(18,16,10),'dash':(17,17,9),'big':(21,21,13)}[shape]
    return [(-b,r),(-h,R-18),(-h+2,R-10),(-c,R),(c,R),(h-2,R-10),(h,R-18),(b,r)]
def polar(a,u,v,mid,z):
    return z+v*np.exp(1j*(a+u/mid))
def staff(p,ax,N,r,R,angle,shape):
    x,y=centres[ax][p]
    mid=(r+R)/2
    z=x+1j*y
    pa=np.array(profile(shape,r,R))
    u,v=np.concatenate([np.linspace(A,B,1+int(np.linalg.norm(B-A)/1.8)) for A,B in zip(pa[:-1],pa[1:])]).T
    # Match the two flanks and the end, not just a single spot near a spoke.
    dx=np.arange(-13,13.1,.5)
    dy=np.arange(-9,9.1,1)
    ret=[]
    # Interpolate grey levels once per tooth onto a narrow strip.
    for j in range(N):
        a=math.radians(angle+j*360/N)
        x0=min(u)-17
        y0=r-12
        pix=polar(a,np.arange(x0,max(u)+18,.5),np.arange(y0,R+13)[:,None],mid,z)
        weights=nd.gaussian_filter(1.-pick(p,pix)/255,[1.15,2])
        ix=np.rint((u[None,:]+dx[:,None]-x0)*2).astype(int)
        iy=np.rint(v[None,:]+dy[:,None]-y0).astype(int)
        score=weights[iy[:,None,:],ix[None,:,:]]
        quality=score.mean(axis=-1)
        m,n=np.unravel_index((quality-.00028*dx**2-.0004*dy[:,None]**2).argmax(),quality.shape)
        b=a+dx[n]/mid
        t=pa[:,0]+1j*(pa[:,1]+dy[m])
        path=polar(b,t.real,t.imag,mid,z)
        ret.append((b,dy[m],quality[m,n],path))
    return ret
def unwrap():
    # Physical profiles in measured order with counts and a separate table of angles.
    for i,rec in rows.items():
        p,ax,N,r,R,angle,shape=rec
        pts=staff(*rec)
        print(i, 'tip angle, degree / radial search offsets / support')
        print([round(float(np.rad2deg(a)%360),2) for a,_,_,_ in pts])
        print([int(h) for _,h,_,_ in pts],round(float(min(t[2] for t in pts)),3))
if __name__=='__main__':unwrap()

def gears():
    for i,rec in rows.items():
        p,ax,N,r,R,angle,shape=rec
        point=centres[ax][p]
        z=complex(*point)
        mid=(r+R)/2
        if i=='lock':
            # Individual dotted apex picks from polar strip, 10 samples per degree.
            # The root is rounded. Count the interleaved hollows, not the numerals.
            deg=[9.1,27.6,45.3,63.1,81.5,99.0,117.1,135.5,153.6,171.5,189.7,207.7,225.8,243.9,262.1,279.8,297.7,315.6,333.7,351.7]
            radii=[415,407,414,409,411,408,410,410,411,410,411,411,410,412,411,414,416,414,416,413]
            pts=[]
            for b,t in zip(np.deg2rad(deg),radii):
                v=[(-8,340),(-7,343),(-6.5,351),(-7.3,364),(-7,368),(-.6,t),(.5,t),(7,368),(7.2,365),(6.6,351),(7,344),(8,340)]
                pts.append((b,t-R,None,np.array([z+rho*np.exp(1j*(b+np.deg2rad(u))) for u,rho in v])))
        else:
            pts=staff(*rec)
        # Occlusions over the near side of the two short pinions terminate at
        # the superposed broad teeth. On A the crossings are overlapping views.
        dashed={'J':(35,119),'G':(47,124)}.get(i)
        def hidden(t):
            if shape in ('lock','dash'):return True
            return dashed and dashed[0]<(np.rad2deg(t)%360)<dashed[1]
        q=[]; flags=[]; angles=[]; quality=[]
        for j,(b,h,score,path) in enumerate(pts):
            if hidden(b):flags+=list(range(len(q),len(q)+len(path)))
            q.extend(path)
            angles.append(round(float(np.rad2deg(b)%360),3))
            quality.append(round(float(score),3) if score is not None else None)
            if shape=='slot':
                for a in [[(-3,r),(-3,R-18),(0,R-16),(3,R-18),(3,r)],[(-10,R),(-4,R-12)],[(10,R),(4,R-12)]]:
                    v=[polar(b,u,v+h,mid,z) for u,v in a]
                    line(i,p,[(c.real,c.imag) for c in v],'bevel',d='*' if hidden(b) else (),note='end detail %d'%(j+1))
        m=line(i,p,[(v.real,v.imag) for v in q],'outer',d=flags,w=5)
        parts[i].update(centre=point,radii_px=[r,R],teeth=dict(count=N,all_round=True,clockwise_tip_degrees=angles,
                    local_score=quality,qualification=('Dotted apex picks, opposite the numerals in the spaces.' if i=='lock' else
                    'Independent local registrations of flanks and end. Lowest scores deserve checking at crossings.')))
        if shape=='slot':
            # The circular root line runs across the bottom of every bevel.
            line(i,p,arc(*point,r,dashed[1],dashed[0]+360),'root')
            line(i,p,arc(*point,r,*dashed),'root',d='*')
            line(i,p,arc(*point,70),'hole')
    # A figure wheel, two representations. No other innards in 8.
    line('A8',8,arc(828,578,141),'hole',note='Visible shaft boundary. Internal structure suppressed.')
    line('shaft',8,arc(828,578,141),'outer')
    line('key',8,'793 699 863 703 862 740 791 736','key')
    line('A1',1,arc(661,535,355,ry=353),'hole',note='Annular shoulder at root of hidden lock course')
    line('A1',1,arc(661,535,332,ry=330),'hole',note='Bore before the two dogs, see b')
    line('shaft',1,arc(661,535,137,ry=135, start=104,end=435)+[(696,651),(627,650)],'outer')
    line('key',1,'627 650 696 651 696 684 626 684','key')
    line('sleeve',1,arc(661,535,180),'outer')
    line('sleeve',1,arc(661,535,137,ry=135, start=104,end=435)+[(696,684),(626,684)],'hole')
    # On M/1 the opposed arms end square, with a large fillet at their roots.
    arm=arc(661,536,204,201,339,203)+[(849,468),(859,482),(877,498),(897,507),(918,510),(967,508),
        (968,551),(920,551),(896,555),(875,565),(857,581)]+arc(661,536,204,20,159,203)+[
        (462,589),(444,568),(426,556),(402,548),(356,549),(356,509),(402,510),(425,505),(444,494),(459,478)]
    line('arms',1,arm,'outer')
    line('arms',1,arc(661,535,180),'hole')
    # Dotted position of a, a' after the sweep, visible only in fragments.
    for s in ['344 435 363 459 378 466 402 471 398 503 353 501 335 511 330 527',
              '459 480 452 522 443 560 422 577 397 590 362 604 373 637 406 623 431 621 454 627 487 648',
              '829 419 852 436 878 444 899 443 924 436 946 426 959 460 917 473 887 491 867 514 858 588',
              '994 531 982 554 971 559 922 557 920 593 952 602 977 624']:
        line('arms',1,s,'alternative',d='*',note='Broken rear or alternative arm lines. Ownership near b uncertain.')
    line('dog',1,xy('330 523 335 540 345 551 354 556 396 554 402 588 367 596 352 604 345 617 344 632').tolist()+
         arc(661,535,332,164,181,330),'island',note='Left b, section closed against rim')
    line('dog',1,xy('977 435 975 450 965 463 950 469 918 473 926 510 965 504 979 506 989 515 992 528').tolist()+
         arc(661,535,332,-1.7,-17,330),'island',note='Right b, section closed against rim')
    # The projecting eyes of the centre bridge. The arm from an eye to the
    # bearing disappears behind the wheel, so it has no closed plan here.
    for ax,ang in [('h-',0),('h+',180)]:
        x,y=centres[ax][1]
        line('bridge',1,arc(x,y,73,ang+64,ang+298))
        for r,i,k in [(47,'bridge','hole'),(34,'tube'+ax[-1],'outer'),(24,'tube'+ax[-1],'hole'),(13,'post'+ax[-1],'outer')]:
            line(i,1,arc(x,y,r),k)
    for s in ['179 465 196 473 235 482 255 486','179 597 201 588 239 582','1096 481 1125 478 1150 464',
              '1094 580 1125 588 1148 603']:
        line('bridge',1,s)
    # Coupling disk, pointed lugs and 14 actual apertures in L.
    def circle(i,x,y,r,k='outer',d=False,**kw):
        line(i,8,arc(x,y,r),k,d='*' if d else (),**kw)
    circle('L-broad',436,1434,249,'hole')
    circle('L-web',436,1434,249)
    for j,(x,y) in enumerate([(633,1440),(611,1524),(554,1593),(476,1627),(387,1626),(309,1585),
                              (256,1517),(239,1430),(262,1344),(318,1276),(397,1238),(486,1241),(564,1282),(617,1352)]):
        circle('L-web',x,y,31,'hole',note='Opening %d clockwise from right'%(j+1))
        if j in (0,7):
            circle('L-pegs',x,y,43,'boss',True,note='Dotted course around opposing aperture. See section 10.')
    for r,key,k in [(124,'L-dogs','outer'),(98,'L-web','hole'),(76,'L-shaft','outer')]:
        circle(key,436,1434,r,k)
    for s in ['419 1310 407 1555','463 1312 449 1557']:
        line('L-pin',8,s,d='*')
    for s in ['195 1433 195 1409 206 1389 227 1379 265 1379 285 1378 302 1368 330 1330 360 1305 396 1289 438 1284 481 1290 519 1308 551 1339 575 1372 593 1385 621 1388 649 1392 675 1408 683 1433',
              '195 1433 202 1461 230 1482 265 1484 282 1483 301 1494 325 1530 360 1564 398 1579 438 1585 474 1580 513 1564 545 1537 571 1501 595 1491 637 1492 664 1482 681 1458 683 1433']:
        line('L-dogs',8,s,d='*')
    circle('S-broad',1195,1444,94,'hole')
    for ax in ('G','J'):
        circle(ax+'-shaft',*centres[ax][8],70)
    for r,key,k,dot in [(129,'S-runner','outer',1),(119,'S-runner','hole',1),(94,'S-web','hole',0),(73,'S-shaft','outer',0)]:
        circle(key,1195,1444,r,k,dot)
    for s in ['1095 1517 1261 1335','1129 1551 1295 1367']:line('S-pin',8,s,d='*')
    for ax,start in [('b1',139),('b2',-50)]:
        x,y=centres[ax][8]
        line('carrier',8,arc(x,y,81 if ax=='b1' else 78,start,start+175))
        for r,k,kind in [(70,'carrier','hole'),(57,ax+'-bush','outer'),(47,ax,'outer')]:
            circle(k,x,y,r,kind)
    for s in ['890 1060 925 1091 962 1114 1008 1139 1050 1156 1098 1178 1166 1197 1255 1210 1309 1226 1365 1260 1406 1310 1422 1355 1448 1440 1473 1519 1521 1592 1583 1673 1610 1709',
              '775 1182 836 1245 879 1301 917 1360 951 1438 970 1522 1007 1595 1056 1638 1102 1662 1177 1682 1260 1698 1334 1725 1400 1759 1453 1794 1509 1829']:
        line('carrier',8,s,d=range(2,14),note='c, hidden under S for most of its length')
