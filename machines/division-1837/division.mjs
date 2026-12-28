// A deliberately slow trial. Only movement above the last carriage
// wheel decides when to stop taking away. The counts are external.
import {layout} from '../mill-1837/layout.mjs';
import {train,accumulator,decimal,finish,read} from '../table-1837/bench.mjs';

export function divide(source,original,dividend,divisor,{levels=5,limit=12,trace=false,damage={}}={}){
  if(!Number.isInteger(levels)||levels<2||levels>10)throw RangeError('Give 2 to 10 levels');
  if(!Number.isInteger(limit)||limit<10||limit>100)throw RangeError('Allow 10 to 100 trials per place');
  const a=decimal(dividend,levels),b=decimal(divisor,levels);
  const {m,t}=layout(source,original);
  const feed=train(m,levels,[b,0,a],.15,.005),spare=train(m,levels,[],.15,.005);
  const carriage=accumulator(t,levels,'-');
  let row=1,place=Math.max(0,a.length-b.length),digits='';
  const events=[];
  const stats={subtractions:0,restores:0,changes:0,shifts:0};
  function record(action,extra={}){
    if(trace)events.push({action,place,carriage:carriage.read(),divisor:read(feed,row),
      ...(action==='change'||extra.height?{plus:carriage.read('+'),minus:carriage.read('-')}:{}),...extra});
  }
  function shift(up){
    finish(feed.move(row,3-row,{up}));
    row=3-row;stats.shifts++;
    record(up>0?'align':'down');
  }
  function attempt(sign){
    const stroke=feed.move(row,3-row,{through:sign==='-'?'G':'J'});
    const height=carriage.stroke(feed,stroke,sign);
    row=3-row;
    record(sign,{height});
    return height>0;
  }
  function pause(next){
    if(damage.noPause||damage.skipAt===place)return;
    carriage.change(spare);
    stats.changes++;
    record('change',{next,spare:read(spare,1)});
  }
  function stop(reason){
    return {reason,quotient:null,remainder:null,stats,events};
  }
  carriage.stroke(feed,feed.port.give(3),'enter');
  record('enter');
  for(let i=0;i<place;i++)shift(1);
  while(place>=0){
    let trials=0;
    for(;;){
      ++trials;stats.subtractions++;
      const over=attempt('-');
      if(over&&!damage.noWire)break;
      if(trials>=limit)return stop('trial limit');
    }
    pause('+');
    stats.restores++;
    const crossed=attempt('+');
    if(!crossed)return stop('no return through zero');
    // Count includes the unsuccessful stroke. Discard it once.
    if(trials>10)return stop('count exceeds one digit');
    digits+=String(trials-1);
    record('register',{digit:trials-1});
    if(!place)break;
    pause('-');
    place--;shift(-1);
  }
  return {reason:'complete',quotient:digits.replace(/^0+(?=\d)/,''),
    remainder:carriage.read().replace(/^0+(?=\d)/,''),stats,events};
}
