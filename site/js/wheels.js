/* The number wheels: four numbers on one column. What the visitor asks for goes to wheels-worker.js (written by Astra 6.3 in Codex), and the stack shows every position that comes back. The digits are read off the turn of the wheels. */
import { stage } from './stage.js';
import { bench, room, sight, upright } from './bench.js';
const $ = (q, e = document) => e.querySelector(q), $$ = (q, e = document) => [...e.querySelectorAll(q)], INCH = .0254, N = 5, PER = 8, HZ = 60, FLOOR = -.0168;
const SET = ['lowest', 'second', 'third', 'top'], PLACE = ['units', 'tens', 'hundreds', 'thousands', 'ten thousands'], five = s => String(s).padStart(N, '0'), three = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0');
/* the middle of each wheel in its storey, in inches: the lowest first. And the axes, by Babbage's letters */
const MID = [.286, 1.165, 2.052, 2.927], AXIS = { A: [0, 0, 2.1], G: [2.4224, 1.7477, 1.1], J: [-2.4692, 1.6961, 1.1], S: [1.7195, 4.0576, 1.62], L: [-1.8367, 4.0107, 1.62] }, TOP = { A: 19.9, G: 18.9, J: 18.9, S: 19.6, L: 19.7 }, ENDS = [[3.6, 0, .25], [-4.4, 0, .25], [3.33, 5.48, .45]];      // ends: how far the framing plates and the lifting post stick out

/* what happens, stage by stage. o: the order; a, b: the pinions that take the number off and bring it to its place; m: which parts are missing; stuck: the stroke in which the machine stopped, if this is the one. Upwards and straight across the number goes in at G and comes out at J, downwards the other way round */
const STEPS = {
  line: [o => o.up ? 'One storey further' : 'Lined up', (o, a, b, m, stuck) => m === 'pegs' ? `The pegs are gone, so nothing lines up the long wheels. ${stuck ? 'S should rise by nearly half an inch now.' : 'S rises by nearly half an inch just as it stands, and each of its wheels reaches the wheel L of the storey above.'}` : o.up ? `Pointed pegs line up the long wheels. Then the long wheels S rise by nearly half an inch, and each of them reaches the wheel L of the storey above.` : 'Pointed pegs rise into holes in the long wheels L, line them up and sink again.'],
  choose: [o => o.clear ? 'The arms choose' : 'The small wheels choose', (o, a, b, m, stuck) => stuck && !o.clear ? `The small wheel ${a} should go to the wheels that give now, and ${b} to the ones that take.` : (o.clear ? '' : `The small wheel ${a} goes to the wheels that give, and ${b} to the ones that take. `) + (m === 'wedges' ? 'The wedges are gone, so nothing holds the number wheels.' : 'The wedges let go.') + ` The shaft in the middle moves up or down, until two of its arms are level with the ${o.clear ? `${SET[o.clear - 1]} wheels` : 'wheels that give'}.`],
  across: [o => o.clear ? 'Back to nought' : 'The number goes across', (o, a, b) => `The arms turn by nine digits. They meet the lugs inside the wheels and push each wheel along to nought. ` + (o.clear ? 'The small wheels stay out, so the number goes nowhere.' : `A wheel that stood at 7 turns by seven digits, and ${a === 'G' ? 'G, S, L and J' : 'J, L, S and G'} pass that on to the wheel that takes.`)],
  hold: [(o, m) => m === 'wedges' ? 'Not held' : 'Held again', (o, a, b, m, stuck) => stuck === 'withdraw arms' ? 'The arms have done their work and should be drawn clear of the lugs now.' : 'The arms are drawn clear and turn on by one more digit. ' + (m === 'wedges' ? 'The wedges are gone, so every wheel stays where it was left.' : 'The wedges push every number wheel the last fraction of a degree onto its digit.') + (o.clear ? '' : stuck ? ' The small wheels should let go now.' : ' Then the small wheels let go.')],
  back: [() => 'Ready again', (o, a, b, m, stuck) => m === 'pegs' ? `The pegs are gone, so nothing lines up the long wheels. S ${stuck ? 'should sink back into its own storey now' : 'sinks back into its own storey just as it stands'}.` : `Pegs line up the long wheels once more, ${o.up ? 'and S sinks back into its own storey' : 'for whatever comes next'}.${+run.read[o.to - 1] && !stuck ? ' Press again, and the wheels that took the number will give it.' : ''}`]
};
const step = (name, late) => /pegs|S$/.test(name) ? (late ? 'back' : 'line') : name === 'sweep' ? 'across' : /select|open/.test(name) ? 'choose' : 'hold';
const CHANGES = [
  { id: 'pegs', name: 'Take out the pegs that line up the long wheels', numbers: ['08473', '00000', '00000', '00000'], order: { from: 1, to: 4, up: 1 }, why: 'Without the pegs, nothing lines them up.', passed: () => 'The pegs are out, but this time nothing got in the way.' },
  { id: 'wedges', name: 'Take out the wedges that hold the wheels', numbers: ['08473', '00000', '00000', '00000'], order: { from: 1, to: 2, up: 0 }, why: 'Without the wedges, nothing sets the wheels exactly on their digits.', passed: () => 'The wedges are out, but this time nothing got in the way.' },
  { id: 'lug', name: 'File a lug off the lowest wheel', numbers: ['08473', '00000', '00000', '00000'], order: { from: 1, to: 4, up: 1 }, passed: n => n.at(-1) === '0' ? 'The lowest wheel has lost one of its two lugs. But it stood at nought, so nothing had to push it.' : 'The lowest wheel has lost one of its two lugs, and the other one still does the work.', only: 1 }];

