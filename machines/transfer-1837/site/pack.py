"""Make wheels.pack and rest.json from the framed working sections."""
from pathlib import Path
import gzip
import json
import struct
import subprocess
import numpy as np
import shapely as sh
from scipy.spatial import cKDTree
from profiles import teeth, straight
import manifold3d as M
from embreex.rtcore_scene import EmbreeScene
from embreex.mesh_construction import TriangleMesh

HERE = Path(__file__).resolve().parent


def source():
    return json.loads(subprocess.check_output(['node', 'source.mjs'], cwd=HERE))


def loft(levels, rings):
    # Build one watertight shell per contour. The 14 flared openings can
    # intersect one another at the mouth, so subtract their union later.
    rings = np.array(rings)
    if np.sum(np.diff(rings[0, :, 0], append=rings[0, 0, 0]) *
              (rings[0, :, 1] + np.roll(rings[0, :, 1], -1))) > 0:
        rings = rings[:, ::-1, :]
    n = len(rings[0])
    tip = np.ptp(rings[-1], axis=0).max() < 1e-8
    verts = np.column_stack((rings.reshape(-1, 2), np.repeat(levels, n)))
    k = (len(levels)-1-int(tip))*n
    i = np.arange(k)
    j = i + np.where(i % n == n-1, 1-n, 1)
    faces = [M.triangulate([rings[0]])[:, ::-1], np.c_[i, j, j+n], np.c_[j+n, i+n, i]]
    if tip:
        i = k+np.arange(n)
        verts = verts[:k+n+1]
        faces.append(np.c_[i, np.roll(i, -1), np.full(n, k+n)])
    else:
        faces.append(M.triangulate([rings[-1]])+k)
    solid = M.Manifold(M.Mesh64(np.ascontiguousarray(verts), np.vstack(faces).astype('uint64')))
    if solid.status() != M.Error.NoError:
        raise ValueError(solid.status())
    return solid


def round_sections(p):
    # Regular polygons at a common centre. Balance the radial error of
    # their new corners and the midpoints of the chords against the old
    # inscribed ring. Keep the samples where the dogs and arms fit them.
    for i,rings in enumerate(zip(*(q['rings'] for q in p['layers']),strict=True)):
        n = len(rings[0])
        if n not in (96,112,40):continue
        samples = np.asarray(rings)
        centres = samples.mean(axis=1,keepdims=True)
        delta = samples-centres
        r = np.linalg.norm(delta,axis=2)
        if np.max(np.ptp(r,axis=1))>1.e-7:continue
        if np.max(np.ptp(np.linalg.norm(np.roll(delta,1,axis=1)-delta,axis=2),axis=1))>1.e-7:continue
        R = r.max()
        if p['name'].startswith(('A','lock')) and n==96:continue
        if p['name']=='d journal' and i==0:continue
        for m in range(12,n):
            c = np.cos(np.pi/m)
            scale = (1+np.cos(np.pi/n))/(1+c)
            if R*(1-c*scale)<.00123:break
        else:continue
        angles = np.arange(m)*(2*np.pi/m)
        for q,o,radius in zip(p['layers'],centres[:,0],r[:,0]):
            q['rings'][i] = o+radius*scale*np.c_[np.cos(angles),np.sin(angles)]


def snap(parts):
    # The source contains the same bore twice, once from a computed circle
    # and once from rounded scan coordinates. Weld coincident points in the
    # shared XY plane before booleans. Never snap between different bodies.
    lengths, paths = [], []
    for part in parts:
        a = np.deg2rad(part['angle'])
        rot = [[np.cos(a),np.sin(a)],[-np.sin(a),np.cos(a)]]
        for q in part['layers']:
            for ring in q['rings']:
                paths.append(np.asarray(ring)@rot+part['xy'])
                lengths.append(len(ring))
    vertices = np.vstack(paths)
    unique, indices = np.unique(vertices, axis=0, return_inverse=True)
    pairs = cKDTree(unique).query_pairs(5e-8, output_type='ndarray')
    for i, j in pairs:
        unique[j] = unique[i]
    out = iter(np.split(unique[indices], np.cumsum(lengths)[:-1]))
    for part in parts:
        for q in part['layers']:
            q['rings'] = [next(out) for _ in q['rings']]
        round_sections(part)
        for q in part['layers']:
            # Make equal bore and journal walls overlap by a few millionths
            # during the union. A floating-point zero thickness seam inside
            # one casting otherwise survives as a long internal face.
            for ring in q['rings'][1:]:
                if part['name'].startswith(('A','lock','b0/','b1/')):
                    continue
                ring += (ring.mean(axis=0)-ring)*2e-6
            if part['name'] in ('F journal','d journal'):
                ring = q['rings'][0]
                ring += (ring-ring.mean(axis=0))*2e-6


