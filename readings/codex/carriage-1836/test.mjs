// Digits and arithmetic are restricted to the test harness and the final reader.
import {model,save,round} from './common.mjs';
import {build} from '../../../machines/carriage-1836/machine.mjs';
import assert from 'node:assert/strict';
let seed=18361204;
const draw=()=>Math.floor((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32*1e6);
const digits=(v,n)=>[...String(v).padStart(n,'0')].reverse().map(Number);
const run=g=>{for(const _ of g){}};
const groups={zero:[],add:[],take:[],plain:[],borrow:[],through:[],chain:[]};
for(let i=0;i<50;i++){
  const start=draw();
  for(const row of ['+','-'])groups.zero.push([start,row]);
}
for(let i=0;i<500;i++) {
  groups.add.push([draw(),'+',draw(),draw()]);
  let a=draw(),b=draw();
  while(b===a)b=draw();
  if((i<250)!==(b>a))[a,b]=[b,a];
  groups.take.push([draw(),'-',a,b]);
}
for(let a=0;a<10;a++)for(let b=0;b<10;b++){
  groups.plain.push([draw()%1000,'-',10*a,10*b,3]);
  groups.borrow.push([draw()%1000,'-',10*a,10*b+1,3]);
  groups.through.push([draw()%10000,'-',100*a,100*b+1,4]);
}
const start=draw();
for(let i=0;i<200;i++)groups.chain.push([start,draw()<5e5?'+':'-',draw(),draw()]);
function test(name,options={}){
  const cases=groups[name], chain=name==='chain';
  const data={count:cases.length,correct:0,negative:0,adds:0,clearFailures:0,entryFailures:0,
    topErrors:0,warnings:0,jams:0,worstZero:0,worstStep:0,firstJam:null,firstWrong:null};
  let m;
  for(let i=0;i<cases.length;i++){
    const [initial,row,a,b,n=6]=cases[i];
    if(!chain||!m)m=build(model,{start:digits(initial,n),record:false,...options});
    try{
      run(m.clear(row));
      if(m.read()!=='0'.repeat(n))data.clearFailures++;
      for(const s of m.pose().storeys)
        data.worstZero=Math.max(data.worstZero,Math.abs(s.D[0]-18*Math.round(s.D[0]/18)));
      if(a===undefined){if(m.read()==='0'.repeat(n))data.correct++;continue}
      run(m.enter(digits(a,n)));
      if(m.read()!==String(a).padStart(n,'0'))data.entryFailures++;
      if(m.pose().storeys.some(s=>s.E[0]||s.N[0]))data.warnings++;
      run((row==='+'?m.add:m.takeAway)(digits(b,n)));
      const v=row==='+'?a+b:a-b, expected=String((v+10**n)%10**n).padStart(n,'0');
      if(v<0)data.negative++;
      if(row==='+')data.adds++;
      const top=(v<0 || v>=10**n)?.564:0;
      if(Math.abs(m.diagnostics.top-top)>1e-6)data.topErrors++;
      if(m.read()===expected)data.correct++;
      else data.firstWrong??={i,initial,row,a,b,expected,actual:m.read()};
      if(chain)data.final=m.read();
    }catch(error){
      data.jams++;
      data.firstJam??={i,initial,row,a,b,message:error.message};
      if(chain)break;
    }finally{
      data.worstStep=Math.max(data.worstStep,m.diagnostics.maxStep);
    }
    if((i+1)%50===0)console.log(name,i+1,data.correct,data.jams,data.firstJam?.message??'');
  }
  data.worstZero=round(data.worstZero);data.worstStep=round(data.worstStep);
  if(chain)data.strokes=m.diagnostics;
  return data;
}
const names=process.argv.slice(2).filter(s=>!s.startsWith('--'));
let ok=true;
for(const name of names.length?names:Object.keys(groups)){
  if(process.argv.includes('--controls')){
    const controls={drawn:test(name,{park:0}),square:test(name,{lowerBevel:false})};
    console.log(name,controls.drawn.correct,controls.drawn.jams,controls.square.correct,controls.square.jams);
    if(process.argv.includes('--save'))save(name+'-controls.json',controls);
    continue;
  }
  const r=test(name);
  console.log(name,JSON.stringify(r));
  if(process.argv.includes('--save'))save(name+'.json',r);
  if(r.count!==r.correct || r.clearFailures || r.entryFailures || r.topErrors || r.warnings)ok=false;
}
assert(ok,'see failed stages above');
