import unittest

from replay import (ADJACENT, CASES, JULY, REVISED, SHORT, Motion, Setting, candidates,
                    compare, december, displacement, interrupt, labels, place, reference,
                    setting_for, single, steps, supplied, ten_stop, unit_stop)


class ReplayTests(unittest.TestCase):
    def test_from_two_numbers(self):
        for case in CASES['july']:
            d, v = case['divisor'], case['dividend']
            for reading in [JULY, REVISED, SHORT]:
                with self.subTest(d=d, reading=reading):
                    rows = list(steps(d, v, setting=reading))
                    self.assertEqual(len(rows), len(case['rows'])+1)
                    self.assertEqual(int(rows[-2]['quotient']), int(case['writtenQuotient']))
                    for r, text in zip(rows[:-1], case['rows'], strict=True):
                        a, t, u, trial = text.split()
                        self.assertEqual(r['motion'], [int(t), int(u)])
                        self.assertEqual(r['trial'], trial)
                        self.assertEqual(r['display'], a[-len(d):])
                    self.assertEqual(rows[-1]['motion'], list(map(int, case['beyond'].split()[1:3])))
                    self.assertNotIn('quotient', rows[-1])

    def test_known_discrepancy(self):
        outcomes = [compare(c) for c in CASES['july']]
        self.assertEqual([o['errors'] for o in outcomes],
                         [[], [], [[11, 'trial', '-1', '-0']]])
        self.assertEqual([o['residual'] for o in outcomes], [-175, -59, -41])
        for o in outcomes:
            self.assertEqual(int(o['signedQuotient'])-1, int(o['floorQuotient']))
            self.assertEqual(o['residual'] + int(o['divisor']), o['remainder'])

    def test_counting_multiple_candidates(self):
        rows = [r for c in CASES['july'] for r in compare(c)['rows'][:-1]]
        self.assertEqual(len(rows), 56)
        self.assertEqual(sum(r['trial'].startswith('-') for r in rows), 25)
        self.assertEqual(sum(len(r['first']) > 1 for r in rows), 29)
        self.assertEqual([r['first'] for r in rows if r['display'] == '4017'], [[6, 7]])
        self.assertEqual(candidates(labels('0563'), Motion(-4, 0), 'N'), list(range(1, 8)))

    def test_switches_do_not_read_expected_answers(self):
        copy = dict(CASES['july'][0])
        copy['rows'] = [copy['rows'][0].replace('+0', '+5'), *copy['rows'][1:]]
        self.assertEqual(compare(copy)['errors'], [[1, 'trial', '+5', '+0']])
        self.assertEqual(compare(copy)['rows'], compare(CASES['july'][0])['rows'])

    def test_arrows_and_carries(self):
        self.assertEqual(displacement(28344, 25926, 1000), (-2, 6))
        self.assertEqual(displacement(28344, 25926, 1000, propagate=False), (-3, 6))
        self.assertEqual(displacement(25810, 25926, 1000), (1, 2))
        self.assertEqual(displacement(-11585, 12963, 1000), (-1, -3))
        self.assertEqual(displacement(-4000, 3941, 100), (-9, -4))
        self.assertEqual(displacement(4017, 3941, 100), (10, 3))
        self.assertEqual(Motion(10, 3).figures(), 7)
        self.assertEqual(Motion(-9, -5).figures(), 95)

    def test_december_discriminates(self):
        july = [r for r in december(JULY) if not r['match']]
        self.assertEqual(set(r['figures'] for r in july), set(range(61, 71)))
        self.assertEqual(sum(len(r['outputs']) > 1 for r in july), 6)
        self.assertEqual(sum(max(r['first']) != r['expected'] for r in july), 4)
        for setting in (REVISED, SHORT):
            self.assertEqual(sum(r['match'] for r in december(setting)), 39)
        self.assertEqual(unit_stop(0, -1, 'C'), -1)
        self.assertEqual(unit_stop(0, 0, 'C'), 0)
        self.assertEqual(unit_stop(1, 1, 'C'), 0)
        self.assertEqual(unit_stop(0, 1, 'N'), 0)
        self.assertEqual(ten_stop(3, 0, -7, 'C', JULY), -1)
        self.assertEqual(ten_stop(3, 0, -7, 'C', REVISED), 0)

    def test_direct_and_with_units_are_both_necessary(self):
        both = Motion(-2, -8)
        pair = setting_for(25, both, "N")
        high = setting_for(4, both, "N")
        self.assertEqual(pair, (0, 0))
        self.assertEqual(high.ten, 1)
        self.assertEqual(setting_for(25, Motion(-2, -4), "N"), (0, -1))
        self.assertEqual(reference(labels('04321'), both, "N"), 6)

    def test_no_hidden_priority(self):
        tags = labels('0987')
        self.assertEqual(candidates(tags, Motion(0, -9), "N"), [1])
        self.assertEqual(candidates(tags, Motion(0, -9), "N", ADJACENT), [1, 9])
        self.assertEqual(interrupt([1, 2, 3], (2,)), [2, 3])
        self.assertEqual(interrupt([1, 9]), [1, 9])
        with self.assertRaisesRegex(ValueError, 'multiple outputs'):
            single([1, 9])
        with self.assertRaisesRegex(ValueError, 'multiple outputs'):
            list(steps('0987', '0916909998208', setting=ADJACENT))
        self.assertEqual(next(supplied(CASES['july'][2], ADJACENT))['outputs'], [1, 9])
        self.assertEqual(ten_stop(8, 8, 0, 'C', Setting(force_zero=True)), 1)

    def test_alignment(self):
        for d in ['0012', '12', 'x12', '0x3', '04']:
            with self.assertRaises(ValueError):
                place(d)
        with self.assertRaises(ValueError):
            list(steps('0129', '01'))
        with self.assertRaises(ValueError):
            setting_for(44, Motion(12, 0), "N")
        with self.assertRaises(ValueError):
            setting_for(44, Motion(-1, 3), "X")
        with self.assertRaises(ValueError):
            displacement(10000, 25, 100)


if __name__ == '__main__':
    unittest.main()
