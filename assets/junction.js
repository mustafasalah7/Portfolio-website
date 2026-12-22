import {inside} from './agents.js'
import {animate,NumberFlow} from './ui.js?v=signals04'
import {projects,modes,examples} from './work.js?v=signals04'
import {setupSystems} from './systems.js?v=signals04'
import './art.js?v=signals04'
import {setupCinema} from './cinema.js?v=signals04'
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)]
const ic=n=>`<svg class="ico" aria-hidden="true"><use href="assets/icons.svg#${n}"/></svg>`
function icons(el=document){el.querySelectorAll('[data-i]').forEach(i=>i.outerHTML=ic(i.dataset.i))}
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const show=el=>{if(!reduced.matches)animate(el,{opacity:[.35,1],y:[5,0]},{duration:.32,ease:'easeOut'})}
const updateTime=()=>$('#localTime').textContent=new Intl.DateTimeFormat('en-GB',{timeZone:'Africa/Cairo',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(new Date())+' local time'
icons();updateTime();setInterval(updateTime,30000)
setupCinema({ic,reduced})
const menu=$('.menu')
function expand(on){
 menu.setAttribute('aria-expanded',on);menu.innerHTML=ic(on?'x':'menu');$('#nav').classList.toggle('open',on)
}
menu.onclick=()=>expand(menu.getAttribute('aria-expanded')==='false')
document.addEventListener('click',e=>{
 if(menu.getAttribute('aria-expanded')==='true'&&!e.composedPath().includes(menu)&&!e.target.closest('#trackMenu summary'))expand(false)
})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.getAttribute('aria-expanded')==='true'){expand(false);menu.focus()}})

const dialog=$('#detail'),content=$('#content')
function modal(title,kicker,html,kind='project'){
 dialog.dataset.kind=kind
 content.innerHTML='<div class="overline">'+kicker+'</div><h2 id="dlgtitle">'+title+'</h2><div class="pane">'+html+'</div>'
 dialog.showModal()
 dialog.scrollTop=0
 show(content)
}
dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
dialog.onclose=()=>{if(!dialog.open){content.querySelector('video')?.pause();content.replaceChildren()}}
$('#career').onclick=()=>{
 modal('My expertise','Mustafa Mahmoud · Cairo, Egypt',$('#journey').innerHTML)
 content.querySelector('[data-jump]').onclick=()=>dialog.close()
}
$$('[data-film]').forEach(b=>b.onclick=()=>{
 modal('Operational Intelligence Platform','The Signal · 60 seconds · Synthetic data','<video controls playsinline preload="auto" poster="assets/signal-poster.jpg" aria-label="The Signal, a tour of Revenue Analytics"><source media="(max-width: 800px)" src="assets/signal-720p.mp4" type="video/mp4"><source src="assets/signal-1080p.mp4" type="video/mp4"></video><a class="textlink" href="'+$('.featureCopy a[href^="platform.html"]').getAttribute('href')+'">Read case study '+ic('arrow-up-right')+'</a>','film')
 content.querySelector('video').play().catch(()=>{})
})
const shots=[['overview','Sales overview'],['drivers','Revenue drivers'],['forecasting','Forecasting'],['funnel','Conversion funnel'],['retention','Customer success'],['marketing','Marketing'],['messaging','Messaging']]
let shot=0
function pick(n){
 shot=(n+shots.length)%shots.length
 const [slug,name]=shots[shot]
 for(const img of $$('#preview, #detail .fullShot')){
   img.src='assets/view-'+slug+'.jpg'
   img.alt=name+' · Synthetic data'
 }
 for(const label of $$('#shotName, #detail .shotName'))label.textContent='0'+(shot+1)+' / 07    '+name
}
function move(b){b.onclick=()=>pick(shot+(b.hasAttribute('data-prev')?-1:1))}
$$('[data-prev],[data-next]').forEach(move)
$('.expand').onclick=()=>{
 modal('Dashboard tour','Synthetic data','<div class="zoom"><img class="fullShot" alt=""></div><div class="row shotNav"><button data-prev aria-label="Previous screen">←</button><span class="shotName" aria-live="polite"></span><button data-next aria-label="Next screen">→</button></div>','tour')
 $$('#detail [data-prev],#detail [data-next]').forEach(move)
 $('.fullShot').onclick=e=>e.target.classList.toggle('native')
 pick(shot)
}
dialog.addEventListener('keydown',e=>{
 if(dialog.dataset.kind==='tour'&&['ArrowLeft','ArrowRight'].includes(e.key))pick(shot+(e.key==='ArrowLeft'?-1:1))
})
pick(0)
$$('[data-panel]').forEach(b=>b.onclick=()=>{
 $$('[data-panel]').forEach(el=>el.setAttribute('aria-pressed',el===b))
 $('#tour').hidden=b.dataset.panel!=='tour'
 $('#poster').hidden=!$('#tour').hidden
 show($('#tour').hidden?$('#poster'):$('#tour'))
})

