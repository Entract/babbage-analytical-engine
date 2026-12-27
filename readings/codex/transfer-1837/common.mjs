import fs from 'node:fs';
export const model=JSON.parse(fs.readFileSync(new URL('../../../machines/transfer-1837/model.json',import.meta.url)));
export function framed(){
  const cage=JSON.parse(fs.readFileSync(new URL('../../../machines/transfer-1837/cage.json',import.meta.url)));
  return {...model,cage};
}
export function save(file,results){
  fs.writeFileSync(new URL(file,import.meta.url),JSON.stringify(results,
    (_,v)=>typeof v==='number'?+v.toFixed(7):v,2)+'\n');
}
export function random(seed=183704){
  return n=>Math.floor((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32*n);
}
export const run=g=>{for(const p of g){}};
export function digits(x){return Array.from(String(x).padStart(5,'0'),Number).reverse();}
export function input(...args){return Array.from({length:4},(_,i)=>digits(args[i]||0));}
export const read=t=>[1,2,3,4].map(i=>Number(t.read(i).reverse().join('')));
