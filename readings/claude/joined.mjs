// The number wheels (Plates 1 to 10) and the carriage (Plates 11 to 13) as one machine. No rule stands between them any more (that was tied.mjs):
// the broad head of L, 28 teeth, drives the broad wheel of S, 32 teeth. Both are drawn, and they stand at the same height in the storey. joint.py works out from the two outlines
// how much room S has between the teeth of L at every position (joint.json), and that is all this program knows about the joint.
// They stay in gear all the time. While a number is given, L pushes S, and S turns the carriage's wheels through P. While the carriage carries, S pushes L back. L can turn then,
// because its pegs are out and neither pinion touches it. If S ever had to push while L is held, this program would stop.
// J gives: L turns so that the carriage adds. G gives: L turns the other way and the carriage takes away. So the multiplier is taken from its highest digit downwards (J gives straight across and one place down).
// Ours: where the two machines stand to each other, the distance of L and S, the order of the passes. Bromley (TR 166, p. 11) describes the way itself: from the figure axis over the long pinions and P to the carriage's wheels,
// and the number "may be stored on another set of wheels on the figure axis" while it is added.
// node joined.mjs say 473 23 [storeys]          one multiplication, pass by pass
// node joined.mjs less 10879 473 3 [storeys]    takes the second number away from the first, three times
// node joined.mjs many 400 11 [storeys]         random multiplications from a seed, for at most 45 seconds (FOR=seconds); lesses: the same for taking away; noughts: multipliers like 907
// node joined.mjs see 473 23 8 .03 FILE         writes three hundredths of all positions of L and S, for joint.py over
// before any of them: --at 3.81 the distance of the two axes in inches (apart: the wheels don't reach each other), --off 0 how far a tooth of L stands past the line of centres at rest
import fs from 'node:fs';
const HERE = import.meta.url, at = f => JSON.parse(fs.readFileSync(new URL(f,HERE))), PLACE = '../../machines/';
const C = at('model.json'), cage = at(PLACE+'transfer-1837/cage.json'), W = {...at(PLACE+'transfer-1837/model.json'),cage};
const argv = process.argv.slice(2), option = (name,usual) => { const i = argv.indexOf('--'+name); return i < 0 ? usual : argv.splice(i,2)[1]; }, AT = option('at','3.81'), OFF = +option('off','0');

/** One of the two machines with small additions to its program, made in memory. The file stays as it is, and if it has changed so that an addition no longer fits, this stops. */
async function machine(address, additions) {
  const home = new URL(PLACE+address,HERE); let s = fs.readFileSync(home,'utf8').replace(/\r\n/g,'\n').replace(/from '(\.\/[^']+)'/g,(_,f) => `from '${new URL(f,home)}'`);
  for (const [a,b] of additions) { if (s.split(a).length !== 2) throw Error(`${address} has changed: ${a}`); s = s.replace(a,() => b); }
  return (await import('data:text/javascript;base64,'+Buffer.from(s).toString('base64'))).build;
}
const wheels = await machine('transfer-1837/machine.mjs',[
  ['function* cycle(from,to,up){',"function* cycle(from,to,up,through='G'){"], ['const j=up<0?from:to,g=up<0?to:from;',"const j=up<0||!up&&through==='J'?from:to,g=j===from?to:from;"],     // straight across, J may give and G take
  ['return {move:(a,b,{up=0}={})=>cycle(a,b,up)',`return {free:()=>!busy&&shafts.pegs<1e-9&&!shafts.G&&!shafts.J,                                                                                         // nothing holds L
    turn(k,a){ stamp++; stage='S pushes L'; const v=levels[k].L; drive(v,a,'S'); push(v); }, move:(a,b,{up=0,through='G'}={})=>cycle(a,b,up,through)`]]);
