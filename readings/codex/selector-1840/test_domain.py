import random
import unittest

from domain import (Interval, ONE, TWO, bands, merge, reach, run, unsafe)
from replay import CASES, Motion, SHORT, candidates, labels, steps
from sheets import DATA, routes, timed_record, written


def enumerate_once(d, p, policy):
    """Slow independent scalar check using only padded decimal strings."""
    size = len(str(d))+1
    x = int(str(p % 10**size).zfill(size)[:2])
    if p < 0:
        x = (100 if policy == TWO else 99) - x
    for i in range(9, -1, -1):
        if int(str(i*d).zfill(size)[:2]) <= x:
            return p + (i*d if p < 0 else -i*d)
    raise AssertionError("zero must always be possible")


def explicit_start(d, policy):
    starts = set(range(10**len(str(d))))
    frontier = starts
    while frontier:
        rest = {enumerate_once(d,p,policy) for p in frontier}
        if max(rest) >= d or min(rest) < -d:
            return True
        frontier = {10*r+j for r in rest for j in range(10)} - starts
        starts |= frontier
    return False


class RangeTests(unittest.TestCase):
    def test_exact_discrete_union(self):
        self.assertEqual(merge([(10,15),(3,7),(9,9),(16,17),(5,5)]),[(3,7),(9,17)])
        self.assertEqual(Interval(-3,-1).shift(),(-30,-1))
        with self.assertRaises(ValueError):
            merge([(1,0)])

    def test_partitions_against_direct_integer_states(self):
        # Every state, including negatives and endpoints, for two figures.
        for policy in (ONE,TWO):
            for d in range(10,100):
                part = list(bands(d,10,policy))
                states = {}
                for t in part:
                    for p in range(t.source.lo, t.source.hi+1):
                        self.assertNotIn(p, states)
                        states[p] = p-t.digit*d
                        self.assertEqual(states[p],enumerate_once(d,p,policy))
                self.assertEqual(set(states),set(range(-10*d,10*d)))
                self.assertEqual(reach(d,10,part) is not None,explicit_start(d,policy))
                if policy == ONE:
                    self.assertFalse(any(unsafe(d,t.residual) for t in part))

    def test_directed_reach(self):
        for d in [100,101,102,120,133,145,151,154,170,175,180,185,188,190,195,199]:
            start = reach(d,100,list(bands(d,100,TWO)))
            self.assertEqual(start is not None,explicit_start(d,TWO))
            if start:
                self.assertFalse(run('0'+str(d),start,TWO,contact=True)['complete'])
                self.assertTrue(run('0'+str(d),start,ONE,contact=True)['complete'])
        self.assertIsNone(reach(101,100,list(bands(101,100,TWO))))
        self.assertTrue(any(unsafe(101,t.residual) for t in bands(101,100,TWO)))

    def test_overflow_is_real(self):
        early = run('011','0209',TWO,contact=True)
        self.assertFalse(early['complete'])
        self.assertEqual(early['rows'][-1]['residual'],11)
        self.assertEqual(early['rows'][-1]['first'],[1,2])
        self.assertEqual(early['rows'][-1]['quotient'],'18')
        self.assertEqual(list(steps('011','0209'))[-2]['residual'],11)
        late = run('011','0209',ONE,contact=True)
        self.assertEqual(late['rows'][-1]['first'],[1])
        self.assertEqual(late['quotient'],'19')
        self.assertEqual(late['remainder'],0)
        self.assertEqual(late['corrected'],False)

    def test_against_divmod_at_eighty_places(self):
        rng = random.Random(18401216)
        corrected = set()
        for d in [10**39,10**39+1,2*10**39-1,2*10**39,10**40-1] + [
                rng.randrange(10**39,10**40) for _ in range(100)]:
            v = str(rng.randrange(10**80)).zfill(81)
            trial = run('0'+str(d),v,ONE,contact=True)
            self.assertTrue(trial['complete'])
            self.assertEqual((int(trial['quotient']),trial['remainder']),divmod(int(v),d))
            corrected.add(trial['corrected'])
        self.assertEqual(corrected,{True,False})

    def test_same_choice_different_candidates(self):
        tags = labels('0987')
        self.assertEqual(candidates(tags, Motion(8,1),'C',SHORT),[7])
        self.assertEqual(candidates(tags, Motion(8,1),'C'),list(range(1,8)))

    def test_traces_checked_at_the_row_in_question(self):
        report = routes()
        self.assertEqual(report['pairDifferencesAtWrittenStates'],
                         [dict(row=22,display='92204',pair='08',predicted=7)])
        self.assertEqual(report['withContact'][ONE]['changedTrialsAgainstDecember'], [22,23])
        self.assertEqual(report['withContact'][ONE]['agrees'], ['right'])
        self.assertEqual(report['withContact'][TWO]['changedTrialsAgainstDecember'], [6,7,8])
        self.assertEqual(report['recorded']['centre'],report['recorded']['December'])
        self.assertEqual(report['shortBranch']['residual'],-8601)
        self.assertEqual(report['shortBranch']['rows'][-2]['residual'],-4749)
        self.assertEqual(-10-8,-20+2)
        with self.assertRaises(ValueError):
            written(DATA,['-0'])

    def test_full_signed_cases(self):
        for case in CASES['july']:
            d, v = case['divisor'], case['dividend']
            for policy in (ONE,TWO):
                trial = run(d,v,policy,contact=True)
                self.assertTrue(trial['complete'])
                self.assertEqual((int(trial['quotient']),trial['remainder']),divmod(int(v),int(d)))
                if policy == TWO:
                    self.assertEqual([r['digit'] for r in trial['rows']],
                                     [line.split()[-1] for line in case['rows']])

    def test_standard_case_has_a_pause(self):
        result = timed_record()
        self.assertEqual((result['registered'],result['pending'],result['elapsedUnits']), (15,[16],345))
        self.assertEqual([r['turn'] for r in result['turns'] if r.get('transfer')], [21,22])
        uses = [r for r in result['turns'] if r.get('uses')]
        self.assertEqual([r['uses'] for r in uses], [1,2]*7+[1])
        self.assertEqual((uses[4]['turn'],uses[4]['digit']),(23,'-0'))


if __name__ == '__main__':
    unittest.main()
