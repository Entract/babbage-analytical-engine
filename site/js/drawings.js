/* The drawings: first all of them on the floor, then one at a time with everything both readers found on it */
import { PAPER, Sheet } from './sheet.js';
const MARK = new URL(import.meta.url).search;      // on the website every address ends in a mark of the version (?v=...), and what a script loads gets the same one
const $ = (q, e = document) => e.querySelector(q), el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids.filter(k => k != null)); return e; };
const list = await (await fetch('data/sheets.json' + MARK)).json(), read = new Map();
const TINT = { wheel: '#1f5f96', lock: '#4f7fa8', arms: '#a4461c', frame: '#5f5c50', small: '#6b4a9b', longl: '#0f7a67', longs: '#b5392b', lift: '#8d6b10', sign: '#86307a', pins: '#c0392b', warn: '#0f7a67', sector: '#a4461c' };
const LIGHT = { wheel: '#7fb4e2', lock: '#9cc3e2', arms: '#e69a74', frame: '#b8b4a4', small: '#b79be0', longl: '#5cc7b2', longs: '#ec8a7c', lift: '#dcb655', sign: '#d58bca', pins: '#f08b7e', warn: '#5cc7b2', sector: '#e69a74' };
const WORKS = { carriage: ['machine.html', 'Give it two numbers'], wheels: ['wheels.html', 'Hand a number on yourself'], hand: ['wheels.html', 'Hand a number on yourself'] };      // the page where the parts of these sheets work
const on = { ink: true, trace: true, second: false, letters: false }; let now = null, D = null, part = null, bench, turnNo = 0;

/* ---- all of them */
for (const box of document.querySelectorAll('[data-set]')) {
  const row = el('div', { className: 'sheets' });
  for (const s of list.filter(s => s.set === box.dataset.set)) { const im = el('img', { src: `pictures/small/${s.id}.webp${MARK}`, alt: `${s.no}. ${s.text}`, width: s.w, height: s.h, loading: 'lazy' }), a = el('a', { href: `#${s.id}`, className: s.id === 'plan-25' ? 'wide' : s.w / s.h < .3 ? 'thin' : '' }, el('span', { className: s.colour ? 'paper photo' : 'paper' }, im), el('b', { textContent: s.title }), el('small', { textContent: `${s.no}, ${s.date}` })); a.style.setProperty('--r', (s.w / s.h).toFixed(3)); row.append(a); } box.append(row);
}

