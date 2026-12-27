"""Figure wheels and sign. Guide coordinates in the section of 4, localised
on each impression using the axis, two cage lengths and the measured widths.
The limits exported by readings.follow are in ORIGINAL plate pixels."""
from readings import *

# Measured y at A, x at y=980, dx/dy, dy/dx, wheel diameter (or frame span),
# conditional px/in, outer extent, shaft end. Plate 2 has inferred datums.
reg={
 2:([182,961,1737],519,.011,-.012,876,210,0,1968),
 3:([113.5,881.5,1649],985,-.002,.001,860,206,0,0),
 4:([169,933.5,1699],991,.0026,-.0037,856,205,1594,1932),
 5:([493.5,1194.6,1896],944,.002,-.002,791,189.5,1508,2110),
 6:([504.4,1197.4,1892],934,-.003,.001,782,187.5,1444,2064),
 7:([513,1217.7,1923.5],1017,-.0103,.009,791,189.5,1510,2148)}
def read_section(p):
    regY,ax,dx,dy,width,scale,ext,end=reg[p]
    def centre(y):return ax+(y-980)*dx
    projections.setdefault('A',{})[p]=ax
    def Y(y):
        j=0 if y<764.5 else 1
        return regY[j]+(regY[j+1]-regY[j])*(y/764.5-j)
    def mapxy(q):
        return [(centre(Y(y))+x*width/856, Y(y)+x*width/856*dy) for x,y in xy(q)]
    view='shaft'
    def l(i,q,k='edge',d=(),u=(),**kwargs):
        return line(i,p,mapxy(q),k,d,u,view=view,**kwargs)
    def local(i,y1,y2,base,note=None):
        xx=centre(Y((y1+y2)/2))
        if i.startswith(('post','tube')):
            xx+=(-1 if i.endswith('-') else 1)*490*width/856
        height(i,p,view,round(xx,1),round(Y(base),1),scale,round(Y(y1),1),round(Y(y2),1),note)
    def bar(i,x,X,y,d=(),k='edge'):return l(i,[(x,y),(X,y)],k,d)
    def side(i,x,y,Y,d=()):return l(i,[(x,y),(x,Y)],'edge',d)
    def both(i,a,b,q,kind='section',**kwargs):
        for s in [-1,1]:l(i,[(s*x,a+b*y) for x,y in q],kind,**kwargs)
    def belt(i,x,X,t,b,bevel=None):
        for s in [-1,1]:
            q=[(x,t),(X,t),(X,b),(x,b)]
            if bevel=='top':q=[(x,t-16),(X-11,t-16),(X,t),(X,b),(x,b)]
            if bevel=='bottom':q+=[(x,b+16)];q[3:4]=[(X-11,b+16)]
            l(i,[(s*v,y) for v,y in q],'belt',note=bevel)
            for u,v in [(t,b),(b,t)]:l(i,[(s*x,u),(s*X,v)],'cross')
    # The shaft and long key pass through selectively broken-out sections.
    if p!=3:
        bottom=764.5+(end-regY[1])*764.5/(regY[2]-regY[1])
        top={2:91,4:78,5:48,6:63,7:64}[p]
        tt=(top-regY[0])*764.5/(regY[1]-regY[0])
        for i in ('shaft','key'):
            height(i,p,view,ax,regY[1],scale,top if i=='shaft' else {2:127,4:116,5:48,6:63,7:64}[p],end,
                   'limits of the drawing only. Interrupted, no physical ends implied')
        for x,i in [(128,'shaft'),(35,'key')]:
            for s in [-1,1]:
                for a,b,style in [(tt,425,()),(425,1582,'*'),(1582,bottom,())]:
                    side(i,s*x,a,b,style)
        if p in (2,4,6,7):
            level={2:91,4:78,6:423,7:430}[p]
            line('shaft',p,arc(centre(level),level,width*128/856,ry=width*39/856,tilt=128*dy),'break',loop=True)
            line('key',p,box(centre(level)-35*width/856,level+36*width/856,
                             centre(level)+35*width/856,level+46*width/856),'key')
        if p>=5:l('shaft',[(-128,tt),(128,tt)],'break')
    # Continuous plates are interrupted by the free bore, two post holes
    # and the opening for B. Outer cuts are crop marks, not edges.
    if p!=2:
        for j in range(3):
            y=764.5*j
            view='F%d'%j
            local('frame',y,y+103,y,'main plate, excluding raised bearing')
            local('frame',y-33,y+133,y,'central boss')
            for s in [-1,1]:
                right=1 if s==1 else -1
                a,b=(485,505) if p!=3 else (486,506)
                outside=({'3':(943,638),'4':(943,651),'5':(967,669),'6':(954,620),'7':(968,666)}[str(p)])[int(s>0)]
                if s<0:
                    # Slot for B appears empty before plate 5.
                    for x,X in [(outside,821),(691,b)]:
                        l('frame',[(s*x,y),(s*X,y),(s*X,y+103),(s*x,y+103)],'section',u=[3] if x==outside else ())
                else:
                    l('frame',[(s*b,y),(s*outside,y),(s*outside,y+103),(s*b,y+103)],'section',u=[1])
                # Pressure faces at both ends of a bush. Left and right have the
                # same section, apart from the sign rod hole above.
                q=[(a,0),(291,0),(291,32),(196,32),(196,-26),(189,-33),(168,-33),
                   (168,133),(188,133),(195,126),(195,68),(291,68),(291,103),(a,103)]
                l('frame',[(s*x,y+v) for x,v in q],'section')
                for t in ([55,64] if j==0 else [38,48] if j==2 else [38,48,57,67]):
                    bar('post'+('+' if s==1 else '-'),s*a,s*b,y+t)
            if p==3:
                for t in [y-33,y+133]:bar('frame',-168,168,t)
            else:
                for t in [y+32,y+68,y-33,y+133]:
                    bar('frame',-168,168,t,'*')
    for j in range(2):
        y=j*764.5
        base=y+764.5
        sign=p>=5 and j==0
        # Plate 5 leaves the lower half of the head cage empty.
        cut=sign and p==5
        if p!=2:
            view='head' if sign else 'cage%d'%j
            for s in [-1,1]:
                h='+' if s==1 else '-'
                for x in (465,523):side('post'+h,s*x,y+103,base)
                for x in (453,535):side('tube'+h,s*x,y+103,base)
                local('post'+h,y+103,base,base,'exposed length only')
                local('tube'+h,y+103,base,base,'envelope between F plates')
            for name,t,h,r in [('upper',250,14,307),('bridge',416,31,168),('lower',600,14,307)]:
                if cut and name=='lower':continue
                local(name,y+t,y+t+h,base)
                if name=='bridge':
                    both(name,y,1,[(555,t),(195,t),(195,t-56),(189,t-65),(168,t-65),
                        (168,t+96),(189,t+96),(195,t+89),(195,t+h),(555,t+h)],d=[0,8] if p==2 else ())
                    local(name,y+t-65,y+t+96,base,'including bearing noses')
                else:both(name,y,1,box(r,t,555,t+h))
                for k in (t,t+h):
                    if name!='bridge' or p==3:bar(name,-r,r,y+k,() if p==3 else '*')
                    for s in [-1,1]:bar(name,s*465,s*524,y+k,'*')
                if name=='bridge':
                    for k in (t-65,t+96):bar(name,-r,r,y+k,() if p==3 else '*')
        if p==3:continue
        # Section through each rim. Mirror only the pick list. Each edge is
        # searched again in its own plate and half, including the tooth ends.
        for idx,t,b,q,g0,g1,lug,bev in [(4,168,240,102,102,168,201,None),(3,273,346,416,350,416,288,'bottom'),
                 (2,519,593,447,447,519,535,'top'),(1,625,697,764.5,697,764.5,711,None)]:
            if cut and idx<3:continue
            view=('sign' if sign and idx>2 else 'A')+str(idx)+'/'+str(j)
            local('A1',y+t-(16 if bev=='top' else 0),y+b+(16 if bev=='bottom' else 0),base,'including bevel')
            local('A1',y+t,y+b,base,'square flank')
            local('lock',y+g0,y+g1,base)
            local('dog',y+lug-16,y+lug+16,base)
            belt('A1',388,428,y+t,y+b,bev)
            belt('lock',326,392,y+g0,y+g1)
            k=1 if idx in (4,2) else -1
            inset=idx in (3,2)
            # U groove in the middle two wheels, shoulder on the outer pair.
            back=[(195,0),(225,0),(225,32),(292,32),(292,0),(326,0)] if inset else [
                (195,-34),(225,-34),(225,0),(326,0)]
            h=abs(q-lug)
            yy=(b+10 if k==1 else t-9)
            # Where b protrudes inward the hatched section is continuous.
            body=back+[(326,abs(q-(t if k==1 else b))),(388,abs(q-(t if k==1 else b))),
                       (388,abs(q-yy)),(313,abs(q-yy)),(313,h+16),(253,h+16),(253,h-16),
                       (313,h-16),(313,56 if inset else 22),(195,56 if inset else 22)]
            both('A1',y+q,k,body)
            for s in (-1,1):
                side('A1',s*337,y+t,y+b)
                for v in (lug-16,lug+16):bar('dog',s*253,s*313,y+v)
                side('dog',s*253,y+lug-16,y+lug+16)
            for v in ([0,56] if inset else [-34,22]):
                bar('A1',-195,195,y+q+k*v,'*')
        for k,t in enumerate([245,621]):
            if cut and k:continue
            view=('upper' if not k else 'lower')+' fingers '+str(j)
            split=not k and not j
            local('arms',y+t-16,y+t+16,base)
            if split:
                # The upper broken-out sleeve appears integral with the fingers.
                name='H' if sign else 'sleeve'
                start={5:195,6:208,7:212}.get(p,Y(y+48))
                first=(start-regY[0])*764.5/(regY[1]-regY[0])
                for s in (-1,1):
                    l(name,[(s*x,a) for x,a in [(128,first),(168,first),(168,t-16),(290,t-16),(290,t+16),(168,t+16),
                                      (168,432),(128,432)]],'section')
                    l('arms',[(s*168,t-16),(s*290,t-16),(s*290,t+16),(s*168,t+16)])
                local(name,first,432,base)
            else:
                l('arms',box(-290,y+t-16,290,y+t+16),'section')
                for s in [-1,1]:side('sleeve',s*168,y+t-190,y+t+190,'*')
                local('sleeve',y+t-190,y+t+190,base,'outer ends partly hidden')
            bar('arms',-290,290,y+t+5,'*')
        for v in [48,432,814]:bar('sleeve',-168,168,y+v,'*')
    if p>=5:head(p,regY,centre,dx,dy,scale,width,end)

