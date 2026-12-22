import {pipelines,simulate} from './pipelines.js'
import {workflows} from './workflows.js?v=signals04'

export function setupSystems({defaultSystem,ic, project, openLab, onReferralExample}) {
 const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)]
 const board=$('#diagram'), svg=$('#links'), panel=$('#systems')
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const compact=matchMedia('(max-width: 640px)')
 const buttons=all('[data-system]'), more=$('#otherSystems')
 const selected={referral:0}
 const lane=()=>Object.hasOwn(pipelines,id)
 const valid=key=>Object.hasOwn(pipelines,key)||Object.hasOwn(workflows,key)
 let id,model,step,steps,nodes,stage,timer=null,paused=false,visible=true
 const branch=()=>selected[id]||0
 const data=()=>model.branches[branch()]
 const button=$('#trace')
 function setControl(){
  const last=step===steps.length-1
  button.innerHTML=timer?ic('pause')+'Pause':reduced.matches?ic('arrow-right')+(last?'Restart':'Next step'):ic(last?'rotate-ccw':'play')+(last?'Run again':paused?'Resume':'Run simulation')
  $('#position').textContent=step<0?'Overview':String(step+1).padStart(2,'0')+' / '+String(steps.length).padStart(2,'0')
  $('#prevStep').disabled=step<=0
  $('#nextStep').disabled=last
  panel.classList.toggle('playing',!!timer)
  panel.classList.toggle('paused',paused&&!timer)
 }
 function stop(keep=false){
  if(timer)clearInterval(timer)
  timer=null;paused=keep
  setControl()
 }
 function renderStep(i,manual=true){
  if(manual)stop()
  step=i
  const current=steps[i]
  const info=step<0?{phase:'How it works',label:model.question,text:model.intro}:nodes[current]
  for(const b of all('#vertices button')){
    b.setAttribute('aria-pressed',b.dataset.node===current)
    b.classList.toggle('traversed',steps.slice(0,Math.max(0,step)).includes(b.dataset.node))
  }
  $('#insight').innerHTML='<span class="stage">'+info.phase+'</span><h4>'+info.label+'</h4><p>'+info.text+'</p>'
  stage=current
  markPaths()
  setControl()
 }
 function showDetail(){
  const reader=$('#insight').getBoundingClientRect(), top=board.getBoundingClientRect().top
  if (reader.bottom>innerHeight&&top>14){
    const target=Math.min(Math.max(0,top-10),reader.bottom-innerHeight+26)
    window.scrollBy({top:target,behavior:reduced.matches?'instant':'smooth'})
  }
 }
 function run(){
  showDetail()
  if(timer){stop(true);return}
  if(reduced.matches){renderStep((step+1)%steps.length);return}
  if(!paused||step===steps.length-1)renderStep(0)
  timer=setInterval(()=>{
    if(!visible||document.hidden){stop(true);return}
    if(step<steps.length-1)renderStep(step+1,false)
    if(step===steps.length-1)stop()
  },3000)
  setControl()
 }
 function markPaths(){
  for(const edge of svg.querySelectorAll('g[data-from]')){
   const from=edge.dataset.from,to=edge.dataset.to
   const done=steps.includes(from)&&steps.includes(to)&&steps.indexOf(from)<step
   const moving=from===stage&&steps.includes(to)
   edge.classList.toggle('visited',done)
   edge.classList.toggle('live',moving)
   edge.classList.toggle('route',steps.includes(from)&&steps.includes(to))
  }
 }
 function connect(){
  const r=board.getBoundingClientRect()
  if(!r.width||!r.height)return
  const vertical=compact.matches
  const points={}
  for(const b of all('#vertices button')){
   const a=b.querySelector('.port').getBoundingClientRect()
   points[b.dataset.node]=[a.x-r.x+a.width/2,a.y-r.y+a.height/2]
  }
  const edges=[]
  function link(from,to,turn='normal'){
   const [x,y]=points[from],[a,b]=points[to]
   const h=(a+x)/2,v=(b+y)/2
   let c=vertical?'C'+[x,v,a,v,a,b]:'C'+[h,y,h,b,a,b]
   if(turn==='return')c=vertical?'C'+[-.06*r.width,y,-.08*r.width,b,a,b]:'Q'+[a,y,a,b]
   if(turn==='loop')c=vertical?'L'+[a,b]:'C'+[x,r.height*.90,a+25,r.height*.90,a,b]
   const d='M'+x+','+y+' '+c
   edges.push('<g data-from="'+from+'" data-to="'+to+'" class="'+turn+'"><path class="rail" d="'+d+'"/><path pathLength="100" class="current" d="'+d+'"/></g>')
  }
  if(lane()){
   for(let i=0;i<5;i++)link('stage'+i,'stage'+(i+1))
   svg.innerHTML=edges.join('')
   markPaths()
   return
  }
  for(let i=0;i<3;i++)link('input'+i,'hub')
  model.branches.forEach((_,i)=>{link('hub','path'+i);link('path'+i,'output')})
  if(model.feedback){link('output','feedback','loop');link('feedback','hub','return')}
  svg.innerHTML=edges.join('')
  markPaths()
 }
 function draw(){
  const vertical=compact.matches
  const positions=(i,total)=>total===2?[25,75][i]:[14,50,86][i]
  const slots={}
  if(lane()){
   const layout=vertical?[[23,11],[77,11],[77,44],[23,44],[23,78],[77,78]]:[[14,22],[50,22],[86,22],[86,68],[50,68],[14,68]]
   all('#vertices button').forEach((b,i)=>{b.style.left=layout[i][0]+'%';b.style.top=layout[i][1]+'%'})
   connect()
   return
  }
  const cy=model.feedback?42:48
  for(let i=0;i<3;i++)slots['input'+i]=vertical?[positions(i,3),9]:[10,[12,41,70][i]+(model.feedback?0:7)]
  slots.hub=vertical?[50,33]:[37,cy]
  model.branches.forEach((_,i)=>{
   const col=positions(i,model.branches.length)
   slots['path'+i]=vertical?[col,57]:[64,cy+(col-50)*.81]
  })
  slots.output=vertical?[50,83]:[90,cy]
  if(model.feedback)slots.feedback=vertical?[14,83]:[37,83]
  for(const b of all('#vertices button')){
    const [x,y]=slots[b.dataset.node]
    b.style.left=x+'%';b.style.top=y+'%'
  }
  connect()
 }
 function selectExample(index,target,notify=true){
  if(timer)stop()
  selected[id]=index
  const route='path'+index
  steps=['input0','input1','input2','hub',route,'output']
  if(model.feedback)steps.push('feedback')
  const [,,,,output,result]=data()
  nodes.output={label:output,text:result,phase:'Outcome'}
  const out=$('[data-node="output"]')
  out.querySelector('.label').textContent=output
  all('#examples button').forEach((b,i)=>b.setAttribute('aria-pressed',i===index))
  all('.vertex.branch').forEach((el,i)=>el.classList.toggle('chosen',i===index))
  renderStep(target==='route'?4:target??-1)
  if(notify)showDetail()
  if(notify&&id==='referral')onReferralExample(index)
 }
 function pipelineExample(n,clicked=false){
  if(timer)stop()
  selected[id]=n
  const {steps:rows,stop:halt,highlight}=simulate(id,n)
  steps=[];nodes={}
  $('#vertices').innerHTML=rows.map(([label,icon,text],i)=>{
   const key='stage'+i,skipped=halt!==-1&&i>halt
   if(!skipped)steps.push(key)
   const phase=halt===i?'Run stopped':i===5?'Complete':'Step 0'+(i+1)
   nodes[key]={label,text,phase}
   return '<button class="vertex runNode '+(halt===i?'halt':i===5?'resultNode':'')+'" data-node="'+key+'" '+(skipped?'disabled':'')+'><span class="port">'+ic(icon)+'</span><span class="label">0'+(i+1)+' · '+label+'</span></button>'
  }).join('')
  all('#vertices button').forEach((b,i)=>b.onclick=()=>{renderStep(i);showDetail()})
  all('#examples button').forEach((b,i)=>b.setAttribute('aria-pressed',i===n))
  renderStep(clicked?highlight:-1)
  draw()
  if(clicked)showDetail()
 }
 function display(key){
  if(!valid(key))return
  if(timer)stop()
  id=key;model=lane()?pipelines[key]:workflows[key];panel.dataset.workflow=key
  const menuKey=lane()?'platform':key
  $('#lanes').hidden=!lane()
  all('[data-lane]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.lane===key))
  buttons.forEach(b=>b.setAttribute('aria-pressed',b.dataset.system===menuKey))
  more.value=buttons.some(b=>b.dataset.system===menuKey)?'':key
  more.parentElement.classList.toggle('picked',!!more.value)
  $('#mapTitle').textContent=model.name
  $('#mapStatus').textContent=model.status+' · Simulation'
  if(lane()){
   $('#examples').innerHTML='<span>Scenario</span>'+model.cases.map((c,i)=>'<button data-example="'+i+'">'+c+'</button>').join('')
   all('#examples button').forEach((b,i)=>b.onclick=()=>pipelineExample(i,true))
   const open=$('#mapMore')
   open.innerHTML=(id==='platform'?'Explore the case study':'Why separate pipelines?')+' '+ic('arrow-up-right')
   open.href=$('#decisions a[href^="pipelines.html"]').href
   if(id==='platform')open.href=$('.featureCopy a[href^="platform.html"]').href
   open.onclick=null
   pipelineExample(branch())
   return
  }
  $('#examples').innerHTML='<span>Example</span>'+model.branches.map(([name],i)=>'<button data-example="'+i+'">'+name+'</button>').join('')
  $('#examples').querySelectorAll('button').forEach((b,i)=>b.onclick=()=>selectExample(i,'route'))
  const open=$('#mapMore')
  open.innerHTML=model.button+' '+ic(model.url?.startsWith('#')?'arrow-down':'arrow-up-right')
  open.href=model.url||'#projects'
  open.onclick=e=>{
   if(id==='referral'){e.preventDefault();openLab(branch());return}
   
   if(id==='parallel'){$('#methods').open=true;return}
   e.preventDefault();project(id,branch())
  }
  nodes={}
  function add(key,arr,phase,type){
   const [label,icon,text]=arr
   nodes[key]={label,text,phase}
   return '<button data-node="'+key+'" class="vertex '+type+'"><span class="port">'+ic(icon)+'</span><span class="label">'+label+'</span></button>'
  }
  let markup=model.sources.map((n,i)=>add('input'+i,n,'Input 0'+(i+1),'source')).join('')
  markup+=add('hub',model.hub,'Decision','gate')
  markup+=model.branches.map(([,label,icon,text],i)=>add('path'+i,[label,icon,text],'Branch','branch')).join('')
  markup+=add('output',[data()[4],'arrow-up-right',data()[5]],'Outcome','resultNode')
  if(model.feedback)markup+=add('feedback',model.feedback,'Feedback loop','returnNode')
  $('#vertices').innerHTML=markup
  all('.vertex').forEach(b=>b.onclick=()=>{
   const key=b.dataset.node
   if(key.startsWith('path'))selectExample(+key.slice(4),'route')
   else {renderStep(steps.indexOf(key));showDetail()}
  })
  selectExample(branch(),-1,false)
  draw()
 }
 function switchSystem(key,scroll=false){
  if(!valid(key))return
  if(!scroll)history.replaceState(history.state,'','#systems/'+key)
  if(key==='referral'&&scroll)selected.referral=Number(document.querySelector('[data-scene][aria-pressed="true"]')?.dataset.scene||0)
  display(key)
  if(scroll)$('#maps').scrollIntoView({block:'start'})
 }
 buttons.forEach(b=>b.onclick=()=>switchSystem(b.dataset.system))
 more.onchange=()=>switchSystem(more.value)
 $('#prevStep').onclick=()=>{renderStep(Math.max(0,step-1));showDetail()}
 $('#nextStep').onclick=()=>{renderStep(Math.min(steps.length-1,step+1));showDetail()}
 button.onclick=run
 all('[data-lane]').forEach(b=>b.onclick=()=>switchSystem(b.dataset.lane))
 display(defaultSystem)
 const view=new IntersectionObserver(([entry])=>{
  visible=entry.isIntersecting
  panel.classList.toggle('inView',visible)
  if(!visible&&timer)stop(true)
 })
 view.observe(board)
 new ResizeObserver(draw).observe(board)
 compact.addEventListener('change',draw)
 reduced.addEventListener('change',()=>stop())
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&timer)stop(true)})
 return {setDefault:display,open:key=>switchSystem(key,true),syncReferral:i=>{
   selected.referral=i
   if(id==='referral')selectExample(i,'route',false)
 }}
}
