"""Adversarial checks on moving edges, neighbouring stems and dated readings."""
from dataclasses import replace
from itertools import product
from math import hypot, sqrt
from random import Random
import unittest

import cams
from bank_audit import breaks, coverage, december, journeys, legal_tables
from bench import Bank, COMPACT, DOUBLE, ORIGINAL_SIZE, SEPARATE, Rig, alternating, comb, stroke
from contact import Interference
from frame import BENDS, gaps, limbs, rack, separation, web_bound
from intercept import (TRIAL, available, couple, engage, escape, signal, slide,
                       transmit)
from replay import CASES, Motion, SHORT, compare, labels, steps
from sheets import DATA


class Rollers(unittest.TestCase):
    def test_return_against_every_edge(self):
        random = Random(1840)
        for key in (*BENDS, 'NB', 'CB'):
            p = cams.cut(key, 5 if key.endswith('U') else 1)
            for x in [0., 1., 9., 9.5, 10.1, 21.3, -9.98, 30.618, random.random()*40]:
                with self.subTest(key=key, x=x):
                    broad = p.at(x)
                    all_edges = p.at(x, full=True)
                    self.assertAlmostEqual(broad.position, all_edges.position)
                    self.assertAlmostEqual(p.gap(broad.roller, x, full=True), 0.)
                    self.assertAlmostEqual(abs(broad.roller-broad.surface), p.r)
                    self.assertAlmostEqual(p.at(x-10).position, broad.position)
                    # Verify which side of the active boundary is admissible.
                    u = (broad.position-p.b.origin)*(1 if p.b.step > 0 else -1)
                    self.assertGreater(p.gap(p.b.roller(u+.001), x, full=True), 0.)
                    self.assertLess(p.gap(p.b.roller(u-.001), x, full=True), 0.)

    def test_metal_changes_motion(self):
        c = cams.cut('NW')
        touch = c.at(0)
        # Recut the same disk .2 further in without changing any input.
        shaved = cams.Plate(c.b, [v-.2*v/abs(v) for v in c.v], c.r)
        observed = shaved.at(0)
        self.assertAlmostEqual(touch.position, 0)
        self.assertLess(observed.position, -.035)
        self.assertLess(comb('NW', observed.position).depth, 2.5)
        self.assertEqual(comb('NW', touch.position).seat, 0)

    def test_independent_sweep_and_cusp(self):
        for k in ('NB','CB'):
            with self.assertRaisesRegex(Interference, 'reverses'):
                cams.cut(k, radius=2.)
        for k in BENDS:
            p = cams.cut(k)
            for i in range(-23, 50):
                f = p.at(i*.07)
                self.assertGreater(f.cosine, .78)
                self.assertAlmostEqual(f.position, p.b.number(cams.law(
                    cams.pattern(k),i*.07)[0]), delta=.0004)
        self.assertGreater(cams.cut('CB').at(1.43).pressure, 50)

    def test_recut_double_pitch(self):
        for k in ('NB','CB','NU','CU'):
            once = cams.cut(k)
            twice = cams.cut(k, gain=2)
            self.assertEqual(len(once.v), 2*len(twice.v))
            self.assertEqual(twice.r, 2.)
            for x in range(-10,11):
                self.assertAlmostEqual(once.at(x).position, twice.at(x).position)
            for x in (.12,1.66,9.33,-8.66):
                t = twice.at(x)
                self.assertLess(t.pressure, 44.)
                self.assertAlmostEqual(twice.gap(t.roller,x,full=True),0.)
        with self.assertRaises(ValueError):
            cams.cut('NB',gain=3)

    def test_metal_index_saves_parts(self):
        # The nine values are entered once by phase and sector selection.
        # Both sets of rollers follow even while only one side is lifted.
        counts = set()
        for tag in range(1,90):
            for m in cams.fitting(tag):
                counts.add((m.piece,m.length))
        self.assertEqual(len(counts), 24)
        bank = Bank.table('080')
        both = bank.pose(-5, 0)[4].pos
        self.assertAlmostEqual(both['ND'], 1)
        self.assertAlmostEqual(both['CD'], 1)
        self.assertEqual(bank.choose((-5,0),'N'), ([5,6],6))
        self.assertEqual(bank.choose((-5,0),'C'), ([4,5,6],6))
        with self.assertRaises(Interference):
            Bank.table('080', ORIGINAL_SIZE).choose((-5,0),'N')
        # A construction can fail on a pair of legal successive groups.
        path = list(steps('080','0500',bank.choose))
        self.assertEqual(path[1]['motion'],[-5,0])

    def test_web_bounds(self):
        self.assertEqual(separation(0j, 2+2j, 2j, 2), 0.)
        self.assertEqual(separation(0j, 2+0j, 4j, 1+4j), 4.)
        self.assertLess(gaps(ORIGINAL_SIZE)[0][0], 0.)
        self.assertGreater(gaps(COMPACT)[0][0], .81)
        self.assertGreater(gaps()[0][0], 1.29)
        self.assertLess(gaps(replace(SEPARATE,post_shift=0))[0][0], -11)
        for k in BENDS:
            bound, name, _, _ = web_bound(k)[0]
            self.assertGreater(bound, 3.3, (k, name))
            (room, _), joined = rack(k)
            self.assertGreater(room, 3.)
            self.assertLess(joined, 1.)
            bs = cams.bearing(k)
            for u in [0, .404, 1]:
                arm = limbs(k, bs.number(u))
                self.assertLess(abs(arm[0]-bs.roller(u)), 1e-8)


