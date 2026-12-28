"""Guided rigid contacts in the spring 1840 selector, without a digit decoder.

Geometry is in drawing units. In plan x is right and y is down. In elevation z
and displacement increase upwards. Rails can push but cannot pull. The return
is quasi-static under a small downward preload. See experiment.md for limits.
"""
from __future__ import annotations

from dataclasses import dataclass
from functools import lru_cache
from itertools import combinations
import json
from math import acos, atan2, cos, dist, isfinite, pi, sin, sqrt
from pathlib import Path
from typing import NamedTuple

HERE = Path(__file__).resolve().parent
DRAWING = json.loads((HERE / "drawing.json").read_text(encoding="utf-8"))
KEYS = ("N", "C")
XY = tuple[float, float]


def sub(a, b) -> XY:
    return a[0] - b[0], a[1] - b[1]


def add(a, b) -> XY:
    return a[0] + b[0], a[1] + b[1]


def phase(p, origin):
    x, y = sub(p, origin)
    return atan2(x, y)


def swing(p: XY, pivot: XY, angle: float) -> XY:
    x, y = sub(p, pivot)
    return add(pivot, (x*cos(angle) + y*sin(angle), y*cos(angle) - x*sin(angle)))


@dataclass(frozen=True)
class Rocker:
    pivot: XY
    eye: XY
    step: float   # radians per station
    target: tuple[XY, ...]  # held-out dots for checking the rigid swing

    def at(self, station):
        return swing(self.eye, self.pivot, self.step * station)


@dataclass(frozen=True)
class Line:
    unit: Rocker
    ten: Rocker
    low: XY
    high: XY
    axis: XY


def reconstruct(key, other_unit=False, wrong_pivot=False):
    """Use the angle of the marks. Never snap a rotated eye to a target."""
    figures = DRAWING["A082"]
    u, t = (("2", "7") if key == "N" else ("5", "8"))
    if other_unit:
        u = {"2": "3", "5": "4"}[u]
    unit, ten = figures[u], figures[t]
    pins = DRAWING["details"]["pins"][key]
    q = sub(unit["q"], unit["centre"])
    end = sub(unit["end"], unit["centre"])
    dot = sub(pins["dot"], figures["6"]["centre"])
    arm = Rocker(q, end, phase(end, q) - phase(dot, q), (dot, end))
    pin = "q" if (key == "N") != wrong_pivot else "n"
    pivot = sub(ten[pin], ten["centre"])
    dots = tuple(sub(s, ten["centre"]) for s in ten["stops"])
    step = (phase(dots[2], pivot) - phase(dots[0], pivot))/2
    top = Rocker(pivot, dots[1], step, dots)
    axes = [sub(pins[p], figures["6"]["centre"]) for p in ("middle", "right", "lift")]
    return Line(arm, top, *axes)


LINES = {key: reconstruct(key) for key in KEYS}


class Stops(NamedTuple):
    """Locked positions at entry to a lift. Labels describe plan positions."""
    ten: float
    unit: float


REST = Stops(-1, -1)


@dataclass(frozen=True)
class Clearance:
    radius: float = 6.5
    bevel: float = 1.5      # axial height and radial setback, 45 degrees
    foot: float = 3.0
    split: float = 0.5
    direct: float = 3.0
    plate: float = 1.0
    output: float = 13.5
    # Distances between moving extremities and fixed guides at zero lift.
    below_lower: float = 38.0      # foot top to lower guide bottom
    below_upper: float = 39.0      # direct stud to upper guide bottom, conservative
    split_to_guide: float = 38.0  # lower tip to upper guide bottom, conservative
    guide_radius: float = 10.5

    def __post_init__(self):
        if not (0 <= self.bevel < self.radius <= self.guide_radius):
            raise ValueError("Check tip, barrel and guide radii")
        if min(self.foot, self.split, self.direct, self.plate, self.output) < 0:
            raise ValueError("Negative assembly gap")


NOMINAL = Clearance()
STROKE = 30.0


def face_fraction(d, r):
    """Projected overlap of two equal flat faces, divided by one face area."""
    if d >= 2*r:
        return 0.0
    if d <= 0:
        return 1.0
    k = d / (2*r)
    return (2/pi)*(acos(k) - k*sqrt(1-k*k))


@dataclass(frozen=True)
class Edge:
    source: str
    target: str
    lost: float   # displacement consumed before the target starts moving
    d: float = 0
    area: float = 1


def pair(i, j, centres, gap, c=NOMINAL):
    """First contact of guided opposed ends, including possible edge bearing."""
    d = dist(centres[i], centres[j])
    if d >= 2*c.radius:
        return None   # tangency alone cannot transfer axial load
    flat = c.radius - c.bevel
    return Edge(i, j, gap + max(0.0, d - 2*flat), d, face_fraction(d, flat))


class Interference(ValueError):
    """The prescribed movement obstructs a solid part."""


@dataclass(frozen=True)
class Solution:
    travel: dict[str, float]
    witness: dict[str, tuple[str, ...]]
    # All touching edges are retained, even when two supports lift equally.
    engaged: tuple[Edge, ...]

    @property
    def output(self):
        return self.travel["w"]


