"""Measure the actual packed lighting. An optional older pack is report-only."""
from collections import defaultdict
import gzip
import json
from pathlib import Path
import struct
import sys
import numpy as np

HERE = Path(__file__).resolve().parent
MODEL = json.loads((HERE.parent/'model.json').read_text(encoding='utf8'))
CAGE = json.loads((HERE.parent/'cage.json').read_text(encoding='utf8'))


def solids(data):
    raw = gzip.decompress(data)
    start = struct.unpack_from('<I',raw)[0]+4
    h = json.loads(raw[4:start])

    def at(dtype, ref):
        return np.frombuffer(raw,'<'+dtype,count=ref[1],offset=start+ref[0])

    for i,idx in enumerate(at('u2',h['solids']['geo'])):
        g = h['geo'][idx]
        p = at('i2',g['pos']).reshape(-1,3)*g['unit']+g['mid']
        a = at('u1',g['ao'])/255.
        yield (*h['cards'][i],p[:,[0,2,1]],a,[at('u2',v).reshape(-1,3) for v in g['lod']])


def inspect(data, check=True):
    counts = np.zeros(3,dtype=int)
    dark,stats = defaultdict(list),defaultdict(list)
    by_body = {}
    tallest = 0

    def mean(a):
        return round(float(a.mean()),4) if a.size else None

    for body,i,p,ao,lods in solids(data):
        t = lods[0]
        if i==0:by_body[body]=len(t)
        counts += [len(idx) for idx in lods]
        z = p[:,2]
        heights = np.ptp(z[t],axis=1)
        tallest = max(tallest,heights.max())
        long = t[heights>2]
        if len(long):dark[body].append(mean(ao[long]<.05))
        # Count each use of a corner, as on a list of drawn triangles.
        if body in ('S','L'):
            # Clip to the fine teeth. Exclude the adjoining horizontal
            # shelves, the central bore and the much wider driving rows.
            a,b = MODEL[body]['fine']
            r = np.linalg.norm(p[:,:2]-MODEL['axes'][body],axis=1)
            radii = [v[0] for v in MODEL['rows'][body+'-fine']['profile']]
            side = t[(heights>.05)&(r[t].min(1)>min(radii)-.002)&(r[t].max(1)<max(radii)+.002)]
            f = (z[side]-a)/(b-a)
            value = ao[side]
            row = (mean(value<.05),mean(value),mean(value[f<.02]),
                   mean(value[abs(f-.5)<.2]),mean(value[f>.98]))
            stats[body].append(row)
        elif body=='frame':
            # h is stepped. Measure the exposed negative-Y half of all
            # four spacers, independent of the plate faces at either end.
            for name in ('h-','h+'):
                circles = [q for q in CAGE['parts'] if q['name'].startswith(name+' spacer')]
                ring = np.array(circles[0]['outline'])
                xy = ring.mean(0)
                radius = np.linalg.norm(ring[0]-xy)
                r = np.linalg.norm(p[:,:2]-xy,axis=1)
                side = t[(heights>.05)&(abs(r[t]-radius).max(1)<.002)]
                front = side[p[side,1]<xy[1]]
                mid = np.array([np.mean(q['z']) for q in circles])
                centres = front[abs(z[front,None]-mid).min(1)<.08]
                stats[name].append((mean(ao[front]<.05),mean(ao[front]),mean(ao[centres])))
        elif body in ('inner','Gshaft','Jshaft','pegs','c'):
            wall = ao[t[heights>.25]]
            stats[body].append((mean(wall<.05),mean(wall)))

    print(len(data),'bytes, triangles',counts.tolist(),'first storey',by_body)
    print('Maximum vertical span %.5f in. Dark corner fractions above two inches'%tallest,dict(dark))
    print('Each column gives the range over the five storeys. Dark fraction, mean, then')
    print('lower end / middle / upper end for teeth, middle for the fronts of h.')
    for name,rows in stats.items():
        print(name,*['%.4f..%.4f'%(min(col),max(col)) if None not in col else 'absent'
                     for col in zip(*rows)])
        if not check:continue
        assert len(rows)==5
        a = np.array(rows,dtype=float)
        assert np.isfinite(a).all() and np.abs(np.diff(a[:,0])).max()<.03, name
        if name in ('L','S'):
            assert a[:,0].max()<.05 and np.ptp(a[:,1])<.03, name
            assert np.min(a[:,3]-a[:,4])>.15, name
            # The first S has no lower neighbour beneath it.
            assert np.min(a[1:,3]-(a[1:,2]+a[1:,4])/2)>.15, name
            if name=='L':assert np.min(a[:,3]-a[:,2])>.15
        if name in ('h-','h+'):
            assert a[:,0].max()<.05 and a[:,2].min()>.45, name
    if check:
        assert set(stats)=={'L','S','Gshaft','Jshaft','inner','pegs','c','h-','h+'}
        assert tallest<.58 and counts[0]<450000 and len(data)<1_100_000


if __name__=='__main__':
    if len(sys.argv)>1:inspect(Path(sys.argv[1]).read_bytes(),False)
    inspect((HERE/'wheels.pack').read_bytes())
