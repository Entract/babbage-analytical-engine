"""Independent forward and inverse ink audit in the style of the M/013 check.
Run after trace.py. Component boxes are native pixels. The masks include labels.
"""
import gzip
from pathlib import Path
from readings import *
from PIL import ImageFont
from collections import Counter
import sys
results=json.loads(gzip.decompress(Path('parts.json.gz').read_bytes()))
records=results['parts']
palette={'A':'#015aaa','L':'#078470','S':'#b83814','G':'#ba1868','J':'#693ec4',
     'F':'#475776','b':'#94720a','h':'#966618','B':'#95325c','z':'#bc4514','H':'#128563','other':'#315460'}
def group(m):
    if m['id'] in ('sleeve','key','shaft','arms','dog','L-pegs','L-pin','S-pin'):return 'z'
    if m['id'] in ('frame','bridge','upper','lower'):return 'F'
    if m['id'] in ('E','H','H-pin','carrier'):return 'H'
    if m['id']=='lock':return 'J'
    return m['axis'][0] if m['axis'] else 'other'
def category(p,x,y,w,h,n):
    if n<=6:return 'fringe or small dash, unresolved'
    if p==1:
        if y>984:return 'index below zero'
        if 528<x<776 and y<305 or 582<x<752 and 408<y<622:return 'arrows and printed spindle values'
        r=math.hypot(x-661,y-535)
        if 365<r<401 and max(w,h)<38:return 'numeral band or lock point'
        if r<321:return 'a b letters, lug contours or dotted alternative'
        return 'rim, lock or eye interruption'
    if p==8:
        if y<131:return 'index'
        for a,b,c,d in [(756,464,891,513),(515,700,611,821),(1045,692,1133,823),
                   (394,784,472,922),(1175,801,1256,905),(699,1227,754,1338),(849,1450,904,1590)]:
            if a<x<c and b<y<d:return 'direction arrow'
        if y>1180:return 'hole, coupling, hidden course or carrier fringe'
        return 'tooth crossing, root, bevel or profile remnant'
    if p in (9,10):
        if y<246:return 'shaft break, arrow, slot or post head'
        if y>1910:return 'clipped repeat, X or end of shaft'
        if x>1500 or x<192:return 'end of framing, belt, carrier or post'
        if p==10 and 285<x<764 and 1100<y<1785:return 'L section, holes, coupling or crossing'
        if p==9 and 915<x<1415 and 1090<y<1785:return 'S section, foot or crossing'
        return 'superposed shafts, visible or hidden belt boundaries and X marks'
    if y<136 and p!=3:return 'shaft end, printed motion or head'
    if p>=5 and y<450:return 'sign head, thread, pin or labels'
    if p in (2,4,5,7) and y>1800:return 'lower framing, wheel, key or axis lettering'
    if p==3:return 'frame, spacers, section marks or letters'
    if n>150 and max(w,h)<52:return 'part lettering or hatch'
    return 'section boundary, internal line, letter or hatch outside masks'
def shading(p,key,m):
    return (3<=p<=7 and m['kind']=='section' and key in ('frame','bridge','upper','lower','A1','sleeve','E','H') or
        p==2 and m['kind']=='section' and key in ('A1','sleeve') or
        m['kind']=='section' and key in ('L-web','S-web'))
