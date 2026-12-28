// The site contains no test keys for the mechanism. Cross-check the browser
// against the independent Python runs, the worksheets and integer arithmetic.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {pathToFileURL,fileURLToPath} from 'node:url';
import {resolve} from 'node:path';

const root=process.argv[2] ? resolve(process.argv[2]) :
  fileURLToPath(new URL('../../../site/',import.meta.url));
const mod=name=>import(pathToFileURL(resolve(root,'js',name)));
const {dimensions:D,evidence}=await mod('lifter-data.js');
const {tool,bearingAt,fitting}=await mod('rockers.js');
const {divide,put,lift,readout,receiver,formatInput,setup}=await mod('lifters.js');
const read=file=>JSON.parse(fs.readFileSync(new URL(file,import.meta.url),'utf8'));
const records=read('bank.json'), print=read('cases.json');
const near=(x,y,t=1e-6)=>assert.ok(Math.abs(x-y)<t,x+' versus '+y);
const sep=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);

for(const [id,layout] of [['compact','compact'],['double','twice'],['separate','split']]){
  for(const [i,c] of print.july.entries()){
    const journal=records.july[id][i];
    const trial=divide(c.divisor,c.dividend,'july',layout);
    assert.ok(trial.exact);
    assert.equal(trial.rows.at(-1).q.toString(),journal.signed);
    assert.equal(trial.rows.at(-1).r,BigInt(journal.residual));
    assert.equal(trial.rows.filter(r=>r.first.length>1).length,journal.simultaneous);
    for(const [j,text] of c.rows.entries()){
      const [display,h,l,s]=text.split(' ');
      const row=trial.rows[j];
      assert.equal(row.display,display.slice(-c.divisor.length));
      assert.deepEqual(row.motion,[Number(h)||0,Number(l)||0]);
      assert.equal(row.trial,s);
    }
    const last=trial.rows.at(-1);
    const extra=readout(lift(put(trial.table,...last.next),last.r<0n?'C':'N',30,layout));
    assert.equal(extra===Math.abs(Number(c.beyond.split(' ').at(-1))),i!==2);
  }
  for(const c of records.december){
    for(const rule of ['july','nines']){
      const trial=divide(c.divisor,c.dividend,rule,layout);
      const ref=c[rule==='july'?'july':'toNines'];
      assert.equal(trial.exact,ref.correct);
      assert.equal(trial.quotient.toString(),ref.quotient);
      assert.equal(trial.remainder,BigInt(ref.residual));
      assert.deepEqual(trial.rows.map(x=>x.trial),ref.trials);
    }
  }
}

const article=evidence.sheets.dec;
const rerun=divide(article.d,article.v,'nines');
assert.deepEqual(rerun.rows.filter(r=>r.trial!==article.print[r.place-1]).map(r=>r.place),[22,23]);
const sept=divide(article.d,article.v,'july');
for(const t of records.september.turns){
  if(t.place){
    assert.equal(sept.rows[t.place-1].trial,t.trial);
    assert.deepEqual(sept.rows[t.place-1].first,t.first);
  }
}
const rig=put(sept.table,-2,-8);
const trial=(z,fault)=>lift(rig,'N',z,'split',fault);
const broken=records.deliberateFaults;
assert.deepEqual(trial(30).bank.map(p=>p.plate),broken.height);
assert.deepEqual(trial(30).drives,broken.after);
assert.deepEqual(trial(30,{k:5,pin:true}).drives,broken.noPin5);
assert.deepEqual(trial(30,{k:5,foot:'L'}).drives,broken.noFoot5);
assert.deepEqual(trial(30,{k:6,foot:'L'}).drives,broken.noFoot6);
assert.throws(()=>readout(trial(30,{k:5,pin:true})),/Two/);
assert.throws(()=>readout(trial(30,{k:6,phase:.1})),/end/);
assert.throws(()=>readout(trial(17.5,{k:5,lag:6})),/crossing/);
assert.throws(()=>readout(trial(28)),/overlap/);
assert.throws(()=>readout(trial(33)),/bottomed/);
assert.throws(()=>lift(put(sept.table,-1.5,-8),'N',30),/lock/);
const pin=records.construction.interruption;
near(receiver(25.5,26).miss,pin.gap);
near(receiver(0,pin.clear).miss,0,2e-6);
for(let z=0;z<=30;z+=.125){
  const shot=trial(z);
  assert.deepEqual(shot.blocked,[]);
  assert.deepEqual(shot.moving,z>18?[6]:[]);
  assert.deepEqual(shot.drives,z>=28.5?[6]:[]);
}

for(const [file,gain] of [['profiles',1],['twice',2]]){
  for(const [key,record] of Object.entries(records[file])){
    let max=0;
    for(let n=1;n<=record.tools;n++){
      const disk=tool(key,n,gain);
      for(let i=0;i<640;i++){
        const t=(i%64===0?i:i+.375)/64;
        const solve=bearingAt(disk,t);
        near(sep(solve.roller,solve.point),disk.radius);
        max=Math.max(max,solve.pressure);
      }
    }
    near(max,record.maxPressure,1e-5);
  }
}

assert.throws(()=>formatInput('Number','129'));
assert.throws(()=>formatInput('300','0'));
assert.throws(()=>formatInput('-10','5'));
assert.deepEqual(formatInput('0','129'),{d:'0129',v:'0000'});
assert.deepEqual(formatInput('007,021','010'),{d:'010',v:'07021'});
assert.ok(divide('0129','0000').exact);
for(const n of [10,11,56,95,99,100,129,234,345,4321,9987,99999]){
  let s=1n;
  for(let i=0;i<30;i++){
    s=(s*15485863n+7759n)%(10n**72n);
    const {d,v}=formatInput(String(s),String(n)), r=divide(d,v,'nines');
    assert.equal(r.quotient,s/BigInt(n));
    assert.equal(r.remainder,s%BigInt(n));
    assert.ok(r.exact);
  }
}

// Test all possible short-wire tables without using the Python partition.
const tables=new Map();
for(let d=1000;d<10000;d++){
  const tags=Array.from({length:9},(_,i)=>Math.floor((i+1)*d/1000));
  tables.set(tags.join(','), {tags, max:Math.floor((10*d-1)/1000)});
}
assert.equal(tables.size,252);
const tally=Array(10).fill(0);
for(const {tags,max} of tables.values()){
  const disks=tags.map(t=>fitting(t));
  for(let z=0;z<=max;z++) for(const side of ['N','C']){
    const x=side==='C'?99-z:z;
    if(side==='C' && x<10)continue;
    const frame=lift(put(disks,-Math.floor(x/10),-(x%10)),side,30);
    const k=readout(frame);
    const threshold=side==='N'?x:100-x;
    assert.equal(k,tags.filter(t=>t<=threshold).length);
    const band=v=>Math.floor((v-(side==='C'?1:0))/10);
    for(const [i,t] of tags.entries()){
      const step=band(threshold)-band(t);
      const hand=t>threshold || step>1?undefined:side+(step===1?'H':'L');
      assert.equal(frame.bank[i].route[0],hand);
    }
    tally[k]++;
  }
}
assert.deepEqual(tally,records.layouts.separate.drives);
console.log('Verified July, September, December, deliberate faults, 30,720 cam samples, 360 divisions and '+tally.reduce((a,b)=>a+b)+' bank settings.');
