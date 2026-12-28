"""F/163/1–3. Drive the split wire with the two signed motions in a division.

Labels travel with the table of multiples. The directed switch rules come
from F/161 and the three tables, independently of the choices under test.
Contact determines every preliminary lift. The withdrawal of neighbouring
lifters is a *logical* experiment here. See review.md.
"""
from __future__ import annotations

import argparse
from dataclasses import dataclass
from functools import lru_cache
import hashlib
import json
from pathlib import Path
from typing import NamedTuple

from contact import HERE, REST, STROKE, Stops, bank, raised

CASES = json.loads((HERE / "cases.json").read_text(encoding="utf-8"))


class Motion(NamedTuple):
    tens: int
    units: int

    def figures(self):
        return 10*((-self.tens) % 10) + (-self.units) % 10


@dataclass(frozen=True)
class Setting:
    """Competing readings. No flag depends on the case number."""
    zero_shift: bool = True   # F/161 p16, repeated on p22
    narrow: bool = False      # pp23–24, restrict high route to one figure
    adjacent: bool = False    # p20, one upper wire moved one stop per tooth
    force_zero: bool = False  # p22, take −0 literally


JULY = Setting(zero_shift=False)
REVISED = Setting()
SHORT = Setting(narrow=True)
ADJACENT = Setting(adjacent=True)


def place(divisor):
    """First figure zero, second significant, at least one following place."""
    if not (divisor.isascii() and divisor.isdecimal() and len(divisor) >= 3
            and divisor[0] == "0" and divisor[1] != "0"):
        raise ValueError("divisor must begin with one zero and have at least three digits")
    return 10**(len(divisor)-2)


