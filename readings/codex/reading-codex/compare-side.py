"""Read the independent profiles without re-tracing or re-scaling them.
Input snapshots are addressed by commit so later edits by either reader
do not change what this comparison means. No files outside this directory
are written. Run from reading-codex.
"""
import sys,json,csv,subprocess
sys.stdout.reconfigure(encoding='utf-8')
from pathlib import Path
import numpy as np
from PIL import Image,ImageDraw
from profiles import read

revision='55428f79a26fed00d9d2977394e25e1008a91029'
if len(sys.argv) != 2:
    sys.exit('Optional historical check. Supply a local repository containing the original revision ' + revision)
root='plan/sources/'
def snapshot(path):
    raw=subprocess.check_output(['git','-C',sys.argv[1],'show',revision+':'+root+path])
    return json.loads(raw)
def other(name):return snapshot('ae-reading-claude/'+name+'.json')
h=other('heights')
w=other('written')
labels=other('letters')['letters']
ours=snapshot('analytical-engine/reading-codex/parts-13.json')
d={p['id']:p for p in ours['parts']}
K=ours['scale']['px_per_in']
# The two researchers group the ink differently. Each row says which closed
# outline supplies its upper and lower boundaries. Cuts use the reported x
# near the same feature. No y from the comparison is used to find our edges.
# For the lower frame there is no solid profile at x600. Use the archived
# rear edges. A numeric suffix after : selects a contour segment by index.
pairs={
 'plate_over':'a1-middle',
 'plate_under':'rear',
 'S_big':'a2-large-tooth',
 'S_long':'a2-long',
 'C_cover':'a2-land',
 'C_teeth':'a2-web',
 'C_drum':'a2-tube a2-skirt',
 'C_ring':'a2-ring',
 'C_flange':'a2-foot',
 'C_lug':'a2-lug',
 'W_finger':'a2-crook',
 'W_plate':'a2-block:2 a2-crook',
 'W_upper_lug':'a2-n',
 'W_lower_lug':'a2-ledge',
 'W_pad':'a2-pad',
 'W_wire':'a2-crown a2-neck',
 'W_tube':'a2-lower',
 'wire':'a2-slug-head a2-slug-end',
 'F_rim':'b2-D-rim',
 'F_ring_A':'b2-D-inside',
 'F_finger':'b2-D-web',
 'F_ring_B':'b2-D-top-dog',
 'F_ring_C':'b2-D-low-dog',
 'F_web':'b2-D-rim:12 b2-D-rim:2',
 'F_lock':'b2-D-point',
 'F_gear':'b2-D-gear',
 'F_gear_bevel':'b2-D-bevel-land',
 'F_arm':'b2-D-arm',
 'F_hub_upper':'b2-D-rim:6@237 b2-D-rim:8@236',
 'F_cam_side':'a2-D-projection',
 'F_cam_hub':'b1-D-tab2',
 'F_bush':'b2-D-bush b2-D-spigot',
 'F_flange':'b2-D-bush:2 b2-D-bush:4',
 'E_fork':'c1-fork',
 'E_upper_lug':'c1-n',
 'E_lower_lug':'c1-ledge',
 'E_pad':'c1-padL c1-pad-edgeL',
 'E_collar':'c1-shoulder',
 'E_ring':'c1-collar',
 'E_foot':'c1-step',
 'E_block':'c1-block c1-bar@1461'}
assert set(pairs)==set(h['parts'])
def edge(key,x,i):
    if key=='rear':
        paths=[q for q in ours['details'] if q['owner']=='frame' and q['name']=='rear face']
        assert len(paths)==2
        return float(np.median([v for u,v in paths[i]['xy'] if abs(u-x)<5])),x
    if '@' in key:
        key,ax=key.split('@')
        x=int(ax)
    key,_,seg=key.partition(':')
    pts=d[key]['search_picks']
    z=[]
    for j,((a,b),(u,v)) in enumerate(zip(pts,pts[1:]+pts[:1])):
        if seg and int(seg)!=j:continue
        if a==u or x<min(a,u) or x>max(a,u):continue
        z.append(b+(x-a)*(v-b)/(u-a))
    assert z,(key,x,seg)
    return (min(z) if i==0 else max(z)),x
def datum(code,x):
    return float(np.interp(x,*zip(*ours['datum_lines'][code[0]][int(code[1])])))
