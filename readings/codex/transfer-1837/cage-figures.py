"""Two sections through the same list the page and running tests use."""
from pathlib import Path
import json,subprocess
import numpy as np
from shapely.geometry import Polygon,LineString
from shapely.geometry.polygon import orient
from shapely.affinity import translate,rotate
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.path import Path as PlotPath
from matplotlib.patches import PathPatch,Rectangle,Circle
here=Path(__file__).resolve().parent
out=here.parents[2]/'machines/pictures'
runs=subprocess.check_output(['node',str(here/'cage-run.mjs')]).splitlines()
data=json.loads(runs[0]); first=json.loads(runs[1])
m=data['model']; parts=data['parts']
P=m['axes']; H=m['storey']
navy='#172f45';page='#fbf8f1';blue='#426485';sky='#c2d7e5';pale='#e6eceb'
green='#006d68';mint='#80bfb3'; gold='#ebbb68';brown='#985407';rust='#aa3b22';salmon='#efab86'
def title(head,sub):
    fig=plt.figure(figsize=(15,9),facecolor=page)
    fig.text(.052,.922,head,fontsize=25,fontweight='bold',color=navy)
    fig.text(.053,.863,sub,fontsize=14,color=navy)
    return fig
def axes(place,x,y):
    a=fig.add_axes(place,xlim=x,ylim=y,aspect='equal')
    a.axis('off');return a
def section(a,stock,xy,direction,h=0,peg=0,level=0):
    # Intersect the actual parts with a vertical plane. The crosscut
    # follows the axis of the uprights, post centres or the two pegs.
    orig=np.asarray(xy)
    u=np.array(direction,dtype=float);u/=np.linalg.norm(u)
    line=LineString([orig-u*8,orig+u*8])
    for q in stock:
        b=q['body']; sh=q['axis'];name=q['name']
        if b=='wedge':continue
        pos=np.asarray(P[sh])
        # First rest pose of the clear trial. S at the other end of its
        # vertical travel is drawn separately below the main section.
        angle=0
        if b=='inner':angle=first['shafts']['inner'][0]
        if b.startswith('A'):angle=first['storeys'][q['i']]['A'][int(b[1])]
        poly=translate(rotate(Polygon(q['outline'],q['holes']),angle,origin=(0,0)),*pos)
        mark=poly.intersection(line)
        if mark.is_empty:continue
        offset=(q['i']-level)*H+(h if b in ('c','S') else peg if b=='pegs' else 0)
        low,high=np.array(q['z'])+offset
        fill=sky if b=='frame' else mint if b in ('S','L') or b.startswith('A') else salmon if b in ('pegs','c') else gold
        if 'journal' in name and b=='frame':fill=blue
        if b=='frame' and (name.startswith('h') or 'guide' in name):fill=blue
        if name.startswith('lock'):fill='#4f9a93'
        for chunk in getattr(mark,'geoms',[mark]):
            if chunk.length<1e-8:continue
            f,g=sorted((np.array(chunk.coords)[[0,-1]]-orig)@u)
            path=[(f,low),(g,low),(g,high),(f,high)]
            if 'cone' in q:
                z=offset+q['cone'][2]
                path=[(f,low),(g,low),(g,z),((f+g)/2,high),(f,z)]
            if 'shoulder' in q and sh=='A':
                z,w=np.array(q['shoulder'])+offset
                lo,hi=q['edgeScale']
                if f>0:path=[(f,low),(g*lo,low),(g,z),(g,w),(g*hi,high),(f,high)]
                else:path=[(f*lo,low),(g,low),(g,high),(f*hi,high),(f,w),(f,z)]
            a.fill(*zip(*path),facecolor=fill,edgecolor=navy,lw=.68)
def txt(a,x,y,t,color=navy,size=11,align='center',weight='normal'):
    a.text(x,y,t,color=color,fontsize=size,ha=align,va='center',fontweight=weight)
def arrow(a,start,end,col=rust):
    a.annotate('',xy=end,xytext=start,arrowprops=dict(arrowstyle='->',color=col,lw=1.5))
