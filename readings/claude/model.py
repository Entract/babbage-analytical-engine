"""The shapes for the machine that moves, made from parts.json: in inches, without the page's stretch, toothed wheels evened, every piece given to the body it moves with.
x runs to the right and y down, as on the sheet, from the axis of the carry wheel; z runs up from the top of the framing plate a storey stands on. A positive angle turns clockwise as seen on the sheet.
What is changed on purpose, and nothing else, is written into the file under "ours".
python -X utf8 model.py  ->  model.json"""
import json, numpy as np
from shapely.geometry import Polygon
from shapely.validation import make_valid
from places import ST
P = {p['id']: p for p in json.load(open('parts.json'))['parts']}; C = json.load(open('circles-11.json')); G = json.load(open('gears-11.json')); H = json.load(open('heights.json')); PPI = 152.
O = (C['F_shaft']['cx'],C['F_shaft']['cy']); flat = lambda q: np.c_[(np.asarray(q,float)[:,0]-O[0])/(1+ST),(np.asarray(q,float)[:,1]-O[1])/(1-ST)]/PPI
axis = lambda k: [round(float(v),4) for v in flat([[C[k]['cx'],C[k]['cy']]])[0]]
AXES = dict(D=[0.,0.],E=axis('E_shaft'),N=axis('pivot2_in'),G=axis('C_shaft'),S=axis('big_hub'),P=axis('idler_in'),K=axis('pivot1_in'),A=axis('cam_shaft'),O=axis('trip_in'),W=axis('rod'))
INSET = 1/PPI                                             # the toothed wheels: Babbage drew no play, one pixel inside his line lets them turn (mesh.py)
STOREY = 3.697                                            # between the tops of two framing plates, on 13a beside the chain and on the right of 13b
GEAR = {('F_gear',0):('F','D'),('F_lock',0):('F_lock','D'),('C_teeth',0):('C_teeth','G'),('S_big',0):('S_big','S'),('S_long',0):('S_long','S'),('G',0):('G','P')}
BODY = dict(
    D=['F_gear','F_lock','F_body','F_inner','F_cams','F_cams2','F_arms'], pin0=[('wire',0)], pin1=[('wire',1)], Dshaft=['F_shaft','F_finger'],
    W=['W_wire','W_body','W_finger','W_lug','W_pad'], E=['E_fork','E_springs'], Eshaft=['E_shaft','E_detent'], N=['lever2'],
    M=['C_teeth','C_drum'], G=['C_shaft','C_collar'], R=['box','trip'], S=['S_big','S_long'], Sshaft=['S_shaft'], Slift=['bridge'], P=['G'], K=['lever1'], A=['cams'], frame=['F_bush','W_rod'], count=['L','P'])
WHAT = dict(D='carry wheel with everything on it: turns, does not rise',pin0='loose pin in the arm at the right (over the fixed pin in the drawing): turns with D, rises on its own',pin1='the other loose pin',Dshaft='shaft of the carry wheels with its two arms: turns and slides, given from outside',
    W='piece with the fixed pin: only rises',E='carry warning with its springs: turns on its own, rises with Eshaft',Eshaft='shaft of the warnings with its collars: only rises, given from outside',N='carry lever: its lift is given from outside, it turns on its own',
    M='carry sector: turns with G, rises on its own',G='shaft of the sectors with its collars: turns and sinks, given from outside',R='counterweight and catch: not understood',S='double pinion: turns',Sshaft='its shaft',Slift='plate that lifts the double pinion: stands still as long as S works in its own storey',P='wheel in between: turns; its lift is given from outside, it rests .57 below the teeth of the carry wheel and is raised into gear',K='lock: given from outside',A='cam shaft: heights ours, not needed at first',frame='stands still',count='counting wheels: not needed at first')
def thin(g, tol=.0012): return g.simplify(tol)
CENTRE = dict(D='D',Dshaft='D',E='E',Eshaft='E',N='N',M='G',G='G',S='S',Sshaft='S',Slift='S',P='P',K='K',A='A',R='O')
def rounded(q, body, hole, limit=.045):
    """a bore, a hub or a shaft is made truly round and set on the axis it turns about, when what was traced differs from that by less than the ink line is wide; a bore gets three thousandths of an inch of play"""
    if body not in CENTRE or len(q) < 60: return None
    c = np.array(AXES[CENTRE[body]]); r = np.hypot(*(q-c).T)
    if r.max()-r.min() > limit or np.abs(np.diff(np.unwrap(np.arctan2(*(q-c).T[::-1])))).max() > .25: return None
    t = np.linspace(0,2*np.pi,145)[:-1]; R = float(np.median(r))+(.003 if hole else 0); return np.c_[c[0]+R*np.cos(t),c[1]+R*np.sin(t)]