class Interruption(unittest.TestCase):
    def test_finite_roller_against_dense_points(self):
        # Independent sample of each physical straight edge.
        profile = TRIAL.profile()
        pin = TRIAL.pin
        for z in [0., 1.9, 2., 4.5, 7.6, 10.5, 11., 11.3, 26.]:
            rear = slide(z).rear
            best = 0.
            for (p, q), (x, y) in zip(profile,profile[1:]):
                for i in range(2001):
                    a, b = p+(x-p)*i/2000, q+(y-q)*i/2000
                    if abs(a-z) < pin:
                        best = max(best, b+sqrt(pin*pin-(a-z)**2))
                    self.assertGreaterEqual(hypot(a-z,b-rear), pin-1e-9)
            self.assertAlmostEqual(rear, best, delta=.00001)

    def test_every_continuous_pair(self):
        # At either end of the .5 lead and at each contact change. Sweep
        # the same interval backwards. Work is against a return preload.
        heights = sorted({*([i*.1 for i in range(301)]), 3., 4., 4.5,
                          4+escape(), 4.5+escape(), 15.3, 15.8, 17.5, 18.})
        for d, e in product((4.,4.5), repeat=2):
            for zz in (heights, reversed(heights)):
                for z in zz:
                    a, b = max(0., z-d), max(0., z-e)
                    s = signal(a, b)
                    self.assertEqual(s.drive.overlap, 0.)
                    if a >= 13.5:
                        self.assertGreater(s.miss, 7.)
                    self.assertAlmostEqual(signal(a,0.).w, max(0.,a-13.5))
        self.assertAlmostEqual(signal(0.,escape()).miss,0.)
        self.assertGreater(TRIAL.gap-.5-escape(), 5.4)
        with self.assertRaises(Interference):
            signal(13.5,7.)
        with self.assertRaises(Interference):
            signal(25.5,26.,part=replace(TRIAL,stock=.1))
        with self.assertRaises(Interference):
            escape(replace(TRIAL,travel=1.5))

    def test_neighbour_does_not_depend_on_own_output(self):
        for k in range(1, 10):
            plates = [25.5]*k+[0.]*(9-k)
            data = transmit(plates)
            self.assertEqual(available(data), [k])
            self.assertEqual(engage(data), k)
            for pin in range(2,k+1):
                damaged = transmit(plates,removed=(pin,))
                self.assertEqual(available(damaged), [pin-1,k])
                with self.assertRaises(Interference):
                    engage(damaged)
        self.assertEqual(available(transmit([26.,0.,26.,0.,26.,0.,26.,0.,26.])),
                         [1,3,5,7,9])
        self.assertEqual(engage(transmit([0.]*9)), 0)

    def test_actual_faults(self):
        record = breaks()
        self.assertEqual(record['before'],[3,4,5,6])
        self.assertEqual(record['after'],[6])
        self.assertEqual(record['noPin5'],[4,6])
        self.assertEqual(record['noFoot6'],[5])
        self.assertEqual(record['noFoot5'],[4,6])
        self.assertAlmostEqual(couple(12.,.08).overlap,7.5)
        self.assertAlmostEqual(couple(12.5,-1.).overlap,8.)
        self.assertFalse(couple(10.49).useful)
        with self.assertRaises(Interference):
            couple(12., .081)
        with self.assertRaises(Interference):
            couple(14.51)

    def test_sequence_and_lock(self):
        rig = Rig(Bank.table('04321'))
        with self.assertRaises(Interference):
            rig.lift('N',1)
        rig.move(Motion(-1.5,-8))
        with self.assertRaises(Interference):
            rig.lock()
        rig.move(Motion(-2,-8))
        rig.lock()
        self.assertEqual(rig.lift('N',30).drives,[6])
        with self.assertRaises(Interference):
            rig.move(Motion(0,0))
        with self.assertRaises(Interference):
            rig.release()
        with self.assertRaises(Interference):
            rig.lift('C',30)
        rig.lift('N',0.)
        rig.release()
        rig.move(Motion(0,0))
        both = stroke(rig.bank.pose(-2,-8), 30,30)
        self.assertEqual(both.first,[3,4,5,6])
        self.assertEqual(both.drives,[6])


