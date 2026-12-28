"""Repeat a division investigation, including its disagreements.

Run from anywhere in the public tree. Never downloads photographs or updates
answers. Use --json to keep versions, commands, evidence digest and output.
"""
from pathlib import Path
import argparse
import hashlib
import json
import os
import platform
import subprocess
import sys

HERE = Path(__file__).resolve().parent
EARLY = HERE.parent / 'selector'
LATE = HERE.parent / 'selector-1840'
ROUTE = HERE.parent / 'verticals-1838'
TRAIN = HERE.parent / 'quotient-1838'
# The two layouts use the same commands. The research copy needs an
# assembled site for the archive count, supplied by --site.
PUBLIC = HERE.parent.name == 'codex'
BASE = HERE.parents[2] if PUBLIC else HERE.parents[3]
MACHINES = BASE / 'machines' if PUBLIC else BASE / 'artifacts' / 'analytical-engine'


def trials(site, both):
    def node(folder, *args):
        return folder, ['node', *args]

    def py(folder, *args):
        return folder, [sys.executable, '-B', '-X', 'utf8', *args]

    gates = {
        'papers': [
            py(HERE, 'index.py', str(site / 'data' / 'catalogue.json')),
            py(HERE, 'evidence.py', str(site)),
        ],
        'excess': [
            py(EARLY, 'lesson.py'),
            node(EARLY, 'test_lesson.mjs'),
            node(EARLY, 'test_live.mjs', *(['--all'] if both else [])),
        ],
        'turns': [
            node(EARLY / 'notation-75', 'record.mjs'),
            node(EARLY / 'notation-75', 'test.mjs'),
        ],
        'barrels': [node(ROUTE, 'verify.mjs')],
        'return': [
            py(TRAIN, 'choose.py', '--check'),
            py(TRAIN, '-m', 'unittest', '-q', 'test_choice'),
            node(TRAIN, 'survey.mjs'),
            node(TRAIN, 'shapes.mjs'),
            node(TRAIN, 'clearance.mjs'),
            node(TRAIN, 'breaks.mjs'),
            node(TRAIN, 'transitions.mjs'),
            node(TRAIN, 'worksheets.mjs', '--damage'),
        ],
        'choice': [
            py(LATE, '-m', 'unittest', '-q'),
            py(LATE, 'audit.py', '--check'),
            py(LATE, 'replay.py', '--check'),
            py(LATE, 'sheets.py', '--check'),
        ],
        'rules': [py(LATE, 'domain.py', '--check')],
        'cams': [
            py(LATE, 'bank_audit.py', '--check'),
            py(LATE, 'demo_pack.py', '--check'),
            node(LATE, 'test_demo.mjs'),
            node(LATE, 'test_display.mjs'),
        ],
    }
    if both:
        gates['excess'].append(node(EARLY, 'test_live.mjs', '--all', '--fine'))
        gates['turns'].append(node(EARLY / 'notation-75', 'record.mjs', '--fine'))
        gates['return'].extend([
            node(TRAIN, 'breaks.mjs', '--exact'),
            node(TRAIN, 'worksheets.mjs', '--fine'),
            node(TRAIN, 'transitions.mjs', '--full'),
        ])
    return gates


def fingerprint(site):
    """Portable identity of readings, test data and site code for comparison.

    Includes shared code and data, so a change elsewhere can change this
    fingerprint. No reliance on a particular clone or Git configuration.
    """
    digest, count = hashlib.sha256(), 0
    for name, folder in [('papers', HERE), ('early', EARLY), ('later', LATE),
                         ('barrels', ROUTE), ('return', TRAIN),
                         ('counter', MACHINES / 'quotient-1838'), ('site', site)]:
        for path in sorted(folder.rglob('*'), key=lambda p:p.as_posix()):
            if path.suffix not in ('.md','.py','.mjs','.json','.js','.html','.css') or not path.is_file():
                continue
            key = name + '/' + path.relative_to(folder).as_posix()
            data = path.read_bytes().replace(b'\r\n', b'\n')
            digest.update(key.encode() + b'\0' + hashlib.sha256(data).digest())
            count += 1
    return {'files':count, 'sha256':digest.hexdigest()}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('groups', nargs='*', metavar='GROUP',
                        help='papers, excess, turns, barrels, return, choice, rules, cams. Default runs every group.')
    parser.add_argument('--site', type=Path, default=BASE / 'site')
    parser.add_argument('--full', action='store_true',
                        help='Add both traversals of 1290 inputs, fine movement and full contact checks.')
    parser.add_argument('--json', action='store_true', help='Print one JSON report instead of a transcript.')
    args = parser.parse_args()
    site = args.site.resolve()
    suites = trials(site, args.full)
    chosen = args.groups or list(suites)
    if unknown := set(chosen) - suites.keys():
        parser.error('unknown group ' + ', '.join(sorted(unknown)))
    if 'papers' in chosen and not (site/'evidence.html').is_file():
        parser.error('Supply the unversioned site using --site')
    if not __debug__ or os.environ.get('PYTHONOPTIMIZE'):
        parser.error('Python assertions must be enabled')
    env = dict(os.environ, PYTHONIOENCODING='utf8')
    manifest = dict(python=platform.python_version(), groups=chosen, full=args.full,
                    fingerprint=fingerprint(site), results=[])
    if any(cmd[0]=='node' for group in chosen for _,cmd in suites[group]):
        manifest['node'] = subprocess.check_output(['node','--version'],text=True).strip()
    if not args.json:
        print(manifest, flush=True)
    for group in chosen:
        for cwd, cmd in suites[group]:
            executable = 'python' if cmd[0]==sys.executable else cmd[0]
            line = ' '.join([executable]+[s.replace(str(site),'SITE').replace('\\','/') for s in cmd[1:]])
            directory = cwd.relative_to(BASE).as_posix()
            if not args.json:
                print(f'\n[{group}] {directory}  {line}', flush=True)
            result = subprocess.run(cmd, cwd=cwd, env=env, encoding='utf8', errors='replace',
                                    capture_output=args.json)
            record = dict(group=group, folder=directory, command=line, status=result.returncode)
            if args.json:
                record.update(stdout=result.stdout, stderr=result.stderr)
            manifest['results'].append(record)
            if result.returncode:
                break
        if result.returncode:
            break
    manifest['unchanged'] = fingerprint(site)==manifest['fingerprint']
    manifest['passed'] = not result.returncode and manifest['unchanged']
    if args.json:
        print(json.dumps(manifest, ensure_ascii=True, indent=2))
    else:
        print(len(manifest['results']), 'commands run. Inputs unchanged:', manifest['unchanged'],
              'Checks passed:', manifest['passed'])
    return 0 if manifest['passed'] else 1


if __name__ == '__main__':
    sys.exit(main())
