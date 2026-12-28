import assert from 'node:assert/strict';
import {train} from '../../../machines/quotient-1838/train.mjs';
import {counter,faults} from '../../../machines/quotient-1838/counter.mjs';
import {stations} from '../../../machines/quotient-1838/mount.mjs';
import {verify} from './check.mjs';

const exact=process.argv.includes('--exact');
const table=stations.join('');
const records=[];
function exercise(name,options={},fault=null,k=4){
  const out={name,options,fault,k,results:[]};
  let machine;
  try{
    machine=counter({samples:exact?0:1024,...options});
    out.prepared=machine.setup().table.join('');
    out.cTeeth=machine.rig.body.C.rim.n-machine.rig.body.C.removed.size;
    for(const [h,change] of [[.564,fault==='noReset'?null:fault],[0,fault==='noReset'?fault:null]]){
      const v=machine.place(k,h,change);
      out.results.push({received:v.given.receiver,held:v.held.receiver,written:v.quotient,
        during:v.given.table.join(''),after:v.table.join(''),delivered:v.angle});
    }
    out.largestHelpM=machine.report.takeUp.M??0;
  }catch(e){
    if(e.constructor!==Error||!/rim|clash|bind|tooth|paddle|loop|impact|slot|gap|notch|before/i.test(e.message))throw e;
    out.stop=machine?.pose().stage??'mount';
    out.issue=e.message.replace(/ by [\d.]+ degrees/,'');
  }
  records.push(out);
  return out;
}
const digits=x=>x.results.map(i=>i.written).join('');
const normal=exercise('nominal');
assert.equal(digits(normal),'34');
const broken=Object.fromEntries(faults.map(k=>[k,exercise(k,{},k)]));
for(const [k,v] of Object.entries({missed:'44',isolated:'33',noReturn:'31',lostLift:'90',
  lateOutput:'04',earlyOutput:'04',noSweep:'04',noArm:'94',second:'34',extra:'24',noReset:'37'}))
  assert.equal(digits(broken[k]),v,k);
assert.match(broken.stuck.issue,/bind|paddle/i);
assert.match(broken.half.issue,/rim/);
assert.equal(broken.isolated.results[0].after,'123356789');
assert.equal(broken.noReturn.results[0].after,'123156789');
assert.notEqual(broken.second.results[0].during,normal.results[0].during);
assert.equal(broken.second.results[0].after,table);
assert.equal(broken.lateOutput.results[0].after,table);
assert.equal(broken.lateOutput.results[0].delivered,0);
assert.ok(Math.abs(broken.earlyOutput.results[0].delivered)>60);

// Select the station near the sector boundary in this layout.
for(const [sector,pair] of [['short','00'],['neutral','01'],['forward','12'],['both','56']]){
  const v=exercise(sector,{sector},null,6);
  assert.equal(v.prepared,sector==='short'?'000000000':table);
  assert.equal(digits(v),pair);
  if(sector==='forward')assert.equal(v.results[0].after,'123452789');
}

for(const k of ['T','J','C','A','G','H']){
  const v=exercise('omit '+k,{omit:[k]});
  assert.equal(v.prepared,table);
  assert.match(v.issue,/clash/);
}
const previous=exercise('early fit',{play:.0001,omit:['S','G','H'],trim:.017,paddle:{gap:5.3}});
assert.match(previous.issue,/clash H \/ Q/);
assert.match(exercise('R high',{moveR:.32}).issue,/clash A \/ R/);
// Shift the tooth phase to an orientation in which all three can
// actually enter. The direct and indirect drives still oppose one another.
for(const i of [9,69]){
  const m=train({moveR:.32,phaseC:(360/260)*i/120});
  m.slide(['G'],.56,'introduce the third mesh');
  m.slide(['L'],-.35,'engage L');
  assert.throws(()=>m.pulse('push'),/Closed loop blocks A/);
  assert.ok(Math.abs(m.pose().a.A)<.25);
}
assert.match(exercise('wrong phase',{clocking:{J4:1.75}}).issue,/clash/);
assert.match(exercise('first narrow trial',{paddle:{width:.24,gap:4.95,spacing:180}}).issue,/Paddle strikes/);
assert.match(exercise('broad arm',{paddle:{width:.40}}).issue,/wider/);
assert.equal(exercise('short arm',{paddle:{reach:.81}}).prepared,'000000000');
for(const slots of [10,20]){
  const v=exercise('single '+slots,{paddle:{ends:1,slots}});
  assert.match(v.issue,/notch/);
}
const assisted=exercise('single with substantial locking action',{paddle:{ends:1,slots:10},assist:true});
assert.ok(assisted.largestHelpM>9&&assisted.largestHelpM<11);
assert.equal(digits(assisted),'34');
assert.equal(digits(exercise('diametric pair',{paddle:{spacing:180}})),'34');
assert.equal(digits(exercise('M and L sized from elevation',
  {paddle:{radius:1.768543,reach:.985785,d:2.617761}})),'34');

assert.match(exercise('one tooth lost at the fourth station',{removed:{T4:[12]}}).issue,/Paddle strikes/);
assert.match(exercise('one tooth lost on its idler',{removed:{J4:[24]}}).issue,/Paddle strikes/);
assert.equal(digits(exercise('two adjacent indicator teeth lost',{removed:{Q:[24,25]}})),'34');
const blank=exercise('three adjacent indicator teeth lost',{removed:{Q:[23,24,25]}});
assert.equal(blank.results[0].written,0);
assert.ok(Math.abs(blank.results[0].delivered)>60);

// Reject nonsensical use and a re-entry after a failed physical attempt.
const q=counter({samples:1024});
assert.throws(()=>q.pick(-1),RangeError);
assert.throws(()=>q.sense(.5),/Expected/);
q.setup();
assert.throws(()=>q.pick(4,'unknown'),RangeError);
q.pick(4);
assert.throws(()=>q.pick(5),/Expected/);
assert.throws(()=>q.sense(-.1),RangeError);
q.sense(.564);
assert.throws(()=>q.send(null),RangeError);
assert.equal(q.send().quotient,3);
assert.throws(()=>q.send(),/Expected/);
assert.throws(()=>counter({step:0}),RangeError);
assert.throws(()=>counter({order:[1,1,1,1,1,1,1,1,1]}),RangeError);
assert.throws(()=>counter({removed:{T1:[40]}}),/Bad tooth/);
if(exact&&process.argv.includes('--write'))throw Error('Use nominal run to replace record');
verify('breaks.json',records,4);
console.log(records.length,'trials with',records.filter(v=>v.issue).length,'stops. Wrong answers and surviving cases checked.');