/* ---- one of them */
const undo = d => { let x = d[0] / 2, y = d[1] / 2; const q = [[x, y]]; for (let i = 2; i < d.length; i += 2) { x += d[i] / 2; y += d[i + 1] / 2; q.push([x, y]); } return q; }, path = (p, q) => q.forEach(([x, y], i) => i ? p.lineTo(x, y) : p.moveTo(x, y));
async function get(id) {
  if (!read.has(id)) read.set(id, load(id)); return read.get(id);
}
async function load(id) {
  const r = await fetch(`data/sheets/${id}.json${MARK}`); if (!r.ok) { read.delete(id); return null; } const d = await r.json();
  for (const p of d.parts) {
    p.line = [0, 1, 2].map(() => new Path2D()); p.runs = []; p.box = [1e9, 1e9, -1e9, -1e9]; for (const [k, s] of p.s) { const q = undo(s); path(p.line[k], q); p.runs.push(q); for (const [x, y] of q) p.box = [Math.min(p.box[0], x), Math.min(p.box[1], y), Math.max(p.box[2], x), Math.max(p.box[3], y)]; }
    p.fill = p.f.map(f => { const w = new Path2D(), rings = Array.isArray(f[0]) ? f : [f]; let area = 0; rings.forEach((g, n) => { const q = undo(g); path(w, q); w.closePath(); const a = Math.abs(q.reduce((s, [x, y], i) => { const [u, v] = q[(i + 1) % q.length]; return s + x * v - u * y; }, 0)) / 2; area += n ? -a : a; }); return { w, area }; });
  }
  if (d.second) { d.over = new Path2D(); d.second.forEach(s => path(d.over, undo(s))); } return d;
}
const trace = (x, k) => {
  x.lineJoin = x.lineCap = 'round'; for (const p of D.parts) { const me = part && p.n === part.n, dim = part && !me; x.globalCompositeOperation = 'multiply'; x.fillStyle = TINT[p.g]; x.globalAlpha = me ? .55 : dim ? .05 : .2; for (const f of p.fill) x.fill(f.w, 'evenodd'); x.globalCompositeOperation = 'source-over'; x.strokeStyle = TINT[p.g]; x.globalAlpha = dim ? .22 : 1; x.lineWidth = (me ? 3 : 1.6) / k; x.setLineDash([]); x.stroke(p.line[0]); x.setLineDash([7 / k, 4 / k]); x.stroke(p.line[1]); x.setLineDash([1.5 / k, 4 / k]); x.stroke(p.line[2]); }
};
const second = (x, k) => { x.strokeStyle = '#101010'; x.lineWidth = 1.1 / k; x.stroke(D.over); };
const letters = (x, k) => { x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; for (const a of D.letters) { if (!a.axis && k < .5) continue; const put = (t, y, f) => { x.font = `${f / k}px "Old Standard", Georgia, serif`; x.lineWidth = 5 / k; x.strokeStyle = PAPER; x.strokeText(t, a.x, y); x.fillText(t, a.x, y); }; x.fillStyle = a.axis ? '#17130c' : '#8c2a17'; put(a.t, a.y - (a.lift ? 8 / k : 0), a.axis ? 23 : 18); if (a.lift) put(a.lift, a.y + 11 / k, 15); } };
function under(q) {                        // the nearest line, otherwise the smallest surface
  if (!D || !on.trace) return null; const near = 9 / bench.v.k; let best = null, least = near; for (const p of D.parts) { if (q.x < p.box[0] - near || q.x > p.box[2] + near || q.y < p.box[1] - near || q.y > p.box[3] + near) continue; for (const r of p.runs) for (let i = 1; i < r.length; i++) { const [a, b] = r[i - 1], [c, d] = r[i], u = c - a, v = d - b, t = Math.min(1, Math.max(0, ((q.x - a) * u + (q.y - b) * v) / (u * u + v * v || 1))), e = Math.hypot(a + u * t - q.x, b + v * t - q.y); if (e < least) { least = e; best = p; } } }
  if (best) return best; let area = 1e12; for (const p of D.parts) for (const f of p.fill) if (f.area < area && probe.isPointInPath(f.w, q.x, q.y, 'evenodd')) { area = f.area; best = p; } return best;
}
const probe = document.createElement('canvas').getContext('2d');
function dress() { bench.ink = on.ink ? 1 : 0; bench.layers = D ? [on.trace && trace, on.second && D.over && second, on.letters && D.letters && letters].filter(Boolean) : []; bench.draw(); }
function choose(p, go) {
  part = p || null; const box = $('#part'); box.replaceChildren(); if (part) { const i = el('i'); i.style.background = LIGHT[part.g]; box.append(el('h3', {}, i, part.n), el('p', { textContent: part.t })); if (part.l) box.append(el('p', { className: 'small', textContent: `On the drawing: ${part.l}` })); }
  document.querySelectorAll('#parts button').forEach(b => b.setAttribute('aria-pressed', String(b.part.n === part?.n))); if (part && go) { const [a, b, c, d] = part.box, m = Math.max(c - a, d - b, 260) * .45; bench.fit([Math.max(0, a - m), Math.max(0, b - m), Math.min(D.w, c + m), Math.min(D.h, d + m)], 700); } dress(); history.replaceState(null, '', `#${now.id}${part ? '/' + encodeURIComponent(part.id) : ''}`);
}
/* the words about the part come into sight, if they aren't */
function see() { const a = $('.about'), b = $('#part'); const over = parseFloat(getComputedStyle(a).paddingTop); if (part && (b.offsetTop < a.scrollTop + over || b.offsetTop + b.offsetHeight > a.scrollTop + a.clientHeight)) a.scrollTo({ top: b.offsetTop - over, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }
async function open(id, want) {
  const mine = ++turnNo, s = list.find(s => s.id === id), v = $('#viewer'); if (!s) { v.hidden = true; document.body.style.overflow = ''; document.title = 'The drawings – The Analytical Engine'; if (now) document.querySelector(`.sheets a[href="#${now.id}"]`)?.focus({ preventScroll: true }); now = null; return; }
  const fresh = !now; now = s; D = null; part = null; v.hidden = false; document.body.style.overflow = 'hidden'; document.title = `${s.title} – The Analytical Engine`;
  bench ??= new Sheet($('.bench'), { tap: q => { choose(under(q)); see(); }, hover: (q, e) => { const t = $('#tip'), p = q && e.pointerType === 'mouse' ? under(q) : null; bench.c.classList.toggle('over', !!p); t.hidden = !p; if (p) { t.textContent = p.n; const r = t.getBoundingClientRect(); t.style.transform = `translate(${Math.min(innerWidth - r.width - 8, e.clientX + 16)}px, ${Math.max(8, e.clientY - 34)}px)`; } } });
  bench.pad = matchMedia('(max-width: 620px), (max-width: 820px) and (min-height: 561px), (max-aspect-ratio: 1/1)').matches ? [82, 14, 16, 14] : innerHeight < 560 ? [58, 14, 12, 6] : [74, 40, 40, 10]; bench.c.setAttribute('aria-label', `${s.title}. ${s.no}. Drag to move it, turn the wheel to zoom`);
  $('#title').textContent = s.title; $('#text').replaceChildren(s.text); if (WORKS[s.set]) $('#text').append(' ', el('a', { href: WORKS[s.set][0], textContent: WORKS[s.set][1] })); const f = $('#facts'); f.replaceChildren(`${s.no}, ${s.date}. ${s.read} `); if (s.credit) f.append(el('a', { href: s.link, textContent: s.credit })); $('#parts').replaceChildren(); $('#part').replaceChildren(); $('.about').scrollTop = 0;
  const i = list.indexOf(s), turn = (a, t, n) => { a.hidden = !t; if (t) { a.href = `#${t.id}`; a.textContent = `${n}: ${t.title}`; } }; turn($('#before'), list[i - 1], 'Before'); turn($('#after'), list[i + 1], 'Next');
  bench.layers = []; bench.show(`pictures/sheets/${id}.webp${MARK}`, s.colour, s.w, s.h); if (fresh) $('#title').focus({ preventScroll: true });
  const d = s.set === 'engine' || id === 'plate-12' ? null : await get(id); if (mine !== turnNo) return; D = d; const L = $('#layers'); L.replaceChildren(L.firstElementChild); const box = (key, text) => { const c = el('input', { type: 'checkbox', checked: on[key] }); c.onchange = () => { on[key] = c.checked; dress(); }; L.append(el('label', {}, c, text)); }; L.hidden = !D;
  if (D) { box('ink', 'His lines'); box('trace', 'What we read'); if (D.over) box('second', 'Second reading'); if (D.letters) box('letters', 'Letters'); $('#parts').append(...D.parts.filter((p, i, all) => all.findIndex(q => q.n === p.n) === i).map(p => { const b = el('button', { type: 'button', textContent: p.n }); b.part = p; b.setAttribute('aria-pressed', 'false'); b.onclick = () => { choose(part?.n === p.n ? null : p, true); see(); }; return b; })); } dress(); const p = D?.parts.find(p => p.id === want); if (p) { choose(p, true); see(); }
}
const go = () => { const [id, p] = decodeURIComponent(location.hash.slice(1)).split('/'); open(id, p); }; addEventListener('hashchange', go); go();
$('#all').onclick = e => { e.preventDefault(); history.pushState(null, '', location.pathname + location.search); go(); }; addEventListener('popstate', go); addEventListener('keydown', e => { if (e.key === 'Escape' && now) part ? choose(null) : $('#all').click(); });
window.drawings = { get D() { return D; }, choose, on, dress, get bench() { return bench; } };
