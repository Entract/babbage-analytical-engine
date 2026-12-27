"""The carriage with thirty storeys, for the Analytical Engine's own site: shapes, light and movement, without the museum room round it.
They come from the file of the VR room (next.pack, made by walk/pack-next.mjs from Babbage's drawings of December 1836). Here everything is put back to where it stands on Plate 11: the carry wheels turn round the middle, x runs to the right of the drawing, z towards its lower edge, y up. One unit is a metre.
The position in which the shapes are stored goes into rest.json, next to OUT.pack. It is the first row of the recorded run (run.json and run.f32, made by walk/next_run.mjs).
python -X utf8 tower_pack.py NEXT.pack OUT.pack RUN_FOLDER"""
import sys, gzip, json, struct, numpy as np
b = gzip.open(sys.argv[1]).read(); n = struct.unpack('<I', b[:4])[0]; h = json.loads(b[4:4+n]); raw = b[4+n:]; SIZE = dict(f4=4, i2=2, u2=2, u1=1, i1=1)
take = lambda t, at: np.frombuffer(raw, '<'+t, at[1], at[0]); out, at = [], 0
def put(t, a):
    global at; d = np.asarray(a, '<'+t).tobytes(); o = at; pad = -len(d) % 4; out.append(d+b'\0'*pad); at += len(d)+pad; return [o, len(d)//SIZE[t]]
B = np.array(h['moves']['base']).reshape(4, 4).T; back = np.linalg.inv(B); s = h['solids']; A = take('f4', s['at']).reshape(-1, 12); N = len(A); W = np.tile(np.eye(4), (N, 1, 1)); W[:, :3, :3] = A[:, :9].reshape(N, 3, 3).transpose(0, 2, 1); W[:, :3, 3] = A[:, 9:]; L = back @ W
geo = [dict(v=g['v'], mid=g['mid'], unit=g['unit'], pos=put('i2', take('i2', g['pos'])), nor=put('i1', take('i1', g['nor'])), ao=put('u1', take('u1', g['ao'])), lod=[put('u2', take('u2', l)) for l in g['lod']]) for g in h['geo']]; assert all(g['v'] < 65536 for g in h['geo'])
solids = dict(n=N, at=put('f4', np.concatenate([L[:, :3, :3].transpose(0, 2, 1).reshape(N, 9), L[:, :3, 3]], 1)), geo=put('u2', take('u2', s['geo'])), mat=put('u1', take('u1', s['mat'])), name=put('u2', take('u2', s['name'])), move=put('i2', take('i2', s['move'])))
m = h['moves']; moves = dict(length=m['length'], starts=m['starts'], tracks=m['tracks'], bytes=put('u1', take('u1', m['bytes'])), list=m['list'], ends=m['ends'])
head = dict(geo=geo, mats=[[round(v, 4) for v in q['own']] for q in h['mats']], cards=h['cards'], solids=solids, moves=moves, run=h['run']); j = json.dumps(head, ensure_ascii=False, separators=(',', ':')).encode(); j += b' '*(-(len(j)+4) % 4)
d = gzip.compress(struct.pack('<I', len(j))+j+b''.join(out), 9, mtime=0); open(sys.argv[2], 'wb').write(d); print(N, 'solids,', len(d)//1000, 'kB; ends used:', sum(e is not None for e in m['ends']), '; lowest and highest foot', L[:, 1, 3].min().round(4), L[:, 1, 3].max().round(4))
if len(sys.argv) > 3: wide = json.load(open(sys.argv[3]+'/run.json'))['wide']; first = np.fromfile(sys.argv[3]+'/run.f32', '<f4', wide); json.dump([round(float(v), 4) for v in first], open(__import__('os').path.dirname(sys.argv[2])+'/rest.json', 'w'), separators=(',', ':'))
