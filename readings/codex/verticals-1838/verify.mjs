import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {join} from 'node:path';
import {direct,pair} from './directive.mjs';
import {predict} from './predict.mjs';

const loc=s=>new URL(s,import.meta.url);
const table=s=>JSON.parse(readFileSync(loc(s),'utf8'));
const labels=table('marks.json').sections;
const source=table('locators.json').views;
const paper=table('../selector/notation-75/paper.json').sheets;
for(const [id,v] of Object.entries(source)){
  for(const [x,y,w,h] of v.areas)
    assert.ok(x>=0&&y>=0&&w>0&&h>0&&x+w<=v.size[0]&&y+h<=v.size[1],id);
  if(process.argv.includes('--photos')){
    const photos=process.argv[process.argv.indexOf('--photos')+1];
    const data=readFileSync(join(photos,id+'.jpg'));
    assert.equal(createHash('sha256').update(data).digest('hex'),v.sha256,id);
  }
}
if(process.argv.includes('--photos'))console.log(Object.keys(source).length,'local photographs matched.');

function compare(sheet,mark,index){
  const first=index===0;
  // Make both predictions before looking at a single observation.
  const cards=predict(sheet.problem),example=first?predict(sheet.problem,{opening:'first'}):cards;
  const {log,states,quotient,remainder}=example;
  assert.equal(example.reason,'home');
  assert.equal(String(BigInt(quotient)),String(BigInt(sheet.rows.at(-1)[9])));
  const {R,P}=sheet.problem,d=BigInt(example.input.d);
  const a=BigInt(R.replace('.',''))*10n**d,b=BigInt(P.replace('.',''));
  assert.equal(BigInt(quotient),a/b);
  assert.equal(BigInt(remainder[0]),(a%b)*BigInt(remainder[1]));
  const at=t=>log.find(e=>e.turn===Number(t));
  const balance=t=>states.find(e=>e.turn===Number(t));
  const uncertain=[],mismatches=[];
  const transcript=(s,turn)=>{
    for(const word of s.split(' ')){
      if(turn===mark.cancelled)++turn;
      const t=turn++;
      const weak=word.endsWith('~'),reading=word.replace('~','');
      const from=at(t)?.from??(t===log.at(-1).turn+1?'0':undefined);
      if(weak)uncertain.push(t);
      if(reading!==from){
        assert.ok(weak,'Unambiguous vertical disagrees at '+t);
        mismatches.push({turn:t,reading,prediction:from});
      }
    }
  };
  transcript(mark.incoming,mark.from);transcript(mark.exit,mark.cancelled-1);
  assert.equal(at(mark.cancelled),undefined);
  assert.deepEqual(mismatches,first?[{turn:21,reading:"'''v",prediction:"''v"}]:[]);
  for(const [t,n] of Object.entries({...mark.before,...mark.alignCount}))
    if(n!=null)assert.equal(at(t).c1,n,t);
  for(const [t,n] of Object.entries(mark.powers))assert.equal(balance(t).power,n,t);
  const joins=log.filter(t=>t.via).map(t=>[t.turn,t.from,...t.via,t.to]);
  const readJoins=mark.joins.map(([n,a,b,c])=>[n,a,b,c.replace('~','')]);
  // One uncertain prefix in the joined group is the same one as at 21.
  for(const delta of mismatches){
    const row=readJoins.find(j=>j[0]===delta.turn-1);
    assert.equal(row[3],delta.reading);row[3]=delta.prediction;
  }
  assert.deepEqual(joins,readJoins);
  const wanted=sheet.rows;
  const picked=log.filter(e=>e.op==='subtract');
  assert.equal(picked.length,wanted.length);
  assert.deepEqual(log.filter(x=>x.op==='correct').map(x=>x.turn),wanted.flatMap(a=>a[6]?[a[6]]:[]));
  const dials=[];
  for(const [i,t] of picked.entries()){
    const [turn,,,,k,,extra,,entered,q,end]=wanted[i];
    assert.equal(t.turn,turn);assert.equal(t.wire,extra!==null);
    assert.equal(balance(turn).held,k);assert.equal(t.c2,end);
    assert.equal(at(entered).op,'enter');assert.equal(balance(entered).quote,String(BigInt(q)));
    if(balance(turn).pair!==Number(wanted[i][3]))dials.push(turn-1);
  }
  assert.deepEqual(dials,first?[29]:[]);
  for(const [key,n] of [['twenty',20],['fifteen',15]])
    assert.deepEqual(log.filter(x=>x.span===n).map(x=>x.turn),
      [sheet.setup,sheet.cycles,sheet.close].flatMap(x=>x[key]));
  const total=a=>a.reduce((s,t)=>s+t.span,0);
  assert.equal(total(cards.log),first?710:565);
  assert.equal(total(log),first?705:565);
  assert.deepEqual(log.filter(x=>x.circled).map(x=>x.circled),first?["''s"]:[]);
  return {sheet:index+1,input:example.input,uncertain,mismatches,dials,joins,
    cycles:log.length,units:total(log),cardUnits:total(cards.log),
    columns:['turn','vertical','action','next','counter1','counter2','runUpR','powerOfR','quotient'],
    rows:log.map((t,i)=>[t.turn,t.from,t.op,t.to,t.c1??null,t.c2??null,t.wire??null,
      t.op==='align'||t.op==='raise'?states[i].power:null,t.op==='enter'?states[i].quote:null])};
}
const record=paper.map((s,i)=>compare(s,labels[i],i));
for(const [i,mark] of labels.entries()){
  const copy=structuredClone(mark);copy.powers[18]*=-1;
  assert.throws(()=>compare(paper[i],copy,i),assert.AssertionError);
  const wrong=structuredClone(mark);wrong.incoming=wrong.incoming.replace(' 3 ',' 1 ');
  assert.throws(()=>compare(paper[i],wrong,i),assert.AssertionError);
}

