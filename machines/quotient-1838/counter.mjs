import {train} from './train.mjs';
import {stations} from './mount.mjs';
import {mod} from './flanks.mjs';

export const faults=['missed','isolated','noReturn','lostLift','lateOutput','earlyOutput',
  'noSweep','noArm','second','extra','stuck','noReset','half'];
const round=(angle,scale=18)=>Math.round(angle/scale)||0;
const read=(angle,scale=18)=>mod(round(angle,scale),10);
const no=()=>{};

// Sequence for the separated bench. Drives consist of lifts, paddle turns,
// zero sweeps and the seating of tapered locks, never target digits.
// The public methods allow an outside selector and a real last wire to
// act at different instants. The result is read only after the movement.
export function counter(options={}){
  const run=train(options);
  const {rig,slide,pulse,sweep,seat,verify,pose,report,mark}=run;
  const {body}=rig;
  const {lift=.56,raise=.56,lower=-.35,omit=[],assist=false,notify=no,
         threshold=.3,orderOfDrop=stations,cycles=360}=options;
  if(![lift,raise,lower,threshold].every(Number.isFinite)||
     [lift,raise,lower].some(v=>Math.abs(v)>1)||threshold<0||
     orderOfDrop.length!==9||!stations.every(k=>orderOfDrop.includes(k)))throw RangeError('Bad operating controls');
  // A readout cannot turn a wheel.
  function snapshot(){
    const a=pose().a;
    return {table:stations.map(k=>read(a['T'+k])),receiver:read(-a.A),output:read(-a.Q),
      M:a.M,C:a.C,A:a.A,R:a.R,S:a.S,Q:a.Q};
  }
  function latch(keys,where){
    for(const k of keys)if(!omit.includes(k)&&!omit.includes(k.replace(/[1-9]$/,'')))
      seat(k,'seat '+k+' '+where);
  }
  function reportAt(phase){
    verify();mark(phase);
    const v=snapshot();
    notify(phase,v);
    return v;
  }
  let phase='bare',current,prepared,halted=false,previous=false,load=[];
  function require(stage){
    if(phase!==stage||halted)throw Error('Expected '+stage+', got '+phase);
    halted=true;
  }
  function to(stage){phase=stage;halted=false;}
  function setup(){
    require('bare');
    slide(stations.map(k=>'J'+k),lift,'raise table pinions');
    slide(['L'],lower,'engage L');
    for(const k of orderOfDrop){
      pulse('index the table',cycles);
      if(assist)latch(['M'],'after index');
      const moving=reportAt('indexed');
      slide(['J'+k],0,'drop J'+k);
      latch(['J'+k,'T'+k],'after drop');
      load.push({released:k,moving,parked:reportAt('released')});
    }
    slide(['L'],0,'withdraw L');
    sweep('A',-1,'zero receiver after preparation');
    latch(['C'],'before selection');
    prepared=reportAt('ready');
    to('idle');
    return prepared;
  }
  function pick(k,fault=null){
    if(!Number.isInteger(k)||k<0||k>9||fault!==null&&!faults.includes(fault))
      throw RangeError('Bad selection');
    require('idle');
    if(previous&&fault!=='noReset'){
      slide(['H'],-.60,'release demonstration wheel');
      sweep('Q',1,'clear demonstration wheel');
      slide(['H'],0,'restore outlet');
    }
    const names=k?['J'+k]:[];
    if(fault==='second')names.push('J'+(k===9?8:k+1));
    const before=reportAt('before');
    if(fault==='earlyOutput')slide(['G'],raise,'premature output');
    if(names.length)slide(names,fault==='lostLift'?0:lift,'select table');
    if(k)sweep('T'+k,-1,'give off the multiple',{missing:fault==='noArm'});
    const given=reportAt('given');
    current={station:k,fault,names,before,given};
    to('taken');
    return given;
  }
  function sense(height){
    if(!Number.isFinite(height)||height<0)throw RangeError('Bad wire height');
    require('taken');
    const {station:k,fault,names}=current;
    const trip=height>=threshold&&fault!=='missed';
    if(trip){
      if(fault==='isolated'){
        slide(names,0,'lose the table connection');
        latch(['J'+k],'isolated');
      }
      if(assist)latch(['M'],'before correction');
      slide(['L'],lower,'admit correction');
      pulse('reverse one',fault==='extra'?2*cycles:fault==='half'?cycles/2:cycles);
      if(assist)latch(['M'],'after correction');
      current.reversed=reportAt('reversed');
      slide(['L'],0,'withdraw correction');
      if(fault==='isolated'){
        latch(['C'],'isolated');
        slide(names,lift,'remake the table connection');
      }
    }
    latch(['A'],'before output');
    if(fault==='stuck'){
      slide(['L'],lower,'leave L in the train');
      pulse('trap a paddle',90);
    }
    const held=reportAt('held');
    Object.assign(current,{height,trip,held});
    to('held');
    return held;
  }
  function send(drive=no){
    if(typeof drive!=='function')throw RangeError('Bad outlet');
    require('held');
    const {station:k,names,fault}=current;
    if(names.length&&fault==='noReturn')slide(names,0,'lose the return');
    let angle=0,strokes=0;
    run.outlet(delta=>{drive(delta);angle+=delta;strokes++;});
    try{
      if(fault!=='lateOutput')slide(['G'],raise,'raise output pinion');
      sweep('A',1,'register on return',{missing:fault==='noSweep'});
      current.returned=reportAt('returned');
      if(fault==='lateOutput')slide(['G'],raise,'raise G too late');
      slide(['G',...names],0,'release table and output');
      latch(['C',...names.flatMap(j=>['T'+j.slice(1),j]),'G','S','H','Q'],'after registration');
      const after=reportAt('registered');
      Object.assign(current,{after,strokes,angle,table:after.table,quotient:after.output,
        pending:current.held.receiver});
      previous=true;
    }finally{
      run.outlet(null);
    }
    to('idle');
    return current;
  }
  function place(k,height=0,fault=null,drive=no){
    pick(k,fault);
    sense(height);
    return send(drive);
  }
  return {rig,report,pose,load,setup,pick,sense,send,place,snapshot,verify};
}
