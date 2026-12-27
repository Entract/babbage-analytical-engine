/* One of Babbage's sheets on the floor: drag to move, wheel or two fingers to zoom, touch to ask.
   Everything is drawn in the pixels of the scan. Layers are functions (context, zoom, sheet) */
export const PAPER = '#ebe5d6'; const sheets = new Map();   // tinted copies, whole, half and quarter size
async function tinted(src, plain) {
  if (!sheets.has(src)) {
    const job = (async () => {
      const im = new Image(); im.src = src; await im.decode(); const make = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h }), a = make(im.naturalWidth, im.naturalHeight), x = a.getContext('2d'); x.drawImage(im, 0, 0);
      if (!plain) { x.globalCompositeOperation = 'multiply'; x.fillStyle = PAPER; x.fillRect(0, 0, a.width, a.height); } const mips = [a];
      while (Math.max(mips.at(-1).width, mips.at(-1).height) > 700) { const b = mips.at(-1), s = make(b.width >> 1, b.height >> 1), y = s.getContext('2d'); y.imageSmoothingQuality = 'high'; y.drawImage(b, 0, 0, s.width, s.height); mips.push(s); } return mips;
    })(); sheets.set(src, job); job.catch(() => sheets.delete(src)); if (sheets.size > 4) sheets.delete(sheets.keys().next().value);
  } return sheets.get(src);
}
export class Sheet {
  constructor(box, { tap, hover } = {}) {
    Object.assign(this, { box, tap, hover, layers: [], ink: 1, w: 0, h: 0, v: { x: 0, y: 0, k: 1 }, want: null, W: 0, H: 0, pad: [70, 26, 30, 26] });
    const c = this.c = document.createElement('canvas'); c.setAttribute('role', 'img'); box.append(c); this.x = c.getContext('2d'); new ResizeObserver(() => this.size()).observe(box); this.listen();
  }
  size() {
    const W = this.box.clientWidth, H = this.box.clientHeight, d = Math.min(window.devicePixelRatio || 1, 2.5); if (!W || !H || (W === this.W && H === this.H && d === this.d)) return;
    const m = this.W ? this.middle() : null; Object.assign(this, { W, H, d }); this.c.width = Math.round(W * d); this.c.height = Math.round(H * d); if (this.want) this.place(this.want); else if (m) { this.v.x = m.x - W / 2 / this.v.k; this.v.y = m.y - H / 2 / this.v.k; } this.paint();
  }
  middle() { return { x: this.v.x + this.W / 2 / this.v.k, y: this.v.y + this.H / 2 / this.v.k, k: this.v.k }; }
  async show(src, plain, w, h) {
    if (this.src !== src) {
      Object.assign(this, { src, mips: null, message: '', w, h }); this.fit([0, 0, w, h]); const wait = setTimeout(() => { if (this.src === src && !this.mips) { this.message = 'Fetching the sheet'; this.draw(); } }, 400); let mips;
      try { mips = await tinted(src, plain); } catch (e) { if (this.src === src) { this.message = 'This sheet didn’t load. Go back and open it again.'; this.src = null; this.draw(); } return; } finally { clearTimeout(wait); }
      if (this.src !== src) return; this.mips = mips;
    } this.draw();
  }
  /* the view that shows a box of the sheet, clear of the line at the top */
  aim([x0, y0, x1, y1]) { const [t, r, b, l] = this.pad, k = Math.min((this.W - l - r) / (x1 - x0), (this.H - t - b) / (y1 - y0)); return { k, x: (x0 + x1) / 2 - (l + (this.W - l - r) / 2) / k, y: (y0 + y1) / 2 - (t + (this.H - t - b) / 2) / k }; }
  place(box) { if (this.W) this.v = this.aim(box); }
  fit(box, ms = 0) {
    this.want = box; if (!this.W) this.size(); if (!this.W) return; cancelAnimationFrame(this.move); if (!ms || matchMedia('(prefers-reduced-motion: reduce)').matches) { this.place(box); this.draw(); return; }
    const a = this.middle(), t = this.aim(box), b = { x: t.x + this.W / 2 / t.k, y: t.y + this.H / 2 / t.k, k: t.k }, t0 = performance.now();
    const step = now => { const s = Math.min(1, (now - t0) / ms), e = s * s * (3 - 2 * s), k = a.k * (b.k / a.k) ** e, q = Math.abs(b.k - a.k) < 1e-6 ? e : (1 / k - 1 / a.k) / (1 / b.k - 1 / a.k); this.v = { k, x: a.x + (b.x - a.x) * q - this.W / 2 / k, y: a.y + (b.y - a.y) * q - this.H / 2 / k }; this.paint(); if (s < 1) this.move = requestAnimationFrame(step); }; this.move = requestAnimationFrame(step);
  }
  zoom(f, px = this.W / 2, py = this.H / 2) { cancelAnimationFrame(this.move); const v = this.v, least = Math.min(this.W / this.w, this.H / this.h) * .6, k = Math.min(16, Math.max(least, v.k * f)), X = v.x + px / v.k, Y = v.y + py / v.k; this.v = { k, x: X - px / k, y: Y - py / k }; this.hold(); }
  pan(dx, dy) { cancelAnimationFrame(this.move); this.v.x -= dx / this.v.k; this.v.y -= dy / this.v.k; this.hold(); }
  hold() { this.want = null; const v = this.v, m = this.middle(); v.x += Math.min(this.w, Math.max(0, m.x)) - m.x; v.y += Math.min(this.h, Math.max(0, m.y)) - m.y; this.draw(); }
  draw() { if (!this.due) this.due = requestAnimationFrame(() => { this.due = 0; this.paint(); }); }
  paint() {
    const { x, d, W, H, v } = this; if (!W) return; x.setTransform(d, 0, 0, d, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, W, H); if (!this.w) return;
    const X = -v.x * v.k, Y = -v.y * v.k, U = this.w * v.k, T = this.h * v.k; x.fillStyle = PAPER; x.save(); x.shadowColor = 'rgba(13, 18, 25, .55)'; x.shadowBlur = 34 * d; x.shadowOffsetX = 14 * d; x.shadowOffsetY = 18 * d; x.fillRect(X, Y, U, T); x.shadowBlur = 5 * d; x.shadowOffsetX = 2 * d; x.shadowOffsetY = 3 * d; x.fillRect(X, Y, U, T); x.restore();
    if (!this.mips) { x.fillStyle = '#5b5648'; x.font = 'italic 20px "Old Standard", Georgia, serif'; x.textAlign = 'center'; x.fillText(this.message || '', X + U / 2, Y + T / 2); return; }
    x.setTransform(d * v.k, 0, 0, d * v.k, X * d, Y * d); if (this.ink > 0) { let i = 0; while (i < this.mips.length - 1 && v.k * d * (2 << i) <= 1.15) i++; x.imageSmoothingEnabled = v.k * d < 5; x.imageSmoothingQuality = 'high'; x.globalAlpha = this.ink; x.drawImage(this.mips[i], 0, 0, this.w, this.h); }
    for (const f of this.layers) { x.save(); x.globalAlpha = 1; f(x, v.k, this); x.restore(); }
  }
  at(e) { const r = this.c.getBoundingClientRect(), px = e.clientX - r.left, py = e.clientY - r.top; return { px, py, x: this.v.x + px / this.v.k, y: this.v.y + py / this.v.k }; }
  listen() {
    const c = this.c, on = new Map(); let far = 0, span = 0; c.tabIndex = 0; const two = () => { const [a, b] = [...on.values()]; return { d: Math.hypot(a.px - b.px, a.py - b.py), x: (a.px + b.px) / 2, y: (a.py + b.py) / 2 }; };
    c.addEventListener('pointerdown', e => { if (e.button > 0 && e.pointerType === 'mouse' && e.button !== 1) return; c.setPointerCapture(e.pointerId); on.set(e.pointerId, this.at(e)); if (on.size === 1) far = 0; else { far = 99; span = two(); } });
    c.addEventListener('pointermove', e => { const q = this.at(e); if (!on.has(e.pointerId)) { this.hover?.(q, e); return; } const o = on.get(e.pointerId); on.set(e.pointerId, q); if (on.size === 1) { far += Math.hypot(q.px - o.px, q.py - o.py); if (far > 4) { this.pan(q.px - o.px, q.py - o.py); c.classList.add('held'); } } else if (on.size === 2) { const n = two(); this.pan(n.x - span.x, n.y - span.y); this.zoom(n.d / Math.max(1, span.d), n.x, n.y); span = n; } });
    const up = e => { if (!on.has(e.pointerId)) return; on.delete(e.pointerId); c.classList.remove('held'); if (e.type === 'pointerup' && far <= 4 && !on.size) this.tap?.(this.at(e), e); if (on.size === 1) far = 99; }; c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up); c.addEventListener('pointerleave', () => this.hover?.(null));
    c.addEventListener('wheel', e => { e.preventDefault(); const q = this.at(e), n = e.deltaMode === 1 ? e.deltaY * 18 : e.deltaY; this.zoom(Math.exp(-n * (e.ctrlKey ? .01 : .0016)), q.px, q.py); }, { passive: false });
    c.addEventListener('keydown', e => { const m = { ArrowLeft: [70, 0], ArrowRight: [-70, 0], ArrowUp: [0, 70], ArrowDown: [0, -70] }[e.key]; if (m) this.pan(...m); else if (e.key === '+' || e.key === '=') this.zoom(1.3); else if (e.key === '-') this.zoom(1 / 1.3); else if (e.key === '0') this.fit([0, 0, this.w, this.h], 300); else return; e.preventDefault(); });
  }
}