def head(p,frames,centre,dx,dy,scale,width,end):
    y0,c0,pa,pi,lo={5:(159,245,264,265,370),6:(173,254,275,277,381),7:(176,332,273,282,387)}[p]
    # Coordinates for the separate control head, taking the head of 5 as guide.
    f=width/791
    def move(q):
        return [(centre(y0)+f*x+dx*f*v,y0+f*v+dy*f*x) for x,v in xy(q)]
    def lift(i,top,bottom,x=None,note=None):
        height(i,p,'head',x if x is not None else round(centre(y0),1),frames[0],scale,round(top,1),round(bottom,1),note)
    def rod(q):
        return [(c0+f*x+dx*f*v,pa+f*v+dy*f*x) for x,v in xy(q)]
    line('B',p,rod([(-61,-218),(61,-218),(61,75),(-61,75)]),'section',d='*',u=[2])
    for s in (-1,1):
        line('B',p,[(c0+s*61*f+(v-pa)*dx,v) for v in (pa+75,end)])
        line('D',p,rod([(s*61,-210),(s*77,-202),(s*77,-54),(s*77,54),(s*77,92),(s*61,103)]),d=[2])
        for v in [-210,-200,92,103]:
            if s==1:line('D',p,rod([(-61,v),(61,v)]),d='*')
        # In section a zigzag marks screw threads, not transmission teeth.
        thread=[(151+(7 if j%2 else -3),34+j*7.7) for j in range(19)]
        ring=[(119,0),(181,0),(183,9),(193,18),(207,25),(207,51),(170,51),
              (170,159),(207,159),(207,183),(191,190),(183,201),(181,210),
              (119,210),(119,174)]+thread[::-1]+[(119,34)]
        line('E',p,move([(s*x,y) for x,y in ring]),'section')
    for t in (0,25,35,51,159,184,210):
        line('E',p,move([(-119,t),(119,t)]),d='*')
    x=c0-95*f
    line('D',p,[(x,pa-54*f),(c0-77*f,pa-54*f),(c0+77*f,pa-54*f),*move([(-170,51),(-170,159)]),
                (c0+77*f,pa+54*f),(c0-77*f,pa+54*f),(x,pa+54*f)],'section',d=[1,5])
    line('D-pin',p,arc(c0,pa,19),'outer')
    line('H-pin',p,arc(centre(pi),pi,18),'outer')
    for s in [-1,1]:line('H-pin',p,[(centre(pi)+s*4,pi-18),(centre(pi)+s*4,pi+18)])
    lift('E',y0,lo)
    lift('H-pin',pi-18,pi+18)
    lift('D-pin',pa-19,pa+19,c0)
    lift('D',pa-54*f,pa+54*f,c0,'bar only, excluding boss')
    lift('B',pa-218*f,pa+103*f,c0,'head. Lower portion cut off')
    for i in ('B','D','D-pin'):
        parts[i]['centres_px'][p]=[c0,pa]