const carriage = await machine('carriage-1836/machine.mjs',[
  ['bevels=true, lowerBevel=true, relief=true}={}','bevels=true, lowerBevel=true, relief=true, joint}={}'], ['      move(j,count);\n','      move(j,count);\n      joint.back(wheels,stage);\n'],     // after every small step S may push L
  ['digits(input,wheels.length);\n    const first',"if(typeof input!=='function') digits(input,wheels.length);\n    const first"],
  ['const divisions=144;\n    yield* stroke(',"const divisions=144;\n    if(typeof input==='function') yield* led(input);\n    else yield* stroke("],
  ['  function* calculate(input,operation) {',`  function* led(input) {                                                  // L moves a little, then S follows until it is free, at most .2 degrees at a time
    for (const _ of input()) { for (let rest=1; rest>0;) { rest=0; yield* stroke('S led by L',1,()=>each(q=>{ const way=joint.lead(q.i,q.s)-q.s; if (abs(way)>1e-10) { drive(q,q.s+clamp(way,-.2,.2)); rest=max(rest,abs(way)-.2); } })); } joint.seen('S led by L',wheels); }
  }
  function* calculate(input,operation) {`],
  ["    takeAway:input=>cycle(calculate(input,'-')),","    takeAway:input=>cycle(calculate(input,'-')),\n    idle:input=>cycle(led(input)),"]]);                                                          // P stays down: S turns, the carriage's wheels don't

const PITCH = 360/28, RATIO = 28/32, units = (n,N) => [...String(n).padStart(N,'0')].reverse().map(Number), text = d => [...d].reverse().join(''), run = g => { for (const _ of g); };
/** Between which angles S is free, for every position of L. Counted from the middle of the gap, so S + 28/32 L stays between the two */
function room() {
  if (AT === 'apart') return () => [-1e9,1e9]; const rows = at('joint.json').tables[AT]; if (!rows || rows.some(r => r[1] === null)) throw Error(`No room at ${AT} inches. First: python joint.py teeth ${AT}`);
  return l => { const u = ((l+OFF)%PITCH+PITCH)%PITCH/PITCH*rows.length, i = Math.floor(u)%rows.length, f = u-Math.floor(u), a = rows[i], b = rows[(i+1)%rows.length]; return [a[1]+(b[1]-a[1])*f,a[2]+(b[2]-a[2])*f]; };
}
/** Both machines in gear. number: on the first set of number wheels. row: '+' for adding, '-' for taking away */
function pair(number, start, row, N, see) {
  const between = room(), w = wheels(W,{start:[units(number,N),units(0,N),units(0,N),units(0,N)],step:.225}), look = () => w.pose().storeys.map(s => s.L), count = {pushes:0}; let L = look(), from = 1, to = 2;
  const joint = {
    lead(k,s) { const [low,high] = between(L[k]), t = s+RATIO*L[k]; return t < low ? low-RATIO*L[k] : t > high ? high-RATIO*L[k] : s; },
    back(list,stage) { if (stage === 'S led by L') return; for (const q of list) { let l = L[q.i], miss = 0; const past = () => { const [low,high] = between(l), t = q.s+RATIO*l; return miss = t < low ? low-t : t > high ? high-t : 0; };
      if (Math.abs(past()) < 1e-7) continue; if (!w.free()) throw Error(`${stage}: S would have to push L while L is held`); for (let i = 0; i < 40 && Math.abs(past()) > 1e-9; i++) l += miss/RATIO; count.pushes++; w.turn(q.i,l); L = look(); } joint.seen(stage,list); },
    seen(stage,list) { if (see) for (const q of list) see(stage,q.i,L[q.i],q.s); } };
  const c = carriage(C,{start:units(8172605934,10).concat(units(8172605934,10)).slice(0,N),record:false,joint}); run(c.clear(row)); if (start) run(c.enter(units(start,N)));                          // some old number stands on the carriage and is cleared first
  return {w,c,count,get from() { return from; },get to() { return to; },
    /** the first set gives, the second takes, and the carriage goes along if P is up */
    pass(how, add) { const before = look(), follow = function*() { for (const p of w.move(from,to,how)) { L = p.storeys.map(s => s.L); yield; } }; run(add ? row === '+' ? c.add(follow) : c.takeAway(follow) : c.idle(follow)); L = look(); [from,to] = [to,from]; return before; },
    end:() => ({reads:c.read(row),kept:text(w.read(from)),empty:text(w.read(to)),beside:c.diagnostics.lowerMax,...count})};                       // beside: how far P stood beside its gap at most when it rose. The slope under the teeth of D leads it in
}
export function times(a, b, N, {tell, see} = {}) {
  const places = String(b).length, m = pair(a*10**(places-1),0,'+',N,see); let passes = 0;
  [...String(b)].forEach((digit,j) => { const place = places-1-j, count = Math.max(+digit,place ? 1 : 0); for (let i = 0; i < count; i++) {                                                      // a nought takes one pass that only moves the number down
    const down = place && i === count-1; m.pass({up:down ? -1 : 0,through:'J'},+digit); passes++;
    tell?.(`pass ${passes}: set ${m.to} gives and set ${m.from} takes${down ? ', one place down' : ''}${+digit ? '' : ', P stays down'}. The sets read ${text(m.w.read(1))} and ${text(m.w.read(2))}, the carriage ${m.c.read('+')}`);
  } });
  return {...m.end(),passes};
}
export function less(start, number, count, N, {tell, see} = {}) {
  const m = pair(number,start,'-',N,see); for (let i = 1; i <= count; i++) { m.pass({up:0,through:'G'},true); tell?.(`pass ${i}: the sets read ${text(m.w.read(1))} and ${text(m.w.read(2))}, the carriage ${m.c.read('-')}`); } return {...m.end(),passes:count};
}

