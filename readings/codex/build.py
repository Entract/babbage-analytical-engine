"""Build the portable page with local licensed Three.js and the tested modules."""
from pathlib import Path
import base64, json, re
here=Path(__file__).resolve().parent
art=here.parents[1]
out=art/'machines'/'web'
def read(p): return p.read_text(encoding='utf-8')
def bundle(p):
    data=re.sub(r"from '\./(\w+)\.mjs'",r"from '\1'",read(p))
    return 'data:text/javascript;base64,'+base64.b64encode(data.encode()).decode('ascii')
# Standalone checkout. Retain the exact dependency versions and licence
# already distributed in the offline page. No network or execution.
previous=read(out/'index.html')
src=json.loads(previous.split('<script type="importmap">',1)[1].split('</script>',1)[0])['imports']
modules={k:src[k] for k in ('three','room')}
notice=previous.split('</script>\n<!-- ',1)[1].split(' -->',1)[0]
if 'The MIT License' not in notice or 'three.js authors' not in notice:
    raise ValueError('Missing Three.js notice')
for name in ['machine','contact','transfer','members','barrel','subtract']:
    modules[name]=bundle(out/(name+'.mjs'))
html=read(here/'page.html').replace('/*STYLES*/',read(here/'style.css')).replace('/*MODULES*/',json.dumps({'imports':modules})).replace('/*VIEW*/',read(here/'model.mjs')+'\n'+read(here/'controls.mjs')).replace('THREE_LICENSE',notice)
(out/'index.html').write_text(html,encoding='utf-8')
