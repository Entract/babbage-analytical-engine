// Count signed tooth travel at each bearing. Arithmetic here is an observer.
// The unchanged contact model receives only a choice of two rows and a lift.
import assert from 'node:assert/strict';
import {framed,save,random} from './common.mjs';
import {build} from '../../../machines/transfer-1837/machine.mjs';

const m=framed(), unit=720/m.rows['L-broad'].count, rnd=random(2411837);
const places=(v,n)=>Array.from({length:n},(_,i)=>Math.trunc(v/10**i)%10);
const number=row=>row.reduceRight((s,d)=>10*s+d,0);
const itinerary=y=>{
  // Cut a strip of instructions first. A blank interior column requires
  // a lift with the output disconnected. No lift precedes the units.
  const strip=[];
  for(let col=0; y; ++col,y=Math.trunc(y/10)){
    const d=y%10;
    if(col) strip.push({lift:1,send:d!==0});
    for(let i=col?1:0;i<d;i++) strip.push({lift:0,send:true});
  }
  return strip;
};
function logbook(){
  return {runs:0,passes:0,poses:0,skips:0,capStrokes:0,backwardPasses:0,
          endSlip:0,sweepSlip:0,worstChange:0,worstBack:0,peggedSlip:0,stages:{},sentError:0,idle:0,worstIdle:0};
}
function perform({n,x,y,p,q,second=0,pegs=true,wedges=true,detail=false},stats){
  stats.runs++;
  const base=10**n, pitch=360/m.rows.lock.count;
  const start=[1,2,3,4].map(r=>places(r===p?x:r===q?second:r===1||r===3?8137264509:9090909090,n));
  const engine=build(m,{start,pegging:pegs,hold:wedges?'ours':'none'});
  const trace=[],path=itinerary(y);
  let reader=engine.pose(),given=p,received=q,product=0,uncut=0,need=x,firstError=null,angleError=0;
  const deficit=Array(n).fill(0);
  let registers=()=>[1,2,3,4].map(r=>number(engine.read(r)));
  const L=pose=>[...pose.storeys.map(t=>t.L),pose.cap];
  for(const [index,{lift,send}] of path.entries()){
    need*=lift?10:1;
    const expect=places(need,n+1);
    const startAngle=L(reader),travel=startAngle.map(()=>0),back=[...travel];
    const donor=registers()[given-1];
    let last=startAngle,sweep,after,closed,top=0;
    try{
      for(const frame of engine.move(given,received,{up:lift})){
        stats.poses++;
        const stage=frame.stage,current=L(frame);
        for(let i=0;i<current.length;i++){
          const delta=(last[i]-current[i])/unit;
          if(Math.abs(delta)>1e-10){
            const s=stats.stages[stage]??={positive:0,negative:0,maxStep:0};
            s[delta>0?'positive':'negative']++;
            s.maxStep=Math.max(s.maxStep,Math.abs(delta));
          }
          travel[i]+=delta;
          if(delta<0) back[i]-=delta;
        }
        if(stage==='sweep') sweep=travel.slice();
        if(stage==='close wedges') closed=travel.slice();
        if(stage==='insert pegs'&&sweep) after=travel.slice();
        last=current;
        reader=frame;
      }
    } catch(e) {
      if(!engine.pose().stage || !/at step/.test(e.message))throw e;
      return {pass:index+1,jam:e.message,firstError,partial:product,trace};
    }
    const exact=travel.map(Math.round);
    const read=number(exact.slice(0,n)),out=registers();
    top=exact[n];
    stats.passes++;
    if(top) stats.capStrokes++;
    if(!send)stats.skips++;
    if(back.some(v=>v>1e-8))stats.backwardPasses++;
    for(let i=0;i<=n;i++){
      const slip=Math.abs(travel[i]-exact[i]);
      stats.endSlip=Math.max(stats.endSlip,slip);
      stats.worstBack=Math.max(stats.worstBack,back[i]);
      stats.worstChange=Math.max(stats.worstChange,Math.abs(travel[i]-sweep[i]));
      stats.sweepSlip=Math.max(stats.sweepSlip,Math.abs(sweep[i]-exact[i]));
      if(after)stats.peggedSlip=Math.max(stats.peggedSlip,Math.abs(after[i]-exact[i]));
      if(send&&i<n){
        angleError=Math.max(angleError,slip);
        deficit[i]+=exact[i]-sweep[i];
      }
      if(Math.abs((startAngle[i]-last[i])/unit-travel[i])>1e-7)throw Error('integration');
    }
    if(send)product+=read;
    uncut+=read;
    for(let i=0;i<n;i++)for(let r=1;r<=4;r++){
      if(r===p||r===q)continue;
      const drift=Math.abs(reader.storeys[i].A[r-1]+pitch*start[r-1][i]);
      stats.worstIdle=Math.max(stats.worstIdle,drift);
      if(drift>1e-8){
        stats.idle++;
        stats.firstDrift??={n,x,y,p,q,index,r,i,drift};
        if(pegs&&wedges)assert.fail('Unselected wheel moved with both aids');
      }
    }
    if(!firstError&&(out[given-1]||out[received-1]!==need%base||read!==need%base||
       exact.some((v,i)=>v!==expect[i])||need>=base))
      firstError={pass:index+1,need,read,top,giver:out[given-1],receiver:out[received-1]};
    if(detail)trace.push({given,received,donor,lift,send,read,top,product,held:out[received-1],
                          sweep,closed,after,travel});
    const old=given;given=received;received=old;
  }
  stats.sentError=Math.max(stats.sentError,angleError);
  const last=registers();
  const peak=Math.max(...deficit);
  if(!stats.worstSum||peak>stats.worstSum.peak)stats.worstSum={peak,x,y,p,q,i:deficit.indexOf(peak)};
  if(peak>.5)stats.beyondHalf=(stats.beyondHalf||0)+1;
  return {product,uncut,target:x*y,holder:given,last:last[given-1],spare:last[received-1],
          firstError,angleError,trace};
}

