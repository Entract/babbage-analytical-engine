"""Measure the planes of the counter from the source JPEGs. No picture is written.

Inputs are the named files in the manifest, supplied separately by the reader.
The tests in choose.py can be run on the numerical record alone.
"""
from pathlib import Path
import argparse
from hashlib import sha256
import json

import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter,gaussian_filter1d,map_coordinates
from scipy.optimize import least_squares
from scipy.signal import find_peaks

HERE=Path(__file__).resolve().parent
RECORD=HERE/'drawing.json'
# Name, shelfmark, view (one-based), museum ID, EXIF orientation, content SHA-256.
VIEWS={
    'A-048':["BAB/A/048",1,"aa110000182",6,"7e3023e33563c8e94d4a275a7b82e6f885349caf278b368c5317d84628cdaf48"],
    'A-050':["BAB/A/050",1,"aa110000184",6,"b0fd469f19ca578aaa704e8fd1119f378de56e20eb3e9aae4ee3b1e2e136e1b5"],
    'A-051_1':["BAB/A/051",1,"aa110000185",6,"7e245df0aed449ea35b380537a884efedb35c838577009fd43a8df51fd3f2a38"],
    'A-051_2':["BAB/A/051",2,"aa110000185",1,"57e482267964aa6d8f93e799d0c045692e19995576baabc198f5e8bfc16f79cc"],
    'A-056':["BAB/A/056",1,"aa110000190",6,"73dc8fa5e42db79915d62bf6c3d07e9269f5ccb6eacc3a2af59b9cb60f0b059d"],
    'A-057':["BAB/A/057",1,"aa110000191",6,"41bf75fd7d99d87e4b061f9451e188dff6f279b78fb6f7c7a34c0bfe334f94ff"],
    'A-058':["BAB/A/058",1,"aa110000192",6,"3706f6e88d68ffd875527cb0a2cf39a99af4671c846a08e128d3308ea7640e70"],
    'A-059':["BAB/A/059",1,"aa110000193",6,"8b31f5b98f57724712ef9b3212487ea64d6f109bca8cddb543971e01be59648c"],
    'A-060':["BAB/A/060",1,"aa110000194",6,"ad9f5357a3143e57710575951e96882278fa211f62733adfd019460d1b98a40e"],
    'A-063':["BAB/A/063",1,"aa110000197",1,"5c5803f8d730a6da594f90bc44646909484909ea463b7c1ed37fbb8b38b5ce5d"],
    'A-063-1':["BAB/A/063/1",1,"aa110000198",6,"83327591d67f35186aa0d057911732b79f2463734d56841e332cc12847b2a441"],
    'S-1-03_34':["BAB/S/1/03",34,"aa110001324",1,"b70e2250d6fdcb9f46a0458ace7681fd9422fe9838ec9fc713745d46a0e17568"],
    'S-1-03_159':["BAB/S/1/03",159,"aa110001324",1,"b3e96107111d31ee1be9fbbe3dc624c2cadd45fabc2a908642703fed48684b7f"],
}


def photographs(folders):
    for name,row in VIEWS.items():
        candidates=[folder/(name+'.jpg') for folder in folders]
        file=next((f for f in candidates if f.is_file()),None)
        if file is None:
            raise OSError('Supply the research copy '+name+'.jpg')
        if sha256(file.read_bytes()).hexdigest()!=row[-1] or Image.open(file).getexif().get(274,1)!=row[3]:
            raise ValueError(f'Check version of {name}, {row[0]} view {row[1]}')
        yield name,file


def intensities(file):
    image=Image.open(file)
    rgb=np.asarray(image,dtype=float)
    a=image.getexif().get(274)
    assert a in (None,1,6)
    if a==6:rgb=np.rot90(rgb,-1)
    return rgb


# Find an ink line near a rough expected radius, on rays half a degree apart.
# A robust fit tolerates writing, centre lines, the ruled page and other circles.
# The seeds are search boxes and arc limits, never constraints on the answer.
def polar(curve,params,angles,span):
    x,y,r=params
    sample=np.arange(-span,span+.03125,.125)
    c=np.cos(angles)
    s=np.sin(angles)
    ring=r+sample[:,None]
    data=map_coordinates(curve,[y+ring*s-.5,x+ring*c-.5],order=1,mode='constant',cval=0,prefilter=False)
    peak=np.argmax(data,axis=0)
    strong=data[peak,np.arange(len(angles))]
    # Recover the centre of the locally brightest line in the contrast signal.
    window=np.abs(sample[:,None]-sample[peak])<=1.125
    weights=np.where(window,np.clip(data,0,None),0.)
    rho=r+np.sum(sample[:,None]*weights,axis=0)/np.maximum(1e-10,np.sum(weights,axis=0))
    return np.column_stack((x+rho*c,y+rho*s)), strong, np.abs(rho-r)


