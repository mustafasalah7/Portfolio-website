const $=s=>document.querySelector(s)
const root=$('.reportWindow'),board=$('#reportCanvas'),range=$('#splitView'),under=$('.blueprint'),lens=$('#lens')
const all=s=>[...document.querySelectorAll(s)]
const rows=[
 ['Daily performance','MTD','Target','Gap','Status','Source'],
 ['Booked revenue','$166,600','$190,100','−$23,500','87.7%','Orders'],
 ['Paid orders','216','','','','Orders'],
 ['Unit price','$771','','','','Formula'],
 ['Referral share','12.7%','18.0%','−5.3 pp','','Referrals'],
 ['Forecast','$200,100','$190,100','+$10,000','105.3%','Forecast'],
 ['Operating days','25','30','−5','','Calendar'],
 ['','','','','',''],
 ['Orders by team','North','South','Total','',''],
 ['Paid orders','129','87','216','',''],
 ['Revenue','$98,900','$67,700','$166,600','',''],
 ['','','','','',''],
 ['Sales funnel','North','South','','','Total'],
 ['April cohort','','','','','MTD'],
 ['Leads',631,498,'','',1129],
 ['Bookings',501,387,'','',888],
 ['Attended',242,194,'','',436],
 ['Paid',78,66,'','',144],
 ['Leads to paid','12.4%','13.3%','','','12.8%']
]
$('.worksheet').innerHTML=[['A','B','C','D','E','F'],...rows].map((row,i)=>
  `<div class="sheetRow ${[1,9,13].includes(i)?'groupRow':''}"><span>${i||''}</span>${row.map(v=>`<span>${v}</span>`).join('')}</div>`
).join('')
const items=[
 {name:'Data checks',x:83,y:12,eq:'22 inputs',line:'Schema · Date · Totals',body:'Before publication, I check the structure and freshness of 22 inputs, look for duplicate records and reconcile totals. An integrity failure stops the release.'},
 {name:'Forecast',x:48,y:31,eq:'+$10,000',line:'$200.1k − $190.1k',body:'Compare the projected month-end result with the target. A forecast above target can still leave a gap in cash already collected.'},
 {name:'Unit price',x:86,y:53,eq:'$771',line:'$166,600 ÷ 216',body:'Divide revenue by all paid orders. This view counts 216 orders across the business. The funnel below uses a narrower group.'},
 {name:'Attendance',x:44,y:72,eq:'49.1%',line:'436 ÷ 888',body:'Of the 888 learners with bookings, 436 attended. A booking alone does not establish attendance.'},
 {name:'Conversion',x:84,y:80,eq:'12.8%',line:'144 ÷ 1,129',body:'For this funnel, divide 144 paid orders by 1,129 leads in the same cohort. Using all 216 paid orders here would mix populations.'}
]
const captions={
 before:['Manual workbook','A reconstruction of the old process. Update pivots, take screenshots and send them to the group. A new question often meant rebuilding the report.'],
 after:['Shared dashboard','I encoded the metric definitions once. The same daily workflow now validates the input data, builds 16 views and distributes a link automatically.'],
 split:['Workbook / Dashboard','Both views show the same figures. The dashboard keeps the forecast, team filters and conversion rates together so a manager can investigate a gap directly.']
}
const modes=all('[data-mode]'),menu=$('#inspectors'),hint=$('#reportHint'),guide=hint.textContent
const message=(name,body)=>{$('#reportMessage').innerHTML=`<b>${name}</b><p>${body}</p>`}
menu.innerHTML=items.map((x,i)=>`<button data-lookup="${i}">${x.name}</button>`).join('')
let current=-1
function inspect(i,x=items[i].x,y=items[i].y){
 const row=items[i]
 board.style.setProperty('--x',x+'%');board.style.setProperty('--y',y+'%')
 if(i===current)return
 current=i
 $('.specs').innerHTML=`<span>${row.name}</span><b>${row.eq}</b>${row.line}`
 all('[data-lookup]').forEach((el,j)=>el.setAttribute('aria-pressed',j===i))
 message(row.name+' · '+row.eq,row.body)
}
function move(){
 const v=+range.value
 root.style.setProperty('--split',v+'%')
 range.setAttribute('aria-valuetext',v+'% workbook, '+(100-v)+'% dashboard')
}
function mode(k){
 const split=k==='split',scan=k==='inspect'
 modes.forEach(el=>el.setAttribute('aria-pressed',el.dataset.mode===k))
 root.dataset.current=k
 range.hidden=$('#cut').hidden=!split
 menu.hidden=under.hidden=lens.hidden=!scan
 range.value={before:100,after:0,split:44,inspect:0}[k]
 move()
 $('.resultShot').setAttribute('aria-hidden',k==='before')
 hint.textContent=scan?'Move across the dashboard or select a metric below to inspect the calculation.':guide
 $('#modeTag').textContent=scan?'X-ray':captions[k][0]
 if(scan){current=-1;inspect(3)}
 else message(...captions[k])
}
range.oninput=move
modes.forEach(b=>b.onclick=()=>mode(b.dataset.mode))
all('[data-lookup]').forEach(b=>b.onclick=()=>inspect(+b.dataset.lookup))
function scanPoint(e){
 if(root.dataset.current!=='inspect')return
 const r=board.getBoundingClientRect()
 const x=Math.max(14,Math.min(86,100*(e.clientX-r.x)/r.width)),y=Math.max(19,Math.min(81,100*(e.clientY-r.y)/r.height))
 const distances=items.map(item=>Math.hypot(item.x-x,(item.y-y)*.84))
 inspect(distances.indexOf(Math.min(...distances)),x,y)
}
board.addEventListener('pointermove',e=>{if(e.pointerType==='mouse')scanPoint(e)})
board.addEventListener('click',scanPoint)
mode('split')
