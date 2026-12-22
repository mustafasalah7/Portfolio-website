const $=selector=>document.querySelector(selector)
const clamp=x=>Math.min(1,Math.max(0,x))
const mix=(a,b,t)=>a+(b-a)*t
const smooth=t=>{t=clamp(t);return t*t*(3-2*t)}
const time=t=>'0:'+String(Math.floor(t)).padStart(2,'0')

// Trace the printed network from the palm, through the lapel pin on desktop,
// then into the highlight in the eye. The same button opens the full cut.
function wire(button,portraitPlay,reduced){
 const portrait=$('.portrait img'),svg=$('#gold-thread'),palm=svg.querySelector('.palm')
 const trail=svg.querySelector('.travel'),paths=[...trail.querySelectorAll('path')],spark=trail.querySelector('.spark')
 const eye=button.querySelector('.eye-frame'),preview=eye.querySelector('video')
 const cover=button.closest('.cover')
 let raf,last=-Infinity
 function geometry(){
  const root=svg.getBoundingClientRect(),p=portrait.getBoundingClientRect(),b=eye.getBoundingClientRect()
  const point=(u,v)=>[p.x-root.x+u*p.width,p.y-root.y+v*p.height]
  const [x,y]=point(.792,.511),tx=b.x-root.x+b.width*.5+.09*b.height*2.176,ty=b.y-root.y+b.height*.5
  const mobile=matchMedia('(max-width:720px)').matches
  palm.setAttribute('cx',x);palm.setAttribute('cy',y);palm.setAttribute('r',p.width*.046)
  const edge=point(.955,.12)[0],base=Math.min(root.height-7,ty+b.height*.5+(mobile?10:17))
  const d=mobile?
   'M'+[x,y]+' C'+point(.758,.351)+' '+point(.946,.315)+' '+[edge,base+38]+
    ' Q'+[edge,base]+' '+[edge-45,base]+' H'+(tx+28)+' Q'+[tx,base]+' '+[tx,ty]:
   'M'+[x,y]+' C'+point(.747,.493)+' '+point(.731,.54)+' '+point(.706,.54)+
    ' C'+point(.60,.54)+' '+point(.60,.475)+' '+point(.497,.475)+
    ' C'+point(.426,.475)+' '+point(.40,.522)+' '+point(.395,.569)+
    ' C'+point(.373,.736)+' '+point(.256,.765)+' '+point(.172,.845)+
    ' C'+point(.033,.96)+' '+[tx+163,base]+' '+[tx+56,base]+
    ' Q'+[tx,base]+' '+[tx,ty]
  paths.forEach(path=>path.setAttribute('d',d))
 }
 const observer=new ResizeObserver(geometry)
 for(const el of [svg,portrait,button,eye])observer.observe(el)
 document.fonts.ready.then(geometry)
 portrait.parentElement.addEventListener('animationend',geometry)
 function send(fast=false){
  if(reduced.matches||button.closest('.leaving-cinema')||performance.now()-last<900)return
  last=performance.now()
  geometry()
  const length=paths[0].getTotalLength(),duration=fast?345:695
  const size=clamp(svg.clientWidth/900)*.45+.6
  cancelAnimationFrame(raf)
  function tick(now){
   const u=clamp((now-last)/duration),k=1-(1-u)**1.25
   const at=paths[0].getPointAtLength(length*k)
   spark.setAttribute('transform','translate('+at.x+' '+at.y+') scale('+size+')')
   paths.forEach((path,i)=>{
    const dash=Math.min([31,22,13][i],k*100)
    path.setAttribute('stroke-dasharray',dash+' 110')
    path.setAttribute('stroke-dashoffset',dash-k*100)
   })
   trail.setAttribute('opacity',smooth(u/.05)*(1-smooth((u-.86)/.14)))
   if(u<1)raf=requestAnimationFrame(tick)
  }
  raf=requestAnimationFrame(tick)
 }
 let hovered=false,focused=false
 function stop(){
  hovered=focused=false
  cover.classList.remove('inviting')
  preview.pause()
  eye.classList.remove('video-ready')
 }
 function invite(){
  if(!hovered&&!focused){stop();return}
  if($('#cinema').open||button.classList.contains('leaving-cinema')||cover.classList.contains('inviting'))return
  cover.classList.add('inviting')
  send()
  if(reduced.matches||navigator.connection?.saveData)return
  if(!preview.hasAttribute('src'))preview.src=new URL('electus-eye.mp4',import.meta.url).href
  preview.muted=true
  preview.play().then(()=>{
   if(!preview.paused)eye.classList.add('video-ready')
  }).catch(()=>{}) // Keep the original poster if the browser blocks inline playback.
 }
 for(const target of [button,portraitPlay]){
  target.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch'){hovered=true;invite()}})
  target.addEventListener('pointerleave',()=>{hovered=false;invite()})
  target.addEventListener('pointerdown',e=>{if(e.pointerType==='touch')send(true)})
  target.addEventListener('focus',()=>{focused=target.matches(':focus-visible');invite()})
  target.addEventListener('blur',()=>{focused=false;invite()})
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()})
 reduced.addEventListener('change',stop)
 return ()=>{stop();if(performance.now()-last>1800)send(true)}
}

