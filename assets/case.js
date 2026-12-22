(function(){
  const area=new URLSearchParams(location.search).get('focus')
  if(['revops','product','automation','analytics'].includes(area)){
    for(const link of document.querySelectorAll('a[href*=".html"],a[href^="demo/"]')){
      const url=new URL(link.href)
      if(url.origin!==location.origin)continue
      url.searchParams.set('focus',area)
      link.href=url.href
    }
  }
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.12});
  document.querySelectorAll('.rv').forEach(function(n){io.observe(n)});
  // screenshot tour (platform page)
  var tabs=document.getElementById('tabs');
  if(tabs){
    var shots=JSON.parse(tabs.getAttribute('data-shots'));
    var img=document.getElementById('shot'),cap=document.getElementById('shotcap'),ttl=document.getElementById('shottitle');
    shots.forEach(function(s,i){
      var b=document.createElement('button');b.type='button';b.setAttribute('role','tab');b.textContent=s.t;
      b.setAttribute('aria-selected',i===0?'true':'false');
      b.addEventListener('click',function(){
        tabs.querySelectorAll('button').forEach(function(x){x.setAttribute('aria-selected','false')});
        b.setAttribute('aria-selected','true');img.src='assets/view-'+s.id+'.jpg';img.alt=s.t+' screen, synthetic data';ttl.textContent=s.t.toUpperCase();cap.innerHTML='<b>'+s.t+'.</b> '+s.p;
      });
      tabs.appendChild(b);
    });
  }
})();
document.querySelector('[data-watch]')?.addEventListener('click',()=>{
 const player=document.querySelector('#film video')
 player.currentTime=0
 player.play().catch(()=>{})
})
