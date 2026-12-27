let chosen,rows=[],posesLog=[],pct=0,playing=false,then,ticker
// Dial spacing gives mixing, lift and carry room on screen. Every displayed
// coordinate comes from a recorded step. No interpolation between readings.
function progress(t,n){
  const sections=[['Sweep register',.30],['Lift J',.34],['Park sweep',.41],
    ['Lift E',.51],['Catch sectors',.58],['Lower E',.65],['Turn C',.81],
    ['Lock result · clear',.85],['Drop sectors',.91],['Re-engage J',1]]
  let last=0,start=0
  for(const [key,end] of sections){
    const limit=n[key]
    if(t<=limit)return last+(end-last)*(t-start)/(limit-start)
    last=end;start=limit
  }
  return 1
}
function compute(){
  stop()
  const a=Number($('a').value),b=Number($('b').value)
  broken=$('slug').checked
  const job=multiply||borrow?null:addition(a,b,{damage:broken?'slug':''})
  const next=[],edge={}
  try {
    if(borrow){
      setDrum(decisionRows)
      const result=subtract(a,b,{missing:broken,sample(q,name,t){
        edge[name]=t;next.push({q:{...q},name,t})
      }})
      chosen=result.order.shift>.1?'Row 2 · Shift':result.order.add>.1?'Row 1 · Add':'No order'
      const points=[['Input',.16],['Catch sectors',.27],['Turn C',.41],['Return comb',.52],
        ['First index',.60],['Test sign',.69],['Second index',.78],['Return finger',.83],
        ['Work',.93],['Index',1]]
      let start=0,base=0
      for(const [key,p] of points){
        const end=edge[key]
        for(let i=start;i<=end;i++)next[i].p=base+(p-base)*(i-start)/(end-start)
        start=end;base=p
      }
    }else if(multiply){
      rows=rowsFor(b)
      setDrum(rows)
      $('program').replaceChildren()
      rows.forEach((op,i)=>{
        const btn=document.createElement('button')
        btn.textContent=op==='shift'?'↑':'+'
        btn.title='Row '+(i+1)+' · '+op
        btn.className=op
        btn.onclick=()=>scrub((i+.39)/rows.length)
        $('program').append(btn)
      })
      execute(a,rows,{sample:(q,name,p,i)=>next.push({q,name,p,i})})
      next.sort((a,b)=>a.p-b.p)
    }else{
      run(job,{sample(q,name,t){edge[name]=t;next.push({q:{...q},name,t})}})
      for(const frame of next)frame.p=progress(frame.t,edge)
    }
    posesLog=next
    $('error').textContent=''
    show(0);stop()
  }catch(e){$('error').textContent=e.message;posesLog=[]}
}
function show(p){
  if(!posesLog.length)return
  pct=Math.min(1,Math.max(0,p))
  let i=posesLog.findIndex(v=>v.p>=pct)
  const frame=posesLog[i<0?posesLog.length-1:i]
  state=frame.q
  const d=Math.round(pct*360)
  $('arm').setAttribute('transform','rotate('+d+')')
  $('handle').setAttribute('aria-valuenow',d)
  $('degrees').textContent=d+'°'
  $('line').value=Math.round(pct*3600)
  $('line').style.setProperty('--p',pct*100+'%')
  const digits=borrow?display(state):read(state,6)
  $('wheels').innerHTML=Array.from(digits,(c,i)=>'<span class="'+(!i&&borrow?'sign':!i&&c==='0'?'muted':'')+'">'+c+'</span>').join('')
  $('status').textContent=pct===1?'Complete':pct===0?'At rest':'In motion'
  const up=[1,2,3,4,5].filter(n=>state['c'+n]>6).length
  if(borrow){
    const sign=digits[0],meaning=sign==='1'?'Negative. The five digits show the decimal complement.':'Positive or zero. The five digits give the value.'
    $('phase').textContent=pct>=.93?chosen:pct===0?'Ready':frame.name
    $('caption').textContent=pct===0?'The red window shows the sign. Try 3 − 5, then take out the pins and compare.':
      pct<=.41?'Reversed labels let a borrow travel through zeros. Watch the top wheel turn.':
      pct<.60?'An odd sign brings a red pin under the reader. Watch the Sign view.':
      pct<=.78?'Reader lift '+state.lift.toFixed(1)+' mm. The index finger can push only a raised key.':
      pct<.93?'The selected row is passing the two levers. See the Barrel view.':
      chosen+'. '+meaning
    draw();return
  }
  if(multiply){
    const row=frame.i+1
    Array.from($('program').children).forEach((el,i)=>el.classList.toggle('current',i===frame.i))
    const action=state.addLift>3?'Add clutch engaged':state.shiftLift>3?'Shift clutch engaged':'Studs and levers'
    $('phase').textContent=pct===1?'Program complete':'Row '+row+' / '+rows.length+' · '+frame.name.split(' ·')[0]
    $('caption').textContent=pct===1?'Product read from the resting wheels. Select any stud to revisit its stroke.':
      !pct?'Each + orders one addition. The arrow shifts the source up one place.':
      action+'. Switch to Carriage to see the receiving wheels.'
    draw();return
  }
  const [title,note]=
    !pct?['Ready',broken?'The hundreds arm is empty. Watch where the lift stops.':'Turn the handle, or press Play to begin.']:
    pct<.30?['Transfer the digits','The input wheels give off their digits through five pairs of gears.']:
    pct<.41?['Centre the wheels','The jaws take up the play between teeth. J lifts clear.']:
    pct<.51?['Raise the warnings','The warning lugs lift the wires. A slug can pass that lift to the next wire.']:
    pct<=.58?['Catch the sectors',up+' of 5 receiving sectors raised. The brass shelves swing underneath.']:
    pct<.65?['Lower the fingers','The shelves hold the sectors while the fingers clear the wheels.']:
    pct<=.81?['Turn the sectors',up+' of 5 sectors in mesh as the common shaft turns.']:
    pct<.85?['Close the locks','The jaws bring each wheel to the centre of its division.']:
    pct<1?['Reset the mechanism','The shelves withdraw, the sectors drop and the warnings return.']:
    ['Turn complete',broken?'Final reading with the hundreds slug removed. Replace it to compare.':'The reading comes from the resting angles of the six wheels.']
  $('phase').textContent=title
  $('caption').textContent=note
  draw()
}
function stop(){
  playing=false;cancelAnimationFrame(ticker)
  $('play').innerHTML='<span>▶</span> '+(pct>=1?'Play again':pct>0?'Resume':'Play turn')
}
function tick(t){
  if(!playing)return
  if(then)show(pct+Math.max(0,t-then)/(multiply?Math.max(5300,rows.length*2300):10500))
  then=t
  if(pct>=1)stop()
  else ticker=requestAnimationFrame(tick)
}
$('play').onclick=()=>{
  if(playing){stop();return}
  if(!posesLog.length)return
  if(pct>=1)show(0)
  playing=true;then=performance.now()
  $('play').innerHTML='<span>Ⅱ</span> Pause'
  ticker=requestAnimationFrame(tick)
}
function scrub(p){show(p);stop()}
$('reset').onclick=()=>scrub(0)
$('line').oninput=e=>scrub(+e.target.value/3600)
function operation(product,minus=false){
  borrow=minus
  $('minus').setAttribute('aria-pressed',String(minus))
  $('detail').textContent=minus?'Sign':'Hundreds'
  $('faultLabel').textContent=minus?'Remove the sign pins':'Remove the hundreds slug'
  $('readingLabel').textContent=minus?'Sign and five wheels':'Wheel reading'
  $('b').setAttribute('aria-label',minus?'Number to subtract':product?'Multiplier':'Number to add')
  multiply=product
  $('plus').setAttribute('aria-pressed',String(!product&&!minus));$('times').setAttribute('aria-pressed',String(product))
  $('a').maxLength=product?3:5;$('b').maxLength=product?2:5
  $('operator').textContent=product?'×':minus?'−':'+'
  $('example').textContent=product?'12 × 34 ↺':minus?'3 − 5 ↺':'99999 + 1 ↺'
  $('fault').hidden=product;$('program').hidden=!product
  $('gears').textContent=product||minus?'Barrel':'Transfer'
  document.querySelector('.lead').textContent=minus?'Five pins turn with the sign wheel. When a pin lifts the reader, the drum skips one extra row.':product?'Studs push two levers. One couples the adding shaft, the other shifts the source one place.':'One arm strikes a warning. A row of loose slugs can then lift all the sectors in a single stroke.'
  document.querySelector('h1').innerHTML=minus?'The sign <em>wheel</em>':product?'The studded <em>barrel</em>':'The anticipating <em>carry</em>'
  document.querySelectorAll('[data-at]').forEach((el,i)=>el.textContent=(minus?['Input','Borrow','Test sign','Order','Finish']:product?['First row','¼','½','¾','Finish']:['Transfer','Lift','Hold','Turn','Finish'])[i])
  $('example').click();$(product?'gears':minus?'detail':'whole').click()
}
$('plus').onclick=()=>operation(false)
$('minus').onclick=()=>operation(false,true)
$('times').onclick=()=>operation(true)
$('example').onclick=()=>{$('a').value=multiply?12:borrow?3:99999;$('b').value=multiply?34:borrow?5:1;$('slug').checked=false;compute()}
for(const id of ['a','b']){
  $(id).oninput=e=>{e.target.value=e.target.value.replace(/\D/g,'').slice(0,e.target.maxLength);compute()}
  $(id).onchange=e=>{if(!e.target.value)e.target.value='0'}
  $(id).onfocus=e=>e.target.select()
}
$('slug').onchange=compute
for(const button of document.querySelectorAll('[data-at]'))button.onclick=()=>scrub(multiply||borrow?(borrow?[.16,.41,.69,.93,1]:[.38/rows.length,.25,.5,.75,1])[[...button.parentElement.children].indexOf(button)]:+button.dataset.at)
for(const id of ['whole','detail','gears'])$(id).onclick=()=>{
  view=id;home()
  for(const n of ['whole','detail','gears'])$(n).setAttribute('aria-pressed',String(n===id))
  $('plates').hidden=(multiply||borrow)&&id==='gears'
  plate=id!=='gears';$('plates').textContent=plate?'Hide plates':'Show plates'
  $('plates').setAttribute('aria-pressed',String(plate))
  draw()
}
$('plates').onclick=()=>{
  plate=!plate
  $('plates').textContent=plate?'Hide plates':'Show plates'
  $('plates').setAttribute('aria-pressed',String(plate));draw()
}
$('home').onclick=()=>{home();draw()}
function scale(z){zoom=Math.max(.55,Math.min(3,zoom*z));draw()}
$('zoomIn').onclick=()=>scale(1.2)
$('zoomOut').onclick=()=>scale(1/1.2)
function drag(el,down,move){
  let pointer
  el.onpointerdown=e=>{
    if(pointer!==undefined)return
    el.setPointerCapture(e.pointerId);pointer=e.pointerId;down(e)
  }
  el.onpointermove=e=>{if(e.pointerId===pointer)move(e)}
  el.onlostpointercapture=()=>pointer=undefined
}
let px,py,angle
drag($('model'),e=>{px=e.clientX;py=e.clientY},e=>{
  yaw-=(e.clientX-px)*.009
  tilt=Math.min(1.53,Math.max(-1.5,tilt+(e.clientY-py)*.008))
  px=e.clientX;py=e.clientY;draw()
})
function bearingOf(e){
  const b=$('handle').getBoundingClientRect()
  return Math.atan2(e.clientX-b.x-b.width/2,b.y+b.height/2-e.clientY)
}
let turned=false
drag($('handle'),e=>{stop();turned=false;angle=bearingOf(e)},e=>{
  turned=true
  const a=bearingOf(e),dp=(a-angle)/tau
  const delta=dp-Math.round(dp)
  angle=a;scrub((pct===1&&delta>0?0:pct)+delta)
})
$('handle').onclick=()=>{
  $('handle').focus({preventScroll:true})
  if(!turned)scrub(pct>=1?1/12:Math.min(1,pct+1/12+1e-12))
  turned=false
}
$('handle').onkeydown=e=>{
  const p={ArrowRight:pct+.01,ArrowUp:pct+.01,ArrowDown:pct-.01,ArrowLeft:pct-.01,Home:0,End:1}[e.key]
  if(p!==undefined){e.preventDefault();scrub(p)}
}
new ResizeObserver(draw).observe($('drawing'))
compute()
