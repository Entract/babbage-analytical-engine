"""Read the counts on the original ink, clockwise. Marks derive from each
individual pick, not an equal angular division. This is a measurement figure."""
import gzip
from pathlib import Path
from readings import *
from PIL import ImageFont
def font(h,b=False):
    for name in (['arialbd.ttf','DejaVuSans-Bold.ttf'] if b else ['arial.ttf','DejaVuSans.ttf']):
        try:return ImageFont.truetype(name,h)
        except OSError:pass
    return ImageFont.load_default(size=h)
plans=[{r['id']:r for r in json.load(gzip.open(f) if f.endswith('.gz') else open(f,encoding='utf8'))['parts']} for f in ('parts.json.gz','../parts.json')]
scans[11]=np.array(Image.open(source(11)).convert('L'))
paper=Image.new('RGB',(2220,2020),'#faf7f0')
d=ImageDraw.Draw(paper)
navy='#182e42'
red='#9b381d'
teal='#006962'
def label(x,y,t,h=25,col=navy,b=False,anchor='la'):
    d.text((x,y),t,font=font(h,b),fill=col,anchor=anchor)
label(62,41,'The long pinions differ by four teeth',54,b=True)
label(65,118,'One revolution per strip, clockwise from the right. Each mark locates a tooth on the source impression.',29)
label(65,166,'The horizontal scale is angle. The vertical scale expands each working band separately. Compare counts here, not diameters.',24)
for k,(p,i,title) in enumerate([(1,'A1','Figure wheel'),(1,'lock','Lock crown'),(8,'A8','Figure wheel'),
        (8,'J','Short J'),(8,'G','Short G'),(8,'L-fine','L   /   fine'),(8,'L-broad','L   /   broad'),
        (8,'S-fine','S   /   fine'),(8,'S-broad','S   /   broad'),(11,'back','S   /   fine'),(11,'far','S   /   broad')]):
    rec=plans[int(p==11)][i]
    x,y=rec['centre']
    r,R=rec['radii_px']
    top=254+k*151
    accent=red if p==11 else teal
    d.line((62,top-29,2150,top-29),'#c5c6bb',1)
    label(64,top-5,'PLATE  %02d'%p,19,accent,True)
    label(64,top+34,title,27,navy,True)
    label(331,top+20,str(rec['teeth']['count']),41,accent,True,'ra')
    a=2*math.pi*np.arange(1792)/1792
    z=x+1j*y+np.exp(1j*a)*np.linspace(R+12,r-8,86)[:,None]
    strip=Image.fromarray(pick(p,z)).convert('RGB')
    paper.paste(strip,(360,top))
    for j,b in enumerate(sorted(rec['teeth']['clockwise_tip_degrees']),1):
        cx=round(360+1792*b/360)
        d.line((cx,top-9,cx,top+6),accent,3)
        label(cx,top+87,str(j),18,accent,True,'ma')
label(64,1931,'The open lower end of L is not independently countable here. The other end is visible in the section on Plate 10.',25)
label(64,1970,'Source   /   Plates 1, 8 and 11 of the 1889 series. The letters follow the annotated impressions in Bromley, TR 166.',22)
paper.save('overlays/counts.png')
