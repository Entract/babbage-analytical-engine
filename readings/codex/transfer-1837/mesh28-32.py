"""Independent flank check on closed polygonal wheels and the centre sweep figure."""
from pathlib import Path
import json
import numpy as np
from shapely.geometry import Polygon
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.ticker import FormatStrFormatter
folder=Path(__file__).resolve().parent
result=json.loads((folder/'mesh28-32.json').read_text())
d=result['lift']['d']
def wheel(n):
    v=np.array(result['source'][('L' if n==28 else 'S')+'vertices'])
    return (np.exp(2j*np.pi*np.arange(n)/n)[:,None]*(v[:,0]+1j*v[:,1])).ravel()
w={n:wheel(n) for n in (28,32)}
def gear(n,u,other=False):
    a=w[n]*np.exp(2j*np.pi*u/n)
    if other:a=d-a
    return Polygon(np.stack([a.real,a.imag],axis=1))
for n,sign,u,v in result['probes']:
    a=gear(n,u)
    # The follower approaches the loaded flank from the middle.
    assert not a.intersects(gear(60-n,v-sign*.000005,True))
    assert a.intersects(gear(60-n,v+sign*.000005,True))
print('Inside and outside polygon checks:',len(result['probes']))
assert len(result['probes'])==896
ink,teal,coral,gold='#192e41','#006e70','#b44330','#985419'
paper='#faf8f2'
fig=plt.figure(figsize=(14,7.6),facecolor=paper)
fig.text(.065,.918,'Can a tooth on L drive the next one on S?',fontsize=25,fontweight='bold',color=ink)
fig.text(.066,.855,'Plate 8  /  L, 28 teeth      +      Plate 11  /  S, 32 teeth                 Measured profiles before trimming',fontsize=14,color=ink)
def chart(box,xlim,ylim,title):
    ax=fig.add_axes(box,facecolor=paper,xlim=xlim,ylim=ylim)
    ax.set_title(title,loc='left',pad=17,fontsize=15,fontweight='bold',color=ink)
    ax.grid(axis='y',color='#b7beba',alpha=.5)
    for k,v in ax.spines.items():v.set_visible(k in ('bottom','left'));v.set_color('#8494a2')
    ax.tick_params(labelsize=11,colors=ink)
    ax.set_xlabel('Centre distance in inches',fontsize=12,color=ink,labelpad=10)
    ax.yaxis.set_major_formatter(FormatStrFormatter('%.1f°'))
    return ax
a=chart([.068,.26,.427,.483],(3.70,3.862),(-.7,.74),'Where the teeth bind')
b=chart([.577,.26,.378,.483],(3.832,3.974),(0,4.55),'Where the next tooth stops taking over')
a.set_xticks(np.arange(3.70,3.861,.02))
a.axvspan(3.70,result['bottom'],color='#f4ded1')
a.axvspan(result['bottom'],3.835878,color='#f4ede0')
a.axhline(0,c=ink,lw=.9)
a.text(3.706,.49,'Tip meets root',fontsize=12,color=coral)
for x,z,name in [(3.75,-.38,'3.7500\nNominal'),(3.8106,.34,'3.8106\nScaled')]:
    a.axvline(x,c=coral,ls='--',lw=1)
    a.text(x-.002,z,name,ha='right',va='center',color=coral,fontsize=11)
rows=[q for q in result['rows'] if q['state'] in ('bind','drive')]
x=np.array([q['d'] for q in rows])
def series(k):return np.array([q['byL'][k] for q in rows])
def wave(dir):return np.array([q['byL'][dir]['wave'] for q in rows])
for ax in [a,b]:
    ax.fill_between(x,series('gap'),series('large'),color='#90cac1',alpha=.44)
    ax.plot(x,series('mean'),color=teal,lw=2.2)
    for k,ls in [('plus','-'),('minus','--')]:
        ax.plot(x[x>3.83588],wave(k)[x>3.83588],ls=ls,c=gold,lw=1.6)
a.annotate('First turn\n3.8359',(3.83588,0),(3.819,-.38),arrowprops=dict(arrowstyle='->',color=ink),fontsize=12,color=ink)
a.text(3.706,-.58,'Negative means\ninterference',color=ink,fontsize=11)
b.axvspan(3.96295,3.974,color='#f4ded1')
b.axvline(3.96295,c=coral,ls='--',lw=1)
b.text(3.957,4.18,'Loss near 3.963',color=coral,ha='right',fontsize=12)
b.text(3.84,3.68,'S driven by L',fontweight='bold',fontsize=12,color=ink)
b.text(3.84,3.28,'Play from flank to flank',fontsize=12,color=teal)
b.text(3.84,2.95,'Band shows the range',fontsize=11,color=teal)
b.text(3.84,2.63,'Line shows the mean',fontsize=11,color=teal)
b.annotate('Swing in angular error\nfor each direction',(3.938,.39),(3.936,1.09),fontsize=11,ha='center',color=gold,arrowprops=dict(arrowstyle='->',color=gold))
b.set_xticks(np.arange(3.84,3.972,.03))
fig.text(.067,.093,'At 3.838 inches the mean play of S is 0.087°.  Turning L by just 0.017° from the middle can block entry.',fontsize=14,color=ink,fontweight='bold')
fig.text(.067,.047,'The distances are trials on the readings. Neither print specifies this pair. One digit advances two teeth.',fontsize=12,color=ink)
fig.savefig(folder.parents[2]/'machines/pictures/mesh28-32.png',dpi=123)
