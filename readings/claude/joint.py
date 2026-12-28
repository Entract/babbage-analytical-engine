"""The joint between the number wheels (Plates 8 to 10, April 1837) and the carriage (Plates 11 to 13, December 1836).

The broad head of the long wheel L (28 teeth) drives the broad wheel of S (32 teeth). Both outlines are the
traced ones the two machines already run on. Nothing is added, and neither wheel is changed.

  python -X utf8 joint.py teeth 3.81 [N]        free play of S for N positions of L within one tooth  -> joint.json
  python -X utf8 joint.py stand 3.81            which arrangements leave everything else room         -> joint.json
  python -X utf8 joint.py over FILE 3.81 OFF    lays both outlines over each other at recorded positions

Angles in degrees, clockwise as on the sheets (x right, y down). Lengths in inches.
"""
import collections, json, math, os, re, subprocess, sys, time
import numpy as np
from shapely import affinity, prepare, unary_union
from shapely.geometry import Point, Polygon
from shapely.strtree import STRtree

HERE = os.path.dirname(os.path.abspath(__file__))
FILE = os.path.join(HERE, 'joint.json')
C = json.load(open(os.path.join(HERE, 'model.json'), encoding='utf8'))
W = json.loads(subprocess.run(['node', os.path.join(HERE, 'joined.mjs'), 'shapes'], capture_output=True, text=True, encoding='utf8', check=True).stdout)
AC, AW, H = C['axes'], W['axes'], C['storey']
assert H == W['storey']


def whole(p):
    return p if p.is_valid else p.buffer(0)


def tooth(points, n):
    """Where the middle of a tooth points."""
    a = np.array(points); r = np.hypot(a[:, 0], a[:, 1]); t = np.arctan2(a[:, 1], a[:, 0]); k = r > r.max() - .02
    return math.degrees(np.angle(np.exp(1j * n * t[k]).sum()) / n)


big = next(s for s in C['bodies']['S']['solids'] if s['part'] == 'S_big')
head = next(q for q in W['pieces'] if q['i'] == 1 and q['name'] == 'L head')
S = [[x - AC['S'][0], y - AC['S'][1]] for x, y in big['outline']]
L = head['outline']
PS, PL = tooth(S, 32), tooth(L, 28)
GS, GL = whole(Polygon(S)), whole(Polygon(L))
RATIO = 28 / 32


def keep(**new):
    """Several runs may write at the same time, so each reads the file again just before."""
    lock = FILE + '.busy'
    while True:
        try: os.close(os.open(lock, os.O_CREAT | os.O_EXCL)); break
        except FileExistsError: time.sleep(.05)
    try:
        d = json.load(open(FILE, encoding='utf8')) if os.path.exists(FILE) else {}
        d.update(what='The broad head of L drives the broad wheel of S. In a table: how far a tooth of L stands past the line of centres, and between which two angles S is free. Nought is the middle of the gap. Degrees, inches.',
                 teeth=dict(L=28, S=32), tooth_points=dict(L=round(PL, 4), S=round(PS, 4)),
                 tips=dict(L=round(max(math.hypot(*p) for p in L), 4), S=round(max(math.hypot(*p) for p in S), 4)),
                 heights=dict(L=head['z'], S=big['z'], together=round(min(head['z'][1], big['z'][1]) - max(head['z'][0], big['z'][0]), 4)))
        for k, v in new.items(): d[k] = {**d.get(k, {}), **v} if isinstance(v, dict) and k == 'tables' else v
        if 'tables' in d: d['tables'] = dict(sorted(d['tables'].items()))
        with open(FILE, 'w', encoding='utf8', newline='\n') as f:
            f.write(re.sub(r'\[\s+([^\[\]{}]*?)\s+\]', lambda m: '[' + re.sub(r'\s+', ' ', m.group(1)) + ']', json.dumps(d, ensure_ascii=False, indent=1)) + '\n')
    finally: os.remove(lock)


