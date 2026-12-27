"""Triangulate the bevels as strips between measured flank curves.

A change in slope at a single point should add one corner on each tooth,
not a new ring on all the other flanks too. Use one tooth to choose the
triangulation, then use the actual coordinates of every tooth on the rim.
"""
import numpy as np
import manifold3d as M


def length(x):
    return np.sqrt(np.sum(x*x,axis=-1))


def distance(q, a, b):
    d = b-a
    t = np.sum((q-a)*d,axis=-1)/np.maximum(1.e-24,np.sum(d*d,axis=-1))
    return length(q-(a+np.clip(t,0,1)[...,None]*d))


def outline(r, tol):
    # Shortest chain along each flank whose chord covers the intervening
    # readings at every height. Preserve the tips and bottoms of the gaps.
    keep = []
    for lo,hi in ((0,10),(11,21)):
        paths = {lo:[lo]}
        for j in range(lo+1,hi+1):
            possible = []
            for i in range(lo,j):
                if j==i+1 or distance(r[:,i+1:j],r[:,i:i+1],r[:,j:j+1]).max()<=tol:
                    possible.append(paths[i]+[j])
            paths[j] = min(possible,key=len)
        keep.extend(paths[hi])
    return keep


def costs(z, r, i, j, tol):
    # A connection from point i at one height to j at another makes a
    # corner in every intermediate horizontal cut. Check it at the sampled
    # heights and half steps. Reserve room for the error of the chord.
    grid = np.sort(np.r_[z,(z[1:]+z[:-1])*.5])
    a,b = r[:,i],r[:,j]
    f = (grid[None,None,:]-z[:,None,None])
    delta = z[None,:,None]-z[:,None,None]
    t = np.divide(f,delta,out=np.zeros((len(z),len(z),len(grid))),where=delta!=0)
    active = (t>0)&(t<1)
    t = np.clip(t,0,1)[...,None]
    def interpolate(path):
        q = np.empty((len(grid),2))
        q[::2] = path
        q[1::2] = (path[:-1]+path[1:])*.5
        return q
    def points(x,y):
        return x[:,None,None,:]*(1-t)+y[None,:,None,:]*t
    def ok(err):
        return np.all(~active|(err<=limit),axis=2)
    u,v = interpolate(a),interpolate(b)
    limit = tol
    if i<j-1:
        gap = np.maximum.reduce([distance(interpolate(r[:,k]),u,v) for k in range(i+1,j)])
        limit = tol-gap
    return ok(length(points(a,a)-u)),ok(length(points(b,b)-v)),ok(distance(points(a,b),u,v))


def zipper(edges, left, right):
    # Find the fewest triangles connecting the two sides. One step moves
    # up just one side of the strip. Its other side stays at its last point.
    a,b,diagonal = edges
    n = len(a)
    inf = 4*n
    cost = np.full((n,n),inf,int)
    cost[0,0] = 0
    prev = {}
    def strides(matrix, required):
        return [np.flatnonzero(row[i+1:min((k for k in required if k>i),default=n-1)+1])+i+1
                for i,row in enumerate(matrix)]
    l,r = strides(a,left),strides(b,right)
    for i,j in zip(*np.nonzero(diagonal)):
        if cost[i,j]==inf:continue
        value = cost[i,j]+1
        for k in l[i]:
            if diagonal[k,j] and value<cost[k,j]:
                cost[k,j]=value
                prev[k,j]=(i,j)
        for k in r[j]:
            if diagonal[i,k] and value<cost[i,k]:
                cost[i,k]=value
                prev[i,k]=(i,j)
    if cost[-1,-1]==inf:
        raise ValueError('Need more section heights for this bevel')
    path=[(n-1,n-1)]
    while path[-1]!=(0,0):
        path.append(prev[path[-1]])
    return path[::-1]


def teeth(z,rings,tol=.00132):
    z,rings = np.array(z),np.array(rings)
    count = rings.shape[1]//22
    r = rings[:,:22]
    keep = outline(r,tol*.84)
    pairs = list(zip(keep,keep[1:]+[0]))
    tests = [costs(z,r,i,j,tol) if j else
             costs(z,rings[:,:23],21,22,tol) for i,j in pairs]
    required = {i:{0,len(z)-1} for i in keep}
    # Neighbouring strips have to agree on every point of their shared
    # seam. The required sets only grow and the full grid is always legal.
    while True:
        size = sum(map(len,required.values()))
        paths = []
        for (i,j),edges in zip(pairs,tests):
            path = zipper(edges,required[i],required[j])
            required[i].update(a for a,b in path)
            required[j].update(b for a,b in path)
            paths.append(path)
        if sum(map(len,required.values()))==size:break
    ids,verts,faces = {},[],[]
    def vertex(k,i,f):
        key = ((k%count)*22+i,f)
        if key not in ids:
            ids[key]=len(verts)
            verts.append((*rings[f,key[0]],z[f]))
        return ids[key]
    for k in range(count):
        for (i,j),path in zip(pairs,paths):
            for (a,b),(c,d) in zip(path,path[1:]):
                faces.append((vertex(k,i,a),vertex(k+(j==0),j,b),
                              vertex(k,i,c) if a!=c else vertex(k+(j==0),j,d)))
    for f in (0,len(z)-1):
        ids2=np.array([vertex(k,i,f) for k in range(count) for i in keep])
        tri=M.triangulate([np.array(verts)[ids2,:2]])
        faces.extend(ids2[tri if f else tri[:,::-1]])
    solid = M.Manifold(M.Mesh64(np.array(verts),np.array(faces,'uint64')))
    if solid.status()!=M.Error.NoError:raise ValueError(solid.status())
    return solid


def straight(ring, tol=.00130):
    """Shortest piecewise linear flanks for a tooth without a bevel.

    X runs from root to crest. At each measured X allow 21 transverse
    positions across the error budget. On every chord both readings are
    linear between the observed X values, so the extremes occur at them.
    Prefer the least displacement when two paths have equal length.
    """
    centre = ring.mean(axis=0)
    teeth = (ring-centre).reshape(-1,22,2)
    u = teeth.mean(axis=1)
    u /= length(u)[:,None]
    basis = np.stack((u,np.column_stack((-u[:,1],u[:,0]))),axis=1)
    profile = teeth[0]@basis[0].T
    def flank(q):
        x,y = q.T
        assert np.all(np.diff(x)>0)
        # A join can lie on a straight segment of the original profile.
        grid = np.sort(np.r_[x,(x[1:]+x[:-1])/2])
        y = np.interp(grid,x,y)
        x = grid
        offsets = np.linspace(-tol,tol,21)
        cost = 1+(offsets/tol)**2*.01
        total = [cost]
        prev = []
        for j in range(1,len(x)):
            choices = []
            for i in range(j):
                w = (x[i:j+1]-x[i])/(x[j]-x[i])
                path = (y[i]+offsets[:,None,None])*(1-w)+(y[j]+offsets[None,:,None])*w
                error = np.max(np.abs(path-y[i:j+1]),axis=2)
                choices.append(np.where(error<=tol+1e-10,total[i][:,None]+cost,np.inf))
            values = np.vstack(choices)
            prev.append(values.argmin(axis=0))
            total.append(values.min(axis=0))
        i,j = len(x)-1,total[-1].argmin()
        result = []
        while True:
            result.append((x[i],y[i]+offsets[j]))
            if not i:return result[::-1]
            i,j = divmod(prev[i-1][j],len(offsets))
    fitted = np.array(flank(profile[:11])+flank(profile[11:][::-1])[::-1])
    return (fitted@basis).reshape(-1,2)+centre
