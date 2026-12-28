"""Build the two register packs from the mill, including its single S and lifting bridge."""
from pathlib import Path
import sys, subprocess, json

here = Path(__file__).resolve().parent
art = here.parents[2]/'machines'
sys.path.insert(0,str(art/'transfer-1837'/'site'))
import pack

def make(site, distance):
    src = json.loads(subprocess.check_output(['node','mill-source.mjs',str(distance)],cwd=here))
    assert src['run']['placement']['d'] == distance
    assert len(src['types']['S'])==3 and len(src['types']['c'])==9
    payload,rest=pack.pack(src,pack.detail(src))
    name='mill' if distance==4 else 'mill-apart'
    (site/'data'/(name+'.pack')).write_bytes(payload)
    (site/'data'/'mill-rest.json').write_text(rest,encoding='utf8')
    return src['run']['placement']

if __name__=='__main__':
    site=Path(sys.argv[1])
    placements=[make(site,d) for d in (4,4.2)]
    (site/'data'/'mill-mounts.json').write_text(json.dumps(placements)+'\n',encoding='utf8')
