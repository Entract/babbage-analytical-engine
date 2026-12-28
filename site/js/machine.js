/* A machine out of its file: its shapes, its movement, and the way it is drawn. The carriage with thirty storeys comes out of data/tower.pack, the number wheels with five out of data/wheels.pack.
   What they do is worked out by parts that push each other (machine/). For the carriage a chain of four sums lies ready in the file, one position for every sixtieth of a second. For everything else a worker works it out, and the machine follows. The figures are read off the way the wheels stand. */
import * as T from '../vendor/three.module.min.js';

export async function unpack(url) {
  const r = await fetch(url); if (!r.ok) throw Error(`${url} did not arrive (${r.status}).`);
  const b = await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(), n = new DataView(b).getUint32(0, true);
  return [JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))), (K, [at, len]) => new K(b, 4 + n + at, len)];
}

/* Every movement is a turn about an axis and a shift. A picture with one line of eight numbers for each of them tells the graphics card where everything is. */
export const MOVE = `uniform sampler2D uMoves;
uniform vec4 uAt;                                   // where the machine stands on the floor (x, z), and the cosine and sine of how far it is turned there
vec3 set(vec3 v) { return vec3(v.x * uAt.z + v.z * uAt.w, v.y, v.z * uAt.z - v.x * uAt.w); }
vec3 turn(vec4 q, vec3 v) { return v + 2. * cross(q.xyz, cross(q.xyz, v) + q.w * v); }
void move(int m, inout vec3 p, inout vec3 n) { ivec2 c = ivec2((m & 63) * 2, m >> 6); vec4 q = texelFetch(uMoves, c, 0); p = turn(q, p) + texelFetch(uMoves, c + ivec2(1, 0), 0).xyz; p = set(p) + vec3(uAt.x, 0., uAt.y); n = set(turn(q, n)); }
float lamp(int m) { return texelFetch(uMoves, ivec2((m & 63) * 2 + 1, m >> 6), 0).w; }                                   // how much brighter or darker than usual this piece is shown\n`;

const INCH = .0254, BODY = ['D', 'pin0', 'pin1', 'Dshaft', 'W', 'E', 'Eshaft', 'N', 'M', 'G', 'S', 'Sshaft', 'P', 'K', 'frame'], AXIS = { D: [0, 0], W: [2.7588, -1.3939], E: [1.979, -3.0544], N: [-2.1247, -2.4421], G: [4.2432, -1.3907], S: [6.0336, 1.2848], P: [3.0544, 1.4366], K: [-3.0935, -2.7103] };
/* where worker.js puts the turn and the lift of each body: nine for every storey, then the four shafts that belong to all of them. The number wheels bring these lists along in their file */
export const EACH = ['D', 'pin0', 'pin1', 'W', 'E', 'N', 'M', 'S', 'P'], ALL = ['Eshaft', 'G', 'K', 'Dshaft'];