def fit(curve,seed,limits=(0,360),clip=6,start=6):
    angles=np.deg2rad(np.arange(*limits,.5))
    p=np.asarray(seed,dtype=float)
    for span in (start, max(start*.7,2.25), 2.25, 2, 1.75, 1.75):
        points,strength,diff=polar(curve,p,angles,span)
        mask=(strength>clip)&(diff<span-.4)
        src=points[mask]
        if len(src)<min(40,.3*len(points)): raise ValueError([seed,len(src)])
        def residual(q): return np.linalg.norm(src-q[:2],axis=1)-q[2]
        p=least_squares(residual,p,loss='soft_l1',f_scale=.3).x
    e=residual(p)
    return {'circle':p.tolist(), 'samples':len(points), 'kept':len(e),
            'error50_90':np.percentile(np.abs(e),[50,90]).tolist()}


def signal(rgb,color=None):
    value=rgb.mean(axis=2) if color is None else rgb[:,:,color]
    return gaussian_filter(value,3)-gaussian_filter(value,.42)
seeds={'T':[632,813,57.5], 'b':[563.5,733,47], 'alpha':[709,447,47], 'A':[813,455,57.5], 'G':[865,525,28.5], 'R':[898,475,28.5], 'small':[653,588,28.5], 'M':[653,588,51],'L':[718,625,25.5],'C':[290,411,374]}

def centre(row,estimate,span=1.75,threshold=3):
    """Weighted ink location in the band, allowing a one-pixel stroke."""
    x=np.arange(len(row),dtype=float)+.5
    i=int(estimate)
    lo=max(0,i-5)
    hi=min(len(row),i+6)
    window=row[lo:hi]
    s=gaussian_filter1d(window,2.4)-window
    keep=np.abs(x[lo:hi]-estimate)<=span
    mass=np.maximum(0,s)*keep
    if mass.sum()<threshold:
        raise ValueError(('faint line',estimate,round(float(mass.sum()),3)))
    return float(np.average(x[lo:hi],weights=mass))


def inches(rgb,x1,x2,top,bottom):
    """97 marks on the photographed one-foot rule, including both ends."""
    row=rgb[top:bottom].mean(axis=(0,2))
    t=np.arange(97,dtype=float)/8
    marks=[]
    for i,rough in zip(t,np.linspace(x1,x2,len(t))):
        try:
            marks.append((float(i),centre(row,rough,2.05,threshold=9)))
        except ValueError:
            continue
    if len(marks)<84:
        raise ValueError(('few ruler marks',len(marks)))
    xy=np.array(marks)
    scale,offset=np.polyfit(xy[:,0],xy[:,1],1)
    return dict(marks=marks,scale=scale,residualMax=max(abs(xy[:,1]-scale*xy[:,0]-offset)))


def elevation(rgb):
    rows={
        'C':(215,237,293.5,307.5),  # Duplicate views of the central tooth row
        'C2':(513,539,293.5,307.5),
        'M':(296,313,341.5,351.5),
        'L':(353,370,327.5,338.5),
        'J':(565,654,312.5,330.5),  # Dotted alternate positions kept apart
        'Jraised':(570,630,290.5,309.5),
        'Jlow':(595,618,333.5,352.5),
        'T':(676,686,293.5,309.5),
        'alpha':(982,1010,292.5,306.5),
        'A':(1162,1174,292.5,308.5),
        'G':(1232,1245,311.5,352.5),
        'R':(1259,1272,315.5,329.5),
    }
    shafts={
        'M':(287,311,244.5,263.5),
        'L':(234,275,343.5,367.5),
        'T':(242,363,731.5,780.5),
        'alpha':(217,285,944.5,970.5),
        'A':(213,362,1072.5,1121.5),
        'G':(238,354,1195.5,1230.5),
        'R':(241,349,1276,1304.5),
    }
    def pair(values,l,r):
        return [centre(values,l),centre(values,r)]
    abscissa={k:pair(rgb[y:z].mean(axis=(0,2)),l,r) for k,(y,z,l,r) in shafts.items()}
    # Unlike a literal section through the shafts, J shows just its teeth.
    abscissa['J']=pair(rgb[314:329].mean(axis=(0,2)),550.5,681.5)
    rims={}
    for k,(a,b,l,r) in {
            'T':(295,306,675.5,835.5),'A':(295,306,1016.2,1177),
            'G':(317,326,1170.7,1254.8),'R':(317,326,1248,1332.1),
            'J':(317,326,551.5,682),'alpha':(295,306,891,1022.6),
            'M':(343,350,185.7,322.5),'small':(295,306,212,296.1),
            'footT':(333,339,682.5,828),'footA':(333,339,1023.5,1165.5)
            }.items():
        rims[k]=pair(rgb[a:b].mean(axis=(0,2)),l,r)
    arm=centre(rgb[330:337].mean(axis=(0,2)),393.5)
    levels={}
    for k,(a,b,top,base) in rows.items():
        strip=rgb[:,a:b].mean(axis=(1,2))
        levels[k]=dict(x=[a,b],edges=pair(strip,top,base))
    datum=[]
    for x in range(130,1311,40):
        try:
            mark=centre(rgb[:,x-8:x+9].mean(axis=(1,2)),355.5-.00077*(x-200))
            datum.append([x,mark])
        except ValueError:
            continue
    slope,offset=np.polyfit(*np.transpose(datum),1)
    ruler=inches(rgb,390.5,854.5,86,91)
    for k,row in levels.items():
        ref=offset+slope*sum(row['x'])/2
        row['z']=[(ref-pos)/ruler['scale'] for pos in reversed(row['edges'])]
    return dict(ruler=ruler,datum=datum,slope=slope,levels=levels,
                sides=abscissa,rims=rims,Lend=arm,x={k:sum(v)/2 for k,v in abscissa.items()})

