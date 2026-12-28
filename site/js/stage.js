/* The floor of the workshop. Babbage's plan lies on it in chalk, as large as he meant the engine, and on it stands the carriage. The number wheels belong to an earlier plan, so they stand beside it, on a drawing of their own.
   One unit is a metre. x runs to the right of his plan, z towards its lower edge, y up. The carry wheels of the carriage turn round the middle.
   There are no pictures of metal or stone here: slate, light and metal are worked out point by point. */
import * as T from '../vendor/three.module.min.js';
import { MOVE, machine, unpack } from './machine.js';

/* where things lie on the floor. The plan's own middle for the carry wheel (F) at the upper left is under ours */
export const FLOOR = -.0168, PLAN = { x: -.5519, z: -.7759, w: 3.208, h: 2.074 }, MILL = [.718, .265];
const INCH = .0254, SHEET = { x: -1423.93 / 152 / .9935 * INCH, z: -896.8 / 152 / 1.0065 * INCH, w: 2701 / 152 / .9935 * INCH, h: 1613 / 152 / 1.0065 * INCH };      // Plate 11 at the same size as the parts, straightened by two thirds of a percent
const SUN = new T.Vector3(-.50, 1, -.235).normalize();                                     // from the upper left, as on every engineer's drawing
/* What can stand here: its files, how high and wide the light has to reach that throws its shadow, round which middle and how deep, how soft that shadow is, and where it stands: x, z, how far it is turned, how much it is raised so that its lowest shaft meets the floor.
   The wheels' own sheet is Plate 8 at the size of the parts: 213.43 points to the inch, the middle of the figure wheels at 828, 578 */
const POINT = INCH / 213.429, KIND = {
  mill: { files: ['mill.pack', 'mill-rest.json'], high: .55, wide: .55, mid: [0, .057], deep: 1.65, soft: [.016, .0004], at: {} },
  apart: { files: ['mill-apart.pack', 'mill-rest.json'], high: .55, wide: .55, mid: [0, .057], deep: 1.65, soft: [.016, .0004], at: {} },
  tower: { files: ['tower.pack', 'rest.json'], high: 2.86, wide: .74, mid: [.075, -.012], deep: 5, soft: [.045, .0011], at: {} },
  wheels: { files: ['wheels.pack', 'wheels-rest.json'], high: .54, wide: .42, mid: [-.01, .049], deep: 1.4, soft: [.016, .0004], at: { x: -.95, z: 0, turned: Math.PI, up: .0137 }, ink: 'plate-08', sheet: [-828 * POINT, -578 * POINT, 1692 * POINT, 1936 * POINT], reach: 4 * POINT }
};

