"""Plot measured readings from the two rows of figures, in the mill's colours."""
from pathlib import Path
import json
from matplotlib import pyplot as plt
from matplotlib.patches import Rectangle, FancyArrowPatch

here=Path(__file__).resolve().parent
out=here.parents[2]/'machines/pictures'
runs=json.loads((here/'examples.json').read_text(encoding='utf8'))
steps=[s for s in runs['examples']['100/33']['events'] if not s['place']]
before,after,restored,result=steps[-4:]
failed=runs['missed']['events'][-1]
assert [before['action'],after['action'],restored['action']]==['-','change','+']
paper='#f7f2e7'
ink='#202e36'
brass='#a86b24'
teal='#186a68'
faint='#706e63'
red='#ad4434'
rule='#cdc2ad'
serif='DejaVu Serif'
mono='DejaVu Sans Mono'
f=plt.figure(figsize=(12,7.2),facecolor=paper)
ax=f.add_axes([0,0,1,1],xlim=(0,120),ylim=(72,0))
ax.axis('off')
def label(x,y,s,size=11,c=ink,bold=False,family='DejaVu Sans',align='left'):
    ax.text(x,y,s,ha=align,va='center',family=family,color=c,fontsize=size,
            weight='bold' if bold else 'normal',linespacing=1.48)
def line(a,b,c=rule,w=.8):
    ax.plot([a[0],b[0]],[a[1],b[1]],color=c,lw=w)
label(5,5,'THE ANALYTICAL ENGINE    /    A DIVISION TRIAL',10,teal,True)
label(115,5,'100 ÷ 33',14,teal,True,serif,'right')
line((5,7.7),(115,7.7))
label(4.7,13.1,'Why the mill has to pause',28,ink,False,serif)
label(5,18.3,'The first trial, 330, was too large. Now the mill takes away 33 until the last wire rises.',13)
line((5,22),(115,22))
line((43,24.5),(43,60))
label(5,26.8,'01    TAKE AWAY',10,teal,True)
for j,s in enumerate(steps[:5]):
    y=32.4+5.25*j
    label(5,y,'Start' if not j else '− 33',12,faint)
    label(16,y,' '.join(s['carriage']),17,red if j==4 else ink,False,mono)
    if j<4:line((5,y+2.6),(37.9,y+2.6))
    else:
        ax.add_patch(FancyArrowPatch((35,y+1.6),(35,y-1.6),arrowstyle='-|>',mutation_scale=12,lw=1.6,color=red))
label(5,59,f"Wire rises {before['height']:.3f} inch on trial four.",10.5,red)
label(48,26.8,'02    CHANGE THE READING ROW',10,teal,True)
for x,s,selected,title in [(48,before,'minus','Before the pause'),(86,after,'plus','After the pause')]:
    label(x,32.2,title,15,ink,False,serif)
    for i,(side,desc) in enumerate([('minus','−'),('plus','+')]):
        y=37.8+i*5.2
        label(x,y,desc,17,teal if selected==side else faint,True)
        for j,d in enumerate(s[side]):
            u=x+6.6+j*4.85
            ax.add_patch(Rectangle((u-2.21,y-2.4),4.42,4.8,facecolor=teal if selected==side else '#ebe4d6',edgecolor='none'))
            label(u,y,d,16,paper if selected==side else faint,selected==side,mono,'center')
ax.add_patch(FancyArrowPatch((77.5,38),(85.1,43),arrowstyle='-|>',mutation_scale=13,lw=1.5,color=brass))
label(48,49.5,'Spare wheels hold 99968 as the carriage resets for addition.',11)
label(48,55.3,'03    ADD 33 BACK ONCE',10,teal,True)
label(48,59.7,'With the pause',11)
label(66,59.7,restored['carriage'],15,teal,True,mono)
label(82,59.7,'Without it',11)
label(97,59.7,failed['carriage'],15,red,True,mono)
line((5,63.5),(115,63.5))
label(5,67.5,f"Here 99968 stands for −32. Three subtractions count. The remainder is {int(result['carriage'])}.",15,ink,False,serif)
f.savefig(out/'division.png',dpi=138)
plt.close(f)