@dataclass
class Station:
    centres: dict[str, XY]
    edges: tuple[Edge, ...]
    caps: list[tuple[str, str, float]]
    sides: list[tuple[str, str, float]]
    misses: list[tuple[str, str, float]]
    # Two axes with a low finger and a tall finger each. Missing fingers are
    # omitted physically, never simulated by choosing a different answer.
    active: tuple[str, ...]
    targets: tuple[str, ...] = ("unitN", "unitC", "tenN", "tenC", "plate", "w")

    def solve(self, number=0.0, complement=0.0):
        """Least nonnegative lift satisfying all one-sided contact constraints."""
        if not all(isfinite(x) and x >= 0 for x in (number, complement)):
            raise ValueError("Only nonnegative input lifts")
        for a, b, delta in self.sides:
            if delta < -1e-9:
                raise Interference(f"{a} overlaps {b} sideways by {-delta:.3f}")
        command = {"N": number, "C": complement}
        dz = {p: command[p[-1]] for p in self.active}
        witness = {p: (p,) for p in self.active}
        for target in self.targets:
            dz[target] = 0.0
            witness[target] = ()
            for e in self.edges:
                if e.target == target:
                    candidate = dz[e.source] - e.lost
                    if candidate > dz[target]:
                        dz[target] = candidate
                        witness[target] = (*witness[e.source], target)
        for a, b, cap in self.caps:
            if dz[a] > cap + 1e-9:
                raise Interference(f"{a} would hit {b} after {cap:.3f}")
        touching = tuple(e for e in self.edges if dz[e.source] > 0 and
                         abs(dz[e.source] - e.lost - dz[e.target]) < 1e-9)
        return Solution(dz, witness, touching)


def station(number=REST, complement=REST, *, lines=LINES, c=NOMINAL, remove=(),
            offsets=None, independent=None, pad=(62, 119, 239, 284),
            posts=None, receiver=True):
    """Construct both lines in a common space. Consider every axial pairing."""
    p = {}
    for key, stops in zip(KEYS, (number, complement)):
        line = lines[key]
        p["low"+key], p["high"+key] = line.low, line.high
        p["ten"+key] = line.ten.at(stops.ten)
        p["unit"+key] = line.unit.at(stops.unit)
    if independent is not None:
        for key, angle in zip(KEYS, independent, strict=True):
            p["bypass"+key] = lines[key].ten.at(angle)
    for name in remove:
        if name[:-1] not in ("low", "high"):
            raise ValueError("Only lift fingers are removable")
        del p[name]
    for name, offset in (offsets or {}).items():
        p[name] = add(p[name], offset)
    edges, caps, sides, misses = [], [], [], []
    fingers = tuple(k for k in p if k.startswith(("low", "high")))
    units, tens = ("unitN", "unitC"), ("tenN", "tenC")
    if independent is not None:
        tens += ("bypassN", "bypassC")
    for a in (*fingers, *units):
        low, high = a.startswith("low"), a.startswith("high")
        gap = c.foot if low else c.direct if high else c.split
        cap = c.below_lower if low else c.below_upper if high else c.split_to_guide
        for b in (units if low else tens):
            contact = pair(a, b, p, gap, c)
            if contact:
                edges.append(contact)
            else:
                misses.append((a, b, dist(p[a], p[b]) - 2*c.radius))
            # The fixed eye can obstruct travel even on a missed lift. The
            # opposite rod generally protrudes beyond its guide.
            if dist(p[a], p[b]) < c.radius + c.guide_radius:
                caps.append((a, b + " guide", cap))
        if high:
            # The tall stud lies at the height of the lower wire, even at rest.
            sides.extend((a, b, dist(p[a], p[b]) - 2*c.radius) for b in units)
    for group in (units, tens):
        for a, b in combinations(group, 2):
            sides.append((a + " eye", b + " eye", dist(p[a], p[b]) - 2*c.guide_radius))
    if posts:
        for post, (xy, radius) in posts.items():
            for a in (*units, *tens, *fingers):
                allowance = c.radius if a in fingers else c.guide_radius
                sides.append((a, post, dist(p[a], xy) - radius - allowance))
    for a, b in (("lowN", "lowC"), ("highN", "highC")):
        if a in p and b in p:
            sides.append((a, b, dist(p[a], p[b]) - 2*c.radius))
    # Approximate central portion of the plate below fig 1. Only a fully
    # supported head is assumed to deliver a normal load to its underside.
    for a in tens:
        x, y = p[a]
        lft, rgt, top, bottom = pad
        if min(x-lft, rgt-x, y-top, bottom-y) < c.radius:
            raise Interference("Head leaves the assumed yoke bearing area")
        edges.append(Edge(a, "plate", c.plate))
    targets = (*units, *tens, "plate")
    if receiver:
        edges.append(Edge("plate", "w", c.output))
        targets += ("w",)
    return Station(p, tuple(edges), caps, sides, misses, fingers, targets)


@lru_cache(maxsize=64)
def held(number, complement):
    return station(number, complement)


def bank(settings, number=0.0, complement=0.0):
    """Apply one command to nine copies. Return every response, including ties."""
    if len(settings) != 9:
        raise ValueError("A bank has nine independent places")
    return tuple(held(*pair).solve(number, complement) for pair in settings)


def raised(outputs):
    return [i for i, out in enumerate(outputs, 1) if out.output > 1e-9]
