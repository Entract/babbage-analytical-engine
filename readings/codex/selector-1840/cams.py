"""An experimental family of cams for the short-wire proposal, July 1840.

Synthesis draws the edge once. During use the only inputs to a follower
are an actual polygon, a bearing, a roller and the shaft angle. The solve
does not know any digits, desired stops or which sign will lift. All lengths
are A/082 drawing coordinates. Positive rotation on paper is clockwise.
"""
from __future__ import annotations

import cmath
from dataclasses import dataclass
from functools import lru_cache
from math import acos, cos, degrees, floor, isfinite, pi, sin, sqrt
from typing import NamedTuple

from contact import LINES, Interference

PITCH = pi/20  # 40 positions per turn
DWELL = 0.055  # fraction each side of a mark
CUTS = 64      # straight edges per pitch
RADIUS = 2.0
COMPACT_RADIUS = 1.25
TOL = 1e-8


def dot(a, b):
    return a.real*b.real + a.imag*b.imag


def unit(theta):
    return complex(cos(theta), sin(theta))


def law(marks, t, dwell=DWELL):
    """Design displacement and slope. Piecewise constant acceleration.

    Quarter of the available run to gain speed, half at uniform speed.
    Marks describe a reusable tool profile, independent of the divisor.
    """
    i = floor(t)
    lo, hi = marks[i % 10], marks[(i+1) % 10]
    width = 1 - 2*dwell
    f = (t-i-dwell)/width
    if f <= 0 or hi == lo:
        return lo, 0
    if f >= 1:
        return hi, 0
    if f < .25:
        x, v = f*f/.375, 2*f/.375
    elif f > .75:
        x, v = 1-(1-f)**2/.375, 2*(1-f)/.375
    else:
        x, v = (f-.125)/.75, 1/.75
    return lo+(hi-lo)*x, (hi-lo)*v/width


@dataclass(frozen=True)
class Bearing:
    pivot: complex
    roller0: complex
    step: float   # signed angular motion of the rocker per outward step
    origin: int   # nominal position at minimum roller radius
    span: int

    def roller(self, u):
        return self.pivot + (self.roller0-self.pivot)*unit(-self.step*u)

    def number(self, u):
        """Position in measured rocker steps relative to the middle dot."""
        return self.origin + (u if self.step > 0 else -u)


# Each roller pin on a cranked arm is experimental. The pivot centres and
# the changes of angle at the wire ends come from the spring study.
def bearing(piece):
    side, part = piece[0], piece[1:]
    line = LINES[side]
    arm = line.unit if part == 'U' else line.ten
    xy, origin, sign, span = {
        'NU': (25+70j, -1, 1, 1),
        'CU': (25+70j, -1, 1, 1),
        'NW': (25+70j, -1, 1, 1),
        'CW': (17+73j, -1, 1, 1),
        'ND': (73+13j, 2, -1, 1),
        'CD': (70+23j, 2, -1, 1),
        # For a single upper rod put the probes near the drawn cam ends
        # at the middle station. Move them to the low point at u = 0.
        'NB': (69+0j, 1, -1, 2),
        'CB': (-7+69j, -1, 1, 2),
    }[piece]
    pivot = complex(*arm.pivot)
    if span == 2:
        xy = pivot+(xy-pivot)*unit(-origin*arm.step)
    return Bearing(pivot, xy, sign*arm.step, origin, span)


def pattern(piece, length=1):
    if piece == 'NB':
        return (1, 2, 2, 2, 2, 2, 2, 2, 2, 0)
    if piece == 'CB':
        return (1, 2, 0, 0, 0, 0, 0, 0, 0, 0)
    if not 1 <= length <= 10 or (length != 1 and piece[-1] != 'U'):
        raise ValueError("use a single lobe or a unit sector of 1–10 positions")
    return (1,)*length+(0,)*(10-length)


def edge_point(b, marks, t, radius=RADIUS, pitch=PITCH):
    """Roller envelope in the material frame, with its outward normal."""
    u, du = law(marks, t)
    p = b.roller(u)
    inverse = unit(-pitch*t)
    # d/dt of the roller centre in this frame, turned through +90°.
    n = (pitch*p + b.step*du*(p-b.pivot))*inverse
    n /= abs(n)
    return p*inverse-radius*n, n


class Touch(NamedTuple):
    position: float
    roller: complex
    surface: complex
    cosine: float   # transmission, normal projected onto roller velocity
    feature: str
    index: int

    @property
    def pressure(self):
        return degrees(acos(max(-1, min(1, self.cosine))))