results={}
for name,source in pairs.items():
    record=h['parts'][name]
    seq=source.split()
    ref={'plate_over':'a2','plate_under':'a2'}.get(name,seq[0][:2])
    result=[edge(key,xx,i) for i,(key,xx) in enumerate(zip((seq[0],seq[-1]),record['x']))]
    y=np.array([v for v,x in result])
    zero=np.array([datum(ref,x) for v,x in result])
    theirs=np.array([record['z1'],record['z0']])
    mine=(zero-y)/K
    diff=mine-theirs
    dy=y-np.array(record['y'])
    tzero=theirs*h['pixels_per_inch']+record['y']
    scale=(zero-y)*(1/K-1/h['pixels_per_inch'])
    plane=(zero-tzero)/h['pixels_per_inch']
    picks=-dy/h['pixels_per_inch']
    assert np.allclose(diff,scale+plane+picks)
    results[name]=dict(source=source,plate=record['plate'],x=np.array([x for v,x in result]),y=y,zero=zero,
       other_y=np.array(record['y']),other_zero=tzero,other_z=theirs,z=mine,delta=diff,
       delta_scale=scale,delta_plane=plane,delta_pick=picks,thickness_delta=diff[0]-diff[1])
with open('height-comparison.csv','w',encoding='utf8',newline='') as f:
    c=csv.writer(f,lineterminator='\n')
    c.writerow(['Claude_key','our_profiles','plate','boundary','x','our_y','our_zero','other_y','other_zero','other_z','our_z','difference','scale_effect','datum_effect','edge_effect','over_0.02','other_flag_measured'])
    for name,r in results.items():
        for i,k in enumerate(['upper','lower']):
            c.writerow([name,r['source'],r['plate'],k]+[round(float(r[col][i]),6) for col in
                  ['x','y','zero','other_y','other_zero','other_z','z','delta','delta_scale','delta_plane','delta_pick']]+
                  [abs(r['delta'][i])>.02,h['parts'][name]['measured'][i]])
def flag(v):return '**'+v+'**'
rows=['| Record | Independent y top / bottom | Mine low / high | Claude low / high | Mine minus Claude low / high |',
      '|---|---:|---:|---:|---:|']
for name,r in results.items():
    fmt=lambda seq:' / '.join(f'{v:.4f}' for v in seq[::-1])
    mm=' / '.join((flag if abs(v)>.02 else str)(f'{v:+.4f}') for v in r['delta'][::-1])
    rows.append(f"| {name} | {r['y'][0]:.1f} / {r['y'][1]:.1f} | {fmt(r['z'])} | {fmt(r['other_z'])} | {mm} |")
def extreme(key):
    return max((abs(v),name,i) for name,r in results.items() for i,v in enumerate(r[key]))
for col in ('delta','delta_scale','delta_plane','delta_pick'):
    print(col,extreme(col),[n for n,r in results.items() if max(abs(r[col]))>.02])
print('rows',len(pairs),'flagged boundaries',sum(sum(abs(r['delta'])>.02) for r in results.values()))
print('thickness',[(n,round(r['thickness_delta'],5)) for n,r in results.items() if abs(r['thickness_delta'])>.02])
def lift(z):
    hi=lambda key:z[key][0]
    lo=lambda key:z[key][1]
    mid=lambda key:sum(z[key])/2
    tip=mid('F_finger')
    return np.array([lo('plate_over')-hi('C_drum'),.65-lo('W_upper_lug')+hi('E_fork'),
      tip-mid('F_ring_B'),tip-mid('F_ring_C'),mid('F_ring_A')-tip])
z={n:r['z'] for n,r in results.items()}
t={n:r['other_z'] for n,r in results.items()}
assert all(abs(a-row['ours'])<=.0051 for a,row in zip(lift(t),w['rows']))
print('five lifts',lift(z),lift(t),'printed',[(p['t'],p.get('lift')) for p in labels if 'lift' in p])
for key,delta in zip(['F_ring_A','F_ring_B','F_ring_C'],[.225,-.225,-.4]):
    def fraction(table):
        hi,lo=table['F_finger']+delta
        a,b=table[key]
        return max(0,min(hi,a)-max(lo,b))/(hi-lo)
    print(key,'overlap fractions',fraction(z),fraction(t))
print('bounds',z['F_cam_side'][1]-.29,z['F_cam_side'][1],z['F_cam_hub'][0],z['F_cam_hub'][0]+.29)
print('at x 1350',results['wire'])
print('labels',len(labels))
Path('levels.md').write_text('# All 41 vertical intervals\n\nBoth ends of every interval in the height file at 55428f7. Heights are in inches, y in original pixels. Bold marks absolute differences strictly over 0.02 inch, before rounding. See [the report](side.md) and [the decomposition by edge](height-comparison.csv).\n\n'+'\n'.join(rows)+'\n',encoding='utf8')