def legend(fig,x,y,items):
    for text,c,w in items:
        fig.patches.append(Rectangle((x,y-.008),.013,.018,facecolor=c,edgecolor=navy,linewidth=.7,transform=fig.transFigure))
        fig.text(x+.019,y,text,fontsize=12,va='center',color=navy)
        x+=w
fig=title('What holds four wheels in a cage?','Vertical cuts through one storey     /     Plates 2–7, 9 and 10     /     Heights in inches from the top of F')
a=axes([.034,.149,.554,.662],[-4.67,3.54],[-.762,3.925])
for i,k in enumerate(m['A']):
    for course,name in [('A','z'),('lock','lock')]:
        lo,hi=k[name]
        r=m['rows'][course]['profile'][-1][0]
        for sg in (-1,1):
            a.add_patch(Rectangle((sg*m['radii']['A'],max(0,lo)),sg*(r-m['radii']['A']),hi-max(0,lo),
                facecolor='#d9eae1',edgecolor=green,ls='--',linewidth=.75))
section(a,[q for q in parts if q['axis']=='A' and (not q['i'] or q['body']=='frame' and q.get('repeat')=='floor' and q['i']==1)],[0,0],[1,0])
for i,z in enumerate([.44,1.04,2.156,2.765]):txt(a,-1.215,z,'A'+str(i+1),green,10,'center','bold')
for x in [-2.38,2.365]:txt(a,x,2.84,'h',page,11,'center','bold')
for key,z in [('c',2.45),('d',1.609),('e',.76)]:
    txt(a,3.05,z,key,navy,13,'left','bold');arrow(a,(2.98,z),(2.67,z),navy)
for z in [3.44,-.25]:txt(a,-3.015,z,'F',navy,14,'center','bold')
txt(a,-3.68,1.56,'Opening\nfor B',navy,11)
for z,value in [(0,'0'),(H,'3.697')]:
    a.plot([-4.48,-4.08],[z,z],color=navy,lw=1.0)
    txt(a,-4.34,z+.132,value,navy,10)
a.plot([-4.4,-4.4],[0,H],color=navy,lw=1)
txt(a,.012,1.61,'A',brown,15,'center','bold')
fig.text(.112,.148,'The dashed bands show the reach of the teeth.',fontsize=13,color=navy,fontweight='bold')
fig.text(.606,.789,'The limit on the lift of the pegs',fontsize=15,fontweight='bold',color=navy)
angle=np.deg2rad(m['L']['pegs']['fixed'])
b=axes([.601,.506,.36,.25],[-1.62,1.62],[-.405,1.21])
section(b,[q for q in parts if q['axis']=='L'],P['L'],[np.cos(angle),np.sin(angle)],peg=.5,level=1)
# A conical mouth is omitted from this square-bore crop. Show the top
# of the collar and start of the aperture across the remaining land.
arrow(b,(.225,.25),(.225,.625),rust)
txt(b,-.217,.37,'L',navy,13,'center','bold')
fig.text(.607,.47,'At a half inch of lift, the shoulder clears the floor',fontsize=12,color=navy)
fig.text(.607,.442,'by 0.022 inch. Another 0.05 would jam it.',fontsize=12,color=rust)
fig.text(.607,.382,'The moving support beneath S',fontsize=15,fontweight='bold',color=navy)
c=axes([.585,.189,.39,.166],[-3.04,3.04],[-.57,.96])
section(c,[q for q in parts if q['axis'] in ('S','b1','b2')],P['S'],np.subtract(P['b2'],P['b1']),level=1)
for x,val in [(-2.256,'b₁'),(2.267,'b₂'),(0,'S')]:txt(c,x,.7,val,navy,11,'center','bold')
fig.text(.607,.151,'The support steps up before it reaches either guide.',fontsize=12,color=navy)
legend(fig,.055,.091,[('Frame and bearings',sky,.194),('Wheels',mint,.106),('Spindle and arms',gold,.176),('Lifting pieces',salmon,.148)])
fig.text(.055,.042,'Straight cuts stop where the outlines are unknown. Tooth bands and the holes above the pegs are shown at their square sections.',color=navy,fontsize=11)
fig.savefig(out/'cage-side.png',dpi=129)
plt.close(fig)

