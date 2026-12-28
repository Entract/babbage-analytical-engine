import {model} from '../../carriage-1836/common.mjs';
import {framed} from '../../transfer-1837/common.mjs';
import {work} from './head.mjs';
import {check,images,audit,paper,allowance} from './audit.mjs';
import assert from 'node:assert/strict';
import {readFileSync, writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

const args=process.argv.slice(2);
const option=k=>{
  const i=args.indexOf(k);
  if(i<0)return null;
  if(!args[i+1]||args[i+1].startsWith('--'))throw Error(k+' needs a folder');
  return args[i+1];
};
const photos=option('--photos');
if(photos)console.log(images(photos)+' dated views match');
const site=option('--site')??fileURLToPath(new URL('../../../../site/',import.meta.url));
const file=resolve(site,'js/turn-data.js');
const solve=(problem,extra={})=>work(model,framed(),problem,{...args.includes('--fine')?{step:.075,dz:.0025}:{},...extra});
const out=[];
for(const sheet of paper.sheets){
  const t=solve(sheet.problem);
  const a=audit(sheet,t);
  const {ref,date,record,labels,problem}=sheet;
  console.log(ref,a.quotient,a.remainder,a.n,a.times.total,a.estimates.map(e=>e.total),a.uncertain);
  out.push({ref,date,record,labels,problem,...t,...a});
}
const [one,two]=out;
const upFirst=solve(one.problem,{fault:'upFirst'});
assert.throws(()=>audit(paper.sheets[0],upFirst),/Written movement at turn 18/);
assert.deepEqual(check(one.problem,upFirst),{quotient:one.quotient,remainder:one.remainder});
assert.deepEqual(upFirst.stages,one.stages);
assert.deepEqual(one.estimates.map(x=>x.total),[720,705,710]);
assert.deepEqual(two.estimates.map(x=>x.total),[575,560,565]);
assert.equal(one.times.total,705);assert.equal(two.times.total,565);
assert.deepEqual(allowance(1,1,1).map(a=>a.total),[445,430,435]);
assert.deepEqual(allowance(1,1,0).map(a=>a.total),[425,410,415]);
assert.deepEqual([one.quotient,one.remainder,two.quotient,two.remainder],
  ['1898.029','0.009000','0.00008210','0.0006000000000000']);
const trial={...one.problem,...paper.sheets[0].alternate};
const other=solve(trial);
const match=check(trial,other);
assert.equal(match.quotient,'1902.377');
assert.equal(match.remainder,'0.001000');
assert.equal(other.stages.filter(s=>s.top>0).length,0);
const third={problem:trial,...other,...match};
const trim=(k,v)=>typeof v==='number'?+v.toFixed(7):v;
const content='// Computed by the two-row wheel trial. Counts and manuscript readings are kept separately.\nexport const sheets = '+
  JSON.stringify(out,trim,2)+';\nexport const other = '+JSON.stringify(third,trim,2)+';\n'+
  'export const rejected = '+JSON.stringify(upFirst.entry,trim,2)+';\n';
if(args.includes('--write')){
  if(args.includes('--fine'))throw Error('Use the ordinary angular increment for the record');
  writeFileSync(file,content);
}else assert.ok(readFileSync(file,'utf8').replaceAll('\r\n','\n')===content,'Different visitor record');
console.log('Both worksheets and the rival reading checked against the wheels.');