const HEAD = `precision highp float; precision highp int; precision highp sampler2D;\n`;
const LIGHT = `uniform vec3 uSun; uniform mat4 uLit[2]; uniform sampler2D uDepth, uDepth2; uniform vec2 uSpan[2], uSoft[2]; uniform float uDeep[2], uDay; uniform int uTaps;
const vec2 P[24] = vec2[24](vec2(-.326,-.406),vec2(-.840,-.074),vec2(-.696,.457),vec2(-.203,.621),vec2(.962,-.195),vec2(.473,-.480),vec2(.519,.767),vec2(.185,-.893),vec2(.507,.064),vec2(.896,.412),vec2(-.322,-.933),vec2(-.792,-.598),vec2(-.06,.12),vec2(.12,-.30),vec2(.28,.42),vec2(-.45,.09),vec2(.70,-.68),vec2(-.10,-.65),vec2(-.62,.75),vec2(.13,.95),vec2(-.95,.24),vec2(.72,.25),vec2(-.20,.33),vec2(.30,.13));
/* the shadow of a machine: sharp where it stands, softer the farther the light has come past it */
float dim(sampler2D map, vec3 q, vec2 span, float deep, vec2 soft, float bias) {
  if (q.x < 0. || q.y < 0. || q.x > 1. || q.y > 1. || q.z > 1.) return 1.;
  float a = 6.2832 * fract(52.9829 * fract(dot(gl_FragCoord.xy, vec2(.06711, .00584)))), c = cos(a), s = sin(a), sum = 0., n = 0.; mat2 R = mat2(c, s, -s, c); vec2 wide = soft.x / span;
  for (int i = 0; i < 12; i++) { float d = textureLod(map, q.xy + R * P[i] * wide, 0.).r; if (d < q.z - bias) { sum += d; n += 1.; } } if (n < .5) return 1.;
  vec2 r = clamp((q.z - sum / n) * deep * .017, soft.y, .045) / span; float l = 0.; for (int i = 0; i < uTaps; i++) l += step(q.z - bias, textureLod(map, q.xy + R * P[i] * r, 0.).r); return l / float(uTaps);
}
float shade(vec3 p, float bias) { return dim(uDepth, (uLit[0] * vec4(p, 1.)).xyz * .5 + .5, uSpan[0], uDeep[0], uSoft[0], bias) * dim(uDepth2, (uLit[1] * vec4(p, 1.)).xyz * .5 + .5, uSpan[1], uDeep[1], uSoft[1], bias); }
/* the sun comes through tall windows: panes and glazing bars, where the light meets the floor */
float pane(vec3 p) {
  vec2 f = p.xz - uSun.xz * ((p.y + .0168) / uSun.y), d = normalize(uSun.xz); float a = dot(f, d), b = dot(f, vec2(-d.y, d.x)), u = abs(fract(b / .74 + .47) - .5) * .74, v = abs(fract(a / .93 + .30) - .5) * .93;
  float in_ = smoothstep(-1.62, -1.52, a) * (1. - smoothstep(1.12, 1.22, a)) * smoothstep(-1.62, -1.52, b) * (1. - smoothstep(1.34, 1.44, b)); return in_ * (1. - .80 * smoothstep(.034, .006, u)) * (1. - .72 * smoothstep(.030, .006, v));
}
const vec3 WARM = vec3(1.0, .885, .70) * 3.6, SKY = vec3(.60, .74, .96);
vec3 film(vec3 c) { c = mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777) * c; c = mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602) * ((c * (c + .0245786) - .000090537) / (c * (.983729 * c + .4329510) + .238081)); c = clamp(c, 0., 1.); return mix(1.055 * pow(c, vec3(1. / 2.4)) - .055, 12.92 * c, vec3(lessThanEqual(c, vec3(.0031308)))); }
/* what metal and floor mirror: a tall room, grey walls, windows on two sides and a skylight. k: how blurred */
float box(vec2 q, vec2 lo, vec2 hi, float k) { vec2 a = smoothstep(lo - k, lo + k, q) * (1. - smoothstep(hi - k, hi + k, q)); return a.x * a.y; }
vec3 room(vec3 R, float rough) {
  float k = .04 + .55 * rough, up = asin(clamp(R.y, -1., 1.)); vec2 n = R.xz / max(length(R.xz), 1e-3), s = normalize(uSun.xz); float az = atan(n.x * s.y - n.y * s.x, dot(n, s));
  vec3 c = mix(vec3(.420, .345, .250), vec3(.105, .104, .108), smoothstep(-.05, .95, up)) * (.45 + .55 * uDay); float w = 0.; for (int i = -1; i < 2; i++) w += box(vec2(az, up), vec2(float(i) * .60 - .21, .16), vec2(float(i) * .60 + .21, .96), k);
  c += w * (.45 + .55 * uDay) * vec3(4.6, 4.2, 3.55); c += box(vec2(abs(az), up), vec2(1.75, .10), vec2(2.25, .85), k) * vec3(1.55, 1.75, 2.05);
  vec2 q = R.xz / max(R.y, .05); c += step(.05, R.y) * (box(vec2(abs(q.x), q.y), vec2(.10, -.75), vec2(.52, .55), k * 1.2)) * vec3(.95, .98, 1.02);
  float low = smoothstep(.05 + k * .5, -.05 - k * .5, R.y); return mix(c, vec3(.120, .112, .106) * (.7 + 1.5 * uDay), low);
}
vec2 gloss(float rough, float nv) { vec4 r = rough * vec4(-1., -.0275, -.572, .022) + vec4(1., .0425, 1.04, -.04); return vec2(-1.04, 1.04) * (min(r.x * r.x, exp2(-9.28 * nv)) * r.x + r.y) + r.zw; }\n`;

