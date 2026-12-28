// Executable reading of the division part of Notations 93, 96 and 98.
// This file does not read a worksheet, quotient, place count or remainder.
// Leading primes distinguish the variants. A row is the vertical which acts.
// Calling act is the trial's interface to the machine. Only a subtraction
// must return a Boolean (the run-up of the dividend).
export const circuits=Object.freeze({
  '2':{again:'3',repair:'z',finish:'w',both:"''z"},
  '4':{again:'1',repair:"'z",finish:"'w",both:"'''z"}
});

// Two figures and the run-up out of the last figure, in either direction.
// This is a logic model, not an assertion about the form of its teeth.
export function pair(initial){
  if(!Number.isInteger(initial)||initial<0||initial>99)throw RangeError('Two figures required');
  let lo=initial%10,hi=(initial-lo)/10;
  return {value:()=>hi*10+lo,move(steps){
    if(!Number.isInteger(steps)||Math.abs(steps)>99)throw RangeError('Single passage only');
    const sign=Math.sign(steps);
    let trip=false;
    for(let i=0;i<Math.abs(steps);++i){
      lo+=sign;
      if(lo===10||lo===-1){
        lo=lo===10?0:9;
        hi+=sign;
        if(hi===10||hi===-1){hi=hi===10?0:9;trip=true}
      }
    }
    return trip;
  }};
}

export function lengthSignals(R,P){
  const read=s=>{
    if(typeof s!=='string'||!/^\d+(?:\.\d+)?$/.test(s))throw RangeError('Use positive decimal notation');
    return [s.replace('.','').replace(/^0+/,'').length,s.split('.')[1]?.length??0];
  };
  const [r,d]=read(R),[p,places]=read(P);
  if(d!==places)throw RangeError('Use the same precision');
  // Both worksheets signal only the second part of R.
  return {p,r,d,high:false};
}

export function direct(input,act,options={}){
  const {p,r,d,high=false}=input;
  const {initialExit='open',opening='cards',approximate=false,make=pair}=options;
  if(![p,r,d].every(i=>Number.isInteger(i)&&i>=0&&i<100)||
      typeof high!=='boolean'||(high&&r===0)||typeof approximate!=='boolean')
    throw RangeError('Invalid input signals');
  if(!['open','shared'].includes(initialExit)||!['cards','first'].includes(opening))
    throw RangeError('Unknown interpretation');
  const log=[];
  let turn=0,from='0';
  const end=reason=>({reason,log});
  function run(op,args={},span=20){
    if(log.length>=550)throw Error('Control did not return');
    const item={turn:++turn,from,op,span,...args};
    const result=act(Object.freeze({...item}));
    log.push(item);
    return result;
  }
  function go(to,detail={}){
    Object.assign(log.at(-1),detail,{to});from=to;
  }
  // 98 omits turn 3. Note d of 75 sheet 1 omits turn 1 instead.
  if(opening==='cards'){run('start',{card:'O1'});go('a')}
  else {turn=1;from='a'}
  run('inspectP',{card:'V1'});go(p?"'c":"c");
  if(!p){run('stopP');go('0');return end('zero divisor')}
  if(opening==='first'){run('oldOpening',{},15);go("'c")}
  else ++turn;
  run('clear');go('d');
  run('inspectR',{card:'V2'});go(high?"'e":"e");
  run('inspectLow',{card:'V3'});go(high?"'g":r?'g':'f');
  if(!r){run('stopR');go('0');return end('zero dividend')}
  run('setR');go('h');
  // Retain the correspondence of turn numbers. Table making is a separate
  // study. V4 appears to fetch one factor for the next operation.
  for(const name of ['i','k','l','m','n']){
    run('prepare',from==='m'?{card:'V4'}:{});go(name);
  }
  const one=make(p-1,1),two=make(p-1,2);
  const c=()=>({c1:one.value(),c2:two.value()});
  run('subtractLength');
  const down=one.move(-r),negative=two.move(-r);
  go(down?"'p":'p',c());
  run('testEquality');
  let ready=one.move(down?1:-1);
  const equal=!down&&ready;
  const low=two.move(-d);
  go('q',c());
  run('completeTable');go('r',c());

  // Read the two circles as bypasses, not instructions. An equality
  // p - 1 - r - d = 0 is not assigned an explicit inequality on the sheet.
  if(negative&&(low||two.value()===0))throw RangeError('Two figures cannot hold this length');
  const inside=negative||low;
  const bypass=down?"''s":equal?"''''s":'s';
  const next=inside?"'"+bypass:bypass;
  run('route');
  go(next,{...c(),...(inside&&bypass!=='s'?{circled:bypass}:{})});
  if(!inside){
    run('stopPlaces',{},15);go('0');
    return end(two.value()===0?'zero places (boundary)':'no places');
  }
  run('selectMode',{card:'O2'},15);
  if(approximate){go('96/2');return end('approximation handed off')}
  // One short path for each direction when there is just one shift.
  // The trip is already available here. See reading.md for this assumption.
  if(!down&&!equal)ready=one.move(-1);
  const regular=down?["'t","'u"]:['t','u'];
  const last=down?["''v","'''v"]:['v',"'v"];
  go(equal?"'1":ready?last[1]:regular[0],c());
  while(!["'1","'3"].includes(from)){
    const i=regular.indexOf(from),j=last.indexOf(from);
    if(i===-1&&j===-1)throw Error('No alignment direction');
    run('align',{shift:down?-1:1},15);
    const trip=one.move(down?1:-1);
    go(j===0?"'1":j===1?"'3":trip?last[i]:regular[1-i],{...c(),trip,...(trip&&i>=0?{via:[regular[1-i]]}:{})});
  }
  run('raise',{shift:1},15);go(from==="'1"?"'2":"'4",c());
  for(;;){
    const first=from[0]==="'",phase=from.at(-1),path=circuits[phase];
    if(!path)throw Error('Not at a subtraction');
    const wire=run('subtract',{first,at:phase==='2'?2:1});
    if(typeof wire!=='boolean')throw TypeError('Expected the state of the last wire');
    const done=two.move(1);
    // The primed entry lines on 96 do not visibly carry the complete
    // counter exit. No implicit one-place "success" on that reading.
    if(first&&done&&initialExit!=='shared'){
      go('?',{...c(),wire,done});return end('first exit not shown');
    }
    const to=done?(wire?path.both:path.finish):(wire?path.repair:path.again);
    const via=wire||done?[path.again]:[];
    if(done&&wire)via.push(path.finish);
    go(to,{...c(),wire,done,...(via.length?{via}:{}),...(done&&first?{inferred:true}:{})});
    if(wire){
      run('correct',{at:phase==='2'?2:1});
      go(done?path.finish:path.again,c());
    }
    run('enter',{shift:done?0:1},15);
    if(done){
      go(phase==='2'?'x':"'x",c());
      break;
    }
    go(phase==='2'?'4':'2',c());
  }
  run('giveQ',{card:'V5'});go(from==='x'?'y':"'y");
  ++turn; // struck 40 or 32
  run('giveR',{card:'V6'},15);go('0');
  return end('home');
}
