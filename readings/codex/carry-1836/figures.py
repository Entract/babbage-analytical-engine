"""Plot measured contours, full-precision poses and the deliberate faults. No stock art."""
from pathlib import Path
import json
import subprocess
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
from shapely.ops import unary_union

here = Path(__file__).resolve().parent
out = here.parents[2]/'machines/pictures'
m = json.loads((here.parents[1]/'claude/model.json').read_text(encoding='utf-8'))
def node(*args):
    return subprocess.check_output(['node',*args],cwd=here).decode('utf-8')
poses = [json.loads(p) for p in node('stroke.mjs','--stream').splitlines()]
fit = np.asarray(json.loads(node('pushes.mjs','--profiles')))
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
    fig.savefig(out/('carry1836-'+name+'.png'),dpi=115,facecolor=paper)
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

def timeline():
    sheet(1,'Five wheels turn together',
          '99,999 + 1     /     The warning at the foot lifts the stack once. The weights hold the sectors up as the pins drop.')
    a=fig.add_axes([.214,.157,.643,.506])
    ts=np.arange(len(poses))
    last=ts[-1]
    a.set(xlim=(0,last),ylim=(-.24,8.38),yticks=[],xticks=[0,250,500,750,1000,1250,last])
    a.set_xlabel('Step in the recorded motion',fontsize=11,labelpad=8)
    for start,color,desc in [(548,teal,'548   LIFT'),(818,oxide,'818   TURN')]:
        a.axvline(start,color=color,lw=1.1,ls=(0,(3,3)))
        a.text(start+9,8.55,desc,color=color,fontsize=11,weight='bold',family=mono)
    a.text(0,8.55,'INPUT',color=muted,fontsize=11,weight='bold',family=mono)
    a.text(last,8.55,'RETURN',color=muted,fontsize=11,weight='bold',family=mono,ha='right')
    for row in range(8):
        if row<6:
            series=np.array([p['storeys'][row]['D'][0] for p in poses])
            y=(series[0]-series)/18
            color=oxide if row else ink
            what=['Units','Tens','Hundreds','Thousands','Ten thousands','Hundred thousands'][row]
            end='9 → 0' if row<5 else '0 → 1'
        else:
            body,index=('M',5) if row==6 else ('W',4)
            y=np.array([p['storeys'][index][body][1] for p in poses])/.6
            what,end,color=('Sectors 1–5','.599 in',gold) if row==6 else ('Pins W0–4','.564 in',teal)
        a.axhline(row,color=grid,lw=.75)
        a.plot(ts,row+.68*y,color=color,lw=2.2,solid_capstyle='round')
        a.fill_between(ts,row,row+.68*y,color=color,alpha=.09)
        a.text(-40,row+.32,what,ha='right',va='center',fontsize=11.2,weight='bold',color=color)
        a.text(last+35,row+.32,end,ha='left',va='center',fontsize=12,weight='bold',family=mono,color=color)
    finish('stroke','All 1,522 poses at working precision. Each wheel trace spans one 18° division. Steps show the order of the motions, not elapsed time.')

def teeth():
    sheet(2,'How a raised sector drives the wheel',
          'Three contacts in the tens storey during the outward turn of G. The two wheels on S share an axis and turn as one.')
    j=next(i for i,p in enumerate(poses) if p['stage']=='G turns' and p['shafts']['G'][0]>=18)
    s=poses[j]['storeys'][1]
    def wheel(key,body):
        return turn(metal(key),s[body][0], 'G' if body=='M' else body)
    items=[('M','S','C_teeth','S_big',wheat,sea, (5.00,-.17), 'Sector to upper pinion'),
           ('S','P','S_long','G',sea,slate,(4.44,1.34),'Lower pinion to idler'),
           ('P','D','G','F_gear',slate,peach,(1.8,.85),'Idler to carry wheel')]
    for i,(driver,follower,d,r,fc,rc,(x,y),title) in enumerate(items):
        l=.05+i*.311
        label(l,.702,f'{i+1}    {title}',12,ink,'bold')
        a=panel([l,.268,.278,.394],(x-.77,y-.65,x+.77,y+.65))
        a.add_patch(plt.Rectangle((x-1,y-1),2,2,facecolor='white',edgecolor='none'))
        draw(a,wheel(r,follower),rc,ink,1.15)
        draw(a,wheel(d,driver),fc,ink,1.15)
        for cx,n,c in [(l,driver,fc),(l+.144,follower,rc)]:
            line(cx,.221,cx+.015,.221,c,10)
            label(cx+.023,.221,n+'  '+format(s[n][0],'+.2f')+'°',11,ink,'bold',family=mono)
    label(.05,.142,f'Step {j}     /     G has turned 18°. The follower at each mesh moves only as far as the approaching tooth pushes it.',12,muted)
    finish('teeth','Plate 11 outlines as evened in model.json. Each window is 1.54 inches wide. Positive angles turn clockwise in the drawing.')