def split_lip(parts):
    # At the third wheel the bore of the lip follows the two dogs exactly.
    # Join their outlines in the common height interval on the drawing
    # before lofting, instead of subtracting a zero-width dividing wall.
    lip = next((p for p in parts if p['name']=='A3 lip at dogs'), None)
    if lip is None:
        return
    dogs = [p for p in parts if p['name'] in ('b0/2','b1/2')]
    a,b = lip['layers']
    polys = []
    for p in [lip,*dogs]:
        rings = p['layers'][0]['rings']
        polys.append(sh.Polygon(rings[0],rings[1:]))
    poly = sh.union_all(polys,grid_size=1e-8).buffer(1e-7,join_style='mitre').buffer(-1e-7,join_style='mitre')
    for layer in (a,b):
        layer['rings'] = [np.asarray(c.coords[:-1]) for c in (poly.exterior,*poly.interiors)]
    for p in dogs:
        assert abs(p['layers'][-1]['z']-b['z'])<1e-8
        p['layers'][-1]['z'] = a['z']


def skin(parts):
    snap(parts)
    split_lip(parts)
    pieces = []
    for p in parts:
        z = [round(q['z'], 10) for q in p['layers']]
        rings = list(zip(*(q['rings'] for q in p['layers']), strict=True))
        outer = rings[0]
        if len(outer[0]) in (440,880) and len(z)>2:
            wall = teeth(z,outer)
        elif len(outer[0]) in (616,880):
            wall = loft(z,[straight(a) for a in outer])
        elif p['name'].startswith('lock'):
            wall = loft(z,[np.array(sh.Polygon(a).simplify(.00128).exterior.coords[:-1]) for a in outer])
        elif p['name'].startswith(('arm','peg carrier','c b','c span')):
            wall = loft(z,[np.array(sh.Polygon(a).simplify(.001).exterior.coords[:-1]) for a in outer])
        else:
            wall = loft(z,outer)
        shells = [wall]+[loft(z,r) for r in rings[1:]]
        part = M.Manifold.batch_boolean(shells, M.OpType.Subtract)
        if part.is_empty() or part.status() != M.Error.NoError:
            raise ValueError((p['name'], part.status()))
        pieces.append(part)
    skin = M.Manifold.batch_boolean(pieces, M.OpType.Add).as_original().simplify(.000001)
    if skin.status() != M.Error.NoError:
        raise ValueError(skin.status())
    mesh = skin.to_mesh64()
    return np.asarray(mesh.vert_properties[:, :3]), np.asarray(mesh.tri_verts, dtype='i4')


def plate_rings(p,t):
    # Find *inside* corners on horizontal faces. An upright rises from
    # a top face (or hangs below an underside) along just these edges.
    # Trace parallel curves out onto the flat, including non-circular
    # seats. Insertion and diagonal flips stay inside the original face.
    from collections import defaultdict
    p3 = p[t]
    z = p3[:,:,2]
    flat = np.ptp(z,axis=1)<1e-9
    walls, edges, contacts = {}, defaultdict(list), set()
    for a,b,c in t[~flat]:
        for u,v,w in ((a,b,c),(b,c,a),(c,a,b)):
            if abs(p[u,2]-p[v,2])<1e-9:
                walls[v,u] = p[w,2]-p[u,2]
    for a,b,c in t[flat]:
        x,y,_ = p[b]-p[a]
        s,r,_ = p[c]-p[a]
        sign = np.sign(x*r-y*s)
        for u,v in ((a,b),(b,c),(c,a)):
            if walls.get((u,v),0)*sign>1e-6:
                edges[round(p[u,2],8),sign].append(p[[u,v],:2])
                contacts.update([int(u),int(v)])
    rings = []
    for (h,sign),lines in edges.items():
        path = sh.line_merge(sh.MultiLineString(lines))
        for gap,pitch in ((.045,.085),(.14,.125),(.30,.155)):
            curve = path.buffer(gap).boundary
            for line in sh.get_parts(curve):
                n = max(4,np.ceil(line.length/pitch))
                samples = np.arange(.37,n)/n
                xy = sh.get_coordinates(sh.line_interpolate_point(line,samples,normalized=True))
                rings.append([h,sign,xy.tolist()])
    return rings,sorted(contacts)


