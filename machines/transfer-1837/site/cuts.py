"""Ten horizontal sections of the fine pack against pieces() in the rest pose."""
from collections import defaultdict
import gzip
import json
from pathlib import Path
import struct
import subprocess
import sys
import numpy as np
import shapely as sh

HERE = Path(__file__).resolve().parent
EXTRA = [-.413,-.175,.02,.08,.134,.157,.21,.286,.33,.41,.62,.702,.737,.793,.822,.873,1.068,1.19,1.207,1.23,1.25,1.27,1.298,1.327,1.35,1.377,1.39,1.404,1.42,1.483,1.518,1.636,1.693,1.717,1.775,1.802,1.825,1.842,1.901,1.943,1.974,1.993,2.008,2.134,2.288,2.36,2.43,2.50,2.76,2.927,3.012,3.261,3.31,3.405,3.45,3.52,4.05,16.79,18.25,18.646,19.22,19.781]
HEIGHTS = [-.251, .242, .53, .767, .986, 1.362, 1.56, 1.96, 2.602, 3.126]


def reference(heights):
    layers = json.loads(subprocess.check_output(
        ['node', 'source.mjs', 'cuts', *map(str, heights)], cwd=HERE))
    ref = defaultdict(list)
    for r in layers:
        a = np.deg2rad(r['angle'])
        rot = [[np.cos(a), np.sin(a)], [-np.sin(a), np.cos(a)]]
        paths = [sh.Polygon(np.asarray(ring)@rot+r['centre']).buffer(0) for ring in r['rings']]
        ref[r['z'], r['id']].append(paths[0]-sh.union_all(paths[1:]))
    # Close sub-microinch cracks at the rounded co-ordinates of a shared
    # bore and its pin, separately for each rigid body.
    return {k:sh.union_all(polys,grid_size=1e-8).buffer(1e-7,join_style='mitre')
            .buffer(-1e-7,join_style='mitre').boundary for k,polys in ref.items()}


def meshes():
    data = (HERE/'wheels.pack').read_bytes()
    assert len(data)<=1_100_000
    raw = gzip.decompress(data)
    start = struct.unpack_from('<I', raw)[0]+4
    h = json.loads(raw[4:start])
    def at(dtype, ref):
        return np.frombuffer(raw, '<'+dtype, count=ref[1], offset=start+ref[0])
    s, r = h['solids'], h['run']
    assert s['n']==(len(r['bodies'])-1)*r['storeys']+1
    assert len(json.loads((HERE/'rest.json').read_text()))==2*(len(r['each'])*r['storeys']+len(r['all']))
    ids = at('u2',s['geo'])
    matrices = at('f4',s['at']).reshape(-1,4,3)
    assert r['single']==['cap'] and len(r['bare'])==5
    assert len(set(r['bare']))>1
    assert r['filed']!=ids[0]
    checked = set()
    for i, g in enumerate(h['geo']):
        assert at('u1',g['ao']).size==g['v'] and len(g['lod'])==3
        for lod in g['lod']:
            idx = at('u2',lod)
            assert len(idx)>0 and len(idx)%3==0 and idx.max()<g['v']
        # At creases the same position can have several shading normals.
        # Weld on decoded position and check both directions of every edge.
        key = tuple(g['lod'][0])
        if key in checked:continue
        checked.add(key)
        coords = at('i2',g['pos']).reshape(-1,3)
        weld = np.unique(coords, axis=0, return_inverse=True)[1].astype('i8')
        tri = weld[at('u2',key)].reshape(-1,3)
        nxt = np.roll(tri,1,axis=1)
        assert not np.any(nxt==tri)
        assert np.array_equal(np.sort((tri*65536+nxt).ravel()),np.sort((nxt*65536+tri).ravel())),i
    for i,idx in enumerate(ids):
        b=r['bodies'][i//r['storeys']]
        assert h['cards'][i]==[b,i%r['storeys']]
        g = h['geo'][idx]
        p = at('i2',g['pos']).reshape(-1,3)*g['unit']+g['mid']
        m = matrices[i]
        p = (p@m[:3]+m[3])[:,[0,2,1]]/.0254
        tri = at('u2',g['lod'][0]).reshape(-1,3)
        yield i, b, p[tri]


def slice_at(t, z):
    above = t[:,:,2]>z
    ix, j = np.nonzero(above!=np.roll(above,-1,axis=1))
    v, w = t[ix,j], t[ix,(j+1)%3]
    point = v+(w-v)*((z-v[:,2:])/(w[:,2:]-v[:,2:]))
    lines = point[:,:2].reshape(-1,2,2)
    lines = lines[np.linalg.norm(lines[:,0]-lines[:,1],axis=1)>1.e-10]
    return sh.multilinestrings(lines) if len(lines) else None


def directed(a,b):
    # Nearest line segment (not nearest sampled vertex), from every corner
    # and samples no farther than .005 inch apart on the intervening edges.
    p = sh.get_coordinates(sh.segmentize(a,.005))
    lines = sh.get_parts(b)
    v,idx = sh.get_coordinates(lines,return_index=True)
    mask = idx[1:]==idx[:-1]
    tree = sh.STRtree(sh.linestrings(np.stack([v[:-1][mask],v[1:][mask]],axis=1)))
    _,d = tree.query_nearest(sh.points(p), return_distance=True, all_matches=False)
    return float(d.max())


def compare(heights=HEIGHTS):
    source = reference(heights)
    errors = defaultdict(list)
    for i,b,t in meshes():
        for z in heights:
            if z<t[:,:,2].min() or z>t[:,:,2].max():continue
            got = slice_at(t,z)
            if got is None:continue
            want = source.pop((z,i))
            errors[z].append((b,directed(want,got),directed(got,want)))
    assert not source, list(source)
    return errors


if __name__=='__main__':
    errors=compare()
    for z,values in errors.items():
        worst=max(values,key=lambda v:max(v[1:]))
        print(z,len(values),worst[0],*(round(max(e[i] for e in values),7) for i in [1,2]))
    if 'more' in sys.argv:
        for i in range(0,len(EXTRA),8):
            errors.update(compare(EXTRA[i:i+8]))
    peak = max((max(v[1:]),z,v[0]) for z,values in errors.items() for v in values)
    print(len(errors),'heights,',sum(map(len,errors.values())),'sections, worst',peak)
    assert peak[0]<.0015