def draw(a,q,fill,alpha=1,z=1,ec=navy,lw=.7):
    if q.is_empty:return
    q=orient(q,1)
    loops=[np.asarray(b.coords) for b in [q.exterior,*q.interiors]]
    path=PlotPath.make_compound_path(*(PlotPath(loop,closed=True) for loop in loops))
    a.add_patch(PathPatch(path,edgecolor=ec,facecolor=fill,linewidth=lw,alpha=alpha,zorder=z))
def get(name):
    q=next(t for t in parts if t['name']==name)
    return translate(Polygon(q['outline'],q['holes']),*P[q['axis']])
fig=title('Two cuts through the frame','Plan views     /     The wheeled shafts have the centres of Plate 8. The ends of d come from Plate 1.')
a=axes([.034,.112,.535,.72],[-4.7,4.14],[6.36,-2.61])
for name in ['A1','G','J','L fine','S fine']:
    draw(a,get(name),pale,1,1,blue,.83)
for name in ['F bottom 0','F bottom 1','F middle','L thrust 0','L thrust 1','L outer step']:
    draw(a,get(name),sky,.67)
for name in ['L foot','S head']:
    draw(a,get(name),mint,.67,2)
for name in ['d arm 0','d arm 1','F journal','h+','h-','L journal','S journal','G spindle','J spindle']:
    draw(a,get(name),blue,1,3)
for name in ['c span','c b1 riser','c b1 seat','c b2 riser','c b2 seat','b1','b2']:
    draw(a,get(name),salmon,.92,4)
for name in ['b1 guide 0','b1 guide 1','b2 guide 0','b2 guide 1']:
    draw(a,get(name),navy,1,5)
for k in ('A','G','J','L','S','b1','b2'):
    x,y=P[k]
    a.text(x,y,k.replace('1','₁').replace('2','₂'),ha='center',va='center',fontsize=12,fontweight='bold',
           color=page if k in ('G','J') else navy,zorder=6)
a.plot([-.00,-.00],[-2.2,-1.2],color=navy,lw=.8,ls=':')
for x in (-2.38,2.365):
    txt(a,x,-.67,'h',navy,11,'center','bold')
txt(a,-3.04,.1,'F',navy,14,'center','bold')
txt(a,-1.29,-.47,'d',navy,13,'center','bold')
a.plot([-4.25,-3.25],[5.87,5.87],lw=3,c=navy)
txt(a,-3.75,5.6,'1 inch')
fig.text(.573,.774,'What fits at the first post?',fontsize=16,fontweight='bold',color=navy)
b=axes([.58,.363,.353,.37],[-.65,1.24],[3.3,1.98])
x,y=P['S']
b.add_patch(Circle((x,y),m['rows']['S-broad']['profile'][-1][0],facecolor='none',ec=green,ls='--',linewidth=1.35,zorder=3))
draw(b,get('S head'),mint,.95,1)
for name in ['c span','c b1 riser','c b1 seat','b1']:
    draw(b,get(name),salmon,.8)
for name in ['b1 guide 0','b1 guide 1']:draw(b,get(name),blue,.95)
txt(b,*P['b1'],'b₁',navy,12,'center','bold')
arrow(b,(.98,2.33),(.33,2.78))
txt(b,.975,2.218,'0.0016 inch',rust,11,'center','bold')
txt(b,-.405,3.126,'Guide',blue,11,'center','bold')
arrow(b,(-.405,3.04),(-.22,2.71),blue)
fig.text(.577,.302,'The dashed arc is the reach of the teeth on S.',fontsize=12,color=navy)
fig.text(.577,.263,'Extend the guide beyond the straight section',fontsize=12,color=navy)
fig.text(.577,.225,'and its corner can enter the teeth as S rises.',fontsize=12,color=rust)
fig.text(.577,.153,'The print cannot settle so small a clearance.',fontsize=12,fontweight='bold',color=navy)
legend(fig,.055,.086,[('Frame',sky,.106),('Bearings and d',blue,.164),('Broad teeth',mint,.139),('Lifting support',salmon,.18)])
fig.text(.055,.041,'Several heights are superposed. The straight ends of the plate fragments are cuts in this study. No outside rim is known.',color=navy,fontsize=11)
fig.savefig(out/'cage-plan.png',dpi=129)