const PART_V = HEAD + MOVE + `uniform mat4 projectionMatrix, viewMatrix; uniform vec3 uO; uniform float uU, uCut; uniform vec4 uMat[6]; in vec4 position; in vec4 skin; out vec3 vW; out vec3 vN; out vec3 vR; flat out vec4 vM; flat out int vK; flat out float vG; out float vA; centroid out float vC;       // vC: the height again, for the cut. Taken inside the part, so that no hair line is left of what is cut away
vec3 oct(vec2 e) { vec3 v = vec3(e, 1. - abs(e.x) - abs(e.y)); if (v.z < 0.) v.xy = (1. - abs(v.yx)) * vec2(v.x < 0. ? -1. : 1., v.y < 0. ? -1. : 1.); return normalize(v); }
void main() { vec3 p = uO + position.xyz * uU; vR = p; vN = oct((skin.xy - 128.) / 127.); move(int(position.w), p, vN); if (uCut < 2.9 && vN.y < -.5) p.y += .0003; vW = p; vC = p.y; vK = int(skin.z); vG = lamp(int(position.w)); vM = uMat[vK]; vA = skin.w / 255.; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`;
const PART_F = HEAD + LIGHT + `uniform vec3 cameraPosition; uniform sampler2D uNoise; uniform float uCut; in vec3 vW; in vec3 vN; in vec3 vR; flat in vec4 vM; flat in int vK; flat in float vG; in float vA; centroid in float vC; out vec4 o;
void main() {
  if (vC > uCut) discard; vec3 base = vM.rgb; vec3 V = normalize(cameraPosition - vW);
  if (!gl_FrontFacing) { float h = .5 + .5 * sin(dot(vW.xz, vec2(1., 1.)) * 1500.), far = smoothstep(.0016, .0006, length(fwidth(vW.xz))); vec3 c = mix(base, vec3(dot(base, vec3(.33))), .25) * (.62 + .62 * uDay) * mix(1., .74 + .40 * h, .8 * far); o = vec4(film(c * (1. + vG)), 1.); return; }      // the inside of a part is only seen where it is cut open: hatched, as an engineer draws it
  vec3 N = normalize(vN), R; float nv = clamp(dot(N, V), .02, 1.), rough = vM.w - 2., open = vA; R = reflect(-V, N);
  float w = texture(uNoise, vec2(dot(vR, vec3(5.1, 1.3, 2.6)), dot(vR, vec3(-1.9, 4.7, 3.3)))).r - .5; rough = clamp(rough + w * .22, .12, .95); vec3 dx = dFdx(N), dy = dFdy(N); rough = sqrt(sqrt(min(1., rough * rough * rough * rough + min(.5 * (dot(dx, dx) + dot(dy, dy)), .3))));
  vec2 k = gloss(rough, nv); vec3 f0 = base * pow(base / max(base.r, .01), vec3(.4 * (1. - open))); float so = clamp(pow(nv + open, exp2(-16. * rough * rough - 1.)) - 1. + open, 0., 1.);
  vec3 col = room(R, rough) * (f0 * k.x + k.y) * so * 1.9;
  float nl = dot(N, uSun); if (nl > 0. && uDay > 0.) { vec3 H = normalize(V + uSun); float nh = clamp(dot(N, H), 0., 1.), a2 = rough * rough * rough * rough, d = nh * nh * (a2 - 1.) + 1., D = a2 / (3.1416 * d * d), G = .25 / max(mix(nl * nv * 2., nl + nv, rough) * .5, .02), s = shade(vW + N * .0016, .0011) * pane(vW); vec3 F = f0 + (1. - f0) * pow(1. - clamp(dot(V, H), 0., 1.), 5.); col += uDay * WARM * s * nl * (min(D * G, 22.) * F + f0 * .17); }
  col += f0 * .10 * SKY * open; o = vec4(film(col * (1.05 + vG)), 1.);
}`;
const DARK_V = HEAD + MOVE + `uniform mat4 projectionMatrix, viewMatrix; uniform vec3 uO; uniform float uU; in vec4 position; out float vY; void main() { vec3 p = uO + position.xyz * uU, n = vec3(0.); move(int(position.w), p, n); vY = p.y; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`;
const DARK_F = HEAD + `uniform float uCut; in float vY; out vec4 o; void main() { if (vY > uCut) discard; o = vec4(1.); }`;

