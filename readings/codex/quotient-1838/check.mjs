import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';

export function verify(filename,data,places=6){
  const path=new URL(filename,import.meta.url);
  const reduce=(k,v)=>{
    if(typeof v!=='number')return v;
    assert.ok(Number.isFinite(v),'Unbounded quantity '+k);
    return +v.toFixed(places);
  };
  const expected=JSON.stringify(data,reduce,2)+'\n';
  if(process.argv.includes('--write'))writeFileSync(path,expected);
  else assert.deepEqual(JSON.parse(readFileSync(path)),JSON.parse(expected),filename+' changed');
}
