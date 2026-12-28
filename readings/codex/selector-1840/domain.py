"""Limits of the July and December trials on nonnegative integers.

A signed partial dividend P is in [-10d,10d).  For a negative P, put
z = -P-1. Thus the complement *display* has the same width as the positive
display. The two candidates differ in whether the comparison uses the
leading places of z (F/178) or those places plus one (F/161, v12).
The interval audit never uses the manuscript expected digits.
"""
from __future__ import annotations

import argparse
from collections import Counter
import json
from itertools import product
from typing import NamedTuple

from contact import HERE, REST, STROKE, held
from replay import (REVISED, SHORT, Motion, candidates, interrupt, labels, place,
                    setting_for, single)

TWO = "100-x"
ONE = "99-x"


class Interval(NamedTuple):
    lo: int
    hi: int

    def shift(self):
        return Interval(10*self.lo, 10*self.hi + 9)

    def offset(self, amount):
        return Interval(self.lo+amount, self.hi+amount)

    @property
    def size(self):
        return self.hi-self.lo+1


def merge(parts):
    """Union of closed integer intervals. Touching neighbours leave no gap."""
    out = []
    for lo, hi in sorted(parts):
        if hi < lo:
            raise ValueError("empty interval")
        if not out or lo > out[-1].hi+1:
            out.append(Interval(lo, hi))
        elif hi > out[-1].hi:
            out[-1] = Interval(out[-1].lo, hi)
    return out


class Band(NamedTuple):
    source: Interval
    pair: int
    digit: int
    residual: Interval


def pair_and_side(partial, scale, policy):
    if policy not in (TWO, ONE):
        raise ValueError("choose a dated rule")
    if partial >= 0:
        return partial//scale, "N"
    return (-partial-1)//scale + int(policy == TWO), "C"


