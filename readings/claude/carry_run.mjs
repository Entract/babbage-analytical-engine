// Runs Codex's machine (machines/carry-1836/machine.mjs) for my own checks. No switch of the program is used here:
// what is changed is changed in the shapes that it gets.
// node carry_run.mjs read MODEL.json "099999+1,088888+1"        what the wheels read afterwards, and how high everything rose
// node carry_run.mjs pairs K N                                   all pairs of two-digit numbers, part K of N
// node carry_run.mjs long                                        thirty storeys, as many digits as on Babbage's plates
// node carry_run.mjs stream "099999+1"                           every position at full precision, one per line
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import {build} from '../../machines/carry-1836/machine.mjs';
const here = fileURLToPath(new URL('.',import.meta.url)), [what,a,b] = process.argv.slice(2);
const load = f => JSON.parse(fs.readFileSync(f)), own = () => load(here+'model.json');
const units = t => [...t].reverse().map(Number);                       // units first
function add(model, first, ...others) {
  const n = first.length, m = build(model,{first:units(first)}); let W = [], M = [], last;
  for (const o of others) {
    W = Array(n).fill(0); M = Array(n).fill(0);
    for (last of m.add(units(o.padStart(n,'0')))) last.storeys.forEach((s,i) => { W[i] = Math.max(W[i],s.W[1]); if (last.stage === 'G turns') M[i] = s.M[1]; });
  }
  const f = v => v.map(x => +x.toFixed(3)); return {read:m.read(),pins:f(W),sectors:f(M),down:f(last.storeys.map(s => s.M[1]))};
}
if (what === 'read') {
  const model = load(a), out = {};
  for (const sum of b.split(',')) { try { out[sum] = add(model,...sum.split('+')); } catch (e) { out[sum] = {stop:e.message}; } }
  console.log(JSON.stringify(out));
}
if (what === 'stream') { const [f,...o] = a.split('+'), m = build(own(),{first:units(f)}); for (const x of o) for (const p of m.add(units(x.padStart(f.length,'0')))) console.log(JSON.stringify(p)); console.error(m.read()); }
if (what === 'pairs') {
  const model = own(); let right = 0; const wrong = [];
  for (let i = +a; i < 10000; i += +b) {
    const x = Math.floor(i/100), y = i%100, m = build(model,{first:units(String(x).padStart(3,'0')),record:false});
    try { for (const _ of m.add(units(String(y).padStart(3,'0')))); const r = m.read(); if (+r === x+y) right++; else wrong.push([x,y,r]); } catch (e) { wrong.push([x,y,e.message]); }
  }
  console.log(JSON.stringify({right,wrong:wrong.length,first:wrong.slice(0,5)}));
}
if (what === 'long') {
  const model = own(), N = 31; let s = 2026122700n; const next = () => { s = (s*6364136223846793005n+1442695040888963407n)%(1n<<64n); return s>>32n; };
  const digits = nine => Array.from({length:30},() => Number(next()%100n) < nine ? 9 : Number(next()%10n)).join('');
  const sums = [['9'.repeat(30),'1'],['9'.repeat(30),'9'.repeat(30)],['0'.repeat(30),'0'],['5'.repeat(30),'5'.repeat(30)],...Array.from({length:36},(_,i) => [digits(i%3 ? 0 : 55),digits(i%3 === 1 ? 40 : 0)])];
  // sums of two digits that make nine everywhere: the longest chains there are
  for (let i = 0; i < 12; i++) { const x = digits(0); sums.push([x,(10n**30n-BigInt(x)).toString()]); }
  let right = 0, longest = 0; const wrong = [], t = Date.now();
  for (const [x,y] of sums) {
    const m = build(model,{first:units(x.padStart(N,'0')),record:false});
    try { for (const _ of m.add(units(y.padStart(N,'0')))); const r = m.read(); if (BigInt(r) === BigInt(x)+BigInt(y)) right++; else wrong.push([x,y,r]); } catch (e) { wrong.push([x,y,e.message]); }
  }
  console.log(JSON.stringify({storeys:N,sums:sums.length,right,wrong:wrong.length,first:wrong.slice(0,3),seconds:(Date.now()-t)/1000}));
}