def detail(src):
    raw = {}
    for kind, pieces in src['types'].items():
        p, t = skin(pieces)
        rings,contacts = plate_rings(p,t) if kind.split()[0] in ('frame','c') else ([],[])
        raw[kind] = dict(p=p.tolist(), t=t.tolist(), rings=rings, contacts=contacts)
    result = subprocess.check_output(['node', 'detail.mjs'], cwd=HERE, input=json.dumps(raw).encode())
    return json.loads(result)


def assembly(solids, shapes):
    scene = EmbreeScene()
    meshes = []
    for s in solids:
        shape = shapes[s['kind']]
        meshes.append(TriangleMesh(scene, np.array(shape['p'], 'f')+[0, 0, np.float32(s['z'])],
                                   np.asarray(shape['lod'][0], 'i').reshape(-1, 3)))
    return scene, meshes


def origins(verts, tri):
    # At a recessed end of a long wall the adjoining horizontal shelf
    # contains the corner. Rounding Z up or down used to put the rays
    # on different sides of that shelf on alternating storeys. Start
    # just inside the lit face, in local coordinates before translating.
    p = verts[:,:3].copy()
    z = p[:,2]
    low, high = z.copy(),z.copy()
    for edge in (np.roll(tri,1,axis=1),np.roll(tri,-1,axis=1)):
        np.minimum.at(low,tri,z[edge])
        np.maximum.at(high,tri,z[edge])
    forward = (high-z>.01)&(z-low<1.e-6)
    backward = (z-low>.01)&(high-z<1.e-6)
    vertical = np.abs(verts[:,5])<.01
    z[vertical&forward] += .003
    z[vertical&backward] -= .003
    # Avoid firing from just inside a post. The horizontal triangles
    # here have already had their winding reversed for the viewer. Sum
    # the outgoing boundary normals. Interior edges cancel in pairs.
    plane = tri[np.ptp(z[tri],axis=1)<1e-8]
    edge = np.zeros_like(p)
    for j in range(3):
        a,b = plane[:,j],plane[:,(j+1)%3]
        delta = np.cross(p[b]-p[a],verts[a,3:])
        np.add.at(edge,a,delta)
        np.add.at(edge,b,delta)
    on_face = abs(verts[:,5])>.999
    p[on_face] += .0015*edge[on_face]/np.maximum(1e-6,np.linalg.norm(edge[on_face],axis=1,keepdims=True))
    return p


def common_land(src):
    # Every S rises with the same carrier. Only the circular land inside
    # the roots of the head below is always there, at every relative
    # angle. Use its inscribed annulus, never that wheel's teeth.
    head = next(q for q in src['types']['S'] if q['name']=='S head')
    height = next(q['z'] for q in src['solids'] if q['b']=='S' and q['i']==1)
    top = head['layers'][-1]
    centre = head['xy']
    # detail() has already placed the measured rings in assembly XY.
    outer,inner = top['rings']
    return (centre,top['z']-height,np.linalg.norm(inner-centre,axis=1).max(),
            sh.Point(centre).distance(sh.LinearRing(outer)))


