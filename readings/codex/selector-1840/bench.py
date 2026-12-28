"""Two layouts of the 1840 selector. From two shaft angles to a trial train.

No answer or ordinal comparison is used to suppress competing drives. The
readout refuses a tie. Table mounting, lift axis, timing and arithmetic are
still commands. See bank.md for evidence and limits.
"""
from __future__ import annotations

from dataclasses import dataclass, replace
from functools import lru_cache
from math import isfinite
from typing import NamedTuple

import cams
from contact import (KEYS, LINES, NOMINAL, STROKE, Interference,
                     Solution, Station, Stops, add, station)
from intercept import Signal, TRIAL, available, engage, transmit
from replay import Motion, column, displacement, labels, place


@dataclass(frozen=True)
class Layout:
    split: bool = True
    sleeve: float = 8.5
    post_shift: float = 44.
    pad: tuple = (62., 139., 236., 284.)
    retreat: bool = False   # change only the C mounting
    gain: int = 1          # tooth motion to cam motion

    def posts(self):
        return {"post"+k: (add(line.axis, (self.post_shift, 0)), 15.75)
                for k, line in LINES.items()}

    def tips(self):
        return replace(NOMINAL, guide_radius=self.sleeve)


SEPARATE = Layout()
COMPACT = Layout(False, 10., 0., (62., 119., 239., 284.))
ORIGINAL_SIZE = replace(COMPACT, sleeve=10.5)
DOUBLE = replace(COMPACT, gain=2)


class Lock(NamedTuple):
    depth: float
    offset: float
    seat: int


def comb(piece, s):
    """Tangential section of a V notch and an entering point.

    Unroll the rack at radius 155. A notch is 6 wide and 3 deep, with
    straight flanks. A narrow point is pushed in by 2.5. This checks
    that the lock can enter. It does not snap the lever to a stop.
    """
    line = LINES[piece[0]]
    arm = line.unit if piece[1] == 'U' else line.ten
    cuts = {'U': (-1, 0), 'W': (-1, 0), 'B': (-1, 0, 1),
            'D': (1, 2)}[piece[1]]
    offset, ix = min((155.*arm.step*abs(s-a), a) for a in cuts)
    return Lock(max(0., 3.-offset), offset, ix)


class Setting(NamedTuple):
    pos: dict[str, float]
    eyes: Station

    def lock(self):
        for k, s in self.pos.items():
            lock = comb(k, s)
            if lock.depth < 2.5-1e-9:
                raise Interference(f"{k} lock has room for only {lock.depth:.3f}")


def assemble(pos, layout=SEPARATE, *, remove=(), offsets=None, clearance=None):
    """Place the measured rockers. Try every cross-line contact at the seam."""
    t = 'W' if layout.split else 'B'
    stops = [Stops(pos[k+t], pos[k+'U']) for k in KEYS]
    extra = [pos[k+'D'] for k in KEYS] if layout.split else None
    eyes = station(*stops, c=clearance or layout.tips(), independent=extra,
                   posts=layout.posts(), pad=layout.pad, remove=remove,
                   offsets=offsets, receiver=False)
    return Setting(pos, eyes)


@lru_cache(maxsize=256)
def mounts(tag, layout):
    return cams.fitting(tag, split=layout.split, retreat=layout.retreat)


@lru_cache(maxsize=1024)
def align(rings, h, l, layout):
    return assemble(cams.position(rings, h, l, layout.gain), layout)


class Result(NamedTuple):
    lifts: tuple[Solution, ...]
    outputs: tuple[Signal, ...]

    @property
    def first(self):
        return [i for i, frame in enumerate(self.lifts, 1)
                if frame.travel['plate'] > 1e-8]

    @property
    def drives(self):
        return available(self.outputs)

    def read(self):
        return self.first, engage(self.outputs)


def stroke(settings, number=0., complement=0., *, part=TRIAL, removed=(),
           phases=None, delay=None):
    if len(settings) != 9 or any(not isfinite(z) or z < 0 for z in (number, complement)):
        raise ValueError("nine stations, nonnegative lifts")
    if delay and any(k not in range(1, 10) for k in delay):
        raise ValueError("invalid delay station")
    lifts = []
    for i, pose in enumerate(settings, 1):
        pose.lock()
        lag = (delay or {}).get(i, 0.)
        if not isfinite(lag) or lag < 0:
            raise ValueError("only a nonnegative delay")
        lifts.append(pose.eyes.solve(max(0., number-lag), max(0., complement-lag)))
    plates = [s.travel['plate'] for s in lifts]
    return Result(tuple(lifts), transmit(plates, part=part, phases=phases, removed=removed))