const FLOOR_V = HEAD + `uniform mat4 projectionMatrix, viewMatrix; in vec3 position; out vec3 vW; void main() { vW = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }`;
const FLOOR_F = HEAD + LIGHT + `uniform bool uPaper; uniform vec3 cameraPosition, uBack; uniform vec2 uSize; uniform sampler2D uWhite, uRed, uInk, uNoise; uniform vec4 uPlan, uSheet, uSpot[8]; uniform float uFocus, uPlanOn, uSheetOn, uGlow; uniform vec4 uVeil; uniform sampler2D uInk2; uniform vec4 uSheet2, uAt2; uniform vec3 uFoot2; uniform float uReach2, uOn2; in vec3 vW; out vec4 o;
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float line(sampler2D t, vec2 u, float reach, float px, float thin) { float w = max(px, .0004), none = clamp(.5 - (reach * .97 + thin) / w, 0., 1.); return clamp((.5 + ((texture(t, u, -1.).r - .5) * 2. * reach - thin) / w - none) / (1. - none), 0., 1.); }
bool inside(vec2 u) { return u.x > 0. && u.y > 0. && u.x < 1. && u.y < 1.; }
void main() {
  vec2 f = vW.xz; vec3 V = normalize(cameraPosition - vW); float far = length(f - vec2(.6, .2)), px = max(length(dFdx(f)), length(dFdy(f))) * .75;
  /* slate, in slabs laid like bricks */
  vec2 S = vec2(.94, .56), g = f / S + vec2(.28, .22); g.x += .5 * mod(floor(g.y), 2.); vec2 c = floor(g), e = min(fract(g), 1. - fract(g)) * S; float gap = smoothstep(.0006, .0024 + px, min(e.x, e.y)), h = hash(c);
  float cloud = texture(uNoise, f * .23 + h * 7.).r, grain = texture(uNoise, f * 3.1 + h).r, fine = texture(uNoise, f * 17.).r; float vein = texture(uNoise, vec2(f.x * .9 + f.y * .35, f.y * 6.5 - f.x * 1.1) + h * 3.).r; vec3 slate = mix(vec3(.044, .057, .074), vec3(.062, .073, .086), h) * (.42 + .46 * cloud + .34 * grain + .30 * vein + .24 * fine); slate *= mix(.52, 1., gap);
  /* chalk: it doesn't get into every pore of the stone */
  float dust = .55 * texture(uNoise, f * vec2(29., 23.)).r + .45 * texture(uNoise, f * 7.3).r, rub = smoothstep(.30, .58, dust); vec2 u = (f - uPlan.xy) / uPlan.zw, q = (f - uSheet.xy) / uSheet.zw; vec2 mark = vec2(0.);
  if (inside(u)) mark = vec2(line(uWhite, u, .003, px, .0001), line(uRed, u, .003, px, .0002)) * uPlanOn; if (uSheetOn > 0. && inside(q)) mark.x = max(mark.x, line(uInk, q, 4. * uSheet.z / 2701., px, -.00006) * uSheetOn);
  if (uOn2 > 0.) { vec2 d = f - uAt2.xy, k = (vec2(d.x * uAt2.z - d.y * uAt2.w, d.x * uAt2.w + d.y * uAt2.z) - uSheet2.xy) / uSheet2.zw; if (inside(k)) mark.x = max(mark.x, line(uInk2, k, uReach2, px, -.00012) * uOn2); }
  float lit = 1.; if (uFocus > 0.) { float m = 0.; for (int i = 0; i < 8; i++) { vec4 b = uSpot[i]; if (b.z <= 0.) continue; vec2 d = abs(f - b.xy) - vec2(b.z, abs(b.w)) + (b.w < 0. ? 0. : min(b.z, b.w)); float r = (b.w < 0. ? 0. : min(b.z, b.w)), t = length(max(d, 0.)) + min(max(d.x, d.y), 0.) - r; m = max(m, 1. - smoothstep(-.01, .05, t)); } lit = mix(1., mix(.20, 1.25, m), uFocus); slate *= mix(1., .82 + .36 * m, uFocus); }
  mark *= lit; float a = clamp(max(mark.x, mark.y), 0., 1.) * mix(.72, 1., rub); vec3 chalk = mix(vec3(.88, .85, .78), vec3(.86, .28, .18), mark.y / max(mark.x + mark.y, .001)); vec3 col = mix(slate, chalk, a);
  /* light: the sky from everywhere, the sun through the windows */
  float r = length(f), r2 = length(f - uFoot2.xy), foot = 1. - .55 * exp(-r * r / .022) - .25 * exp(-r * r / .12) - uFoot2.z * (.50 * exp(-r2 * r2 / .0085) + .22 * exp(-r2 * r2 / .05)), sun = uDay * pane(vW) * shade(vW, .0010) * uSun.y; vec3 l = SKY * .98 * mix(1., foot, .8) * (1. - .35 * smoothstep(1.4, 4.2, far)) + WARM * .56 * sun; l *= 1. + uGlow; col *= l;
  vec3 R = reflect(-V, normalize(vec3((grain - .5) * .10, 1., (cloud - .5) * .08))); vec2 k = gloss(.52 - .10 * cloud, clamp(V.y, .03, 1.)); col += room(R, .55) * (.035 * k.x + k.y) * (1. - .8 * a) * mix(1., foot, .7);
  col = mix(col, uBack, smoothstep(2.6, 9., far)); vec2 s = gl_FragCoord.xy / uSize; float veil = uVeil.z * (uVeil.w < .5 ? 1. - smoothstep(uVeil.x, uVeil.y, s.x) : 1. - smoothstep(uVeil.x, uVeil.y, s.y)); col = mix(col, uBack, veil);
  if (uPaper) {
    // The ink is projected from the same distance fields as the workshop chalk.
    vec3 sheet = vec3(.91,.91,.877);
    vec3 stock = sheet * (.961 + .034 * grain + .016 * fine + .015 * cloud);
    vec3 ink = mix(vec3(.095,.12,.17),vec3(.55,.18,.095),mark.y / max(mark.x + mark.y,.001));
    vec3 printColour = mix(stock,ink,clamp(a * 1.33,0.,1.));
    float light = mix(.94,1.01,clamp(sun * 2.,0.,1.)) * mix(1.,foot,.65);
    o = vec4(mix(printColour * light,sheet,veil),1.);
  } else o = vec4(film(col), 1.);
}`;

