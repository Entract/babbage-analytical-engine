"""The files the page the site is drawn from. Run it after a change to the reading.
python -X utf8 page_data.py"""
import json, os, re, subprocess, numpy as np
from parts import thin
from trace11 import P as WAY
from heights import E as WHERE
OUT = 'site/inputs'; os.makedirs(OUT,exist_ok=True); R = '../codex/'
def save(name, o): s = json.dumps(o,separators=(',',':'),ensure_ascii=False); open(f'{OUT}/{name}','w',encoding='utf-8',newline='\n').write(s); print(name,len(s)//1024,'KB')
D = json.load(open('parts.json')); H = json.load(open('heights.json')); K = json.load(open(R+'reading-codex/parts.json',encoding='utf-8'))
# which followed outline belongs to which part, for showing the points set by hand
OWN = dict(E_fork=['E_fork','E_arm'],E_detent=['detent'],E_springs=['E_block','clip','clip_left','clip_right','screw_E'],W_body=['wire_body'],W_finger=['wire_finger'],W_lug=['wire_lug'],W_pad=['wire_foot'],lever2=['fork','lever2'],lever1=['lever1','spring1','slot','leaf_end'],cams=['cam1','cam2','cam3','key_cams'],F_finger=['finger_F'],F_cams=['cam_T','cam_B'],F_cams2=['cam_R','cam_L'],F_arms=['arm_wire','arm_wire2'],F_inner=['F_inner'],bridge=['bridge'],trip=['trip_lever'],box=['box','box_edge','box_step','box_side','box_rod','unknown_leaf'],C_drum=['C_flange','C_flange2','C_lug','C_wave'],C_shaft=['key_C1','key_C2'],F_shaft=['key_F'],L=['L_block','key_L'],P=['P_block','key_P','P_bar'])
r1 = lambda q: [[round(float(x),1),round(float(y),1)] for x,y in q]
for p in D['parts']: p['set'] = [[k,r1(v[0])] for o in OWN.get(p['id'],[]) for k,*v in WAY[o][2] if k != 'arc']
# the place of every tooth, for the numbers
from gears import full, PL
from places import AX, MID
G = json.load(open('gears-11.json')); near = lambda k: MID.get(k,AX[k])
def teeth(k, g, name='', at=None): x,y = near(k); return dict(name=name,x=round(x,1),y=round(y,1),r=G[g]['tip'],step=round(PL[k]['pitch'],2),at=[round(float(t),1) for t in (at or full(k))])
T = dict(F_gear=[teeth('F','F')],F_lock=[teeth('F_lock','F_lock')],S_big=[teeth('S_big','S_big')],S_long=[teeth('S_long','S_long')],G=[teeth('G','G')],C_teeth=[teeth('C','C_teeth',at=PL['C']['teeth'])],
    L=[teeth('L_left','L_teeth',at=[t for t in PL['L_left']['teeth'] if not 20 < t < 30])],P=[teeth('P_big','P_big','large wheel',full('P_big',29)),teeth('P_small','P_small','small wheel')])
for p in D['parts']: p['teeth'] = T.get(p['id'],[])
save('parts.json',D)
old = json.load(open('letters.json',encoding='utf-8')); save('letters.json',old['letters'])
# heights: where on Plate 13 each edge was read
OTHER = dict(plate_over='Framing plate',plate_under='Framing plate',C_ring='Narrow ring, not understood',E_collar='Collar on the sleeve',E_foot='Foot of the sleeve')
known = {k for p in D['parts'] for k in p.get('side',[])}; assert not [k for k in H['parts'] if k not in known and k not in OTHER],[k for k in H['parts'] if k not in known and k not in OTHER]
save('heights.json',dict(pixels_per_inch=H['pixels_per_inch'],cage=H['cage'],marks={k: dict(plate='plate-'+v['plate'],x=v['x'],y=v['y'],z=[v['z0'],v['z1']],measured=v['measured'],note=v['note'],**(dict(name=OTHER[k]) if k in OTHER else {})) for k,v in H['parts'].items()}))
# the second reading, only the pieces of line that lie on ink
S = []
for p in K['parts']:
    runs = []
    for o in p.get('outlines') or []:
        if o['plate'] != '11': continue
        q = [[x-.5,y-.5] for x,y in o['xy']]; n = len(q); bad = np.zeros(n,bool)
        for i,j in o.get('unreadable_edges') or []: bad[i:j] = True
        if not o.get('closed',True): bad[n-1] = True
        if not bad.any(): runs.append(thin(q+[q[0]],.25)); continue
        s = int(np.argmax(bad)); run = []
        for k in range(1,n+1):
            i = (s+k)%n
            if bad[i]:
                if run: runs.append(thin(run+[q[i]],.25)); run = []
            else: run.append(q[i])
        if run: runs.append(thin(run+[q[(s+n+1)%n]],.25))
    S.append(dict(id=p['id'],name=p['name'],confidence=p['confidence'],teeth=(p.get('teeth') or {}).get('count') or 0,runs=[r for r in runs if len(r) > 1]))
save('second.json',S)
# the side view, as the second reader traced it: every closed outline with the part it belongs to. An edge is solid (0), dashed (1), or not drawn there (2). The gaps between two dashes, and breaks of a few pixels, count with their neighbours
import side_parts
V,own = side_parts.load(); name = {p['id'] for p in D['parts']}
def edges(p, tol=.3):
    q = np.array(p['xy'],float)-.5; n = len(q); m = n if p.get('closed',True) else n-1; k = np.zeros(m,int)
    for i,j in p['dashed_edges']: k[i:j] = 1
    for i,j in p['unreadable_edges']: k[i:j] = 2
    cut = np.flatnonzero(k != np.roll(k,1)) if m == n else np.r_[0,1+np.flatnonzero(k[1:] != k[:-1])]
    if m == n and len(cut): q = np.roll(q,-cut[0],0); k = np.roll(k,-cut[0]); cut = cut-cut[0]
    if not len(cut): cut = np.array([0])
    r = [[int(a),int(b),int(k[a])] for a,b in zip(cut,np.r_[cut[1:],m])]; long = lambda a,b: float(np.hypot(*np.diff(q[np.arange(a,b+1)%n],axis=0).T).sum())
    for i,(a,b,t) in enumerate(r):
        if t == 2 and long(a,b) < 16 and len(r) > 1: near = [r[j%len(r)][2] for j in (i-1,i+1) if m == n or 0 <= j < len(r)]; near = [t for t in near if t != 2]; r[i][2] = max(near) if near else 2
    xy = []; runs = []
    for a,b,t in r:
        o = thin(q[np.arange(a,b+1)%n],tol); s = len(xy); xy += o[:-1]; e = len(xy)
        if runs and runs[-1][2] == t: runs[-1][1] = e
        else: runs.append([s,e,t])
    if m != n: xy.append(o[-1])
    return dict(xy=xy,runs=runs)
side = []
for p in V['parts']:
    o = own[p['id']]
    if o == side_parts.AIR: continue
    assert not o or o in name; side.append(dict(plate='plate-'+p['plate'],part=o,**(dict(cut=1) if p['hatch'] != 'plain' else {}),**edges(p)))
save('side.json',dict(outlines=side,lines=[dict(plate='plate-'+p['plate'],**edges(p)) for p in V['details']]))
# the numbers of the two checks, as the programs print them
c = subprocess.run(['python','-X','utf8','check.py'],capture_output=True,text=True,encoding='utf-8').stdout.strip().split('\n')[-1]; m = subprocess.run(['python','-X','utf8','compare.py'],capture_output=True,text=True,encoding='utf-8').stdout.split('\n')[0]
f = lambda pat,s: float(re.search(pat,s).group(1)); N = dict(points=int(f(r'full: (\d+) points',c)),on=f(r'points, ([\d.]+)% within',c),aside=f(r'moved aside: ([\d.]+)%',c),his_on_mine=f(r'ink: ([\d.]+)% within',m),mine_on_his=f(r'mine \d+ points on ink: ([\d.]+)%',m)); L=json.load(open('lifts.json')); G=json.load(open('wheels.json'))['F']; u=H['parts']['plate_under']; N.update(lifts=L['marks'],sizes=[['Thickness of a framing plate',round(u['z1']-u['z0'],2),round(L['plate_thick'],2),'½'],['Height of a storey',round(H['cage'],2),round(L['cage'],2),'3⅝'],['Width of a wheel with forty teeth',round(2*G['tip']/D['pixels_per_inch'],2),round(L['tips'],2),'4 at mid-tooth']],written=[[r['what'],r['written'].split()[-1],r['ours']] for r in json.load(open('written.json',encoding='utf-8'))['rows']],print=old['fit'],covered=json.load(open('covered.json')),side=len(V['parts']),lines=len(V['details']),heights=json.load(open('side-heights.json')),pushes=json.load(open('pushes.json'))); save('numbers.json',N); print(N)
# the carriage at work: the shapes, Codex's machine (his two files as they are, only with the ending .js, which every web server knows), where the sheet lies under it, and the results of my own tests
import shutil
from places import ST
MACHINE = '../../machines/carriage-1836/'; TO = '../../site/machine/'; os.makedirs(TO,exist_ok=True); C11 = json.load(open('circles-11.json'))['F_shaft']
shutil.copyfile('model.json',f'{OUT}/model.json')
for f in ('machine','contact'):
    t = open(f'{MACHINE}{f}.mjs',encoding='utf-8').read(); u = t.replace("'./contact.mjs'","'./contact.js'"); assert not re.search(r"from '[^']*\.mjs'",u); open(f'{TO}{f}.js','w',encoding='utf-8',newline='\n').write(u)
runs,touch,shapes,meet = (json.load(open(f'carriage-{n}.json',encoding='utf-8')) for n in ('runs','touch','shapes','meet')); moves = sum(sum(v.values()) for r in touch for v in r['why'].values())
as_said = [[r.get(k) for k in ('nought','first','read')] == r['predicted'] for r in shapes]; assert not any(r['without_cause'] for r in touch) and not any(r['wrong'] for r in runs) and as_said.count(False) == 1
PLAIN = {'nothing':'Nothing','t, r and pins set back by one digit, adding: it carries at eight':'Blocks and loose pins set back by one digit','arms t and loose pins one digit on: it borrows at one':'Slanted arms and loose pins set on by one digit','no arms t: nothing is borrowed':'No slanted arms','the same, taking away':'The storeys a twentieth of an inch further apart','both rows of lugs one digit on: nought becomes one':'The lugs inside the wheels set on by one digit','arms u too short to reach the lugs: the old number stays':'The arms inside too short to reach the lugs'}
def row(r):
    if 'lugs' in r['what']: return [PLAIN[r['what']],'back to nought',r['nought']+(', the old number' if 'old number' in r['what'] else '')]
    op = '+' if '+' in r['sum'] else '-'; x,y = map(int,r['sum'].split(op)); return [PLAIN[r['what']],f"{x} {'+' if op == '+' else chr(8722)} {y}",str(int(r['read']))]
by = {r['what']: r for r in shapes}; shown = [row(by[w]) for w in PLAIN]
count = lambda f: sum(r['sums'] for r in runs if f(r))
save('carry.json',dict(changed=shown,sheet=dict(x=C11['cx'],y=C11['cy'],wide=1+ST,high=1-ST,w=D['width'],h=D['height'],ppi=D['pixels_per_inch']),group={p['id']: p['group'] for p in D['parts']},tests=dict(pairs=count(lambda r: r['storeys'] == 3),long=count(lambda r: r['storeys'] == 40),moves=moves,sums=len(touch),shapes=len(shapes),as_predicted=as_said.count(True),positions=sum(r['positions'] for r in meet))))
