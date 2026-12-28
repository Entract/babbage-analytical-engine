// The only request is the local metadata file. Museum records open when followed.
const MARK = new URL(import.meta.url).search
const get = id => document.getElementById(id)
const node = (tag, text, style) => {
  const x = document.createElement(tag)
  if (text) x.textContent = text
  if (style) x.className = style
  return x
}
const anchor = (label, href) => Object.assign(node('a',label),{href})
const titles = {
  listed:'Photos listed', rights:'Check rights', group:'Group of records', parent:'See parent record',
  enquire:'No image attached', unused:'Unused number', absent:'Volume in doubt'
}
const routes = {
  first:['Six references need attention from the first survey. The first two have photographs with no open licence listed. The other four have no attached photograph.', ['A/042','A/053','D/015','L/003','A/028','A/143']],
  multiplication:['Two December sheets reverse the order. The July control diagrams came later. Compare the dates before combining their instructions.', ['F/074/1','F/074/2','S/1/03','F/089','F/094','F/093/1','F/093/2','F/093/3','F/097','A/041','A/046','A/048']],
  division:['Start at handwritten pages 178 and 179 of Sketch Book III. Follow the selector to page 243. The June apparatus needs to be compared with the March entry.', ['S/1/03','A/050','A/051','F/067','F/071','S/1/04','D/015','D/020','P/194']],
  notation:['The signs describe what must move and when. A photograph may show just one detail of a sheet.'],
  books:['Each book has many photographs. Use the number written on the page to follow references.'],
  gaps:['These records have no direct image in the export. We have taken out unused numbers, groups, one doubtful volume and sheets photographed under a parent entry.']
}
const notes = {
 'A/042':'Sketch 13 places five barrels and the mill on one plan. We want to see how the mill connects to the drive.',
 'A/053':'Where do the axes stand? We also need to identify the additional small sheet.',
 'A/028':'Can the formulae be read on a surviving copy?',
 'D/015':'The framing may tell us how the later selector keeps the other shafts clear.',
 'L/003':'An early program. Look for card numbers on both sides.',
 'A/143':'Which other sheets belong to this general plan?',
 'A/093':'Two plans are filed separately. Both have photographs.',
 'A/094':'Both elevations have their own entries. These sheets date from 1841.',
 'F/074/1':'On the fourth photograph, start with the highest digit. Step down.',
 'F/074/2':'On the second photograph, start with the lowest digit. Babbage crosses out “down” and writes “up”.',
 'S/1/03':'Handwritten page 154 concerns multiplication. On page 179 look for “Registering Quotient”. In the export this is photograph 159.',
 'X/010':'A late sheet on the anticipating carriage. It needs a separate enquiry.'
}
const fmt = n => n.toLocaleString('en-GB')
const counted = (n,word) => fmt(n)+' '+word+(n===1?'':'s')
const code = r => r.n.replace(/^BAB\//,'')
const series = r => r.n.split('/')[1] || ''
const norm = text => text.toLowerCase().replace(/\b([a-z])\s*[./-]?\s*(\d{1,3})(?!\d)/g,
  (_,s,n)=>s+'/'+n.padStart(3,'0')).replace(/\s+/g,' ').trim()
const children = new Map(), index = new Map()
const fields = ['find','series','state']
let records, trail, scope, limit
function article(row) {
  const out=node('article'), id=code(row)
  const num=anchor(row.n,'#ref='+id)
  num.className='reference'
  const body=node('div'), detail=node('div',null,'meta')
  body.append(node('h3',row.title))
  if (notes[id]) body.append(node('p',notes[id]))
  if (row.date) detail.append(node('span',row.date))
  const kids=children.get(row.n)||[]
  if (kids.length>0 && kids.length<=5) {
    for (const child of kids) detail.append(anchor(code(child),'#ref='+code(child)))
  } else if (kids.length) detail.append(anchor('Browse '+fmt(kids.length)+' entries','#ref='+id))
  if (row.parent && row.parent!=='BAB') detail.append(anchor('Up to '+row.parent.slice(4),'#ref='+row.parent.slice(4)))
  body.append(detail)
  const right=node('div',null,'figures')
  const count=row.images+row.restricted
  right.append(node('small',row.state==='listed'?counted(count,'photograph'):titles[row.state]))
  const museum=anchor('Museum ↗','https://collection.sciencemuseumgroup.org.uk/documents/'+row.uid)
  museum.target='_blank'; museum.rel='noopener'
  museum.setAttribute('aria-label','Open '+row.n+' at the museum in a new tab')
  right.append(museum)
  out.append(num,body,right)
  return out
}
function draw(append=false) {
  const terms=norm(get('find').value).split(' ').filter(Boolean)
  const items=scope.filter(r=>(!get('series').value||series(r)===get('series').value)
    && (!get('state').value||r.state===get('state').value)&&terms.every(t=>r.search.includes(t)))
  const total=items.reduce((a,r)=>a+r.images+r.restricted,0)
  get('total').textContent=counted(items.length,'record')+' · '+counted(total,'photograph')
  const start=append?limit:0
  limit=start+24
  if (!append) get('items').replaceChildren()
  get('items').append(...items.slice(start,limit).map(article))
  if (!items.length) get('items').append(node('p','No records match these filters. Try a shorter word or clear the filters.'))
  get('more').hidden=items.length<=limit
  if (append) get('items').children[start]?.querySelector('a').focus()
}
function restore(scroll=false) {
  const p=new URLSearchParams(location.hash.slice(1))
  const id=p.get('ref'), parent=index.get(id)
  trail=Object.hasOwn(routes,p.get('trail'))?p.get('trail'):''
  scope=records
  if (parent) scope=[parent,...(children.get(parent.n)||[])]
  else if (routes[trail]?.[1]) scope=routes[trail][1].map(n=>index.get(n))
  for (const f of fields) get(f).value=p.get(f)||''
  if (trail==='books') get('series').value='S'
  if (trail==='notation') get('series').value='F'
  if (trail==='gaps') get('state').value='enquire'
  for (const b of document.querySelectorAll('[data-trail]')) b.setAttribute('aria-pressed',String(trail===b.dataset.trail))
  const context=get('context')
  context.textContent=parent?'Showing '+parent.n+' and any entries immediately beneath it.':routes[trail]?.[0]||''
  context.hidden=!context.textContent
  draw()
  if (scroll) get('guide').scrollIntoView()
}
function edit() {
  const p=new URLSearchParams()
  for (const f of fields) if(get(f).value) p.set(f,get(f).value)
  if (routes[trail]?.[1]) p.set('trail',trail)
  history.replaceState(null,'','#'+p)
  restore()
}
async function begin() {
  const r=await fetch('data/catalogue.json'+MARK)
  if (!r.ok) throw Error(r.status)
  records=await r.json()
  for (const row of records) {
    index.set(code(row),row)
    if (!children.has(row.parent)) children.set(row.parent,[])
    children.get(row.parent).push(row)
    row.search=norm([row.n,row.uid,row.title,row.date,notes[code(row)]||''].join(' '))
    if(row.n.length===5) get('series').add(new Option(series(row)+' · '+row.title,series(row)))
  }
  for(const [id,title] of Object.entries(titles))get('state').add(new Option(title,id))
  for (const b of document.querySelectorAll('[data-trail]')) b.onclick=()=>{location.hash='trail='+b.dataset.trail}
  for(const f of fields) get(f).addEventListener(f==='find'?'input':'change',edit)
  get('clear').onclick=()=>{history.pushState(null,'',location.pathname+location.search); restore(); get('find').focus()}
  get('more').onclick=()=>draw(true)
  window.addEventListener('hashchange',()=>restore(location.hash.includes('=')))
  restore(location.hash.includes('='))
}
begin().catch(()=>{get('total').replaceChildren(anchor('Browse the museum catalogue directly','https://collection.sciencemuseumgroup.org.uk/documents/aa110000003'))})
