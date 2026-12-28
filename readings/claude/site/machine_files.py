"""Takes the machines over from Astra's folders, as they stand in our git at COMMIT, and puts them where the site expects them: the carriage, the number wheels, and both in gear.   python -X utf8 machine_files.py [COMMIT]
Only the addresses change by which one file finds another. Everything else stays as it was tested there."""
import os, subprocess, sys
C = sys.argv[1] if len(sys.argv) > 1 else 'HEAD'; HERE = os.path.dirname(os.path.abspath(__file__)); git = lambda *a: subprocess.run(['git', *a], cwd=HERE, capture_output=True, check=True).stdout
TOP = git('rev-parse', '--show-toplevel').decode().strip(); FROM = 'machines/'; TO = sys.argv[2] if len(sys.argv)>2 else os.path.join(TOP, 'site')
# from, to, and the addresses inside: old, new, how often (once, if nothing is said)
FILES = [
    ('carriage-1836/contact.mjs', 'machine/contact.js', []),
    ('carriage-1836/machine.mjs', 'machine/machine.js', [("'./contact.mjs'", "'./contact.js'", 2)]),
    ('transfer-1837/mesh.mjs', 'machine/wheels-mesh.js', []), ('transfer-1837/contact.mjs', 'machine/wheels-contact.js', []),
    ('transfer-1837/pieces.mjs', 'machine/wheels-pieces.js', [("'./mesh.mjs'", "'./wheels-mesh.js'")]),
    ('transfer-1837/machine.mjs', 'machine/wheels.js', [("'./mesh.mjs'", "'./wheels-mesh.js'"), ("'./contact.mjs'", "'./wheels-contact.js'")]),
    ('multiply-1837/contact.mjs', 'machine/gear.js', [("'../transfer-1837/mesh.mjs'", "'./wheels-mesh.js'"), ("'../transfer-1837/pieces.mjs'", "'./wheels-pieces.js'"), ("'../carriage-1836/contact.mjs'", "'./contact.js'")]),
    ('mill-1837/layout.mjs', 'machine/mill-layout.js', [("'../transfer-1837/mesh.mjs'", "'./wheels-mesh.js'"), ("'../transfer-1837/pieces.mjs'", "'./wheels-pieces.js'")]),
    ('mill-1837/registers.mjs', 'machine/mill-registers.js', [("'../transfer-1837/mesh.mjs'", "'./wheels-mesh.js'"), ("'../transfer-1837/contact.mjs'", "'./wheels-contact.js'")]),
    ('mill-1837/carriage.mjs', 'machine/mill-carriage.js', [("'../carriage-1836/contact.mjs'", "'./contact.js'", 2)]),
    ('mill-1837/machine.mjs', 'machine/both.js', [("'./registers.mjs'", "'./mill-registers.js'"), ("'./carriage.mjs'", "'./mill-carriage.js'"), ("'./layout.mjs'", "'./mill-layout.js'"), ("'../multiply-1837/contact.mjs'", "'./gear.js'")]),
    ('transfer-1837/site/wheels-worker.js', 'js/wheels-worker.js', [("'../machine.mjs'", "'../machine/wheels.js'"), ("load('model.json')", "load('data/wheels-model.json')"), ("load('cage.json')", "load('data/wheels-cage.json')")]),
    ('transfer-1837/model.json', 'data/wheels-model.json', []), ('transfer-1837/cage.json', 'data/wheels-cage.json', []),
    ('transfer-1837/site/wheels.pack', 'data/wheels.pack', None), ('transfer-1837/site/rest.json', 'data/wheels-rest.json', None)]
for name, to, swaps in FILES:
    b = git('-C', TOP, 'show', f'{C}:{FROM}{name}')
    if swaps is not None:
        s = b.decode('utf8').replace('\r\n', '\n')
        for a, z, *n in swaps:
            if s.count(a) != (n or [1])[0]: sys.exit(f'{name}: {a} is there {s.count(a)} times')
            s = s.replace(a, z)
        if '.mjs' in s.replace('bench.mjs', ''): sys.exit(f'{name}: still asks for an .mjs file')      # bench.mjs is only named in a remark
        b = s.encode('utf8')
    p = os.path.join(TO, to)
    os.makedirs(os.path.dirname(p), exist_ok=True)
    same = os.path.exists(p) and open(p, 'rb').read().replace(b'\r\n', b'\n') == b.replace(b'\r\n', b'\n')
    open(p, 'wb').write(b)
    print(f'{name:38} {to:28} {len(b):9,}{"" if same else "  new"}')
print('from', git('-C', TOP, 'log', '-1', '--format=%h %s', C, '--', *[FROM + f for f in ('carriage-1836', 'transfer-1837', 'multiply-1837', 'mill-1837')]).decode().strip())
