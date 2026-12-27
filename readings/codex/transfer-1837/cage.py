"""Reconstruct the repeated *section* of the 1837 frame. No perimeter is inferred.
Run at the repository root. Coordinates of line references are original print pixels.
"""
import gzip
from pathlib import Path
import json, math
from pathlib import Path
import numpy as np
from shapely.geometry import Polygon, Point, box
from shapely.ops import unary_union
from shapely.geometry.polygon import orient
from shapely.affinity import translate
here=Path(__file__).resolve().parent
art=here.parents[2]/'machines/transfer-1837'
read=lambda f:json.loads(f.read_text(encoding='utf-8'))
m=read(art/'model.json')
parts={p['id']:p for p in json.loads(gzip.decompress((here.parent/'reading-codex/plates-1-10/parts.json.gz').read_bytes()))['parts']}
H=m['storey']
assert H==3.697
P=m['plate1Scale']
r=m['radii']
out=[]
sources={}
def evidence(key,plate,lines,reading):
    sources[key]=dict(plate=plate,lines=lines,reading=reading)
# Use the actual straight lines read on 4. In the clear bay align the
# underside of F above and top of F below to 9, with a different factor
# in the half-inch plate itself. Preserve all intermediate height ratios.
def at(k,v,p=4,note=''):
    return next(t for t in parts[k]['height_in'] if int(t['plate'])==p and t['view']==v and note in t.get('note',''))
F=-at('frame','F1',9)['z'][0]
free=H-F
Y=at('frame','F0')['y']
base=at('frame','F1')['y'][0]
def z4(y):return (base-y)*free/(base-Y[1])
def plate4(k,note=''):
    rec=at(k,'cage0',4,note)
    a,b=rec['y']
    key=k+(' ends' if note else '')
    evidence(key,4,[a,b],f"{k} between y {Y[1]} and {base}, also check 3, 5, 6, 7")
    return z4(b),z4(a)
def traced(k,kind):
    return [np.asarray(t['xy']) for t in parts[k]['outlines'] if t['plate']=='1' and t['kind']==kind]