@dataclass(frozen=True)
class Bank:
    tags: tuple
    layout: Layout = SEPARATE

    def __post_init__(self):
        if len(self.tags) != 9:
            raise ValueError("nine labels")
        for p in self.tags:
            mounts(p, self.layout)

    @classmethod
    def table(cls, divisor, layout=SEPARATE):
        return cls(labels(divisor), layout)

    def pose(self, h, l):
        if not all(isfinite(x) for x in (h, l)):
            raise ValueError("shaft setting")
        return tuple(align(mounts(p, self.layout), h, l, self.layout) for p in self.tags)

    def test(self, motion, side, height=STROKE, **kw):
        if side not in KEYS:
            raise ValueError("choose a lift")
        pair = (height, 0) if side == 'N' else (0, height)
        return stroke(self.pose(*motion), *pair, **kw)

    def choose(self, motion, side):
        return self.test(motion, side).read()

    def nines(self, motion, side):
        """One-set variant. The sign commands the way round for each place.

        On C, advance each figure of the dividend to 9, independently.
        This transform reduces to 9 minus that figure, with no cross carry.
        The Number path alone is connected.
        """
        if side == 'C':
            motion = Motion(*(-9 + (-v) % 10 for v in motion))
        elif side != 'N':
            raise ValueError("choose a side")
        return self.choose(motion, 'N')


class Rig:
    """One bank. Commands are rejected in the wrong mechanical state."""

    def __init__(self, bank):
        self.bank = bank
        self.pose = self.bank.pose(0, 0)
        self.motion = Motion(0, 0)
        self.locked = False
        self.height = 0.
        self.side = None

    def move(self, motion):
        if self.locked or self.height:
            raise Interference("cannot turn a set with its lock or lift in")
        pose = self.bank.pose(*motion)
        for setting in pose:
            setting.eyes.solve()
        self.pose, self.motion = pose, motion

    def lock(self):
        for pose in self.pose:
            pose.lock()
        self.locked = True

    def release(self):
        if self.height:
            raise Interference("lift is up")
        self.locked = False

    def lift(self, side, z):
        if side not in KEYS or not self.locked:
            raise Interference("select a locked axis")
        if self.height and self.side != side:
            raise Interference("two lifting axes at once")
        result = stroke(self.pose, z if side == 'N' else 0., z if side == 'C' else 0.)
        self.height, self.side = z, side
        return result


def alternating(divisor, dividend, turns, layout=SEPARATE):
    """Drive the working window on F/167/1. No control from written digits.

    A setting survives transfer turns. During return to Table zero the
    alternative bank can acquire its two movements. We prescribe the
    within-turn sequencing and use ideal arithmetic for the dividend.
    """
    table = Bank.table(divisor, layout)
    sets = {i:Rig(table) for i in ("1", "2")}
    scale = place(divisor)
    value = int(dividend[:len(divisor)])
    motion = Motion(-int(dividend[0]), -int(dividend[1]))
    digits = iter(dividend[len(divisor):])
    q, count, elapsed = 0, 0, 0
    events = []
    for line in turns:
        turn, duration, new, old, _ = line.split()
        record = dict(turn=int(turn), units=int(duration), start=elapsed)
        elapsed += int(duration)
        if new == old and new != '-':
            raise Interference("same set cannot load and reset")
        if old != '-':
            rig = sets[old]
            side = column(value)
            if rig.motion != motion:
                raise Interference("wrong stored setting")
            # Sample rise, load, return. Continuous clearance bounds
            # are checked separately, including the first contact.
            for z in [3., 12., 17., 18., STROKE]:
                result = rig.lift(side, z)
            first, k = result.read()
            trial = k if side == 'N' else -k
            q = q*10 + trial
            count += 1
            r = value-trial*int(divisor)
            record.update(uses=int(old), place=count, first=first,
                          trial=('+' if side == 'N' else '-')+str(k),
                          motion=list(motion), quotient=str(q), residual=r)
            motion = displacement(value, k*int(divisor), scale)
            value = r*10+int(next(digits))
            for z in [18., 17., 12., 3., 0.]:
                rig.lift(side, z)
            rig.release()
        if new != '-':
            if sets[new].locked:
                raise Interference("unread setting would be overwritten")
            record.update(sets=int(new), prepare=list(motion))
        # Simultaneous opposed moves represented by their end states.
        # Neither set is lifted here. Timing inside the turn is open.
        if old != '-':
            sets[old].move(Motion(0, 0))
        if new != '-':
            sets[new].move(motion)
            sets[new].lock()
        record['holding'] = {k:list(r.motion) for k, r in sets.items() if r.locked}
        if len(record['holding']) != 1:
            raise Interference("lost or duplicated pending comparison")
        events.append(record)
    return dict(elapsed=elapsed, registered=count, turns=events)
