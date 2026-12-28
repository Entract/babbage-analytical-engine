import {model as t} from '../carriage-1836/common.mjs';
import {framed,random} from '../transfer-1837/common.mjs';
import {build} from '../../../machines/multiply-1837/machine.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const w=framed();
function save(file,r){
  fs.writeFileSync(new URL(file,import.meta.url),JSON.stringify(r,(_,v)=>typeof v==='number'?+v.toFixed(8):v,2)+'\n');
}
import {execFileSync} from 'node:child_process';
import {input,model} from '../transfer-1837/common.mjs';
import {createHash} from 'node:crypto';
const history=process.argv.includes('--before');
const before='eac917f3fc364141b8eb7fdb672023d303cf6cc8';
const report={before,trajectories:[],saved:[]};
async function versions(folder){
  const base=new URL('../../../machines/'+folder+'/machine.mjs',import.meta.url);
  if(!history)return [null,await import(base)];
  const path=['artifacts','analytical-engine',folder,'machine.mjs'].join('/');
  const old=execFileSync('git',['show',before+':'+path],{encoding:'utf8'}).replace(
    /from '(\.\/[^']+)'/g,(_,p)=>"from '"+new URL(p,base)+"'");
  return [await import('data:text/javascript;base64,'+Buffer.from(old).toString('base64')),await import(base)];
}
function compare(modules,name,source,options,actions){
  const [a,b]=modules.map(m=>m?.build(source,options));
  const digest=createHash('sha256');
  let n=0,error='';
  for(const [key,...args] of actions){
    const x=a?.[key](...args),y=b[key](...args);
    function tick(g){try{return g.next();}catch(e){return {error:e.message};}}
    for(;;){
      const q=tick(y);
      if(a)assert.deepEqual(tick(x),q);
      digest.update(JSON.stringify(q,(_,v)=>Object.is(v,-0)?'-0':v)+'\n');
      if(q.done||q.error){error=q.error||'';break;}
      n++;
    }
    if(a){
      assert.deepEqual(a.diagnostics,b.diagnostics);
      assert.deepEqual(a.pose(),b.pose());
    }
    if(error)break;
  }
  report.trajectories.push({name,n,error,sha256:digest.digest('hex')});
}
const car=await versions('carriage-1836'),transfer=await versions('transfer-1837');
for(const row of ['+','-']){
  const run=[['clear',row],['enter',row==='+'?[9,9,9,9,0]:[0,0,0,0,1]],
    [row==='+'?'add':'takeAway',[1,0,0,0,0]],['giveOff',row]];
  for(const extra of [{},{lowerBevel:false},{damage:{remove:'wire',level:2}}])
    compare(car,row+JSON.stringify(extra),t,{start:[6,2,7,1,8],...extra},run);
}
for(const source of [model,w]){
  for(const opts of [{},{pegging:false},{damage:{half:true}},{damage:{tooth:0}}]){
    compare(transfer,(source===w?'frame':'open')+JSON.stringify(opts),source,
      {start:input(4730,0,23914),...opts},
      [['move',1,2],['move',2,1,{up:-1}],['move',1,4,{up:1}],['clear',3]]);
  }
}
// Run the original batches without writing over their accepted records.
// Redirect only the import locations and the report writer.
const script=new URL('../transfer-1837/test.mjs',import.meta.url);
const body=fs.readFileSync(script,'utf8').replace(/from '(\.[^']+)'/g,(_,s)=>"from '"+new URL(s,script)+"'")
  .replace(/import\('(\.[^']+)'\)/g,(_,s)=>"import('"+new URL(s,script)+"')")
  .replaceAll('  save(','  globalThis.verifySaved(');
globalThis.verifySaved=(file,data)=>{
  const prior=JSON.parse(fs.readFileSync(new URL(file,script)));
  assert.deepEqual(JSON.parse(JSON.stringify(data,(_,v)=>typeof v==='number'?+v.toFixed(7):v)),prior);
  report.saved.push(file);
};
for(const opt of [[],['framed']]){
  process.argv.splice(2,Infinity,'chain','batch','page',...opt);
  try{
    await import('data:text/javascript;base64,'+Buffer.from(body).toString('base64')+'#'+opt.length);
  }catch(err){throw Error(err.message.slice(0,600));}
}
console.log(report.trajectories.reduce((s,v)=>s+v.n,0),'matching poses',report.saved);
if(history)save('legacy.json',report);
else assert.deepEqual(report,JSON.parse(fs.readFileSync(new URL('legacy.json',import.meta.url))));