const [what,x,y,z,u,file] = argv;
if (what === 'shapes') { const {pieces} = await import(new URL(PLACE+'transfer-1837/pieces.mjs',HERE)), m = {...W,lifts:{...W.lifts,...cage.lifts}}; console.log(JSON.stringify({axes:m.axes,storey:m.storey,lifts:m.lifts,wedge:m.wedge,pieces:pieces(m,3).map(({i,axis,body,name,z,outline,holes}) => ({i,axis,body,name,z,outline,holes}))})); }
if (what === 'say') { const q = times(+x,+y,+(z||10),{tell:console.log}); console.log(`${x} x ${y} = ${x*y}. The carriage reads ${q.reads}, and the wheels still hold ${q.kept}. S pushed L back ${q.pushes} small steps`); }
if (what === 'less') { const q = less(+x,+y,+z,+(u||10),{tell:console.log}); console.log(`${x} - ${z} x ${y} = ${x-z*y}. The carriage reads ${q.reads}, and the wheels still hold ${q.kept}`); }
if (['many','lesses','noughts'].includes(what)) {
  let seed = +y, passes = 0, good = 0, beside = 0; const N = +(z||10), bad = [], begun = Date.now(), rnd = n => { seed = (seed*1103515245+12345)%2147483648; return Math.floor(seed/2147483648*n); }, last = v => text(units((v%10**N+10**N)%10**N,N));
  for (let i = 0; i < +x && Date.now()-begun < (process.env.FOR||45)*1000; i++) {
    let a, b, n = 0; if (what === 'noughts') { b = (1+rnd(9))*100+1+rnd(9); a = 1+rnd(10**(N-3)-1); } else if (what === 'many') { const long = 1+rnd(3); b = Number(Array.from({length:long},(_,k) => k ? rnd(10) : 1+rnd(9)).join('')); a = 1+rnd(10**(1+rnd(N+1-long))-1); } else { a = rnd(10**N); b = 1+rnd(10**(1+rnd(N))-1); n = 1+rnd(5); }
    try { const q = n ? less(a,b,n,N) : times(a,b,N), held = n ? b : a; passes += q.passes; beside = Math.max(beside,q.beside); q.reads === last(n ? a-n*b : a*b) && +q.kept === held && !+q.empty ? good++ : bad.push([a,b,n,q]); } catch(e) { bad.push([a,b,n,e.message]); }
  }
  console.log(JSON.stringify({what:{many:'multiplications',lesses:'taking away',noughts:'multiplications by x0y'}[what],inches:AT,off:OFF,storeys:N,seed:+y,of:good+bad.length,right:good,passes,beside:+beside.toFixed(3),wrong:bad.slice(0,3)}));
}
if (what === 'see') { let n = 0, s = 7; const rows = [], q = times(+x,+y,+z,{see(...r) { n++; s = (s*1103515245+12345)%2147483648; if (s/2147483648 < +u) rows.push(r); }}); fs.writeFileSync(file,JSON.stringify(rows)); console.log(`${n} positions, ${rows.length} written. The carriage reads ${q.reads}`); }