# Separate re-check of the two ends of the moving wire. Measure bands at the
# centres of the three drawings. These do not replace the original clicks.
from PIL import ImageFont
def font(size,bold=False):
    for name in (['arialbd.ttf','DejaVuSans-Bold.ttf'] if bold else ['arial.ttf','DejaVuSans.ttf']):
        try:return ImageFont.truetype(name,size)
        except OSError:pass
    return ImageFont.load_default(size=size)
def centre(im,x,limits):
    low,high=limits
    ys=np.arange(low,high)
    dark=np.maximum(0,231-im[low:high,x-17:x+18].mean(axis=1))
    return float(np.average(ys+.5,weights=dark))
photo={p:read(p) for p in ('13a','13b')}
panels=[('13a','Beside G',1350,1548,1790,(1589,1594),(1829,1834)),
        ('13b','Opposite end of the arm',530,1548,1790,(1589,1597),(1828,1834)),
        ('13b','One cage above',530,764,1010,(806,813),(1048,1054))]
paper='#f6f5f0'
fg='#163139'
green='#007367'
red='#b33a20'
img=Image.new('RGB',(2020,1150),paper)
dr=ImageDraw.Draw(img)
def label(x,y,msg,size=24,color=fg,bold=False):
    dr.text((x,y),msg,font=font(size,bold),fill=color)
label(49,31,'PLATE 13     /     D AND THE MOVABLE WIRE',23,green,True)
label(47,77,'Where does the loose pin end?',49,fg,True)
label(49,155,'The bevels meet at the green marks. The two outer lines in red belong to the neighbouring pieces.',27)
for col,(plate,title,x,top,bottom,first,last) in enumerate(panels):
    im=photo[plate]
    a,b=centre(im,x,first),centre(im,x,last)
    print(plate,title,'top, bottom, length in px',a,b,b-a)
    X=49+col*654
    label(X,244,plate.upper()+'   '+title,26,fg,True)
    label(X,285,'Upper face',22)
    label(X,623,'Lower face',22)
    for y,Y,location,other_z in [(top,328,a,1583.9),(bottom,665,b,1837.7)]:
        tile=Image.fromarray(im[y:y+84,x-100:x+100]).resize((600,252),Image.Resampling.BICUBIC)
        img.paste(tile,(X,Y))
        for value,colour in [(location,green)]+([(other_z,red)] if col==0 else []):
            mark=round(Y+3*(value-y))
            for direction,u in [(1,X),(-1,X+599)]:
                dr.line((u,mark,u+direction*70,mark),fill=colour,width=4)
                dr.polygon([(u+direction*68,mark-7),(u+direction*86,mark),(u+direction*68,mark+7)],fill=colour)
    label(X,946,f'y {a:.1f} to {b:.1f} px',24,fg)
    label(X,991,f'{b-a:.1f} px   /   {(b-a)/K:.3f} in',30,green,True)
dr.line((49,1065,1956,1065),fill='#b5bfbe',width=2)
label(49,1085,'Original pixels at 3x. Each y is the centre of a dark stroke in a 35-pixel strip. No change to the independent outlines.',22)
img.save('wire-ends.png')
print('outer lines',centre(photo['13a'],1350,(1582,1588)),centre(photo['13a'],1350,(1835,1841)))
print('upper cam',centre(photo['13b'],18,(736,742)))
# Axis labels keyed to the old H identification, kept independent of how the
# overlay places a letter beside a part. Check prime marks separately in the text.
H={p['id']:p for p in snapshot('analytical-engine/reading-codex/parts.json')['parts']}
link={'D':'main','E':'E-shaft','G':'sector','P':'mid','S':'far','N':'P-shaft',
      'K':'Q-shaft','A':'K-shaft','H':'big','F':'left','w':'slug','′w':'hidden-pivot'}
errors=[]
for tag in labels:
    if tag.get('axis'):
        errors.append((tag['t'],round(float(np.linalg.norm(np.array(H[link[tag['t']]]['centre'])-[tag['x'],tag['y']])),2)))
print('axis deltas (px)',errors)
assert len(errors)==12
print('median scale and sheet effect',
      np.median([abs(v) for r in results.values() for v in r['delta_scale']]),
      np.median([abs(v) for r in results.values() for v in r['delta_plane']]))
print('residual at common scale and frame',
      max(abs(v) for n,r in results.items() if n!='wire' for v in r['delta_pick']))
print('arm midpoint at rest and after lifts',z['F_finger'].mean(),[z['F_finger'].mean()+delta for delta in [.225,-.225,-.4]])
