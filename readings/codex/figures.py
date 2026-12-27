"""Plot measured contact-engine coordinates. Run with python figures.py."""
from pathlib import Path
import subprocess, json, math
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.patches import Rectangle

out = Path(__file__).resolve().parents[2] / 'machines' / 'pictures'
code = """
import {make, read} from './machine.mjs'
import {run} from './contact.mjs'
let rows=[]
for (const damage of ['', 'slug']) {
  const job=make(99999,1,{damage}), trace=[]
  const {q}=run(job,{strict:true,sample:(q,name,t)=>trace.push({name,t,...q})})
  rows.push({trace,answer:read(q,6),shapes:job.shapes})
}
console.log(JSON.stringify(rows))
"""
rows = json.loads(subprocess.check_output(['node','--input-type=module','-e',code],cwd=out.parent/'web'))
ink, gold, sea, red, paper = '#152e37','#ac6826','#137472','#b34131','#f8f6ef'
plt.rcParams.update({'text.color':ink,'font.family':'DejaVu Sans'})
def sheet(no,title,sub):
    fig=plt.figure(figsize=(12,7),facecolor=paper)
    fig.text(.055,.923,'ANALYTICAL ENGINE     /     CARRIAGE TRIAL                                          PLATE  '+no,weight='bold',color=sea,fontsize=11)
    fig.text(.055,.824,title,font='DejaVu Serif',fontsize=27)
    fig.text(.055,.766,sub,fontsize=12)
    fig.text(.055,.04,'Our own shapes, after Allan Bromley’s explanation. Not measured on Babbage’s drawings.',fontsize=10,color=ink)
    return fig
f=sheet('I','One blow, five sectors lifted','99 999 + 1     /     The left-hand column of each pair shows the lift. The right shows the wheel stroke.')
for j,row in enumerate(rows):
    x=.06+j*.475
    f.text(x,.655,['Complete mechanism','Hundreds slug removed'][j],color=[sea,red][j],weight='bold',fontsize=15)
    f.text(x,.605,['Sectors rise through the full stack.','Only the first two sectors rise.'][j],fontsize=11)
    ax=f.add_axes([x,.197,.405,.36],xlim=(0,1),ylim=(-.5,5.5));ax.set_axis_off()
    frame=next(v for v in row['trace'] if v['name']=='Catch sectors')
    end=next(v for v in row['trace'] if v['name']=='Withdraw shelves')
    for i,name in enumerate(['Units','Tens','Hundreds','Thousands','Ten thousands','Overflow']):
        ax.text(0,i,name,va='center',fontsize=10)
        for k,v,unit,clr in [(0,frame['c'+str(i)],10,sea),(1,(end['F'+str(i)]-frame['F'+str(i)])*180/math.pi,36,gold)]:
            xp=.32+.35*k
            ax.add_patch(Rectangle((xp,i-.24),.32,.48,color='#e6e2d8'))
            ax.add_patch(Rectangle((xp,i-.24),.32*v/unit,.48,color=clr))
            ax.text(xp+.16,i,('%g'%round(v,1))+(' mm' if not k else '°'),ha='center',va='center',color='white' if v>1 else ink,fontsize=10,weight='bold')
    f.text(x,.122,'Final reading     '+row['answer'],fontsize=16,family='monospace',weight='bold')
f.savefig(out/'five-sectors.png',dpi=138)
f=sheet('II','The fingers are down before the teeth move','99 999 + 1     /     Heights and angles sampled directly from the turn. All five sector traces coincide.')
trace=rows[0]['trace']
for j,(key,label,col,cap) in enumerate([('E','Axis E',ink,10),('s2','Hundreds slug',gold,10),('c2','Hundreds sector',sea,10),('F2','Hundreds wheel',red,36)]):
    ax=f.add_axes([.25,.586-j*.144,.69,.096],xlim=(65,225),ylim=(-1,cap*1.1))
    ax.set_axis_off()
    ax.text(-.28,.5,label,transform=ax.transAxes,fontsize=11,va='center',weight='bold')
    ax.text(1.015,.82,'36°' if j==3 else '10 mm',transform=ax.transAxes,fontsize=10,color=col)
    for k,v in enumerate(['Lift E','Catch sectors','Lower E','Turn C','Lock result']):
        times=[r['t'] for r in trace if r['name'].startswith(v)]
        a,b=min(times)-1,max(times)
        ax.axvspan(a,b,color=['#e6e1d3','#eeece5'][k%2])
        if j==0: ax.text((a+b)/2,cap*1.32,['Lift','Hold','Lower','Turn','Lock'][k],fontsize=10,ha='center')
    ax.plot([r['t'] for r in trace],[(r[key]-trace[0][key])*180/math.pi if j==3 else r[key] for r in trace],lw=3,color=col)
f.text(.25,.095,'Steps of the contact solver  →     Spacing shows steps, not elapsed time.',fontsize=10)
f.savefig(out/'stroke.png',dpi=138)
