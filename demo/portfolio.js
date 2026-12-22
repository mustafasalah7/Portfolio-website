(() => {
 const params=new URLSearchParams(location.search)
 const focus=params.get('focus')
 function sync(){
  if(!['analytics','automation','product','revops'].includes(focus))return
  for(const a of document.querySelectorAll('a[data-return],a[href^="workspace.html"]')){
   const target=new URL(a.href)
   if(target.searchParams.get('focus')===focus)continue
   target.searchParams.set('focus',focus)
   a.href=target.href
  }
 }
 sync()
 if(focus)new MutationObserver(sync).observe(document.querySelector('#explore'),{childList:true,subtree:true})
 if(params.get('tour')==='budget')window.addEventListener('load',()=>requestAnimationFrame(()=>requestAnimationFrame(()=>{
  const budget=document.querySelectorAll('.switch button')[4]
  if(budget){budget.click();if(matchMedia('(max-width: 760px)').matches)budget.scrollIntoView({block:'center',behavior:'instant'})}
 })))
})()