class Plate:
    """A closed, clockwise polygon and an external roller on a pivot."""

    def __init__(self, bearing, vertices, radius, gain=1):
        if gain not in (1, 2):
            raise ValueError("use the single or the double angular pitch")
        self.pitch = gain*PITCH
        self.period = 40//gain
        self.b = bearing
        self.v = tuple(vertices)
        self.r = radius
        if radius <= 0 or len(self.v) < 3:
            raise ValueError("empty cam or roller")
        edges = []
        for i, a in enumerate(self.v):
            delta = self.v[(i+1) % len(self.v)]-a
            size = abs(delta)
            if size < 1e-10:
                raise ValueError("zero cam edge")
            edges.append((i, a, delta/size, size))
        # A star-shaped rim is sufficient here. Disallow backtracking
        # of the offset curve instead of using an uncuttable cusp.
        if any((v/a).imag >= 0 for _, a, v, _ in edges):
            raise Interference("offset rim reverses at the roller envelope")
        self.edges = tuple(edges)
        self._near = {}
        # A conservative ball around the whole arc with a little overtravel.
        self.mid = bearing.roller(bearing.span/2)
        self.margin = (.5*bearing.span+.30)*abs(bearing.step)*abs(
            bearing.roller0-bearing.pivot)+radius

    def near(self, turn):
        """Cull only by distance. No use of the shape or number of lobes."""
        k = round(turn*4)
        if k not in self._near:
            centre = self.mid*unit(-k*self.pitch/4)
            reach = self.margin + abs(centre)*self.pitch/8
            self._near[k] = tuple(e for e in self.edges
                                  if abs(e[1]-centre) < reach+e[3]+TOL)
        return self._near[k]

    def at(self, turn, *, full=False):
        """First exterior contact while a light spring pulls the roller in.

        For each polygon edge solve the rocker circle against its parallel
        line at distance r. At each vertex solve the two-circle intersection.
        Keep the outermost contact on the working arc including .30 overrun.
        This treats the tip as a disk and includes contact between samples.
        """
        if not isfinite(turn):
            raise ValueError("angle")
        turn %= self.period
        spin = unit(turn*self.pitch)
        b, r = self.b, self.r
        pivot = b.pivot/spin
        arm = (b.roller0-b.pivot)/spin
        size = abs(arm)
        mid = self.mid/spin
        best = -.30
        result = None

        def keep(p, q, i, feature):
            nonlocal best, result
            u = -cmath.phase((p-pivot)/arm)/b.step
            if u < best or u > b.span+.30:
                return
            normal = (p-q)/r
            velocity = -1j*(p-pivot)*b.step
            trans = dot(normal, velocity)/abs(velocity)
            if trans <= 1e-9:
                return
            best = u
            result = Touch(b.number(u), p*spin, q*spin, trans, feature, i)

        for i, a, tangent, length in self.edges if full else self.near(turn):
            if not full and abs(a-mid) > self.margin+length+TOL:
                continue
            n = 1j*tangent
            # The line is a + r*n + t*tangent, 0 <= t <= length.
            h = dot(a-pivot, n)+r
            disc = size*size-h*h
            if disc >= -TOL:
                width = sqrt(max(0, disc))
                base = dot(pivot-a, tangent)
                for t in (base-width, base+width):
                    if -TOL <= t <= length+TOL:
                        q = a+t*tangent
                        keep(q+r*n, q, i, "edge")
            diff = a-pivot
            d = abs(diff)
            if abs(d-size) <= r+TOL and d > TOL:
                axis = diff/d
                h = (d*d+size*size-r*r)/(2*d)
                v = sqrt(max(0, size*size-h*h))
                for s in (-v, v):
                    keep(pivot+(h+1j*s)*axis, a, i, "vertex")
        if result is None:
            raise Interference("roller lost the cam or exceeded its working arc")
        return result

    def gap(self, point, turn, *, full=False):
        """Independent distance from a roller centre to the polygon boundary."""
        p = point/unit(turn*self.pitch)
        es = self.edges if full else self.near(turn % self.period)
        return min(abs(p-a-v*max(0, min(w, dot(p-a, v))))
                   for _, a, v, w in es)-self.r


@lru_cache(maxsize=128)
def cut(piece, length=1, radius=None, cuts=CUTS, gain=1):
    b = bearing(piece)
    if gain not in (1, 2):
        raise ValueError("only the ordinary and double angular pitch")
    if radius is None:
        radius = COMPACT_RADIUS if piece.endswith('B') and gain == 1 else RADIUS
    marks = pattern(piece, length)
    return Plate(b, [edge_point(b, marks, i/cuts, radius, gain*PITCH)[0]
                     for i in range(40*cuts//gain)], radius, gain)


class Mount(NamedTuple):
    piece: str
    length: int
    index: int

    def turn(self, h, l):
        return self.index+(l if self.piece.endswith('U') else h)

    def touch(self, h, l, gain=1):
        return read(self.piece, self.length, self.turn(h, l) % 10, gain)


@lru_cache(maxsize=4096)
def read(piece, length, turn, gain=1):
    # The repeated decimal sectors of a tool are identical by construction.
    return cut(piece, length, gain=gain).at(turn)


def fitting(tag, *, split=True, retreat=False):
    """Assembly settings, made once. All subsequent motions turn paired rings.

    The removable series of unit sectors is an experimental substitute for
    the fixed and movable studs. No cam is altered when a dividend changes.
    'retreat' shifts the C boundary to test 99 minus the displayed pair.
    """
    if not isinstance(tag, int) or not 1 <= tag <= 89:
        raise ValueError("set one of the nine table prefixes")
    t, u = divmod(tag, 10)
    setting = t + (u != 0 or retreat)
    length = (10-u if retreat else 1 if u == 0 else 11-u)
    items = [Mount('NU', 10-u, -1), Mount('CU', length, length-1)]
    if split:
        items.extend((Mount('NW', 1, t), Mount('ND', 1, t+1),
                      Mount('CW', 1, -setting), Mount('CD', 1, -setting-1)))
    else:
        items.extend((Mount('NB', 1, t), Mount('CB', 1, -setting)))
    return tuple(items)


def position(mounts, h, l, gain=1):
    return {m.piece: m.touch(h, l, gain).position for m in mounts}
