"""Independent checks for the guided-contact model and gear hypothesis."""
from dataclasses import replace
from fractions import Fraction as Q
from itertools import product
from math import dist, pi
import unittest

from audit import STATES, command, pose, row, count_banks
from contact import (
    DRAWING, KEYS, LINES, NOMINAL, REST, Interference, Stops,
    bank, face_fraction, pair, raised, reconstruct, station,
)
from superpose import solve, train
from sweep import guides


def reference(s, stroke, c):
    """Prediction deduced from the measured plan, outside the contact solver."""
    if s.ten == 1:
        return max(0, stroke - c.direct)
    if s.ten == 0 and s.unit == 0:
        return max(0, stroke - c.foot - c.split)
    return 0


class DrawingTests(unittest.TestCase):
    def test_pivot_discrimination(self):
        for f, pivot, other in [("7", "q", "n"), ("8", "n", "q")]:
            data = DRAWING["A082"][f]
            self.assertLess(data["about_"+pivot]["spread"], .31)
            self.assertGreater(data["about_"+other]["spread"], 3.8)

    def test_rigid_swing_and_held_out_detail(self):
        for k, line in LINES.items():
            for i, dot in enumerate(line.ten.target, -1):
                self.assertLess(dist(line.ten.at(i), dot), .32)
            self.assertLess(dist(line.ten.at(1), line.high), .45)
            self.assertLess(dist(line.unit.at(0), line.low), .68)
            self.assertLess(max(DRAWING["details"]["errors"][k]), 1.13)
            wrong = reconstruct(k, wrong_pivot=True).ten
            self.assertGreater(max(dist(wrong.at(i), d)
                                   for i, d in enumerate(wrong.target, -1)), 1.85)
        # Keep the questionable lower dot visible.
        self.assertGreater(dist(LINES["C"].unit.at(-1), LINES["C"].unit.target[0]), 2)

    def test_arc_minimum_against_dense_swing(self):
        for level, (gap, a, b) in guides().items():
            arms = [getattr(LINES[k], level) for k in KEYS]
            self.assertAlmostEqual(dist(arms[0].at(a), arms[1].at(b)), gap)
            hi = 1 if level == "ten" else 0
            samples = [[arm.at(i/200) for i in range(-200, hi*200+1)] for arm in arms]
            brute = min(dist(x, y) for x in samples[0] for y in samples[1])
            self.assertGreaterEqual(brute+1e-10, gap)
            self.assertLess(brute-gap, .001)
        self.assertTrue(20.8 < guides()["ten"][0] < 20.82)

    def test_two_diameters(self):
        for slice_ in DRAWING["A083"]:
            self.assertTrue(all(13 <= w <= 14 for w in slice_["widths"]))
        self.assertLess(max(abs(v) for v in DRAWING["A084"]["pitch_gaps"].values()), .5)
        self.assertEqual({round(v) for v in DRAWING["A084"]["arc_relative"]}, {13})


