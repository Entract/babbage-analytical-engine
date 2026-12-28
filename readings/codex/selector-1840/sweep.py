"""Closest approach of two guide eyes over independent, continuous swings."""
from __future__ import annotations

from dataclasses import dataclass
from math import dist, hypot, pi, sqrt

from contact import LINES, Rocker, add, phase, sub


@dataclass(frozen=True)
class Arc:
    rocker: Rocker
    lo: float
    hi: float

    @property
    def centre(self):
        return self.rocker.pivot

    @property
    def radius(self):
        return dist(self.centre, self.rocker.eye)

    def at(self, t):
        return self.rocker.at(t)

    def contains(self, t):
        return self.lo - 1e-10 <= t <= self.hi + 1e-10

    def project(self, point):
        """Station on the full circle in the direction of a point."""
        base = phase(self.rocker.eye, self.centre)
        a = phase(point, self.centre)
        return ((a - base + pi) % (2*pi) - pi)/self.rocker.step


def closest(a, b):
    """Minimum distance for the short arcs in the drawing.

    Endpoints, one endpoint plus a normal foot, interior common normals,
    and both circle intersections exhaust candidates for a smooth pair.
    """
    if any(max(abs(x.lo), abs(x.hi))*x.rocker.step >= pi for x in (a, b)):
        raise ValueError("Expected short swings")
    tests = []

    def consider(i, j):
        if a.contains(i) and b.contains(j):
            tests.append((dist(a.at(i), b.at(j)), i, j))

    for i in (a.lo, a.hi):
        for j in (b.lo, b.hi):
            consider(i, j)
        consider(i, b.project(a.at(i)))
    for j in (b.lo, b.hi):
        consider(a.project(b.at(j)), j)
    dx, dy = sub(b.centre, a.centre)
    d = hypot(dx, dy)
    if d:
        ux, uy = dx/d, dy/d
        for sign_a in (-1, 1):
            for sign_b in (-1, 1):
                consider(a.project(add(a.centre, (sign_a*ux, sign_a*uy))),
                         b.project(add(b.centre, (sign_b*ux, sign_b*uy))))
        along = (a.radius**2 - b.radius**2 + d**2)/(2*d)
        height2 = a.radius**2 - along**2
        if height2 >= 0:
            for h in (sqrt(height2), -sqrt(height2)):
                x = add(a.centre, (along*ux - h*uy, along*uy + h*ux))
                consider(a.project(x), b.project(x))
    return min(tests)


def guides(lines=LINES):
    return {name: closest(*(Arc(getattr(lines[k], name), -1, hi) for k in ("N", "C")))
            for name, hi in (("unit", 0), ("ten", 1))}


def closest_pin(arm, begin, end, pin):
    arc = Arc(arm, min(begin, end), max(begin, end))
    station = min(arc.hi, max(arc.lo, arc.project(pin)))
    return dist(arc.at(station), pin), station