R=r['sleeve']
# Plate 4 radii are offsets from A. Register the two concentric landmarks
# that the plan actually locates: the sleeve and the bore before the dogs.
def radius(x):return R+(x-168)*(r['A']-R)/(313-168)
nose,seat,land=map(radius,(195,225,291))
sep=radius(307)
upper,lower,d=[plate4(k) for k in ['upper','lower','bridge']]
noses=plate4('bridge','noses')
posts=[(np.array(parts['post'+sign]['centre'])-parts['A1']['centre'])/P for sign in '-+']
def disk(radius,centre=(0,0),outside=False,n=112):
    # At a journal, an inside polygon *contains* the drawn circle.
    # This avoids artificial shaft collisions as the polygon rotates.
    return Point(centre).buffer(radius/(math.cos(math.pi/n) if outside else 1),quad_segs=n//4)
def coords(g):return np.round(np.array(g.coords)[:-1],9).tolist()
def put(name,shape,z,src,axis='A',body='frame',repeat='bay',cut=None,**meta):
    assert z[1]>z[0] and shape.is_valid and not shape.is_empty,(name,z)
    for k,g in enumerate(shape.geoms if shape.geom_type=='MultiPolygon' else [shape]):
        g=orient(g,sign=1)
        assert all(q in sources for q in src.split('|')),src
        rec=dict(name=name+(' '+str(k) if shape.geom_type=='MultiPolygon' else ''),axis=axis,body=body,
                 z=list(z),outline=coords(g.exterior),holes=[coords(h) for h in g.interiors],
                 sources=src.split('|'),repeat=repeat,**meta)
        if cut:rec.update(end='ours',cut=cut)
        out.append(rec)
def turn(name,ro,ri,z,src,axis='A',body='frame',repeat='bay',bearing=False,**kw):
    assert ro>ri>=0
    q=disk(ro,n=96 if ro==r['A'] else 112)
    if ri:q=q.difference(disk(ri,outside=bearing,n=96 if ri in (r['Sshaft'],r['Lshaft'],r['A']) else 112))
    put(name,q,z,src,axis,body,repeat,**kw)
def register():
    checks={}
    for k in ('lower','upper','bridge','frame','A1'):
        for p in (2,3,4,5,6,7,9,10):
            # Lower, ordinary cage on the three sign elevations.
            idx=int(p in (5,6,7))
            for t in parts[k]['height_in']:
                if int(t['plate'])!=p:continue
                if k=='A1':
                    if not t['view'].endswith('/'+str(idx)) or t.get('note')!='including bevel':continue
                    a=int(t['view'][1])-1
                    target=m['A'][a]['z']
                elif k=='frame':
                    if t['view']!='F0' or 'boss' in t.get('note',''):continue
                    target=[-F,0]
                else:
                    if t['view']!='cage'+str(idx) or t.get('note'):continue
                    target={'lower':lower,'upper':upper,'bridge':d}[k]
                checks[f"{p}/{k}/{t['view']}"]={'y':t['y'],'asRead':t['z'],'fitted':target,
                      'fittedMinusRead':list(np.subtract(target,t['z']))}
    for i,w in enumerate(m['A']):
        rec=checks['4/A1/A'+str(i+1)+'/0']
        line=at('A8','A'+str(i+1)+'/0',9,'including bevel')
        fitted=[z4(y) for y in rec['y'][::-1]]
        rec.update(onCommonFrames=fitted,comparison9_y=line['y'],wheelMinusRegistered=list(np.subtract(w['z'],fitted)))
    return checks
evidence('widths',4,[168,195,225,291,307,313,326,388,428],
         'Radial offsets from the A centre line, registered to the two radii on 1. Compare 2 and empty 3.')
evidence('plan',1,[661,535,180,332,146,531,1172,535],
         'A centre, sleeve and wheel opening radii, centres of h. d ear walks come from the edge traces.')
evidence('F',4,[169,201,237,272,933.5],
         'Top, two rebate floors, underside and next top. Offset x from A. Drill for B between -821 and -691, broken ends at -943 and +651.')
evidence('F9',9,[1037.5,1130.5],'Middle F black edges at A. 93/186 inch, repeated on the 3.697 storey.')
evidence('Fends',4,[136,143,169,272,295,302],
         'Outside ends and bevel shoulders at the main bearing. 33 above and 30 below F, at the registered bay scale.')
evidence('post',4,[485,505,465,523,453,535,38,48,57,67],
         'Half widths from the spans of pin, h and tube. Meeting line 48 inside a shared F. Check 3 and the ordinary bays on 5 to 7.')
evidence('open',3,[113.5,217,364.6,378.7,531.4,562.5,716.2,730.3,881.5],
         'Empty frame. Only the section through the two uprights is shown. No closed plan perimeter.')
def frame():
    depth=radius(225)
    peg=10/205
    h=29/205
    tube=41/205
    # F is cut parallel to the drawn section. Its central relief is
    # turned; at each outside face the cut can give two separate pieces.
    f=box(-943/205,-depth,651/205,depth).difference(disk(65/205,(-756/205,0)))
    for xy in posts:f=f.difference(disk(peg,xy))
    z1,z2=-68*F/103,-32*F/103
    for name,z,ri in [('bottom',(-F,z1),land),('middle',(z1,z2),nose),('top',(z2,0),land)]:
        put('F '+name,f.difference(disk(ri)),z,'F|F9|widths|open|post|plan',repeat='floor',
            cut='F section broken at x limits and cut across the sheet at the width of the wheel shoulder')
    # Straight cylindrical portion and the two bevels. section() linearly
    # reduces only the outside radius. The bore passes right through.
    pitch=free/(base-Y[1])
    def bearing(name,z,src,repeat,shoulders):
        q=disk(nose).difference(disk(R,outside=True))
        put(name,q,z,src+'|widths|plan',repeat=repeat,
            shoulder=shoulders,edgeScale=[radius(188)/nose,radius(189)/nose])
    bearing('F journal',(-F-30*pitch,33*pitch),'Fends|F9','floor',[-F-23*pitch,26*pitch])
    bearing('d journal',noses,'bridge ends','bay',[noses[0]+7*pitch,noses[1]-9*pitch])
    # The hidden part of each arm d is cut straight from its last ink
    # to the shoulder. Keep the two curved eyes exactly where 1 puts them.
    e=traced('bridge','edge')
    def edge(i):return (e[i]-parts['A1']['centre'])/P
    left=np.vstack([edge(0),edge(2),[0,edge(2)[-1,1]],[0,edge(3)[-1,1]],edge(3)[::-1]])
    right=np.vstack([edge(1),edge(5)[::-1],[0,edge(5)[0,1]],[0,edge(4)[0,1]],edge(4)])
    links=unary_union([Polygon(a).buffer(0).simplify(.001) for a in [left,right]]).difference(disk(nose))
    for xy in posts:links=links.difference(disk(h,xy))
    put('d arm',links,d,'bridge|widths|plan|open|post',cut='straight sides from last visible edges on 1 to journal')
    # No circular outside edge is available for either separator. The
    # two pieces of each annulus stop at straight saw cuts.
    half=73/P
    for name,z,key in [('e',lower,'lower'),('c',upper,'upper')]:
        strip=box(-555/205,-half,555/205,half).difference(disk(sep))
        for xy in posts:strip=strip.difference(disk(h,xy))
        put(name+' separator',strip,z,key+'|widths|open|post|plan',cut='unseen return omitted beyond the half-width of the eyes on 1')
    for s,xy in zip('-+',posts):
        put('h'+s,disk(h,xy),[0,free],'post|F9|plan')
        put('h'+s+' joint',disk(peg,xy),[-F,0],'post|F9|plan',repeat='floor',cut='joint shown continuous through F, ends flush at cropped floors')
        for k,z in enumerate([(0,lower[0]),(lower[1],d[0]),(d[1],upper[0]),(upper[1],free)]):
            put('h'+s+' spacer '+str(k),disk(tube,xy).difference(disk(h,xy)),z,'post|F9|lower|bridge|upper|plan')

def webs():
    evidence('A9',9,[505.5,570,599.5,663.5,818,883,913.5,978],
             'Square flanks at the level of 9, also including the two bevel extents in the comparison. The lips stop at the two separators. The heels fill to the backs of the existing locks.')
    # Extend the four rims IN to the journal. Both axial sections show
    # a stepped outer pair and two recessed backs on the middle pair.
    evidence('web',4,[102,168,240,273,346,416,447,519,593,625,697,764.5],
      'y offsets from F above. Outer shoulder reaches the F relief. Inner groove 32 deep in a back 56 deep. Outer back 22 deep, small lip ending at each separator. See also 2.')
    for j in range(4):
        axis='A'+str(j)
        name='A'+str(j+1)
        back=[0,d[0],d[1],free][j]
        sign=1 if j in (0,2) else -1
        def Z(a,b):return sorted([back+sign*a,back+sign*b])
        def band(label,ri,ro,a,b):
            turn(name+' '+label,ro,ri,Z(a,b),'A9|web|widths|F|bridge|upper|lower',body=axis,bearing=(ri==nose))
        pitch=free/(base-Y[1])
        if j in (0,3):
            band('shoulder',nose,seat,-(32 if j==0 else 35)*F/103,0)
            band('web',nose,r['A'],0,22*pitch)
        else:
            band('bush',nose,seat,0,32*pitch)
            band('land',land,r['A'],0,32*pitch)
            band('web',nose,r['A'],32*pitch,56*pitch)
        # Exposed wall between the tooth band and the separating plate.
        face=[lower[0],lower[1],upper[0],upper[1]][j]
        a=m['A'][j]['z'][1 if sign>0 else 0]
        # On A3 the rounded outer ends of the dogs project slightly into
        # this last lip. Partition their common stock at the dog edge.
        if j==2:
            lip=disk(radius(326)).difference(disk(r['A'],n=96))
            top=m['A'][j]['dog'][1]
            put(name+' lip at dogs',lip.difference(unary_union([Polygon(p) for p in m['inner']['lugs']])),
                [a,top],'A9|web|widths|lower|upper|plan',body=axis)
            a=top
        turn(name+' lip',radius(326),r['A'],sorted([a,face]),'A9|web|widths|lower|upper',body=axis)
        if j in (1,2,3):
            end=m['A'][j]['lock'][1 if sign<0 else 0]
            turn(name+' heel',radius(326),r['A'],sorted([back,end]),'A9|web|widths|F|bridge',body=axis)
def bearings():
    evidence('running faces',9,[326,390,410,475,413.5,478.5,383,414],
             'Shared thrust planes at the bottom of the L foot and top of the L head below. End of S journal registered to top of S head. Middle of support c under S at y383 to 414.')
    evidence('Lseat',10,[1729,1766,1789,395,657,165,820,523],
      'F between broad courses. White opening between x395 and 657. Left step at x165. Last dark pixel x820, outer edge absent.')
    evidence('Lstep',10,[317,727,449,596,395,650,416,630,1693,1703,1757,1766,1776],
      'The y1757 underside steps down near the shaft. Two shoulders y1693 to 1703 and y1766 to 1776. Plate 8 collar radius 124.')
    evidence('Ljournal',10,[441,458,586,605,1155,1693],
      'Double lines either side of shaft. Read as journal between the coupling shoulders, moving with the shaft. Diameters registered to 8. Upper end meets next underside.')
    evidence('Sjournal',9,[1062,1271,1673,1752,1097],
      'Collar under sleeve from y1752 to 1673. Bearing between the spindle and sleeve up to y1097. Diameters from 8.')
    evidence('b',9,[742,701,783,1586,1532,1545,1625,1660,1723,1758,1780,1817],
      'Black frame interrupts both shafts. At b1 only a thin band is visible behind the post. At b2 the full F depth is visible. Broken edges.')
    evidence('c9',9,[671,742,804,859,1471,1512,1586,1656,1657,1694,1695,1753,1782],
      'Ends of c rise to the two clamps. Register the inside steps to their own post, 186 px per inch. The plan on 8 supplies the perimeter.')
    evidence('clamp',9,[93,107,287,99,113,291,748,1595],
      'Stepped bushes on the two posts. Radii from x offsets 61 and 49. Plan on 8 places b and c.')
    for name in ('L','S'):
        if name=='L':
            p=m['L']['pegs']
            # The interrupted black plate between the L courses is a
            # thrust face. Its bore is wider than the reduced shoulder.
            edge=130/182
            x0,x1=(165-523)/182,(820-523)/182
            f=box(x0,-edge,x1,edge).difference(disk(edge))
            put('L thrust',f,[m['L']['head'][1]-H,m['L']['foot'][0]],'Lseat|running faces','L','frame','floor','straight cuts at front and back of the visible opening and at the right hand break')
            put('L outer step',box((95-523)/182,-edge,x0,edge),[-F,0],'Lseat|F9','L','frame','floor','outer x cut through ink at 95 and same depth as thrust face')
            z=(1729-1693)/182
            turn('L upper collar',127.5/182,r['Lshaft'],[p['carrier'][1],z],'Lstep','L','pegs','coupling')
            turn('L shoulder',73.5/182,r['Lshaft'],[(1729-1766)/182,(1729-1757)/182],'Lstep','L','pegs','coupling')
            end=(1729-1776)/182
            turn('L under collar',107/182,r['Lshaft'],[end,(1729-1766)/182],'Lstep','L','pegs','coupling')
            turn('L journal',r['Lhub']*math.cos(math.pi/96),r['Lshaft'],[z,H+end],'Ljournal|Lstep','L','pegs','coupling',capEnd=1.34,cut='last journal cut at top of partial L')
        else:
            turn('S journal',r['S']*math.cos(math.pi/96),r['Sshaft'],[m['S']['hub'][0],m['S']['head'][1]],'Sjournal|running faces','S','c')
    for j,name in enumerate(('b1','b2')):
        # Projected fragments only. Ends of b are broken in the plate.
        side=14/186 if not j else 13/186
        lim=r['post']+side
        z=[-57/186,-35/186] if not j else [-F,0]
        stop=lim if not j else 74/186
        q=box(-lim,-r['post'],stop,r['post']).difference(disk(r['post'],n=96))
        put(name+' guide',q,z,'b|F9',name,'frame','floor','transverse cut at the two tangents to the post. At b1 this may just be projection on F behind it')
    # The stepped lifting support. Use the existing traced c and subtract
    # the actual collars on the posts. Keep all transitions square here.
    s=np.array(m['axes']['S'])
    q=Polygon(m['S']['carrier']).difference(disk(r['Sshaft'],n=96))
    xy=[np.array(m['axes'][k])-s for k in ('b1','b2')]
    for x in xy:q=q.difference(disk(r['post'],x,n=96))
    # Vertical cut lines in Plate 9. Left 804 to 859, right 1471 to 1512.
    a,b=xy[0][0]+62/186,xy[0][0]+117/186
    c,e=xy[1][0]-115/186,xy[1][0]-74/186
    # Elevation gives the widths of the steps, not their hidden depth.
    # Do NOT extend either riser all the way across the plate. The line
    # of the two posts is oblique to this section. Cut the unseen backs
    # transversely at the measured width from each post (explicitly ours).
    span=q
    for j,(x,y) in enumerate([(a,b),(c,e)]):
        name='b'+str(j+1)
        top=m['bush'][j][0]
        ledge=top-38/186
        end=xy[j]
        along=-end/np.linalg.norm(end)
        across=np.array([-along[1],along[0]])
        stop=(115 if j else 117)/186
        mask=Polygon([end+u*along+v*across for u,v in
            [(-1,-3),(stop,-3),(stop,3),(-1,3)]])
        seat=q.intersection(mask).intersection(box(x if j else -4,-4,4 if j else y,4))
        riser=seat.intersection(box(x,-4,y,4))
        span=span.difference(seat.difference(riser))
        cut='return cut normal to c at the inward reach seen in elevation. No hidden depth supplied.'
        put('c '+name+' riser',riser,[m['S']['z'][1],ledge],'c9|running faces','S','c',cut=cut)
        put('c '+name+' seat',seat,[ledge,top],'c9|running faces','S','c',cut=cut)
        z=m['bush'][j]
        put(name+' bush',disk(61/186).difference(disk(r['post'],n=96)),z,'clamp',name,'c',
            shoulder=[z[0],z[1]-14/186],edgeScale=[1,49/61])
    put('c span',span,m['S']['z'],'c9|running faces','S','c',cut='same return cuts as risers')
frame()
webs()
bearings()

model=dict(units='inch',frame='Clockwise y down about A, z up from top of F. All paths relative to their named axis.',storey=H,
  repeat={'floor':'n + 1 common boundaries','bay':'n ordinary cages','coupling':'n plus upper L if present'},
  source='For each line, see the named plate in book-1889 and reading-codex/plates-1-10/parts.json.gz. Section ordinates are y down.',
  sources=sources,
  registration=dict(pxPerIn1=P,pxPerIn8=m['pxPerIn'],F=F,clear=free,z4PerPixel=free/(base-Y[1]),
                    radial4=[[168,R],[313,r['A']]],comparison=register()),
  changes=[
   'At F the exposing edge of the first lock stops at the frame top on 4. Only that edge moves, by .0094.',
   'c at S uses the two rising ends on 9. They replace the flat ends and the eyes of the trial. The two clamps retain their plan centres.',
   'Only the central shoulder of the peg carrier reaches y1766 on 10. Its wings stop at 1757. The collar below stops at 1776.',
   'The upper collar rises with the pegs. Use a half inch lift in this assembly. The long bearing sleeves travel with their spindles, a reading of the double lines, not a fastening detail.',
   'Cropped end lengths of the uprights and sliding spindles are ours. Round fits use containing bores or inscribed journals at polygon resolution.',
  ],
  lifts=dict(pegs=.5),pegBottom=(1729-1757)/182,parts=out)
def number(v):
    if isinstance(v,(float,np.floating)):return round(float(v),9)
    if isinstance(v,list):return [number(x) for x in v]
    if isinstance(v,dict):return {k:number(x) for k,x in v.items()}
    return v
(art/'cage.json').write_text(json.dumps(number(model),separators=(',',':'),allow_nan=False)+'\n',encoding='utf8')
print(len(out),'section solids',len(sources),'sources')
print('A spindle, journal, web, rebate, thin separator radii',R,nose,seat,land,sep)
print('fitted e,d,c',lower,d,upper)
