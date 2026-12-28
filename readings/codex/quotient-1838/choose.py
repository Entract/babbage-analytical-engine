"""Fit and stress-test a reading of BAB/A/051. Standard library only.

The input consists of centres, ink radii, edge locations and scales. Angles
increase clockwise in a photograph oriented as in drawing.json. Lengths in
inches after scale conversion. See reading.md before reusing the hypotheses.
"""
import argparse
import json
from itertools import combinations, permutations
from math import asin, atan2, ceil, cos, degrees, dist, radians, sin
from pathlib import Path
from statistics import median

HERE = Path(__file__).resolve().parent
RECORD = HERE / "fit.json"
DP = 10
N = dict(T=40, J=32, C=260, alpha=32, A=40, small=20, G=20, R=20)
STEP = 2 * 360 / N['C']
MARGIN = .02  # trial variation of each edge in the section, in inches


def at(a):
    return a['circle'][:2]


def radius(a):
    return a['circle'][2]


def gap(a, b):
    return dist(at(a), at(b)) - radius(a) - radius(b)


def bearing(a, b):
    x, y = at(a)
    u, v = at(b)
    return degrees(atan2(v-y, u-x))


def polar(r, angle, base=(0, 0)):
    return [base[0]+r*cos(radians(angle)), base[1]+r*sin(radians(angle))]


def summary(numbers):
    return {'min': min(numbers), 'median': median(numbers), 'max': max(numbers)}


def elevation(view):
    scale = view['ruler']['scale']
    x = view['x']
    outer = {k: (b-a)/(2*scale) for k, (a, b) in view['rims'].items()}
    outer['L'] = (view['Lend']-x['L'])/scale
    spans = {a+'-'+b: abs(x[a]-x[b])/scale
             for a, b in [('M', 'L'), ('J', 'T'), ('alpha', 'A'), ('A', 'G'), ('G', 'R')]}
    z = {k: v['z'] for k, v in view['levels'].items()}
    # Alpha interpreted as stationary in height. Direct contact A-R is
    # geometrically possible in plan. Test it separately in the section.
    cases = {}
    for a, b, dz in [('C', 'alpha', 0), ('alpha', 'A', 0), ('A', 'R', 0),
                     ('A', 'G', 0), ('A', 'G', .56), ('R', 'G', 0), ('R', 'G', .56),
                     ('M', 'L', 0), ('M', 'L', -.35), ('M', 'L', -.33),
                     *[(i, j, 0) for i in ('C2', 'T') for j in ('J', 'Jraised', 'Jlow')]]:
        a1, a2 = z[a]
        b1, b2 = z[b]
        h = min(a2, b2+dz)-max(a1, b1+dz)
        cases[a+'-'+b+'@'+str(dz)] = {
            'overlap': h, 'persists': abs(h) > 2*MARGIN, 'in': h > 0}
    # Keep both independently measured edges. Positive travel raises the wheel.
    stroke = {k: [a-b for a, b in zip(z[k], z['J'])] for k in ('Jraised', 'Jlow')}
    radial = {
        'Tfoot-J': spans['J-T']-outer['J']-outer['footT'],
        'Afoot-G': spans['A-G']-outer['G']-outer['footA'],
        'M-L': spans['M-L']-outer['M']-outer['L']}
    return dict(pixelsPerInch=scale, spans=spans, outer=outer, z=z, alternateStrokes=stroke,
                trialEdgeChange=MARGIN, levels=cases, outerRadialGaps=radial)


def plan(view):
    f = view['figures']
    c = f['C']
    pairs = [('C', 'b'), ('b', 'T'), ('C', 'alpha'), ('alpha', 'A'), ('C', 'small'),
             ('M', 'L'), ('A', 'R'), ('A', 'G'), ('G', 'R')]
    tangencies = {a+'-'+b: gap(f[a], f[b]) for a, b in pairs}
    rotations = {a+'-'+b: bearing(f[a], f[b]) for a, b in pairs}
    alternate = {a: {'centre': dist(at(v), view['repeat'][a][:2]),
                     'radius': abs(radius(v)-view['repeat'][a][2])} for a, v in f.items()}
    ratios = {a: radius(v)*40/radius(f['T']) for a, v in f.items() if a not in ('L', 'M')}
    by = {a: radius(c)*N[k]/radius(f[a]) for a, k in
          [('T', 'T'), ('A', 'A'), ('G', 'G'), ('R', 'R'), ('small', 'small'), ('b', 'J'), ('alpha', 'alpha')]}
    return dict(equivalentCByReference=by, pitchGapsPixels=tangencies, bearings=rotations, repeatDifference=alternate,
                equivalentTeethIfT40=ratios, coaxialError=dist(at(f['M']), at(f['small'])),
                separationAG_AR=rotations['A-G']-rotations['A-R'],
                trialAG_AR=degrees(2*asin(1/3)),
                alphaFromJ=bearing(c, f['alpha'])-bearing(c, f['b']),
                smallFromJ=bearing(c, f['small'])-bearing(c, f['b']))


