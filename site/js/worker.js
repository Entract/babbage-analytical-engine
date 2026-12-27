/* Works out what the carriage does with two numbers. The machine (machine/machine.js, written by Astra 6.3 in Codex) goes from one position to the next by contact, some thousand of them. They leave here at sixty for every second that is shown.
   It stays the same machine from one sum to the next, so the wheels go on from where they stand. */
import { build } from '../machine/machine.js';
const N = 30, HZ = 60, PER = 9, WIDE = 2 * (PER * N + 4), TAU = Math.PI / 180, digits = s => [...s.padStart(N, '0')].reverse().map(Number);
const EACH = [q => [q.D[0], 0], q => [q.D[0], q.pin0[1]], q => [q.D[0], q.pin1[1]], q => [0, q.W[1]], (q, s) => [q.E[0], s.E[1]], (q, s) => [q.N[0], s.N[1]], (q, s) => [s.G[0], q.M[1]], q => [q.S[0], 0], q => [q.P[0], q.P[1]]], ALL = [s => [0, s.E[1]], s => [s.G[0], s.G[1]], s => [s.K[0], 0], s => [s.D[0], s.D[1]]];
const flat = p => { const r = new Float32Array(WIDE); let i = 0; for (const q of p.storeys) for (const f of EACH) { const [a, z] = f(q, p.shafts); r[i++] = a; r[i++] = z; } for (const f of ALL) { const [a, z] = f(p.shafts); r[i++] = a; r[i++] = z; } return r; };
const SECONDS = { 'P rises': .7, 'P lowers': .7, 'K opens': .45, 'K closes': .45, 'N rises': .6, 'N sinks': .6, 'N levels': .6, 'E rises': 2.6, 'E at top': .4, 'E lowers': 1.3, 'G turns': 2.4, 'G lowers': 1.0, 'G returns': .8, 'G rises': .7, 'N returns': .7, 'u sinks': .5, 'u turns': 2.0, 'u rises': .4, 'u returns': .4 };

/* what can be changed: a piece taken out of one storey, or shapes that differ from Babbage's */
const pieces = (m, test, f) => { for (const b of Object.values(m.bodies)) for (const s of b.solids) if (test(s)) f(s); };
const further = (a, part) => m => { const c = Math.cos(a * TAU), d = Math.sin(a * TAU), f = ([x, y]) => [x * c - y * d, x * d + y * c]; pieces(m, s => s.part === part || s.part === 'wire' || s.part === 'F_arms' && s.k < 2, s => { s.outline = s.outline.map(f); s.holes = s.holes.map(h => h.map(f)); }); };
const CHANGES = {
  pin: { damage: { remove: 'wire', level: 3 } }, block: { '+': { damage: { remove: 'r', k: 1, level: 0 } }, '-': { damage: { remove: 't', k: 1, level: 0 } } }, finger: { damage: { remove: 'finger', level: 0 } }, weights: { damage: { counterweight: false } },
  short: { shape: m => pieces(m, s => s.part === 'wire', s => { s.z[1] -= .1; }) }, eight: { '+': { shape: further(-18, 'F_cams2') }, '-': { shape: further(18, 'F_cams') } }
};
const model = fetch(new URL('../data/model.json' + new URL(import.meta.url).search, import.meta.url)).then(r => { if (!r.ok) throw Error('The shapes of the parts did not arrive. Reload the page.'); return r.json(); }), shapes = new Map(); let mill = null, made = '', newest = 0;
/* the machine remembers contacts that it has already worked out, as long as it gets the same shapes again, so changed shapes are kept as well */
async function machine(change, op, start) {
  const c = change ? CHANGES[change][op] || CHANGES[change] : {}, key = change ? `${change} ${CHANGES[change][op] ? op : ''}` : ''; if (mill && made === key) return mill; let m = await model; if (c.shape) { if (!shapes.has(key)) { const own = structuredClone(m); c.shape(own); shapes.set(key, own); } m = shapes.get(key); }
  mill = build(m, { start, damage: c.damage || null }); made = key; return mill;
}
onmessage = async ({ data: { id, op, a, b, change, start } }) => {
  newest = id; let stop = null, read = ''; const rows = [], stage = [], what = [], most = s => Math.max(...digits(s)), all = 3080 + 144 * (most(a) + most(b)); let tick = performance.now();
  try {
    const m = await machine(change, op, start), strokes = [() => m.clear(op), () => m.enter(digits(a)), () => op === '-' ? m.takeAway(digits(b)) : m.add(digits(b))];
    for (let n = 0; n < 3; n++) for (const p of strokes[n]()) { if (p.stage === 'rest' && rows.length) continue; rows.push(flat(p)); stage.push(p.stage); what.push(n); if (performance.now() - tick > 60) { postMessage({ id, part: Math.min(.99, rows.length / all) }); await new Promise(r => setTimeout(r)); if (newest !== id) { mill = null; return; } tick = performance.now(); } }
    read = m.read();
  } catch (e) { stop = String(e.message || e); mill = null; if (!rows.length) { postMessage({ id, failed: stop }); return; } }
  const seg = []; let t = 0; for (let i = 1; i < rows.length; i++) { const l = seg.at(-1); if (l && l.stage === stage[i] && l.what === what[i]) l.to = i; else seg.push({ stage: stage[i], what: what[i], from: i - 1, to: i }); }
  for (const s of seg) { const n = Math.round((s.to - s.from) / 144); s.t0 = t; t += s.stage === 'S turns' ? .8 + (n > 1 ? .42 : .7) * n : s.stage === 'S enters' ? .5 + .24 * n : (SECONDS[s.stage] ?? .5) * (s.what < 2 ? .8 : 1); s.t1 = t; }
  const M = Math.max(1, Math.round(t * HZ)), out = new Float32Array((M + 1) * WIDE); let k = 0;
  for (let m = 0; m <= M; m++) { const now = m / M * t; while (k < seg.length - 1 && now > seg[k].t1 + 1e-9) k++; const s = seg[k]; let u = Math.min(1, Math.max(0, (now - s.t0) / (s.t1 - s.t0))); u += .7 * (u * u * (3 - 2 * u) - u); const f = s.from + u * (s.to - s.from), i = Math.min(rows.length - 1, Math.floor(f)), j = Math.min(rows.length - 1, i + 1), w = f - i, p = rows[i], q = rows[j], o = m * WIDE; for (let c = 0; c < WIDE; c++) out[o + c] = p[c] + (q[c] - p[c]) * w; }
  const end = s => rows[seg.filter(g => g.stage === s && g.what === 2).at(-1)?.to ?? 0], S = end('S turns'), E = end('E at top') === rows[0] ? end('E rises') : end('E at top'), G0 = rows[seg.find(g => g.stage === 'G turns')?.from ?? 0], G1 = end('G turns'), list = f => Array.from({ length: N }, (_, j) => j).filter(f);
  postMessage({ id, data: out, n: M + 1, wide: WIDE, seconds: t, stages: seg.map(s => [s.what, s.stage, s.t0, s.t1]), read, stop, warned: list(j => Math.abs(S[2 * (PER * j + 4)]) > 5), raised: list(j => E[2 * (PER * j + 3) + 1] > .1), carried: list(j => Math.abs(G1[2 * PER * j] - G0[2 * PER * j]) > 9) }, [out.buffer]);
};
