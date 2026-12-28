"""Plan-space clearance experiment for the separate-wire test frame.

Within each storey each arm has its own height. Other rods and posts are
treated as full-height cylinders. For two continuous swings the analytical
minimum for the eyes and a conservative bound for every web are separate.
"""
from __future__ import annotations

from itertools import combinations
from math import sin

import cams
from bench import COMPACT, ORIGINAL_SIZE, SEPARATE
from contact import LINES, KEYS
from sweep import Arc, closest, closest_pin

# Centreline bends of cranked webs. The roller end and eye remain rigid
# about the same pivot. Elbows refer to rest at low cam.
# Each part swings on its own level, clear of the plate below its roller.
BENDS = {
    # nominal bend points for W and U at the middle dot, for D at +1
    'NW': (), 'NU': (), 'ND': (137+221j, 129+237j),
    'CW': (51+202j, 48+252j, 60+271j),
    'CU': (86+130j, 51+202j, 48+252j, 60+271j),
    'CD': (129+163j, 141+217j, 142+247j, 134+263j),
}
ELBOW = {
    'NW': (52+53j,), 'NU': (52+53j,), 'CU': (52+53j,),
    'CD': (55+48j,),
}
HALF = 2.5


def arc(piece):
    side, kind = piece
    line = LINES[side]
    arm = line.unit if kind == 'U' else line.ten
    limits = {'U': (-1, 0), 'W': (-1, 0), 'D': (1, 2), 'B': (-1, 1)}
    return Arc(arm, *limits[kind])


def limbs(piece, setting):
    """Centreline of a rigid web at the actual rocker setting."""
    b, a = cams.bearing(piece), arc(piece)
    pivot = b.pivot
    flip = cams.unit(-a.rocker.step*(setting-b.origin))
    back = [(p-pivot)*flip+pivot for p in (b.roller0, *ELBOW.get(piece, ()))]
    swing = cams.unit(-a.rocker.step*(setting-int(piece[1] == 'D')))
    fore = [pivot+(p-pivot)*swing for p in BENDS[piece]]
    return (*back, pivot, *fore, complex(*a.at(setting)))


def stocks(layout):
    large = {name:(complex(*p), r) for name, (p, r) in layout.posts().items()}
    # A test-bed support and two yoke guides. Relative to the local cam.
    posts = dict(large, hub=(0j, 18.), q=(75.25+55.91j, 11.6),
                n=(57.47+74.29j, 11.35), end=(0+198j, 16.),
                 upper=(114+221j, 11.), lower=(100+302j, 11.))
    return {(name if i == 0 else name+str(i)): (xy+187*i, r)
            for i in (-1, 0, 1) for name, (xy, r) in posts.items()}


def stems(layer, layout):
    sides = 'U' if layer == 'lower' else 'WD' if layout.split else 'B'
    return [s+k for s in KEYS for k in sides]


def gaps(layout=SEPARATE):
    """Independent swings. The extrema from sweep.py include common normals."""
    record = []
    fixed = stocks(layout)
    for layer in ('lower', 'upper'):
        names = stems(layer, layout)
        for i, j in combinations(names, 2):
            distance, a, b = closest(arc(i), arc(j))
            record.append((distance-2*layout.sleeve, i, j, a, b))
        for i in names:
            A = arc(i)
            posts = fixed.copy()
            if layer == 'lower':
                posts.update({'stud'+k:(complex(*l.high), 6.5) for k, l in LINES.items()})
            for name, (p, r) in posts.items():
                distance, a = closest_pin(A.rocker, A.lo, A.hi, (p.real, p.imag))
                record.append((distance-r-layout.sleeve, i, name, a, 0.))
    return sorted(record)


def point_line(p, x, y):
    if x == y:
        return abs(p-x)
    frac = max(0., min(1., ((p-x)/(y-x)).real))
    return abs(p-x-(y-x)*frac)