def teeth(d, n):
    """L in the middle, S to the right of it at distance d."""
    box = Polygon([(1.2, -1.1), (2.35, -1.1), (2.35, 1.1), (1.2, 1.1)]); rows = []; wide = 1.6 if d < 3.915 else 5.6
    for i in range(n):
        l = i / n * 360 / 28; A = affinity.rotate(GL, l - PL, origin=(0, 0)).intersection(box); prepare(A); middle = 180 + 360 / 64 - l * RATIO

        def hit(t):
            return A.intersection(affinity.translate(affinity.rotate(GS, middle + t - PS, origin=(0, 0)), d, 0).intersection(box)).area > 1e-8
        T = np.arange(-wide, wide + .01, .08); free = [not hit(t) for t in T]
        if not any(free): rows.append([round(l, 4), None, None]); continue
        a = b = min((k for k in range(len(T)) if free[k]), key=lambda k: abs(T[k]))
        while a and free[a - 1]: a -= 1
        while b + 1 < len(T) and free[b + 1]: b += 1

        def edge(good, bad):
            for _ in range(14):
                m = (good + bad) / 2
                if hit(m): bad = m
                else: good = m
            return good
        rows.append([round(l, 4), round(float(edge(T[a], T[a] - .08)), 5), round(float(edge(T[b], T[b] + .08)), 5)])
    play = [r[2] - r[1] for r in rows if r[1] is not None]
    print(f'{d}: free at {len(play)} of {n} positions; play of S', [round(x, 3) for x in (min(play), sum(play) / len(play), max(play))] if play else None)
    keep(tables={f'{d:g}': rows})


# Everything that turns takes its whole circle, everything that rises its whole stroke, levers and sectors their whole swing.
LIFT = dict(W=(0, .601), pin0=(0, .6), pin1=(0, .6), E=(0, .65), Eshaft=(0, .65), M=(0, .601), G=(-.6, 0), N=(-.29, .29), P=(0, .57), Dshaft=(-.4, .225))
SWING = dict(M=('G', 40), E=('E', 6), N=('N', 8), K=('K', 8))
ROUND = dict(D='D', pin0='D', pin1='D', Dshaft='D', S='S', Sshaft='S', P='P', A='A', G='G')
THROUGH = (-9, 9)                                               # shafts pass through every storey


def disc(points, c):
    return Point(c).buffer(max(math.hypot(x - c[0], y - c[1]) for x, y in points), 64)


def carriage():
    out = []
    for b, v in C['bodies'].items():
        for s in v['solids']:
            p = whole(Polygon(s['outline'], [h for h in s['holes'] if len(h) > 3])); lo, hi = LIFT.get(b, (0, 0)); z = (s['z'][0] + lo, s['z'][1] + hi)
            if b in ROUND: p = disc(s['outline'], AC[ROUND[b]])
            elif b in SWING: a, w = SWING[b]; p = unary_union([affinity.rotate(p, t, origin=tuple(AC[a])) for t in np.arange(-w, w + .1, 2)])
            out.append((f"{b}/{s['part']}/{s.get('k', 0)}", p, THROUGH if s['z'][1] - s['z'][0] >= H else z))
    return out


def wheels():
    out = []; lift = W['lifts']; sel = lift['selector']; w = W['wedge']
    for q in W['pieces']:
        spindle = 'spindle' in q['name'] or q['name'] in ('sleeve', 'b1', 'b2')
        if q['i'] != (0 if spindle else 1): continue
        c, b, z = AW[q['axis']], q['body'], q['z']; at = lambda r: [[x + c[0], y + c[1]] for x, y in r]; p = whole(Polygon(at(q['outline']), [at(h) for h in q['holes'] if len(h) > 3]))
        if b[0] == 'A' or b in ('G', 'J', 'S', 'L', 'inner'): p = disc(at(q['outline']), c)
        if b == 'wedge':
            a = math.radians(w['azimuth']); o = affinity.rotate(Polygon(q['outline']), w['azimuth'], origin=(0, 0))
            p = unary_union([affinity.translate(o, c[0] + math.cos(a) * k, c[1] + math.sin(a) * k) for k in (w['root'], w['outside'])]).convex_hull
        up = {'G': (min(sel), max(sel)), 'J': (min(sel), max(sel)), 'S': (0, lift['S']), 'c': (0, lift['S']), 'pegs': (0, lift['pegs'])}.get(b, (0, 0))
        if b == 'inner' and 'arm' in q['name']: up = (-.43, .43)
        out.append((f"{b}/{q['name']}", p, THROUGH if spindle or z[1] - z[0] >= H else (z[0] + up[0], z[1] + up[1])))
    return out


