// Only the catalogue and view numbers are requested from this site. Museum records open when followed.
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
  enquire:'Still missing', elsewhere:'See another record', unused:'Unused number', absent:'Volume in doubt'
}
const routes = {
  first:['The first two drawings are the subjects of a research enquiry. The export has no image under the other three. We found drawing 28 under 27.', ['A/042','A/053','D/015','L/003','A/143']],
  multiplication:['Two December sheets reverse the order. The July control diagrams came later. Compare the dates before combining their instructions.', ['F/074/1','F/074/2','S/1/03','F/089','F/094','F/093/1','F/093/2','F/093/3','F/097','A/041','A/046','A/048']],
  division:['Read the worked cases on the second view of each sheet of Notation 75. Compare pages 178 and 179 of Sketch Book III with the June drawing. The instructions for barrels and cards came later.', ['F/075/1','F/075/2','S/1/03','A/050','A/051','F/087','F/093/2','F/096/1','F/098','F/067','F/071']],
  later:['The plan and elevation refer to the notebook. The July divisions test the choice. By September Babbage has two alternating sets. Compare the December proposal for a single set.', ['A/082','A/083','A/084','S/1/03','F/161','F/161/1','F/161/2','F/161/3','F/161/4','F/162','F/163/1','F/163/2','F/163/3','F/167/1','F/169','F/176','F/177','F/178','F/179']],
  dates:['Of 664 records that gave a single comparable day, twelve give a different date in each field. We preserve both. See the reading guide for the inscriptions.'],
  elsewhere:['Follow the reference in each entry. A photograph kept under one number is only counted there.'],
  notation:['The signs describe what must move and when. A photograph may show just one detail of a sheet.'],
  books:['Each book has many photographs. Use the number written on the page to follow references.'],
  gaps:['We have yet to locate a photograph for these 54 records. We counted groups, unused numbers, the doubtful volume and records with leads elsewhere separately.']
}
const notes = {
 'A/042':'Sketch 13 places five barrels and the mill on one plan. We want to see how the mill connects to the drive.',
 'A/053':'Where do the axes stand? We also need to identify the additional small sheet.',
 'A/028':'The sheet is under A/027. Look for number 28 at the upper left and the date 16 March 1836.',
 'A/027':'View 2 in export order is drawing 28. The museum’s image order can differ.',
 'F/075/1':'The head starts at 87,309. See the additional turns 26 and 35 on the second view, then the timing in view 4.',
 'F/075/2':'The last zero takes two turns. In view 2, look below turn 33 for the note about turn 3.',
 'F/163/1':'Look for 04321 and the signed choices on view 3. View 2 explains the marks.',
 'F/167/1':'In view 4, columns 41–44 show two sets, each with a number side and a complement side.',
 'F/178':'One set. View 1 gives the rule when the remainder is negative.',
 'S/1/13':'The early notebook called Volume I in the subject list. Compare pages 30, 87 and 118.',
 'A/051':'The upper panel is dated 19 June 1838. Another part is dated 31 August 1837.',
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
const fields = ['find','series','state','size']
let study = Object.create(null)
function size(row) {
  const count=study[code(row)]?.length||0
  if(!row.images) return 'none'
  return count===row.images?'complete':count?'mixed':'preview'
}
function label(row) {
  if(!row.images)return ''
  if(size(row)==='preview')return 'Previews only'
  if(size(row)==='complete')return row.images===1?'Study copy':'All at study size'
  return study[code(row)].length+' at study size'
}
let records, trail, scope, limit
function article(row) {
  const out=node('article'), id=code(row)
  const num=anchor(row.n,'#ref='+id)
  num.className='reference'
  const body=node('div'), detail=node('div',null,'meta')
  body.append(node('h3',row.title))
  if (notes[id]) body.append(node('p',notes[id]))
  if (row.date) detail.append(node('span',row.date))
  if (row.dateValue) {
    detail.append(node('span','Date field '+row.dateValue))
    detail.append(anchor('Compare the inscription','evidence.html#date-'+id.replaceAll('/','-')))
  }
  for(const link of row.follow||[])detail.append(anchor('See '+link.slice(4),'#ref='+link.slice(4)))
  if(size(row)==='mixed'){
    const views=node('details',null,'ordinal')
    views.append(node('summary','Study views'),node('p',study[id].join(', ')+' in export order. Other views are previews.'))
    body.append(views)
  }
  const kids=children.get(row.n)||[]
  if (kids.length>0 && kids.length<=5) {
    for (const child of kids) detail.append(anchor(code(child),'#ref='+code(child)))
  } else if (kids.length) detail.append(anchor('Browse '+fmt(kids.length)+' entries','#ref='+id))
  if (row.parent && row.parent!=='BAB') detail.append(anchor('Up to '+row.parent.slice(4),'#ref='+row.parent.slice(4)))
  body.append(detail)
  const right=node('div',null,'figures')
  const count=row.images+row.restricted
  right.append(node('small',row.state==='listed'?counted(count,'photograph'):titles[row.state]))
  if(row.images)right.append(node('small',label(row),'held'))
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
    && (!get('state').value||r.state===get('state').value)
    && (!get('size').value||get('size').value===size(r)||(get('size').value==='study'&&study[code(r)]))
    &&terms.every(t=>r.search.includes(t)))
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
  if (trail==='elsewhere') get('state').value='elsewhere'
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
  history.replaceState(null,'',location.pathname+location.search+(String(p)?'#'+p:''))
  restore()
}
async function begin() {
  const [r,v]=await Promise.all([fetch('data/catalogue.json'+MARK),fetch('data/study.json'+MARK)])
  if (!r.ok||!v.ok) throw Error('Index not available')
  records=await r.json()
  study=await v.json()
  routes.dates.push(records.filter(row=>row.dateValue).map(code))
  for (const row of records) {
    index.set(code(row),row)
    if (!children.has(row.parent)) children.set(row.parent,[])
    children.get(row.parent).push(row)
    row.search=norm([row.n,row.uid,row.title,row.date,row.dateValue||'',notes[code(row)]||''].join(' '))
    if(row.n.length===5) get('series').add(new Option(series(row)+' · '+row.title,series(row)))
  }
  for(const [id,title] of Object.entries(titles))get('state').add(new Option(title,id))
  for (const b of document.querySelectorAll('[data-trail]')) b.onclick=()=>{
    if(location.hash==='#trail='+b.dataset.trail)restore(true)
    else location.hash='trail='+b.dataset.trail
  }
  for(const f of fields) get(f).addEventListener(f==='find'?'input':'change',edit)
  get('clear').onclick=()=>{history.pushState(null,'',location.pathname+location.search); restore(); get('find').focus()}
  get('more').onclick=()=>draw(true)
  window.addEventListener('hashchange',()=>restore(location.hash.includes('=')))
  restore(location.hash.includes('='))
}
begin().catch(()=>{get('total').replaceChildren(anchor('Browse the museum catalogue directly','https://collection.sciencemuseumgroup.org.uk/documents/aa110000003'))})
