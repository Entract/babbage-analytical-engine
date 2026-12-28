"""Two drawings from the working sections, measured points and recorded poses."""
import json
import numpy as np
from matplotlib import pyplot as plt
from matplotlib.patches import Polygon, Circle, Rectangle
from matplotlib import rcParams
from space import here, read
m,t,at,parts=read({})
out=here.parents[2]/'machines/pictures'
paper='#f7f2e7'; ink='#202e36'; brass='#b77a2d'; teal='#236d70'; faint='#908a7c'; red='#b54435'
rcParams.update({'text.color':ink,'font.family':'DejaVu Sans','font.size':11})
def plate(title,caption):
    f=plt.figure(figsize=(12,7),facecolor=paper)
    f.text(.055,.923,'CHARLES BABBAGE    /    ANALYTICAL ENGINE                                        THE MILL     ·     1836–37',weight='bold',color=teal,fontsize=10)
    f.text(.054,.833,title,fontsize=28,family='DejaVu Serif')
    f.text(.056,.05,caption,fontsize=11,linespacing=1.5)
    return f
def pad(f,rect):
    ax=f.add_axes(rect)
    ax.axis('off')
    ax.set_aspect('equal')
    return ax
def turn(a,points):
    c,s=np.cos(np.deg2rad(a)),np.sin(np.deg2rad(a))
    return np.array(points)@np.array([[c,s],[-s,c]])
axes={k:np.array(v) for k,v in t['axes'].items() if k in ['D','P','S']}
for key in 'AJGL':axes[key]=at['origin']+turn(at['angle'],m['axes'][key])
def ring(ax,key,name,col,alpha=.27,lw=.86):
    if key in 'DPS':
        shape=next(q for k,v in t['bodies'].items() if k==key for q in v['solids'] if q['part']==name)
        line=shape['outline']
    else:
        shape=next(q for q in parts if q['name']==name)
        line=turn(at['angle'],shape['outline'])+axes[key]
    ax.add_patch(Polygon(line,facecolor=col,alpha=alpha,edgecolor='none'))
    ax.add_patch(Polygon(line,facecolor='none',edgecolor=col,lw=lw))
f=plate('One long pinion serves both sides',
        'Red points mark centres measured on A/046, fitted at D, P and S. The furthest, at L, lies 0.052 inch away.\nThe smaller number wheel A and the two short pinions follow A/048. The plan combines several heights.')
ax=pad(f,[.035,.155,.73,.63])
ax.set_xlim(-2.6,12.9);ax.set_ylim(4.95,-5.7)
for k,name,col in [('A','A1',teal),('G','G',teal),('J','J',teal),('D','F_gear',ink),('P','G',ink),('S','S_long',brass),('L','L fine',brass)]:
    ring(ax,k,name,col)
for k,name in [('L','L head'),('S','S_big')]:ring(ax,k,name,brass,.1,1.1)
for j in range(16):
    hole=turn(j*22.5+m['L']['pegs']['phase']+at['angle'],[m['L']['pegs']['orbit'],0])+axes['L']
    ax.add_patch(Circle(hole,m['L']['pegs']['throat'],fc=paper,ec=brass,lw=.75))
for k,(x,y) in axes.items():
    ax.add_patch(Circle((x,y),.32,fc=paper,ec=ink,lw=.8))
    ax.text(x,y-.55,k,ha='center',va='center',fontsize=12,weight='bold')
for key in axes:
    ax.plot(*axes[key],'+',ms=10,mew=1,c=ink)
# Upper train of 46. Least-squares similarity without reflection.
raw=np.array([784.14+325.5j,935.70+284.61j,1029.91+220.45j,1160.2+203j])
dst=np.array([complex(*axes[k]) for k in 'LSPD'])
a,b=np.linalg.lstsq(np.c_[raw[1:],np.ones(3)],dst[1:],rcond=None)[0]
fit=raw*a+b
for k,p,x in zip('LSPD',fit,dst):
    print(k,'offset in inches',round(abs(p-x),4))
    ax.plot([x.real,p.real],[x.imag,p.imag],c=red,lw=1,ls=':')
    ax.plot(p.real,p.imag,'o',ms=5,c=red)
ax.plot([-2.1,-.1],[3.6,3.6],'|-',color=ink)
ax.text(-1.1,4.15,'2 inches',ha='center',fontsize=10)
for j,(h,sub,c) in enumerate([('A    Number wheel','J gives for addition.\nG gives for subtraction.',teal),('L    Long pinion','16 holes take the pegs.\nTwo rows of broad teeth.',brass),('S    Shared pinion','32 teeth in each row.\nIt rises half an inch.',brass),('D    Carriage wheel','P passes the turn from S.\nD holds the answer.',ink)]):
    f.text(.744,.735-.153*j,h,fontsize=13,weight='bold',color=c)
    f.text(.744,.687-.153*j,sub,fontsize=11,linespacing=1.36,va='top')
f.savefig(out/'mill-plan.png',dpi=145)
plt.close(f)

f=plate('When the number steps down',
        'The bands show the heights of the teeth. With S raised, the upper L drives the lower S. P stays in gear.\nThe shift belongs to the first pass of the new digit. Moving it one pass earlier gives 6,622.')
H=m['storey']
for j,(label,rise,n) in enumerate([('Tens',0,2),('Units',.5,3)]):
    ax=pad(f,[.044+j*.48,.265,.426,.44])
    ax.set_xlim(-1.7,6.45);ax.set_ylim(-.72,5.75)
    for x,s in [(-.98,'P'),(1.7,'S'),(4.8,'L')]:
        ax.axvline(x,ymin=.02,ymax=.84,linewidth=.7,linestyle=(0,(4,4)),color=faint)
        ax.text(x,5.05,s,ha='center',fontsize=13,weight='bold')
    def slab(x,dx,z,off,col,alpha):
        ax.add_patch(Rectangle((x,z[0]+off),dx,z[1]-z[0],fc=col,ec=col,alpha=alpha,lw=.95))
    for k in [0,H]:
        slab(.24,2.92,m['S']['fine'],k+rise,teal,.33)
        slab(3.49,2.62,m['L']['fine'],k,brass,.25)
        slab(-1.56,1.80,[1.895,2.196],k+t['lifts']['P'],ink,.46)
        slab(.01,3.31,m['S']['head'],k+rise,teal,.94)
        slab(3.32,2.97,m['L']['head'],k,brass,1 if not j else .38)
        slab(3.32,2.97,m['L']['foot'],k,brass,1 if j else .38)
    ax.annotate('',xy=(-.7,2.61),xytext=(1.63,2.61),arrowprops=dict(arrowstyle='->',color=ink,lw=1.6))
    ax.annotate('',xy=(1.7,3.22+rise),xytext=(4.8,3.22+rise),arrowprops=dict(arrowstyle='->',color=ink,lw=1.6))
    ax.text(3.32,1.18,'S up ½ inch' if j else 'S at rest',ha='center',color=ink,weight='bold',fontsize=12)
    f.text(.257+.48*j,.74,label,fontsize=17,family='DejaVu Serif',ha='center')
    runs=json.loads((here/'damage.json').read_text())['intact 473 x 23']['passes']
    f.text(.257+.48*j,.21,'   →   '.join(f"{int(r['read']):,}" for r in runs[3 if j else 1:6 if j else 3]),ha='center',fontsize=20,family='DejaVu Serif',color=teal)
f.savefig(out/'mill-shift.png',dpi=145)
plt.close(f)
