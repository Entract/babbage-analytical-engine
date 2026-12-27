"""Independent register and checks. No measurement from another reader."""
from measure import *
from PIL import Image,ImageDraw
from scipy import ndimage as ndi
import csv, collections
data=json.loads(Path('parts-13.json').read_text(encoding='utf8'))
parts=data['parts']
scale=data['scale']['px_per_in']
print(collections.Counter(p['id'][0] for p in parts))
checks={}
for plate in ['13a','13b']:
    im=images[plate]
    iy,ix=np.gradient(ndi.gaussian_filter(im.astype(float),1))
    for p in parts:
        if p['hatch'] not in ['/',chr(92)] or p['plate']!=plate:continue
        region=Image.new('L',im.shape[::-1])
        ImageDraw.Draw(region).polygon([tuple(v) for v in p['search_picks']],1)
        m=ndi.binary_erosion(np.array(region).astype(bool),iterations=4)
        score=2*np.sum(ix[m]*iy[m])/np.sum(ix[m]**2+iy[m]**2)
        assert np.sign(score)==(1 if p['hatch']=='/' else -1),p['id']
        checks[p['id']]=round(float(score),3)
print('slope agrees with visual hatch',len(checks),'weakest',min(map(abs,checks.values())))
with open('register-13.csv','w',encoding='utf8',newline='') as f:
    o=csv.writer(f,lineterminator='\n')
    o.writerow('id letter part11 name axis hatch score datum low_in high_in inner11_px outer11_px full_px dash_px unknown_px note'.split())
    for p in parts:
        o.writerow([p['id'],p['letter'],p['part11'],p['name'],p['axis'],p['hatch'],checks.get(p['id']),p['datum'],
                    *(p['height_in'] or ['','']),*(p['radii11_px'] or ['','']),*p['length_px'].values(),p.get('note','')])
# Numeric comparisons use the existing registrations, not centred trial parts.
parts={p['id']:p for p in parts}
def extent(*keys):
    z=np.array([parts[key]['height_in'] for key in keys])
    return np.array([z[:,0].min(),z[:,1].max()])
def overlap(a,b):return round(float(min(a[1],b[1])-max(a[0],b[0])),4)
for i in ('1','2'):
    G=extent('a'+i+'-end')
    S=extent('a'+i+'-large-tooth')
    n=extent('c'+i+'-n')
    E=extent('c'+i+'-fork')
    print(i,'straight face',G,'S',S,'raised G',G+.6,'overlap',overlap(G+.6,S),
          'E to n',round(n[0]-E[1],4),'available lift',round(E[1]+.65-n[0],4))
    print(i,'D dog clearances with tongue',extent('b2-D-web')[0]-extent('b2-D-top-dog')[1],
          extent('b2-D-inside')[0]-extent('b2-D-web')[1]) if i=='2' else None
old={p['id']:p for p in json.loads(Path('parts.json').read_text(encoding='utf8'))['parts']}
for item in ['slug','hidden-pivot','W-shaft']:print(item,old[item]['centre'])
print('antipode error',np.linalg.norm(np.array(old['slug']['centre'])+old['hidden-pivot']['centre']-2*np.array(old['main']['centre'])))
for name,v in [('half plate',106),('centre repeat',787),('warning repeat',782),('early repeat',3.625*scale)]:
    print(name,v,round(v/scale,4))
for key,pair in [('guide',('E','W')),('moving',('E','U')),('wire separation',('W','U'))]:
    a,b=pair
    H={'E':'E-shaft','U':'slug','W':'W-shaft'}
    l=np.linalg.norm(np.array(old[H[a]]['centre'])-old[H[b]]['centre'])
    v=np.linalg.norm(np.array(data['detail_axes'][a])-data['detail_axes'][b])
    print(key,l,v,v/l)
for key in ('11','13a','13b'):
    with open('ink-'+key+'.csv',encoding='utf8') as f:
        c=collections.Counter()
        for row in csv.DictReader(f):c[row['reading']]+=int(row['pixels'])
    print(key,sum(c.values()),'pixels',dict(c))
