"""An adjacent lifter can put a wire out of line before it bears.

The input is the rise of each guided plate, including inactive ones. The
calculation has no digits, priority logic or feedback from the quotient.
An experimental face coupling measures the usefulness of the final lift.
"""
from __future__ import annotations

from dataclasses import dataclass
from math import asin, degrees, hypot, isfinite, sin, sqrt
from typing import NamedTuple

from contact import Interference


@dataclass(frozen=True)
class Link:
    front: float = 159.5  # distance to the movable w
    rear: float = 27.5    # distance to a tangential slide with a radial slot
    pin: float = 3.5      # roller on the neighbouring rising stem
    slack: float = .30
    start: float = 1.8
    stop: float = 11.3
    travel: float = 3.45  # rear displacement on the dwell
    gap: float = 13.5     # initial height from our plate stem to our w
    wire: float = 6.5
    stock: float = 2.0    # available relief along the radial slot
    guide: float = 24.0   # projection of w below its guide
    spring: float = 1.5   # travel at w before taking up the test load
    stand: float = 3.0    # distance to the first tooth face
    depth: float = 10.0   # depth of the coupling dogs
    bearing: float = 6.0  # flank overlap required to use the load
    width: float = .42    # fraction of a pitch occupied by each dog

    def __post_init__(self):
        if not (0 < self.start < self.stop < 31 and
                0 <= self.slack and 0 <= self.travel < self.rear and
                min(self.front, self.pin, self.wire, self.guide) > 0 and
                min(self.spring, self.stand, self.gap, self.stock) >= 0 and
                0 < self.bearing <= self.depth and 0 < self.width < .5):
            raise ValueError("invalid linkage")

    def profile(self):
        y = -self.pin
        return ((-8., y-self.slack), (self.start, y-self.slack),
                (self.stop, y+self.travel), (40., y+self.travel))


TRIAL = Link()


class Contact(NamedTuple):
    rear: float
    z: float
    y: float
    # Unit normal at the roller, expressed in axial and lateral coordinates.
    nz: float
    ny: float


def slide(z, part=TRIAL):
    """Minimum tangent displacement clearing every segment of a solid shoe.

    For a segment y = y0 + m(x-x0), maximise y + sqrt(R²-(x-z)²)
    over the portion under a finite round pin. Include the two end caps
    even at the joins. A light return spring bears against a zero stop.
    """
    if not isfinite(z) or not 0 <= z <= 34:
        raise Interference("pin runs off the shoe")
    R = part.pin
    line = part.profile()
    result = Contact(0., z, -R, 0., 0.)
    for (x0, y0), (x1, y1) in zip(line, line[1:]):
        if z+R < x0 or z-R > x1:
            continue
        m = (y1-y0)/(x1-x0)
        x = max(x0, min(x1, z+R*m/hypot(1, m)))
        y = y0+m*(x-x0)
        d = sqrt(max(0., R*R-(x-z)**2))
        if y+d > result.rear:
            result = Contact(y+d, x, y, (z-x)/R, d/R)
    return result


class Coupling(NamedTuple):
    stroke: float
    overlap: float
    slack: float
    useful: bool


def couple(w, phase=0., part=TRIAL):
    """Axial dogs on coaxial hubs. Phase in pitches about slot centre."""
    if not isfinite(phase) or not isfinite(w) or w < 0:
        raise ValueError("coupling pose")
    stroke = max(0., w-part.spring)
    overlap = max(0., stroke-part.stand)
    gap = .5-part.width-abs(phase-round(phase))
    if overlap > 1e-9 and gap < -1e-9:
        raise Interference("dog ends meet before entry")
    if overlap > part.depth + 1e-9:
        raise Interference("coupling bottoms in its slots")
    return Coupling(stroke, overlap, gap, overlap >= part.bearing-1e-9)


class Signal(NamedTuple):
    z: float
    rear: float
    angle: float
    miss: float  # signed radial gap between the unchamfered stem ends
    w: float
    drive: Coupling

    @property
    def degrees(self):
        return degrees(self.angle)


def signal(z, other, phase=0., part=TRIAL):
    """Rise of one receiver with its actual neighbour, including zero input."""
    if not isfinite(z) or z < 0:
        raise ValueError("plate travel")
    delta = slide(other, part).rear
    if delta >= part.rear:
        raise Interference("lost tail pin")
    theta = asin(delta/part.rear)
    relieve = part.rear-sqrt(part.rear**2-delta**2)
    if relieve > part.stock:
        raise Interference("pin binds along the slot")
    gap = 2*part.front*sin(theta/2)-2*part.wire
    if z > part.gap+part.guide+1e-9:
        raise Interference("stem at the guide")
    w = max(0., z-part.gap)
    if delta > 1e-9:
        # Even sliding on a bevel is rejected. Require full radial
        # clearance before the two planes become coincident.
        if gap < -1e-9 and z >= part.gap-1e-9:
            raise Interference("side load during withdrawal")
        w = 0.
    return Signal(z, delta, theta, gap, w, couple(w, phase, part))


def first_at(target, part=TRIAL):
    """First donor height giving the specified rear travel."""
    if target <= 0 or target > part.travel+1e-10:
        raise Interference("required withdrawal cannot be reached")
    lo, hi = 0., 34.
    for _ in range(60):
        mid = (lo+hi)/2
        if slide(mid, part).rear >= target-1e-12:
            hi = mid
        else:
            lo = mid
    return hi


def escape(part=TRIAL, extra=0.):
    """Donor travel needed for a positive clearance, before any axial touch."""
    angle = 2*asin((2*part.wire+extra)/(2*part.front))
    return first_at(part.rear*sin(angle), part)


def transmit(plates, *, removed=(), phases=None, part=TRIAL):
    """Nine physical connections. removed names the missing donor pins.

    Log *all* outputs. A failed link must be visible as a second drive.
    A hole in the chain can also let a lower drive through.
    """
    if len(plates) != 9 or any(k not in range(2, 10) for k in removed):
        raise ValueError("nine plates and donor pins numbered 2 to 9")
    phases = phases or {}
    if any(k not in range(1, 10) for k in phases):
        raise ValueError("invalid test hub")
    return tuple(signal(z, 0. if i == 9 or i+1 in removed else plates[i],
                        phases.get(i, 0.), part)
                 for i, z in enumerate(plates, 1))


def available(signals):
    return [i for i, s in enumerate(signals, 1) if s.drive.useful]


def engage(signals):
    """A measuring load. Prevent a partial engagement from counting as zero."""
    chosen = available(signals)
    if len(chosen) > 1:
        raise Interference(f"simultaneous drives {chosen}")
    if any(s.drive.overlap > 1e-9 and not s.drive.useful for s in signals):
        raise Interference("inadequate flank bearing")
    return chosen[0] if chosen else 0