let S = null, worker, id = 0, run = null, t = 0, playing = false, change = null, now = '', dirty = true, waiting = null, later = null, pressed = 0, last = null, shine = [0, 0, 0, 0];
const FIELD = [1, 2, 3, 4].map(k => $(`#n${k}`)), tidy = s => s.replace(/[\s'’]/g, '').replace(/^\d{1,3}(?:,\d{3})+$/, m => m.replaceAll(',', '')), bare = s => tidy(s).replace(/^0+(?=\d)/, '') || '0', field = k => FIELD[k], chosen = n => +$(`[name=${n}]:checked`).value, pick = (n, v) => { $(`[name=${n}][value="${v}"]`).checked = true; };
/* the numbers that stand on the wheels when everything has come to rest, the lowest wheels first */
let numbers = FIELD.map(e => e.value);
/* the turn of set k in storey j at the moment f, and the digit that it shows */
const angle = (k, j, f) => { const a = Math.floor(f), b = Math.min(run.n - 1, a + 1), c = 2 * (PER * j + k), w = f - a; return run.data[a * run.wide + c] * (1 - w) + run.data[b * run.wide + c] * w; }, digit = v => ((Math.round(-v / 18) % 10) + 10) % 10;

/* ---- where the camera stands */
const HERE = { x: -.95, y: .240, z: -.04 }, CUT = .0137 + 3.15 * INCH;
const VIEW = {
  front: [{ ...HERE, fit: [.37, .60], fov: 24, po: 1.24, az: 0 }, { ...HERE, fit: [.37, .57], fov: 24, po: 1.24, az: 0 }],
  behind: [{ ...HERE, z: -.06, fit: [.37, .60], fov: 24, po: 1.2, az: 2.85 }, { ...HERE, z: -.06, fit: [.37, .58], fov: 24, po: 1.2, az: 2.85 }],
  above: [{ x: -.952, y: .0137, z: -.047, fit: [.32, .235], fov: 4.8, po: .0001, az: 0, cut: CUT }, { x: -.952, y: .0137, z: -.047, fit: [.34, .235], fov: 4.8, po: .0001, az: 0, cut: CUT }],
  both: [{ x: -.55, y: .46, z: .02, d: 3.2, fov: 27, sx: .14, sy: -.03, po: 1.33, az: -.42 }, { x: -.55, y: .52, z: .02, d: 3.1, fov: 30, sx: 0, sy: 0, po: 1.33, az: -.42 }]
};
const B = bench({ VIEW, start: 'front', floors: { count: N, first: 1, name: i => `Storey ${i + 1}, the ${PLACE[i]}` }, reach: { near: .5, far: 9, low: .02, high: 1.2 }, level: FLOOR, moved: () => { dirty = true; } });

/* ---- one moment */
const make = c => { const e = document.createElement('span'); e.className = c; e.style.display = 'none'; $('#beside').append(e); return e; }, side = { gives: Array.from({ length: N }, () => make('fig')), takes: Array.from({ length: N }, () => make('fig')) }, word = { gives: make('fig word'), takes: make('fig word') }, letters = Object.keys(AXIS).map(l => { const e = make('fig letter'); e.textContent = l; return e; }), note = Object.assign(document.createElement('span'), { className: 'note', hidden: true }); word.gives.textContent = 'gives'; word.takes.textContent = 'takes'; $('#floor').append(note);
const order = () => { const m = run?.orders.length && (run.stages.find(s => t < s[3]) || run.stages.at(-1)); return m ? run.orders[m[0]] : null; }, live = () => run?.orders.length && !run.old ? order() : null;
function show() {
  const f = run ? Math.min(run.n - 1, t * run.hz) : 0, on = run && t < run.seconds; if (run && S?.machine) S.pose(run.data, Math.floor(f) * run.wide, Math.min(run.n - 1, Math.floor(f) + 1) * run.wide, f - Math.floor(f));
  const text = numbers.map((n, k) => run ? Array.from({ length: N }, (_, j) => digit(angle(k, N - 1 - j, f))).join('') : n), moves = numbers.map((_, k) => Array.from({ length: N }, (_, j) => !!on && Math.abs(angle(k, j, Math.min(run.n - 1, Math.floor(f) + 1)) - angle(k, j, Math.floor(f))) > .02));
  /* in the table, what was set by hand stands at once. Only what the machine does itself runs through the digits */
  text.forEach((n, k) => { const e = field(k), v = waiting || run?.old ? numbers[k] : n; if (document.activeElement !== e && e.value !== v && !e.dirty) e.value = v; });
  const o = live(), from = o?.clear || o?.from || chosen('from'), to = o ? o.to : chosen('to');
  for (const [n, k] of [['gives', from - 1], ['takes', (to || 0) - 1]]) side[n].forEach((e, j) => { e.textContent = k < 0 ? '' : text[k][N - 1 - j]; e.classList.toggle('moves', k >= 0 && moves[k][j]); });
  if (run) { const s = $('#scrub'); s.value = Math.round(t / run.seconds * 1000); s.style.setProperty('--at', `${(t / run.seconds * 100).toFixed(1)}%`); tell(); } dirty = false;
}
/* the two numbers that take part stand beside the stack, each digit at the height of its wheel, and each number on the side where its small wheel works */
function beside() {
  if (!S?.machine) return; const P = S.P, [W, H] = S.size, M = S.machine, eye = S.cam.position, up = upright(), above = B.view === 'above', per = d => H / (2 * Math.tan(P.fov * Math.PI / 360) * d), at = (x, y, z) => { const w = M.world(x * INCH, y * INCH, z * INCH); return [S.spot(...w), per(Math.hypot(eye.x - w[0], eye.y - w[1], eye.z - w[2]))]; };
  const from_ = B.storey, o = live(), way = o ? o.up : chosen('up'), from = o?.clear || o?.from || chosen('from'), to = o ? o.to : chosen('to'), mid = at(0, 9, 0)[0][0], hide = e => { e.style.display = 'none'; }, put = (e, x, y, dx, size) => { e.style.display = ''; if (size) e.style.fontSize = `${size.toFixed(1)}px`; e.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(${dx}, -50%)`; };
  for (const [n, k, pinion] of [['gives', from - 1, way === -1 ? 'J' : 'G'], ['takes', (to || 0) - 1, way === -1 ? 'G' : 'J']]) {
    const [px, pz] = AXIS[pinion], left = at(px, 9, pz)[0][0] < mid; let high = 1e9, edge = 0;
    side[n].forEach((e, j) => {
      const y = j * 3.697 + MID[Math.max(0, k)]; let X = left ? 1e9 : -1e9; for (const [x, z, r] of [...Object.values(AXIS), ...ENDS]) { const [q, p] = at(x, y, z); X = left ? Math.min(X, q[0] - r * INCH * p) : Math.max(X, q[0] + r * INCH * p); } const [q, p] = at(0, y, 0), size = 3.697 * INCH * p * Math.sin(P.po);
      if (above) { if (k < 0 || j !== from_) return hide(e); const [c, m] = at(px, y, pz), s = up || innerHeight < 560 ? 30 : 46, x = c[0] + (left ? -1 : 1) * (1.1 * INCH * m + 26); put(e, x, c[1], left ? '-100%' : '0', s); high = c[1] - s * .95; edge = x; return; }
      if (k < 0 || size < 22 || q[1] < (up ? 60 : 50) || q[1] > H - (up ? 6 : 58)) return hide(e); const s = Math.min(46, size * (size < 60 ? .62 : .44)), x = X + (left ? -1 : 1) * size * .2; put(e, x, q[1], left ? '-100%' : '0', s); high = Math.min(high, q[1] - s * .95); edge = x;
    });
    if (high < 1e8) put(word[n], edge, high, left ? '-100%' : '0'); else hide(word[n]);
  }
  const back = Math.cos(P.az) < 0; letters.forEach(e => { const l = e.textContent, [x, z] = AXIS[l]; e.classList.toggle('on', above); if (B.view === 'both' || !above && (up || innerHeight < 560 || back && !'SL'.includes(l))) return hide(e); const [q] = at(x, above ? (P.cut - .0137) / INCH : TOP[l] + ('GJ'.includes(l) ? 1.35 : .6), z); if (q[1] < (up ? 58 : 48) || q[1] > H - 20) hide(e); else put(e, q[0] + (above ? 0 : l === 'G' ? -13 : l === 'J' ? 13 : 0), q[1], '-50%'); });
  /* a digit that is moved past the end. Where there is no room for the note, the words under the numbers say the same */
  const lost = run?.lost && !run.old && !above && !up && B.view !== 'both' ? run.lost : null; note.hidden = !lost; if (lost) { const [x, z, r] = AXIS.L, [q, p] = at(x, lost.up > 0 ? 19.2 : .2, z), right = q[0] > mid; note.textContent = `The ${lost.digit} has no storey to go to`; const x0 = q[0] + (right ? 1 : -1) * (r * INCH * p + 12), wide = note.offsetWidth; note.hidden = right ? x0 + wide > W - 8 : x0 - wide < $('.panel').offsetWidth + 8; note.style.transform = `translate(${x0.toFixed(1)}px, ${q[1].toFixed(1)}px) translate(${right ? '0' : '-100%'}, -50%)`; }
}
/* s: one stage of the run. stuck: the stroke that failed, if there is one */
const part = (s, stuck) => step(stuck || s[1], run.stages.some((q, n) => n < run.stages.indexOf(s) && q[0] === s[0] && q[1] === 'sweep')), failed = () => run.stop ? run.stop.split(' at step')[0] : '';
function tell() {
  const i = run.stages.findIndex(q => t < q[3]), s = run.stages[i < 0 ? run.stages.length - 1 : i]; if (!s) { $('#now').hidden = true; return; } const stuck = i < 0 ? failed() : '', key = `${id} ${s[0]} ${part(s, stuck)} ${stuck}`; if (key === now) return; now = key; $('#now').hidden = false; words(s, stuck);
}
function words(s, stuck) {
  const o = run.orders[s[0]], k = part(s, stuck), m = run.mode?.id, [a, b] = o.up === -1 ? ['J', 'G'] : ['G', 'J']; $('#nowtitle').textContent = stuck ? 'Here it stops' : STEPS[k][0](o, m); $('#nowtext').textContent = STEPS[k][1](o, a, b, m, stuck); $('#nowfact').textContent = k === 'across' && run.lost ? `The ${run.lost.digit} in the ${run.lost.up > 0 ? 'top' : 'lowest'} storey has no storey ${run.lost.up > 0 ? 'above' : 'below'} it to go to.` : '';
}
/* What should have come out. The page works this out by itself, with ordinary sums, and compares it with what the wheels show */
function expected(o, before) { const n = before.map(x => [...x].reverse().map(Number)); if (o.clear) { n[o.clear - 1] = [0, 0, 0, 0, 0]; return n.map(x => x.slice().reverse().join('')); } const a = n[o.from - 1], b = n[o.to - 1]; n[o.from - 1] = [0, 0, 0, 0, 0]; n[o.to - 1] = b.map((d, j) => (d + (a[j - o.up] || 0)) % 10); return n.map(x => x.slice().reverse().join('')); }
function verdict() {
  const v = $('#verdict'), o = run.orders.at(-1); if (!o) { v.textContent = ''; return; } const a = +run.before[(o.clear || o.from) - 1], b = o.clear ? 0 : +run.before[o.to - 1], r = o.clear ? 0 : +run.read[o.to - 1], right = expected(o, run.before).join() === run.read.join(), to = o.clear ? '' : SET[o.to - 1], n = three, lost = run.lost?.digit, m = run.mode; v.className = right && !run.stop ? 'ok' : 'no'; v.replaceChildren();
  if (run.stop) return v.append(jam(o, right)); if (!right) return v.append('That is wrong.');
  if (o.clear) return v.append(`The ${SET[o.clear - 1]} wheels stand at nought.`); if (!a) return v.append(`The ${SET[o.from - 1]} wheels stood at nought, so there was nothing to hand on.`);
  const shifted = o.up > 0 ? a * 10 : o.up < 0 ? Math.floor(a / 10) : a, kept = shifted % 1e5, sum = b + kept, went = !o.up ? '' : lost ? `${n(a)} has moved ${o.up > 0 ? 'up' : 'down'} by one place. That leaves ${n(kept)}, because the ${lost} at the ${o.up > 0 ? 'front' : 'end'} had no storey to go to. ` : `${n(a)} has become ${n(kept)}. `, gone = lost ? ` The ${lost} at the ${o.up > 0 ? 'front' : 'end'} had no storey to go to.` : '';
  if (!b) v.append(o.up > 0 ? (lost ? `${n(a)} has moved up by one place.${gone} ${n(r)} is left.` : `That is right: ${n(a)} has become ${n(r)}, ten times as much.`) : o.up < 0 ? (lost ? `${n(a)} has moved down by one place, and that leaves ${n(r)}.${gone}` : `That is right: ${n(a)} has become ${n(r)}, a tenth of it.`) : `That is right: ${n(a)} now stands on the ${to} wheels.`);
  else if (sum === r) v.append(`${went}That is right: ${n(b)} and ${n(kept)} make ${n(r)}. No digit passed nine, so nothing had to be carried.`);
  else { const link = Object.assign(document.createElement('a'), { href: `machine.html#${b}+${kept}`, textContent: 'the carriage' }); v.append(`${went}Digit by digit that is right: ${n(r)}. But ${n(b)} and ${n(kept)} make ${n(sum)}. ${sum > 99999 && String(sum % 1e5) === String(r) ? 'The one in front has no wheel to stand on.' : 'Where a wheel passed nine, the ten is lost.'} For that they need `, link, '.'); }
  if (m && (!m.only || m.only === (o.clear || o.from))) v.append(` ${m.passed(run.before[(o.clear || o.from) - 1])}`);
}
/* Why it is stuck, from the machine's own report. The report names the stroke that failed, and then the two parts that are in each other's way. All kinds that came up in 12,348 chains of random orders have their words here */
const swept = r => r.stages.some(q => q[1] === 'sweep') && !/^sweep/.test(r.stop || '');
function jam(o, right) {
  const s = run.stop, stroke = s.split(' at step')[0], at = j => `in the ${PLACE[j]} storey`, set = k => SET[k - 1], n = r => three(+r); let m, what = `Two parts are in each other’s way: ${s}.`;
  if (m = s.match(/S(\d) \/ L(\d) miss by (-?[\d.]+)/)) { const by = `by ${Math.abs(m[3]).toFixed(2)} degrees`; what = stroke === 'raise S' ? `The long wheels S can’t rise: ${at(+m[1])}, their teeth miss the gaps of L ${+m[2] < N ? 'in the storey above' : 'above it'} ${by}.` : `The long wheels S can’t come down: ${at(+m[1])}, their teeth miss the gaps of L ${by}.`; }
  else if (m = s.match(/([ASL])(\d)(?:\/\d)? against driven ([GJ])(\d)/)) what = `The small wheel ${m[3]} can’t get ${stroke === 'select wheels' ? 'in' : 'out'}: ${at(+m[4])}, a tooth of the ${m[1] === 'A' ? `${set(+m[2])} wheel` : `long wheel ${m[1]}`} is in its way.`;
  else if (m = s.match(/Arm enters lug A(\d)\/(\d)/)) what = `The arms can’t get ${stroke === 'select arms' ? 'to their place' : 'clear'}: ${at(+m[2])}, a lug of the ${set(+m[1])} wheel is in their way.`;
  const far = !swept(run) ? (o.clear ? `The ${set(o.clear)} wheels haven’t been brought to nought yet.` : 'The number hasn’t been handed on yet.') : o.clear ? `The ${set(o.clear)} wheels already stand at nought.` : !right ? `The ${set(o.to)} wheels read ${n(run.read[o.to - 1])}, and that is wrong.` : !+run.before[o.from - 1] ? `The ${set(o.from)} wheels stood at nought, so there was nothing to hand on.` : run.lost ? `The ${run.lost.digit} had no storey to go to, and the ${set(o.to)} wheels read ${n(run.read[o.to - 1])}.` : `The number is across: the ${set(o.to)} wheels read ${n(run.read[o.to - 1])}.`;
  return `It is stuck. ${far} ${swept(run) ? 'But t' : 'T'}${what.slice(1)}${run.mode?.why ? ` ${run.mode.why}` : ''}`;
}
const label = () => { $('#play').textContent = playing ? 'Pause' : run && t >= run.seconds ? 'Play again' : 'Play'; };
/* the wheels that take part are lit a little more, and the others a little less */
function lights(dt) { if (!S?.machine) return false; const o = live(), on = o ? [o.clear || o.from, o.to] : [chosen('from'), chosen('to')], k = S.calm ? 1 : 1 - Math.exp(-dt * 7); let moved = false; shine = shine.map((v, i) => { const to = on.includes(i + 1) ? .1 : -.5, n = Math.abs(to - v) < .004 ? to : v + (to - v) * k; if (n !== v) moved = true; return n; }); if (moved) S.machine.light(b => b.length === 2 && b[0] === 'A' ? shine[+b[1]] : 0); return moved; }

/* ---- something new to do */
const wrong = s => !/^\d*$/.test(tidy(s)) ? 'Only whole numbers fit on these wheels. Use digits alone, without a sign or a point.' : bare(s).length > N ? `This number has ${bare(s).length} digits, and there are only five storeys.` : '';
function fine(f) { const w = wrong(f.value), p = $('#wrong'); f.setAttribute('aria-invalid', String(!!w)); if (w) { f.setAttribute('aria-describedby', 'wrong'); if (p.textContent !== w) p.textContent = w; } else { f.removeAttribute('aria-describedby'); if (!$('[aria-invalid=true]')) p.textContent = ''; } return !w; }
function finish() { if (run && t < run.seconds) { t = run.seconds; playing = false; show(); } }
/* The machine answers one question after the other. What is asked for meanwhile waits, and the newest wish counts */
function when(f) { if (!worker) return; if (!waiting) return f(); later = f; if (!run) $('#verdict').textContent = 'The wheels are still on their way. They start by themselves.'; }
function ask(orders, { start = null, mode = change } = {}) {
  finish(); const before = start || numbers, fresh = start || run?.stop ? before : null; waiting = { orders, before, mode, old: run }; numbers = before; if (orders.length) $('#verdict').textContent = '';
  worker.postMessage({ id: ++id, start: fresh, do: orders, change: mode?.id || '' });
}
/* a new number is set by hand: the wheels turn to it on the shortest way */
function byhand(m) { const old = waiting.old, w = m.wide, d = new Float32Array(2 * w), a = old ? old.data.subarray((old.n - 1) * w, old.n * w) : null; d.set(m.data.subarray(0, w), w); for (let c = 0; c < w; c++) { const to = m.data[c], turn = c % 2 === 0, half = c < 2 * PER * N && c % (2 * PER) < 8 || c === 2 * PER * N ? 180 : 360; d[c] = a ? (turn ? a[c] - half * Math.round((a[c] - to) / half) : a[c]) : to; } return { ...m, data: d, n: 2, hz: S && !S.calm && a ? 1 / .6 : 1000, seconds: S && !S.calm && a ? .6 : .001, stages: [] }; }
function heard({ data: m }) {
  if (m.id !== id || m.part != null) return; const w = waiting, next = later; later = null; if (m.failed) { waiting = null; $('#verdict').textContent = m.failed; return; }
  const o = w.orders[0], a = o && !o.clear && o.up ? w.before[o.from - 1] : '', digit = o?.up > 0 ? a[0] : o?.up < 0 ? a[N - 1] : '0'; run = { ...(w.orders.length ? { ...m, hz: HZ } : byhand(m)), orders: w.orders, before: w.before, mode: w.mode, lost: +digit && (!m.stop || swept(m)) ? { digit, up: o.up } : null, old: !w.orders.length }; waiting = null; numbers = run.read; now = ''; t = 0; last = o && !o.clear && !run.stop ? o : null; fit(); $('.time').hidden = !w.orders.length; $('#now').hidden = !w.orders.length; if (w.orders.length && run.stages.length) { room([...run.stages.map(s => [s, '']), ...(run.stop ? [[run.stages.at(-1), failed()]] : [])], q => words(...q)); if (!upright()) down(); } playing = true; label(); dirty = true; if (!S) { t = run.seconds; playing = false; show(); verdict(); } else if (!S.machine && w.orders.length) $('#verdict').textContent = 'The wheels are still on their way. They start by themselves.'; if (next) { finish(); next(); }
}
function fit() { const c = run?.mode?.id; S?.machine?.without(c === 'wedges' ? 'wedge' : null, null, c === 'pegs' ? 'bare' : c === 'lug' ? 'filed' : ''); }
function frame(dt) {
  let moved = B.step(dt); if (lights(dt)) moved = true;
  if (playing && run && S.machine) { if (!t && !run.old) $('#verdict').textContent = ''; t = Math.min(run.seconds, t + dt * ($('#slow').checked && !run.old ? .3 : 1)); dirty = true; if (t >= run.seconds) { playing = false; show(); if (!run.old) { verdict(); if (!upright()) down(); } label(); } } if (dirty) { show(); moved = true; } if (moved) { B.sheet(); S.cam.updateMatrixWorld(); requestAnimationFrame(beside); } return moved;
}

/* ---- the page */
/* what the visitor types counts as it stands in the field. Every other number is the one that its wheels come to rest at */
const own = f => f.dirty || f === document.activeElement, typed = () => { for (const e of FIELD) if (own(e) && !fine(e)) { e.focus(); return null; } return FIELD.map((e, k) => own(e) ? five(bare(e.value)) : numbers[k]); };
/* the wheels turn to a number that was typed */
const turn = () => { const ready = FIELD.map(f => f.dirty && f !== document.activeElement && !wrong(f.value)), n = FIELD.map((f, k) => ready[k] ? five(bare(f.value)) : numbers[k]); FIELD.forEach((f, k) => { if (ready[k]) f.dirty = false; }); if (n.join() !== numbers.join()) ask([], { start: n }); };
const down = () => requestAnimationFrame(() => sight(S?.calm)), front = () => { if (S && B.view === 'both') B.stand('front'); };
function hand(clear) {
  finish(); const n = typed(); if (!n) return; const fresh = n.join() !== numbers.join(); FIELD.forEach(f => { f.dirty = false; }); let from = chosen('from'), to = chosen('to'); const up = chosen('up');
  /* once more: the number goes on from where it stands now */
  if (!clear && !fresh && last && last.from === from && last.to === to && !+n[from - 1] && +n[to - 1]) { [from, to] = [to, from]; pick('from', from); pick('to', to); }
  ask([clear ? { clear: from } : { from, to, up }], { start: fresh ? n : null }); front(); down();
}
/* a double press counts once */
const press = clear => { const now = performance.now(); if (now - pressed < 400) return; pressed = now; when(() => hand(clear)); }, leave = () => { const a = document.activeElement; if (FIELD.includes(a)) a.blur(); };
$('#hand').onsubmit = e => { e.preventDefault(); leave(); press(false); }; $('#clear').onclick = () => press(true);
const set = (list, o) => { list.forEach((n, k) => { field(k).value = n; field(k).dirty = false; fine(field(k)); }); pick('from', o.from); pick('to', o.to); pick('up', o.up); };
$('#any').onclick = () => when(() => { finish(); const r = n => Math.floor(Math.random() * n), from = 1 + r(4), to = 1 + (from + r(3)) % 4, o = { from, to, up: [1, 0, -1][r(3)] }, list = [0, 1, 2, 3].map(k => five(k === from - 1 ? 100 + r(9900) : k === to - 1 && r(2) ? 0 : r(3) ? r(10 ** (2 + r(4))) : 0)); set(list, o); ask([o], { start: list }); front(); down(); });
$('#example').onclick = () => when(() => { finish(); const o = { from: 1, to: 4, up: 0 }, list = ['08473', '00000', '00000', '01528']; set(list, o); change = null; named(); ask([o], { start: list }); front(); down(); });
/* the same wheels can't give and take: whoever chooses that swaps the two */
for (const [n, m] of [['from', 'to'], ['to', 'from']]) $$(`[name=${n}]`).forEach(r => { r.onchange = () => { finish(); if (chosen(m) === +r.value) { const free = [1, 2, 3, 4].find(v => v !== +r.value && v === r.before) || [4, 3, 2, 1].find(v => v !== +r.value); pick(m, free); } $$(`[name=${n}]`).forEach(q => { q.before = +r.value; }); if (run) run.old = true; last = null; dirty = true; S?.touch(); }; });
$$('[name=up]').forEach(r => { r.onchange = () => { finish(); if (run) run.old = true; dirty = true; S?.touch(); }; });
FIELD.forEach(f => { f.onfocus = () => { finish(); document.body.classList.add('typing'); if (!wrong(f.value)) f.value = bare(f.value); f.select(); f.fresh = true; }; f.onclick = () => { if (f.fresh) { f.fresh = false; setTimeout(() => f.select(), 0); } }; f.oninput = () => { f.dirty = true; if (f.getAttribute('aria-invalid') === 'true') fine(f); }; f.onblur = () => { f.fresh = false; document.body.classList.remove('typing'); if (!fine(f)) return; f.value = five(bare(f.value)); if (f.dirty) when(turn); }; });
$('#changes').append(...[null, ...CHANGES].map(c => { const l = document.createElement('li'), b = document.createElement('button'); b.type = 'button'; b.dataset.change = c?.id || ''; b.textContent = c ? c.name : 'Leave the machine as it is'; b.onclick = () => when(() => { finish(); change = c; named(); const o = c?.order || { from: 1, to: 4, up: 1 }, list = c?.numbers || ['08473', '00000', '00000', '00000']; set(list, o); ask([o], { start: list }); front(); down(); }); l.append(b); return l; }));
const named = () => $$('#changes button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.change === (change?.id || '')))); named();
/* whatever was typed or pressed before this script had arrived counts too */
function early() { FIELD.forEach(f => { f.dirty = f.value !== f.defaultValue; }); if ($('#hand').early) { leave(); when(() => hand(false)); } else if (FIELD.some(f => f.dirty)) when(turn); }
$('#play').onclick = () => { if (!run) return; if (t >= run.seconds) { t = 0; $('#verdict').textContent = ''; } playing = !playing; label(); dirty = true; }; $('#scrub').oninput = e => { if (!run) return; playing = false; t = e.target.value / 1000 * run.seconds; dirty = true; if (t >= run.seconds) verdict(); else $('#verdict').textContent = ''; label(); }; $('.time').hidden = true;
try { worker = new Worker(new URL('./wheels-worker.js' + new URL(import.meta.url).search, import.meta.url), { type: 'module' }); worker.onmessage = heard; worker.onerror = () => { waiting = later = null; $('#verdict').textContent = 'The machine could not be started. Reload the page to try again.'; }; ask([], { start: numbers }); early(); } catch (e) { $('#verdict').textContent = 'The machine could not be started. Reload the page, or try another browser.'; }
try {
  S = await stage($('#floor'), { main: 'wheels' }); window.stage = S; B.open(S); await S.ready; S.day(1); S.touch(); S.frame = frame; requestAnimationFrame(() => $('#floor').classList.add('up')); await S.stands; fit(); $('.deck').hidden = false; dirty = true; B.ready(); if (location.hash === '#above') B.stand('above', true);
  if (!S.small) S.bring('tower').then(() => { $('[data-view=both]').hidden = false; }, e => console.warn(e));
} catch (e) { console.error(e); if (S) S.frame = null; S = null; $('#floor').classList.add('still'); if (run) { t = run.seconds; playing = false; if (!run.old) verdict(); label(); } show(); }
window.machinePage = { get run() { return run; }, get t() { return t; }, set t(v) { t = v; playing = false; dirty = true; }, get playing() { return playing; }, get waiting() { return !!waiting; } };
