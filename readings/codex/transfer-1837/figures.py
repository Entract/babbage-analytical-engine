"""Measurement figures. No reproduction of modern source pages."""
import json
from pathlib import Path
import numpy as np
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.patches import Circle, Rectangle, Arc
d=Path(__file__).resolve().parent
out=d.parents[2]/'machines/pictures'
m=json.loads((out.parent/'transfer-1837/model.json').read_text())
b=json.loads((d/'bench.json').read_text())
joint=json.loads((d/'joint.json').read_text())
standing=json.loads((d.parents[1]/'claude/model.json').read_text())
paper='#faf8f1'
ink='#162f40'
teal='#007568'
blue='#2a668c'
russet='#a03c22'
line='#b9c9c4'
grey='#516570'
gold='#ba8735'
plt.rcParams.update({'font.family':'DejaVu Sans','font.size':10,'text.color':ink,'axes.facecolor':paper,'figure.facecolor':paper})
def title(main,sub,tag):
    f=plt.figure(figsize=(13,7.65),dpi=140)
    f.text(.045,.938,tag,color=teal,weight='bold',size=10)
    f.text(.045,.866,main,weight='bold',size=23)
    f.text(.045,.816,sub,size=12,color=grey)
    f.add_artist(plt.Line2D([.045,.955],[.775,.775],transform=f.transFigure,lw=.85,color=line))
    return f
def panel(f,box):
    a=f.add_axes(box)
    a.set_aspect('equal')
    a.axis('off')
    return a
def done(f,name):
    f.savefig(out/('transfer1837-'+name+'.png'))
    plt.close(f)
def wheel(a,k,col,hole=True):
    row=m['rows'][k]
    x,y=m['axes'][k[0]]
    p=row['profile']
    face=np.array([(r,l) for r,l,h in p]+[(r,h) for r,l,h in p[::-1]])
    n=row['count']
    theta=np.deg2rad(row['phase']+np.arange(n)[:,None]*360/n+face[:,1])
    a.fill(x+(face[:,0]*np.cos(theta)).ravel(),y+(face[:,0]*np.sin(theta)).ravel(),facecolor=col+'22',edgecolor=col,lw=.95)
    if hole:a.add_patch(Circle((x,y),row['pitch'],ec=col,lw=.55,linestyle=(0,(3,4)),fc='none'))
def ring(a,xy,r,col,fill=paper):
    a.add_patch(Circle(xy,r,ec=col,fc=fill,lw=1))
f=title('How the number moves up one place','A clockwise turn of the giving wheel passes through five meshes. Raising S selects the next L above.','01   /   THE TRANSFER     •     PLATES 1, 8, 9 AND 10')
a=panel(f,[.043,.125,.424,.62])
a.set_xlim(-4.05,4.05);a.set_ylim(6.10,-2.25)
for k,q in [('A',ink),('G',teal),('J',blue),('L-fine',blue),('S-fine',teal),('L-broad',blue),('S-broad',teal)]:
    wheel(a,k,q)
for k in 'GJLS':
    x,y=m['axes'][k]
    ring(a,(x,y),.51 if k in 'LS' else .42,blue if k in 'JL' else teal)
    a.text(x,y,k,ha='center',va='center',size=13,weight='bold')
for x,y in [m['axes']['b1'],m['axes']['b2']]:ring(a,(x,y),m['radii']['post'],grey)
phi=np.deg2rad(m['inner']['park'])
rot=np.array([[np.cos(phi),np.sin(phi)],[-np.sin(phi),np.cos(phi)]])
for path in [np.array(m['inner']['arms'])@rot,*m['inner']['lugs']]:
    a.fill(*np.array(path).T,fc=gold+'66',ec=gold,lw=1)
ring(a,(0,0),.74,ink)
a.text(0,0,'A',ha='center',va='center',size=16,weight='bold')
p=m['L']['pegs']
for t in np.deg2rad(p['phase']+np.arange(14)*360/14):
    x,y=m['axes']['L']+p['orbit']*np.array([np.cos(t),np.sin(t)])
    ring(a,(x,y),p['throat'],blue)
f.text(.047,.075,'Plan projection',weight='bold',size=11)
f.text(.047,.043,'G gives through S. J receives through L at a different height.',size=9.7,color=grey)
f.text(.528,.714,'Which broad teeth meet?',size=14,weight='bold')
H=m['storey']
for j,(lab,lift) in enumerate([('At rest',0),('Half lift',.235),('Full lift',.47)]):
    a=f.add_axes([.528+.148*j,.395,.13,.245])
    a.set_xlim(0,1.8);a.set_ylim(2.93,3.98);a.axis('off')
    for z,col,x,t in [(m['L']['head'],blue,.04,'L'),(np.array(m['L']['foot'])+H,blue,.04,'L + 1'),(np.array(m['S']['head'])+lift,teal,.88,'S')]:
        a.add_patch(Rectangle((x,z[0]),.80,z[1]-z[0],fc=col,ec=col))
        a.text(x+.4,np.mean(z),t,color='white',ha='center',va='center',weight='bold')
    a.text(.86,3.943,lab,ha='center',va='bottom',size=10,weight='bold',color=russet if j==1 else ink)
    a.text(.86,2.978,('+' if lift else '')+('%g'%lift)+' in',ha='center',va='top',color=grey,size=10)