def fork():
    sheet(3,'The fork binds halfway through its turn',
          'The gap closes on arm e at 2.21° of lever travel. Insetting each edge of the arm by another half pixel lets it pass.')
    label(.05,.70,'Fork and arm near the tightest point',13,ink,'bold')
    n=fit[fit[:,1].argmin(),0]
    a=panel([.05,.247,.35,.397],(.515,-2.988,1.455,-2.348))
    tongue=metal('E_fork',1).buffer(-.5/152,join_style=2)
    # Use the closest recorded pose to the minimum of the slot measurement.
    j=min(poses,key=lambda p:abs(p['storeys'][0]['N'][0]-n) if p['stage']=='S turns' else 1e4)
    state=j['storeys'][0]
    draw(a,turn(metal('lever2',2),state['N'][0],'N'),slate)
    draw(a,turn(tongue,state['E'][0],'E'),wheat)
    label(.05,.204,'N   '+format(state['N'][0],'.2f')+'°',12,ink,'bold',family=mono)
    label(.194,.204,'e   '+format(state['E'][0],'.2f')+'°',12,gold,'bold',family=mono)
    label(.05,.146,'Blue jaws surround the narrowed arm.',11,muted)
    line(.426,.14,.426,.716)
    label(.465,.70,'Room for the arm to turn, in degrees',13,ink,'bold')
    a=fig.add_axes([.493,.268,.454,.373])
    a.set(xlim=(0,6.65),ylim=(-.49,1.25),xticks=np.arange(0,7),
          yticks=[-.4,0,.4,.8,1.2])
    a.grid(axis='y',color=grid,linewidth=.7)
    a.axhline(0,color=ink,lw=1)
    a.fill_between(fit[:,0],fit[:,1],0,where=fit[:,1]<0,color=peach,alpha=.55)
    for i,c in [(1,oxide),(2,teal)]:
        a.plot(fit[:,0],fit[:,i],color=c,lw=2.3)
        idx=fit[:,i].argmin()
        x,y=fit[idx,[0,i]]
        a.scatter(x,y,color=c,s=35,zorder=3)
        a.text(x-.18,y+.09,format(y,'+.3f')+'°',ha='right',color=c,fontsize=11,weight='bold',family=mono)
    a.set_xlabel('Lever N, degrees from the middle',labelpad=9,fontsize=11)
    for i,(name,col) in enumerate([('Original arm',oxide),('Further inset of .00329 in',teal)]):
        x=.49+.189*i
        line(x,.144,x+.022,.144,col,2.4)
        label(x+.03,.144,name,11,col,'bold')
    finish('fork','Both slot walls checked every .01° against arm e. Negative room means the jaws demand incompatible angles. The extra clearance is a modelling choice.')

def offset():
    sheet(4,'Both shifted pieces still reach',
          'The dark area is the part of each face still under the piece it lifts. Move it farther and the contact disappears.')
    line(.50,.13,.50,.72)
    data={}
    for i,(name,head,start,end,dx,control,box) in enumerate([
        ('pin','Pin moved .15 inch right',metal('W_wire'),metal('wire'),.15,.55,(1.64,-1.641,2.59,-.84)),
        ('finger','Finger moved .20 inch left',metal('W_finger'),
                  unary_union([metal('C_drum',k) for k in (1,2,3,4)]),-.2,-.36,(2.74,-1.783,3.69,-.982))]):
        l=.05+i*.475
        label(l,.70,head,14,ink,'bold')
        a=panel([l,.325,.425,.34],box)
        now=af.translate(start,xoff=dx)
        contact=now.intersection(end)
        draw(a,end,slate,muted,1)
        draw(a,now,wheat,gold,1.2)
        draw(a,contact,teal,teal,.8)
        draw(a,start,'none',ink,1.3,linestyle=(0,(3,3)))
        lo,hi=0.,abs(control)
        def area(x):
            return af.translate(start,xoff=np.sign(dx)*x).intersection(end).area
        assert area(hi)==0 and area(abs(dx))>0
        for _ in range(32):
            mid=(lo+hi)/2
            if area(mid):lo=mid
            else:hi=mid
        fraction=contact.area/start.area
        data[name]=dict(dx=dx,area=contact.area,fraction=fraction,clearAt=hi,control=control)
        label(l,.266,f'{fraction:.1%}   ·   {contact.area:.4f} in² of contact',15,teal,'bold')
        label(l,.206,f'Contact ends near {hi:.3f} inch of sideways travel.',11.5,muted)
        label(l,.151,('At .55 inch, only the tens wheel receives a turn.' if i==0 else
                      'At .36 inch, only the tens wheel misses its turn.'),11.5,muted)
    print(json.dumps(data))
    finish('reach','Dashed line, original position. Gold, shifted part. Blue, receiving face. Both views use the same scale, looking down the axes.')
timeline()
teeth()
fork()
offset()
