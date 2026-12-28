// Can a number be added several times, although giving it wipes it off its wheels? A trial with the number wheels in their frame as they are (machines/transfer-1837/machine.mjs).
// One set of wheels gives and another one takes, then back again. At the first pass for each further digit of the multiplier the number also moves up by one place.
// A nought in the multiplier takes one pass that only moves the number up. A carriage would have to stand aside for it.
// In every pass the long wheels L turn by its digits, and L is what could drive a carriage. No carriage is joined here: this program adds up what L has turned, with ordinary sums.
// So the trial answers two questions only. Do the turns of L make the product? And does the number stand on the wheels at the end?
// node passes.mjs say 473 23        one multiplication, pass by pass
// node passes.mjs many 1200 1       1,200 random ones, from a seed
// node passes.mjs once 473 3        the same without a second set: the wheels that gave the number stand at nought after the first pass
import fs from 'node:fs';
import {build} from '../../machines/transfer-1837/machine.mjs';
const at = f => JSON.parse(fs.readFileSync(new URL('../../machines/transfer-1837/'+f,import.meta.url))), model = {...at('model.json'),cage:at('cage.json')};
const N = 5, DIGIT = 360/28*2;                                   // five storeys; two of the 28 teeth of L make one digit
const units = n => [...String(n).padStart(N,'0')].reverse().map(Number), text = d => [...d].reverse().join(''), [what='say',a=473,b=23] = process.argv.slice(2);

/** a times b. Gives back what L has told, how often a set has given, the largest distance of L from a whole digit, the ways L has turned, and what the first two sets read */
function times(a, b, tell) {
  const wheels = build(model,{start:[units(a),units(0),units(0),units(0)]}), long = () => wheels.pose().storeys.map(s => s.L); let from = 1, to = 2, sum = 0, passes = 0, off = 0; const ways = new Set();
  [...String(b)].reverse().forEach((digit,place) => { const aside = place > 0 && !+digit; for (let i = 0; i < +digit+aside; i++) {
    const up = +(place > 0 && i === 0), before = long(); for (const _ of wheels.move(from,to,{up})); const turned = long().map((v,k) => (v-before[k])/DIGIT);
    for (const v of turned) { off = Math.max(off,Math.abs(v-Math.round(v))); if (Math.round(v)) ways.add(Math.sign(v)); } if (!aside) sum += turned.reduce((q,v,k) => q+Math.abs(Math.round(v))*10**k,0); passes++;
    tell?.(`pass ${passes}: set ${from} gives and set ${to} takes${up ? ', one place up' : ''}. L has turned by ${text(turned.map(v => Math.abs(Math.round(v))))}, ${aside ? 'not counted' : `together ${sum}`}. The sets read ${[1,2].map(r => text(wheels.read(r))).join(' and ')}`); [from,to] = [to,from];
  } });
  return {sum,passes,off,ways:[...ways],read:{[from]:text(wheels.read(from)),[to]:text(wheels.read(to))},last:text(wheels.read(from))};
}
if (what === 'say') { const q = times(+a,+b,console.log); console.log(`${a} x ${b} = ${a*b}. L has told ${q.sum}. The number still stands on the wheels: ${q.last}`); }
if (what === 'once') {                                           // nobody takes the number: the arms bring the wheels to nought, and the next time there is nothing left to give
  const wheels = build(model,{start:[units(a),units(0),units(0),units(0)]}); let sum = 0;
  for (let i = 0; i < +b; i++) { const n = +text(wheels.read(1)); for (const _ of wheels.clear(1)); sum += n; console.log(`pass ${i+1}: the wheels had ${n} to give. Now they read ${text(wheels.read(1))}`); } console.log(`${a} x ${b} = ${a*b}, but only ${sum} could be given`);
}
if (what === 'many') {
  let seed = +b, bad = [], passes = 0, off = 0; const ways = new Set(), rnd = n => { seed = (seed*1103515245+12345)%2147483648; return Math.floor(seed/2147483648*n); }, start = Date.now(), out = {of:0,right:0};
  for (let i = 0; i < +a; i++) {
    const long = 1+rnd(3), y = Number(Array.from({length:long},(_,k) => k ? rnd(10) : 1+rnd(9)).join('')), x = 1+rnd(10**(N+1-long)-1);
    const q = times(x,y), kept = +q.last === x*10**(long-1); out.of++; passes += q.passes; off = Math.max(off,q.off); q.ways.forEach(w => ways.add(w)); if (q.sum === x*y && kept) out.right++; else bad.push([x,y,q]);
  }
  Object.assign(out,{passes,'largest distance of L from a whole digit':off,'ways that L turned':[...ways],wrong:bad.slice(0,5)}); fs.writeFileSync(new URL(`./passes.json`,import.meta.url),JSON.stringify(out,null,1)+'\n'); console.log(JSON.stringify(out),`${((Date.now()-start)/1000).toFixed(0)} s`);
}
