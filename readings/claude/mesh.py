"""Can one digit pass from the sector to the carry wheel? Sector M, double pinion S (coarse above, fine below), wheel in between P, carry wheel D: each pair is turned through one digit (two teeth), in 40 steps.
The outlines are the evened wheels ("true" in gears-11.json: average tooth, evenly spaced, the page's stretch taken out), set on the axes of Plate 11 with the same stretch taken out.
For every position: how far can the driven wheel move between touching on one side and on the other? No room at all means the teeth are stuck. Room of a whole tooth would mean that the wheels don't meet: then the test itself is wrong, and it says so.
Our outlines run along the middle of the ink lines, which are 3 to 4 pixels wide. The metal may end anywhere within the line, so the edges are also tried a little further in.
python -X utf8 mesh.py  ->  mesh.json"""
import json, numpy as np
from shapely.geometry import Polygon, LineString
from shapely import affinity as af
from places import ST
G = json.load(open('gears-11.json')); C = json.load(open('circles-11.json')); PPI = 152.
flat = lambda x,y: (x/(1+ST),y/(1-ST)); AXIS = dict(C_teeth='C_shaft',S_big='big_hub',S_long='big_hub',G='idler_hub',F='F_shaft')
A = {k: flat(C[v]['cx'],C[v]['cy']) for k,v in AXIS.items()}; W = {k: af.translate(Polygon(G[k]['true']).buffer(0).simplify(.1),*A[k]) for k in AXIS}
N = dict(C_teeth=20,S_big=32,S_long=32,G=28,F=40); out = {}; turn = lambda g,a,c: af.rotate(g,a,origin=c)
W0 = dict(W)
def thick(a, b):
    """the width of the teeth on the circle where both wheels roll on each other, against the room there is"""
    d = np.hypot(A[b][0]-A[a][0],A[b][1]-A[a][1]); ra = d*N[a]/(N[a]+N[b]); p = 2*np.pi*ra/N[a]; T = []
    for k,r in ((a,ra),(b,d-ra)): g = W0[k].intersection(LineString([(A[k][0]+r*np.cos(t),A[k][1]+r*np.sin(t)) for t in np.linspace(0,2*np.pi,20000)])); T.append(float(np.median([x.length for x in g.geoms if x.length < p])))
    return dict(pitch=round(p,2),teeth=[round(x,2) for x in T],play_inch=round((p-sum(T))/PPI,4))
def pair(a, b, inset=0., steps=40, tol=.5):
    """inset: the edges of both wheels moved in by so many pixels"""
    wa,wb = (W0[k].buffer(-inset,join_style=2) if inset else W0[k] for k in (a,b)); d = np.hypot(A[b][0]-A[a][0],A[b][1]-A[a][1]); u = ((A[b][0]-A[a][0])/d,(A[b][1]-A[a][1])/d)
    k = (G[a]['tip']+d-G[b]['tip'])/2; m = (A[a][0]+u[0]*k,A[a][1]+u[1]*k); box = Polygon([(m[0]+x,m[1]+y) for x,y in ((-170,-170),(170,-170),(170,170),(-170,170))]); P = 360/N[b]; rows = []
    for s in np.linspace(0,2*360/N[a],steps+1):
        g = turn(wa,s,A[a]).intersection(box); aim = -s*N[a]/N[b]; hit = lambda t: g.intersection(turn(wb,aim+t,A[b]).intersection(box)).area
        tt = np.arange(-P/2,P/2,.1); area = np.array([hit(t) for t in tt]); free = tt[area < tol]
        if len(free) == 0: rows.append((float(s),None,None,float(area.min()))); continue
        runs = np.split(free,np.flatnonzero(np.diff(free) > .15)+1); r = min(runs,key=lambda r: abs(r.mean())); rows.append((float(s),float(r[0]),float(r[-1]),0.))
    ok = [r for r in rows if r[1] is not None]; play = [r[2]-r[1] for r in ok]; span = lambda i: [round(min(r[i] for r in ok),2),round(max(r[i] for r in ok),2)] if ok else None
    return dict(stuck=len(rows)-len(ok),of=len(rows),meets=bool(not ok or max(play) < P-.5),play=[round(min(play),2),round(max(play),2)] if ok else None,one_side=span(1),other_side=span(2),overlap=round(max(r[3] for r in rows),1),as_drawn=round(wa.intersection(wb).area,1))
if __name__ == '__main__':
    from concurrent.futures import ProcessPoolExecutor as Pool
    pairs = [('C_teeth','S_big'),('S_long','G'),('G','F')]; insets = [0.,.5,1.,1.5,2.]
    with Pool(4) as pool: res = {(p,s): pool.submit(pair,*p,s) for p in pairs for s in insets}; res = {k: v.result() for k,v in res.items()}
    for p in pairs:
        t = thick(*p); out['-'.join(p)] = dict(t,inset={str(s): res[p,s] for s in insets}); print(p[0],'drives',p[1],': pitch',t['pitch'],'pixels, teeth',t['teeth'],'so the play as drawn is',t['play_inch'],'inch')
        for s in insets: r = res[p,s]; print(f"   edges {s} px further in: stuck in {r['stuck']} of {r['of']} positions, overlap up to {r['overlap']} px2; play {r['play']} degrees; one side {r['one_side']}, other {r['other_side']}; overlap in the drawn position {r['as_drawn']} px2")
    json.dump(out,open('mesh.json','w'),indent=1); assert all(r['meets'] for v in out.values() for r in v['inset'].values()),'two wheels never touch: the test is wrong'
