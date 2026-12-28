// Reading of Sketch Book III pp. 54–59, 178–179 and 243–246.
// Integer steps on decimal wheels, with discrete wire positions. No inferred millimetres.
const stations = n => Array.from({length:n},(_,i)=>i+1);
const digit = v => {
  if(!Number.isInteger(v)||v<0||v>9) throw RangeError('Expected a decimal digit');
  return v;
};

// Move one position at a time. The chain is made at zero and broken on leaving it.
// Crossing zero sets the other lifter for this comparison only (division).
function lower(wheel, steps, fixed) {
  let passed=false;
  for(let i=0;i<steps;i++){
    if(wheel===0){fixed=false; passed=true; wheel=9;}
    else if(--wheel===0) fixed=true;
  }
  return {wheel, fixed, passed};
}

// Subtract the *change* of digit, without borrowing. A repeated digit moves
// nothing. Do not lose the wire that was put in on the preceding movement.
export function multiplicationSelector(count=9, fault={}) {
  if(digit(count)===0) throw RangeError('Empty selector');
  let bank=stations(count).map(wheel=>({wheel,fixed:false}));
  return difference=>{
    digit(difference);
    bank=bank.map(w=>lower(w.wheel,difference,fault.dropResting?false:w.fixed));
    const lifted=[];
    bank.forEach(({fixed,passed},i)=>{
      if(fixed || (fault.enableMovable && passed)) lifted.push(i+1);
    });
    return {wheels:bank.map(w=>w.wheel), lifted};
  };
}

// A larger high digit in the dividend overrides the low comparison.
// A tie in the high digit leaves the decision to the lower place.
export function divisionSelector(tablePairs, dividendPair, fault={}) {
  if(tablePairs.length!==9) throw RangeError('Nine stations required');
  const pair=v=>{
    if(!/^\d{2}$/.test(v) || typeof v!=='string') throw RangeError('Two aligned figures required');
    return [Number(v[0]),Number(v[1])];
  };
  const [hi,lo]=pair(dividendPair);
  const stations=tablePairs.map((text,i)=>{
    const [t,u]=pair(text);
    const high=lower(t,hi,t===0), low=lower(u,lo,u===0);
    const ready=(!fault.noLoop && high.passed) || (high.fixed && (low.fixed || low.passed));
    return {station:i+1,text,high,low,ready};
  });
  // Each higher lifter that starts to rise displaces the interrupted wire
  // immediately below it. Take this snapshot before allowing a full stroke.
  const first=stations.filter(w=>w.ready).map(w=>w.station);
  const lifted=first.filter(k=>fault.brokenWire===k || !stations[k]?.ready);
  return {dividendPair,stations,first,lifted};
}

export function only(lifted) {
  if(lifted.length>1) throw Error('More than one lifter rose: '+lifted.join(', '));
  return lifted[0]??0;
}

// A proposed reversible coupling for a single place. An overrun reverses
// ONE step before reset. Receiver travel during reset counts the quotient.
export function register(station,runUp,fault={}) {
  digit(station);
  const table=stations(9);
  let receiver=0, quotient=0;
  if(station===0 && runUp) throw Error('Run-up without a selected axis');
  const trace=[];
  function note(phase){trace.push({phase,stationWheel:table[station-1]??null,receiver,quotient});}
  note('before');
  if(station){
    while(table[station-1]>0){table[station-1]--;receiver++;}
  }
  note('give');
  if(runUp && !fault.noCorrection){
    receiver--;
    if(!fault.uncoupled)table[station-1]++;
    note('reverse');
  }
  while(receiver>0){receiver--;table[station-1]++;quotient++;}
  note('reset');
  return {quotient,trace,table};
}
