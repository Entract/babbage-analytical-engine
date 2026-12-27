"""Independent check of every tenth full-precision pose. No intended contacts removed."""
from collections import Counter
import json
from pathlib import Path
import os
import subprocess
import sys
from functools import lru_cache

from shapely import affinity as af
from shapely.geometry import Polygon

HERE = Path(__file__).resolve().parent
BASE = HERE.parents[1] / 'claude'
data = json.loads(subprocess.check_output(['node', str(HERE/'stroke.mjs'), '--sweep']))
sys.path.insert(0, str(BASE))
os.chdir(BASE)
import sweep  # loads model.json in its own directory

sweep.DEEP = .02
sweep.Q[:] = [q for q in sweep.Q if q['body'] not in {'R','Slift','count','A'}]
raw = list(sweep.Q)
# Rebuild the parallel inset here from the source with GEOS, independently of JS.
small = [dict(q, g=q['g'].buffer(-.5/152, join_style=2))
         if (q['part'],q['k'])==('E_fork',1) else q for q in raw]
tips = {q['k']:i for i,q in enumerate(raw) if q['part']=='E_springs' and q['k'] in [4,5]}

@lru_cache(maxsize=30)
def place(key):
    mode,angles,leaves = key
    state = dict(angles)
    sweep.Q[:] = small if mode=='working' else raw
    A = sweep.place(state)
    if mode=='working':
        for k,root,angle in leaves:
            i = tips[k]
            q,_,a,b,_ = A[i]
            leaf = af.rotate(q['g'],angle,origin=root)
            leaf = af.rotate(leaf,state['E'][0],origin=sweep.AX['E'])
            A[i] = q,leaf,a,b,leaf.bounds
    return A

@lru_cache(maxsize=None)
def hits(a,b):
    A = place(a)
    if b is None:
        return sweep.meet(A,A,0,True)
    return sweep.meet(A,place(b),sweep.UP,False)

def scan(mode,rows):
    pairs = Counter()
    worst = {}
    counts = [0,0]
    flex = [0,0]
    for row in rows:
        pose = row['pose']
        keys = []
        for j,s in enumerate(pose['storeys']):
            shafts = pose['shafts']
            state = dict(s, G=shafts['G'], K=shafts['K'], Eshaft=shafts['E'])
            leaves = tuple((v['k'],tuple(v['root']),v['angle']) for v in row['leaves'][j])
            if mode=='working':
                flex = [max(u,abs(v[-1])) for u,v in zip(flex,leaves)]
            keys.append((mode,tuple((k,tuple(v)) for k,v in state.items()),leaves))
        for i,k in enumerate(keys):
            for other in ([None,keys[i+1]] if i+1<len(keys) else [None]):
                counts[int(other is not None)] += 1
                for a,b,up,d,h,xy,meant,_ in hits(k,other):
                    pair = ' / '.join(filter(None,[a,b,up]))
                    pairs[pair]+=1
                    if pair not in worst or d>worst[pair]['width']:
                        worst[pair]=dict(width=d,height=h,xy=xy,stage=pose['stage'],
                                         step=row['step'],level=i,listed=meant)
    out = dict(poses=len(rows),same=counts[0],adjacent=counts[1],hits=dict(pairs),
               worst=worst,maxLeafDegrees=flex)
    print(mode, json.dumps(out),flush=True)
    return out

out = dict(deep=sweep.DEEP,high=sweep.HIGH,solids=len(raw))
out['rigid_until_jam']=scan('rigid',data['rigid'])
out['page_as_rigid']=scan('page',data['working'])
out['working']=scan('working',data['working'])
if '--save' in sys.argv:
    (HERE/'sweep.json').write_text(json.dumps(out,indent=2)+'\n',encoding='utf-8')
assert not out['working']['hits'], 'Interference found'