def consecutive(rgb):
    ink=signal(rgb)
    measured={}
    for name,c in {'m':[184,795,11.6], 'k':[86,800,17.2], 'l':[107,856.6,17.2],
                   'kArc':[86,800,37.2], 'lArc':[107,856.6,37.2]}.items():
        measured[name]=fit(ink,c,start=2.6,clip=7)
    return dict(ruler=inches(rgb,633.5,1088.5,74,79),figures=measured)


def compare50(rgb):
    ink=signal(rgb,1)
    pairs=[]
    for t,b in [((508,283),(652,303)),((495.6,451.8),(643.6,456.3)),((508.6,637),(652.9,615.7))]:
        pairs.append(dict(table=fit(ink,[*t,72.3],start=2.75,clip=5),
                          inner=fit(ink,[*b,64.6],start=3,clip=5),outer=fit(ink,[*b,72.3],start=3,clip=5)))
    return dict(ruler=inches(rgb,391.5,855.5,66,70),pairs=pairs)


def compare60(rgb):
    ink=signal(rgb,1)
    ts=[[861,458],[897.5,438],[938.5,428.5],[994,430],[1033,443],[886,758.5],[926,771.5],[977.5,773.5],[1017.5,765]]
    js=[[880,485.5],[908.5,471],[942.5,463],[987,464],[1019,474.5],[901,727.4],[933,737.5],[974.5,739.5],[1006,732.5]]
    pairs=[]
    for t,b in zip(ts,js):
        pairs.append(dict(table=fit(ink,[*t,19],start=3,clip=7),inner=fit(ink,[*b,15.5],start=2.1,clip=7)))
    c=fit(ink,[960,601,124],start=5,clip=4)
    return dict(ruler=inches(rgb,652.5,1112.5,85,89),central=c,pairs=pairs)


def plan(rgb):
    ordinary=signal(rgb)
    def read(ink,split=False):
        result={}
        for name,c in seeds.items():
            fs={'limits':(-16,96),'clip':3.5} if name=='C' else {}
            if split and name!='C':
                fs.update(limits=(36,312))
            result[name]=fit(ink,c,**fs)
        return result
    readings=read(ordinary)
    alternate=read(signal(rgb,1),True)
    return dict(figures=readings,
                repeat={k:v['circle'] for k,v in alternate.items()})


def record(photos):
    tests={'A-051_2':plan,'A-051_1':elevation,'A-060':compare60,'A-050':compare50,'A-063-1':consecutive}
    result=dict(views=VIEWS)
    for name,fn in tests.items():
        result[name]=fn(intensities(photos[name]))
    return result


def short(x):
    if isinstance(x,dict): return {k:short(v) for k,v in x.items()}
    if isinstance(x,(tuple,list)): return [short(v) for v in x]
    if isinstance(x,(float,np.floating)): return round(float(x),5)
    return x


if __name__=='__main__':
    cli=argparse.ArgumentParser(description=__doc__)
    cli.add_argument('--photos',nargs='+',type=Path,required=True)
    opt=cli.add_mutually_exclusive_group()
    opt.add_argument('--write',action='store_true')
    opt.add_argument('--check',action='store_true')
    args=cli.parse_args()
    readings=short(record(dict(photographs(args.photos))))
    raw=json.dumps(readings,indent=2,allow_nan=False)+'\n'
    if args.write:
        RECORD.write_text(raw,encoding='utf-8')
    elif args.check:
        if json.loads(RECORD.read_bytes())!=readings:
            raise SystemExit('Remeasurement differs. Review the inputs, dependencies and fits.')
        print(len(VIEWS),'source hashes and five measured views verified.')
    else:
        print(raw,end='')
