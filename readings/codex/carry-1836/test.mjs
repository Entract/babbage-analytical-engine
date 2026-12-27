// Arithmetic belongs only to this reader, never to the contact program.
import {model, round, save} from './common.mjs';
import {build} from '../../../machines/carry-1836/machine.mjs';
import assert from 'node:assert/strict';
const digits=(v,n)=>[...String(v).padStart(n,'0')].reverse().map(Number);
const cases=[[],[],[]];
for(let a=0;a<10;a++) for(let b=0;b<10;b++) {
  cases[0].push([10*a,10*b,3]);
  cases[1].push([10*a+9,10*b+1,3]);
  cases[2].push([100*a+99,100*b+1,4]);
}
let seed=18361027;
function draw(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed*1e6/2**32)}
const random=Array.from({length:500},()=>[draw(),draw(),6]);
const hard=[[0,0],[99999,1],[999999,1],[999999,999999],[1,999999],
 [1,99999],[90909,909091],[500000,500000],[990099,9901],[900909,99091],
 [989898,10101],[909091,90909],[888888,111112],[800008,199992],
 [500009,499991],[99999,900001],[666666,333333],[919191,181818],
 [555555,555555],[899999,9],[123456,876544],[999998,2],[9,9],[90,90]].map(a=>[...a,6]);
const chain=[1,999999,111111,...Array.from({length:197},draw)];
const groups={plain:cases[0],incoming:cases[1],through:cases[2],hard,random,chain};
function test(name,options) {
  const continuous=name==='chain', rows=groups[name];
  const result={total:rows.length,correct:0,jams:0,wrong:0,firstJam:null,firstWrong:null,
    maxOffset:0,maxLead:0,maxStep:0,returnAngle:0,returnHeight:0,entries:0,backdrives:0,steps:0};
  let m,current=99999;
  for(let i=0;i<rows.length;i++){
    const [a,b,n]=continuous?[current,rows[i],6]:rows[i];
    if(!m || !continuous) m=build(model,{first:digits(a,n),record:false,...options});
    try{
      for(const _ of m.add(digits(b,n))){}
    }catch(error){
      result.jams++;result.firstJam??={i,a,b,where:error.message};
      if(continuous)break;
      continue;
    }
    const answer=m.read();
    current=(a+b)%10**n;
    if(answer!==String(current).padStart(n,'0')){
      result.wrong++;result.firstWrong??={i,a,b,answer,current};
    }else result.correct++;
    const p=m.pose(),d=m.diagnostics;
    for(const s of p.storeys) {
      result.maxOffset=Math.max(result.maxOffset,Math.abs(s.D[0]-18*Math.round(s.D[0]/18)));
      for(const [k,[t,z]] of Object.entries(s)){
        if(!['D','S','P','pin0','pin1'].includes(k))
          result.returnAngle=Math.max(result.returnAngle,Math.abs(t));
        result.returnHeight=Math.max(result.returnHeight,Math.abs(z));
      }
    }
    for(const [t,z] of Object.values(p.shafts)){
      result.returnAngle=Math.max(result.returnAngle,Math.abs(t));
      result.returnHeight=Math.max(result.returnHeight,Math.abs(z));
    }
    result.maxLead=Math.max(result.maxLead,d.maxLead);
    result.maxStep=Math.max(result.maxStep,d.maxStep);
    for(const k of ['entries','backdrives','steps']) result[k]=continuous?d[k]:result[k]+d[k];
    if(continuous)result.final=answer;
    if((i+1)%100===0)console.log(name,i+1,result.correct,result.jams,result.wrong);
  }
  for(const k in result) if(typeof result[k]==='number') result[k]=round(result[k]);
  result.unreached=result.total-result.jams-result.wrong-result.correct;
  return result;
}
const names=process.argv.slice(2).filter(s=>!s.startsWith('--'));
const modes={working:{},rigid:{strict:true},square:{bevels:false}};
const suite={};
let ok=true;
for(const name of names.length?names:Object.keys(groups)){
  const group=suite[name]={};
  for(const [mode,opts] of Object.entries(modes)){
    if(process.argv.includes('--working') && mode!=='working')continue;
    const r=group[mode]=test(name,opts);
    console.log(name,mode,JSON.stringify(r));
    if(mode==='working' && (r.correct!==r.total || r.returnHeight>.01 || r.returnAngle>.1))ok=false;
  }
  if(process.argv.includes('--save'))save(name+'.json',group);
}
assert(ok,'Check failed cases above');