def estimate(d, scale, pair):
    """Independent arithmetic check, never the source of a rocker angle."""
    return min(9, ((pair+1)*scale - 1)//d)


def bands(d, scale, policy):
    """Partition at every change of the two visible figures, both signs."""
    if not scale <= d < 10*scale:
        raise ValueError("align the divisor")
    tags = tuple(k*d//scale for k in range(1, 10))
    for sign in (-1, 1):
        for start in range(0, 10*d, scale):
            end = min(start+scale, 10*d)-1
            x = Interval(start, end) if sign > 0 else Interval(-end-1, -start-1)
            pair, _ = pair_and_side(x.lo, scale, policy)
            # The counter proves a prefix of mathematical candidates here.
            # The independent contact check includes smaller, shorter runs.
            k = sum(t <= pair for t in tags)
            if (pair != pair_and_side(x.hi, scale, policy)[0] or
                    k != estimate(d, scale, pair)):
                raise ArithmeticError("band crosses a digit change")
            yield Band(x, pair, sign*k, x.offset(-sign*k*d))


def unsafe(d, residual):
    return residual.lo < -d or residual.hi >= d


def reach(d, scale, transitions):
    """Can a padded start reach an unsafe state?

    Begin with any first group 0... (also permits leading quotient zeros).
    A following figure is completely free. Thus every point in the expansion
    [10a,10b+9] really is reached from [a,b]. Work to closure or a witness.
    """
    starts = [Interval(0, 10*scale-1)]
    history = []
    while True:
        history.append(starts)
        images = []
        for source, _, digit, _ in transitions:
            for a, b in starts:
                if a > source.hi:
                    break
                x = Interval(max(a, source.lo), min(b, source.hi))
                if x.hi < x.lo:
                    continue
                residual = x.offset(-digit*d)
                if unsafe(d, residual):
                    p = x.lo if residual.lo < -d else max(x.lo, (digit+1)*d)
                    return witness(d, scale, history, transitions, p)
                images.append(residual.shift())
        new = merge(starts + images)
        if new == starts:
            return None
        starts = new


def witness(d, scale, history, transitions, p):
    """Walk backwards to an actual input string. No free remainder is assumed."""
    tail = []
    for visited in reversed(history[:-1]):
        prev_r, rem = divmod(p, 10)
        tail.append(str(rem))
        p = next(prev_r+t.digit*d for t in transitions
                 if t.residual.lo <= prev_r <= t.residual.hi
                 and any(lo <= prev_r+t.digit*d <= hi for lo,hi in visited))
    if not 0 <= p < 10*scale:
        raise ArithmeticError("unreachable initial group")
    return str(p).zfill(len(str(scale))+1)+''.join(reversed(tail))


def run(divisor, dividend, policy, *, contact=False):
    """Compare arithmetic and contact trials. Stop if a step loses the bound."""
    d = int(divisor)
    scale = place(divisor)
    width = len(divisor)
    if not (dividend.isascii() and dividend.isdecimal() and len(dividend) >= width):
        raise ValueError("supply a full first group")
    p = int(dividend[:width])
    if not 0 <= p < 10*d:
        raise ValueError("first group exceeds a single digit")
    q = 0
    rows = []
    for digit in [*dividend[width:], None]:
        x = (p % (100*scale))//scale
        y, side = pair_and_side(p, scale, policy)
        if contact:
            if side == 'C' and policy == TWO:
                if x < 10:
                    raise ValueError("C tens zero is outside this lift test")
                line, entry = 'C', x
            else:
                line, entry = 'N', y
            # A prescribed negative approach in this bench comparison.
            # Signed dynamics of the July cases are checked separately.
            drive = Motion(-(entry//10), -(entry % 10))
            first = candidates(labels(divisor), drive, line, SHORT)
            k = single(interrupt(first))
        else:
            k = estimate(d, scale, y)
            first = None
        signed = k if p >= 0 else -k
        q = q*10 + signed
        r = p-signed*d
        rows.append(dict(display=str(p % (100*scale)).zfill(width), partial=p, pair=y,
                         first=first, digit=('+' if p >= 0 else '-')+str(k),
                         residual=r, quotient=str(q)))
        if not -d <= r < d:
            return dict(rows=rows, complete=False, violation=len(rows))
        if digit is None:
            break
        p = r*10+int(digit)
    fix = int(r < 0)
    if (q-fix, r+fix*d) != divmod(int(dividend), d):
        raise ArithmeticError("correction failed")
    return dict(rows=rows, complete=True, quotient=str(q-fix), remainder=r+fix*d,
                corrected=bool(fix))


def observation(tag, motion, side, setting):
    """Exercise the rigid guides and pins. No digit comparison decides a lift."""
    stops = setting_for(tag, motion, side, setting)
    if side == 'N':
        lift = held(stops, REST).solve(STROKE, 0)
    else:
        lift = held(REST, stops).solve(0, STROKE)
    return lift.output > 0


def gates():
    """Factor the contact audit into individual settings and their ordered runs.

    Enumerate both signed approaches to each visible figure and a full
    turn either way for zero. Exclude C with a zero high figure only.
    """
    pairs = Counter()
    for setting, side, h, l in product((SHORT, REVISED), 'NC', range(-10,11), range(-10,11)):
        name = 'oneFigure' if setting == SHORT else 'extended'
        motion = Motion(h,l)
        x = motion.figures()
        if side == 'C' and x < 10:
            continue
        target = x if side == 'N' else 100-x
        group = (target - int(side == 'C'))//10
        extended = setting == REVISED and (h < 0 if side == 'N' else h > 0) and abs(h) < 10
        for tag in range(1, 90):
            t = (tag-int(side == 'C'))//10
            # This is the prediction under test, independent of formation
            # of the stop or the contact paths.
            predicted = tag <= target and (extended or t >= group-1)
            if observation(tag, motion, side, setting) != predicted:
                raise ArithmeticError((setting, side, tag, motion, predicted))
            pairs[name+side] += 1
    return dict(pairs)


def compare_gate_interval(d, scale, t, tags, policy):
    """A surviving mathematical candidate must be inside the last two groups."""
    negative = t.source.hi < 0
    if negative and policy == TWO and t.pair > 90:
        # The zero-tens exclusion follows separately by forward induction.
        return False
    offset = int(negative and policy == TWO)
    k = abs(t.digit)
    if k and (tags[k-1]-offset)//10 < (t.pair-offset)//10-1:
        raise ArithmeticError(f"short cams lost last candidate at {d}, {t}")
    return True


def sweep(scales=(10,100,1000)):
    results = []
    for scale, policy in product(scales, (TWO, ONE)):
        count = Counter()
        examples = []
        possible = []
        reachable = []
        for d in range(scale, 10*scale):
            count["divisors"] += 1
            tags = tuple(k*d//scale for k in range(1, 10))
            if not all(b > a for a,b in zip(tags, tags[1:])):
                raise ArithmeticError("tags must increase")
            part = list(bands(d, scale, policy))
            count['bands'] += len(part)
            if sum(t.source.size for t in part) != 20*d:
                raise ArithmeticError("incomplete partition")
            failed = False
            for t in part:
                count['signedInputs'] += t.source.size
                if compare_gate_interval(d, scale, t, tags, policy):
                    count['gatesCovered'] += t.source.size
                if (policy == TWO and t.source.hi < 0 and t.pair <= 90 and
                        t.residual.lo < -9*scale):
                    raise ArithmeticError("unreachable C tens zero proof failed")
                if not unsafe(d, t.residual):
                    continue
                failed = True
                if t.source.lo >= 0 or t.residual.lo < -d or policy == ONE or d >= 2*scale-1:
                    raise ArithmeticError("outside the candidate failure domain")
                count['overflowInputs'] += t.residual.hi-max(d,t.residual.lo)+1
            # Pure remainder test derived from the first point in each
            # comparison group. It has no search over input dividends.
            formula = any(k*d % scale > d-scale for k in range(2, 10)) if policy == TWO else False
            if failed != formula:
                raise ArithmeticError(f"remainder criterion fails for {d}")
            if not failed:
                continue
            possible.append(d)
            start = reach(d, scale, part)
            if start is not None:
                reachable.append(d)
                res = run('0'+str(d), start, policy)
                if res['complete'] or not run('0'+str(d), start, ONE)['complete']:
                    raise ArithmeticError(f"invalid witness for {d}")
                if len(examples) < 3 or d == possible[-1] == 2*scale-2:
                    examples.append(dict(divisor=d, dividend=start, last=res['rows'][-1]))
        count.update(unsafeDivisors=len(possible), unsafeFromPaddedStart=len(reachable))
        results.append(dict(scale=scale, policy=policy, counts=dict(count),
                            examples=examples, unsafeButUnreachable=sorted(set(possible)-set(reachable))))
    return results


def report():
    return dict(contactSettings=gates(), domains=sweep(),
                boundary={k:run('011', '0209', k, contact=True) for k in (TWO, ONE)})


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true")
    args = parser.parse_args()
    result = report()
    snapshot = HERE / 'domain.json'
    data = json.dumps(result, indent=2, ensure_ascii=False) + '\n'
    if args.check:
        if data != snapshot.read_text(encoding="utf-8"):
            raise SystemExit("Signed range audit changed")
    else:
        snapshot.write_text(data, encoding="utf-8", newline="\n")
    print(result["contactSettings"])
    for row in result['domains']:
        print(row['scale'], row['policy'], row['counts'])
