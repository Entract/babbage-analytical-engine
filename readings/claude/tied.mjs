// The first multiplication: the number wheels (machines/transfer-1837) and the carriage (carriage-1836) run together, both with their own shapes and by contact.
// What joined them isn't known. Here a rule stands in its place, and it is the only thing between the two: S of the carriage turns by -28/32 of what the long wheel L beside it turns,
// as if the 28 teeth of L drove the 32 teeth of S. The rule lets go before the carriage carries. There is no such pair of wheels in the program, no centre, no bearing, no way in and out of gear.
// The order: the multiplier is taken from its highest digit downwards. The number starts as many places up as the multiplier has further digits, and at the last pass for each digit it steps down one place.
// Then J always gives and G takes, L always turns the same way round, and S turns the way the carriage needs for adding. (With G giving, S would turn the other way: the carriage would take away.)
// A nought in the multiplier takes one pass that only moves the number down. The rule doesn't hold in that pass, and the carriage stands still.
// node tied.mjs way                     which way L turns, by who gives
// node tied.mjs say 473 23 [storeys]    one multiplication, pass by pass
// node tied.mjs many 400 11 [storeys]   random ones from a seed, for at most 50 seconds
// node tied.mjs loose [storeys] [2,4,6]  how many degrees of S may get lost in every pass
import fs from 'node:fs';
const HERE = import.meta.url, at = f => JSON.parse(fs.readFileSync(new URL(f,HERE)));
const W = {...at('../../machines/transfer-1837/model.json'),cage:at('../../machines/transfer-1837/cage.json')}, C = at('model.json');

/** One of the two machines with small additions to its program, made in memory. The file stays as it is, and if it has changed so that an addition no longer fits, this stops. */
async function machine(address, additions) {
  const home = new URL(address,HERE); let s = fs.readFileSync(home,'utf8').replace(/\r\n/g,'\n').replace(/from '(\.\/[^']+)'/g,(_,f) => `from '${new URL(f,home)}'`);
  for (const [a,b] of additions) { if (s.split(a).length !== 2) throw Error(`${address} has changed: ${a}`); s = s.replace(a,() => b); }
  return (await import('data:text/javascript;base64,'+Buffer.from(s).toString('base64'))).build;
}
const wheels = await machine('../../machines/transfer-1837/machine.mjs',[              // when a number goes straight across, J may give and G take: both can be set to any of the four wheels
  ['function* cycle(from,to,up){',"function* cycle(from,to,up,through='G'){"], ['const j=up<0?from:to,g=up<0?to:from;',"const j=up<0||!up&&through==='J'?from:to,g=j===from?to:from;"],
  ['move:(a,b,{up=0}={})=>cycle(a,b,up)',"move:(a,b,{up=0,through='G'}={})=>cycle(a,b,up,through)"]]);
const carriage = await machine('../../machines/carriage-1836/machine.mjs',[            // S may follow something outside instead of a list of digits
  ['digits(input,wheels.length);\n    const first',"if(typeof input!=='function') digits(input,wheels.length);\n    const first"],
  ['const divisions=144;\n    yield* stroke(',"const divisions=144;\n    if(typeof input==='function'){ for(const away of input()) yield* stroke('S follows L',1,()=>each(q=>drive(q,q.start+away[q.i]))); }\n    else yield* stroke("]]);

const DIGIT = 360/14, RATIO = -28/32, units = (n,N) => [...String(n).padStart(N,'0')].reverse().map(Number), text = d => [...d].reverse().join(''), run = g => { for (const _ of g); };
const long = w => w.pose().storeys.map(s => s.L);

