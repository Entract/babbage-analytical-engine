// An arithmetic illustration. The mill under multiply.html runs the separate contact solver.
const get = id => document.getElementById(id)
const orders = { high:[4730,4730,473,473,473], low:[473,473,473,4730,4730] }
const fmt = n => n.toLocaleString('en-GB')
function draw(step) {
  const sums = []
  for (const [key,values] of Object.entries(orders)) {
    const total = values.slice(0,step).reduce((a,b)=>a+b,0)
    sums.push(fmt(total))
    get(key).textContent = fmt(total)
    const shift = step>1 && values[step-1]!==values[step-2]
    const direction = key==='high'?'Step down. ':'Step up. '
    get(key+'-note').textContent = step
      ? (shift?direction:'')+'Add '+fmt(values[step-1])+'.'
      : key==='high'?'Two lots of 4,730, then three of 473.':'Three lots of 473, then two of 4,730.'
  }
  get('step').textContent = !step?'Ready to multiply':step===5?'Five additions. Both give '+sums[0]+'.':'Addition '+step+' of 5. '+sums.join(' and ')+'.'
  get('advance').disabled = step===5
}
let step=0
get('controls').hidden=false
get('advance').onclick=()=>{ if (step<5) draw(++step) }
get('restart').onclick=()=>{step=0;draw(step);get('advance').focus()}
