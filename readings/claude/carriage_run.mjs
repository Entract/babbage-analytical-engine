// Runs Codex's whole carriage (machines/carriage-1836/machine.mjs) for my own checks: to nought, the first number in, the second one added or taken away.
// The wheels start at a number that has nothing to do with the sum. No switch of the program is used: what is changed is changed in the shapes that it gets.
// node carriage_run.mjs read MODEL.json "099999+1,100000-1"     what the wheels read at each stage
// node carriage_run.mjs pairs - K N                             all pairs of two-digit numbers in three storeys, part K of N, one machine for all of them: nothing is set back by hand
// node carriage_run.mjs long - K N                              forty storeys, as many as in his plan of 1840
// node carriage_run.mjs stream "100000-1"                       every position at full precision, one per line, with the opening of the two springs
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import {build,springTips} from '../../machines/carriage-1836/machine.mjs';
const here = fileURLToPath(new URL('.',import.meta.url)), [what,a,b,c] = process.argv.slice(2);
const load = f => JSON.parse(fs.readFileSync(f)), own = () => load(here+'model.json');
const units = (t,n) => [...String(t).padStart(n,'0')].reverse().map(Number), run = g => { for (const _ of g); };
const START = [4,1,8,3,6,0,9,2,7,5], some = n => Array.from({length:n},(_,i) => START[(i*3+n)%10]);
const parts = s => { const [,x,op,y] = s.match(/^(\d+)([+-])(\d+)$/); return {x,op,y,n:x.length}; };
const text = (v,n) => String(((v%10n**BigInt(n))+10n**BigInt(n))%10n**BigInt(n)).padStart(n,'0'), sum = (x,op,y,n) => text(op === '+' ? BigInt(x)+BigInt(y) : BigInt(x)-BigInt(y),n);
if (what === 'read') {
  const model = load(a), out = {};
  for (const s of b.split(',')) { const {x,op,y,n} = parts(s), r = {}; try { const m = build(model,{start:some(n),record:false}); run(m.clear(op)); r.nought = m.read(); run(m.enter(units(x,n))); r.first = m.read(); run((op === '+' ? m.add : m.takeAway)(units(y,n))); r.read = m.read(); } catch (e) { r.stop = e.message; } out[s] = r; }
  console.log(JSON.stringify(out));
}
if (what === 'stream') {
  const {x,op,y,n} = parts(a), m = build(own(),{start:some(n)}), model = own(), seen = new Map(), leaves = e => { if (!seen.has(e)) seen.set(e,springTips(model,e).map(t => t.angle)); return seen.get(e); };
  for (const g of [m.clear(op),m.enter(units(x,n)),(op === '+' ? m.add : m.takeAway)(units(y,n))]) for (const p of g) console.log(JSON.stringify({...p,leaves:p.storeys.map(s => leaves(s.E[0]))}));
  console.error(m.read());
}
function chain(n, sums, op) {
  const model = own(); let right = 0, m; const wrong = [], t = Date.now();
  for (const [x,y] of sums) {
    m ??= build(model,{start:some(n),record:false});
    try { run(m.clear(op)); const z = m.read(); run(m.enter(units(x,n))); const f = m.read(); run((op === '+' ? m.add : m.takeAway)(units(y,n))); const r = m.read(); if (z === '0'.repeat(n) && f === text(BigInt(x),n) && r === sum(x,op,y,n)) right++; else wrong.push([x,y,z,f,r]); }
    catch (e) { wrong.push([x,y,e.message]); m = null; }
  }
  console.log(JSON.stringify({storeys:n,op,sums:sums.length,right,wrong:wrong.length,first:wrong.slice(0,3),seconds:Math.round((Date.now()-t)/1000)}));
}
if (what === 'pairs') chain(3,Array.from({length:10000},(_,i) => [Math.floor(i/100),i%100]).filter((_,i) => i%+c === +b),a);
if (what === 'long') {
  let s = 1840n; const next = () => { s = (s*6364136223846793005n+1442695040888963407n)%(1n<<64n); return s>>32n; }, digits = (d,p) => Array.from({length:40},() => Number(next()%100n) < p ? d : Number(next()%10n)).join('');
  const sums = a === '-' ? [['1'+'0'.repeat(39),'1'],['0'.repeat(40),'1'],['0'.repeat(40),'9'.repeat(40)],['5'.repeat(40),'5'.repeat(40)]] : [['9'.repeat(40),'1'],['9'.repeat(40),'9'.repeat(40)],['0'.repeat(40),'0'],['5'.repeat(40),'4'.repeat(39)+'5']];
  for (let i = 0; i < 28; i++) sums.push([digits(a === '-' ? 0 : 9,i%2 ? 55 : 0),digits(a === '-' ? 0 : 0,i%4 > 1 ? 60 : 0)]);
  // the longest chains there are: sums that make nine, differences that make nought, in every place above the units
  for (let i = 0; i < 8; i++) { const x = digits(0,0), y = a === '-' ? BigInt(x)+1n : 10n**40n-BigInt(x); sums.push([x,(y%10n**40n).toString()]); }
  chain(40,sums.filter((_,i) => i%+c === +b),a);
}
