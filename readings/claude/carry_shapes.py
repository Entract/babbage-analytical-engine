"""Does the machine really work by its shapes? I change the shapes in a copy of model.json and give them to Codex's program, without a word to the program itself.
Every line has my prediction, written before the first run.
python -X utf8 carry_shapes.py  ->  carry-shapes.json"""
import copy, json, os, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor as Pool
from shapely.geometry import Point, Polygon
from shapely import affinity as af
M = json.load(open('model.json')); AX = M['axes']; FOOT = 1.05      # inches from the axis of the sector to the foot of its teeth
def pieces(m, part, ks=None): return [s for b in m['bodies'].values() for s in b['solids'] if s['part'] == part and (ks is None or s['k'] in ks)]
def shape(s, f):
    g = f(Polygon(s['outline'],s['holes'])); assert g.geom_type == 'Polygon' and not g.is_empty, s['part']
    turned = Polygon(s['outline']).exterior.is_ccw != g.exterior.is_ccw; p = [list(q) for q in g.exterior.coords[:-1]]; s['outline'] = p[::-1] if turned else p; s['holes'] = [[list(q) for q in h.coords[:-1]] for h in g.interiors]
def back(m, part, a=-18.):
    for s in pieces(m,part): shape(s,lambda g: af.rotate(g,a,origin=AX['D']))
def blocks_and_pins(m): back(m,'F_cams2'); back(m,'wire')
def blocks(m): back(m,'F_cams2')
def pins(m): back(m,'wire')
def shorter(by):
    def f(m):
        for s in pieces(m,'wire'): s['z'][1] -= by
    return f
def no_teeth(m):                                           # everything outside the foot of the teeth cut off
    for s in pieces(m,'C_teeth',[0]): shape(s,lambda g: g.intersection(Point(*AX['G']).buffer(FOOT,64)))
def lug_away(m):
    for s in pieces(m,'W_body',[0]): shape(s,lambda g: af.translate(g,0,2.))
def arm_short(m):
    for s in pieces(m,'lever2',[1]):
        g = Polygon(s['outline']); r = max(Point(AX['N']).distance(Point(p)) for p in s['outline']); shape(s,lambda g: g.intersection(Point(AX['N']).buffer(r-.5,64)))
def storeys_apart(m): m['storey'] += .05
def one_digit_more(m): m['digit']['G'] *= 2
#        what is changed in the shapes                                       how        sum            my prediction
CASES = [('nothing',                                                         None,      '099999+1',    '100000'),
         ('nothing',                                                         None,      '088888+1',    '088889'),
         ('blocks and loose pins set back by one digit: it carries at eight',blocks_and_pins,'088888+1','199999'),
         ('the same, and nine is an ordinary digit now',                     blocks_and_pins,'099999+1','099990'),
         ('only the blocks set back',                                        blocks,    '088888+1',    '088899'),
         ('only the blocks set back, nines above',                           blocks,    '099998+1',    '100009'),
         ('only the loose pins set back: the eights pass the carry on',      pins,      '088889+1',    '199990'),
         ('only the loose pins set back: the nines no longer do',            pins,      '099999+1',    '099900'),
         ('loose pins .05 inch too short: loses a little at each storey',    shorter(.05),'099999+1',  '099000'),
         ('loose pins .3 inch too short',                                    shorter(.3),'099999+1',   '099900'),
         ('storeys .05 inch too far apart',                                  storeys_apart,'099999+1', '099900'),
         ('sectors without teeth',                                           no_teeth,  '099999+1',    '099990'),
         ('lug two inches aside, the warning finds nothing to lift',         lug_away,  '099999+1',    '099990'),
         ('the arm of the lever half an inch shorter, the block misses it',      arm_short, '099999+1',    '099990'),
         ('the sector shaft turns by two digits instead of one',             one_digit_more,'099999+1','211110')]
if __name__ == '__main__':
    folder = tempfile.mkdtemp(prefix='carry-'); files = {}
    def job(c):
        i,(what,how,sums,want) = c; m = copy.deepcopy(M)
        if how: how(m)
        f = os.path.join(folder,f'{i}.json'); json.dump(m,open(f,'w')); r = subprocess.run(['node','carry_run.mjs','read',f,sums],capture_output=True,text=True,encoding='utf-8'); os.remove(f)
        return dict(what=what,sum=sums,predicted=want,**(json.loads(r.stdout)[sums] if r.returncode == 0 else dict(stop=r.stderr[-300:])))
    with Pool(4) as pool: out = list(pool.map(job,enumerate(CASES)))
    os.rmdir(folder); right = 0
    for r in out: ok = r.get('read') == r['predicted']; right += ok; print('as predicted ' if ok else 'NOT PREDICTED',r['sum'],'->',r.get('read',r.get('stop')),'| predicted',r['predicted'],'|',r['what'],'| pins',r.get('pins'),'| sectors',r.get('sectors'))
    print(right,'of',len(out),'as predicted'); json.dump(out,open('carry-shapes.json','w'),indent=1)