def openness(scene, p, n, samples, reach, land=None):
    # Stratified cosine-weighted rays. On the flat plates keep contact
    # shading local so the open surfaces clear within .30 inch.
    n = np.asarray(n, 'f')
    # Identical orientation on equal faces. In particular do not pick
    # the basis by comparing near-zero components of an axis normal.
    u = np.cross(n, np.eye(3, dtype='f')[np.where(abs(n[:,2])>.9,1,2)])
    u /= np.maximum(1e-8, np.linalg.norm(u, axis=1, keepdims=True))
    v = np.cross(n, u)
    result = np.zeros(len(n))
    origins = np.ascontiguousarray(p + n*.00055, dtype='f')
    for j in range(samples):
        r = (j+.5)/samples
        a = j*np.pi*(3-np.sqrt(5))
        d = (np.cos(a)*u+np.sin(a)*v)*np.sqrt(r)+n*np.sqrt(1-r)
        dist = scene.run(origins, np.ascontiguousarray(d, dtype='f'), query='DISTANCE')
        if land is not None:
            centre,z,lo,hi = land
            t = (z-origins[:,2])/np.minimum(-1e-8,d[:,2])
            i = np.flatnonzero((d[:,2]<0)&(t<reach)&(t>0))
            r = np.linalg.norm(origins[i,:2]+d[i,:2]*t[i,None]-centre,axis=1)
            hit = i[(r>=lo)&(r<=hi)]
            dist[hit] = np.minimum(dist[hit],t[hit])
        result += np.minimum(1, dist/reach)**.45
    # A gentle S curve increases the contrast on half-lit walls while
    # retaining the full range from a closed corner to clear sky.
    a = result/samples
    a = a*a*(3-2*a)
    return np.rint(np.rint(a*31)*255/31).astype('u1')


def octahedral(n):
    v = n/np.maximum(np.abs(n).sum(1, keepdims=True), 1e-8)
    xy = v[:, :2]
    fold = (1-abs(xy[:, ::-1]))*np.where(xy < 0, -1, 1)
    return np.rint(127*np.where(v[:, 2:3] < 0, fold, xy))


def families(shapes):
    # Most faces of a cropped end, or of the filed variant, are identical
    # to the ordinary casting. Use overlapping ranges in the plain arrays
    # the standard unpacker already reads. No new decoder on the site.
    names = [['A0','filed'],['inner base','inner','inner top'],['c base','c','c top'],
             ['pegs','bare pegs'],['pegs top','bare pegs top'],['L','cap'],['frame','frame top']]
    yield from names
    for k in shapes:
        if not any(k in group for group in names):
            yield [k]


def together(group, shapes):
    lookup, verts, triangles = {}, [], {}
    for kind in group:
        g = shapes[kind]
        xyzn = np.column_stack((g['p'],g['n']))
        ids = []
        # Identical samples only. Keep both sides of any sharp edge.
        for point,key in zip(xyzn, np.rint(xyzn*[1e7,1e7,1e7,1e4,1e4,1e4])):
            k = tuple(key)
            if k not in lookup:
                lookup[k] = len(verts)
                verts.append(point)
            ids.append(lookup[k])
        remap = np.asarray(ids)
        triangles[kind] = [remap[np.asarray(lod).reshape(-1,3)[:,::-1]] for lod in g['lod']]
    return np.asarray(verts),triangles


def share(put, triangles):
    refs = {k:[] for k in triangles}
    keys = list(triangles)
    for i in range(3):
        if len(keys)>1:
            a,b = keys[:2]
            left,right = triangles[a][i],triangles[b][i]
            def key(t):
                # Cyclic permutations keep the same winding.
                u,v,w = map(int,t)
                return min((u,v,w),(v,w,u),(w,u,v))
            right_by_face = {key(t):j for j,t in enumerate(right)}
            match = np.array([right_by_face.pop(key(t),-1) for t in left])
            keep = np.ones(len(right),bool)
            keep[match[match>=0]] = False
            block = np.concatenate((left[match<0],left[match>=0],right[keep]))
            start,_ = put('u2',block)
            refs[a].append([start,left.size])
            refs[b].append([start+6*int((match<0).sum()),right.size])
        for k in keys[2 if len(keys)>1 else 0:]:
            refs[k].append(put('u2',triangles[k][i]))
    return refs


