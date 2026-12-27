"""Contour measurements from model.json and the independent trials in this directory."""
from pathlib import Path
import json
import numpy as np
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.path import Path as PlotPath
from matplotlib.patches import PathPatch
from matplotlib.lines import Line2D
from shapely.geometry import Polygon
from shapely.geometry.polygon import orient
from shapely import affinity as af

here = Path(__file__).resolve().parent
out = here.parents[2]/'machines/pictures'
m = json.loads((here.parents[1]/'claude/model.json').read_text(encoding='utf-8'))
bench=json.loads((here/'bench.json').read_text(encoding='utf-8'))
forty=json.loads((here/'forty.json').read_text(encoding='utf-8'))
parts = {(s['part'],s['k']):s for b in m['bodies'].values() for s in b['solids']}
def metal(name,k=0):
    s=parts[name,k]
    return Polygon(s['outline'],s['holes']).buffer(0)
def turn(g,a,axis):
    return af.rotate(g,a,origin=m['axes'][axis])

paper='#faf8f1'
ink='#122e3c'
muted='#496374'
grid='#ccd5d2'
teal='#007367'
sea='#addbd0'
oxide='#b14126'
peach='#f2bfa4'
gold='#a46913'
wheat='#f3d9a5'
slate='#a7c3d2'
serif='DejaVu Serif'
mono='DejaVu Sans Mono'
plt.rcParams.update({'font.size':12,'text.color':ink,'axes.labelcolor':ink,
                     'axes.facecolor':paper,'axes.edgecolor':grid,'axes.spines.top':False,
                     'axes.spines.right':False,'axes.spines.left':False,
                     'xtick.color':muted,'ytick.color':muted,'xtick.labelsize':10,
                     'ytick.labelsize':10,'xtick.major.size':0,'ytick.major.size':0})
def label(x,y,t,size=12,c=ink,weight='normal',ha='left',family='DejaVu Sans'):
    return fig.text(x,y,t,fontsize=size,color=c,fontweight=weight,ha=ha,va='center',family=family)
def line(x,y,x1,y1,color=grid,w=.9):
    fig.add_artist(Line2D([x,x1],[y,y1],color=color,lw=w,transform=fig.transFigure))
def sheet(no,title,intro):
    global fig
    fig=plt.figure(figsize=(14,8.4),facecolor=paper)
    label(.05,.946,'ANALYTICAL ENGINE     /     CARRIAGE BY ANTICIPATION',11,teal,'bold')
    label(.95,.946,f'4 DEC 1836     /     {no:02d}',11,muted,'bold','right',mono)
    line(.05,.91,.95,.91)
    label(.048,.844,title,30,ink,'normal',family=serif)
    label(.05,.775,intro,13,muted)
def finish(name,caption):
    line(.05,.09,.95,.09)
    label(.05,.049,caption,10,muted)
    fig.savefig(out/('carriage1836-'+name+'.png'),dpi=115,facecolor=paper)
    plt.close(fig)
def panel(rect,box):
    a=fig.add_axes(rect)
    x,y,r,b=box
    a.set(xlim=(x,r),ylim=(b,y),aspect='equal')
    a.axis('off')
    return a
def draw(a,g,fc,ec=ink,lw=1,**kw):
    if g.is_empty:return
    if g.geom_type!='Polygon':
        for p in getattr(g,'geoms',[]):draw(a,p,fc,ec,lw,**kw)
        return
    g=orient(g)
    path=PlotPath.make_compound_path(*[PlotPath(np.asarray(p.coords),closed=True)
                                       for p in [g.exterior,*g.interiors]])
    a.add_patch(PathPatch(path,facecolor=fc,edgecolor=ec,lw=lw,joinstyle='round',**kw))

