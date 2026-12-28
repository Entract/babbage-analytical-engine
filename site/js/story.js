/* The story: while somebody scrolls, the camera goes from one place to the next. Nothing on the floor moves by itself except the one thing that works. */
import { FLOOR, MILL, PLAN, mix, smooth, stage } from './stage.js';
const MARK = new URL(import.meta.url).search;      // on the website every address ends in a mark of the version (?v=...), and what a script loads gets the same one
const $ = (q, e = document) => e.querySelector(q), $$ = (q, e = document) => [...e.querySelectorAll(q)], five = s => s.replace(/\B(?=(\d{5})+(?!\d))/g, ' ');

/* ---- what the log says first, on the first and on the last screen */
fetch('data/log.json' + MARK).then(r => r.json()).then(days => {
  const list = days.flatMap(d => d.entries.map(e => ({ ...e, day: d.day }))), day = iso => new Date(iso + 'T12:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }), link = (e, text) => Object.assign(document.createElement('a'), { href: `work.html#${e.id}`, textContent: text });
  const first = list[0], next = days[0].next; $('#latest').append(`${day(first.day)} · ${first.short} `, next ? next + ' ' : '', Object.assign(document.createElement('a'), { href: 'work.html', textContent: 'Follow the work' }));
  for (const e of list.slice(0, 3)) { const p = document.createElement('p'); p.append(link(e, e.title), document.createElement('br'), e.short); $('#log').append(p); }
}).catch(() => {});

/* ---- where the camera stands for each part of the story, on a wide screen and on an upright one.
   x, y, z: what it looks at; d: from how far; po: how far from straight above; az: from which side; sx, sy: where that lies beside the middle of the screen */
const VIEW = {
  start:   [{ x: -.15, z: .95, d: 8.4, fov: 15.6, sx: .02, sy: -.27, veil: .42 }, { x: -.15, z: .95, d: 8.4, fov: 16.4, sx: -.27, sy: -.345 }],
  plan:    [{ x: -.15, z: .95, d: 12.2, fov: 15.6, sx: -.010, sy: -.20, veil: .42 }, { x: -.15, z: .95, d: 11.2, fov: 17, sx: -.355, sy: -.24 }],
  foresee: [{ x: .30, z: .12, y: .3, d: 5.6, fov: 20, sx: .20, sy: -.10, po: .62, az: -.25, veil: .6 }, { x: .28, z: .1, y: .62, d: 6.6, fov: 24, sx: .02, sy: -.03, po: .66, az: -.25 }],
  stands:  [{ x: .02, y: 1.36, z: 0, d: 7.3, fov: 27, sx: .15, sy: -.045, po: 1.40, az: -.62, veil: .35 }, { x: .02, y: 1.36, z: 0, d: 7.3, fov: 29, sx: 0, sy: -.065, po: 1.40, az: -.62 }],
  cut:     [{ x: .045, y: .05, z: -.004, d: 2.35, fov: 14, sx: .205, sy: 0, veil: .55, cut: .081, plan: .16, sheet: 1 }, { x: .0, y: .05, z: -.004, d: 2.35, fov: 11.6, sx: .0, sy: -.06, cut: .081, plan: .16, sheet: 1 }],
  add:     [{ x: .05, y: .42, z: 0, d: 2.0, fov: 27, sx: .16, sy: 0, po: 1.18, az: -.52, veil: .5 }, { x: .04, y: .42, z: 0, d: 2.0, fov: 28, sx: 0, sy: -.02, po: 1.16, az: -.52 }],
  tests:   [{ x: .04, y: .62, z: 0, d: 2.6, fov: 27, sx: .17, sy: 0, po: 1.05, az: .75, veil: .55 }, { x: .04, y: .62, z: 0, d: 2.6, fov: 28, sx: 0, sy: 0, po: 1.05, az: .75 }],
  rest:    [{ x: -.15, z: .95, d: 10.3, fov: 15.6, sx: .002, sy: -.25, az: -.04, veil: .42 }, { x: -.15, z: .95, d: 10.2, fov: 16.6, sx: -.33, sy: -.27, az: -.04 }],
  follow:  [{ x: .62, y: .62, z: .1, d: 4.6, fov: 26, sx: .21, sy: 0, po: 1.42, az: .42, veil: .8 }, { x: .5, y: .66, z: .1, d: 4.8, fov: 29, sx: .06, sy: 0, po: 1.42, az: .42 }]
}, ASIDE = { start: 1, plan: 1, cut: .5, tests: 1, rest: 1 }, NAMES = Object.keys(VIEW), FULL = { x: 0, y: 0, z: 0, d: 6, az: 0, po: 0, fov: 20, sx: 0, sy: 0, veil: .5, cut: 3, plan: 1, sheet: 0 };

/* ---- places on the plan, in millimetres of the drawing: circles, and boxes where the last number is below nought */
const at = (x, y, rx, ry = rx) => [PLAN.x + x / 1000, PLAN.z + y / 1000, rx / 1000, ry / 1000];
const SPOTS = {
  store: [at(2640, 860, 560, -115), at(2595, 1165, 640, -140)], rack: [at(2440, 1036, 790, -52)], mill: [at(1270, 1041, 800)], barrels: [at(372, 1048, 190), at(945, 392, 190), at(1718, 392, 190)], cards: [at(438, 118, 180, -110), at(2470, 145, 440, -140), at(2482, 1610, 440, -185)],
  standing: [at(505, 760, 200, -190), at(505, 1310, 200, -200), at(1985, 640, 190, -175)], read: [at(866, 660, 112), at(717, 1022, 112), at(722, 815, 70), at(823, 855, 62), at(707, 1235, 70), at(812, 1195, 60)]
};
const TAGS = { store: ['The store', 2640, 640], rack: ['The rack', 2700, 1036], mill: ['The mill', 1270, 950], barrels: ['Barrels', 1330, 250], cards: ['Cards', 2470, 350], standing: ['It stands here', 330, 560], read: ['These are next', 1010, 560] };

let S, now = {}, focus = 0, lit = null, wanted = null, p = 0, run = null, day = 0, shown = '';
const upright = () => matchMedia('(max-width: 620px), (max-width: 820px) and (min-height: 561px), (max-aspect-ratio: 1/1)').matches, words = $$('.stop');
/* How far the story has gone: 2.4 lies between the third and the fourth part. While the words of a part can be read, the camera rests.
   On an upright screen the floor fills the upper part (its share stands in the style sheet) and the words pass below it */
function place() {
  const H = innerHeight, y = scrollY, tall = upright(), under = tall ? $('#floor').offsetHeight : 0;
  const rests = words.map((e, i) => { const r = $('.words', e).getBoundingClientRect(), t = r.top + y; if (tall) { const a = t - under - 24; return [i ? a : 0, Math.max(a, t + r.height - H + 40)]; } if (r.height > H - 150) return [t - 84, t + r.height - H + 40]; const m = i ? t + r.height / 2 - H / 2 : 0; return [m, m]; });
  let i = 0; while (i < rests.length - 1 && y >= rests[i + 1][0]) i++; if (i >= rests.length - 1) return i;
  const a = rests[i][1], b = rests[i + 1][0], hold = tall ? 0 : Math.min(.26 * H, (b - a) * .24), t = Math.min(1, Math.max(0, (y - a - hold) / Math.max(1, b - a - 2 * hold))); return i + (S?.calm ? Math.round(t) : t);
}
function pose(at) {
  const i = Math.min(NAMES.length - 1, Math.floor(at)), j = Math.min(NAMES.length - 1, i + 1), s = smooth(at - i), k = +upright(), a = { ...FULL, ...VIEW[NAMES[i]][k] }, b = { ...FULL, ...VIEW[NAMES[j]][k] }, o = {};
  for (const q in FULL) o[q] = mix(a[q], b[q], s); o.d = a.d * (b.d / a.d) ** s; if (a.cut !== b.cut) o.cut = a.cut > b.cut ? mix(2.9, b.cut, Math.min(1, s * 1.25) ** .8) : mix(a.cut, 2.9, Math.max(0, s * 1.25 - .25) ** 1.6);
  /* on a narrow wide screen the words reach further in, and what lies on the floor makes room for them */
  if (!k) o.sx += mix(ASIDE[NAMES[i]] || 0, ASIDE[NAMES[j]] || 0, s) * Math.max(0, $('.words').getBoundingClientRect().right / innerWidth - .4); return o;
}

/* ---- the figures and the sum */
const SAYS = { 'S turns': 'The one goes into the lowest wheel. It passes nine, and a slanted block on its rim turns a small lever, the warning. So this storey remembers that it owes one to the next.', 'E rises': 'One shaft lifts the warnings. The one that was turned takes a pin up with it. Under every nine stands a loose pin that passes the lift on, so all twenty-nine storeys rise in the same push.', 'E lowers': 'The pins sink again. The toothed sectors they have lifted stay up.', 'G turns': 'One shaft turns all the sectors by one digit. Every wheel above the lowest moves on by one, in the same moment.', 'G lowers': 'The sectors go down and back, ready for the next number.' };
const START = 7.86; let digits = '', T = null;
function figures() { const n = S.machine.number(); if (n === digits) return; digits = n; $('#wheels').replaceChildren(...five(n).split(' ').map(t => Object.assign(document.createElement('span'), { textContent: t }))); }
function say(text) { if ($('#says').textContent !== text) $('#says').textContent = text; }
function add() {
  if (run || !S) return; $('#addone').disabled = true; if (!S.machine) { S.stands.then(add, () => {}); return; }      // on a slow connection the tower may still be on its way
  run = { t: START, r: S.machine.run.runs[0], last: '' };
}
function step(dt) {
  if (T) { T.t += dt; S.place(Math.min(T.end, T.t) * 60); figures(); if (T.t >= T.end) T = null; return true; }      // once, when the page opens: the machine puts the first number in
  if (!run) return false; run.t = Math.min(run.r.seconds, run.t + dt); S.place(run.r.from + Math.min(run.r.n - 1, run.t * 60)); figures();
  const g = run.r.stages.filter(([, , a]) => a <= run.t).at(-1)?.[1], text = SAYS[g] ?? run.last; if (text && text !== run.last) { run.last = text; say(text); }
  if (run.t >= run.r.seconds) { const [a, b] = S.machine.run.sums[run.r.sum], ok = BigInt(a) + BigInt(b) === BigInt(S.machine.number()); say(ok ? 'Read off the wheels: a one and twenty-nine noughts. That is right, and it took one single lift.' : 'Read off the wheels, and it is not right.'); const button = $('#addone'); button.disabled = false; button.textContent = 'Put the nines back'; button.onclick = back; run = null; }
  return true;
}
function back() { S.place(START * 60); figures(); say('Its wheels show twenty-nine nines. Add one, and there are twenty-nine tens to carry.'); const b = $('#addone'); b.textContent = 'Add one'; b.onclick = add; }
$('#addone').onclick = add;

/* ---- the plan's places light up when their names are touched */
const tags = Object.fromEntries(Object.entries(TAGS).map(([k, [t]]) => { const e = Object.assign(document.createElement('span'), { className: 'tag', textContent: t }); $('#floor').append(e); return [k, e]; }));
const want = k => { wanted = k; $$('[data-spot]').forEach(b => { b.classList.toggle('lit', b.dataset.spot === k); b.setAttribute('aria-pressed', String(b.dataset.spot === k)); }); };
$$('[data-spot]').forEach(b => { b.onclick = () => want(wanted === b.dataset.spot ? null : b.dataset.spot); b.onmouseenter = () => want(b.dataset.spot); b.onmouseleave = () => { if (document.activeElement !== b) want(null); }; });

function frame(dt) {
  let moved = step(dt); const q = place(), key = `${q.toFixed(4)} ${innerWidth} ${innerHeight}`, name = NAMES[Math.round(q)];
  if (day < 1 && S.machine) { day = Math.min(1, day + dt / 2.6); S.day(smooth(day)); moved = true; }
  if (key !== shown) { shown = key; document.body.classList.toggle('begun', q > .35); now = pose(q); Object.assign(S.P, now); const v = now.veil; S.veil(.16, .62, upright() ? 0 : v, 0); if (Math.abs(q - NAMES.indexOf('plan')) > .55 && Math.abs(q - NAMES.indexOf('rest')) > .55 && wanted) want(null); moved = true; }
  const goal = wanted ? 1 : 0; if (wanted && lit !== wanted && focus < .05) { lit = wanted; S.spots(SPOTS[lit]); } else if (wanted && lit !== wanted) focus = Math.max(0, focus - dt * 7); if (lit === wanted || !wanted) focus += Math.sign(goal - focus) * Math.min(Math.abs(goal - focus), dt * 4.5); if (S.P.focus !== focus) { S.P.focus = focus; moved = true; }
  for (const [k, e] of Object.entries(tags)) { const on = wanted === k && lit === k; if (on) { const [, x, y] = TAGS[k], [X, Y] = S.spot(PLAN.x + x / 1000, FLOOR, PLAN.z + y / 1000); e.style.transform = `translate(${X.toFixed(1)}px, ${Y.toFixed(1)}px) translate(-50%, -50%)`; } e.classList.toggle('on', on); }
  return moved;
}

try {
  S = await stage($('#floor'), {paper:true}); window.stage = S; await S.ready; Object.assign(S.P, now = pose(place())); S.frame = frame; S.touch(); requestAnimationFrame(() => requestAnimationFrame(() => $('#floor').classList.add('up')));
  await S.stands; if (S.calm || place() > .5) { S.place(START * 60); figures(); day = 1; S.day(1); } else { S.place(0); figures(); T = { t: 0, end: START }; }
} catch (e) { console.error(e); $('#floor').classList.add('still'); $('#addone').hidden = true; say('Its wheels show twenty-nine nines. This browser can’t draw the machine, but the next page works without 3D.'); }
