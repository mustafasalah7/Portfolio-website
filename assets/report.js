const $=s=>document.querySelector(s)
const root=$('.reportWindow'),board=$('#reportCanvas'),range=$('#splitView'),under=$('.blueprint'),lens=$('#lens')
const all=s=>[...document.querySelectorAll(s)]
const rows=[
 ['Daily performance','Actual','Target','Gap','Status','Source'],
 ['Sales GMV','10,816,564','12,500,000','−1,683,436','86.5%','Orders'],
 ['Plan to date','10,139,233','','+677,331','106.7%','Plan'],
 ['Remaining GMV','2,629,232','','','','Model'],
 ['Referral share','18.8%','18.0%','+0.8 pp','','Referrals'],
 ['Forecast','13,445,796','12,500,000','+945,796','107.6%','Model'],
 ['Calendar days','25','30','−5','','Calendar'],
 ['','','','','',''],
 ['Sales teams','Region','Vs plan','','',''],
 ['North 06','North','+86.4K','','',''],
 ['West 06','West','−40.3K','','',''],
 ['','','','','',''],
 ['April funnel','Learners','Stage rate','','',''],
 ['April cohort','Day 25','','','',''],
 ['Registered','69,267','100%','','',''],
 ['Booked','51,858','74.9%','','',''],
 ['Attended','30,657','59.1%','','',''],
 ['Paid','8,086','26.4%','','',''],
 ['Leads to paid','11.7%','','','','Formula']
]
$('.worksheet').innerHTML=[['A','B','C','D','E','F'],...rows].map((row,i)=>
  `<div class="sheetRow ${[1,9,13].includes(i)?'groupRow':''}"><span>${i||''}</span>${row.map(v=>`<span>${v}</span>`).join('')}</div>`
).join('')
const items=[
 {name:'Target',x:46,y:32,eq:'86.5%',line:'10.82M ÷ 12.50M',body:'Compare all sales GMV earned so far with the full monthly target. This differs from progress against the plan through April 25.'},
 {name:'Forecast',x:68,y:32,eq:'$13.45M',line:'10.82M + 2.63M',body:'Add revenue already earned to the remaining projected value. The model estimates the remaining five days separately.'},
 {name:'Vs plan',x:78,y:56,eq:'+$677,331',line:'Actual − plan to date',body:'Subtract the plan through April 25 from earned GMV. The business is ahead of its daily plan even though it has yet to hit its full-month target.'},
 {name:'Referral share',x:90,y:32,eq:'18.8%',line:'+0.8 pp vs goal',body:'Compare the referral share with the 18% goal. This is a difference of 0.8 percentage points.'},
 {name:'Conversion',x:34,y:80,eq:'11.7%',line:'8,086 ÷ 69,267',body:'Of the learners registered in April, 8,086 paid by day 25. Sales from customers who registered in earlier months are excluded from this conversion rate.'}
]
const captions={
 before:['Manual workbook','A reconstruction of the old process. Update pivots, take screenshots and send them to the group. A new question often meant rebuilding the report.'],
 after:['Shared dashboard','I encoded the metric definitions once. The same daily workflow now validates the input data, refreshes the views and distributes a link automatically.'],
 split:['Workbook / Dashboard','Both views use the same synthetic figures. Compare month-to-date performance with the forecast, then investigate the teams behind the total.']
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