class WireTests(unittest.TestCase):
    def test_guided_end_contact(self):
        # Common axis, edge only, line tangency and a clean miss.
        self.assertEqual(face_fraction(0, 5), 1)
        self.assertEqual(face_fraction(10, 5), 0)
        self.assertAlmostEqual(face_fraction(5, 5), 2/3 - 3**.5/(2*pi))
        e = pair("a", "b", {"a": (0, 0), "b": (12, 0)}, 1)
        self.assertEqual(e.area, 0)
        self.assertEqual(e.lost, 3)
        for d in (13, 30):
            self.assertIsNone(pair("a", "b", {"a": (0, 0), "b": (d, 0)}, 1))

    def test_all_locked_pairs(self):
        for c, jams in ((NOMINAL, 4), (replace(NOMINAL, guide_radius=10), 0)):
            blocked = []
            for a, b in product(STATES, repeat=2):
                model = station(a, b, c=c)
                try:
                    model.solve()
                except Interference:
                    blocked.append((a, b))
                    self.assertEqual((a.ten, b.ten), (1, 1))
                    continue
                self.assertTrue(all(e.area >= .72 for e in model.edges))
                self.assertTrue(all(item[2] > 5 for item in model.misses))
                for n, h in product((0, 2.99, 3, 3.5, 5, 17.5, 18, 30), repeat=2):
                    s = model.solve(n, h)
                    upper = [reference(settings, z, c) for settings, z in ((a, n), (b, h))]
                    for k, pos, z, y in zip(KEYS, (a, b), (n, h), upper):
                        self.assertAlmostEqual(s.travel["ten"+k], y)
                        self.assertAlmostEqual(s.travel["unit"+k],
                                               max(0, z-c.foot) if pos.unit == 0 else 0)
                    self.assertAlmostEqual(s.output, max(0, max(upper)-c.plate-c.output))
                    for e in model.edges:
                        self.assertGreaterEqual(s.travel[e.target]+e.lost+1e-10, s.travel[e.source])
                    for p, lift in s.travel.items():
                        if lift > 0 and p not in model.active:
                            self.assertTrue(any(x.target == p for x in s.engaged))
            self.assertEqual(len(blocked), jams)

    def test_rise_hold_return_and_witness(self):
        for k, state in product(KEYS, STATES):
            model = station(*pose(k, state))
            values = [model.solve(*command(k, t/10)) for t in range(301)]
            self.assertEqual(values[0].output, 0)
            for i, s in enumerate(values):
                self.assertAlmostEqual(s.output, max(0, reference(state, i/10, NOMINAL)-14.5))
                if s.output:
                    self.assertIn(s.witness["w"][0], model.active)
                    self.assertAlmostEqual(s.output, i/10 - sum(e.lost for e in s.engaged
                                            if e.target in s.witness["w"][1:]))
            returned = [model.solve(*command(k, z/10)) for z in range(300, -1, -1)]
            self.assertEqual(values, returned[::-1])

    def test_removal_and_misses(self):
        for k in KEYS:
            self.assertEqual(row(k, Stops(0, 0))["without"], {"low": 0, "high": 12})
            self.assertEqual(row(k, Stops(1, -1))["without"], {"low": 12.5, "high": 0})
            self.assertTrue(row(k, REST)["overlap"])
            self.assertEqual(row(k, REST)["lift"]["w"], 0)
            with self.assertRaises(Interference):
                station(*pose(k, Stops(0, 1))).solve(*command(k))
            with self.assertRaises(Interference):
                station(*pose(k, Stops(0, 0))).solve(*command(k, 40))
            no_lift = station(*pose(k, Stops(0, 0)), offsets={"low"+k: (-20, 0)})
            self.assertEqual(no_lift.solve(*command(k)).output, 0)

    def test_cross_contact_is_possible_if_misplaced(self):
        # Deliberately move a number foot to the other line and free the
        # corresponding space. This catches accidental name-based gating.
        delta = tuple(y-x for x, y in zip(LINES["N"].low, LINES["C"].low))
        m = station(REST, Stops(0, 0), offsets={"lowN": delta}, remove=("lowC",))
        out = m.solve(number=30)
        self.assertEqual(out.witness["w"], ("lowN", "unitC", "tenC", "plate", "w"))

    def test_alternate_unit_levels(self):
        lines = {k: reconstruct(k, other_unit=True) for k in KEYS}
        for k, state in product(KEYS, STATES):
            s = station(*pose(k, state), lines=lines).solve(*command(k))
            self.assertEqual(s.output, row(k, state)["lift"]["w"])

    def test_response_of_nine_places(self):
        for k in KEYS:
            for mask in range(512):
                # Vary route and irrelevant position. Exercise each index including zero.
                states = [pose(k, STATES[(3 + i % 3) if mask & (1 << i) else i % 3])
                          for i in range(9)]
                out = bank(states, *command(k))
                self.assertEqual(raised(out), [i+1 for i in range(9) if mask & (1 << i)])
            coeff = count_banks([row(k, state) for state in STATES])
            self.assertEqual(sum(coeff), 6**9)
            self.assertEqual(coeff[1], 9*3**9)


class MotionTests(unittest.TestCase):
    def test_superposition(self):
        for i, j in product(range(-9, 10), repeat=2):
            r = train(i, j)
            self.assertEqual(r["carrier"], Q(i-j, 6))
            self.assertEqual(r["number"], Q(i-j, 13))
            self.assertEqual(r["complement"], -Q(i-j, 13))

    def test_wrong_trains(self):
        self.assertNotEqual(train(2, 1, radius=12)["number"], Q(1, 13))
        self.assertNotEqual(train(2, 1, reverse_first=True)["number"], Q(1, 13))
        with self.assertRaisesRegex(ValueError, "Incompatible"):
            train(2, 1, merge_outputs=True)
        with self.assertRaisesRegex(ValueError, "Free shaft"):
            solve([({"x": 1, "y": -1}, 0)])


if __name__ == "__main__":
    unittest.main()
