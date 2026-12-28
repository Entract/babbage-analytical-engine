"""Prepare recorded examples and counter faults for the first selector lesson."""
from argparse import ArgumentParser
import json
from pathlib import Path, PurePosixPath
import posixpath
import re

HERE = Path(__file__).resolve().parent
SITE = HERE.parents[2] / 'site'


# Only the module names change on the way to the site. These four are
# our sources. The three mill modules already serve the multiplication.
FILES = {'selector/selector.mjs':'selector.js', 'selector/trial.mjs':'selector-trial.js',
         'table-1837/table.mjs':'table.js', 'table-1837/bench.mjs':'table-bench.js'}
LINKS = {**FILES, 'mill-1837/carriage.mjs':'mill-carriage.js',
         'mill-1837/layout.mjs':'mill-layout.js','mill-1837/registers.mjs':'mill-registers.js'}


def modules():
    for src, name in FILES.items():
        def link(match):
            original = posixpath.normpath(posixpath.join(posixpath.dirname(src),match[1]))
            return "from './" + LINKS[original] + "'"
        source = (SITE.parent / 'machines' / PurePosixPath(src)).read_text(encoding='utf-8')
        yield 'machine/'+name, re.sub(r"from '([^']+\.mjs)'",link,source)


def examples():
    data = json.loads((HERE / 'results.json').read_text(encoding='utf-8'))
    cases = [data[k] for k in ('case515', 'case516')]
    for case in cases:
        assert not case['forced'] and case['choice']['lifted']==[4] and case['choice']['first']==[1,2,3,4]
        assert int(case['a'])==int(case['b'])*case['count']['quotient']+int(case['remainder'])
        assert case['runUp']==(case['top']>0)==(case['returned']>0)
        assert case['count']['trace'][-1]['receiver']==0
    assert cases[0]['choice']==cases[1]['choice']
    faulty=data['faults']
    assert faulty['brokenWire']==[3,4]
    assert faulty['uncoupled']['table'][3]==3 and faulty['uncoupled']['quotient']==3
    assert faulty['noCorrection']['table'][3]==4 and faulty['noCorrection']['quotient']==4
    return dict(cases=cases,broken=faulty['brokenWire'],uncoupled=faulty['uncoupled'],
                late=faulty['noCorrection'])


def as_module():
    return ('// Generated from the two recorded wheel trials.\nexport const readings = '+
            json.dumps(examples(),indent=2)+';\n')


if __name__ == '__main__':
    cli = ArgumentParser(description=__doc__)
    cli.add_argument('--save', action='store_true')
    cli.add_argument('--dir', type=Path, default=SITE)
    args = cli.parse_args()
    for name,value in [('js/selector-readings.js',as_module()), *modules()]:
        dest = args.dir/name
        if args.save:
            dest.parent.mkdir(parents=True,exist_ok=True)
            dest.write_text(value,encoding='utf-8',newline='\n')
        elif dest.read_text(encoding='utf-8') != value:
            raise ValueError(f'The visitor copy differs from the contact tests in {name}')
    print('Both recorded dividends, three broken connections and four calculation modules match.')
