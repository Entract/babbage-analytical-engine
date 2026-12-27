"""Trace and test R. Local x runs along the lid. Do not square the print."""
from measure import *
from PIL import Image,ImageDraw
a=-atan2(64,155)
def native(x,y):return (1899+cos(a)*x-sin(a)*y,269+sin(a)*x+cos(a)*y)
def local(x,y):return ((x-1899)*cos(a)+(y-269)*sin(a),(y-269)*cos(a)-(x-1899)*sin(a))
pieces=[]
def part(id,name,col,h):
    pieces.append(dict(id=id,reading=name,colour='#'+col,link11=h,lines=[]))
def line(s,d=False,closed=False):
    v=[native(*p) for p in points(s)]
    pieces[-1]['lines'].append(follow('11',v,closed,'*' if d else ()))
def dot(s):line(s,True)
def loop(x,y,r,d=False,ry=None):line(ring(x,y,r,ry=ry),d,True)
part('R01','outer case and lip','064181','socket')
line('-1 11 -1 208 171 206 169 8')
dot('-1 26 156 24 156 157 0 159')
part('R02','thin lid / retaining strip','d43c00','socket')
line('-1 0 169 -1 169 8 -1 11',closed=True)
part('R03','broken projecting rod, shouldered lower end','008366','slider')
line('117 0 116 -47')
line('117 -59 118 -88')
line('156 -88 157 -41')
line('157 -32 156 -1')
dot('117 0 118 145 156 145 156 -1')
dot('118 36 156 35')
dot('156 50 137 50 137 128 156 128')
part('R04','rod cap and short collar','a70265','slider')
line('117 -89 117 -119 156 -119 156 -89',closed=True)
line('117 -70 157 -71')
part('R05','small cross pin / screw end at rod','8445c0','slider')
loop(138,91,12.4,True)
dot('146 99 143 104 138 104')
dot('149 86 156 87')
dot('150 93 156 94')
part('R06','broad hidden guide, rear step','b07303','socket')
dot('62 26 64 158')
dot('105 26 107 157')
dot('62 39 118 38')
dot('64 140 118 139')
part('R07','transverse tongue from left cheek','008ba3','latch')
dot('-40 63 137 60')
dot('-40 122 137 119')
line('-40 44 -1 44')
dot('-1 44 14 44')
line('-40 141 -29 141 -29 122')
dot('-29 122 13 121')
line('-29 141 -29 161')
dot('-29 159 0 159')
part('R08','inner clevis / sides of roller seat','b53837','socket')
dot('13 50 62 49')
dot('13 50 15 159')
dot('14 135 64 135')
part('R09','large round end, possible roller','179338','socket')
loop(38,90.5,34.3,True,34.6)
dot('5 87 72 85')
dot('6 97 72 96')
part('R10','projecting boss, upper and lower cheeks','3d56b5','socket')
line('-82 158 -82 54 -69 29 0 26')
line('-75 42 -40 41 -39 146 -81 147')
line('-81 158 -45 157 -29 161')
part('R11','opposed zigzags, possible spring or thread','c12088','socket')
dot('-81 79 -76 79 -72 73 -68 79 -61 72 -57 79 -48 72 -44 78 -40 78')
dot('-81 110 -78 112 -71 105 -68 112 -61 105 -58 112 -51 105 -46 111 -43 105 -39 108')
part('R12','round screw or plunger in cheek','834118','socket')
loop(-60,91.5,11.7,True)
part('R13','top pivot end and slotted underhead','018c86','T-shaft')
loop(-52,198.5,16)
loop(-52,198.5,29,True)
dot('-73 217 -36 171')
dot('-67 222 -30 176')
part('R14','round eye, narrow neck and catch','db3a20','latch')
line([(-60,277),(-72,235)]+arc(-52,198.5,40.5,120,408)+[(-20,260),(-19,269)])
line('-55 290 -40 319 -21 315 -18 302 -19 282')
dot('-60 277 -55 290 -19 284 -19 268')
dot('-29 161 -29 206 -27 227 -34 235 -38 244 -47 246 -60 251 -60 278 -19 269')
dot('-32 238 -34 246')
part('R15','small pin at neck','6025c8','latch')
loop(-41,259,8.5)
part('R16','return from box below flange, two contours','006979','latch')
dot('15 159 15 208')
line('15 208 16 222 20 231 29 240 36 244 47 247 48 271')
line('15 208 15 225 18 235 25 243 33 248 47 253')
dot('48 271 48 322 -60 324 -60 278')
part('R17','left dotted seat / lug candidate','db7500','C-back')
left=[(-99,316),(-69,296),(-51,331),(-78,347)]
# The lower closing side is missing, so do not mark it as ink.
dot([left[-1]]+left[:3])
part('R18','right dotted seat / lug candidate','a02058','C-back')
right=[(0,283),(33,289),(28,324),(-6,323)]
dot(right+[right[0]])
part('G','cut edges of G and adjacent flange','425567','C-back')
line('-122 328 -110 316 -93 304 -74 287 -60 279 -55 290 -43 333 -61 341 -80 355')
line('-19 270 1 269 17 269 42 274 64 281 90 294 108 308 123 320')
line('-19 270 -10 327 8 328 33 334 47 339 66 348')
# Keep the raw coordinates and evidence separate from hypothesised movement.
save('R-lines.json',dict(plate_sha256=hashes['11'],origin=[1899,269],angle_deg=degrees(a),pieces=pieces))
x0,y0,x1,y1=1824,87,2152,634
im=Image.fromarray(images['11']).crop((x0,y0,x1,y1)).resize(((x1-x0)*6,(y1-y0)*6),Image.Resampling.BICUBIC).convert('RGB')
draw=ImageDraw.Draw(im)
key=['# R on Plate 11','', 'The crop starts at (1824,87). One source pixel spans six output pixels. Grey shows the print, including gaps in each colour where the stroke could not be followed. The IDs identify sets of lines. They do not prove that the sets were separately manufactured.', '', '| Set | Colour | Reading |','|---|---|---|']
for p in pieces:
    key.append(f"| {p['id']} | {p['colour']} | {p['reading']} |")
    for seg in p['lines']:
        for pts in visible(seg):
            draw.line([tuple(v) for v in (pts-[x0,y0])*6],fill=p['colour'],width=6)
