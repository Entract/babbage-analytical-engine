// The saved contacts are the evidence for the two quick replays. Preserve
// the order of the counter trace, including the brief position at four.
import {readings} from './selector-readings.js';

export function pose(sample,step,fault='sound'){
  if(![0,1].includes(sample) || !Number.isInteger(step) || step<0 || step>4 ||
     !['sound','uncoupled','late','broken'].includes(fault))throw RangeError('Choose a recorded step.');
  if(fault==='late'||fault==='uncoupled')sample=0;
  if(fault==='broken')step=Math.min(1,step);
  const run=readings.cases[sample];
  const count=['late','uncoupled'].includes(fault)?readings[fault]:run.count;
  const stopped=fault==='broken' && step>0;
  const up=!step?run.choice.first:stopped?readings.broken:run.choice.lifted;
  const phase=step<2?'before':step===4?'reset':step===3 && run.runUp && fault!=='late'?'reverse':'give';
  const state=count.trace.find(t=>t.phase===phase);
  const wheels=step<2?run.a.padStart(4,'0'):step===2?run.after:run.remainder;
  const final=step===4;
  const check=final?{
    arithmetic:state.quotient*Number(run.b)+Number(wheels)===Number(run.a) && Number(wheels)<Number(run.b),
    restored:count.table.every((v,i)=>v===i+1) && state.receiver===0
  }:null;
  return {run,sample,step,fault,up,stopped,state,wheels,check};
}

export function explain(p){
  const {step,fault,stopped,run,check}=p;
  if(stopped)return ['Two lifters stay up','The fourth lifter fails to interrupt wire 3. Two multiples are connected. Our test stops before a subtraction can start.','No single multiple chosen.'];
  if(step===0)return ['Four wires respond','Read the first two places of each four-digit number. Both 0515 and 0516 begin with 05. The pairs 01, 02, 03 and 05 can all pass that test.','The last two places are still hidden.'];
  if(step===1)return ['Only the fourth can rise','Each moving lifter interrupts the wire immediately to its left. The third can move the second aside even while the fourth is interrupting it.','4 × 129 = 516'];
  if(step===2)return run.runUp?
    ['The last wire rises','The fourth counter gives four to the receiver. The subtraction passes zero. The wheels show 9999, one below zero. The last wire calls for a correction.','515 − 516 = −1']:
    ['The wire stays down','The fourth counter gives four to the receiver. The subtraction reaches zero exactly. The last wire stays down.','516 − 516 = 0'];
  if(step===3){
    if(!run.runUp)return ['Four stays in the receiver','There is nothing to correct. The receiver can keep all four until the next turn.','516 = 4 × 129'];
    if(fault==='late')return ['The reversal is lost','A divisor comes back, but the receiver stays at four. The opportunity to change the count on this turn has gone.','−1 + 129 = 128'];
    return ['Give one back','The wire makes the receiver reverse one step.'+(fault==='uncoupled'?
      ' The fourth counter misses that movement. It stays at zero.':' The fourth counter takes that step back.')+' Adding one divisor brings the wheels back across zero.','−1 + 129 = 128'];
  }
  if(!check.restored)return ['Right answer, wrong counter','Three goes to the quotient. The fourth counter returns to three. Two counters now say three. The table cannot be trusted on the next turn.','515 = 3 × 129 + 128'];
  if(!check.arithmetic)return ['The count is one too high','The wheels have the correct remainder. The counters are back at their starting positions. But the receiver has sent four to the quotient.','4 × 129 + 128 = 644 ≠ 515'];
  return run.runUp?
    ['Three, with 128 left','The receiver gives three to the quotient as it returns to zero. Counter 4 takes three more steps and stands at four again.','515 = 3 × 129 + 128']:
    ['Four, with nothing left','The receiver returns to zero, gives four to the quotient and restores the fourth counter.','516 = 4 × 129'];
}