def level(a, b):
    """Do the two share a height, in any storey?"""
    return a == THROUGH or b == THROUGH or any(min(a[1], b[1] + k * H) - max(a[0], b[0] + k * H) > .004 for k in range(-3, 4))


def stand(d):
    """al points from S to L on the carriage's sheet, be from L to S on the sheet of the wheels. Both frames stand level."""
    car, wh = carriage(), wheels(); tree = STRtree([p for _, p, _ in car]); own = {'S', 'Sshaft'}

    def room(al, be, reach=1.2):
        turn = al + 180 - be; a = math.radians(al); tx, ty = AC['S'][0] + d * math.cos(a) - AW['L'][0], AC['S'][1] + d * math.sin(a) - AW['L'][1]; pair = rest = (reach, '', '')
        for n, p, z in wh:
            q = affinity.translate(affinity.rotate(p, turn, origin=tuple(AW['L'])), tx, ty)
            for i in tree.query(q.buffer(reach)):
                m, c, y = car[i]
                if (n, m) == ('L/L head', 'S/S_big/0') or not level(y, z): continue
                x = (q.distance(c), m, n)
                if m.split('/')[0] in own and n.split('/')[0] in ('L', 'pegs'): pair = min(pair, x)
                else: rest = min(rest, x)
                if not x[0]: return pair, rest                 # they touch, no need to look further
        return pair, rest
    t = time.time(); found = []; tried = 0
    for be in np.arange(56, 146, 3.):                           # both wheels stand as drawn: a tooth of L has to face a gap of S
        u = (PL - be) % (360 / 28) / (360 / 28)
        for k in range(-32, 33):
            al = PS - (.5 - u + k) * 360 / 32
            if not -180 < al <= 180: continue
            tried += 1; pair, rest = room(al, be)
            if min(pair[0], rest[0]) > 0: found.append((rest[0], pair[0], al, be, rest[1:], (al + 180 - be) % 360))
        if time.time() - t > 110: print('stopped at', be); break
    found.sort(key=lambda f: (-f[0], f[3])); best = found[0]
    print(f'{tried} arrangements with both wheels as drawn, {len(found)} leave room')
    for f in found[:6]: print([round(float(x), 3) for x in f[:4]], f[4], 'wheels turned by', round(float(f[5]), 2))
    a = math.radians(best[2])
    keep(arrangements=dict(distance=d, tried=tried, with_room=len(found), room_beside_the_joint=round(float(best[1]), 3), roomiest=dict(
        from_S_to_L=round(float(best[2]), 3), from_L_to_S=round(float(best[3]), 3), wheels_turned=round(float(best[5]), 3), axis_of_L=[round(AC['S'][0] + d * math.cos(a), 4), round(AC['S'][1] + d * math.sin(a), 4)], room=round(float(best[0]), 3), nearest=list(best[4]))))


def over(file, d, off):
    worst = (0,); by = collections.Counter(); l0 = off - PL; s0 = 180 + 360 / 64 - off * RATIO - PS; rows = json.load(open(file, encoding='utf8'))
    for stage, k, l, s in rows:
        x = affinity.rotate(GL, l0 + l, origin=(0, 0)).intersection(affinity.translate(affinity.rotate(GS, s0 + s, origin=(0, 0)), d, 0)).area; by[stage] += 1
        if x > worst[0]: worst = (x, stage, k, round(l, 3), round(s, 3))
    print(len(rows), f'positions, largest overlap {worst[0]:.1e} square inch', worst[1:], dict(by))


if __name__ == '__main__':
    what = sys.argv[1]
    if what == 'teeth': teeth(float(sys.argv[2]), int(sys.argv[3]) if len(sys.argv) > 3 else 72)
    if what == 'stand': stand(float(sys.argv[2]))
    if what == 'over': over(sys.argv[2], float(sys.argv[3]), float(sys.argv[4]))