// Keep focused links shareable and select the matching CV without burying the flagship.
let systems,activeFocus
const picker=$('#chooseTrack'),basePitch=$('.promise').textContent
const tracks={
 revops:{pitch:'I build revenue platforms that help commercial teams forecast sales, investigate gaps and decide where to focus.',workflow:'platform',cta:'Explore revenue analytics',to:'#showcase'},
 analytics:{pitch:'I build revenue pipelines that reconcile sales data, validate forecasts and keep daily refreshes independent of software releases.',workflow:'platform',cta:'Run a data pipeline',to:'#systems/platform'},
 automation:{pitch:'I connect CRM tools, warehouse data and AI agents to review sales calls, recommend lead allocation and automate reporting.',workflow:'coaching',cta:'Try AI coaching',project:'coaching'},
 product:{pitch:'I design how AI agents guide customers from a first message to a personalized plan or a conversation with an adviser.',workflow:'product',cta:'Try AI prototype',project:'product'}
}
function choose(key){
 const specific=Object.hasOwn(tracks,key)
 activeFocus=specific?key:'revops'
 const track=tracks[activeFocus],cv=modes[activeFocus]
 document.documentElement.dataset.track=activeFocus
 picker.value=activeFocus
 for(const a of $$('.cvTracks a')){
  if(a.search==='?focus='+activeFocus)a.setAttribute('aria-current','page')
  else a.removeAttribute('aria-current')
 }
 $('.promise').textContent=specific?track.pitch:basePitch
 for(const a of $$('.intro a.btn')){
  a.innerHTML=(specific?track.cta:a.hasAttribute('data-after-film')?'Explore my work':'Explore work')+' '+ic(track.project?'arrow-up-right':'arrow-down')
  a.href=specific?track.to||'#projects':'#work'
  a.onclick=track.project?e=>{e.preventDefault();project(track.project)}:null
 }
 for(const a of $$('[data-resume]')){
  a.href='assets/cv/Mustafa_Mahmoud_'+cv.file+'.pdf'
  a.title=(a.hasAttribute('download')?'Download ':'View ')+cv.name+' CV (PDF)'
  a.setAttribute('aria-label',a.title)
 }
 for(const a of $$('a[href*=".html"],a[href^="demo/"]')){
  const u=new URL(a.href)
  if(u.origin!==location.origin)continue
  if(specific)u.searchParams.set('focus',activeFocus)
  else u.searchParams.delete('focus')
  a.href=(u.pathname.includes('/demo/')?'demo/':'')+u.pathname.split('/').pop()+u.search+u.hash
 }
 systems?.setDefault(track.workflow)
}
const trackMenu=$('#trackMenu')
document.addEventListener('click',e=>{if(!trackMenu.contains(e.target))trackMenu.open=false})
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&trackMenu.open){trackMenu.open=false;if(!menu.offsetWidth)trackMenu.querySelector('summary').focus()}
})
const fromURL=()=>choose(new URLSearchParams(location.search).get('focus'))
fromURL()
picker.onchange=()=>{
 const u=new URL(location.href)
 u.searchParams.set('focus',picker.value)
 u.hash='contact'
 history.pushState(null,'',u)
 choose(picker.value)
}
addEventListener('popstate',()=>{
 const val=new URLSearchParams(location.search).get('focus')
 if((val||'revops')!==activeFocus||!val&&$('.promise').textContent!==basePitch){fromURL();openSection()}
})
$$('[data-project]').forEach(b=>b.onclick=()=>project(b.dataset.project))
function jumpTo(id){
 if(location.hash!==id)location.hash=id
 else openSection()
}
function openLab(i){
 $('#lab').open=true
 setScene(i)
 jumpTo('#playground')
}
function openSection(){
 const name=location.hash
 if(name.startsWith('#systems/') || name==='#approach'){
  systems.open(name==='#approach'?'referral':name.split('/')[1])
 }else if(['#playground','#lab','#methods'].includes(name)){
  $(name==='#methods'?'#methods':'#lab').open=true
  requestAnimationFrame(()=>$(name).scrollIntoView())
 }else if(name==='#notes')$('#problems').scrollIntoView()
 else if(name==='#tour'){$('[data-panel="tour"]').click();$('#showcase').scrollIntoView()}
}
function project(k,example){
 const p=projects[k]
 const go=k==='referral'?'<a href="#playground" class="primaryLab">Experience the referral engine '+ic('arrow-down')+'</a>':''
 const view='<p class="projectLead">'+p.summary+'</p><div class="contribution"><h3>My contribution</h3><p>'+p.contribution+'</p></div>'
 const actions='<div class="projectLinks">'+go+'<a href="#systems/'+k+'">Explore the architecture '+ic('workflow')+'</a></div>'
 modal(p.title,p.type,view+actions+p.body)
 inside(content,k)
 content.querySelector('a[href^="#systems/"]').onclick=e=>{e.preventDefault();dialog.close();jumpTo('#systems/'+k)}
 if(k==='referral')content.querySelector('.primaryLab').onclick=e=>{e.preventDefault();dialog.close();openLab(scene)}
 if(k==='product') chat(example)
 if(k==='routing') weights(example)
 if(k==='coaching') choices('coach',example,['Generic ask','Specific ask'],[
 ['“Do you know anyone who wants lessons?”','Missed opportunity','The learner mentioned speaking in meetings. Try asking whether a colleague also struggles to present in English.'],
 ['“How did your presentation go? Is there a colleague who would like to practise with you?”','Specific context used','You connected the ask to the learner’s goal. Pause for their answer before making an introduction request.']])
 if(k==='n8n') choices('lead',example,['Work','Travel','Missing goal'],[
 ['Goal recorded • Work','Route to Business English','Draft an email about presentation practice. Log the programme, email and recommendation for sales review.'],
 ['Goal recorded • Travel','Route to Conversational English','Prepare a travel-focused email and log the recommendation for sales review.'],
 ['Goal missing','Hold for clarification','Ask what the learner hopes to do in English. Log the missing goal and pause programme routing.']])
}
function choices(id,example,labels,outcomes){
 const root=$('#'+id)
 root.innerHTML=`<small>Interactive example · Synthetic data</small><div class="seg">${labels.map(l=>'<button>'+l+'</button>').join('')}</div><div class="sample" aria-live="polite"></div>`
 const buttons=[...root.querySelectorAll('button')]
 buttons.forEach((b,i)=>b.onclick=()=>{
  buttons.forEach(t=>t.setAttribute('aria-pressed',b===t))
  const [quote,verdict,body]=outcomes[i]
  root.lastChild.innerHTML=`<p>${quote}</p><b>${verdict}</b><p>${body}</p>`;show(root.lastChild)
 })
 buttons[example??0].click()
}
function chat(example){
 const rows=[
 ['Your teacher noticed something in today’s trial. Would you like to see your highlights?',[['Show me',1],['Maybe later',5]]],
 ['You explained your ideas clearly. Your teacher suggested practising follow-up questions. Would you like to build a plan?',[['Build my plan',2],['Talk to someone',4]]],
 ['What would you like to feel more comfortable doing?',[['Leading a meeting',3],['Speaking with clients',6]]],
 ['Start with two short meeting simulations a week. Practise opening the meeting, asking a follow-up question and summarising the decision.',[['Review package',7],['Talk to someone',4]]],
 ['I’d pass your goal and trial notes to an adviser so you won’t need to repeat yourself.',[]],
 ['Of course. You can come back whenever you’re ready. I’ll pause here.',[]],
 ['Try two client role-plays a week. Practise asking about a problem, clarifying it and confirming next steps.',[['Review package',7],['Talk to someone',4]]],
 ['Suggested package: eight conversation lessons over four weeks. Review the schedule, full price and payment terms before deciding.',[['Preview checkout',8],['Talk to someone',4]]],
 ['This is the checkout boundary. In the proposed flow, the customer would review the total and explicitly confirm payment.',[]]
 ]
 const box=$('#chat')
 const triggers=[
  ['Trial complete','Use the teacher’s feedback to invite the learner back. Wait for their permission before showing details.'],
  ['Feedback requested','Show the specific observation, then ask before preparing a plan.'],
  ['Goal missing','The teacher identified a skill. The learner still needs to choose where to use it.'],
  ['Build learning plan','The learner chose meetings. Pair the teacher’s feedback on follow-up questions with meeting practice.'],
   ['Human handoff','The learner asked for a person. Stop automated selling and pass along the trial notes and any goal they shared.'],
  ['Pause','The learner is not ready. End the conversation without a sales prompt.'],
  ['Build learning plan','The learner chose client conversations. Use role-play to practise follow-up questions with a client.'],
  ['Package review','Two sessions a week over four weeks makes eight lessons. Show the full terms before any commitment.'],
  ['Checkout preview','Confirm the full price and schedule before requesting payment. This simulation ends here.']
 ]
 box.innerHTML=`<div class="row"><small>WhatsApp prototype · Simulation</small><button class="bare" aria-label="Restart conversation">${ic('rotate-ccw')}</button></div><div id="msgs" aria-live="polite"></div><div id="choices"></div><details id="trigger"><summary>${ic('workflow')}<span></span>${ic('chevron-down')}</summary><p></p></details>`
 box.querySelector('button').onclick=()=>chat()
 function step(i,reply,preview=false){
  const msgs=$('#msgs'),opts=$('#choices')
  const [answer,options]=rows[i]
  $('#trigger span').textContent='Why this step? · '+triggers[i][0]
  $('#trigger p').textContent=triggers[i][1]
  if(reply)msgs.insertAdjacentHTML('beforeend','<div class="reply">'+reply+'</div>')
  if([3,4,6,7,8].includes(i))msgs.insertAdjacentHTML('beforeend','<small>'+ic('workflow')+' '+({3:'Build learning plan',4:'Prepare handoff',6:'Build learning plan',7:'Recommend package',8:'Review payment'})[i]+' · Simulation</small>')
  msgs.insertAdjacentHTML('beforeend','<div>'+answer+'</div>')
  opts.replaceChildren()
  for (const [label,next] of options){const b=document.createElement('button');b.textContent=label;b.onclick=()=>step(next,label);opts.append(b)}
  if(!options.length){opts.innerHTML='<button>Start again</button>';opts.firstChild.onclick=()=>chat()}
  msgs.scrollTop=msgs.scrollHeight
  show(msgs.lastElementChild)
  if(reply&&!preview)opts.firstChild.focus({preventScroll:true})
 }
 step(0)
 const previewRoutes=[[[0,0],[1,0],[2,0]],[[0,0],[1,1]],[[0,1]]]
 for(const [index,selection] of previewRoutes[example]||[]){
  const [reply,next]=rows[index][1][selection]
  step(next,reply,true)
 }
}
function weights(example){
 const groups=['Funnel lead-to-paid conversion','Referral collections','Total collections'],f=[.4,.3,.3]
 $('#weights').innerHTML=groups.map((g,i)=>`<label>${g} · ${Math.round(f[i]*100)}%<output></output><input aria-label="${g}" type="range" min="50" max="150" value="${example===0?100:[115,85,110][i]}"></label>`).join('')+'<div class="row">Example weighted index <number-flow></number-flow></div>'
 const fields=$$('#weights input')
 function update(){let total=0
  fields.forEach((e,i)=>{e.previousElementSibling.textContent=e.value+'%';total+=Number(e.value)*f[i]})
  const n=$('#weights number-flow');n.format={minimumFractionDigits:1,maximumFractionDigits:1};n.update(+total.toFixed(1));n.setAttribute('aria-label',total.toFixed(1))
 }
 fields.forEach(f=>f.oninput=update);update()
}
let scene=0,arabic=false
const phrases=[
 [['presented the whole project','شرحت المشروع كله','A completed action','Ahmed describes something he actually did. Check how the presentation went before asking for a referral.']],
 [['so helpful','ساعدتني جدًا','Praise for the rep','A compliment says the rep was helpful. It gives no evidence of progress in English.'],['want to present','نفسي أشرح','A future goal','The learner wants to present independently. Ask what would help him practise.']],
 [['presented in English','شرحت المشروع بالإنجليزي','Progress reported','This matches the learning goal. The billing issue still takes priority.'],['waiting for a refund','مستني الفلوس ترجع','Unresolved refund','Pause the referral request. Hand the issue to support before considering further outreach.']]
]
function annotate(){
 const quote=$('#quote'), lines=phrases[scene], note=$('#evidenceNote')
 let rest=quote.textContent
 quote.replaceChildren()
 const buttons=lines.map(entry=>{
   const text=entry[arabic?1:0],offset=rest.indexOf(text)
   if(offset<0)return
   const b=document.createElement('button')
   b.textContent=text;b.title='Inspect this phrase';b.setAttribute('aria-controls','evidenceNote')
   quote.append(rest.slice(0,offset),b)
   rest=rest.slice(offset+text.length)
   b.onclick=()=>{
     quote.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',b===x))
     note.innerHTML=`<b>${ic('scan-line')} ${entry[2]}</b><p>${entry[3]}</p>`
     show(note)
   }
   return b
 })
 quote.append(rest)
 buttons.at(-1)?.click()
}
function setScene(i,sync=true){
 scene=i
 const e=examples[i]
 $$('[data-scene]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.scene===i))
 $('#quote').textContent=arabic?e.ar:e.en
 $('#quote').lang=arabic?'ar':'en'
 $('#quote').dir=arabic?'rtl':'ltr'
 annotate()
 $('#prior').textContent=e.prior
 const traces=[['Customer context',e.prior],['Transcript evidence',e.proof],['Service check',e.check]]
 $('#steps').innerHTML=traces.map(([h,p],j)=>`<details ${j===1?'open':''}><summary>${ic(j===2&&i===2?'triangle-alert':'circle-check')}${h}${ic('chevron-down')}</summary><p>${p}</p></details>`).join('')
 $('#verdict').className=i?'hold':''
 $('#verdict').innerHTML=`<strong>${ic(i?'pause':'arrow-up-right')} ${e.title}</strong><p>${e.text}</p>`
 $('#plan').innerHTML=[0,2,4,6].map((v,j)=>`<div><small>0${j+1}</small><b>${e.plan[v]}</b><p>${e.plan[v+1]}</p></div>`).join('')
 reveal();if(sync)systems?.syncReferral(i)
}
let seq
function reveal(){
 if(reduced.matches)return
 if(seq)seq.complete()
 seq=animate([...$$('#steps details'),$('#verdict')],{opacity:[.2,1],x:[-6,0]},{delay:i=>i*.115,duration:.32})
}
$('#language').onclick=()=>{arabic=!arabic;$('#language').innerHTML=ic('languages')+(arabic?'English':'العربية');setScene(scene)}
$$('[data-scene]').forEach(b=>b.onclick=()=>setScene(+b.dataset.scene))
function syncReplay(){ $('#replay').hidden=reduced.matches }
syncReplay();reduced.addEventListener('change',syncReplay)
$('#replay').onclick=reveal
setScene(0,false)
systems=setupSystems({defaultSystem:tracks[activeFocus].workflow,ic,project,openLab,onReferralExample:i=>setScene(i,false)})
addEventListener('hashchange',openSection)
openSection()
for(const story of $$('.story')){
 story.addEventListener('toggle',()=>{
  if(story.open&&story.getBoundingClientRect().top<0)story.scrollIntoView({block:'start'})
 })
}
document.addEventListener('click',e=>{
 const link=e.target.closest('a[href^="#systems/"]')
 if(link&&!e.defaultPrevented&&link.hash===location.hash){e.preventDefault();openSection()}
})

const copyMail=$('#copyMail'), status=$('#mailStatus')
let clearMessage
copyMail.addEventListener('click',async()=>{
  try{
    await navigator.clipboard.writeText($('.email').href.slice(7))
    status.textContent='Copied'
  }catch{
    const s=window.getSelection(),r=document.createRange()
    r.selectNodeContents($('.email').firstChild);s.removeAllRanges();s.addRange(r)
    status.textContent='Email selected'
  }
  clearTimeout(clearMessage)
  clearMessage=setTimeout(()=>status.textContent='',2500)
})