function noise(n = 256) {                                    // soft spots of many sizes that go on without a seam
  const a = new Float32Array(n * n); let seed = 11; const rnd = () => (seed = seed * 48271 % 2147483647) / 2147483647;
  for (let size = 4, w = 1; size <= n; size *= 2, w *= .62) { const g = Float32Array.from({ length: size * size }, rnd), s = size / n; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const fx = x * s, fy = y * s, i = Math.floor(fx), j = Math.floor(fy), u = fx - i, v = fy - j, p = u * u * (3 - 2 * u), q = v * v * (3 - 2 * v), at = (k, l) => g[(l % size) * size + k % size]; a[y * n + x] += w * ((at(i, j) * (1 - p) + at(i + 1, j) * p) * (1 - q) + (at(i, j + 1) * (1 - p) + at(i + 1, j + 1) * p) * q); } }
  let lo = 1e9, hi = -1e9; for (const v of a) { lo = Math.min(lo, v); hi = Math.max(hi, v); } const t = new T.DataTexture(Uint8Array.from(a, v => (v - lo) / (hi - lo) * 255), n, n, T.RedFormat); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.unpackAlignment = 1; t.anisotropy = 4; t.needsUpdate = true; return t;
}
async function lines(url) {                                 // one grey picture, one byte for each point
  const b = await createImageBitmap(await (await fetch(url)).blob(), { colorSpaceConversion: 'none' }), c = document.createElement('canvas'); c.width = b.width; c.height = b.height; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(b, 0, 0);
  const d = x.getImageData(0, 0, b.width, b.height).data, o = new Uint8Array(b.width * b.height); for (let i = 0; i < o.length; i++) o[i] = d[4 * i]; const t = new T.DataTexture(o, b.width, b.height, T.RedFormat); t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.unpackAlignment = 1; t.needsUpdate = true; return t;
}
const smooth = s => s * s * (3 - 2 * s), mix = (a, b, s) => a + (b - a) * s;

