"""Does sweep.py notice faults? Shapes and heights are changed on purpose; every kind of contact that the unchanged machine doesn't have counts.
python -X utf8 sweep_control.py  ->  sweep-control.json"""
import json
import sweep, copy
from shapely import affinity as af
from concurrent.futures import ProcessPoolExecutor as Pool
def change(part,k,dz=(0,0),move=(0,0)):
    for q in Q:
        if q['part']==part and (k is None or q['k']==k): q['z']=[q['z'][0]+dz[0],q['z'][1]+dz[1]]; q['g']=af.translate(q['g'],*move)
Q=sweep.Q; J=[j for i,j in enumerate(sweep.poses()) if i%3==0]
CASES={'nothing changed':[],'fixed pin 0.15 inch longer':[('W_wire',0,(0,.15))],'loose pins 0.15 longer at the foot':[('wire',None,(-.15,0))],'arm c of the lever 0.1 higher':[('lever2',1,(.1,.1))],'flat piece of the lever 0.1 higher':[('lever2',0,(.1,.1))],'sector 0.1 higher':[('C_teeth',None,(.1,.1))],'collars of the warnings 0.15 higher':[('E_detent',None,(.15,.15))],'warnings moved aside by 0.2 inch':[('E_fork',None,(0,0),(.2,0))],'lower lug 0.2 higher':[('W_lug',None,(.2,.2))],'fixed pin moved aside by 0.15 inch':[('W_wire',0,(0,0),(.15,0))],'sector moved aside by 0.12 inch':[('C_teeth',None,(0,0),(.06,-.1))],'arms of the loose pins 0.15 lower':[('F_arms',None,(-.15,0))],'finger moved aside by 0.2 inch':[('W_finger',0,(0,0),(-.2,0))],'wheel in between 0.57 higher at rest':[('G',None,(.57,.57))],'lifting plate 0.1 higher':[('bridge',None,(.1,.1))]}
def case(n):
    global Q
    keep=[dict(q) for q in Q]
    for c in CASES[n]: change(*c)
    hits={}
    for j in J:
        for h in sweep.run(j)[2]:
            hits.setdefault((j[0],h[0],h[1],h[2]),[]).append(h[3])
    for q,k in zip(Q,keep): q.update(k)
    return n,hits
if __name__=='__main__':
    with Pool(4) as p: R=dict(p.map(case,CASES))
    base=R.pop('nothing changed'); out={}
    for n,h in R.items():
        new={k:v for k,v in h.items() if k not in base}; top=sorted(((len(v),max(v),*k) for k,v in new.items()),reverse=True); out[n]=dict(new=len(new),first=top[:2]); print(n,':',len(new),'new kinds of contact',top[:2])
    json.dump(out,open('sweep-control.json','w'),indent=1); print('noticed',sum(v['new'] > 0 for v in out.values()),'of',len(out))