let wires=0;
for(let a=0;a<100;++a)for(let b=-99;b<100;++b){
  const counter=pair(a);
  assert.equal(counter.move(b),a+b>=100||a+b<0);
  assert.equal(counter.value(),(a+b+100)%100);wires++;
}
const types=new Set();
let strings=0,strokes=0;
for(let s=-9;s<=9;s++)for(let q=1;q<=10;q++){
  const p=13+s,d=q+s;
  if(d<0)continue;
  for(let mask=0;mask<2**q;mask++){
    let i=0;
    const run=direct({p,r:12,d,high:!!(mask&1)},t=>t.op==='subtract'&&!!(mask&(1<<i++)),{initialExit:'shared'});
    assert.equal(run.reason,'home');strings++;
    const count=x=>run.log.filter(t=>t.op===x);
    assert.deepEqual(count('align').map(t=>t.shift),Array(Math.abs(s)).fill(Math.sign(s)));
    assert.equal(count('raise').length,1);assert.equal(i,q);
    assert.deepEqual(count('enter').map(t=>t.shift),Array(q-1).fill(1).concat(0));
    assert.deepEqual(run.log.map(t=>t.to).slice(0,-1),run.log.slice(1).map(t=>t.from));
    const real=run.log.filter(t=>['correct','subtract','enter'].includes(t.op));
    let j=0;
    for(let k=0;k<q;k++){
      const side=(k+Math.abs(s))%2;
      const tooMany=!!(mask&(1<<k)),last=k+1===q,item=real[j++];
      assert.equal(item.at,side?1:2);
      assert.equal(item.from,(k?'':"'")+(side?'4':'2'));
      assert.equal(item.done,last);assert.equal(item.wire,tooMany);
      assert.equal(item.c2,(101-q+k)%100);
      if(tooMany)assert.equal(real[j++].op,'correct');
      assert.equal(real[j].op,'enter');
      const signal=last?(side?"'w":'w'):(side?'1':'3');
      assert.equal(real[j++].from,signal);
      types.add([side,last,tooMany].join());strokes++;
    }
    assert.equal(j,real.length);
  }
}
assert.equal(types.size,8);
const trial=(p,r,d,options)=>direct({p,r,d},()=>false,options);
assert.equal(trial(0,3,1).reason,'zero divisor');
assert.equal(trial(1,0,1).reason,'zero dividend');
assert.equal(trial(4,1,1).reason,'no places');
assert.equal(trial(3,1,1).reason,'zero places (boundary)');
for(let i=0;i<3;i++)assert.equal(trial(5+i,5,3,{approximate:true}).reason,'approximation handed off');
assert.equal(trial(3,3,0).reason,'first exit not shown');
assert.equal(trial(1,99,0).reason,'home');
assert.throws(()=>trial(1,99,1),RangeError);
assert.throws(()=>trial(4,5,100),RangeError);
assert.throws(()=>direct({p:2,r:3,d:4},()=>1),TypeError);

const findings={wires,strings,strokes,variants:types.size,record};
if(process.argv.includes('--write'))writeFileSync(loc('routes.json'),JSON.stringify(findings,null,2)
  .replace(/\[\n\s+(\d+,\n(?:\s+(?:false|true|null|\d+|"[^"]*"),?\n){8})\s+\]/g,
     (m,row)=>'['+row.trim().replace(/,\s+/g,', ')+']')+'\n');
assert.deepEqual(table('routes.json'),findings);
console.log(wires,'counter trials,',strings,'sign streams,',strokes,'subtractions,',types.size,'two-row outcomes.');
for(const row of record)console.log(row.sheet,row.cycles,'turns,',row.units,'units.',row.uncertain.length,
  'uncertain marks.',row.mismatches,'Dial in dispute',row.dials);