const MARK = new URL(import.meta.url).search;      // on the website every address ends in a mark of the version (?v=...), and what a script loads gets the same one
/* main: the machine this page is about. Others can be brought later. at: where a machine stands, if not at its own place (KIND) */
export async function stage(box, { data = 'data/', back = [.058, .072, .090], main = 'tower', paper = false, at = {} } = {}) {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, small = Math.min(screen.width, screen.height) < 700;
  const r = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' }); r.setPixelRatio(Math.min(window.devicePixelRatio || 1, small ? 2 : 1.75)); r.autoClear = true; r.domElement.className = 'floor'; r.domElement.setAttribute('aria-hidden', 'true'); box.prepend(r.domElement);
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(20, 1, .1, 60), empty = new T.DataTexture(new Uint8Array([0]), 1, 1, T.RedFormat); empty.unpackAlignment = 1; empty.needsUpdate = true;
  /* two lights, one for each machine that can throw a shadow. Until it stands there, its light points nowhere */
  const nowhere = () => new T.Matrix4().set(0, 0, 0, 9, 0, 0, 0, 9, 0, 0, 0, 9, 0, 0, 0, 1), two = f => ({ value: [f(), f()] });
  const U = { uSun: { value: SUN }, uLit: two(nowhere), uDepth: { value: empty }, uDepth2: { value: empty }, uSpan: two(() => new T.Vector2(1, 1)), uSoft: two(() => new T.Vector2(.01, .01)), uDeep: two(() => 1), uDay: { value: calm ? 1 : 0 }, uTaps: { value: small ? 14 : 24 }, uNoise: { value: noise() } };
  const own = (v, f, uniforms, side = T.FrontSide) => new T.RawShaderMaterial({ glslVersion: T.GLSL3, vertexShader: v, fragmentShader: f, uniforms, side });
  const F = { ...U, uPaper: { value: paper }, uBack: { value: new T.Vector3(...back) }, uSize: { value: new T.Vector2(1, 1) }, uWhite: { value: empty }, uRed: { value: empty }, uInk: { value: empty }, uPlan: { value: new T.Vector4(PLAN.x, PLAN.z, PLAN.w, PLAN.h) }, uSheet: { value: new T.Vector4(SHEET.x, SHEET.z, SHEET.w, SHEET.h) }, uSpot: { value: Array.from({ length: 8 }, () => new T.Vector4()) }, uFocus: { value: 0 }, uPlanOn: { value: 1 }, uSheetOn: { value: 0 }, uGlow: { value: 0 }, uVeil: { value: new T.Vector4(0, 1, 0, 0) }, uInk2: { value: empty }, uSheet2: { value: new T.Vector4(0, 0, 1, 1) }, uAt2: { value: new T.Vector4(0, 0, 1, 0) }, uFoot2: { value: new T.Vector3() }, uReach2: { value: 1 }, uOn2: { value: 0 } };
  { const g = new T.BufferGeometry(), q = 40; g.setAttribute('position', new T.BufferAttribute(new Float32Array([-q, FLOOR, -q, -q, FLOOR, q, q, FLOOR, q, q, FLOOR, -q]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); const m = new T.Mesh(g, own(FLOOR_V, FLOOR_F, F)); m.frustumCulled = false; m.renderOrder = 5; scene.add(m); }

  let W = 0, H = 0, need = 2, M = null, row = 0, onframe = null, last = 0; const here = {}, P = { x: 0, y: 0, z: 0, d: 6, az: 0, po: 0, fov: 20, sx: 0, sy: 0, plan: 1, sheet: 0, cut: 9, focus: 0, veil: 0 };
  function size() { W = box.clientWidth; H = box.clientHeight; if (!W || !H) return; r.setSize(W, H, false); const d = r.getPixelRatio(); F.uSize.value.set(W * d, H * d); cam.aspect = W / H; need = 2; }
  new ResizeObserver(size).observe(box); size();
  /* where the camera is: it looks at a point from so far away, so many degrees from straight above, turned by so much. sx, sy: how far that point lies beside the middle of the screen, in parts of it */
  function look() {
    const s = Math.sin(P.po), c = Math.cos(P.po), a = Math.sin(P.az), b = Math.cos(P.az); cam.fov = P.fov; cam.position.set(P.x + P.d * s * a, P.y + P.d * c, P.z + P.d * s * b); cam.up.set(-c * a, s, -c * b); cam.lookAt(P.x, P.y, P.z); cam.aspect = W / H; cam.near = Math.max(.02, P.d * .02); cam.far = 60;
    cam.setViewOffset(W, H, -P.sx * W, P.sy * H, W, H); cam.updateMatrixWorld(true); F.uPlanOn.value = P.plan; F.uSheetOn.value = P.sheet; F.uFocus.value = P.focus; if (M && M.cut.value !== P.cut) { M.cut.value = P.cut; M.stale = true; }
  }
  function draw() {
    if (!W) return; look(); for (const m of Object.values(here)) { if (!m.group.visible) continue; if (m.stale) { r.setRenderTarget(m.target); r.setClearColor(0xffffff, 1); r.clear(); r.render(m.shadow, m.lamp); r.setRenderTarget(null); r.setClearColor(new T.Color().setRGB(...dusk), 1); m.stale = false; }
      m.detail(cam.position, H * r.getPixelRatio() / (2 * Math.tan(cam.fov * Math.PI / 360))); } r.render(scene, cam);
  }
  const dusk = (() => { const A = [[.59719, .35458, .04823], [.07600, .90834, .01566], [.02840, .13383, .83777]], B = [[1.60475, -.53108, -.07367], [-.10208, 1.10813, -.00605], [-.00327, -.07276, 1.07602]], m = (K, v) => K.map(k => k[0] * v[0] + k[1] * v[1] + k[2] * v[2]), t = m(A, back).map(c => (c * (c + .0245786) - .000090537) / (c * (.983729 * c + .432951) + .238081)); return m(B, t).map(c => Math.max(0, c)).map(c => c <= .0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - .055); })();
  r.outputColorSpace = T.LinearSRGBColorSpace; r.setClearColor(new T.Color().setRGB(...dusk), 1);
  function frame(now) { requestAnimationFrame(frame); const dt = Math.min(.1, (now - last) / 1000); last = now; if (onframe?.(dt, now)) need = Math.max(need, 1); if (need > 0 && !document.hidden) { need--; draw(); } }
  requestAnimationFrame(frame);

  const ready = (async () => { const [a, b, c] = await Promise.all(['plan-white', 'plan-red', main === 'tower' && 'plate-11'].map(n => n ? lines(`${data}${n}.webp${MARK}`) : empty)); F.uWhite.value = a; F.uRed.value = b; F.uInk.value = c; need = 2; })();
  /* a machine is put on the floor, with its light and with the drawing it stands on */
  async function bring(name) {
    const K = { ...KIND[name], at: at[name] || KIND[name].at }, i = +(name !== 'tower'), [pack, rest, ink] = await Promise.all([unpack(`${data}${K.files[0]}${MARK}`), fetch(`${data}${K.files[1]}${MARK}`).then(r => r.json()), K.ink && lines(`${data}${K.ink}.webp${MARK}`)]);
    const mats = { value: pack[0].mats.map(m => new T.Vector4(...m)) }, cut = { value: 9 }, m = machine(pack, o => own(PART_V, PART_F, { ...U, ...o, uCut: cut, uMat: mats }, T.DoubleSide), o => own(DARK_V, DARK_F, { ...U, ...o, uCut: cut }, T.DoubleSide), rest, K.at);
    const { wide, high, deep } = K, tall = high * Math.hypot(SUN.x, SUN.z) + wide * SUN.y, lamp = new T.OrthographicCamera(-wide / 2, wide / 2, tall / 2, -tall / 2, .1, deep), [x, , z] = m.world(K.mid[0], 0, K.mid[1]), aim = new T.Vector3(x, high / 2 + FLOOR, z); lamp.position.copy(aim).addScaledVector(SUN, deep / 2); lamp.up.set(0, 1, 0); lamp.lookAt(aim); lamp.updateMatrixWorld(true);
    const w = small ? 512 : 1024, h = Math.round(w * tall / wide / 4) * 4, target = new T.WebGLRenderTarget(w, h, { depthTexture: new T.DepthTexture(w, h, T.UnsignedIntType), generateMipmaps: false }); target.depthTexture.minFilter = target.depthTexture.magFilter = T.NearestFilter;
    if (ink) { const { x, z, turned } = K.at; F.uInk2.value = ink; F.uSheet2.value.set(...K.sheet); F.uAt2.value.set(x, z, Math.cos(turned), Math.sin(turned)); F.uReach2.value = K.reach; F.uOn2.value = 1; } if (i) F.uFoot2.value.set(x, z, 1);
    m.activate = () => {
      U.uLit.value[i] = new T.Matrix4().multiplyMatrices(lamp.projectionMatrix, lamp.matrixWorldInverse);
      U[i ? 'uDepth2' : 'uDepth'].value = target.depthTexture;
      U.uSpan.value[i].set(wide, tall); U.uDeep.value[i] = deep - .1; U.uSoft.value[i].set(...K.soft);
      if (i) F.uFoot2.value.set(x, z, 1);
      m.group.visible = true; m.stale = true; need = 2;
    };
    m.activate(); scene.add(m.group); if (m.run.runs) m.place(0); Object.assign(m, { cut, lamp, target, stale: true }); here[name] = m; if (name === main) M = m; need = 2; return m;
  }
  const stands = bring(main);
  return {
    P, F, U, cam, canvas: r.domElement, calm, small, ready, stands, bring, here, get machine() { return M; }, get size() { return [W, H]; }, renderer: r,
    set frame(f) { onframe = f; }, touch() { need = Math.max(need, 2); }, draw,
    place(k) { row = k; M.place(k); M.stale = true; need = Math.max(need, 1); }, get row() { return row; },
    pose(...a) { M.pose(...a); M.stale = true; need = Math.max(need, 1); },
    day(v) { U.uDay.value = v; need = 2; },
    /* light on some places of the plan: circles and boxes, in metres on the floor */
    spots(list) { F.uSpot.value.forEach((v, i) => list[i] ? v.set(...list[i]) : v.set(0, 0, 0, 0)); need = 2; },
    veil(a, b, how, side) { F.uVeil.value.set(a, b, how, side); need = 2; },
    /* where a place in the room is on the screen */
    spot(x, y, z) { const v = new T.Vector3(x, y, z).project(cam); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H, v.z]; }
  };
}
export { smooth, mix };