def whole(g):
    """where a leaf is as thin as the line it is drawn with, both its edges run along the same line: it gets a width of three thousandths of an inch there, so that it doesn't fall apart"""
    if g.is_valid: return g
    v = make_valid(g); return v if v.geom_type == 'Polygon' else g.buffer(0) if v.geom_type != 'GeometryCollection' and max(t.area for t in v.geoms) > .995*v.area else v.buffer(.0046).buffer(-.003)
def solid(i, k, b):
    b,lim = ('D',.1) if i == 'F_bush' else (b,.045)      # the bearing tube stands still, but round the axis of the wheel; its bore is drawn 0.04 inch off the centre. No such limit for the others: the ring of the warnings would lose its notches
    s = P[i]['solids'][k]; body = GEAR.get((i,k)); ours = []
    if body: q = np.array(G[body[0]]['true'])/PPI+np.array(AXES[body[1]]); g = Polygon(q).buffer(0).buffer(-INSET,join_style=2); ours.append('evened, and one pixel smaller')
    else:
        q = flat(s['outline']); r = rounded(q,b,False,lim); g = whole(Polygon(q if r is None else r))
        if r is not None: ours.append('made round')
    want = g.area
    for h in s['holes'] if (i,k) != ('F_lock',0) else [P['F_body']['solids'][0]['holes'][0]]:      # the locking teeth stand on the rim of the drum: with it they are one ring
        q = flat(h); r = rounded(q,b,True,lim); h = Polygon(q if r is None else r).buffer(0); want -= g.intersection(h).area; g = g.difference(h)
    if (i,k) == ('E_fork',1): g = g.buffer(-INSET); want = g.area; ours.append('one pixel smaller, so that it can move in the slot')
    g = thin(g); g = max(g.geoms,key=lambda t: t.area) if hasattr(g,'geoms') else g; z = list(s['z'])
    for key,(a,b,why) in SET.items():
        if key == (i,k): z = [a if a is not None else z[0],b if b is not None else z[1]]; ours.append(why)
    if s.get('ghost'): ours.append('height not drawn')
    assert abs(g.area-want) < .02*want+.002,(i,k,'lost area',g.area,want)
    r = lambda c: [[round(float(x),4),round(float(y),4)] for x,y in list(c.coords)[:-1]]; return dict(part=i,k=k,name=P[i]['name'],outline=r(g.exterior),holes=[r(h) for h in g.interiors if Polygon(h).area > 1e-4],z=[round(float(v),4) for v in z],**(dict(ours=ours) if ours else {}))
# the ends that push each other up touch at rest, as Bromley asks for ("to about 3/1000 of an inch"); measured they are up to 0.03 inch apart, which is what the reading can tell
FLOOR = 0.03; SET = {('W_wire',0):(None,STOREY+FLOOR,'top set to touch the loose pin above'),('wire',0):(FLOOR,1.163,'ends set to touch'),('wire',1):(FLOOR,1.163,'ends set to touch'),('W_pad',0):(1.163,None,'underside set to touch the loose pin'),('W_finger',0):(None,STOREY-.001,'top set to touch the flange of the next sector'),('C_drum',1):(-.001,None,'underside set to touch the finger')}
for k in (2,3,4): SET['C_drum',k] = (-.001,None,'underside set to touch the finger')
if __name__ == '__main__':
    out = dict(units='inch',storey=STOREY,axes=AXES,turn='positive is clockwise as seen on the sheet, x right, y down',digit=dict(D=-18,P=round(18*40/28,4),S=-22.5,G=36),lifts=dict(E=.65,G=-.6,N=.29,M=.601,Dshaft=[.225,-.4],P=.57,S=.5),at_rest='all wheels stand at nine for adding (nought for taking away), warnings in the middle notch, sectors down, the wheel in between out of gear',bodies={b: dict(what=WHAT[b],solids=[solid(i,k,b) for x in BODY[b] for i,k in ([x] if isinstance(x,tuple) else [(x,j) for j in range(len(P[x]['solids']))])]) for b in BODY})
    plate = H['parts']['plate_over']; out['plate'] = dict(z=[round(plate[0] if isinstance(plate,list) else plate['z0'],3),STOREY],what='framing plate over the storey; its holes are drawn on Plate 13 only where the cut runs')
    json.dump(out,open('model.json','w'),separators=(',',':')); n = sum(len(b['solids']) for b in out['bodies'].values()); print(len(out['bodies']),'bodies,',n,'solids,',sum(len(s['outline']) for b in out['bodies'].values() for s in b['solids']),'points; axes',AXES)
    assert n == sum(len(p['solids']) for p in P.values()),'a solid got lost'
