/* What the pages of the machines share: the places one can stand at, looking around with a finger, the wheel or the mouse, and the floors of a machine.
   VIEW: the places by name, each for a wide and for an upright screen (words as in stage.js). With fit, how wide and how high in metres what is shown there is, the distance follows from the room that the words, the line at the top and the buttons leave free. start: the first of them. floors: how many storeys, which one is cut open at first, and what each is called. reach: how near and how far, how low and how high one can look. level: the height above the floor of the room at which the drawing under the machine has its own size. moved: called when the picture has to be made again */
import { FLOOR, mix, smooth } from './stage.js';
const $ = q => document.querySelector(q), $$ = q => [...document.querySelectorAll(q)], REST = { plan: 1, sheet: 0, cut: 3, veil: 0, focus: 0 };
export const upright = () => matchMedia('(max-width: 620px), (max-width: 820px) and (min-height: 561px), (max-aspect-ratio: 1/1)').matches;

/* The words that explain a step change while the machine moves. The longest of them gets its room at once. So nothing below them jumps, and the page has to move only once */
export function room(list, write) { const n = $('#now'); let most = 0; n.hidden = false; n.style.minHeight = ''; for (const x of list) { write(x); most = Math.max(most, n.offsetHeight); } n.style.minHeight = `${most}px`; write(list[0]); }
/* What has just been asked for comes into sight. On a phone the answer moves up to the picture. Beside the machine the words move only as far as the explanation needs, and the button stays where one can press it again */
export function sight(calm) {
  const behavior = calm ? 'auto' : 'smooth'; if (upright() || innerHeight < 560) return $('#result').scrollIntoView({ behavior, block: 'start' });
  const p = $('.panel'), y = e => p.scrollTop + e.getBoundingClientRect().top, last = $('#now').hidden ? $('#result') : $('#now'), least = y(last) + last.offsetHeight - innerHeight + 34, most = Math.min(y($('#result')), y($('#go'))) - 100;
  p.scrollTo({ top: Math.min(most, Math.max(least, p.scrollTop)), behavior });
}

