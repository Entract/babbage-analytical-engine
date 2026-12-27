"""Do the parts reach each other as the reading says? Every push of the carry on its own, with the shapes exactly as traced (parts.json), nothing smoothed and nothing moved to fit.
Angles in degrees, clockwise on the sheet is positive. One digit of the carry wheel is 18, one of the sector 36.
python -X utf8 pushes.py        ->  pushes.json
python -X utf8 pushes.py model  ->  pushes-model.json, the same with the shapes of the moving machine (model.json: no stretch, wheels evened)"""
import json, sys, numpy as np
from shapely.geometry import Polygon, Point
from shapely.ops import unary_union
from shapely import affinity as af
P = {p['id']: p for p in json.load(open('parts.json'))['parts']}; C = json.load(open('circles-11.json')); PPI = 152.
MODEL = 'model' in sys.argv[1:]
if MODEL:
    M = json.load(open('model.json')); px = lambda q: (np.array(q)*PPI).tolist(); P = {}
    for b in M['bodies'].values():
        for s in b['solids']: P.setdefault(s['part'],dict(solids={}))['solids'][s['k']] = dict(outline=px(s['outline']),holes=[px(h) for h in s['holes']],z=s['z'])
def poly(i, k): return Polygon(P[i]['solids'][k]['outline'],P[i]['solids'][k]['holes']).buffer(0)
def mid(k): return (C[k]['cx'],C[k]['cy'])
def z(i, k): return P[i]['solids'][k]['z']
D,N,E,G = mid('F_shaft'),mid('pivot2_out'),mid('E_shaft'),mid('C_shaft'); DIGIT = 18.
if MODEL: D,N,E,G = (tuple(np.array(M['axes'][k])*PPI) for k in 'DNEG')
def turn(g, a, c): return af.rotate(g,a,origin=c)          # y points down in the scan, so a positive angle turns clockwise as seen
def square(g): return g.area/PPI**2

def first(moving, still, centre, way, most=60., tol=0.):
    """how far a part turns before it touches another"""
    hit = lambda a: turn(moving,way*a,centre).intersection(still).area > tol
    if hit(0): return 0.
    a = 0.
    while a < most:
        if hit(a+.25):
            lo,hi = a,a+.25
            while hi-lo > 1e-3: m = (lo+hi)/2; lo,hi = (lo,m) if hit(m) else (m,hi)
            return hi
        a += .25
    return None

def pushed(driver, follower, cd, cf, angles, sense, tol=.5, most=40.):
    """the follower's angle while the driver turns: each time just far enough to be clear, and it stays where it was left"""
    f = 0.; path = []; now = follower
    for a in angles:
        d = turn(driver,a,cd)
        if d.intersection(now).area > tol:
            lo = hi = f
            while turn(follower,hi,cf).intersection(d).area > tol:
                lo = hi; hi += sense*.2
                if abs(hi) > most: return path+[(a,None)]
            while abs(hi-lo) > 1e-3: m = (lo+hi)/2; lo,hi = (lo,m) if turn(follower,m,cf).intersection(d).area <= tol else (m,hi)
            f = hi; now = turn(follower,f,cf)
        path.append((float(a),float(f)))
    return path

if __name__ == '__main__':
    out = {}
    wires = [poly('wire',0),poly('wire',1)]; w = poly('W_wire',0); pad = poly('W_pad',0); R = np.hypot(wires[0].centroid.x-D[0],wires[0].centroid.y-D[1])
    over = {a: round(turn(wires[0],-a,D).intersection(w).area/w.area,2) for a in (0,2,4,6,9,12,18)}
    out['nine'] = dict(apart=round(wires[0].centroid.distance(w.centroid)/PPI,3),over=over,clear=round(first_clear := next(a for a in np.arange(0,18,.05) if turn(wires[0],-a,D).intersection(w).area < 1),2))
    print(f"the drawn wheel stands at nine: loose pin and fixed pin {out['nine']['apart']} inch apart. Share of the pin still over the other when the wheel moves on: {over}; clear after {first_clear:.1f} degrees")
    arms,fork = dict(adding=poly('lever2',1),taking_away=poly('lever2',0)),poly('lever2',2); prongs,arm = poly('E_fork',0),poly('E_fork',1); n = poly('W_body',0)
    slim = arm.buffer(-.8)                                 # the tongue of the warning fills the slot exactly in the drawing; a two-hundredth of an inch of play, or nothing could turn
    ring = np.array(P['E_detent']['solids'][0]['outline']); t = np.degrees(np.arctan2(ring[:,1]-E[1],ring[:,0]-E[0])); r = np.hypot(ring[:,0]-E[0],ring[:,1]-E[1])
    def notch(a, b): m = (t > a)&(t < b); i = np.flatnonzero(m)[r[m].argmin()]; return round(float(t[i]),1)
    notches = dict(right=[notch(-38,-29),notch(-25,-15),notch(-5,4)],left=[notch(-148,-140),notch(-133,-126),notch(-119,-111)]); out['notches'] = notches
    print('notches of the ring:',notches,'; from the middle one to the next:',[round(v,1) for s in notches.values() for v in np.diff(s)])
    cases = dict(adding=('F_cams2',1,-1,1),taking_away=('F_cams',0,1,-1))
    for name,(part,k,way,sense) in cases.items():
        block = poly(part,k); lever = arms[name]; touch = first(block,lever,D,way); path = pushed(block,lever,D,N,[way*a for a in np.arange(0,DIGIT+.01,.25)],sense); aN = path[-1][1]; last = next(abs(a) for a,f in path if abs(f-aN) < .02)
        aE = 0.
        while turn(slim,aE,E).intersection(turn(fork,aN,N)).area > .5: aE -= sense*.05
        rest = [v for v in (notches['right'][1]-notches['right'][0],notches['left'][1]-notches['left'][0])] if name == 'adding' else [v for v in (notches['right'][2]-notches['right'][1],notches['left'][2]-notches['left'][1])]
        home = -sense*float(np.mean(rest)); g = turn(prongs,home,E).intersection(n); alone = turn(prongs,aE,E).intersection(n)
        out[name] = dict(touches_after=round(touch,2),lever=round(aN,2),done_after=round(last,1),warning_pushed=round(aE,2),next_notch=round(home,1),under_lug=round(square(g),3),under_lug_pushed=round(square(alone),3),lug=round(square(n.intersection(turn(unary_union([turn(prongs,a,E) for a in np.arange(-30,30,1.)]),0,E))),3))
        print(name,out[name])
    q = [first(prongs,n,E,s) for s in (1,-1)]; out['play_at_rest'] = [round(v,2) for v in q]; print('at rest the lug stands free between the prongs, by',out['play_at_rest'],'degrees to either side; overlap',round(square(prongs.intersection(n)),4))
    # the finger under the flange of the next sector, and the sector's teeth against the coarse pinion
    f = poly('W_finger',0); flange = unary_union([poly('C_drum',k) for k in (2,3,4)]); out['finger'] = dict(area=round(square(f),3),under_flange=round(square(f.intersection(flange)),3)); print('finger',out['finger'])
    out['axes'] = dict(D=D,N=N,E=E); json.dump(out,open('pushes-model.json' if MODEL else 'pushes.json','w'),indent=1)