def audit(p,quick):
    im=scans[p]
    assert results['plates'][str(p)]['sha256']==hashlib.sha256(source(p).read_bytes()).hexdigest()
    ink=im<=175
    mask=Image.new('L',im.shape[::-1])
    shade=Image.new('L',mask.size)
    fill=ImageDraw.Draw(shade)
    plot=ImageDraw.Draw(mask)
    factor=1 if quick else 2
    # Set original grey high enough to read in untraced fragments and hatching.
    photo=Image.fromarray((im*.74+66).astype('uint8')).resize(tuple(i*factor for i in mask.size),Image.Resampling.BICUBIC).convert('RGB')
    overlay=ImageDraw.Draw(photo)
    total=Counter()
    before=None
    for extra in (False,True):
        for part in records:
            for m in part['outlines']:
                if m['plate']!=str(p) or bool(m.get('supplement'))!=extra:continue
                q=np.array(m['xy'])
                if m['closed']:
                    assert np.allclose(q[0],q[-1]) and Polygon(q).is_valid
                    if shading(p,part['id'],m):fill.polygon([tuple(t) for t in q],1)
                s=np.ones(len(q)-1,np.uint8)
                for i,j in m['dashed_edges']:s[i:j]=2
                for i,j in m['unreadable_edges']:
                    assert (s[i:j]==1).all()
                    s[i:j]=0
                total.update(m['length_px'])
                z=q[:,0]+1j*q[:,1]
                step=np.diff(z)
                if not quick and (s>0).any():
                    for r in np.linspace(0,1,1+math.ceil(max(abs(step))/.25)):
                        assert np.all(pick(p,(z[:-1]+r*step)[s>0])<=208),(p,part['id'])
                for flag in (1,2):
                    for i,j in runs(s==flag):
                        a=q[i:j+1]
                        plot.line([tuple(v) for v in a],1,1)
                        col='#b11763' if extra else ('#923a87' if flag==2 else palette[group(part)])
                        overlay.line([tuple(v) for v in a*factor],col,factor+1)
        if not extra:
            before=nd.distance_transform_edt(~np.array(mask,dtype=bool))
    # Add only the visible BLACK portions of the interrupted frame, never
    # the whole frame envelope. The section elsewhere remains in the audit.
    hatch=nd.binary_erosion(np.array(shade,dtype=bool),iterations=2)
    if p in (9,10):
        black=nd.binary_opening(ink,iterations=5)
        for t in ([355,1038,1723] if p==9 else [393,1065,1730]):
            hatch[t-18:t+119]|=black[t-18:t+119]
        for x,y,u,v in ([(859,1096,927,1158),(1409,1098,1482,1160)] if p==9 else
                    [(222,1118,287,1180),(757,1121,825,1183),(220,1703,287,1766),(756,1704,822,1766)]):
            hatch[y:v,x:u]=True
    after=nd.distance_transform_edt(~np.array(mask,dtype=bool))
    missing=ink & (after>3) & ~hatch
    added=ink & (before>3) & ~hatch & (after<=3)
    count=int(missing.sum())
    counts=dict(ink=int(ink.sum()),within_3px=int((ink & (after<=3)).sum()),
        hatch_or_black=int((ink & (after>3) & hatch).sum()),left=count,before_supplement=count+int(added.sum()),
        left_if_2px=int((ink & (after>2) & ~hatch).sum()),path_length_px={k:round(v,1) for k,v in total.items()})
    assert counts['ink']==counts['within_3px']+counts['hatch_or_black']+count
    out=[]
    g,n=nd.label(missing,np.ones((3,3)))
    sz=np.bincount(g.ravel())
    for i,(y,x) in enumerate(nd.find_objects(g),1):
        a,b,w,h=x.start,y.start,x.stop-x.start,y.stop-y.start
        out.append((i,a,b,w,h,sz[i],category(p,a+w/2,b+h/2,w,h,int(sz[i]))))
    out.sort(key=lambda t:-t[5])
    assert sum(r[5] for r in out)==count
    print(p,counts['ink'],count,'of which larger than 25',sum(r[5] for r in out if r[5]>25),'biggest', [r[1:5] for r in out[:6]],flush=True)
    with open('ink/%02d.csv'%p,'w',encoding='utf8',newline='') as f:
        o=csv.writer(f,lineterminator='\n')
        o.writerow(['component','x','y','width','height','pixels','search area (provisional)'])
        o.writerows(out)
    rgb=np.full((*im.shape,3),255,dtype=np.uint8)
    rgb[ink]=[144,159,166]
    rgb[ink & (after>3) & hatch]=[216,170,95]
    rgb[added]=[0,90,183]
    rgb[missing]=[218,0,45]
    Image.fromarray(rgb).save('ink/%02d.png'%p)
    photo.save('overlays/%02d.png'%p)
    return counts

if __name__=='__main__':
    for folder in ('ink','overlays'):Path(folder).mkdir(exist_ok=True)
    pp=[int(a) for a in sys.argv[1:] if a.isdigit()]
    report={p:audit(p,'quick' in sys.argv) for p in (pp or range(1,11))}
    if not pp:save('ink-counts.json',report)
