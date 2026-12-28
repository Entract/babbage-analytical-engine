import assert from 'node:assert/strict';
import {mount} from '../../../machines/quotient-1838/mount.mjs';
import {space} from '../../../machines/quotient-1838/space.mjs';
import {counter} from '../../../machines/quotient-1838/counter.mjs';
import {survey} from '../../../machines/quotient-1838/survey.mjs';
import {verify} from './check.mjs';

// Exact bounds on lift from axial overlap alone. Include a second,
// arbitrary minimum depth for the trial. It carries no strength claim.
const height=survey.heights;
function window(a,other,minDepth=0){
  const [l,h]=height[a];
  assert.ok([a,...other].every(k=>height[k][1]-height[k][0]>=minDepth));
  return [Math.max(...other.map(k=>height[k][0]-h))+minDepth,
    Math.min(...other.map(k=>height[k][1]-l))-minDepth];
}
const bands=[0,.15].map(w=>({w,J:window('J',['C','T'],w),G:window('G',['A','R'],w),
  L:window('L',['M'],w)}));

const clear=[];
for(const anchor of [1,9])for(const teeth of [255,259,260,261,262]){
  const m=mount({anchor,teeth});
  const {components,contacts,tests}=space(m);
  assert.equal(contacts.length,27);
  assert.equal(tests.length,5072);
  assert.ok(tests[0].clearance>.02);
  const gap=label=>tests.find(row=>row.label===label).clearance;
  const ids=new Set(contacts);
  for(const [a,b] of m.pairs){
    if(a.name==='A'&&b.name==='R')continue;
    assert.ok(ids.delete(a.name+' gear / '+b.name+' gear'));
  }
  assert.deepEqual([...ids],['M slots / L paddle']);
  clear.push({anchor,teeth,parts:components.length,known:contacts.length,pairs:tests.length,
    closest:tests[0].clearance,footAtT:gap('J1 gear / T1 foot'),
    footAtA:gap('A foot / G gear'),liftAtA:gap('A gear / R gear')});
}
assert.equal(space(mount({moveR:.32})).contacts.length,28);

// Deliberately displace the outer bearing towards J4. Verify that the
// envelope alarm is real with the same solid parts and no change in tooth phases.
const damaged=mount(),t=damaged.body.T4,j=damaged.body.J4;
t.xy=t.xy.map((x,i)=>x+(j.xy[i]-x)*.03/3.6);
const first=space(damaged).tests[0];
assert.equal(first.label,'J4 gear / T4 foot');
assert.ok(first.clearance<0);

function probe(changes){
  const out={changes};
  try{
    const q=counter({samples:1024,...changes});
    out.names=q.setup().table.join('');
    const answers=[];
    for(const k of [4,4,1,9,6,2,7,5,8,3])answers.push(q.place(k,k===4&&answers.length===1?0:.564).quotient);
    out.answers=answers.join('');
    out.minEntry=Math.min(...Object.values(q.report.entryRoom));
  }catch(e){
    if(!/clash|rim|slot|Paddle|bind|No gap/.test(e.message))throw e;
    out.issue=e.message.replace(/ by [\d.]+ degrees/,'');
  }
  return out;
}
const locks=[0,.0005,.001,.0015,.002,.0025,.003,.0035,.004,.005,.01].map(lash=>probe({lash}));
assert.equal(locks[3].answers,'3408516472');
assert.ok(locks.at(-1).issue);
const thin=[.014,.015,.016,.017,.018,.019,.020,.021].map(trim=>probe({trim}));
assert.ok(thin[0].issue);
assert.equal(thin[6].answers,locks[3].answers);

const sweep=[];
for(const d of [2.59,2.60,2.61,2.62,2.63])
  for(const gap of [4.95,5.3,5.75,6.1])sweep.push(probe({paddle:{d,gap}}));
verify('clearance.json',{bands,clear,first,locks,thin,sweep});
console.log(clear.length,'layouts,',clear[0].pairs,'envelope separations on each, nearest',first.label,
  clear[0].closest.toFixed(5),'inches');
console.log('Of',sweep.length,'paddle choices',sweep.filter(v=>v.answers===locks[3].answers).length,
  'read all ten examples correctly.');