/** a times b on N storeys. loose: so many degrees of S get lost in every pass before it follows */
export function times(a, b, N, {tell, loose = 0} = {}) {
  const places = String(b).length, w = wheels(W,{start:[units(a*10**(places-1),N),units(0,N),units(0,N),units(0,N)],step:.225}), c = carriage(C,{start:units(8172605934,10).concat(units(8172605934,10)).slice(0,N),record:false});
  let from = 1, to = 2, passes = 0; run(c.clear('+'));                                                       // the carriage starts with some old number on it
  [...String(b)].forEach((digit,j) => { const place = places-1-j, count = Math.max(+digit,place ? 1 : 0); for (let i = 0; i < count; i++) {
    const how = {up:place && i === count-1 ? -1 : 0,through:'J'}, L = long(w);
    const follow = function*() { let old = L.map(() => 0); for (const p of w.move(from,to,how)) {
      const now = p.storeys.map((s,k) => { const v = RATIO*(s.L-L[k]); return Math.sign(v)*Math.max(0,Math.abs(v)-loose); }), parts = Math.ceil(Math.max(...now.map((v,k) => Math.abs(v-old[k])))/.2);
      for (let n = 1; n <= parts; n++) yield now.map((v,k) => n === parts ? v : old[k]+(v-old[k])*n/parts); old = now; } };
    run(+digit ? c.add(follow) : w.move(from,to,how)); passes++;
    tell?.(`pass ${passes}: set ${from} gives and set ${to} takes${how.up ? ', one place down' : ''}. L has turned by ${text(long(w).map((v,k) => Math.round((v-L[k])/DIGIT)))}${+digit ? '' : ', and nothing follows'}. The sets read ${text(w.read(1))} and ${text(w.read(2))}, the carriage ${c.read()}`);
    [from,to] = [to,from];
  } });
  return {sum:c.read(),kept:text(w.read(from)),empty:text(w.read(to)),passes};
}
const right = (a,b,N,q) => q.sum === text(units(a*b%10**N,N)) && +q.kept === a && !+q.empty;

const [what,x,y,z] = process.argv.slice(2);
if (what === 'way') for (const [name,how] of [['straight across, G gives',{}],['straight across, J gives',{through:'J'}],['one place up, G gives',{up:1}],['one place down, J gives',{up:-1}]]) {
  const w = wheels(W,{start:[units(473,5),units(0,5),units(0,5),units(0,5)]}), L = long(w); run(w.move(1,2,how));
  console.log(`${name.padEnd(25)} L turns by ${long(w).map((v,k) => Math.round((v-L[k])/DIGIT)).reverse().join(' ')}, the number arrives as ${text(w.read(2))}`);
}
if (what === 'say') { const q = times(+x,+y,+(z||10),{tell:console.log}); console.log(`${x} x ${y} = ${x*y}. The carriage reads ${q.sum}, and the wheels still hold ${q.kept}`); }
if (what === 'many') {
  let seed = +y, passes = 0, good = 0; const N = +(z||10), bad = [], begun = Date.now(), rnd = n => { seed = (seed*1103515245+12345)%2147483648; return Math.floor(seed/2147483648*n); };
  for (let i = 0; i < +x && Date.now()-begun < 50000; i++) {
    const long = 1+rnd(3), b = Number(Array.from({length:long},(_,k) => k ? rnd(10) : 1+rnd(9)).join('')), a = 1+rnd(10**(1+rnd(N+1-long))-1);
    try { const q = times(a,b,N); passes += q.passes; right(a,b,N,q) ? good++ : bad.push([a,b,q]); } catch(e) { bad.push([a,b,e.message]); }
  }
  console.log(JSON.stringify({storeys:N,seed:+y,of:good+bad.length,right:good,passes,wrong:bad.slice(0,5)}));
}
if (what === 'loose') for (const loose of (y||'0,2,4,6,8,10').split(',').map(Number)) { const N = +(x||6), out = [[473,23],[999,99],[1905,47]].map(([a,b]) => { try { const q = times(a,b,N,{loose}); return right(a,b,N,q) ? 'right' : q.sum; } catch(e) { return e.message.slice(0,60); } }); console.log(`${loose} of 22.5 degrees lost in every pass: ${out.join(', ')}`); }