class Manuscripts(unittest.TestCase):
    def test_matching_digits_do_not_decide_the_design(self):
        for layout in (COMPACT, DOUBLE, SEPARATE):
            reports = journeys(layout)
            self.assertEqual([x['differences'] for x in reports],
                             [[], [], [[11,'trial','-1','-0']]])
            self.assertEqual(sum(r['simultaneous'] for r in reports),28)
            for case in CASES['july']:
                program = Bank.table(case['divisor'],layout)
                self.assertEqual(compare(case,SHORT)['rows'],
                                 compare(case, select=program.choose)['rows'])
        case = CASES['july'][2]
        self.assertEqual(compare(case)['rows'][2]['first'],list(range(1,8)))
        self.assertEqual(compare(case,SHORT)['rows'][2]['first'],[7])

    def test_12_december(self):
        c = CASES['december']
        trial = Bank.table(c['divisor'])
        count = 0
        for i,row in enumerate(c['rows'],1):
            tag,*pairs = map(int,row.split())
            self.assertEqual(tag,trial.tags[i-1])
            for n in pairs:
                self.assertEqual(trial.choose((-(n//10),-(n%10)),'C')[1],i)
                count += 1
        self.assertEqual(count,39)

    def test_september_does_not_read_the_expected_answers(self):
        turns = DATA['sep26']['turns']
        simulated = alternating(DATA['divisor'],DATA['dividend'],
                                [' '.join(x.split()[:-1]+['?']) for x in turns])
        self.assertEqual([a.get('trial','-') for a in simulated['turns']],
                         [x.split()[-1] for x in turns])
        self.assertEqual(simulated['registered'],15)
        self.assertEqual(simulated['elapsed'],345)
        self.assertTrue(all(x['holding']=={'1':[1,2]} for x in simulated['turns'][4:7]))
        with self.assertRaises(Interference):
            alternating(DATA['divisor'],DATA['dividend'],['16 15 1 - -','17 20 1 - -'])

    def test_nines(self):
        a,b = december()
        self.assertEqual(a['toNines']['trials'][-2:], ['-1','-8'])
        self.assertEqual(a['toNines']['residual'], 4146)
        self.assertEqual(a['july']['trials'][-2:], ['-2','+2'])
        self.assertFalse(b['july']['correct'])
        self.assertTrue(b['toNines']['correct'])
        self.assertEqual(b['separateC']['quotient'], '19')
        for d in ('010','011','04321','0999'):
            table = Bank.table(d)
            retreat = Bank.table(d, replace(SEPARATE,retreat=True))
            for h, l in product(range(10),repeat=2):
                m = Motion(h,l)
                self.assertEqual(table.nines(m,'C'),retreat.choose(m,'C'))

    def test_all_prefixes(self):
        seen = legal_tables()
        self.assertEqual(len(seen), 252)
        for d in range(10,10000):
            self.assertIn(labels('0'+str(d)), seen)
        self.assertEqual(sum(coverage(SEPARATE)['drives']),27852)


if __name__ == '__main__':
    unittest.main()