const examples=[
  [5,473,23],[5,23,101],[5,19,2,1],[5,12345,10],[5,12345,11],[5,12345,100],
  [5,99999,9],[5,913,0],[10,0,9999],[10,1234567,9009],[10,9999999,9999]
];
const result={unit,examples:[],groups:[],damaged:[]};
for(const [n,x,y,second] of examples){
  const stats=logbook();
  const t=perform({n,x,y,p:1,q:2,second,detail:true},stats);
  result.examples.push({n,x,y,second:second??0,...t,stats});
  console.log(n,x,y,t.product,t.last,t.jam??'',t.uncut,t.firstError?.pass);
}
if(process.argv.includes('quick'))process.exit(0);
for(const n of [5,10]){
  const stats=logbook();let wider=0;
  const pairs={},zeros=[0,0,0,0];
  const control=[];
  for(let trial=0;trial<600;trial++){
    const p=1+trial%4,q=1+(p+Math.trunc(trial/4)%3)%4;
    const digits=1+Math.trunc(trial/12)%4;
    let y=10**(digits-1)+rnd(9*10**(digits-1));
    if(trial%41===0)y=0;
    else if(digits>1&&trial%3===0){const power=10**rnd(digits-1);y-=Math.trunc(y/power)%10*power;}
    const x=trial%37===0?0:rnd(10**(n-digits+1));
    places(y,4).forEach((v,i)=>{if(!v&&(i===0||10**i<=y||!y))zeros[i]++;});
    pairs[p+'>'+q]=(pairs[p+'>'+q]||0)+1;
    wider+=+(x*y>=10**n);
    const job={n,x,y,p,q};
    const t=perform(job,stats);
    if(t.jam||t.firstError||t.product!==x*y||t.spare||t.last!==x*10**(String(y).length-1)||t.angleError>1e-6)
      throw Error(JSON.stringify({job,t}));
    if(trial<120)control.push(job);
  }
  assert.deepEqual([...new Set(Object.values(pairs))],[50]);
  assert.equal(Object.keys(pairs).length,12);
  result.groups.push({n,wider,pairs,zeros,stats});
  console.log(n,JSON.stringify({wider,stats}));
  for(const [pegs,wedges] of [[false,true],[true,false],[false,false]]){
    const s=logbook(),d={n,pegs,wedges,s,wrong:0,ok:0,loose:0,breaks:{},samples:{}};
    for(const job of control){
      const t=perform({...job,pegs,wedges},s);
      let label='ok';
      if(t.jam){
        label=t.jam.split(' at step')[0];
        d.breaks[label]=(d.breaks[label]||0)+1;
      }else if(t.firstError||t.product!==job.x*job.y){d.wrong++;label='wrong';}
      else {d.ok++;if(t.angleError>1e-6){d.loose++;label='loose';}}
      if(label!=='ok')d.samples[label]??={job,t};
    }
    result.damaged.push(d);
    console.log(n,pegs,wedges,d.ok,d.wrong,d.loose,d.breaks);
  }
}
save('multiply.json',result);