@lru_cache(maxsize=256)
def labels(divisor):
    scale = place(divisor)
    return tuple(i*int(divisor)//scale for i in range(1, 10))


def unit_stop(u, l, side):
    # A whole decimal cycle ends at Table zero. For C, +U restores
    # a wire withdrawn by +1. When U=1 these are coincident.
    if abs(l) == 10:
        l = 0
    if side == 'N':
        inside = u == 0 or l <= -u or 1 <= l <= 10-u
    elif side == 'C':
        if u == 0:
            u = 10
        inside = u-11 < l <= 0 or u <= l
    else:
        raise ValueError("expected N or C")
    return int(inside)-1


def ten_stop(t, u, h, side, setting):
    """Plan positions: −1 withdrawn, 0 with units, 1 without units.

    Only the *net signed* tooth motion from Table zero is specified.
    Reversals before the release need separate treatment.
    """
    if abs(h) == 10:
        h = 0
    if side == 'N':
        if setting.adjacent and t == 8 and h == 0:
            return 0
        if h <= 0:
            if -h == t:
                return 0
            if -h == t+1 or (not setting.narrow and -h > t+1):
                return 1
        else:
            if h == 10-t:
                return 0
            if h == 9-t:
                return 1
    elif side == 'C':
        # Move both landmarks one tooth when U=0, preserving the
        # distinction between the C unit thresholds 0 and 1.
        t -= int(setting.zero_shift and u == 0)
        if h > 0:
            if h == t+1:
                return 0
            if h == t+2 or (not setting.narrow and h > t+2):
                return 1
        else:
            if h == t-9:
                return 0
            if h == t-8 and (h or setting.force_zero):
                return 1
    else:
        raise ValueError("expected N or C")
    return -1


def setting_for(label, motion, side, setting=REVISED):
    if not 1 <= label <= 89 or any(abs(v) > 10 for v in motion):
        raise ValueError("outside the one-cycle trial")
    t, u = divmod(label, 10)
    return Stops(ten_stop(t, u, motion.tens, side, setting),
                 unit_stop(u, motion.units, side))


def switches(tags, motion, side, setting=REVISED):
    """Assume the unused row is parked. Both sets of solids are still present."""
    poses = [setting_for(tag, motion, side, setting) for tag in tags]
    return tuple((p, REST) if side == 'N' else (REST, p) for p in poses)


def candidates(tags, motion, side, setting=REVISED):
    inputs = (STROKE, 0) if side == 'N' else (0, STROKE)
    return raised(bank(switches(tags, motion, side, setting), *inputs))


def interrupt(first, broken=()):
    """Falsifiable older interpretation. Use a single snapshot, never a cascade."""
    return [k for k in first if k in broken or k+1 not in first]


def single(outputs):
    if len(outputs) > 1:
        raise ValueError(f"multiple outputs remain {outputs}")
    return outputs[0] if outputs else 0


def column(partial):
    return "N" if partial >= 0 else "C"


def displacement(partial, multiple, scale, *, propagate=True):
    """The wheels acting THIS turn supply the displacements for the NEXT.

    Use two separate signed tooth counts. The leading figure is about
    to leave, so sample the second and third places. At a C zero use
    zero and not ten, as on F/163/2 at 6000. Preserve +10 as written.
    """
    if partial < -100*scale or partial >= 100*scale or not 0 <= multiple < 100*scale:
        raise ValueError("working register exceeded")
    def tooth(w):
        a, b = partial//w % 10, multiple//w % 10
        if partial >= 0:
            borrow = int(propagate and partial % w < multiple % w)
            return -a + b + borrow
        carry = int(propagate and partial % w + multiple % w >= w)
        return (-a) % 10 - b - carry
    return Motion(tooth(scale), tooth(scale//10))


def steps(divisor, dividend, select=None, *, setting=REVISED, propagate=True):
    """Free run from two strings. No manuscript answer is passed to the selector."""
    scale, tags = place(divisor), labels(divisor)
    if not (dividend.isascii() and dividend.isdecimal() and len(dividend) >= len(divisor)):
        raise ValueError("give the full dividend with its alignment")
    def logical(motion, side):
        first = candidates(tags, motion, side, setting)
        return first, single(interrupt(first))
    select = select or logical
    width = len(divisor)
    a = int(dividend[:width])
    drive = Motion(-int(dividend[0]), -int(dividend[1]))
    q = 0
    for i, digit in enumerate([*dividend[width:], None], 1):
        side = column(a)
        first, k = select(drive, side)
        signed = k if side == 'N' else -k
        q = 10*q + signed
        r = a - signed*int(divisor)
        next_drive = displacement(a, int(divisor)*k, scale, propagate=propagate)
        yield dict(row=i, display=str(a % (100*scale)).zfill(width),
                   motion=list(drive), first=first, trial=('+' if side == 'N' else '-')+str(k),
                   quotient=str(q), residual=r, nextMotion=list(next_drive))
        if digit is None:
            # Final selector mark has no further row of long division.
            # No additional zero is appended to the actual answer.
            extra_side = column(r)
            first, k = select(next_drive, extra_side)
            yield dict(row=i+1, motion=list(next_drive), first=first,
                       trial=('+' if extra_side == 'N' else '-')+str(k))
            break
        a, drive = 10*r+int(digit), next_drive


def reference(tag_list, motion, side):
    """Independent two-place hypothesis. Never used to move the trial."""
    x = motion.figures()
    limit = x if side == 'N' else 100-x
    return max((i for i, p in enumerate(tag_list, 1) if p <= limit), default=0)


def compare(case, setting=REVISED, select=None):
    """The transcription enters only after all choices have been made."""
    d, v = case['divisor'], case['dividend']
    rows = list(steps(d, v, select, setting=setting))
    errors = []
    for row, expected in zip(rows, [*case['rows'], case['beyond']], strict=True):
        a, h, l, sign = expected.split()
        motion = Motion(*row['motion'])
        if row['motion'] != [int(h), int(l)]:
            errors.append([row['row'], 'movement', h, l, row['motion']])
        if sign != row['trial']:
            errors.append([row['row'], 'trial', sign, row['trial']])
        if a != '-':
            if row['display'] != a[-len(d):]:
                errors.append([row['row'], 'display', a, row['display']])
            if motion.figures() != int(row['display'][:2]):
                errors.append([row['row'], 'position', motion.figures(), row['display']])
    q, r = int(rows[-2]['quotient']), rows[-2]['residual']
    if q != int(case['writtenQuotient']):
        errors.append(['end', 'quotient', case['writtenQuotient'], q])
    if r % 10**len(case['writtenEnd']) != int(case['writtenEnd']):
        errors.append(['end', 'residual', case['writtenEnd'], r])
    if int(v) != q*int(d)+r:
        raise ArithmeticError("division identity lost")
    floor_q, floor_r = divmod(int(v), int(d))
    return dict(source=case['source'], divisor=d, dividend=v, tags=labels(d),
                rows=rows, errors=errors, signedQuotient=str(q), residual=r,
                floorQuotient=str(floor_q), remainder=floor_r)


def december(setting):
    case = CASES['december']
    tags = labels(case['divisor'])
    results = []
    for i, row in enumerate(case['rows'], 1):
        label, *values = map(int, row.split())
        if label != tags[i-1]:
            raise ValueError("check December labels against table")
        for value in values:
            # Only end positions were given. Use the negative way round.
            drive = Motion(-(value//10), -(value % 10))
            first = candidates(tags, drive, 'C', setting)
            outputs = interrupt(first)
            results.append(dict(figures=value, expected=i, first=first,
                                outputs=outputs, match=outputs == [i]))
    return results


def verify_study(folder):
    for case in [*CASES["july"], CASES["december"]]:
        if hashlib.sha256((folder/case['study']).read_bytes()).hexdigest() != case['sha256']:
            raise ValueError(f"Study bytes differ for {case['source']}")


def supplied(case, setting):
    """Test readings independently, including those which jam a free run."""
    tags = labels(case["divisor"])
    for i, line in enumerate([*case["rows"], case["beyond"]], 1):
        a, t, u, trial = line.split()
        motion = Motion(int(t), int(u))
        side = 'C' if trial[0] == '-' else 'N'
        first = candidates(tags, motion, side, setting)
        outputs = interrupt(first)
        k = abs(int(trial))
        yield dict(row=i, display=a, trial=trial, first=first, outputs=outputs,
                   match=outputs == ([k] if k else []))


def evidence():
    results = [compare(c) for c in CASES['july']]
    both = [(case['source'], row['row'], row['first'])
            for case in results for row in case['rows'][:-1] if len(row['first']) > 1]
    readings = {}
    for key, setting in [('July columns', JULY), ('zero shift', REVISED),
                         ('single figures', SHORT), ('one adjacent step at T8', ADJACENT)]:
        readings[key] = dict(
            givenMovements={case['source']: [r for r in supplied(case, setting) if not r['match']]
                            for case in CASES['july']},
            decemberFailures=[r for r in december(setting) if not r['match']])
    return dict(july=results, moreThanOne=len(both), readings=readings,
                december=december(REVISED))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--photos", type=Path)
    parser.add_argument("--check", action="store_true")
    args = parser.parse_args()
    if args.photos:
        verify_study(args.photos)
        print("Four photographed worksheets confirmed.")
    report = evidence()
    snapshot = HERE / 'comparison.json'
    data = json.dumps(report, ensure_ascii=False, indent=2) + "\n"
    if args.check:
        if data != snapshot.read_text(encoding='utf-8'):
            raise SystemExit("Comparison changed. Inspect before regenerating.")
    else:
        snapshot.write_text(data, encoding="utf-8", newline="\n")
    for result in report["july"]:
        print(result['source'], len(result['rows'])-1, 'places.',
              result['signedQuotient'], result['residual'], 'differences', result['errors'])
    print("Multiple preliminary responses in", report['moreThanOne'], 'working rows.')
    for title, study in report['readings'].items():
        print(title, 'December differences', [e['figures'] for e in study['decemberFailures']])
