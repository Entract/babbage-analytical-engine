"""Falsifiable checks on the numerical reading, independent of a wheel solver."""
import json
from itertools import product
from math import dist
import random
import unittest

from choose import HERE, N, RECORD, STEP, conclusions, cover, tidy


def inside(arc, p):
    return min((p-arc['start']) % 360, 360) <= arc['span']+1e-8 or (arc['start']-p) % 360 < 1e-8


def slow_cover(intervals):
    # Each minimally sufficient continuous arc starts on an interval boundary.
    return min(min(360, max((((a-l) % 360) + b-a) for a, b in intervals)) for l, _ in intervals)


class Fits(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.ink = json.loads((HERE/'drawing.json').read_bytes())
        cls.result = conclusions(cls.ink)
        cls.section = cls.result['drawing51']

    def test_record(self):
        self.assertEqual(tidy(self.result), json.loads(RECORD.read_bytes()))
        self.assertEqual(len({(v[0], v[1]) for v in self.ink['views'].values()}), 13)

    def test_circles(self):
        plan = self.result['plan51']
        self.assertLess(max(map(abs, plan['pitchGapsPixels'].values())), .52)
        self.assertLess(plan['coaxialError'], .05)
        for rep in plan['repeatDifference'].values():
            self.assertLess(max(rep.values()), .16)
        self.assertGreater(plan['equivalentTeethIfT40']['b'], 32.5)
        self.assertGreater(plan['equivalentCByReference']['A']-plan['equivalentCByReference']['b'], 6)

    def test_counts_are_conditional(self):
        v = self.result['alternatives']
        scores = v['drawing51CentreErrorJT_alphaA']
        self.assertLess(max(map(abs, scores['32'])), .01)
        self.assertGreater(min(map(abs, scores['33'])), .04)
        self.assertTrue(all(x > 3.75 for x in v['drawing50']))
        self.assertLess(max(abs(r['distanceToM']-2.61) for r in v['drawing63'].values()), .012)
        for dp, trial in v['similar'].items():
            for k, count in trial['teeth'].items():
                self.assertEqual(count/int(dp), N[k]/10)
        self.assertEqual(min(v['similar'], key=lambda k: v['similar'][k]['medianAbs']), '10')
        e = v['plan16ErrorsC_CJ_CT']
        for j in range(3):
            self.assertEqual(min(e, key=lambda n: abs(e[n][j])), '259')

    def test_heights(self):
        levels = self.section['levels']
        for k, v in levels.items():
            self.assertTrue(v['persists'], k)
        for k in ('A-R@0', 'A-G@0', 'M-L@0', 'C2-J@0', 'T-J@0', 'T-Jlow@0'):
            self.assertLess(levels[k]['overlap'], -.07)
        for k in ('C-alpha@0', 'alpha-A@0', 'A-G@0.56', 'R-G@0.56', 'R-G@0',
                  'C2-Jraised@0', 'T-Jraised@0', 'M-L@-0.35', 'M-L@-0.33'):
            self.assertGreater(levels[k]['overlap'], .22)
        self.assertLess(self.section['outerRadialGaps']['Tfoot-J'], .04)

    def test_regular_centres(self):
        for trial in self.result['layouts']:
            xy = trial['centres']
            self.assertGreater(trial['minimumUnrelatedGap'][0], .09)
            for i, j in [('A', 'G'), ('A', 'R'), ('R', 'G'), ('C', 'alpha'),
                         ('alpha', 'A'), ('C', 'small'), *[('J'+str(k), 'T'+str(k)) for k in range(1, 10)],
                         *[('C', 'J'+str(k)) for k in range(1, 10)]]:
                di, dj = (N[a.rstrip('123456789')] for a in (i, j))
                self.assertAlmostEqual(dist(xy[i], xy[j]), (di+dj)/20)

    def test_ring_and_wrap(self):
        rng = random.Random(51)
        self.assertEqual(cover([(359, 364), (-1, 5)])['span'], 6)
        self.assertEqual(cover([(-450, 0)])['span'], 360)
        self.assertEqual(cover([(0, 0), (270, 270)])['span'], 90)
        for _ in range(500):
            v = [rng.uniform(-560, 510) for _ in range(rng.randint(1, 12))]
            intervals = [(a, a+rng.uniform(0, 270)) for a in v]
            self.assertAlmostEqual(cover(intervals)['span'], slow_cover(intervals))

    def test_extrema_without_choosing_an_order(self):
        for trial in self.result['layouts']:
            result = trial['anyOrder']
            lo, hi = result['least'][0], result['greatest'][0]
            self.assertEqual(result['assignments'], 362880)
            self.assertGreater(lo, 230)
            self.assertLess(hi, 288)
            self.assertLess(hi, trial['arcs']['both']['span'])
            rng = random.Random(1838)
            for expected, nums in [result['least'], result['greatest'],
                                   *((None, rng.sample(range(1, 10), 9)) for _ in range(1000))]:
                ir = [(u-k*STEP, u+k*STEP) for u, k in zip(trial['sites'], [*nums, 9, 9])]
                span = slow_cover(ir)
                if expected is not None:
                    self.assertAlmostEqual(expected, span)
                self.assertTrue(lo-1e-9 <= span <= hi+1e-9)

    def test_reset_and_drift(self):
        for trial in self.result['layouts']:
            arcs = trial['arcs']
            self.assertLess(9*STEP, 25)
            self.assertGreater(arcs['neutral']['span'], 220)
            for site, digit in product(trial['sites'], range(-9, 10)):
                self.assertTrue(inside(arcs['both'], site-digit*STEP))
            self.assertTrue(any(not inside(arcs['nine'], site+9*STEP) for site in trial['sites']))
        # Advancing to the next half-turn instead of unwinding accumulates
        # 20 pitches per reset. No return stroke on C is then available for free.
        self.assertEqual(len({(20*i) % N['C'] for i in range(26)}), 13)
        self.assertEqual(cover([(0, 13*10*STEP)])['span'], 360)


if __name__ == '__main__':
    unittest.main()