def stations(view):
    c = view['central']
    scale = view['ruler']['scale']/4
    stats = []
    for pair in view['pairs']:
        t, j = pair['table'], pair['inner']
        stats.append(dict(T=radius(t)/scale, J=radius(j)/scale, angle=bearing(c, j),
                          CJ=dist(at(c), at(j))/scale, CT=dist(at(c), at(t))/scale,
                          JT=dist(at(t), at(j))/scale, skew=bearing(c, t)-bearing(c, j)))
    return dict(pixelsPerInch=scale, C=radius(c)/scale, pairs=stats,
                ranges={k: summary([p[k] for p in stats]) for k in ('J', 'T', 'CJ', 'CT', 'JT', 'skew')})


def estimates(section, table, a50, a63):
    f = a63['figures']
    scale = a63['ruler']['scale']
    gaps = [dist(at(p['table']), at(p['inner']))/a50['ruler']['scale'] for p in a50['pairs']]
    # Compare tooth counts at 10 DP. Rounding the centres differently is
    # sufficient to change individual counts on the quarter-size plan.
    spans = section['spans']
    j = {str(n): [v-(40+n)/(2*DP) for v in (spans['J-T'], spans['alpha-A'])]
         for n in range(31, 35)}
    c = {str(n): [table['C']-n/(2*DP), table['ranges']['CJ']['median']-(n+32)/(2*DP),
                  table['ranges']['CT']['median']-(n+32*2+40)/(2*DP)] for n in range(258, 263)}
    # Similar sets put every pitch circle in exactly the same place. Compare
    # their tip radii under one common modern addendum convention only.
    similar = {}
    for dp in (5, 10, 15, 20):
        counts = {k: v*dp//DP for k, v in N.items()}
        errors = {k: r-(counts[k]/2+1)/dp for k, r in section['outer'].items() if k in counts}
        similar[str(dp)] = dict(teeth=counts, outerErrors=errors, medianAbs=median(list(map(abs, errors.values()))))
    return dict(similar=similar, drawing50=gaps, drawing63={k: {'distanceToM': dist(at(f[k]), at(f['m']))/scale,
                                             'reach': radius(f[k+'Arc'])/scale} for k in 'kl'},
                drawing51CentreErrorJT_alphaA=j, plan16ErrorsC_CJ_CT=c,
                pinionsAt10DP={'fromA-G': 2*DP*spans['A-G']-40,
                               'fromEqualG-R': DP*spans['G-R']})


def cover(intervals):
    """Minimum continuous arc containing all closed intervals modulo 360."""
    pieces = []
    for a, b in intervals:
        if b < a:
            raise ValueError('reversed interval')
        if b-a >= 360:
            return dict(start=0, span=360, total=360, teethEquivalent=N['C'])
        lo, hi = a % 360, (a % 360) + (b-a)
        if hi > 360:
            pieces.append([0, hi-360])
        pieces.append([lo, min(360, hi)])
    merged = []
    for a, b in sorted(pieces):
        if not merged or a > merged[-1][1]:
            merged.append([a, b])
        else:
            merged[-1][1] = max(b, merged[-1][1])
    empty, start = max(((u[0]+(360 if i == 0 else 0)-merged[i-1][1]), u[0]) for i, u in enumerate(merged))
    span = 360-empty
    return dict(start=start, span=span, total=sum(b-a for a, b in merged),
                teethEquivalent=ceil(span*N['C']/360-1e-10))


def renumber(sites):
    """Extrema for all 9! table assignments without assuming contact order.

    Cut through the middle of the largest gap between sites at neutral.
    Check that even its worst reduction leaves it larger than every
    other possible gap, before using that cut for all assignments.
    """
    raw = sorted(v % 360 for v in sites)
    gaps = sorted([((u-raw[j-1]) % 360, u) for j, u in enumerate(raw)], reverse=True)
    empty, first = gaps[0]
    # Every active envelope extends at least one step in each direction.
    # A boundary on a permanent gear always extends nine steps.
    remaining = empty - 18*STEP
    limits = []
    for gap_, right in gaps[1:]:
        left = (right-gap_) % 360
        reach = lambda a: 9 if any(abs(a-s % 360) < 1e-8 for s in sites[-2:]) else 1
        limits.append(gap_-(reach(left)+reach(right))*STEP)
    if max(limits) >= remaining or remaining <= 0:
        raise ValueError('Use the general interval method for this arrangement')
    cut = first-empty/2
    t = [(s-cut) % 360 for s in sites]
    # Precompute each interval and discard positions that can never be extreme.
    low = min(t[-2:])-9*STEP
    high = max(t[-2:])+9*STEP
    lt = [(i, [s-j*STEP for j in range(10)]) for i, s in enumerate(t[:-2]) if s-9*STEP < low]
    gt = [(i, [s+j*STEP for j in range(10)]) for i, s in enumerate(t[:-2]) if s+9*STEP > high]
    best, worst, count = (360, ()), (0, ()), 0
    for order in permutations(range(1, 10)):
        lo, hi = low, high
        for i, r in lt:
            if r[order[i]] < lo:
                lo = r[order[i]]
        for i, r in gt:
            if r[order[i]] > hi:
                hi = r[order[i]]
        if hi-lo < best[0]:
            best = (hi-lo, order)
        if hi-lo > worst[0]:
            worst = (hi-lo, order)
        count += 1
    return dict(assignments=count, least=best, greatest=worst,
                cut=cut % 360, remainingGapAtLeast=remaining, otherGapsAtMost=max(limits))


def placement(table, plan51, anchor):
    # Numbering here is a trial. Expose both orientations and the worst case
    # independently of the order in which the T positions are numbered.
    angles = [r['angle'] for r in table['pairs']]
    a0 = angles[anchor]-plan51['bearings']['C-b']
    pos = {'C': [0, 0]}
    for k, a in enumerate(angles, 1):
        pos['J'+str(k)] = polar(14.6, a)
        pos['T'+str(k)] = polar(18.2, a)
    alpha = angles[anchor]+plan51['alphaFromJ']
    small = angles[anchor]+plan51['smallFromJ']
    pos['A'] = polar(18.2, alpha)
    pos['alpha'] = polar(14.6, alpha)
    pos['small'] = polar(14, small)
    pos['L'] = polar(2.61, plan51['bearings']['M-L']+a0, pos['small'])
    # Least angular change for A-G and A-R with the three centre spans fixed.
    mid = a0+(plan51['bearings']['A-G']+plan51['bearings']['A-R'])/2
    pos['G'] = polar(3, mid+plan51['trialAG_AR']/2, pos['A'])
    pos['R'] = polar(3, mid-plan51['trialAG_AR']/2, pos['A'])
    n = {k: N[k.rstrip('123456789')] for k in pos if k != 'L'}
    # Unrelated regular pairs. Include both table positions in this radial test.
    neighbours = []
    for i, j in combinations(n, 2):
        separation = dist(pos[i], pos[j])-(n[i]+n[j])/(2*DP)
        if abs(separation) > 1e-7:
            neighbours.append((separation-2/DP, i, j))
    sites = angles+[alpha, small]
    # At a given site a, the material azimuth is a - rotation of C.
    scenarios = dict(neutral=[(0, 0)]*11, nine=[(0, 9)]*11, both=[(-9, 9)]*11,
                     drop=[(-i, i) for i in range(1, 10)]+[(-9, 9)]*2,
                     nextZero=[(0, 10)]*11)
    tests = {name: cover([(a-hi*STEP, a-lo*STEP) for a, (lo, hi) in zip(sites, seq)])
             for name, seq in scenarios.items()}
    return dict(anchor=anchor+1, rotationFrom51=a0, centres=pos, sites=sites,
                minimumUnrelatedGap=min(neighbours), arcs=tests,
                anyOrder=renumber(sites))


def conclusions(source):
    section = elevation(source['A-051_1'])
    plan51 = plan(source['A-051_2'])
    table = stations(source['A-060'])
    trial = estimates(section, table, source['A-050'], source['A-063-1'])
    layouts = [placement(table, plan51, anchor) for anchor in (0, 8)]
    return dict(drawing51=section, plan51=plan51, plan16=table, alternatives=trial,
                hypothesis=dict(N=N, diametralPitch=DP, degreesCPerFigure=STEP,
                                degreesPerFigure={k: 720/v for k, v in N.items()}),
                layouts=layouts)


def tidy(x):
    if isinstance(x, dict):
        return {k: tidy(v) for k, v in x.items()}
    if isinstance(x, (tuple, list)):
        return [tidy(v) for v in x]
    return round(x, 6) if isinstance(x, float) else x


if __name__ == '__main__':
    cli = argparse.ArgumentParser(description=__doc__)
    opt = cli.add_mutually_exclusive_group()
    opt.add_argument('--check', action='store_true')
    opt.add_argument('--write', action='store_true')
    args = cli.parse_args()
    readings = tidy(conclusions(json.loads((HERE/'drawing.json').read_bytes())))
    raw = json.dumps(readings, indent=2, allow_nan=False)+'\n'
    if args.check:
        if json.loads(RECORD.read_bytes()) != readings:
            raise SystemExit('Fit record changed.')
        print('Section, plan, alternatives and sector sweeps agree.')
    elif args.write:
        RECORD.write_text(raw, encoding='utf-8')
    else:
        print(raw, end='')
