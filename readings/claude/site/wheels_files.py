"""Takes the number wheels over from Astra's folder, as they stand in our git at COMMIT, and puts them where the site expects them.   python -X utf8 wheels_files.py [COMMIT]
Only the addresses change by which one file finds another. Everything else stays as it was tested there."""
import os, subprocess, sys
C = sys.argv[1] if len(sys.argv) > 1 else 'HEAD'; HERE = os.path.dirname(os.path.abspath(__file__)); git = lambda *a: subprocess.run(['git', *a], cwd=HERE, capture_output=True, check=True).stdout
TOP = git('rev-parse', '--show-toplevel').decode().strip(); FROM = 'machines/transfer-1837/'; TO = os.path.join(TOP, 'site')
FILES = {
    'machine.mjs': ('machine/wheels.js', [("'./mesh.mjs'", "'./wheels-mesh.js'"), ("'./contact.mjs'", "'./wheels-contact.js'")]),
    'mesh.mjs': ('machine/wheels-mesh.js', []), 'contact.mjs': ('machine/wheels-contact.js', []),
    'site/wheels-worker.js': ('js/wheels-worker.js', [("'../machine.mjs'", "'../machine/wheels.js'"), ("load('model.json')", "load('data/wheels-model.json')"), ("load('cage.json')", "load('data/wheels-cage.json')")]),
    'model.json': ('data/wheels-model.json', []), 'cage.json': ('data/wheels-cage.json', []), 'site/wheels.pack': ('data/wheels.pack', None), 'site/rest.json': ('data/wheels-rest.json', None)}
for name, (to, swaps) in FILES.items():
    b = git('-C', TOP, 'show', f'{C}:{FROM}{name}')
    if swaps is not None:
        s = b.decode('utf8').replace('\r\n', '\n')
        for a, z in swaps:
            if s.count(a) != 1: sys.exit(f'{name}: {a} is there {s.count(a)} times')
            s = s.replace(a, z)
        if '.mjs' in s: sys.exit(f'{name}: still asks for an .mjs file')
        b = s.encode('utf8')
    open(os.path.join(TO, to), 'wb').write(b); print(f'{name:24} {to:28} {len(b):9,}')
print('from', git('-C', TOP, 'log', '-1', '--format=%h %s', C, '--', FROM).decode().strip())