// Use the actual nav mark for the handoff. The gradient, center and camera
// scale below follow Cut 04's 1920x1080 title, including the final fade.
function closingMark(screen,logo){
 const mark=logo.cloneNode(true)
 mark.setAttribute('class','handoff')
 mark.insertAdjacentHTML('afterbegin','<defs><linearGradient id="end-metal" gradientUnits="userSpaceOnUse" x1="6" y1="0" x2="32" y2="67">'+
  ['0 #7c9fb3','.19 #e1f3fb','.31 #fffdfa','.492 #a6b7bf','.516 #c6cfd1','.67 #fff5df','.87 #b98d63','1 #f8dcb9'].map(v=>{
   const [offset,color]=v.split(' ')
   return '<stop offset="'+offset+'" stop-color="'+color+'"/>'
  }).join('')+'</linearGradient></defs>')
 const metal=document.createElementNS('http://www.w3.org/2000/svg','g')
 mark.querySelectorAll('path').forEach(path=>metal.append(path.cloneNode(true)))
 metal.setAttribute('fill','url(#end-metal)')
 mark.style.color='var(--ink)'
 mark.insertBefore(metal,mark.querySelector('circle'))
 screen.append(mark)
 function place(t,progress=0){
  const r=screen.getBoundingClientRect(),to=logo.getBoundingClientRect()
  const unit=Math.min(r.width/1920,r.height/1080)
  const z=unit*(4.85-.048*(t-36.783))
  const startX=r.width/2-30*z,startY=r.height/2-95*unit-27*z
  const target=to.width/(60*z)
  const scale=target**progress
  const x=mix(startX+30*z,to.left-r.left+to.width/2,progress)-30*z*scale
  const y=mix(startY+27*z,to.top-r.top+to.height/2,progress)-27*z*scale+Math.sin(progress*Math.PI)*r.height*.052
  mark.style.width=(60*z)+'px';mark.style.height=(54*z)+'px'
  mark.style.transform='translate3d('+x+'px,'+y+'px,0) scale('+scale+')'
  metal.style.opacity=1-smooth((progress-.68)/.31)
 }
 function track(t){
  if(t>=39.26)place(t)
  mark.style.opacity=smooth((t-39.273)/.665)
 }
 return {place,track}
}