def arms():
    sheet(1,'Only one arm sets the spring',
          'Both slanted arms make the subtraction work. The weaker one leaves the prong under the lug without reaching the notch.')
    for j,r in enumerate(bench['arms']):
        l=.05+j*.286
        settled=next(q['angle'] for q in bench['cycles'] if q['seed']==(9 if j==0 else 0) and q['damage'] is None)
        label(l,.69,'Arm t'+str(j)+'    /    '+format(r['push'],'.2f')+'° push',13,ink,'bold')
        a=panel([l,.31,.248,.322],(1.824,-2.14,2.964,-1.25))
        prong=turn(metal('E_fork'),settled,'E')
        lug=metal('W_body')
        overlap=prong.intersection(lug)
        draw(a,lug,slate,muted)
        draw(a,prong,wheat,gold)
        draw(a,overlap,teal,teal)
        label(l,.245,f'{settled:.2f}° at lift',14,ink,'bold',family=mono)
        label(l,.18,f'{overlap.area:.4f} in² of contact',12,teal,'bold')
    line(.598,.15,.598,.724)
    label(.63,.69,'Left spring and notch',14,ink,'bold')
    a=fig.add_axes([.644,.365,.298,.226])
    lip=bench['arms'][0]['margins'][0]['entry']
    a.set(xlim=(10.8,13.4),ylim=(0,2.3),xticks=[11,11.5,12,12.5,13],yticks=[])
    a.axvspan(lip,13.4,color=sea,alpha=.38)
    a.axvline(lip,color=ink,lw=1.3,ls=(0,(3,3)))
    a.text(lip,2.45,f'Lip at {lip:.3f}°',ha='center',fontsize=11,color=ink)
    for j,r in enumerate(bench['arms']):
        y=1.62-j
        v=r['push']
        col=teal if v>lip else oxide
        a.plot([lip,v],[y,y],color=col,lw=3)
        a.scatter(v,y,s=90,c=col)
        a.text(v,y+.26,f"t{j}   {r['margins'][0]['margin']:+.3f}°",color=col,
               ha='center',fontsize=11,weight='bold',family=mono)
    a.set_xlabel('Warning angle at full push',fontsize=11,labelpad=10)
    label(.63,.221,'The left tip misses on t0. On t1 the',11,muted)
    label(.63,.176,'spring takes the warning on to 16.82°.',11,muted)
    finish('arm','Gold, the warning and prong k. Blue, the lifting piece. Green, contact at the lift. The margins use the unbent points of the springs.')

def pins():
    sheet(2,'How much lift survives forty storeys?',
          'Forty nines plus one, with .003 inch missing from each end of every loose pin. The last sector takes its lift from W38.')
    vals=forty[1]['example']['pins']
    a=fig.add_axes([.086,.226,.572,.437])
    a.set(xlim=(-.5,40.5),ylim=(.25,.608),xticks=[0,5,10,15,20,25,30,35,39],
          yticks=[.30,.35,.40,.45,.50,.55,.60])
    a.set_xlabel('Fixed pin, counting from the foot',fontsize=11,labelpad=10)
    a.set_ylabel('Peak lift in inches',fontsize=11,labelpad=12)
    a.grid(axis='y',color=grid,linewidth=.7)
    a.plot(vals,color=teal,lw=1.6,marker='o',ms=5)
    for y,c,s in [(.5,oxide,'11 sectors held'),(.3,teal,'39 sectors held')]:
        a.axhline(y,color=c,ls=(0,(4,4)),lw=1.3)
        a.text(39.5 if y>.4 else .1,y+.010,s,color=c,weight='bold',
               ha='right' if y>.4 else 'left',fontsize=11)
    a.scatter([38],[vals[38]],s=90,c=gold,zorder=6)
    a.annotate('W38   .336',xy=(38,vals[38]),xytext=(28,.42),ha='left',
               color=gold,fontsize=11,family=mono,weight='bold',
               arrowprops=dict(arrowstyle='-',color=gold,lw=1.2))
    a.text(0,.582,'W0   .564',color=teal,fontsize=11,family=mono,weight='bold')
    line(.694,.15,.694,.703)
    label(.724,.67,'W39   .330 inch',17,teal,'bold',family=mono)
    label(.724,.594,'The top pin loses .234 inch',12,ink)
    label(.724,.547,'over 39 loose pins.',12,ink)
    label(.724,.447,'Limit per end',14,ink,'bold')
    label(.724,.384,'Weight acts at',10,muted)
    label(.95,.384,'Last success',10,muted,ha='right')
    for j,r in enumerate(forty):
        y=.326-.065*j
        label(.724,y,f"{r['weightFrom']:.1f} in",12,ink,family=mono)
        label(.95,y,f"{r['last']['loss']/2:.6f} in",12,teal,'bold','right',mono)
    finish('pins','The areas of contact come from the plate. The release height of the counterweight is a setting. Limits are measured by halving the test interval.')
arms()
pins()
