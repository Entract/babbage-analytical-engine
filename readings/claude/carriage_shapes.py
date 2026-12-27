"""Does the whole carriage work by its shapes? I change them in a copy of model.json and give that to Codex's program, without a word to the program itself. Each time the wheels are set to nought first, then the first number comes in, then the second is added or taken away.
Every line has my prediction, written before the first run: what the wheels read after nought, after the first number, and at the end.
One prediction was wrong. With only the lower lugs s moved on by one digit, the arms u catch the upper lugs a on their way up: the two rows can only be shifted together. The case with both rows was added after that, again with the prediction first.
python -X utf8 carriage_shapes.py  ->  carriage-shapes.json"""
import copy, json, os, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor as Pool
from shapely.geometry import Point
from shapely import affinity as af
from carry_shapes import M, AX, pieces, shape
def turn(m, part, a, ks=None):
    for s in pieces(m,part,ks): shape(s,lambda g: af.rotate(g,a,origin=AX['D']))
def drop(m, part, ks=None):                                # a piece is taken away: moved a yard aside, so that nothing meets it
    for s in pieces(m,part,ks): shape(s,lambda g: af.translate(g,0,36.))
# Taking away, a wheel at digit d stands at -18 d degrees: what is turned by +18 on the wheel comes to its place one digit later, at one instead of at nought.
def borrow_at_one(m): turn(m,'F_cams',18.); turn(m,'wire',18.)
def only_t(m): turn(m,'F_cams',18.)
def both_rows(m): turn(m,'F_cams2',-18.); turn(m,'F_cams',-18.); turn(m,'wire',-18.)
def lugs_s(m): turn(m,'F_inner',18.,[3,4])
def lugs_both(m): turn(m,'F_inner',18.,[1,2,3,4])
def lugs_a(m): turn(m,'F_inner',-18.,[1,2])
def short_u(m):
    for s in pieces(m,'F_finger',[0]): shape(s,lambda g: g.intersection(Point(AX['D']).buffer(1.1,64)))
def no_t(m): drop(m,'F_cams')
def no_r(m): drop(m,'F_cams2')
def no_k(m): s = pieces(m,'E_fork',[0])[0]; s['outline'] = [p for j,p in enumerate(s['outline']) if j < 85 or j > 111]
def no_m(m): s = pieces(m,'E_fork',[0])[0]; s['outline'] = [p for j,p in enumerate(s['outline']) if j < 46 or j > 72]
def apart(m): m['storey'] += .05
def two(m): m['digit']['G'] *= 2
#        what is changed in the shapes                                    how        sum           after nought, first number, end
CASES = [('nothing',                                                      None,      '0111111-1',  '0000000','0111111','0111110'),
         ('arms t and loose pins one digit on: it borrows at one',        borrow_at_one,'0111111-1','0000000','0111111','9000000'),
         ('the same, and a nought is an ordinary digit now',              borrow_at_one,'100000-1','000000','100000','100009'),
         ('only the arms t one digit on: 1 - 1 borrows, the noughts pass it on',only_t,'000001-1',  '000000','000001','999990'),
         ('t, r and pins set back by one digit, adding: it carries at eight',both_rows,'088888+1',  '000000','088888','199999'),
         ('the same, taking away: it borrows at nine',                    both_rows, '199999-1',   '000000','199999','088888'),
         ('lugs s one digit on: nought for taking away becomes one',      lugs_s,    '100000-1',   '111111','211111','211110'),
         ('the same, adding: these lugs aren\'t used',                    lugs_s,    '099999+1',   '000000','099999','100000'),
         ('both rows of lugs one digit on: nought becomes one',            lugs_both, '100000-1',   '111111','211111','211110'),
         ('the same, adding: every digit of the first number is one too high',lugs_both,'099999+1','111111','100000','100001'),
         ('lugs a one digit back: nought for adding becomes nine',        lugs_a,    '000000+0',   '999999','999999','999999'),
         ('arms u too short to reach the lugs: the old number stays',     short_u,   '000000+1',   '170859','170859','170860'),
         ('the same, taking away: the other row stands one digit higher', short_u,   '000000-1',   '281960','281960','281959'),
         ('no arms t: nothing is borrowed',                               no_t,      '100000-1',   '000000','100000','100009'),
         ('no arms t, adding: they aren\'t used',                         no_t,      '099999+1',   '000000','099999','100000'),
         ('no blocks r: nothing is carried',                              no_r,      '099999+1',   '000000','099999','099990'),
         ('no blocks r, taking away: they aren\'t used',                  no_r,      '100000-1',   '000000','100000','099999'),
         ('no prong k: nothing is borrowed',                              no_k,      '100000-1',   '000000','100000','100009'),
         ('no prong k, adding: it isn\'t used',                           no_k,      '099999+1',   '000000','099999','100000'),
         ('no prong m: nothing is carried',                               no_m,      '099999+1',   '000000','099999','099990'),
         ('storeys .05 inch too far apart: five carries get through',     apart,     '00099999+1', '00000000','00099999','00100000'),
         ('the same, the sixth is lifted by .264 only, less than .3',     apart,     '00999999+1', '00000000','00999999','00000000'),
         ('the same, taking away',                                        apart,     '01000000-1', '00000000','01000000','01999999'),
         ('the sector shaft turns by two digits instead of one',          two,       '100000-1',   '000000','100000','988889')]
if __name__ == '__main__':
    folder = tempfile.mkdtemp(prefix='carriage-')
    def job(c):
        i,(what,how,sums,*want) = c; m = copy.deepcopy(M)
        if how: how(m)
        f = os.path.join(folder,f'{i}.json'); json.dump(m,open(f,'w')); r = subprocess.run(['node','carriage_run.mjs','read',f,sums],capture_output=True,text=True,encoding='utf-8'); os.remove(f)
        return dict(what=what,sum=sums,predicted=want,**(json.loads(r.stdout)[sums] if r.returncode == 0 else dict(stop=r.stderr[-400:])))
    with Pool(4) as pool: out = list(pool.map(job,enumerate(CASES)))
    os.rmdir(folder); right = 0
    for r in out:
        got = [r.get(k) for k in ('nought','first','read')]; ok = got == r['predicted']; right += ok; print('as predicted ' if ok else 'NOT PREDICTED',r['sum'],'->',' '.join(map(str,got)),'' if ok else f"| predicted {' '.join(r['predicted'])}",'|',r['what'],r.get('stop',''))
    print(right,'of',len(out),'as predicted'); json.dump(out,open('carriage-shapes.json','w'),indent=1)