export function setupCinema({ic,reduced}){
 const trigger=$('[data-cinema]'),dialog=$('#cinema'),screen=$('#cinema .screen')
 const frame=$('#cinema .projection'),video=$('#cinema video')
 const play=$('.toggle-film'),audio=$('.audio-film'),full=$('.size-film'),seek=$('#cinema input')
 const clock=$('.clock-film'),notice=$('#cinema .intermission'),resume=$('.continue-film')
 const portraitPlay=$('.portrait-play')
 const logo=$('.wordmark .junction'),mark=closingMark(screen,logo),signal=wire(trigger,portraitPlay,reduced)
 const after=$('[data-after-film]'),label=trigger.querySelector('.film-label')
 let hideTimer,tracking,travel,run=0,opening,restoring=false,seekActive=false,bufferTimer
 const active=()=>dialog.open&&!restoring
 const name=(el,value)=>{el.title=value;el.setAttribute('aria-label',value)}
 const quality=()=>matchMedia('(max-width: 800px)').matches||navigator.connection?.saveData?'720p':'1080p'
 const file=q=>new URL('electus-cut04-'+q+'.mp4',import.meta.url).href
 function buffering(on){
  clearTimeout(bufferTimer)
  dialog.classList.remove('waiting')
  if(on)bufferTimer=setTimeout(()=>{if(active()&&!video.paused&&video.readyState<3)dialog.classList.add('waiting')},680)
 }
 function showControls(){
  dialog.classList.remove('idle');clearTimeout(hideTimer)
  if(!video.paused&&!seekActive)hideTimer=setTimeout(()=>dialog.classList.add('idle'),2000)
 }
 function updateControls(){
  play.innerHTML=ic(video.paused?'play':'pause')
  name(play,video.paused?'Play':'Pause')
  audio.setAttribute('aria-pressed',String(video.muted))
  name(audio,video.muted?'Unmute':'Mute')
  full.innerHTML=ic(document.fullscreenElement?'x':'scan-line')
  name(full,document.fullscreenElement?'Exit full screen':'Full screen')
  showControls()
 }
 function progress(){
  const t=video.currentTime
  if(!seekActive)seek.value=t
  seek.style.setProperty('--played',(+seek.value*2.5)+'%')
  clock.textContent=time(t)
  seek.setAttribute('aria-valuetext',time(t)+' of 0:40')
 }
 function follow(){
  if(!active())return
  const t=video.currentTime
  mark.track(t)
  if(!video.paused&&t>=38.8)tracking=requestAnimationFrame(follow)
 }
 function sync(){
  progress()
  cancelAnimationFrame(tracking)
  if(!reduced.matches)follow()
 }
 function message(text,retry){
  if(!active())return
  buffering(false)
  notice.hidden=false
  notice.querySelector('p').textContent=text
  resume.querySelector('span').textContent=retry?'Try again':'Play film'
  showControls()
 }
 function start(){
  const ticket=run
  notice.hidden=true
  video.play().catch(err=>{
   if(ticket!==run||!active()||err.name==='AbortError'||video.error)return
   message('Press play to start the film with sound.',false)
  })
 }
 function toggle(){
  if(!active())return
  if(video.paused){
   if(video.error)video.load()
   start()
  }else video.pause()
 }
 function openCinema(event){
  if(dialog.open)return
  run++;signal()
  logo.parentElement.classList.remove('arrived')
  notice.hidden=true
  dialog.classList.toggle('keep-width',document.documentElement.clientWidth<innerWidth)
  dialog.showModal()
  if(!reduced.matches){
   const origin=event.currentTarget===portraitPlay?$('.portrait-play .halo'):trigger.querySelector('.eye-frame')
   const r=origin.getBoundingClientRect()
   const pos=(r.x+r.width/2)+'px '+(r.y+r.height/2)+'px'
   opening=frame.animate([
    {opacity:0,transform:'scale(.42)',transformOrigin:pos,borderRadius:'60px'},
    {opacity:.9,offset:.67,transform:'scale(.985)',transformOrigin:pos,borderRadius:'10px'},
    {opacity:1,transform:'scale(1)',transformOrigin:pos,borderRadius:'0px'}
   ],{duration:560,easing:'cubic-bezier(.22,.67,.21,1)'})
   $('.screen-tools').animate([{opacity:0},{opacity:1}],{delay:450,duration:320,fill:'backwards'})
  }
  video.src=file(quality())
  updateControls()
  start()
 }
 function closeCinema(){
  if(!dialog.open)return
  run++
  cancelAnimationFrame(tracking);cancelAnimationFrame(travel)
  buffering(false)
  clearTimeout(hideTimer)
  opening?.cancel()
  video.pause()
  video.removeAttribute('src');video.load()
  notice.hidden=true
  restoring=false;seekActive=false
  frame.style.opacity=''
  mark.track(0)
  dialog.classList.remove('returning','idle')
  trigger.classList.add('leaving-cinema')
  dialog.close()
  setTimeout(()=>trigger.classList.remove('leaving-cinema'),350)
 }
 async function finish(){
  if(!active())return
  const ticket=run
  restoring=true
  cancelAnimationFrame(tracking)
  if(document.fullscreenElement===screen)await document.exitFullscreen().catch(()=>{})
  if(video.webkitDisplayingFullscreen)video.webkitExitFullscreen?.()
  if(ticket!==run)return
  dialog.classList.add('returning')
  // Reset behind the black frame, so a scrolled page still has a visible destination.
  window.scrollTo({top:0,behavior:'instant'})
  after.previousElementSibling.hidden=true
  after.hidden=false
  trigger.classList.add('replay-film')
  portraitPlay.classList.add('replay-film')
  portraitPlay.setAttribute('aria-label','Replay film from portrait, 40 seconds')
  label.textContent='Replay'
  trigger.setAttribute('aria-label','Replay the film, 40 seconds')
  const land=()=>{
   closeCinema()
   logo.parentElement.classList.add('arrived')
   after.focus({preventScroll:true})
   if(after.getBoundingClientRect().bottom>innerHeight-6)
    after.scrollIntoView({block:'nearest',behavior:reduced.matches?'instant':'smooth'})
  }
  if(reduced.matches){land();return}
  mark.track(40)
  const start=performance.now()
  function glide(now){
   if(ticket!==run)return
   const t=clamp((now-start)/1120)
   const k=smooth((t-.065)/.88)
   mark.place(40,k)
   frame.style.opacity=1-smooth((t-.41)/.50)
   if(t<1)travel=requestAnimationFrame(glide)
   else land()
  }
  travel=requestAnimationFrame(glide)
 }
 trigger.addEventListener('click',openCinema)
 portraitPlay.addEventListener('click',openCinema)
 dialog.addEventListener('cancel',e=>{e.preventDefault();closeCinema()})
 $('#cinema .leave').onclick=closeCinema
 video.onended=finish
 video.onwaiting=()=>buffering(true)
 video.onplaying=()=>{buffering(false);notice.hidden=true;updateControls();sync()}
 video.onpause=()=>{buffering(false);updateControls()}
 video.onvolumechange=updateControls
 video.ontimeupdate=sync
 video.onseeked=sync
 video.onerror=()=>{
  if(!active()||!video.hasAttribute('src'))return
  if(video.src===file('1080p')){video.src=file('720p');start();return}
  message('Couldn’t load the film. Check your connection or try again.',true)
 }
 resume.onclick=toggle
 play.onclick=toggle
 video.onclick=()=>{if(dialog.classList.contains('idle'))showControls();else toggle()}
 audio.onclick=()=>{video.muted=!video.muted}
 full.hidden=!(document.fullscreenEnabled&&screen.requestFullscreen)&&!video.webkitEnterFullscreen
 full.onclick=async()=>{
  try{
   if(document.fullscreenElement===screen)await document.exitFullscreen()
   else if(document.fullscreenEnabled&&screen.requestFullscreen)await screen.requestFullscreen()
   else video.webkitEnterFullscreen()
  }catch{showControls()}
 }
 document.addEventListener('fullscreenchange',()=>{if(active())updateControls()})
 screen.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'&&active())showControls()})
 screen.addEventListener('focusin',showControls)
 seek.onpointerdown=e=>{seekActive=true;seek.setPointerCapture(e.pointerId);showControls()}
 seek.addEventListener('lostpointercapture',()=>{seekActive=false;showControls()})
 seek.onpointerup=seek.onpointercancel=()=>{seekActive=false;showControls()}
 seek.oninput=()=>{video.currentTime=+seek.value;progress();showControls()}
 dialog.addEventListener('keydown',e=>{
  if(!active()||e.altKey||e.ctrlKey||e.metaKey)return
  showControls()
  if(e.key===' '&&e.target!==seek&&!(e.target.closest('button')&&e.target.matches(':focus-visible'))){
   e.preventDefault();toggle()
  }else if(e.key.toLowerCase()==='k'){e.preventDefault();toggle()}
  else if(e.key.toLowerCase()==='m'){e.preventDefault();video.muted=!video.muted}
  else if(['ArrowLeft','ArrowRight'].includes(e.key)){
   e.preventDefault();video.currentTime=Math.max(0,Math.min(40,video.currentTime+(e.key==='ArrowLeft'?-5:5)))
  }
 })
 window.addEventListener('resize',()=>{if(active())sync()})
 window.addEventListener('pagehide',closeCinema)
}

