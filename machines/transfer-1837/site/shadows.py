"""Regressions on the stored light. Pass a different wheels.pack to test it."""
from pathlib import Path
import sys
import numpy as np
from lighting import CAGE, HERE, MODEL, solids


def plane(p, ao, t, z, xy):
    # Interpolate just as on a flat triangle. Do not count the dark
    # vertical face sharing an edge with it, or average over a hole.
    f = t[(abs(p[t,2]-z)<.00015).all(1)]
    a,b,c = p[f,:2].transpose(1,0,2)
    def cross(u,v):
        return u[...,0]*v[...,1]-u[...,1]*v[...,0]
    d = cross(b-a,c-a)
    good = abs(d)>1e-10
    q = xy[:,None,:]-a[good]
    u = cross(q,(c-a)[good])/d[good]
    v = cross((b-a)[good],q)/d[good]
    i,j = np.where((u>=0)&(v>=0)&(u+v<=1))
    w = np.c_[1-u[i,j]-v[i,j],u[i,j],v[i,j]]
    return (w*ao[f[good][j]]).sum(1)


def plates(items):
    def part(name):
        return next(v for v in CAGE['parts'] if v['name']==name)
    # First contact at the left post on F, facing the opening. Include
    # the facing strips of the three thinner plates and both uprights.
    scores = {}
    def sample(name,p,ao,lods,z,centre,r,ray):
        for level,t in enumerate(lods):
            far = plane(p,ao,t,z,centre+(r+.31)*ray)
            near = plane(p,ao,t,z,centre+(r+.01)*ray)
            if len(far)<len(ray)*.8 or len(near)<len(ray)*.8:continue
            scores.setdefault((name,level),[]).append((near.mean(),far.min()))

    for body,_,p,ao,lods in items:
        if body=='c':
            centre = np.array(MODEL['axes']['S'])
            for end in ('b1','b2'):
                x,y = np.subtract(MODEL['axes'][end],centre)
                angle = np.arctan2(y,x)+np.linspace(-.15,.15,9)
                sample('S support',p,ao,lods,part('c span')['z'][1],centre,
                       MODEL['radii']['Shub'],np.c_[np.cos(angle),np.sin(angle)])
        if body!='frame':continue
        for sign,post in [(-1,'h-'),(1,'h+')]:
            ring = np.array(part(post+' spacer 0')['outline'])
            centre = ring.mean(0)
            r = np.linalg.norm(ring[0]-centre)
            for name in ('F top 1','e separator 1','d arm 0','c separator 1'):
                z = part(name)['z'][1]
                angle = np.linspace(-.85,.85,41) if name.startswith('F') else np.linspace(-.43,.43,21)
                side = sign if name.startswith('F') else -sign
                ray = np.c_[side*np.cos(angle),np.sin(angle)]
                sample(name[0],p,ao,lods,z,centre,r,ray)
    passed = True
    for (name,level),rows in sorted(scores.items()):
        near,far = np.asarray(rows).T
        print('%s level %d   darkest outside %.3f   brightest mean close %.3f'%(name,level,far.min(),near.max()))
        passed &= len(rows)==10 and far.min()>=.90 and near.max()<=.80
    return passed and len(scores)==15


def wheels(items):
    passed = True
    for body in ('L','S'):
        row = MODEL['rows'][body+'-fine']
        lo,hi = MODEL[body]['fine']
        spreads = []
        for b,i,p,ao,lods in items:
            if b!=body:continue
            t = lods[0]
            x,y = (p[:,:2]-MODEL['axes'][body]).T
            wall = np.unique(t[np.ptp(p[t,2],axis=1)>.05])
            radius = np.hypot(x,y)[wall]
            middle = abs((p[wall,2]-lo)/(hi-lo)-.5)<.2
            take = wall[middle & (radius>min(v[0] for v in row['profile'])-.002)]
            tooth = np.rint((np.degrees(np.arctan2(y[take],x[take]))-row['phase'])*row['count']/360)
            j = tooth.astype(int)%row['count']
            n = np.bincount(j,minlength=row['count'])
            assert n.min()>0 and n.max()==n.min()
            spreads.append(np.ptp(np.bincount(j,ao[take])/n))
        print(body,'largest spread of mean openness around the teeth %.4f'%max(spreads))
        passed &= len(spreads)==5 and max(spreads)<.03
    return passed


if __name__=='__main__':
    items = list(solids((Path(sys.argv[1]) if len(sys.argv)>1 else HERE/'wheels.pack').read_bytes()))
    results = {'plate fans':plates(items),'moving stains':wheels(items)}
    assert all(results.values()), [k for k,v in results.items() if not v]