def pack(src, shapes, samples=48):
    solids, run = src['solids'], src['run']
    geo, data = [], bytearray()

    def put(dtype, values):
        arr = np.asarray(values, '<'+dtype)
        data.extend(bytes(-len(data) % 4))
        ref = [len(data), arr.size]
        data.extend(arr.tobytes())
        return ref

    # Separate lighting at the ends of the rigid, multi-storey parts.
    by_kind, unique, indices = {}, {}, {}
    for group in families(shapes):
        verts, triangles = together(group, shapes)
        assert len(verts)<65536
        p = verts[:,[0,2,1]]
        mid = (p.min(0)+p.max(0))/2
        unit = np.ptp(p, axis=0).max()/65000
        shared = dict(v=len(p), mid=mid.tolist(), unit=unit,
                      pos=put('i2',np.rint((p-mid)/unit)), nor=put('i1',octahedral(verts[:,[3,5,4]])))
        # A tapered tip can be narrower than one quantization unit. Drop
        # only triangles with two identical positions in the decoded file.
        xyz = np.rint((p-mid)/unit)
        for levels in triangles.values():
            for j,t in enumerate(levels):
                levels[j] = t[np.all(np.any(xyz[t]!=xyz[np.roll(t,1,1)],axis=2),axis=1)]
        lod = share(put,triangles)
        for k in group:
            by_kind[k] = (dict(shared,lod=lod[k]),verts[:,3:],origins(verts,triangles[k][0]))
    variants = [dict(kind='filed',z=0,b='A0'),
                *(dict(s,kind='bare '+s['kind']) for s in solids if s['b']=='pegs')]
    # Cast against precisely the surfaces moving as a unit. Even two
    # engaged gears turn past one another. Bake a loose wheel once in
    # its own coordinates and reuse its light at all five elevations.
    bodies = [*solids,*variants]
    scenes, lighting = {}, {}
    for i,s in enumerate(bodies):
        k,b = s['kind'],s['b']
        g,normals,points = by_kind[k]
        joined = b in ('frame','c','inner','wedge','pegs','Gshaft','Jshaft')
        group = ('bare' if k.startswith('bare ') else b) if joined else k
        if group not in scenes:
            parts = [q for q in (variants if group=='bare' else solids) if q['b']==b] if joined else [dict(s,z=0)]
            scenes[group] = assembly(parts,shapes)
        z = s['z'] if joined else 0
        on_land = b=='S' and s['i']>0
        slot = (k,z,on_land)
        if slot not in lighting:
            reach = np.where(abs(normals[:,2])>.99,.30,1.35) if b in ('frame','c') else 1.35
            lighting[slot] = openness(scenes[group][0],points+[0,0,z],normals,samples,reach,
                                      common_land(src) if on_land else None)
        ao = lighting[slot]
        key = (k,ao.tobytes())
        if key not in unique:
            unique[key] = len(geo)
            geo.append(dict(g,ao=put('u1',ao)))
        indices[i] = unique[key]
    run['filed'] = indices[len(solids)]
    run['bare'] = [indices[len(solids)+1+i] for i in range(run['storeys'])]
    mats = [[.72,.5,.24,2.36],[.8,.36,.19,2.34],[.5,.495,.485,2.34],
            [.52,.33,.17,2.4],[.27,.27,.275,2.4],[.74,.58,.33,2.36]]
    material = dict(A0=0,A1=5,A2=0,A3=5,G=1,J=1,S=0,L=5,cap=5,c=3,pegs=2,
                    wedge=1,inner=2,Gshaft=4,Jshaft=4,frame=2)
    at = [np.r_[np.eye(3).ravel(), 0, s['z'], 0]*.0254 for s in solids]
    count = len(solids)
    table = dict(n=count, at=put('f4',at), geo=put('u2',[indices[i] for i in range(count)]),
                 mat=put('u1',[material[s['b']] for s in solids]), name=put('u2',range(count)),
                 move=put('i2',[-1]*count))
    moves = dict(length=0, starts=[], tracks=[], bytes=put('u1',[]), list=[], ends=[])
    header = dict(geo=geo,mats=mats,cards=[[s['b'],s['i']] for s in solids],
                  solids=table,moves=moves,run=run)
    render = lambda o: json.dumps(o, separators=(',',':'), allow_nan=False)
    h = render(header).encode()
    h += b' '*(-len(h)%4)
    packed = gzip.compress(struct.pack('<I', len(h))+h+data, 9, mtime=0)
    print(count, 'solids,', sum(g['v'] for g in geo), 'vertices,', len(packed), 'bytes')
    return packed, render(src['rest'])+'\n'


if __name__ == '__main__':
    src = source()
    payload, rest = pack(src, detail(src))
    if len(payload)>1_100_000:
        raise ValueError('Pack too large')
    (HERE/'wheels.pack').write_bytes(payload)
    (HERE/'rest.json').write_bytes(rest.encode())
