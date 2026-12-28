/* Works out a multiplication with both machines in gear. The machines (machine/both.js, written by Astra 6.3 in Codex) go from one position to the next by contact, some thousand of them in every pass. They leave here at sixty for every second that is shown, one pass after the other, as soon as each is done.
   The page asks with { id, a, b, change, op, start }. start: the digits that the carriage still shows. What comes back for a pass: where everything stands (tower, wheels: one row for every sixtieth of a second, laid out as in worker.js and wheels-worker.js), its strokes with their times, and what can be read off the wheels when it has ended. */
import { build } from '../machine/both.js';
const N = 30, LOW = 5, HZ = 60, MARK = new URL(import.meta.url).search, WIDE = 2 * (9 * N + 4), WIDE2 = 2 * (8 * LOW + 7);
/* how long each stroke is shown, in seconds, in the first pass that counts. Everything in it is new there. Later ones go faster, and where no ten is carried its strokes are short */
const SECONDS = { 'u turns': 2, 'sweep': 2.7, 'P rises': .35, 'P lowers': .3, 'K opens': .22, 'K closes': .22, 'N rises': .22, 'N levels': .2, 'N returns': .2, 'insert pegs': .16, 'release pegs': .16, 'raise S': .4, 'lower S': .3, 'select wheels': .42, 'withdraw wheels': .32, 'open wedges': .2, 'close wedges': .28, 'select arms': .25, 'withdraw arms': .2, 'free turn': .25, 'E rises': .8, 'E at top': .1, 'E lowers': .3, 'G turns': .8, 'G lowers': .22, 'G returns': .22, 'G rises': .2, 'u sinks': .3, 'u rises': .3, 'u returns': .3 }, LATER = .7, IDLE = { 'E rises': .4, 'G turns': .35 };
/* what can be changed. The numbers that go with it are in multiply.js */
const CHANGES = { apart: { distance: 4.2 }, tooth: { damage: { cutL: 0 } }, nought: { damage: { countZero: true } }, pegs: { damage: { stay: true } }, block: { damage: { carriage: { remove: 'r', k: 1, level: 0 } } } };

function tower(p) {
  const s = p.shafts, r = new Float32Array(WIDE); let i = 0; const put = (a, z) => { r[i++] = a; r[i++] = z; };
  for (const q of p.storeys) { put(q.D[0], 0); put(q.D[0], q.pin0[1]); put(q.D[0], q.pin1[1]); put(0, q.W[1]); put(q.E[0], s.E[1]); put(q.N[0], s.N[1]); put(s.G[0], q.M[1]); put(...q.S); put(q.P[0], q.P[1]); }
  put(0, s.E[1]); put(s.G[0], s.G[1]); put(s.K[0], 0); put(s.D[0], s.D[1]); return r;
}
function wheels(p, m) {
  const s = p.shafts, r = new Float32Array(WIDE2); let i = 0; const put = (a, z = 0) => { r[i++] = a; r[i++] = z; };
  for (const q of p.storeys) { for (const a of q.A) put(a); put(q.G, s.G); put(q.J, s.J); put(q.S, s.S); put(q.L); }
  put(...s.inner); put(0, s.S); put(0, s.pegs); put(0, (1 - s.hold) * (m.wedge.outside - m.wedge.root)); put(0, s.G); put(0, s.J); put(p.cap); return r;
}
/* the positions of one pass, at the pace of the picture. Only positions that the machines went through are taken, none in between */
function film(rows, names, pace, none) {
  const pick = [0], stages = []; let from = 0;
  while (from < rows.length - 1) {
    const name = names[from + 1]; let to = from + 1; while (to < rows.length - 1 && names[to + 1] === name) to++;
    const n = Math.max(1, Math.round((none && IDLE[name] || (SECONDS[name] ?? .2)) * pace * HZ)), t = (pick.length - 1) / HZ; for (let j = 1; j <= n; j++) { let u = j / n; u += .7 * (u * u * (3 - 2 * u) - u); pick.push(from + Math.round(u * (to - from))); } stages.push([name, t, t + n / HZ]); from = to;
  }
  const n = pick.length, T = new Float32Array(n * WIDE), W = new Float32Array(n * WIDE2); pick.forEach((k, i) => { T.set(rows[k][0], i * WIDE); W.set(rows[k][1], i * WIDE2); }); return { n, seconds: (n - 1) / HZ, stages, tower: T, wheels: W };
}
const load = async f => { const r = await fetch(new URL(`../data/${f}.json${MARK}`, import.meta.url)); if (!r.ok) throw Error('The shapes of the parts did not arrive. Reload the page.'); return r.json(); };
const models = Promise.all(['model', 'wheels-model', 'wheels-cage'].map(load)).then(([t, w, cage]) => [t, { ...w, cage }]); models.catch(() => {});
let newest = 0; const breath = () => new Promise(r => setTimeout(r));

onmessage = async ({ data: { id, a, b, change, op, start } }) => {
  newest = id; let rows = [], names = [], pass = 0, first = true, stop = null; const post = q => postMessage({ id, ...q }, [q.tower.buffer, q.wheels.buffer]);
  try {
    const [t, w] = await models; if (newest !== id) return; const fresh = !+start, c = build(t, w, { levels: N, start: fresh ? '0' : start, ...CHANGES[change] });
    /* how far the lifts and turns went that tell where a ten was owed */
    const at = (name, f) => { const i = names.lastIndexOf(name); return i < 0 ? [] : Array.from({ length: N }, (_, j) => j).filter(j => f(rows[i][0], 18 * j)); };
    const send = s => post({ pass, order: s?.order, first, placement: c.placement, ...film(rows, names, pass < 2 ? .38 : .38 * LATER, s && !s.carried.length), raised: at('E rises', (r, o) => r[o + 7] > .1), carried: s?.carried || [], read: s?.read, sets: s?.sets, back: s?.back, top: s?.top, stop });
    try {
      for (const p of op === '-' ? c.takeAway(a, b) : c.multiply(a, b)) {
        const s = p.summary; rows.push([tower(p.tower), wheels(p.wheels, w)]); names.push(p.stage); if (!s) continue;
        /* a carriage that stands at nought already need not be cleared */
        if (!(fresh && pass === 0 && op !== '-' && +b)) { send(s); first = false; } pass++; rows = []; names = []; await breath(); if (newest !== id) return;
      }
    } catch (e) { stop = String(e.message || e); if (rows.length < 2) throw e; send(null); }
    postMessage({ id, done: true, stop });
  } catch (e) { postMessage({ id, failed: String(e.message || e) }); }
};
