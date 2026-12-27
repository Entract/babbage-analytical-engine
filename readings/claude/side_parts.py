"""Which of our parts is it? The second reader (Codex) traced Plate 13 as 277 closed outlines (../codex/reading-codex/parts-13.json). This says for each of them to which part of parts.py it belongs.
python -X utf8 side_parts.py  ->  a list of what each part has on the side view, and two checks"""
import json
from collections import defaultdict
SRC = '../codex/reading-codex/parts-13.json'
AIR = 'air'   # the reader calls it an upper bridge. It is the gap between the finger and the fixed pin: the rod in it is drawn in full lines, and the pin and the finger end on the plate below
# by the last piece of the reader's own name, axis by axis. None: metal whose owner is not known
S = dict(spindle='S_shaft',large='S_big',long='S_long')
G = dict(shaft='C_shaft',face='C_shaft',key='C_shaft',keyhead='C_shaft',cap='C_collar',bushL='C_collar',bushR='C_collar',bevel='C_teeth',land='C_teeth',end='C_teeth',web='C_teeth',shoulder='C_teeth',tube='C_drum',lug='C_drum',ring='C_drum',skirt='C_drum',foot='C_drum',seat='C_drum',filletL='C_drum',filletR='C_drum')
W = dict(guide='W_rod',end='W_rod',lower='W_body',crook='W_finger',left='W_finger',throughL='W_finger',block=AIR,n='W_body',upper='W_body',ledge='W_lug')
W_A,W_B = dict(stem='W_body'),dict(stem='W_wire',strip='W_wire',right='W_wire',through='W_wire',throughR='W_wire',head='W_wire')   # on 13b the fixed pin stands exactly in front of the rod
U = {'neck':'W_wire','upper-pin':'W_wire','crown':'W_wire','next-head':'W_wire','pad':'W_pad','padL':'W_pad','padR':'W_pad','slug':'wire'}
D = {'shaft':'F_shaft','shaft-end':'F_shaft','key':'F_shaft','key-top':'F_shaft','lock':'F_lock','point':'F_lock','root':'F_body','spacer':'F_body','band':'F_body','hub':'F_body','mould':'F_body','boss':'F_body','lower':'F_body','cove':'F_body','foot':'F_body','tooth':'F_gear','gear':'F_gear','bevel':'F_gear','bevel-land':'F_gear','projection':'F_cams2','lip':'F_cams2','tab2':'F_cams','arm':'F_arms','ear':'F_arms','inside':'F_inner','top-dog':'F_inner','low-dog':'F_inner','tube':'F_finger','tube2':'F_finger','tube3':'F_finger','stem':'F_finger','web':'F_finger','sleeve-end':'F_bush','bush':'F_bush','spigot':'F_bush','clear':None}
E = dict(Etop='E_shaft',Ebottom='E_shaft',E='E_shaft',left='E_fork',right='E_fork',tube='E_fork',fork='E_fork',cheek='E_fork',bar='E_springs',block='E_springs',eye='E_springs',shoulder='E_detent',collar='E_detent',band='E_detent',step='E_detent',shoeL='E_detent',shoeR='E_detent',pin='E_detent')
P = dict(end='wire',centre='wire',cheek='F_arms',W='W_rod',boss='W_body',link='W_body',toe='W_finger',n='W_body',tab='W_lug',shaft='E_shaft',tube='E_fork',band='E_detent',edge='E_detent',fork='E_fork',arm='E_springs',stop='E_fork',pin='E_detent')
def owner(p):
    """our part for one of the 277 outlines; '' for the framing plates"""
    sheet,_,k = p['id'].partition('-'); axis = p['axis']; q = k.rstrip('0123456789') if axis in 'WE' else k
    if axis == '-': return ''
    if sheet == 'p0': return P[k]
    if axis == 'S': return S[k.split('-')[0]]
    if axis == 'G': return G[k.split('-')[0]]
    if axis == 'W': t = {**W,**(W_B if sheet[0] == 'c' else W_A)}; return t[q.split('-')[0]]
    if axis == 'U': return U[k] if k in U else U[k.split('-')[0]]
    if axis == 'E': q = q[2:] if q.startswith('E-') else q; return E[q.split('-')[0]]
    k = k[2:] if k.startswith('D-') else k
    if k == 'rim': return 'F_gear' if p['part11'] == 'main' else 'F_body'
    if k == 'tab': return 'F_cams2' if p['letter'] == 'r' else 'F_cams'
    return D[k]
def load(): d = json.load(open(SRC,encoding='utf-8')); return d,{p['id']: owner(p) for p in d['parts']}
if __name__ == '__main__':
    d,own = load(); parts = {p['id']: p for p in json.load(open('parts.json',encoding='utf-8'))['parts']}; of = defaultdict(list); [of[o].append(i) for i,o in own.items()]
    assert not [o for o in of if o and o != AIR and o not in parts]; print(len(own),'outlines,',len(of['']),'of them framing plates,',len(of[None]),'without an owner,',len(of[AIR]),'not metal')
    for o in parts: print(f"{o:10} {len(of.get(o,[])):3d}  {' '.join(of.get(o,[]))}")
    # does the reader's height for each outline lie within the heights we have for the part? (his scale is 1 percent smaller, and storeys repeat every 3.68 inches)
    H = json.load(open('heights.json')); cage = H['cage']; odd = []
    for p in d['parts']:
        o = own[p['id']]
        if not o or o == AIR or not p.get('height_in') or None in p['height_in']: continue
        a,b = (v*215.145/213 for v in p['height_in']); z = [s['z'] for s in parts[o]['solids']]; lo,hi = min(v[0] for v in z),max(v[1] for v in z)
        if hi-lo > 4: continue
        fit = min(max(lo-(a-n*cage),(b-n*cage)-hi,0) for n in (-1,0,1,2)); 
        if fit > .06: odd.append((p['id'],o,round(a,2),round(b,2),[round(lo,2),round(hi,2)]))
    print('outside our heights by more than .06 inch:',*odd,sep='\n  ')