f.text(.528,.336,'For %.3f inch of lift, S spans both levels.'%b['coarse']['overlap'],size=12,color=russet,weight='bold')
f.text(.528,.26,'Why the pegs matter',size=14,weight='bold')
f.text(.528,.20,'Square ends admit about 0.03° of error on L.',size=11)
f.text(.528,.15,'With the points raised, all 1,281 offsets from 0° to 12.8° passed.',size=10.4)
f.text(.528,.087,'This test assumes a stationary peg shaft and free wheels.',size=9.8,color=grey)
f.text(.528,.052,'The extra L foot above the top register is retained.',size=9.8,color=grey)
done(f,'lift')

f=title('Which side of the carriage is open?','The proposed axis lies on a circle around S. The 1840 layout uses a different route through L.','02   /   THE UNBUILT CONNECTION     •     PLATES 11–13 AND PLAN 25')
a=panel(f,[.025,.194,.51,.479])
for name,body in standing['bodies'].items():
    for q in body['solids']:
        col=teal if name=='S' else russet if name=='Slift' else grey if name=='count' else blue
        a.fill(*np.array(q['outline']).T,fc=col+'18',ec=col+'aa',lw=.53)
x,y=standing['axes']['S']
a.add_patch(Circle((x,y),3.75,fc='none',ec=russet,ls=':',lw=1.6))
lo,hi=joint['compass']['free'][0]
a.add_patch(Arc((x,y),7.5,7.5,theta1=lo,theta2=hi,lw=4,ec=teal))
a.plot([x,x+3.75],[y,y],color=ink,lw=1,ls='--')
a.scatter([x+3.75],[y],s=40,color=teal)
a.text(x+3.16,y-.47,'L ?',weight='bold',ha='right',size=11)
for lab,pt in [('D',(0,0)),('P',standing['axes']['P']),('S',(x,y)),('Count',(-4.8,.2))]:
    a.text(*pt,lab,size=10,ha='center',va='center',weight='bold',bbox=dict(facecolor=paper,edgecolor='none',pad=1.8))
a.set_xlim(-7,10.8);a.set_ylim(5.34,-5.95)
f.text(.045,.705,'1836   /   Compass radius 3.750 in',size=12,weight='bold')
f.text(.045,.172,'Green arc    −42.7° to +74.1° from the right, clockwise',color=teal,weight='bold')
f.text(.045,.117,'The standing outlines clear this arc. Frame openings remain unknown.',size=9.4,color=grey)
f.text(.045,.066,'At the nominal spacing the tip of L reaches 0.0046 in inside S’s root.',color=russet,size=10,weight='bold')
f.text(.564,.705,'1840   /   The three carriages',size=12,weight='bold')
for j,(name,lab) in enumerate([('southwest','Lower left'),('northwest','Upper left'),('northeast','Upper right')]):
    g=joint[name]['circles']
    # Preserve the measured layout and orientation with one scale.
    a=panel(f,[.551+j*.142,.282,.137,.345])
    cx,cy=g['L']['centre']
    for k,item in g.items():
        if k in ['A2','G1','J1']:continue
        X,Y=np.array(item['centre'])-[cx,cy]
        col=teal if k in ('i','i1','L','l') else ink if k in ('F','I','A') else blue
        ring(a,(X,Y),item['D']/2,col,'none')
        if k not in ('l','s'):a.text(X,Y,{'i':'I','i1':'I₁'}.get(k,k),ha='center',va='center',color=col,size=8,weight='bold')
    midX,midY=[(-.9,-4),(0,-2.5),(1.6,.6)][j]
    a.set_xlim(midX-10.9,midX+10.9)
    a.set_ylim(midY+11.5,midY-11.5)
    f.text(.619+j*.142,.625,lab,size=9.8,ha='center',weight='bold')
    f.text(.619+j*.142,.274,'L–S   %.2f in'%joint[name]['spacing']['L-S'][0],size=9.5,ha='center')
f.text(.564,.172,'Both small pinions meet the outer circle of L.',weight='bold',color=teal)
f.text(.564,.117,'Circles fitted to the red ink and scaled with the three-foot rule.',size=9.5,color=grey)
f.text(.564,.066,'The plan gives centres and diameters. It omits the teeth.',size=9.5,color=grey)
done(f,'joint')