im.save('R-6x.png')
Path('R-key.md').write_text('\n'.join(key)+'\n',encoding='utf8')
pivot=np.array(local(1927,473))
axis=np.array(local(2066,686))
def measure(points):
    p=np.asarray(points)
    centre=p.mean(0)
    return dict(corners=points,side_lengths=np.linalg.norm(np.roll(p,1,axis=0)-p,axis=1).round(2).tolist(),
                radial_distance=round(np.linalg.norm(centre-axis),2),
                pivot_distance=round(np.linalg.norm(centre-pivot),2),
                polar_angle=round(degrees(atan2(*(centre-axis)[::-1])),2))
# Contact stations, not invented elevations.
tip=np.array([-31,301])
r=np.linalg.norm(tip-pivot)
rise=90
jaw=np.linalg.norm(np.array([-19,284])-[-55,290])
print('slots',measure(left),measure(right))
print('nose',measure([[-31,317]]))
print('angles and R',axis,pivot,measure([tip.tolist()]),r,'jaw chord',jaw,'tip end width',hypot(19,4))
print('flat rocker: swing, retreat',degrees(np.arcsin(rise/r)),r-np.sqrt(r*r-rise*rise))
print('symmetric: swing, bulge',degrees(2*np.arctan(rise/2/r)),hypot(r,rise/2)-r)
print('unit ramp swing',degrees(rise/r),'overlap at nose',hypot(17,4))
print('roller in box, free clearance u,v',156-2*34.3,133-2*34.6)
# Test the angular interpretation against the seven independently counted tips.
teeth={p['id']:p['teeth'] for p in json.loads(Path('parts.json').read_text(encoding='utf8'))['parts']}
tips=teeth['sector']['clockwise_tip_degrees']
sep=measure(right)['polar_angle']-measure(left)['polar_angle']
print('slot angle',sep,'two sector intervals',np.mean(np.diff(tips))*2)
print('coaxial tooth counts',teeth['far']['count'],teeth['back']['count'])
print('D tooth steps per figure',teeth['main']['count']/20)
print('box-centre lines',[(u,round((u-91)/150,4)) for u in [90.5,91,91.5]])
print('inner neck clearance',(jaw-hypot(19,4))/2)
print('G lug (upper and lower courses) apparent widths and heights',[(u/215.14475,v/215.14475) for u,v in [(66,46),(61,48),(64,49)]])
from scipy import ndimage as ndi
pieces=json.load(open('R-lines.json'))['pieces']
im=images['11']
target=Image.new('L',im.shape[::-1])
area=Image.new('L',im.shape[::-1])
d=ImageDraw.Draw(target)
for p in pieces:
 for v in p['lines']:
  for pts in visible(v):d.line([tuple(a) for a in pts],1)
ImageDraw.Draw(area).polygon([(1828,319),(1886,289),(1889,260),(1989,214),(1946,112),(2007,89),(2052,190),(2063,189),(2149,406),(2050,451),(2054,482),(2076,553),(2000,593),(1970,626),(1917,605),(1942,570),(1920,524),(1880,496),(1872,450),(1835,380)],1)
res=(im<=175)&(ndi.distance_transform_edt(~np.array(target,dtype=bool))>3)&(np.array(area)>0)
g,n=ndi.label(res,np.ones((3,3)))
print('R isolated inverse check',n,res.sum(),[(s[1].start,s[0].start,np.sum(res[s])) for s in ndi.find_objects(g) if np.sum(res[s])>1])