export function bench({ VIEW, start, floors, reach, level = 0, moved }) {
  let S = null, view = start, storey = floors.first, from = null, held = false; const rise = () => S?.machine?.rise || .0939;
  /* beside the words the machine stands in the middle of what is left of the screen */
  const aside = () => upright() ? 0 : Math.min(.3, Math.max(.1, $('.panel').offsetWidth / innerWidth / 2 - .04));
  function aim(name) {
    const up = upright(), { fit, ...v } = { ...REST, ...VIEW[name][+up] }; if (!up) v.sx = aside(); if (name === 'above') { v.y += storey * rise(); v.cut += storey * rise(); } if (!fit) return v;
    const f = $('#floor'), W = f.clientWidth, H = f.clientHeight, low = innerHeight < 560, left = up ? 0 : $('.panel').offsetWidth, top = $('.top').offsetHeight + (up || low ? 0 : 10), foot = up ? 10 : Math.max($('.deck').offsetHeight, low ? 50 : 62) + (low ? 14 : 34), w = W - left - 20, h = H - top - foot, scale = Math.min(w / fit[0], h / fit[1]);
    v.d = H / (2 * Math.tan(v.fov * Math.PI / 360) * scale); v.sx = (left + w / 2 + (up ? 10 : 0)) / W - .5; v.sy = .5 - (top + h / 2) / H; return v;
  }
  function stand(name, now) { const same = name === view; view = name; $$('[data-view]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.view === name))); $('#floors').hidden = name !== 'above'; const to = aim(name); from = now || S.calm ? null : { a: { ...S.P }, b: to, s: 0, long: same ? .45 : 1.1 }; if (!from) Object.assign(S.P, to); S.touch(); moved(); }
  /* Seen from above, a higher storey is nearer to the eye than the lines on the floor. The drawing is stretched by as much, so that the lines stay under the parts */
  function sheet() {
    const P = S.P, F = S.F, h = view === 'above' ? P.cut - level : 0, high = P.y + P.d * Math.cos(P.po) - FLOOR, k = h > 0 && h < Math.min(3, high * .8) ? high / (high - h) : 1;
    const both = S.here.tower === S.machine && S.here.wheels; if (S.here.tower === S.machine) { const s = F.uSheet.value, b = s.base ??= s.clone(); s.set(P.x + (b.x - P.x) * k, P.z + (b.y - P.z) * k, b.z * k, b.w * k); }
    if (S.here.wheels === S.machine || both) { const s = F.uSheet2.value, b = s.base ??= s.clone(), a = F.uAt2.value, c = a.base ??= a.clone(); s.set(b.x * k, b.y * k, b.z * k, b.w * k); a.x = P.x + (c.x - P.x) * k; a.y = P.z + (c.y - P.z) * k; }
  }
  function hands() {
    const f = $('#floor'), on = new Map(); let span = 0; const at = e => [e.clientX, e.clientY], gap = () => { const [a, b] = [...on.values()]; return Math.hypot(a[0] - b[0], a[1] - b[1]); }, mine = e => !e.target.closest('.deck');
    const go = () => { from = null; moved(); S.touch(); }, far = q => { S.P.d = Math.min(reach.far, Math.max(reach.near, S.P.d * q)); go(); };
    f.addEventListener('pointerdown', e => { if (!mine(e)) return; f.setPointerCapture(e.pointerId); on.set(e.pointerId, at(e)); f.classList.add('held'); if (on.size === 2) span = gap(); });
    f.addEventListener('pointermove', e => {
      if (!on.has(e.pointerId)) return; const [a, b] = on.get(e.pointerId), [x, y] = at(e), P = S.P; on.set(e.pointerId, [x, y]); if (on.size === 2) { const g = gap(); far(span / Math.max(1, g)); span = g; return; } go(); const metre = innerHeight / (2 * Math.tan(P.fov * Math.PI / 360) * P.d);
      if (view === 'above') { P.x -= (x - a) / metre; P.z -= (y - b) / metre; } else if (e.buttons & 2) P.po = Math.min(1.52, Math.max(.25, P.po - (y - b) * .005)); else { P.az -= (x - a) * .006; P.y = Math.min(reach.high, Math.max(reach.low, P.y + (y - b) / metre)); }
    });
    const up = e => { on.delete(e.pointerId); if (!on.size) f.classList.remove('held'); }; f.addEventListener('pointerup', up); f.addEventListener('pointercancel', up); f.addEventListener('contextmenu', e => e.preventDefault());
    f.addEventListener('wheel', e => { if (!mine(e)) return; e.preventDefault(); far(Math.exp((e.deltaMode === 1 ? e.deltaY * 18 : e.deltaY) * .0012)); }, { passive: false });
  }
  /* one step on the way from one place to the next */
  function step(dt) {
    if (!from) return false; from.s = Math.min(1, from.s + dt / from.long); const e = smooth(from.s), { a, b } = from; for (const k in b) S.P[k] = mix(a[k] ?? b[k], b[k], e); S.P.d = a.d * (b.d / a.d) ** e; const turn = ((b.az - a.az + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI; S.P.az = a.az + turn * e;
    if (a.cut !== b.cut) S.P.cut = Math.abs(a.cut - b.cut) < 1 ? mix(a.cut, b.cut, e) : b.cut < a.cut ? mix(2.9, b.cut, e) : mix(a.cut, 2.9, e); if (from.s >= 1) from = null; return true;
  }
  const f = Object.assign(document.createElement('div'), { id: 'floors', hidden: true }), name = document.createElement('span'), tell = () => { name.textContent = floors.name(storey); };
  const more = (text, d) => { const b = Object.assign(document.createElement('button'), { type: 'button', textContent: text }); b.onclick = () => { storey = Math.min(floors.count - 1, Math.max(0, storey + d)); tell(); stand('above'); }; return b; }; tell(); f.append(name, more('One up', 1), more('One down', -1)); $('.views').after(f);
  $$('[data-view]').forEach(b => { b.onclick = () => stand(b.dataset.view); });
  /* the stage is there: s. first: where to stand */
  function open(s) { S = s; stand(start, true); }
  function ready() { if (held) return; held = true; hands(); addEventListener('resize', () => { $('#now').style.minHeight = ''; if (!from) { const { sx, sy, fov, d } = aim(view); Object.assign(S.P, { sx, sy, fov }, VIEW[view][+upright()].fit && { d }); } moved(); }); }
  return { open, ready, stand, step, sheet, rise, get view() { return view; }, get storey() { return storey; } };
}