export function machine([H, at], material, depth, rest, { x: X0 = 0, z: Z0 = 0, turned: A0 = 0, up = 0, through = Infinity, sharedS = false } = {}) {
  const R = H.run, body = R.bodies || BODY, axis = R.axis || AXIS, each = R.each || EACH, all = R.all || ALL, slide = R.slide || {}, ca = Math.cos(A0), sa = Math.sin(A0), here = { value: new T.Vector4(X0, Z0, ca, sa) }, world = (x, y, z) => [X0 + x * ca + z * sa, y + up, Z0 + z * ca - x * sa];
  const group = new T.Group(), shadow = new T.Group(), V = H.moves, list = V.list, tracks = V.tracks.length, S = H.solids;
  /* ---- movement: each track is a line with corners */
  const from = new Uint32Array(tracks + 1); V.tracks.forEach(([n], i) => { from[i + 1] = from[i] + n; });
  const when = new Uint16Array(from[tracks]), what = new Float32Array(from[tracks]), now = new Uint32Array(tracks), value = new Float32Array(tracks);
  { const b = at(Uint8Array, V.bytes); let p = 0; const num = () => { let v = 0, m = 1, c; do { c = b[p++]; v += (c & 127) * m; m *= 128; } while (c > 127); return v; };
    V.tracks.forEach(([, unit], k) => { let t = 0, q = 0; for (let i = from[k]; i < from[k + 1]; i++) { t += num(); const z = num(); q += z & 1 ? -(z + 1) / 2 : z / 2; when[i] = t; what[i] = q * unit; } now[k] = from[k]; }); }
  /* spare pieces, each ready to take the place of another: the wheel with a lug filed off, the shafts without their pegs. stand: the piece whose place it is */
  const SPARE = { filed: R.filed == null ? [] : [[R.filed, R.filedBody ? body.indexOf(R.filedBody) * R.storeys : 0]], bare: (R.bare || []).map((g, j) => [g, body.indexOf('pegs') * R.storeys + j]) }, spare = Object.values(SPARE).flat(), count = S.n + spare.length, stand = m => m < S.n ? m : spare[m - S.n][1];
  const MV = at(Int16Array, S.move), rows = Math.ceil((count + 1) / 64), put = new Float32Array(rows * 64 * 8), told = new Float32Array(list.length * 8), gone = new Set(), hide = () => { for (const n of gone) put[(n + 1) * 8 + 5] = -50; }; for (let i = 0; i < rows * 64; i++) put[i * 8 + 3] = 1;
  const tex = new T.DataTexture(put, 128, rows, T.RGBAFormat, T.FloatType); tex.minFilter = tex.magFilter = T.NearestFilter; tex.needsUpdate = true;
  function place(row) {
    for (let k = 0; k < tracks; k++) { let i = now[k]; const last = from[k + 1] - 2; while (i < last && when[i + 1] <= row) i++; while (i > from[k] && when[i] > row) i--; now[k] = i; value[k] = what[i] + (what[i + 1] - what[i]) * Math.min(1, (row - when[i]) / (when[i + 1] - when[i])); }
    list.forEach((K, j) => {
      const g = i => K.t[i] < 0 ? 0 : value[K.t[i]], o = j * 8, [px, py, pz] = K.p; let x, y, z, w;
      if (K.free) { x = g(0); y = g(4); z = g(5); w = K.t[6] < 0 ? 1 : g(6); const l = Math.hypot(x, y, z, w); x /= l; y /= l; z /= l; w /= l; } else { const a = g(0) / 2, s = Math.sin(a); x = K.a[0] * s; y = K.a[1] * s; z = K.a[2] * s; w = Math.cos(a); }
      const cx = y * pz - z * py + w * px, cy = z * px - x * pz + w * py, cz = x * py - y * px + w * pz;
      told[o] = x; told[o + 1] = y; told[o + 2] = z; told[o + 3] = w; told[o + 4] = g(1) - 2 * (y * cz - z * cy); told[o + 5] = g(2) - 2 * (z * cx - x * cz); told[o + 6] = g(3) - 2 * (x * cy - y * cx);
    });
    for (let n = 0; n < S.n; n++) if (MV[n] >= 0) put.set(told.subarray(MV[n] * 8, MV[n] * 8 + 8), (n + 1) * 8); hide(); tex.needsUpdate = true;
  }
  /* the same for a position that worker.js has worked out: degrees clockwise on the drawing and inches upwards, against the position in which the shapes were stored */
  const turns = Array.from({ length: count }, (_, m) => { const n = stand(m), j = n % R.storeys, b = body[Math.floor(n / R.storeys)], e = each.indexOf(b), a = all.indexOf(b), q = axis[b] || axis[{ pin0: 'D', pin1: 'D', Dshaft: 'D', Eshaft: 'E', M: 'G', Sshaft: 'S', frame: 'D' }[b]]; return { i: e >= 0 ? 2 * (each.length * j + e) : a >= 0 ? 2 * (each.length * R.storeys + a) : -1, x: q[0] * INCH, z: q[1] * INCH, out: slide[b] }; });
  function pose(v, from = 0, next = from, mix = 0) {
    turns.forEach(({ i, x, z, out }, n) => { if (i < 0) return; const o = (n + 1) * 8, f = c => v[from + c] + (v[next + c] - v[from + c]) * mix - rest[c], a = -f(i) * Math.PI / 180, s = Math.sin(a), c = Math.cos(a); put[o] = put[o + 2] = 0; put[o + 1] = Math.sin(a / 2); put[o + 3] = Math.cos(a / 2); put[o + 4] = x - x * c - z * s; put[o + 5] = f(i + 1) * INCH; put[o + 6] = z + x * s - z * c; if (out) { put[o + 4] += put[o + 5] * out[0]; put[o + 6] += put[o + 5] * out[1]; put[o + 5] = 0; } }); hide(); tex.needsUpdate = true;      // a wedge slides sideways instead of rising
  }
  /* one piece, or several, taken out of one storey or out of all of them. swap: the spare pieces that go in (filed, bare) */
  function without(bodies, storey = null, swap = '') { for (const n of gone) put[(n + 1) * 8 + 5] = 0; gone.clear(); for (const b of [bodies || []].flat()) for (let j = 0; j < R.storeys; j++) { const n = body.indexOf(b) * R.storeys + j; if (n < S.n && (storey == null || j === storey || Array.isArray(storey) && storey.includes(j))) gone.add(n); } let m = S.n; for (const [k, l] of Object.entries(SPARE)) for (const [, n] of l) gone.add(k === swap ? (m++, n) : m++); hide(); tex.needsUpdate = true; }
  /* f says for each piece, by its name and its storey, how much brighter it is shown. 0: as it is */
  function light(f) { for (let m = 0; m < count; m++) { const n = stand(m); put[(m + 1) * 8 + 7] = f(body[Math.floor(n / R.storeys)], n % R.storeys) || 0; } tex.needsUpdate = true; }
  /* ---- the solids, put together storey by storey. Each bundle is drawn in one go, finer or coarser with its distance */
  const grown = (K, a, w, own) => { const r = new K(count * w); r.set(a); spare.forEach(([g, n], i) => r.set(own ? [g] : a.subarray(n * w, n * w + w), (S.n + i) * w)); return r; }, AT = grown(Float32Array, at(Float32Array, S.at), 12), GE = grown(Uint16Array, at(Uint16Array, S.geo), 1, true), MA = grown(Uint8Array, at(Uint8Array, S.mat), 1); for (let n = 0; n < count; n++) AT[n * 12 + 10] += up;
  const geo = H.geo.map(g => ({ ...g, P: at(Int16Array, g.pos), O: at(Int8Array, g.nor), A: at(Uint8Array, g.ao), X: g.lod.map(l => at(Uint16Array, l)) }));
  const spot = (n, x, y, z) => { const e = n * 12; return [0, 1, 2].map(r => AT[e + r] * x + AT[e + 3 + r] * y + AT[e + 6 + r] * z + AT[e + 9 + r]); };
  const storeys = R.storeys, bundles = Array.from({ length: Math.ceil(storeys / 5) }, () => []), rise = spot(1, ...geo[GE[1]].mid)[1] - spot(0, ...geo[GE[0]].mid)[1];
  for (let n = 0; n < count; n++) {
    const index = stand(n), level = index % storeys;
    if (level >= through || (sharedS && level < 5 && body[Math.floor(index / storeys)] === 'S')) continue;
    bundles[Math.floor(level / 5)].push(n);
  }
  const chunks = bundles.filter(l => l.length).map(l => {
    const lo = [9, 9, 9], hi = [-9, -9, -9], ni = [0, 0, 0]; let nv = 0;
    for (const n of l) { const g = geo[GE[n]], e = n * 12; nv += g.v; g.X.forEach((x, i) => { ni[i] += x.length; }); let h = 0; for (let i = 0; i < g.P.length; i++) h = Math.max(h, Math.abs(g.P[i])); const far = h * g.unit * Math.hypot(AT[e], AT[e + 1], AT[e + 2]) * 1.8, c = spot(n, ...g.mid); for (let r = 0; r < 3; r++) { lo[r] = Math.min(lo[r], c[r] - far); hi[r] = Math.max(hi[r], c[r] + far); } }
    const O = lo.map((v, r) => (v + hi[r]) / 2), unit = Math.max(...hi.map((v, r) => v - lo[r])) / 65000, P = new Int16Array(nv * 4), K = new Uint8Array(nv * 4), I = ni.map(n => new Uint32Array(n)), iAt = [0, 0, 0]; let v0 = 0;
    for (const n of l) {
      const g = geo[GE[n]], e = n * 12, m = n + 1, s = Math.hypot(AT[e], AT[e + 1], AT[e + 2]);
      for (let i = 0; i < g.v; i++) {
        const x = g.mid[0] + g.P[3 * i] * g.unit, y = g.mid[1] + g.P[3 * i + 1] * g.unit, z = g.mid[2] + g.P[3 * i + 2] * g.unit, q = (v0 + i) * 4; for (let r = 0; r < 3; r++) P[q + r] = Math.round((AT[e + r] * x + AT[e + 3 + r] * y + AT[e + 6 + r] * z + AT[e + 9 + r] - O[r]) / unit); P[q + 3] = m;
        let a = g.O[2 * i] / 127, b = g.O[2 * i + 1] / 127, c = 1 - Math.abs(a) - Math.abs(b); if (c < 0) { const t = a; a = (1 - Math.abs(b)) * (a < 0 ? -1 : 1); b = (1 - Math.abs(t)) * (b < 0 ? -1 : 1); } a /= s; b /= s; c /= s;
        let X = AT[e] * a + AT[e + 3] * b + AT[e + 6] * c, Y = AT[e + 1] * a + AT[e + 4] * b + AT[e + 7] * c; const Z = AT[e + 2] * a + AT[e + 5] * b + AT[e + 8] * c, t = Math.abs(X) + Math.abs(Y) + Math.abs(Z) || 1; X /= t; Y /= t; if (Z < 0) { const h = X; X = (1 - Math.abs(Y)) * (X < 0 ? -1 : 1); Y = (1 - Math.abs(h)) * (Y < 0 ? -1 : 1); }
        K[q] = 128 + Math.round(X * 127); K[q + 1] = 128 + Math.round(Y * 127); K[q + 2] = MA[n]; K[q + 3] = g.A[i];
      }
      g.X.forEach((x, j) => { const to = I[j]; for (let i = 0, k = iAt[j]; i < x.length; i++) to[k++] = v0 + x[i]; iAt[j] += x.length; }); v0 += g.v;
    }
    const pos = new T.BufferAttribute(P, 4), skin = new T.BufferAttribute(K, 4), own = { uO: { value: new T.Vector3(...O) }, uU: { value: unit }, uMoves: { value: tex }, uAt: here }, ball = new T.Sphere(new T.Vector3(...O), Math.hypot(...hi.map((v, r) => v - lo[r])) / 2 + .05), mat = material(own), dark = depth(own);
    const make = (x, mat, home) => { const g = new T.BufferGeometry(); g.setAttribute('position', pos); g.setAttribute('skin', skin); g.setIndex(new T.BufferAttribute(x, 1)); g.boundingSphere = ball; const m = new T.Mesh(g, mat); m.matrixAutoUpdate = false; m.matrix.makeRotationY(A0).setPosition(X0, 0, Z0); home.add(m); return m; };
    const steps = I.map(x => make(x, mat, group)); make(I[2], dark, shadow); return { steps, ball: { center: new T.Vector3(...world(O[0], O[1] - up, O[2])), radius: ball.radius } };
  });
  /* the finer, the larger a millimetre is on the screen; eye: where from, points: how many points of the screen a metre is, one metre away */
  function detail(eye, points) { for (const { steps, ball } of chunks) { const p = points / Math.max(.05, ball.center.distanceTo(eye) - ball.radius), on = p > 1500 ? 0 : p > 620 ? 1 : 2; steps.forEach((m, i) => { m.visible = i === on; }); } }
  /* the whole machine, moved on the floor by so many metres from its place */
  const home = [X0, Z0]; function shift(x = 0, z = 0) { X0 = home[0] + x; Z0 = home[1] + z; here.value.set(X0, Z0, ca, sa); }
  /* ---- the figures: how far each carry wheel has turned since the chain began, a tenth of half a turn for each */
  const turned = j => { const o = (j + 1) * 8; return 2 * Math.atan2(put[o + 1], put[o + 3]); }; without(); place(0); const zero = Array.from({ length: storeys }, (_, j) => turned(j));
  /* for taking away the figures are read in their other row, which stands one digit further on */
  const read = (j, minus = false) => ((R.start[j] + minus + Math.round((turned(j) - zero[j]) / (Math.PI / 10))) % 10 + 10) % 10;
  return { group, shadow, place, pose, shift, without, light, put, detail, read, world, run: R, storeys, rise, cards: H.cards, mats: H.mats, number: minus => Array.from({ length: storeys }, (_, j) => read(j, minus)).reverse().join(''), triangles: chunks.map(c => c.steps.map(m => m.geometry.index.count / 3)) };
}