def separation(a, b, p, q):
    """Exact minimum between two finite segments in a plane."""
    dx, dy = b-a, q-p
    det = (dx.conjugate()*dy).imag
    if abs(det) > 1e-12:
        s = ((p-a).conjugate()*dy).imag / det
        t = ((p-a).conjugate()*dx).imag / det
        if 0 <= s <= 1 and 0 <= t <= 1:
            return 0.
    return min(point_line(p, a, b), point_line(q, a, b),
               point_line(a, p, q), point_line(b, p, q))


def web_bound(piece, layout=SEPARATE, divisions=96, chords=4):
    """Lower bounds, not point estimates. Subtract the arc error on both parts.

    For a rotating web the centreline at most half a time step from a sample
    can move by no more than radius times angle. For each other eye subtract
    the sagitta of its short path from the minimum distance to its chord.
    """
    a = arc(piece)
    b = cams.bearing(piece)
    radius = max(abs(p-b.pivot) for p in limbs(piece, a.lo))
    tolerance = radius*(a.hi-a.lo)*a.rocker.step/(2*divisions)
    obs = []
    for name, (p, r) in stocks(layout).items():
        if abs(b.pivot-p) < 1:
            continue
        obs.append((name, p, p, r))
    if piece.endswith('U'):
        obs.extend(('stud'+k, complex(*l.high), complex(*l.high), 6.5)
                   for k, l in LINES.items())
    for name in stems('lower' if piece.endswith('U') else 'upper', layout):
        if name == piece:
            continue
        c = arc(name)
        points = [complex(*c.at(c.lo+i*(c.hi-c.lo)/chords)) for i in range(chords+1)]
        angle = (c.hi-c.lo)*c.rocker.step/chords
        allowance = 2*c.radius*sin(angle/4)**2
        obs.extend((name, p, q, layout.sleeve+allowance)
                   for p, q in zip(points, points[1:]))
    bounds = {}
    for i in range(divisions+1):
        s = a.lo+i*(a.hi-a.lo)/divisions
        points = limbs(piece, s)
        for name, p, q, size in obs:
            d, j = min(((point_line(p, x, y) if p == q else separation(x, y, p, q)), j)
                       for j, (x, y) in enumerate(zip(points, points[1:])))
            gap = d-HALF-size-tolerance
            bounds[name] = min(bounds.get(name, (1e6, 0, 0)), (gap, s, j))
    return sorted((gap, name, s, j) for name, (gap, s, j) in bounds.items())

# The test racks are thin sectors covering both possible stops. Their
# centres bear on their own webs. No common operating spindle is inferred.
LOCKS = {'NW': 1., 'NU': 1., 'ND': 25.5, 'CW': -5.5, 'CU': -11., 'CD': 37.}


def rack(piece, layout=SEPARATE):
    from math import radians
    from contact import Rocker
    a = arc(piece)
    centre = cams.bearing(piece).pivot
    direction = radians(LOCKS[piece])
    end = centre+155j*cams.unit(-direction)
    x = Rocker(a.centre, (end.real, end.imag), a.rocker.step, ())
    extent = 1.+4/(155*x.step)
    section = Arc(x, -extent, extent)
    bounds = []
    obs = stocks(layout)
    if piece.endswith('U'):
        obs.update({'stud'+k:(complex(*l.high), 6.5) for k, l in LINES.items()})
    for name, (p, r) in obs.items():
        d, _ = closest_pin(x, -extent, extent, (p.real, p.imag))
        bounds.append((d-r-6, name))
    for other in stems('lower' if piece.endswith('U') else 'upper', layout):
        d, _, _ = closest(section, arc(other))
        bounds.append((d-layout.sleeve-6, other))
    points = limbs(piece, (a.lo+a.hi)/2)
    # Verify a connection between the rack and the web on their midlines.
    distances = []
    for i in range(-10, 11):
        mark = complex(*section.at(i*(extent-.5)/10))
        distances.append(min(point_line(mark, p, q) for p, q in zip(points, points[1:])))
    return min(bounds), min(distances)
